import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service.js';
import { AUDIT_ACTION } from '../audit-logs/audit-log.actions.js';
import {
  CustomsPatentsRepository,
  type CustomsPatentRecord,
} from './customs-patents.repository.js';
import type { CreateCustomsPatentDto } from './dto/create-customs-patent.dto.js';
import type { UpdateCustomsPatentDto } from './dto/update-customs-patent.dto.js';

@Injectable()
export class CustomsPatentsService {
  constructor(
    private readonly repository: CustomsPatentsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async list(organizationId: string): Promise<CustomsPatentRecord[]> {
    return this.repository.findByOrganization(organizationId);
  }

  async getById(id: string, organizationId: string): Promise<CustomsPatentRecord> {
    const patent = await this.repository.findById(id);

    if (!patent || patent.organizationId !== organizationId) {
      throw new NotFoundException(`Customs patent ${id} not found`);
    }

    return patent;
  }

  async create(
    organizationId: string,
    dto: CreateCustomsPatentDto,
    actorId: string,
  ): Promise<CustomsPatentRecord> {
    const existing = await this.repository.findByPatentNumberAndOrg(
      dto.patentNumber,
      organizationId,
    );

    if (existing) {
      throw new BadRequestException(
        `Patent number ${dto.patentNumber} already exists in this organization`,
      );
    }

    const patent = await this.repository.insert({
      ...dto,
      organizationId,
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.CUSTOMS_PATENT_CREATED,
      resource: 'customs_patent',
      resourceId: patent.id,
      metadata: {
        patentNumber: patent.patentNumber,
        brokerName: patent.brokerName,
      },
    });

    return patent;
  }

  async update(
    id: string,
    organizationId: string,
    dto: UpdateCustomsPatentDto,
    actorId: string,
  ): Promise<CustomsPatentRecord> {
    // Confirm the record belongs to this organization
    await this.getById(id, organizationId);

    // If patentNumber is being changed, validate uniqueness
    if (dto.patentNumber !== undefined) {
      const conflict = await this.repository.findByPatentNumberAndOrg(
        dto.patentNumber,
        organizationId,
      );

      if (conflict && conflict.id !== id) {
        throw new BadRequestException(
          `Patent number ${dto.patentNumber} already exists in this organization`,
        );
      }
    }

    const updated = await this.repository.update(id, organizationId, dto);

    if (!updated) {
      throw new NotFoundException(`Customs patent ${id} not found`);
    }

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.CUSTOMS_PATENT_UPDATED,
      resource: 'customs_patent',
      resourceId: id,
      metadata: { changes: dto },
    });

    return updated;
  }

  async remove(
    id: string,
    organizationId: string,
    actorId: string,
  ): Promise<void> {
    // Confirm the record belongs to this organization
    await this.getById(id, organizationId);

    const deleted = await this.repository.delete(id, organizationId);

    if (!deleted) {
      throw new NotFoundException(`Customs patent ${id} not found`);
    }

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.CUSTOMS_PATENT_DELETED,
      resource: 'customs_patent',
      resourceId: id,
      metadata: {},
    });
  }
}
