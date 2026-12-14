
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  ParseIntPipe,
} from '@nestjs/common';

import { CartService } from './cart.service.js';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // GET /api/v1/cart?userId=USER_ID
  @Get()
  findAll(@Query('userId', ParseUUIDPipe) userId: string) {
    return this.cartService.findAll(userId);
  }

  // POST /api/v1/cart
  @Post()
  addItem(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Body() body: {
      productId: string;
      quantity: number;
    },
  ) {
    return this.cartService.addItem(
      userId,
      body.productId,
      body.quantity,
    );
  }

  // PATCH /api/v1/cart/:productId
  @Patch(':productId')
  updateQuantity(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() body: { quantity: number },
  ) {
    return this.cartService.updateQuantity(
      userId,
      productId,
      body.quantity,
    );
  }

  // DELETE /api/v1/cart/:productId
  @Delete(':productId')
  removeItem(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.cartService.removeItem(userId, productId);
  }
}
