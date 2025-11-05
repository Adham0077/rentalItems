import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrderQueryDto } from 'src/common/dto/order-query.dto';
import { QueryPaginationDto } from 'src/common/dto/query-pagination.dto';
import { ILike } from 'typeorm';
import { CreateOrderDto, ExtendOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderService } from './order.service';
import { AuthGuard } from 'src/common/guard/auth.guard';
import { RolesGuard } from 'src/common/guard/role.guard';
import { AccessRoles } from 'src/common/decorator/roles.decorator';
import { Roles } from 'src/common/enum';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN, Roles.CLIENT)
  @Post()
  @ApiBearerAuth()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get('find-all')
  @ApiBearerAuth()
  async findAll() {
    return this.orderService.findAll({
      relations: ['client_id', 'item_id', 'payment_id', 'penalty'],
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get()
  @ApiBearerAuth()
  async findAllWithPagination(@Query() queryDto: OrderQueryDto) {
    const { page, limit, client_number, lessor_number } = queryDto;
    const where = client_number
      ? { client_id: { phone_number: ILike(`%${client_number}%`) } }
      : lessor_number
        ? { lessor_id: { phone_number: ILike(`%${lessor_number}%`) } }
        : {};

    return this.orderService.findAllWithPagination({
      where,
      order: { createdAt: 'DESC' },
      relations: ['client_id', 'item_id', 'payment_id', 'penalty'],
      skip: page,
      take: limit,
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN, 'ID')
  @Get('client/:id')
  @ApiBearerAuth()
  async findAllOrdersForClient(
    @Query() queryDto: QueryPaginationDto,
    @Param('id') id: string,
  ) {
    const { page, limit, query } = queryDto;

    const where = query
      ? { client_id: { id }, item_id: { name: ILike(`%${query}%`) } }
      : { client_id: { id } };

    return this.orderService.findAllWithPagination({
      where,
      order: { createdAt: 'DESC' },
      relations: ['client_id', 'item_id', 'payment_id', 'penalty'],
      skip: page,
      take: limit,
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get(':id')
  @ApiBearerAuth()
  async findOne(@Param('id') id: string) {
    const checkOrder = await this.orderService.findOneById(id);
    if (!checkOrder) throw new NotFoundException(`Not found order`);

    return this.orderService.findOneById(id, {
      relations: ['client_id', 'item_id', 'payment_id', 'penalty'],
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN, 'ID')
  @Get(':id/:order_id')
  @ApiBearerAuth()
  async findOneForClient(
    @Param('id') id: string,
    @Param('order_id') order_id: string,
  ) {
    const checkOrder = await this.orderService.findOneById(order_id);
    if (!checkOrder) throw new NotFoundException(`Not found order`);

    return this.orderService.findOneById(id, {
      relations: ['client_id', 'item_id', 'payment_id', 'penalty'],
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Patch(':id')
  @ApiBearerAuth()
  async update(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.orderService.update(id, updateOrderDto);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Delete(':id')
  @ApiBearerAuth()
  async remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN, 'ID')
  @Patch(':id/cancel')
  @ApiBearerAuth()
  cancelOrder(@Param('id') id: string) {
    return this.orderService.cancelOrder(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN)
  @Get('status/active')
  @ApiBearerAuth()
  getActiveOrders() {
    return this.orderService.getActiveOrders();
  }

  @UseGuards(AuthGuard, RolesGuard)
  @AccessRoles(Roles.SUPERADMIN, Roles.ADMIN, 'ID')
  @Patch(':id/extend')
  @ApiBearerAuth()
  extendOrderDate(@Param('id') id: string, @Body() extraDays: ExtendOrderDto) {
    return this.orderService.extendOrderDate(id, extraDays.extraDays);
  }

  @Get('stats/top-items')
  getTopItems() {
    return this.orderService.getTopItems();
  }

  @Get('stats/profitable-items')
  getMostProfitableItems() {
    return this.orderService.getMostProfitableItems();
  }
}
