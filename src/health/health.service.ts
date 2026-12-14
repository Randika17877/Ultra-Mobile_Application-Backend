
import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {

  getHealth() {
    return {
      success: true,
      message: 'Ultra Mobile Backend is running!',
      data: {
        service: 'Ultra Mobile API',
        status: 'UP',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      },
    };
  }
}
