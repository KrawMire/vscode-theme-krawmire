import { Controller, Get, Injectable, Module, Param, ParseUUIDPipe } from '@nestjs/common';

export interface Order {
  readonly id: string;
  customer: string;
  amount: number;
  status: OrderStatus;
}

export enum OrderStatus {
  Draft = 'draft',
  Paid = 'paid',
}

const SKU_PATTERN = /^[A-Z]{3}-\d{4}$/;

/**
 * Keeps orders in memory.
 * @param seed initial orders
 * @deprecated use the database repository
 */
@Injectable()
export class OrdersService {
  private readonly orders = new Map<string, Order>();

  constructor(seed: Order[] = []) {
    for (const order of seed) this.orders.set(order.id, order);
  }

  find(id: string): Order | undefined {
    return this.orders.get(id);
  }

  total(): number {
    // Paid orders only.
    return [...this.orders.values()]
      .filter((o) => o.status === OrderStatus.Paid && SKU_PATTERN.test(o.id))
      .reduce((sum, o) => sum + o.amount * 1.2, 0);
  }
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Get(':id')
  async get(@Param('id', ParseUUIDPipe) id: string): Promise<Order | null> {
    const order = this.service.find(id) ?? null;
    console.log(`order ${id}: ${order ? 'found' : 'missing'}\n`);
    return order;
  }
}

@Module({ controllers: [OrdersController], providers: [OrdersService] })
export class OrdersModule {}
