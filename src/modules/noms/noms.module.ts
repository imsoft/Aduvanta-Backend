import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { NomsRepository } from './noms.repository.js';
import { NomsService } from './noms.service.js';
import { NomsController } from './noms.controller.js';

@Module({
  imports: [AuthModule],
  providers: [NomsRepository, NomsService, PermissionsGuard],
  controllers: [NomsController],
  exports: [NomsService],
})
export class NomsModule {}
