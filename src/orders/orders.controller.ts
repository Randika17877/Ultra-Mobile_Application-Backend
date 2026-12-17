
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';

import { OrdersService } from './orders.service.js';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard.js';

interface AuthenticatedRequest extends Request {
  user: DecodedIdToken;
}

@Controller('orders')
@UseGuards(FirebaseAuthGuard)
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
  ) {}

  // Get all orders for the logged-in customer
  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.ordersService.findAll(request.user.uid);
  }

  // Get one order belonging to the logged-in customer
  @Get(':id')
  findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) orderId: string,
  ) {
    return this.ordersService.findOne(
      request.user.uid,
      orderId,
    );
  }

  // Create an order from the customer's cart
  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body()
    body: {
      shippingAddressId: string;
      billingAddressId?: string;
    },
  ) {
    return this.ordersService.createFromCart(
      request.user.uid,
      body.shippingAddressId,
      body.billingAddressId,
    );
  }
}
