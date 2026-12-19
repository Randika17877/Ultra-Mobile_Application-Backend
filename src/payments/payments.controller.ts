import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import { PaymentsService } from './payments.service.js';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(FirebaseAuthGuard)
  @Post('checkout')
  async createCheckout(
    @Req() request: { user: { uid: string } },
    @Body() body: { orderId: string },
  ) {
    if (!body?.orderId || typeof body.orderId !== 'string') {
      throw new BadRequestException('A valid orderId is required');
    }

    return this.paymentsService.createCheckout(
      request.user.uid,
      body.orderId,
    );
  }

  @Post('notify')
  async handleNotification(
    @Body()
    body: {
      merchant_id: string;
      order_id: string;
      payhere_amount: string;
      payhere_currency: string;
      status_code: string;
      md5sig: string;
      payment_id?: string;
    },
  ) {
    return this.paymentsService.confirmPayment(body);
  }
}
