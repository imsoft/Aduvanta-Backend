import { Injectable, NotFoundException } from '@nestjs/common';
import { ImmexInventoryRepository } from './immex-inventory.repository.js';
import { ImmexProgramsRepository } from './immex-programs.repository.js';
import type { immexInventoryMovements } from '../../database/schema/index.js';

type MovementInsert = typeof immexInventoryMovements.$inferInsert;

export interface RecordMovementDto {
  movementType:
    | 'IMPORT_TEMP'
    | 'EXPORT_VIRTUAL'
    | 'DEFINITIVE_EXPORT'
    | 'RETURN'
    | 'DEFINITIVE_CHANGE'
    | 'SCRAP'
    | 'ADJUSTMENT';
  tariffFraction: string;
  description: string;
  quantity: number;
  unitOfMeasure: string;
  valueUsd?: number;
  exchangeRate?: number;
  pedimentoNumber?: string;
  pedimentoDate?: string;
  relatedMovementId?: string;
  notes?: string;
}

@Injectable()
export class ImmexInventoryService {
  constructor(
    private readonly inventoryRepo: ImmexInventoryRepository,
    private readonly programsRepo: ImmexProgramsRepository,
  ) {}

  async recordMovement(
    programId: string,
    organizationId: string,
    actorId: string,
    dto: RecordMovementDto,
  ) {
    const program = await this.programsRepo.findByOrganizationAndId(programId, organizationId);
    if (!program) throw new NotFoundException('IMMEX program not found');

    const data: MovementInsert = {
      organizationId,
      programId,
      movementType: dto.movementType,
      tariffFraction: dto.tariffFraction,
      description: dto.description,
      quantity: dto.quantity.toString(),
      unitOfMeasure: dto.unitOfMeasure,
      valueUsd: dto.valueUsd?.toString(),
      exchangeRate: dto.exchangeRate?.toString(),
      pedimentoNumber: dto.pedimentoNumber,
      pedimentoDate: dto.pedimentoDate,
      relatedMovementId: dto.relatedMovementId,
      notes: dto.notes,
      createdById: actorId,
    };

    return this.inventoryRepo.insert(data);
  }

  async listMovements(
    programId: string,
    organizationId: string,
    limit: number,
    offset: number,
  ) {
    const program = await this.programsRepo.findByOrganizationAndId(programId, organizationId);
    if (!program) throw new NotFoundException('IMMEX program not found');
    return this.inventoryRepo.findByProgram(programId, organizationId, limit, offset);
  }

  async getBalance(programId: string, organizationId: string) {
    const program = await this.programsRepo.findByOrganizationAndId(programId, organizationId);
    if (!program) throw new NotFoundException('IMMEX program not found');
    const balance = await this.inventoryRepo.getBalance(programId, organizationId);
    return {
      programId,
      program: { programNumber: program.programNumber, businessName: program.businessName },
      balance,
    };
  }

  async getPendingReturns(programId: string, organizationId: string) {
    const program = await this.programsRepo.findByOrganizationAndId(programId, organizationId);
    if (!program) throw new NotFoundException('IMMEX program not found');
    const pending = await this.inventoryRepo.getPendingReturns(programId, organizationId);
    return { programId, total: pending.length, items: pending };
  }
}
