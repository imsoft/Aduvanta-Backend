import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service.js';
import { AUDIT_ACTION } from '../audit-logs/audit-log.actions.js';
import {
  ShipmentsRepository,
  type ShipmentRecord,
  type ShipmentStageRecord,
  type ShipmentEntryRecord,
  type ShipmentCommentRecord,
} from './shipments.repository.js';
import type { CreateShipmentDto } from './dto/create-shipment.dto.js';
import type { UpdateShipmentDto } from './dto/update-shipment.dto.js';
import type { AddShipmentStageDto } from './dto/add-shipment-stage.dto.js';
import type { AddShipmentCommentDto } from './dto/add-shipment-comment.dto.js';
import type { LinkEntryDto } from './dto/link-entry.dto.js';

type ShipmentStatus = ShipmentRecord['status'];

// Valid status transitions: key is current status, value is set of allowed next statuses
const STATUS_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  PENDING: ['IN_TRANSIT', 'CANCELLED'],
  IN_TRANSIT: ['AT_CUSTOMS', 'CANCELLED'],
  AT_CUSTOMS: ['PREVIO', 'DISPATCHING', 'CANCELLED'],
  PREVIO: ['DISPATCHING'],
  DISPATCHING: ['MODULATION'],
  MODULATION: ['GREEN_LIGHT', 'RED_LIGHT'],
  GREEN_LIGHT: ['RELEASED'],
  RED_LIGHT: ['INSPECTION'],
  INSPECTION: ['RELEASED', 'HELD'],
  RELEASED: ['DELIVERED'],
  HELD: ['RELEASED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

const DELETABLE_STATUSES: ShipmentStatus[] = ['PENDING', 'CANCELLED'];

function generateTrackingNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hex = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, '0');
  return `SHP-${year}${month}${day}-${hex}`;
}

@Injectable()
export class ShipmentsService {
  constructor(
    private readonly repository: ShipmentsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async listShipments(
    organizationId: string,
    limit: number,
    offset: number,
    filters: { q?: string; status?: string; type?: string } = {},
  ) {
    return this.repository.findByOrganization(organizationId, limit, offset, filters);
  }

  async searchShipments(
    organizationId: string,
    q: string,
    limit: number,
  ): Promise<ShipmentRecord[]> {
    return this.repository.search(organizationId, q, limit);
  }

  async getShipmentById(
    id: string,
    organizationId: string,
  ): Promise<
    ShipmentRecord & {
      stages: ShipmentStageRecord[];
      entries: ShipmentEntryRecord[];
      comments: ShipmentCommentRecord[];
    }
  > {
    const shipment = await this.repository.findByOrganizationAndId(id, organizationId);

    if (!shipment) {
      throw new NotFoundException(`Shipment ${id} not found`);
    }

    const [stages, entries, comments] = await Promise.all([
      this.repository.findStagesByShipment(id),
      this.repository.findEntriesByShipment(id),
      this.repository.findCommentsByShipment(id),
    ]);

    return { ...shipment, stages, entries, comments };
  }

  async createShipment(
    dto: CreateShipmentDto,
    actorId: string,
    organizationId: string,
  ): Promise<ShipmentRecord> {
    const trackingNumber = dto.trackingNumber ?? generateTrackingNumber();

    const shipment = await this.repository.insert({
      organizationId,
      type: dto.type,
      trackingNumber,
      status: 'PENDING',
      clientReference: dto.clientReference,
      clientName: dto.clientName,
      clientTaxId: dto.clientTaxId,
      primaryEntryId: dto.primaryEntryId,
      goodsDescription: dto.goodsDescription,
      originCountry: dto.originCountry,
      originCity: dto.originCity,
      destinationCountry: dto.destinationCountry,
      destinationCity: dto.destinationCity,
      transportMode: dto.transportMode,
      carrierName: dto.carrierName,
      vesselName: dto.vesselName,
      voyageNumber: dto.voyageNumber,
      billOfLading: dto.billOfLading,
      containerNumbers: dto.containerNumbers,
      totalPackages: dto.totalPackages,
      totalGrossWeightKg: dto.totalGrossWeightKg,
      totalNetWeightKg: dto.totalNetWeightKg,
      declaredValueUsd: dto.declaredValueUsd,
      estimatedArrivalDate: dto.estimatedArrivalDate,
      actualArrivalDate: dto.actualArrivalDate,
      customsOfficeId: dto.customsOfficeId,
      metadata: dto.metadata,
      createdById: actorId,
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_CREATED,
      resource: 'shipment',
      resourceId: shipment.id,
      metadata: {
        trackingNumber: shipment.trackingNumber,
        type: shipment.type,
        clientReference: shipment.clientReference,
      },
    });

    return shipment;
  }

  async updateShipment(
    id: string,
    dto: UpdateShipmentDto,
    actorId: string,
    organizationId: string,
  ): Promise<ShipmentRecord> {
    await this.requireShipment(id, organizationId);

    const updated = await this.repository.update(id, {
      ...dto,
      updatedById: actorId,
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_UPDATED,
      resource: 'shipment',
      resourceId: id,
      metadata: dto as Record<string, unknown>,
    });

    return updated;
  }

  async deleteShipment(
    id: string,
    actorId: string,
    organizationId: string,
  ): Promise<void> {
    const shipment = await this.requireShipment(id, organizationId);

    if (!DELETABLE_STATUSES.includes(shipment.status)) {
      throw new BadRequestException(
        `Shipment cannot be deleted in status ${shipment.status}. Only PENDING or CANCELLED shipments can be deleted.`,
      );
    }

    await this.repository.delete(id);

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_DELETED,
      resource: 'shipment',
      resourceId: id,
      metadata: {
        trackingNumber: shipment.trackingNumber,
        status: shipment.status,
      },
    });
  }

  async changeStatus(
    id: string,
    newStatus: ShipmentStatus,
    actorId: string,
    organizationId: string,
    reason?: string,
  ): Promise<ShipmentRecord> {
    const shipment = await this.requireShipment(id, organizationId);

    const allowed = STATUS_TRANSITIONS[shipment.status];
    if (!allowed.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${shipment.status} to ${newStatus}. Allowed transitions: ${allowed.join(', ') || 'none'}.`,
      );
    }

    const updated = await this.repository.update(id, {
      status: newStatus,
      updatedById: actorId,
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_STATUS_CHANGED,
      resource: 'shipment',
      resourceId: id,
      metadata: {
        previousStatus: shipment.status,
        newStatus,
        reason,
      },
    });

    return updated;
  }

  async addStage(
    shipmentId: string,
    dto: AddShipmentStageDto,
    actorId: string,
    organizationId: string,
  ): Promise<ShipmentStageRecord> {
    await this.requireShipment(shipmentId, organizationId);

    const stage = await this.repository.insertStage({
      shipmentId,
      stageName: dto.stageName,
      stageLabel: dto.stageLabel,
      startedAt: new Date(dto.startedAt),
      completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined,
      location: dto.location,
      notes: dto.notes,
      metadata: dto.metadata,
      performedById: actorId,
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_STAGE_ADDED,
      resource: 'shipment',
      resourceId: shipmentId,
      metadata: {
        stageId: stage.id,
        stageName: dto.stageName,
        stageLabel: dto.stageLabel,
      },
    });

    return stage;
  }

  async completeStage(
    shipmentId: string,
    stageId: string,
    actorId: string,
    organizationId: string,
  ): Promise<ShipmentStageRecord> {
    await this.requireShipment(shipmentId, organizationId);

    const stage = await this.repository.findStageById(stageId);

    if (!stage || stage.shipmentId !== shipmentId) {
      throw new NotFoundException(`Stage ${stageId} not found on shipment ${shipmentId}`);
    }

    if (stage.completedAt) {
      throw new BadRequestException(`Stage ${stageId} is already completed`);
    }

    const updated = await this.repository.updateStage(stageId, {
      completedAt: new Date(),
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_STAGE_COMPLETED,
      resource: 'shipment',
      resourceId: shipmentId,
      metadata: {
        stageId,
        stageName: stage.stageName,
      },
    });

    return updated;
  }

  async addComment(
    shipmentId: string,
    dto: AddShipmentCommentDto,
    actorId: string,
    actorName: string,
    organizationId: string,
  ): Promise<ShipmentCommentRecord> {
    await this.requireShipment(shipmentId, organizationId);

    const comment = await this.repository.insertComment({
      shipmentId,
      authorId: actorId,
      authorName: actorName,
      content: dto.content,
      visibleToClient: dto.visibleToClient ? 'true' : 'false',
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_COMMENT_ADDED,
      resource: 'shipment',
      resourceId: shipmentId,
      metadata: {
        commentId: comment.id,
        visibleToClient: dto.visibleToClient ?? false,
      },
    });

    return comment;
  }

  async linkEntry(
    shipmentId: string,
    dto: LinkEntryDto,
    actorId: string,
    organizationId: string,
  ): Promise<ShipmentEntryRecord> {
    await this.requireShipment(shipmentId, organizationId);

    const existing = await this.repository.findEntryLink(shipmentId, dto.entryId);
    if (existing) {
      throw new BadRequestException(
        `Entry ${dto.entryId} is already linked to shipment ${shipmentId}`,
      );
    }

    const entry = await this.repository.insertEntry({
      shipmentId,
      entryId: dto.entryId,
      relationship: dto.relationship ?? 'PRIMARY',
    });

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_ENTRY_LINKED,
      resource: 'shipment',
      resourceId: shipmentId,
      metadata: {
        entryId: dto.entryId,
        relationship: entry.relationship,
      },
    });

    return entry;
  }

  async unlinkEntry(
    shipmentId: string,
    entryId: string,
    actorId: string,
    organizationId: string,
  ): Promise<void> {
    await this.requireShipment(shipmentId, organizationId);

    const link = await this.repository.findEntryLinkById(entryId);

    if (!link || link.shipmentId !== shipmentId) {
      throw new NotFoundException(
        `Entry link ${entryId} not found on shipment ${shipmentId}`,
      );
    }

    await this.repository.deleteEntry(entryId);

    await this.auditLogsService.log({
      organizationId,
      actorId,
      action: AUDIT_ACTION.SHIPMENT_ENTRY_UNLINKED,
      resource: 'shipment',
      resourceId: shipmentId,
      metadata: {
        entryLinkId: entryId,
        customsEntryId: link.entryId,
      },
    });
  }

  private async requireShipment(
    id: string,
    organizationId: string,
  ): Promise<ShipmentRecord> {
    const shipment = await this.repository.findByOrganizationAndId(id, organizationId);

    if (!shipment) {
      throw new NotFoundException(`Shipment ${id} not found`);
    }

    return shipment;
  }
}
