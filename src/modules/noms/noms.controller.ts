import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermission } from '../../common/decorators/require-permission.decorator.js';
import { Session } from '../../common/decorators/session.decorator.js';
import type { ActiveSession } from '../../common/types/session.types.js';
import { PERMISSION } from '../permissions/permission.codes.js';
import { NomsService } from './noms.service.js';
import { ListNomsDto } from './dto/list-noms.dto.js';
import { CreateNomDto } from './dto/create-nom.dto.js';
import { UpdateNomDto } from './dto/update-nom.dto.js';
import { LinkFractionDto } from './dto/link-fraction.dto.js';

@Controller('noms')
@UseGuards(AuthGuard, PermissionsGuard)
export class NomsController {
  constructor(private readonly service: NomsService) {}

  @Get()
  @RequirePermission(PERMISSION.NOMS_READ)
  async list(@Query() dto: ListNomsDto) {
    return this.service.listNoms(dto);
  }

  @Get('by-fraction/:fractionId')
  @RequirePermission(PERMISSION.NOMS_READ)
  async getByFraction(@Param('fractionId') fractionId: string) {
    return this.service.getNomsByFraction(fractionId);
  }

  @Get(':id')
  @RequirePermission(PERMISSION.NOMS_READ)
  async getById(@Param('id') id: string) {
    return this.service.getNomById(id);
  }

  @Post()
  @RequirePermission(PERMISSION.NOMS_CREATE)
  async create(
    @Body() dto: CreateNomDto,
    @Session() session: ActiveSession,
  ) {
    return this.service.createNom(dto, session.user.id);
  }

  @Patch(':id')
  @RequirePermission(PERMISSION.NOMS_UPDATE)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateNomDto,
    @Session() session: ActiveSession,
  ) {
    return this.service.updateNom(id, dto, session.user.id);
  }

  @Delete(':id')
  @RequirePermission(PERMISSION.NOMS_DELETE)
  async delete(
    @Param('id') id: string,
    @Session() session: ActiveSession,
  ) {
    await this.service.deleteNom(id, session.user.id);
    return { success: true };
  }

  @Post(':id/fractions')
  @RequirePermission(PERMISSION.NOMS_UPDATE)
  async linkFraction(
    @Param('id') id: string,
    @Body() dto: LinkFractionDto,
    @Session() session: ActiveSession,
  ) {
    return this.service.linkFraction(id, dto, session.user.id);
  }

  @Delete(':id/fractions/:linkId')
  @RequirePermission(PERMISSION.NOMS_UPDATE)
  async unlinkFraction(
    @Param('id') id: string,
    @Param('linkId') linkId: string,
    @Session() session: ActiveSession,
  ) {
    await this.service.unlinkFraction(id, linkId, session.user.id);
    return { success: true };
  }
}
