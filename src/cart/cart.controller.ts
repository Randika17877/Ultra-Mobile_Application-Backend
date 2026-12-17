
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';

import { CartService } from './cart.service.js';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard.js';

interface AuthenticatedRequest extends Request {
  user: DecodedIdToken;
}

@Controller('cart')
@UseGuards(FirebaseAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // GET /api/v1/cart
  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.cartService.findAll(request.user.uid);
  }

  // POST /api/v1/cart
  @Post()
  addItem(
    @Req() request: AuthenticatedRequest,
    @Body() body: {
      productId: string;
      quantity: number;
    },
  ) {
    return this.cartService.addItem(
      request.user.uid,
      body.productId,
      body.quantity,
    );
  }

  // PATCH /api/v1/cart/:productId
  @Patch(':productId')
  updateQuantity(
    @Req() request: AuthenticatedRequest,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() body: { quantity: number },
  ) {
    return this.cartService.updateQuantity(
      request.user.uid,
      productId,
      body.quantity,
    );
  }

  // DELETE /api/v1/cart/:productId
  @Delete(':productId')
  removeItem(
    @Req() request: AuthenticatedRequest,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.cartService.removeItem(
      request.user.uid,
      productId,
    );
  }
}
