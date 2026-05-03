import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service.js';
import { AUDIT_ACTION } from '../audit-logs/audit-log.actions.js';
import {
  SatBlacklistsRepository,
  type SatBlacklistEntryRecord,
} from './sat-blacklists.repository.js';
import type { ListBlacklistDto } from './dto/list-blacklist.dto.js';
import type { ImportEntriesDto } from './dto/import-entries.dto.js';
import type { SatBlacklistType } from '../../database/schema/sat-blacklists.schema.js';

@Injectable()
export class SatBlacklistsService {
  constructor(
    private readonly repository: SatBlacklistsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async listEntries(dto: ListBlacklistDto) {
    const limit = dto.limit ?? 20;
    const offset = dto.offset ?? 0;
    return this.repository.findAll(limit, offset, {
      listType: dto.listType,
      q: dto.q,
    });
  }

  async checkTaxpayer(
    taxId: string,
    actorId: string,
  ): Promise<SatBlacklistEntryRecord[]> {
    const matches = await this.repository.findByTaxId(taxId);

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.SAT_BLACKLIST_CHECKED,
      resource: 'sat_blacklist',
      resourceId: taxId,
      metadata: { taxId, matchCount: matches.length },
    });

    return matches;
  }

  async importEntries(
    dto: ImportEntriesDto,
    actorId: string,
  ): Promise<SatBlacklistEntryRecord[]> {
    const insertData = dto.entries.map((entry) => ({
      taxId: entry.taxId.toUpperCase(),
      taxpayerName: entry.taxpayerName,
      listType: entry.listType as SatBlacklistType,
      publicationDate: entry.publicationDate,
      definitivoDate: entry.definitivoDate,
      notes: entry.notes,
      sourceUrl: entry.sourceUrl,
    }));

    const imported = await this.repository.upsertBatch(insertData);

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.SAT_BLACKLIST_ENTRY_IMPORTED,
      resource: 'sat_blacklist',
      resourceId: 'batch',
      metadata: { count: imported.length },
    });

    return imported;
  }

  async deleteEntry(id: string, actorId: string): Promise<void> {
    const entry = await this.repository.findById(id);

    if (!entry) {
      throw new NotFoundException(`SAT blacklist entry ${id} not found`);
    }

    await this.repository.deleteById(id);

    await this.auditLogsService.log({
      organizationId: 'system',
      actorId,
      action: AUDIT_ACTION.SAT_BLACKLIST_ENTRY_DELETED,
      resource: 'sat_blacklist',
      resourceId: id,
      metadata: { taxId: entry.taxId, listType: entry.listType },
    });
  }
}
