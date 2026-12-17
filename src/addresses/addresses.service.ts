
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AddressesService {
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

    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  async findOne(firebaseUid: string, addressId: string) {
    const userId = await this.getDatabaseUserId(firebaseUid);

    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async create(
    firebaseUid: string,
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
    const userId = await this.getDatabaseUserId(firebaseUid);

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

  async update(
    firebaseUid: string,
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
    const userId = await this.getDatabaseUserId(firebaseUid);

    await this.findOne(firebaseUid, addressId);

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
