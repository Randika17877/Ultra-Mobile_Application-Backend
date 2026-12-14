
import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';

import { UsersService } from './users.service.js';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard.js';

interface AuthenticatedRequest extends Request {
  user: DecodedIdToken;
}

@Controller('users')
@UseGuards(FirebaseAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getProfile(@Req() request: AuthenticatedRequest) {
    const firebaseUser = request.user;

    return this.usersService.findOrCreate({
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.name,
      picture: firebaseUser.picture,
    });
  }
}
