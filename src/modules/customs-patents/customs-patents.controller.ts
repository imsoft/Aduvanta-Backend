import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermission } from '../../common/decorators/require-permission.decorator.js';
import { Session } from '../../common/decorators/session.decorator.js';
import type { ActiveSession } from '../../common/types/session.types.js';
import { PERMISSION } from '../permissions/permission.codes.js';
import { CustomsPatentsService } from './customs-patents.service.js';
import { CreateCustomsPatentDto } from './dto/create-customs-patent.dto.js';
import { UpdateCustomsPatentDto } from './dto/update-customs-patent.dto.js';

@Controller('customs-patents')
@UseGuards(AuthGuard, PermissionsGuard)
export class CustomsPatentsController {
  constructor(private readonly customsPatentsService: CustomsPatentsService) {}

  @Get()
  @RequirePermission(PERMISSION.CUSTOMS_PATENTS_READ)
  async list(@Headers('x-organization-id') organizationId: string) {
    return this.customsPatentsService.list(organizationId);
  }

  @Get(':id')
  @RequirePermission(PERMISSION.CUSTOMS_PATENTS_READ)
  async getById(
    @Param('id') id: string,
    @Headers('x-organization-id') organizationId: string,
  ) {
    return this.customsPatentsService.getById(id, organizationId);
  }

  @Post()
  @RequirePermission(PERMISSION.CUSTOMS_PATENTS_CREATE)
  async create(
    @Body() dto: CreateCustomsPatentDto,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.customsPatentsService.create(organizationId, dto, session.user.id);
  }

  @Patch(':id')
  @RequirePermission(PERMISSION.CUSTOMS_PATENTS_UPDATE)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomsPatentDto,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.customsPatentsService.update(id, organizationId, dto, session.user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission(PERMISSION.CUSTOMS_PATENTS_DELETE)
  async remove(
    @Param('id') id: string,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.customsPatentsService.remove(id, organizationId, session.user.id);
  }
}
