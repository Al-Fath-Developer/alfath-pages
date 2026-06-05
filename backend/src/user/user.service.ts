import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  // Service ini bertanggung jawab untuk mengelola data pengguna menggunakan Prisma Client.
  constructor(private prisma: PrismaService) {}
  async findByEmail(email: string) {
    // Metode ini mencari pengguna berdasarkan email menggunakan Prisma Client.
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        roles: true,
        kaderBidang: { include: { bidang: { include: { faculty: true } } } },
        kaderLevels: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }

  async findById(id: string) {
    // Metode ini mencari pengguna berdasarkan ID menggunakan Prisma Client dan juga menyertakan data peran (roles) yang terkait dengan pengguna tersebut.
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        roles: true,
        kaderBidang: { include: { bidang: { include: { faculty: true } } } },
        kaderLevels: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }
}
