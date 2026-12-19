
import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';

import { createHash, timingSafeEqual } from 'node:crypto';
import { OrdersService } from '../orders/orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly prisma: PrismaService,
  ) {}

  private getCredentials() {
    const merchantId = process.env.PAYHERE_MERCHANT_ID;
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;

    if (!merchantId || !merchantSecret) {
      throw new InternalServerErrorException(
        'PayHere credentials are not configured',
      );
    }

    return { merchantId, merchantSecret };
  }

  private md5(value: string): string {
    return createHash('md5')
      .update(value)
      .digest('hex')
      .toUpperCase();
  }

  generatePaymentHash(
    orderId: string,
    amount: string | number,
    currency = 'LKR',
  ): string {
    const { merchantId, merchantSecret } = this.getCredentials();

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new BadRequestException('Invalid payment amount');
    }

    const formattedAmount = numericAmount.toFixed(2);
    const hashedSecret = this.md5(merchantSecret);

    return this.md5(
      merchantId +
        orderId +
        formattedAmount +
        currency +
        hashedSecret,
    );
  }

  async createCheckout(firebaseUid: string, orderId: string) {
    const order = await this.ordersService.findOne(firebaseUid, orderId);

    if (order.paymentStatus !== 'PENDING') {
      throw new BadRequestException(
        'This order is not awaiting payment',
      );
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('This order cannot be paid');
    }

    if (order.currency !== 'LKR') {
      throw new BadRequestException('Unsupported payment currency');
    }

    const customer = order.user;
    const address = order.shippingAddress;

    if (
      !customer.name ||
      !customer.email ||
      !customer.phone ||
      !address.fullName ||
      !address.phone ||
      !address.addressLine ||
      !address.city
    ) {
      throw new BadRequestException(
        'Please complete your customer and delivery details before payment',
      );
    }

    const nameParts = customer.name.trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || firstName;

    const merchantId = this.getCredentials().merchantId;
    const amount = Number(order.total).toFixed(2);
    const hash = this.generatePaymentHash(
      order.id,
      amount,
      order.currency,
    );

    const mode = process.env.PAYHERE_MODE ?? 'sandbox';

    const checkoutUrl =
      mode === 'sandbox'
        ? 'https://sandbox.payhere.lk/pay/checkout'
        : 'https://www.payhere.lk/pay/checkout';

    return {
      checkoutUrl,
      payment: {
        sandbox: mode === 'sandbox',
        merchant_id: merchantId,
        return_url: process.env.PAYHERE_RETURN_URL ?? '',
        cancel_url: process.env.PAYHERE_CANCEL_URL ?? '',
        notify_url: process.env.PAYHERE_NOTIFY_URL ?? '',
        order_id: order.id,
        items: `Ultra Mobile Order ${order.orderNumber}`,
        amount,
        currency: order.currency,
        first_name: firstName,
        last_name: lastName,
        email: customer.email,
        phone: customer.phone,
        address: address.addressLine,
        city: address.city,
        country: 'Sri Lanka',
        hash,
      },
    };
  }

  verifyNotification(data: {
    merchant_id: string;
    order_id: string;
    payhere_amount: string;
    payhere_currency: string;
    status_code: string;
    md5sig: string;
  }): boolean {
    const { merchantId, merchantSecret } = this.getCredentials();

    if (
      !data.merchant_id ||
      !data.order_id ||
      !data.md5sig ||
      data.merchant_id !== merchantId
    ) {
      return false;
    }

    const hashedSecret = this.md5(merchantSecret);

    const localSignature = this.md5(
      data.merchant_id +
        data.order_id +
        data.payhere_amount +
        data.payhere_currency +
        data.status_code +
        hashedSecret,
    );

    const received = Buffer.from(data.md5sig.toUpperCase());
    const expected = Buffer.from(localSignature);

    return (
      received.length === expected.length &&
      timingSafeEqual(received, expected)
    );
  }

  async confirmPayment(data: {
    merchant_id: string;
    order_id: string;
    payhere_amount: string;
    payhere_currency: string;
    status_code: string;
    md5sig: string;
    payment_id?: string;
  }) {
    if (!this.verifyNotification(data)) {
      throw new BadRequestException('Invalid payment signature');
    }

    if (data.status_code !== '2') {
      return { received: true, paid: false };
    }

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: data.order_id },
        include: { items: true },
      });

      if (!order) {
        throw new BadRequestException('Order not found');
      }

      if (order.currency !== data.payhere_currency) {
        throw new BadRequestException('Payment currency mismatch');
      }

      if (
        Number(order.total).toFixed(2) !==
        Number(data.payhere_amount).toFixed(2)
      ) {
        throw new BadRequestException('Payment amount mismatch');
      }

      if (order.paymentStatus === 'PAID') {
        return { received: true, paid: true, duplicate: true };
      }

      if (order.paymentStatus !== 'PENDING') {
        throw new BadRequestException('Order is not awaiting payment');
      }

      const claimed = await tx.order.updateMany({
        where: {
          id: order.id,
          paymentStatus: 'PENDING',
          status: 'PENDING',
        },
        data: {
          paymentStatus: 'PAID',
          status: 'CONFIRMED',
          paymentMethod: 'PAYHERE',
          payherePaymentId: data.payment_id ?? null,
        },
      });

      if (claimed.count !== 1) {
        const latest = await tx.order.findUnique({
          where: { id: order.id },
          select: { paymentStatus: true },
        });

        if (latest?.paymentStatus === 'PAID') {
          return { received: true, paid: true, duplicate: true };
        }

        throw new BadRequestException(
          'Order payment could not be confirmed',
        );
      }

      for (const item of order.items) {
        if (!item.productId) {
          throw new BadRequestException('Order product is unavailable');
        }

        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            status: 'ACTIVE',
            stockCount: { gte: item.quantity },
          },
          data: {
            stockCount: { decrement: item.quantity },
          },
        });

        if (updated.count !== 1) {
          throw new BadRequestException(
            `Insufficient stock for ${item.productTitle}`,
          );
        }
      }

      for (const item of order.items) {
        await tx.cartItem.deleteMany({
          where: {
            userId: order.userId,
            productId: item.productId!,
            quantity: item.quantity,
          },
        });
      }

      return { received: true, paid: true };
    });
  }
}
