import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module.js';
import { UsageModule } from '../usage/usage.module.js';
import { BillingOverridesModule } from '../billing-overrides/billing-overrides.module.js';
import { PlanEnforcementGuard } from '../../common/guards/plan-enforcement.guard.js';
import { MembershipsRepository } from './memberships.repository.js';
import { MembershipsService } from './memberships.service.js';
import { MembershipsController } from './memberships.controller.js';

@Module({
  imports: [AuthModule, UsersModule, SubscriptionsModule, UsageModule, BillingOverridesModule],
  providers: [MembershipsRepository, MembershipsService, PlanEnforcementGuard],
  controllers: [MembershipsController],
  exports: [MembershipsRepository, MembershipsService],
})
export class MembershipsModule {}
