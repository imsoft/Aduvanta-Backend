import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermission } from '../../common/decorators/require-permission.decorator.js';
import { Session } from '../../common/decorators/session.decorator.js';
import type { ActiveSession } from '../../common/types/session.types.js';
import { PERMISSION } from '../permissions/permission.codes.js';
import { ShipmentsService } from './shipments.service.js';
import { CreateShipmentDto } from './dto/create-shipment.dto.js';
import { UpdateShipmentDto } from './dto/update-shipment.dto.js';
import { ListShipmentsDto } from './dto/list-shipments.dto.js';
import { ChangeShipmentStatusDto } from './dto/change-shipment-status.dto.js';
import { AddShipmentStageDto } from './dto/add-shipment-stage.dto.js';
import { AddShipmentCommentDto } from './dto/add-shipment-comment.dto.js';
import { LinkEntryDto } from './dto/link-entry.dto.js';

@Controller('shipments')
@UseGuards(AuthGuard, PermissionsGuard)
export class ShipmentsController {
  constructor(private readonly service: ShipmentsService) {}

  @Get()
  @RequirePermission(PERMISSION.SHIPMENTS_READ)
  async list(
    @Query() dto: ListShipmentsDto,
    @Headers('x-organization-id') organizationId: string,
  ) {
    const limit = dto.limit ?? 20;
    const offset = dto.offset ?? 0;
    return this.service.listShipments(organizationId, limit, offset, {
      q: dto.q,
      status: dto.status,
      type: dto.type,
    });
  }

  @Get('search')
  @RequirePermission(PERMISSION.SHIPMENTS_SEARCH)
  async search(
    @Query('q') q: string,
    @Query('limit') limitRaw: string,
    @Headers('x-organization-id') organizationId: string,
  ) {
    const limit = limitRaw ? Math.min(parseInt(limitRaw, 10), 100) : 20;
    return this.service.searchShipments(organizationId, q ?? '', limit);
  }

  @Get(':id')
  @RequirePermission(PERMISSION.SHIPMENTS_READ)
  async getById(
    @Param('id') id: string,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.getShipmentById(id, organizationId);
  }

  @Post()
  @RequirePermission(PERMISSION.SHIPMENTS_CREATE)
  async create(
    @Body() dto: CreateShipmentDto,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.createShipment(dto, session.user.id, organizationId);
  }

  @Patch(':id')
  @RequirePermission(PERMISSION.SHIPMENTS_UPDATE)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateShipmentDto,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.updateShipment(id, dto, session.user.id, organizationId);
  }

  @Delete(':id')
  @RequirePermission(PERMISSION.SHIPMENTS_DELETE)
  async delete(
    @Param('id') id: string,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    await this.service.deleteShipment(id, session.user.id, organizationId);
    return { deleted: true };
  }

  @Post(':id/status')
  @RequirePermission(PERMISSION.SHIPMENTS_CHANGE_STATUS)
  async changeStatus(
    @Param('id') id: string,
    @Body() dto: ChangeShipmentStatusDto,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.changeStatus(
      id,
      dto.status,
      session.user.id,
      organizationId,
      dto.reason,
    );
  }

  @Post(':id/stages')
  @RequirePermission(PERMISSION.SHIPMENTS_ADD_STAGE)
  async addStage(
    @Param('id') id: string,
    @Body() dto: AddShipmentStageDto,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.addStage(id, dto, session.user.id, organizationId);
  }

  @Patch(':id/stages/:stageId/complete')
  @RequirePermission(PERMISSION.SHIPMENTS_ADD_STAGE)
  async completeStage(
    @Param('id') id: string,
    @Param('stageId') stageId: string,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.completeStage(id, stageId, session.user.id, organizationId);
  }

  @Post(':id/comments')
  @RequirePermission(PERMISSION.SHIPMENTS_COMMENT)
  async addComment(
    @Param('id') id: string,
    @Body() dto: AddShipmentCommentDto,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.addComment(
      id,
      dto,
      session.user.id,
      session.user.name,
      organizationId,
    );
  }

  @Post(':id/entries')
  @RequirePermission(PERMISSION.SHIPMENTS_LINK_ENTRY)
  async linkEntry(
    @Param('id') id: string,
    @Body() dto: LinkEntryDto,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.service.linkEntry(id, dto, session.user.id, organizationId);
  }

  @Delete(':id/entries/:entryId')
  @RequirePermission(PERMISSION.SHIPMENTS_LINK_ENTRY)
  async unlinkEntry(
    @Param('id') id: string,
    @Param('entryId') entryId: string,
    @Session() session: ActiveSession,
    @Headers('x-organization-id') organizationId: string,
  ) {
    await this.service.unlinkEntry(id, entryId, session.user.id, organizationId);
    return { deleted: true };
  }
}
