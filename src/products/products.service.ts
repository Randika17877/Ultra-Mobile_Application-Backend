
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(data: {
    title: string;
    description?: string;
    price: string;
    categoryId: string;
    images?: string[];
    stockCount?: number;
  }) {
    return this.prisma.product.create({
      data: {
        title: data.title,
        description: data.description,
        price: new Prisma.Decimal(data.price),
        categoryId: data.categoryId,
        images: data.images ?? [],
        stockCount: data.stockCount ?? 0,
      },
    });
  }

  async update(
    id: string,
    data: {
      title?: string;
      description?: string;
      price?: string;
      categoryId?: string;
      images?: string[];
      stockCount?: number;
    },
  ) {
    await this.findOne(id);

    return this.prisma.product.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        price:
          data.price !== undefined
            ? new Prisma.Decimal(data.price)
            : undefined,
        category: data.categoryId
          ? { connect: { id: data.categoryId } }
          : undefined,
        images: data.images,
        stockCount: data.stockCount,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.product.delete({
      where: { id },
    });
  }
}
