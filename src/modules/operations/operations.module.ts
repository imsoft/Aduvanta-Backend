import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ClientsModule } from '../clients/clients.module.js';
import { MembershipsModule } from '../memberships/memberships.module.js';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module.js';
import { UsageModule } from '../usage/usage.module.js';
import { BillingOverridesModule } from '../billing-overrides/billing-overrides.module.js';
import { PlanEnforcementGuard } from '../../common/guards/plan-enforcement.guard.js';
import { OperationsRepository } from './operations.repository.js';
import { OperationsService } from './operations.service.js';
import { OperationsController } from './operations.controller.js';

@Module({
  imports: [AuthModule, ClientsModule, MembershipsModule, SubscriptionsModule, UsageModule, BillingOverridesModule],
  providers: [OperationsRepository, OperationsService, PlanEnforcementGuard],
  controllers: [OperationsController],
  exports: [OperationsRepository, OperationsService],
})
export class OperationsModule {}
