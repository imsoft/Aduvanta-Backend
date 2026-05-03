import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { CustomsPatentsRepository } from './customs-patents.repository.js';
import { CustomsPatentsService } from './customs-patents.service.js';
import { CustomsPatentsController } from './customs-patents.controller.js';

@Module({
  imports: [AuthModule],
  providers: [CustomsPatentsRepository, CustomsPatentsService, PermissionsGuard],
  controllers: [CustomsPatentsController],
  exports: [CustomsPatentsService],
})
export class CustomsPatentsModule {}
