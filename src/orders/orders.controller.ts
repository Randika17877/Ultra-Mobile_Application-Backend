
import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';

import { OrdersService } from './orders.service.js';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
  ) {}

  // Get all orders for a customer
  @Get()
  findAll(@Query('userId', ParseUUIDPipe) userId: string) {
    return this.ordersService.findAll(userId);
  }

  // Get one order
  @Get(':id')
  findOne(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) orderId: string,
  ) {
    return this.ordersService.findOne(userId, orderId);
  }

  // Create an order from the cart
  @Post()
  create(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Body()
    body: {
      shippingAddressId: string;
      billingAddressId?: string;
    },
  ) {
    return this.ordersService.createFromCart(
      userId,
      body.shippingAddressId,
      body.billingAddressId,
    );
  }
}
