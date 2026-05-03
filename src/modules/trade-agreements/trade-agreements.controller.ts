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
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermission } from '../../common/decorators/require-permission.decorator.js';
import { Session } from '../../common/decorators/session.decorator.js';
import type { ActiveSession } from '../../common/types/session.types.js';
import { PERMISSION } from '../permissions/permission.codes.js';
import { TradeAgreementsService } from './trade-agreements.service.js';
import { CreateTradeAgreementDto } from './dto/create-trade-agreement.dto.js';
import { UpdateTradeAgreementDto } from './dto/update-trade-agreement.dto.js';
import { SetPreferenceDto } from './dto/set-preference.dto.js';

@Controller('trade-agreements')
@UseGuards(AuthGuard, PermissionsGuard)
export class TradeAgreementsController {
  constructor(private readonly tradeAgreementsService: TradeAgreementsService) {}

  // --- Trade Agreements (global catalog) ---

  @Get()
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_READ)
  async list(
    @Query('q') q?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.tradeAgreementsService.list({
      q,
      limit: limit ? parseInt(limit, 10) : 20,
      offset: offset ? parseInt(offset, 10) : 0,
    });
  }

  @Get('preferences/by-fraction/:fractionId')
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_READ)
  async listPreferencesByFraction(@Param('fractionId') fractionId: string) {
    return this.tradeAgreementsService.listPreferencesByFraction(fractionId);
  }

  @Get(':id')
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_READ)
  async getById(@Param('id') id: string) {
    return this.tradeAgreementsService.getById(id);
  }

  @Get(':id/preferences')
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_READ)
  async listPreferences(@Param('id') id: string) {
    return this.tradeAgreementsService.listPreferences(id);
  }

  @Post()
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_CREATE)
  async create(
    @Body() dto: CreateTradeAgreementDto,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.tradeAgreementsService.create(dto, session.user.id, organizationId);
  }

  @Patch(':id')
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_UPDATE)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTradeAgreementDto,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.tradeAgreementsService.update(id, dto, session.user.id, organizationId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_DELETE)
  async remove(
    @Param('id') id: string,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.tradeAgreementsService.remove(id, session.user.id, organizationId);
  }

  // --- Tariff Agreement Preferences ---

  @Post(':id/preferences')
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_UPDATE)
  async addPreference(
    @Param('id') id: string,
    @Body() dto: SetPreferenceDto,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.tradeAgreementsService.addPreference(
      id,
      dto,
      session.user.id,
      organizationId,
    );
  }

  @Delete(':id/preferences/:preferenceId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission(PERMISSION.TRADE_AGREEMENTS_UPDATE)
  async removePreference(
    @Param('id') id: string,
    @Param('preferenceId') preferenceId: string,
    @Headers('x-organization-id') organizationId: string,
    @Session() session: ActiveSession,
  ) {
    return this.tradeAgreementsService.removePreference(
      id,
      preferenceId,
      session.user.id,
      organizationId,
    );
  }
}
