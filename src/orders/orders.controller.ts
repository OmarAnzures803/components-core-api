import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
  Patch
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order,OrderStatus } from './order.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // Crear pedido (cliente logueado)
  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Req() req: any,
    @Body()
    body: {
      items: { productId: number; quantity: number }[];
    },
  ): Promise<Order> {
    const userId = req.user.id; // viene del JWT
    return this.ordersService.createOrder(userId, body);
  }

  // Listar pedidos (solo admin / employee)
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  findAll(): Promise<Order[]> {
    return this.ordersService.findAll();
  }

  // Detalle pedido (solo admin / employee)
  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Order | null> {
    return this.ordersService.findOne(id);
  }
  // Actualizar estado de pedido (solo admin / employee)
    @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: OrderStatus },
  ): Promise<Order> {
    return this.ordersService.updateStatus(id, body.status);
  }

}
