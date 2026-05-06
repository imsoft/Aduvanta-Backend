import { Inject, Injectable, Logger } from '@nestjs/common';
import { REDIS } from '../../redis/redis.module.js';
import type Redis from 'ioredis';
import type { OperationEvent } from './event-types.js';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  orgChannel(organizationId: string): string {
    return `org:${organizationId}:events`;
  }

  async publish(event: OperationEvent): Promise<void> {
    try {
      await this.redis.publish(this.orgChannel(event.organizationId), JSON.stringify(event));
    } catch (err) {
      this.logger.warn({ err }, 'Failed to publish SSE event');
    }
  }
}
