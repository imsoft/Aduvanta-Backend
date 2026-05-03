import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service.js';
import { AUDIT_ACTION } from '../audit-logs/audit-log.actions.js';
import {
  NomsRepository,
  type NomRecord,
  type NomFractionLinkRecord,
} from './noms.repository.js';
import type { CreateNomDto } from './dto/create-nom.dto.js';
import type { UpdateNomDto } from './dto/update-nom.dto.js';
import type { ListNomsDto } from './dto/list-noms.dto.js';
import type { LinkFractionDto } from './dto/link-fraction.dto.js';
import type { NomApplication } from '../../database/schema/noms.schema.js';

@Injectable()
export class NomsService {
  constructor(
    private readonly repository: NomsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async listNoms(dto: ListNomsDto) {
    const limit = dto.limit ?? 20;
    const offset = dto.offset ?? 0;
    return this.repository.findAll(limit, offset, {
      application: dto.application,
      status: dto.status,
      q: dto.q,
    });
  }

  async getNomById(
    id: string,
  ): Promise<NomRecord & { fractions: NomFractionLinkRecord[] }> {
    const nom = await this.repository.findById(id);

    if (!nom) {
      throw new NotFoundException(`NOM ${id} not found`);
    }

    const fractions = await this.repository.findLinksByNom(id);

    return { ...nom, fractions };
  }

  async getNomsByFraction(fractionId: string): Promise<NomRecord[]> {
    return this.repository.findByFraction(fractionId);
  }

  async createNom(dto: CreateNomDto, actorId: string): Promise<NomRecord> {
    const nom = await this.repository.insert({
      nomKey: dto.nomKey,
      title: dto.title,
      issuingAuthority: dto.issuingAuthority,
      application: dto.application as NomApplication,
      publicationDate: dto.publicationDate,
      effectiveDate: dto.effectiveDate,
      status: dto.status ?? 'ACTIVE',
      notes: dto.notes,
      doiUrl: dto.doiUrl,
    });

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.NOM_CREATED,
      resource: 'nom',
      resourceId: nom.id,
      metadata: { nomKey: nom.nomKey, application: nom.application },
    });

    return nom;
  }

  async updateNom(
    id: string,
    dto: UpdateNomDto,
    actorId: string,
  ): Promise<NomRecord> {
    const existing = await this.repository.findById(id);

    if (!existing) {
      throw new NotFoundException(`NOM ${id} not found`);
    }

    const updated = await this.repository.update(id, {
      title: dto.title,
      issuingAuthority: dto.issuingAuthority,
      application: dto.application as NomApplication | undefined,
      publicationDate: dto.publicationDate,
      effectiveDate: dto.effectiveDate,
      status: dto.status,
      notes: dto.notes,
      doiUrl: dto.doiUrl,
    });

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.NOM_UPDATED,
      resource: 'nom',
      resourceId: id,
      metadata: { nomKey: existing.nomKey, fields: Object.keys(dto) },
    });

    return updated;
  }

  async deleteNom(id: string, actorId: string): Promise<void> {
    const existing = await this.repository.findById(id);

    if (!existing) {
      throw new NotFoundException(`NOM ${id} not found`);
    }

    await this.repository.deleteById(id);

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.NOM_DELETED,
      resource: 'nom',
      resourceId: id,
      metadata: { nomKey: existing.nomKey },
    });
  }

  async linkFraction(
    nomId: string,
    dto: LinkFractionDto,
    actorId: string,
  ): Promise<NomFractionLinkRecord> {
    const nom = await this.repository.findById(nomId);

    if (!nom) {
      throw new NotFoundException(`NOM ${nomId} not found`);
    }

    const link = await this.repository.insertFractionLink({
      nomId,
      fractionId: dto.fractionId,
      conditions: dto.conditions,
    });

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.NOM_FRACTION_LINKED,
      resource: 'nom',
      resourceId: nomId,
      metadata: { fractionId: dto.fractionId },
    });

    return link;
  }

  async unlinkFraction(
    nomId: string,
    linkId: string,
    actorId: string,
  ): Promise<void> {
    const nom = await this.repository.findById(nomId);

    if (!nom) {
      throw new NotFoundException(`NOM ${nomId} not found`);
    }

    const link = await this.repository.findLinkById(linkId);

    if (!link || link.nomId !== nomId) {
      throw new NotFoundException(`Fraction link ${linkId} not found for NOM ${nomId}`);
    }

    await this.repository.deleteFractionLink(linkId);

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.NOM_FRACTION_UNLINKED,
      resource: 'nom',
      resourceId: nomId,
      metadata: { linkId, fractionId: link.fractionId },
    });
  }
}
