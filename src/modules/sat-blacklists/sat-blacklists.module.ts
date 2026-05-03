import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { SatBlacklistsRepository } from './sat-blacklists.repository.js';
import { SatBlacklistsService } from './sat-blacklists.service.js';
import { SatBlacklistsController } from './sat-blacklists.controller.js';

@Module({
  imports: [AuthModule],
  providers: [SatBlacklistsRepository, SatBlacklistsService, PermissionsGuard],
  controllers: [SatBlacklistsController],
  exports: [SatBlacklistsService],
})
export class SatBlacklistsModule {}
