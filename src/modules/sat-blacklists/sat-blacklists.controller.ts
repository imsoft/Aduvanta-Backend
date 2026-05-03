import {
  Controller,
  Get,
  Post,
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
import { SatBlacklistsService } from './sat-blacklists.service.js';
import { ListBlacklistDto } from './dto/list-blacklist.dto.js';
import { ImportEntriesDto } from './dto/import-entries.dto.js';

@Controller('sat-blacklists')
@UseGuards(AuthGuard, PermissionsGuard)
export class SatBlacklistsController {
  constructor(private readonly service: SatBlacklistsService) {}

  @Get()
  @RequirePermission(PERMISSION.SAT_BLACKLISTS_READ)
  async list(@Query() dto: ListBlacklistDto) {
    return this.service.listEntries(dto);
  }

  @Get('check/:taxId')
  @RequirePermission(PERMISSION.SAT_BLACKLISTS_CHECK)
  async check(
    @Param('taxId') taxId: string,
    @Session() session: ActiveSession,
  ) {
    return this.service.checkTaxpayer(taxId, session.user.id);
  }

  @Post('import')
  @RequirePermission(PERMISSION.SAT_BLACKLISTS_IMPORT)
  async import(
    @Body() dto: ImportEntriesDto,
    @Session() session: ActiveSession,
  ) {
    return this.service.importEntries(dto, session.user.id);
  }

  @Delete(':id')
  @RequirePermission(PERMISSION.SAT_BLACKLISTS_IMPORT)
  async delete(
    @Param('id') id: string,
    @Session() session: ActiveSession,
  ) {
    await this.service.deleteEntry(id, session.user.id);
    return { success: true };
  }
}
