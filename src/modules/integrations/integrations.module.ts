import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module.js';
import { UsageModule } from '../usage/usage.module.js';
import { BillingOverridesModule } from '../billing-overrides/billing-overrides.module.js';
import { PlanEnforcementGuard } from '../../common/guards/plan-enforcement.guard.js';
import { IntegrationsRepository } from './integrations.repository.js';
import { IntegrationsService } from './integrations.service.js';
import { IntegrationsController } from './integrations.controller.js';

@Module({
  imports: [AuthModule, SubscriptionsModule, UsageModule, BillingOverridesModule],
  providers: [IntegrationsRepository, IntegrationsService, PlanEnforcementGuard],
  controllers: [IntegrationsController],
  exports: [IntegrationsRepository, IntegrationsService],
})
export class IntegrationsModule {}
