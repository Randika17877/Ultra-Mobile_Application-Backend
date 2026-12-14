
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  // Get customer's cart
  async findAll(userId: string) {
    return this.prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Add product to cart
  async addItem(
    userId: string,
    productId: string,
    quantity: number,
  ) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestException('Quantity must be at least 1');
    }

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.status !== 'ACTIVE') {
      throw new NotFoundException('Product not available');
    }

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    const totalQuantity = (existingItem?.quantity ?? 0) + quantity;

    if (totalQuantity > product.stockCount) {
      throw new BadRequestException('Insufficient product stock');
    }

    return this.prisma.cartItem.upsert({
      where: {
        userId_productId: { userId, productId },
      },
      create: {
        userId,
        productId,
        quantity,
      },
      update: {
        quantity: { increment: quantity },
      },
      include: {
        product: true,
      },
    });
  }

  // Update cart item quantity
  async updateQuantity(
    userId: string,
    productId: string,
    quantity: number,
  ) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestException('Quantity must be at least 1');
    }

    const item = await this.prisma.cartItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
      include: { product: true },
    });

    if (!item) {
      throw new NotFoundException('Cart item not found');
    }

    if (quantity > item.product.stockCount) {
      throw new BadRequestException('Insufficient product stock');
    }

    return this.prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity },
      include: { product: true },
    });
  }

  // Remove product from cart
  async removeItem(userId: string, productId: string) {
    const result = await this.prisma.cartItem.deleteMany({
      where: { userId, productId },
    });

    if (result.count === 0) {
      throw new NotFoundException('Cart item not found');
    }

    return {
      message: 'Product removed from cart successfully',
    };
  }
}
