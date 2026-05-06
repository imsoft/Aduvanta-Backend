import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { TariffClassificationModule } from '../tariff-classification/tariff-classification.module.js';
import { SaaiGeneratorService } from './saai-generator.service.js';
import { SaaiGeneratorController } from './saai-generator.controller.js';
import { GlosadorService } from './glosador.service.js';

@Module({
  imports: [AuthModule, TariffClassificationModule],
  providers: [SaaiGeneratorService, PermissionsGuard, GlosadorService],
  controllers: [SaaiGeneratorController],
  exports: [SaaiGeneratorService, GlosadorService],
})
export class SaaiGeneratorModule {}
