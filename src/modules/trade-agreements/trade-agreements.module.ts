import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { TradeAgreementsRepository } from './trade-agreements.repository.js';
import { TradeAgreementsService } from './trade-agreements.service.js';
import { TradeAgreementsController } from './trade-agreements.controller.js';

@Module({
  imports: [AuthModule],
  providers: [TradeAgreementsRepository, TradeAgreementsService, PermissionsGuard],
  controllers: [TradeAgreementsController],
  exports: [TradeAgreementsService],
})
export class TradeAgreementsModule {}
