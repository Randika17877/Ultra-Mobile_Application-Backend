
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  private async getDatabaseUserId(firebaseUid: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { firebaseUid },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('Customer account not found');
    }

    return user.id;
  }

  async findAll(firebaseUid: string) {
    const userId = await this.getDatabaseUserId(firebaseUid);

    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
        shippingAddress: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(firebaseUid: string, orderId: string) {
    const userId = await this.getDatabaseUserId(firebaseUid);

    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: true,
        shippingAddress: true,
        billingAddress: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async createFromCart(
    firebaseUid: string,
    shippingAddressId: string,
    billingAddressId?: string,
  ) {
    const userId = await this.getDatabaseUserId(firebaseUid);

    return this.prisma.$transaction(async (tx) => {
      const address = await tx.address.findFirst({
        where: { id: shippingAddressId, userId },
      });

      if (!address) {
        throw new NotFoundException('Shipping address not found');
      }

      if (billingAddressId) {
        const billingAddress = await tx.address.findFirst({
          where: { id: billingAddressId, userId },
        });

        if (!billingAddress) {
          throw new NotFoundException('Billing address not found');
        }
      }

      const cartItems = await tx.cartItem.findMany({
        where: { userId },
        include: { product: true },
      });

      if (cartItems.length === 0) {
        throw new BadRequestException('Shopping cart is empty');
      }

      let subtotal = new Prisma.Decimal(0);

      for (const item of cartItems) {
        if (
          item.product.status !== 'ACTIVE' ||
          item.product.stockCount < item.quantity
        ) {
          throw new BadRequestException(
            `${item.product.title} is unavailable or has insufficient stock`,
          );
        }

        subtotal = subtotal.add(
          item.product.price.mul(item.quantity),
        );
      }

      const deliveryFee = new Prisma.Decimal(0);
      const total = subtotal.add(deliveryFee);

      const order = await tx.order.create({
        data: {
          orderNumber: `UM-${Date.now()}-${randomUUID().slice(0, 8)}`,
          userId,
          shippingAddressId,
          billingAddressId,
          subtotal,
          deliveryFee,
          total,
          currency: 'LKR',
          status: 'PENDING',
          paymentStatus: 'PENDING',
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              productTitle: item.product.title,
              productImage: item.product.images[0] ?? null,
              quantity: item.quantity,
              unitPrice: item.product.price,
              subtotal: item.product.price.mul(item.quantity),
            })),
          },
        },
        include: {
          items: true,
          shippingAddress: true,
        },
      });

      for (const item of cartItems) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            stockCount: { gte: item.quantity },
            status: 'ACTIVE',
          },
          data: {
            stockCount: { decrement: item.quantity },
          },
        });

        if (updated.count !== 1) {
          throw new BadRequestException(
            `Insufficient stock for ${item.product.title}`,
          );
        }
      }

      await tx.cartItem.deleteMany({
        where: { userId },
      });

      return order;
    });
  }
}
