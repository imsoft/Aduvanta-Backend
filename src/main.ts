// Sentry MUST be initialized before any other import that could throw, so
// its async-context tracking wraps Nest bootstrap, DB connections, etc.
import './instrument.js';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';
import { getBetterAuthNode } from './common/better-auth-node.loader.js';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express from 'express';
import { createHash } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import type { Request, Response, NextFunction } from 'express';
import { AppModule } from './app.module.js';
import { AppConfigService } from './config/config.service.js';
import { BETTER_AUTH } from './modules/auth/auth.constants.js';
import type { BetterAuth } from './modules/auth/auth.types.js';
import { RateLimitService } from './common/rate-limit/rate-limit.service.js';
import { AbuseDetectionService } from './common/abuse-detection/abuse-detection.service.js';
import { AbuseSignalInterceptor } from './common/abuse-detection/abuse-signal.interceptor.js';
import { EventTrackingInterceptor } from './modules/event-tracking/event-tracking.interceptor.js';

async function bootstrap(): Promise<void> {
  const { toNodeHandler } = await getBetterAuthNode();

  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));

  const config = app.get(AppConfigService);
  const auth = app.get<BetterAuth>(BETTER_AUTH);
  const rateLimitService = app.get(RateLimitService);
  const abuseDetectionService = app.get(AbuseDetectionService);

  const logger = app.get(Logger);

  // CORS — register early so preflight requests complete before auth interception.
  const corsOrigins = config
    .get('CORS_ORIGIN')
    .split(',')
    .map((o) => o.trim());

  app.enableCors({
    origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-organization-id',
      'Idempotency-Key',
    ],
  });

  // Stripe webhooks require the raw body for signature verification.
  // Must be registered before the JSON parser.
  app.use(
    '/api/stripe/webhooks',
    express.raw({ type: 'application/json', limit: '1mb' }),
  );

  // Parse JSON bodies early so auth middleware can read req.body.
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.use(compression());

  // Security headers and cookie parsing must run BEFORE the Better Auth
  // handler so that responses for /api/auth/* (login, signup, OAuth, reset,
  // session) also include HSTS, X-Content-Type-Options, frame protection, CSP.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          scriptSrc: ["'none'"],
          styleSrc: ["'none'"],
          imgSrc: ["'none'"],
          connectSrc: ["'self'"],
          frameSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      hsts: { maxAge: 63_072_000, includeSubDomains: true, preload: true },
    }),
  );
  app.use(cookieParser(config.get('COOKIE_SECRET')));

  // Behind Vercel/other trusted reverse proxies; needed for req.ip and
  // rate-limit by IP to use the real client address from x-forwarded-for.
  const expressInstance = app
    .getHttpAdapter()
    .getInstance() as express.Application;
  expressInstance.set('trust proxy', 1);

  // --- Password complexity — runs before Better Auth hashes ---
  app.use((req: Request, res: Response, next: NextFunction) => {
    const url = req.originalUrl;
    const needsComplexity =
      (url.includes('/sign-up/email') || url.includes('/change-password') || url.includes('/reset-password')) &&
      req.method === 'POST';

    if (!needsComplexity) { next(); return; }

    const body = req.body as { password?: string; newPassword?: string } | undefined;
    const password = body?.newPassword ?? body?.password;

    if (!password) { next(); return; }

    const errors: string[] = [];
    if (!/[A-Z]/.test(password)) errors.push('at least one uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('at least one lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('at least one number');
    if (!/[^A-Za-z0-9]/.test(password)) errors.push('at least one special character');

    if (errors.length > 0) {
      res.status(400).json({
        message: `Password must contain ${errors.join(', ')}.`,
        code: 'PASSWORD_TOO_WEAK',
      });
      return;
    }
    next();
  });

  // --- Auth rate limiter + account lockout (Redis-backed) ---
  const LOCKOUT_THRESHOLD = 5;
  const LOCKOUT_WINDOW_MS = 15 * 60_000; // 15 minutes

  // Intercept Better Auth routes before NestJS routing.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (!req.originalUrl.startsWith('/api/auth')) {
      next();
      return;
    }

    const ip = extractIp(req);

    // Account lockout check for sign-in endpoint.
    const isSignIn = req.originalUrl.includes('/sign-in');
    if (isSignIn && req.method === 'POST') {
      const body = req.body as { email?: string } | undefined;
      const email =
        typeof body?.email === 'string' ? body.email.toLowerCase() : null;

      if (email) {
        const lockoutKey = `lockout:${email}`;
        const emailHash = hashEmail(email);

        // Check lockout status in Redis
        void rateLimitService
          .peek(lockoutKey, LOCKOUT_WINDOW_MS)
          .then((failedCount) => {
            if (failedCount >= LOCKOUT_THRESHOLD) {
              logger.warn(
                { emailHash, ip },
                'Account temporarily locked due to repeated failed login attempts',
              );

              void abuseDetectionService.recordSignal({
                ip,
                action: 'account_lockout',
                path: req.originalUrl,
                method: req.method,
                userAgent: req.headers['user-agent'],
              });

              res.status(423).json({
                message: 'Account temporarily locked. Try again later.',
              });
              return;
            }

            // Intercept the response to detect failed logins.
            const originalJson = res.json.bind(res);
            res.json = function (responseBody: unknown) {
              const status = res.statusCode;
              if (status >= 400 && email) {
                // Record failed login in Redis sliding window
                void rateLimitService.check(
                  lockoutKey,
                  LOCKOUT_THRESHOLD + 10,
                  LOCKOUT_WINDOW_MS,
                );

                void abuseDetectionService.recordSignal({
                  ip,
                  action: 'auth_failure',
                  path: req.originalUrl,
                  method: req.method,
                  userAgent: req.headers['user-agent'],
                  metadata: { emailHash },
                });

                logger.warn(
                  { emailHash, ip, status },
                  'Failed login attempt',
                );
              }
              // Clear lockout counter on successful login.
              if (status < 300 && email) {
                void rateLimitService.reset(lockoutKey);
              }
              return originalJson(responseBody);
            };

            toNodeHandler(auth)(
              req as unknown as IncomingMessage,
              res as unknown as ServerResponse,
            ).catch((err: unknown) => {
              logger.error(
                {
                  method: req.method,
                  url: req.originalUrl,
                  error: err instanceof Error ? err.message : String(err),
                  stack: err instanceof Error ? err.stack : undefined,
                },
                'Better Auth handler error',
              );
              next(err);
            });
          });
        return;
      }
    }

    toNodeHandler(auth)(
      req as unknown as IncomingMessage,
      res as unknown as ServerResponse,
    ).catch((err: unknown) => {
      logger.error(
        {
          method: req.method,
          url: req.originalUrl,
          error: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        },
        'Better Auth handler error',
      );
      next(err);
    });
  });

  app.setGlobalPrefix('api');

  // GET / — sin prefijo /api; evita 404 al abrir la URL base del API en el navegador
  const expressApp = app.getHttpAdapter().getInstance() as express.Application;
  expressApp.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'aduvanta-api',
      health: '/api/health',
    });
  });

  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(
    app.get(AbuseSignalInterceptor),
    app.get(EventTrackingInterceptor),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Register shutdown hooks so Nest calls onApplicationShutdown on every
  // provider (DatabaseModule closes the pg pool, RedisModule closes the
  // Redis connection). Prevents dropped in-flight work on SIGTERM.
  app.enableShutdownHooks();

  const port = config.get('PORT');
  await app.listen(port);
}

function extractIp(req: Request): string {
  // With `trust proxy` enabled, Express normalizes req.ip to the real
  // client address from x-forwarded-for. Prefer req.ip over the raw header
  // to avoid spoofing.
  if (req.ip) {
    return req.ip;
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

/**
 * Derives a short, stable, non-reversible identifier from an email so logs
 * can still be joined across events without storing PII in clear.
 * Short prefix of SHA-256 keeps logs grep-friendly while being one-way.
 */
function hashEmail(email: string): string {
  return createHash('sha256').update(email).digest('hex').slice(0, 16);
}

void bootstrap();
