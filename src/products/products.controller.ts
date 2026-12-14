
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  // GET /api/v1/products
  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  // GET /api/v1/products/:id
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findOne(id);
  }

  // POST /api/v1/products
  @Post()
  create(@Body() body: {
    title: string;
    description?: string;
    price: string;
    categoryId: string;
    images?: string[];
    stockCount?: number;
  }) {
    return this.productsService.create(body);
  }

  // PATCH /api/v1/products/:id
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: {
      title?: string;
      description?: string;
      price?: string;
      categoryId?: string;
      images?: string[];
      stockCount?: number;
    },
  ) {
    return this.productsService.update(id, body);
  }

  // DELETE /api/v1/products/:id
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.remove(id);
  }
}
