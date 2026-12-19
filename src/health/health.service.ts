
import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {

  getHealth() {
    return {
      success: true,
      message: 'M-Commerce Backend is running!',
      data: {
        service: 'M-Commerce API',
        status: 'UP',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      },
    };
  }
}
