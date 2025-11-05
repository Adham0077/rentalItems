import {
  Controller,
  Get,
  Param,
  Delete,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { PenaltyService } from './penalty.service';
import { CreatePenaltyDto } from './dto/create-penalty.dto';
import { AuthGuard } from 'src/common/guard/auth.guard';
import { RolesGuard } from 'src/common/guard/role.guard';
import { Roles } from 'src/common/enum';
import { AccessRoles } from 'src/common/decorator/roles.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('penalties')
export class PenaltyController {
  constructor(private readonly penaltyService: PenaltyService) {}
  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Post()
  @ApiBearerAuth()
  async create(@Body() dto: CreatePenaltyDto) {
    return this.penaltyService.create(dto);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get()
  @ApiBearerAuth()
  async findAll() {
    const penalties = await this.penaltyService.findAll();
    return penalties.map((p) => ({
      id: p.id,
      amount: p.amount,
      days: p.days,
      reason: p.reason,
      client: {
        id: p.client.id,
        fullName: (p.client as any).full_name,
      },
      order: {
        id: p.order.id,
        endDate: (p.order as any).end_date,
      },
      createdAt: p.createdAt,
    }));
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get(':id')
  @ApiBearerAuth()
  async findOne(@Param('id') id: string) {
    const p = await this.penaltyService.findOne(id);
    return {
      id: p.id,
      amount: p.amount,
      days: p.days,
      reason: p.reason,
      client: {
        id: p.client.id,
        fullName: (p.client as any).full_name,
      },
      order: {
        id: p.order.id,
        endDate: (p.order as any).end_date,
      },
      createdAt: p.createdAt,
    };
  }
  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Delete(':id')
  @ApiBearerAuth()
  async remove(@Param('id') id: string) {
    await this.penaltyService.remove(id);
    return { message: 'Penalty successfully deleted' };
  }
}
