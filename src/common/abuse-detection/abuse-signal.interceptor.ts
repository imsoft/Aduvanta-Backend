import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  HttpException,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AbuseDetectionService } from './abuse-detection.service';
import type { Request } from 'express';

type ActiveSession = {
  session: { userId: string };
};

/**
 * Interceptor that records abuse signals when requests result in
 * security-relevant HTTP errors (400, 429).
 *
 * 403 (Forbidden) is intentionally NOT recorded: most 403s in this app are
 * normal RBAC / org-context denials (PermissionsGuard). Counting them as
 * "forbidden" abuse signals quickly pushes the score to the block threshold
 * (80) and locks the user or IP out of every route behind AbuseDetectionGuard.
 *
 * Abuse blocks still emit 403 from AbuseDetectionGuard; those should not be
 * fed back into the score here (would amplify on every request while blocked).
 */
@Injectable()
export class AbuseSignalInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AbuseSignalInterceptor.name);

  constructor(private readonly abuseDetectionService: AbuseDetectionService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      tap({
        error: (error: unknown) => {
          if (!(error instanceof HttpException)) {
            return;
          }

          const status = error.getStatus();
          const request = context.switchToHttp().getRequest<Request>();
          const ip = this.extractIp(request);
          const session = (
            request as Request & { activeSession?: ActiveSession }
          ).activeSession;

          const baseEvent = {
            userId: session?.session.userId,
            ip,
            path: request.url,
            method: request.method,
            userAgent: request.headers['user-agent'],
          };

          if (status === 429) {
            void this.abuseDetectionService.recordSignal({
              ...baseEvent,
              action: 'rate_limit_hit',
            });
          }

          if (status === 400) {
            void this.abuseDetectionService.recordSignal({
              ...baseEvent,
              action: 'validation_error',
            });
          }
        },
      }),
    );
  }

  private extractIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return req.ip ?? req.socket.remoteAddress ?? 'unknown';
  }
}
