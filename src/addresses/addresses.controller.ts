
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';

import { AddressesService } from './addresses.service.js';

@Controller('addresses')
export class AddressesController {
  constructor(
    private readonly addressesService: AddressesService,
  ) {}

  @Get()
  findAll(@Query('userId', ParseUUIDPipe) userId: string) {
    return this.addressesService.findAll(userId);
  }

  @Get(':id')
  findOne(
    @Query('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) addressId: string,
  ) {
    return this.addressesService.findOne(userId, addressId);
  }

  @Post()
  create(
    @Query('userId', ParseUUIDPipe) userId: string,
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
    return this.addressesService.create(userId, body);
  }

  @Patch(':id')
  update(
    @Query('userId', ParseUUIDPipe) userId: string,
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
      userId,
      addressId,
      body,
    );
  }
}
