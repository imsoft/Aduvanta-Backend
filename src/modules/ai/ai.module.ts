import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AuditLogsModule } from '../audit-logs/audit-logs.module.js';
import { OperationsModule } from '../operations/operations.module.js';
import { OperationComplianceModule } from '../operation-compliance/operation-compliance.module.js';
import { OperationFinanceModule } from '../operation-finance/operation-finance.module.js';
import { TariffClassificationModule } from '../tariff-classification/tariff-classification.module.js';
import { AiSearchService } from './ai-search.service.js';
import { AiSignalsService } from './ai-signals.service.js';
import { AiSummariesService } from './ai-summaries.service.js';
import { GeminiService } from './gemini.service.js';
import { TariffClassifierService } from './tariff-classifier.service.js';
import { AiCopilotService } from './ai-copilot.service.js';
import { AiController } from './ai.controller.js';

@Module({
  imports: [
    AuthModule,
    AuditLogsModule,
    OperationsModule,
    OperationComplianceModule,
    OperationFinanceModule,
    TariffClassificationModule,
  ],
  providers: [
    AiSearchService,
    AiSignalsService,
    AiSummariesService,
    GeminiService,
    TariffClassifierService,
    AiCopilotService,
  ],
  controllers: [AiController],
  exports: [GeminiService, TariffClassifierService, AiCopilotService],
})
export class AiModule {}
