
import {
  Controller,
  Get,
  Patch,
  Body,
  Req,
  UseGuards,
  BadRequestException,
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

  @Patch('me')
  async updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() body: { name: string; phone: string },
  ) {
    if (
      !body?.name?.trim() ||
      !body?.phone?.trim()
    ) {
      throw new BadRequestException(
        'Name and phone are required',
      );
    }

    return this.usersService.updateProfile(
      request.user,
      {
        name: body.name.trim(),
        phone: body.phone.trim(),
      },
    );
  }
}
