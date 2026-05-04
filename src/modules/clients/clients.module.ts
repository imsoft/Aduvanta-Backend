import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module.js';
import { UsageModule } from '../usage/usage.module.js';
import { BillingOverridesModule } from '../billing-overrides/billing-overrides.module.js';
import { PlanEnforcementGuard } from '../../common/guards/plan-enforcement.guard.js';
import { ClientsRepository } from './clients.repository.js';
import { ClientsService } from './clients.service.js';
import { ClientsController } from './clients.controller.js';

@Module({
  imports: [AuthModule, SubscriptionsModule, UsageModule, BillingOverridesModule],
  providers: [ClientsRepository, ClientsService, PlanEnforcementGuard],
  controllers: [ClientsController],
  exports: [ClientsRepository, ClientsService],
})
export class ClientsModule {}
