
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  // Get all addresses belonging to a customer
  async findAll(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  // Get one customer address
  async findOne(userId: string, addressId: string) {
    const address = await this.prisma.address.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  // Add a new address
  async create(
    userId: string,
    data: {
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
    return this.prisma.$transaction(async (tx) => {
      const existingAddress = await tx.address.count({
        where: { userId },
      });

      const makeDefault =
        data.isDefault === true || existingAddress === 0;

      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          userId,
          type: data.type ?? 'HOME',
          fullName: data.fullName,
          phone: data.phone,
          addressLine: data.addressLine,
          city: data.city,
          district: data.district,
          postalCode: data.postalCode,
          isDefault: makeDefault,
        },
      });
    });
  }

  // Update an existing address
  async update(
    userId: string,
    addressId: string,
    data: {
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
    await this.findOne(userId, addressId);

    return this.prisma.$transaction(async (tx) => {
      if (data.isDefault === true) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id: addressId },
        data,
      });
    });
  }
}
