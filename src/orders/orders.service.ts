import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Order,OrderStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';

interface CreateOrderItemDto {
  productId: number;
  quantity: number;
}

interface CreateOrderDto {
  items: CreateOrderItemDto[];
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly itemsRepo: Repository<OrderItem>,
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async createOrder(userId: number, dto: CreateOrderDto): Promise<Order> {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('El pedido debe tener al menos un producto.');
    }

    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('Usuario no encontrado.');
    }

    const productIds = dto.items.map((i) => i.productId);
    const products = await this.productsRepo.find({
      where: { id: In(productIds) },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('Uno o más productos no existen.');
    }

    const items: OrderItem[] = [];
    let total = 0;

    for (const itemDto of dto.items) {
      const product = products.find((p) => p.id === itemDto.productId)!;
      const quantity = itemDto.quantity;

      if (quantity <= 0) {
        throw new BadRequestException('Cantidad inválida.');
      }

      const unitPrice = product.price; // number
      const subtotal = unitPrice * quantity;
      total += subtotal;

      const orderItem = this.itemsRepo.create({
        product,
        quantity,
        unitPrice,
        subtotal,
      });

      items.push(orderItem);
    }

    const order = this.ordersRepo.create({
      user,
      status: 'pending',
      totalAmount: total,
      items,
    });

    return this.ordersRepo.save(order);
  }

  findAll(): Promise<Order[]> {
    return this.ordersRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  findOne(id: number): Promise<Order | null> {
    return this.ordersRepo.findOne({
      where: { id },
    });
  }
   async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    const allowed: OrderStatus[] = [
      'pending',
      'paid',
      'shipped',
      'delivered',
      'cancelled',
    ];

    if (!allowed.includes(status)) {
      throw new BadRequestException('Estado de pedido no válido.');
    }

    const order = await this.ordersRepo.findOne({ where: { id } });

    if (!order) {
      throw new NotFoundException('Pedido no encontrado.');
    }

    order.status = status;

    return this.ordersRepo.save(order);
  }
}
