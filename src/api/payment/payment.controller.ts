import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PaymentPaginationDto } from 'src/common/dto/payment-query.dto';
import { PaymentStatus } from 'src/core/entity/payment.entity';
import { ILike } from 'typeorm';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PaymentService } from './payment.service';
import { AuthGuard } from 'src/common/guard/auth.guard';
import { RolesGuard } from 'src/common/guard/role.guard';
import { AccessRoles } from 'src/common/decorator/roles.decorator';
import { Roles } from 'src/common/enum';
import { ApiBearerAuth } from '@nestjs/swagger';
import { GetRequestUser } from 'src/common/decorator/get-request-user.decorator';
import type { IToken } from 'src/infrastructure/token/interface';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN, 'ID')
  @Post(':id')
  @ApiBearerAuth()
  create(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentService.create(createPaymentDto);
  }
  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get()
  @ApiBearerAuth()
  async findAllWithPagination(@Query() queryDto: PaymentPaginationDto) {
    const { page = 0, limit = 10, user_name, status } = queryDto;
    const where = user_name
      ? { client_id: { user_name: ILike(`%${user_name}%`) } }
      : status
        ? { status }
        : { status: PaymentStatus.PAID };

    return this.paymentService.findAllWithPagination({
      where,
      order: { createdAt: 'DESC' },
      relations: ['client_id', 'order_id'],
      skip: page,
      take: limit,
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get('all')
  @ApiBearerAuth()
  findAll() {
    return this.paymentService.findAll({
      relations: ['client_id', 'order_id'],
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get(':id')
  @ApiBearerAuth()
  findOne(@Param('id') id: string) {
    return this.paymentService.findOneBy({
      where: { id },
      relations: ['client_id', 'order_id'],
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Patch(':id')
  @ApiBearerAuth()
  update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    return this.paymentService.update(id, updatePaymentDto);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get('order/:id')
  @ApiBearerAuth()
  getByOrder(@Param('id') orderId: string) {
    return this.paymentService.getPaymentsByOrderId(orderId);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN, 'ID')
  @Get('client/:id')
  @ApiBearerAuth()
  getByClient(
    @GetRequestUser('user') user: IToken,
    @Param('id') clientId: string,
  ) {
    return this.paymentService.getPaymentsByClientId(clientId, user);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Post(':id/refund')
  @ApiBearerAuth()
  refund(@Param('id') id: string) {
    return this.paymentService.refundPayment(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Post(':id/verify')
  @ApiBearerAuth()
  verify(@Param('id') id: string) {
    return this.paymentService.verifyPayment(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get('total/client/:clientId')
  @ApiBearerAuth()
  calculateTotalByClient(@Param('clientId') clientId: string) {
    return this.paymentService.calculateTotalPaymentsByClient(clientId);
  }
}
