
import { Injectable } from '@nestjs/common';
import { DecodedIdToken } from 'firebase-admin/auth';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findOrCreate(firebaseUser: {
    uid: string;
    email?: string;
    name?: string;
    picture?: string;
  }) {
    return this.prisma.user.upsert({
      where: {
        firebaseUid: firebaseUser.uid,
      },
      update: {
        email: firebaseUser.email,
        name: firebaseUser.name,
        image: firebaseUser.picture,
      },
      create: {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        name: firebaseUser.name,
        image: firebaseUser.picture,
      },
      select: {
        id: true,
        firebaseUid: true,
        name: true,
        email: true,
        phone: true,
        image: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async updateProfile(
    firebaseUser: DecodedIdToken,
    data: {
      name: string;
      phone: string;
    },
  ) {
    return this.prisma.user.upsert({
      where: {
        firebaseUid: firebaseUser.uid,
      },
      update: {
        name: data.name,
        phone: data.phone,
        email: firebaseUser.email,
      },
      create: {
        firebaseUid: firebaseUser.uid,
        name: data.name,
        phone: data.phone,
        email: firebaseUser.email,
      },
      select: {
        id: true,
        firebaseUid: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });
  }

  async findByFirebaseUid(firebaseUid: string) {
    return this.prisma.user.findUnique({
      where: { firebaseUid },
      select: {
        id: true,
        firebaseUid: true,
        name: true,
        email: true,
        phone: true,
        image: true,
        role: true,
        createdAt: true,
      },
    });
  }
}
