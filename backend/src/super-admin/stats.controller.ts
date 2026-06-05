import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SuperAdminGuard } from './super-admin.guard';

@Controller('super-admin/stats')
@UseGuards(SuperAdminGuard)
export class StatsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getStats() {
    const [totalUsers, totalFaculties, totalBidangs] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.faculty.count(),
      this.prisma.bidang.count(),
    ]);
    return { totalUsers, totalFaculties, totalBidangs };
  }
}
