
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';

import { WishlistService } from './wishlist.service.js';

@Controller('wishlist')
export class WishlistController {
  constructor(
    private readonly wishlistService: WishlistService,
  ) {}

  // GET /api/v1/wishlist?userId=USER_ID
  @Get()
  findAll(@Query('userId', ParseUUIDPipe) userId: string) {
    return this.wishlistService.findAll(userId);
  }

  // POST /api/v1/wishlist?userId=USER_ID
  @Post()
  addItem(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Body() body: { productId: string },
  ) {
    return this.wishlistService.addItem(
      userId,
      body.productId,
    );
  }

  // DELETE /api/v1/wishlist/:productId?userId=USER_ID
  @Delete(':productId')
  removeItem(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.wishlistService.removeItem(
      userId,
      productId,
    );
  }
}
