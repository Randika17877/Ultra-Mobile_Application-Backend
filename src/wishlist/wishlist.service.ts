
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  // Get all wishlist products
  async findAll(userId: string) {
    return this.prisma.wishlistItem.findMany({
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

  // Add product to wishlist
  async addItem(userId: string, productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.status !== 'ACTIVE') {
      throw new NotFoundException('Product not available');
    }

    const existing = await this.prisma.wishlistItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    if (existing) {
      throw new BadRequestException(
        'Product already exists in wishlist',
      );
    }

    return this.prisma.wishlistItem.create({
      data: {
        userId,
        productId,
      },
      include: {
        product: true,
      },
    });
  }

  // Remove product from wishlist
  async removeItem(userId: string, productId: string) {
    const result = await this.prisma.wishlistItem.deleteMany({
      where: { userId, productId },
    });

    if (result.count === 0) {
      throw new NotFoundException('Wishlist item not found');
    }

    return {
      message: 'Product removed from wishlist successfully',
    };
  }
}
