import {
  Controller,
  Get,
  Headers,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import Redis from 'ioredis';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { AppConfigService } from '../../config/config.service.js';
import { EventsService } from './events.service.js';

@Controller('events')
@UseGuards(AuthGuard)
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly config: AppConfigService,
  ) {}

  @Get('stream')
  async stream(
    @Headers('x-organization-id') organizationId: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const redisUrl = this.config.get('REDIS_URL');
    const subscriber = new Redis(redisUrl, {
      commandTimeout: 5000,
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      retryStrategy: (times) => (times > 3 ? null : times * 300),
    });

    const channel = this.eventsService.orgChannel(organizationId);

    const send = (data: string) => {
      try {
        res.write(`data: ${data}\n\n`);
      } catch {
        // client disconnected
      }
    };

    await subscriber.subscribe(channel);

    subscriber.on('message', (_ch, message) => {
      send(message);
    });

    // Heartbeat every 30s to keep connection alive through proxies
    const heartbeat = setInterval(() => {
      try {
        res.write(': heartbeat\n\n');
      } catch {
        clearInterval(heartbeat);
      }
    }, 30_000);

    req.on('close', () => {
      clearInterval(heartbeat);
      subscriber.unsubscribe(channel).catch(() => {});
      subscriber.quit().catch(() => subscriber.disconnect());
    });
  }
}
