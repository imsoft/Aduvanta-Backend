import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service.js';
import { AUDIT_ACTION } from '../audit-logs/audit-log.actions.js';
import {
  TradeAgreementsRepository,
  type TradeAgreementRecord,
  type TariffAgreementPreferenceRecord,
} from './trade-agreements.repository.js';
import type { CreateTradeAgreementDto } from './dto/create-trade-agreement.dto.js';
import type { UpdateTradeAgreementDto } from './dto/update-trade-agreement.dto.js';
import type { SetPreferenceDto } from './dto/set-preference.dto.js';

@Injectable()
export class TradeAgreementsService {
  constructor(
    private readonly repository: TradeAgreementsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // --- Trade Agreements ---

  async list(params: {
    q?: string;
    limit: number;
    offset: number;
  }): Promise<{ items: TradeAgreementRecord[]; total: number }> {
    return this.repository.findAll(params);
  }

  async getById(id: string): Promise<TradeAgreementRecord> {
    const agreement = await this.repository.findById(id);

    if (!agreement) {
      throw new NotFoundException(`Trade agreement ${id} not found`);
    }

    return agreement;
  }

  async create(
    dto: CreateTradeAgreementDto,
    actorId: string,
    organizationId: string,
  ): Promise<TradeAgreementRecord> {
    const existing = await this.repository.findByCode(dto.code);

    if (existing) {
      throw new BadRequestException(
        `Trade agreement with code ${dto.code} already exists`,
      );
    }

    const agreement = await this.repository.insert(dto);

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.TRADE_AGREEMENT_CREATED,
      resource: 'trade_agreement',
      resourceId: agreement.id,
      metadata: { code: agreement.code, name: agreement.name },
    });

    return agreement;
  }

  async update(
    id: string,
    dto: UpdateTradeAgreementDto,
    actorId: string,
    organizationId: string,
  ): Promise<TradeAgreementRecord> {
    await this.getById(id);

    // If code is being changed, validate uniqueness
    if (dto.code !== undefined) {
      const conflict = await this.repository.findByCode(dto.code);

      if (conflict && conflict.id !== id) {
        throw new BadRequestException(
          `Trade agreement with code ${dto.code} already exists`,
        );
      }
    }

    const updated = await this.repository.update(id, dto);

    if (!updated) {
      throw new NotFoundException(`Trade agreement ${id} not found`);
    }

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.TRADE_AGREEMENT_UPDATED,
      resource: 'trade_agreement',
      resourceId: id,
      metadata: { changes: dto },
    });

    return updated;
  }

  async remove(
    id: string,
    actorId: string,
    organizationId: string,
  ): Promise<void> {
    await this.getById(id);

    const deleted = await this.repository.delete(id);

    if (!deleted) {
      throw new NotFoundException(`Trade agreement ${id} not found`);
    }

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.TRADE_AGREEMENT_DELETED,
      resource: 'trade_agreement',
      resourceId: id,
      metadata: {},
    });
  }

  // --- Tariff Agreement Preferences ---

  async listPreferences(
    agreementId: string,
  ): Promise<TariffAgreementPreferenceRecord[]> {
    // Ensure the agreement exists
    await this.getById(agreementId);
    return this.repository.findPreferencesByAgreement(agreementId);
  }

  async listPreferencesByFraction(
    fractionId: string,
  ): Promise<TariffAgreementPreferenceRecord[]> {
    return this.repository.findPreferencesByFraction(fractionId);
  }

  async addPreference(
    agreementId: string,
    dto: SetPreferenceDto,
    actorId: string,
    organizationId: string,
  ): Promise<TariffAgreementPreferenceRecord> {
    // Ensure the agreement exists
    await this.getById(agreementId);

    const existing = await this.repository.findPreferenceByFractionAndAgreement(
      dto.fractionId,
      agreementId,
    );

    if (existing) {
      throw new BadRequestException(
        `A preference for fraction ${dto.fractionId} under agreement ${agreementId} already exists`,
      );
    }

    const preference = await this.repository.insertPreference({
      fractionId: dto.fractionId,
      agreementId,
      preferentialRate: dto.preferentialRate,
      notes: dto.notes,
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.TRADE_AGREEMENT_UPDATED,
      resource: 'tariff_agreement_preference',
      resourceId: preference.id,
      metadata: {
        agreementId,
        fractionId: dto.fractionId,
        preferentialRate: dto.preferentialRate,
      },
    });

    return preference;
  }

  async removePreference(
    agreementId: string,
    preferenceId: string,
    actorId: string,
    organizationId: string,
  ): Promise<void> {
    // Ensure the agreement exists
    await this.getById(agreementId);

    const preference = await this.repository.findPreferenceById(preferenceId);

    if (!preference || preference.agreementId !== agreementId) {
      throw new NotFoundException(`Preference ${preferenceId} not found`);
    }

    const deleted = await this.repository.deletePreference(preferenceId);

    if (!deleted) {
      throw new NotFoundException(`Preference ${preferenceId} not found`);
    }

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.TRADE_AGREEMENT_UPDATED,
      resource: 'tariff_agreement_preference',
      resourceId: preferenceId,
      metadata: { agreementId, deleted: true },
    });
  }
}
