import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { ImmexProgramsRepository } from './immex-programs.repository.js';
import { ImmexProgramsService } from './immex-programs.service.js';
import { ImmexInventoryRepository } from './immex-inventory.repository.js';
import { ImmexInventoryService } from './immex-inventory.service.js';
import { ImmexProgramsController } from './immex-programs.controller.js';

@Module({
  imports: [AuthModule],
  providers: [
    ImmexProgramsRepository,
    ImmexProgramsService,
    ImmexInventoryRepository,
    ImmexInventoryService,
    PermissionsGuard,
  ],
  controllers: [ImmexProgramsController],
  exports: [ImmexProgramsService, ImmexInventoryService],
})
export class ImmexProgramsModule {}
