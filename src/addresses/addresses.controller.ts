
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';

import { AddressesService } from './addresses.service.js';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard.js';

interface AuthenticatedRequest extends Request {
  user: DecodedIdToken;
}

@Controller('addresses')
@UseGuards(FirebaseAuthGuard)
export class AddressesController {
  constructor(
    private readonly addressesService: AddressesService,
  ) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.addressesService.findAll(request.user.uid);
  }

  @Get(':id')
  findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) addressId: string,
  ) {
    return this.addressesService.findOne(
      request.user.uid,
      addressId,
    );
  }

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() body: {
      type?: 'HOME' | 'WORK' | 'OTHER';
      fullName: string;
      phone: string;
      addressLine: string;
      city: string;
      district?: string;
      postalCode?: string;
      isDefault?: boolean;
    },
  ) {
    return this.addressesService.create(
      request.user.uid,
      body,
    );
  }

  @Patch(':id')
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) addressId: string,
    @Body() body: {
      type?: 'HOME' | 'WORK' | 'OTHER';
      fullName?: string;
      phone?: string;
      addressLine?: string;
      city?: string;
      district?: string;
      postalCode?: string;
      isDefault?: boolean;
    },
  ) {
    return this.addressesService.update(
      request.user.uid,
      addressId,
      body,
    );
  }
}
