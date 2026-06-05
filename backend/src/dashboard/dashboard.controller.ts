import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(
    private dashboardService: DashboardService,
    private prisma: PrismaService,
  ) {}

  @Get('dashboard')
  async getDashboard(@Req() req: any) {
    return this.dashboardService.getDashboard(req.user.sub);
  }

  @Get('keaktifan')
  async getKeaktifan(@Req() req: any) {
    return this.dashboardService.getKeaktifan(req.user.sub);
  }

  @Get('keaktifan/aggregate')
  async getKeaktifanAggregate(@Req() req: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.dashboardService.getKeaktifanAggregate(facultyId);
  }

  @Get('dashboard/timeline')
  async getTimeline(@Req() req: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.dashboardService.getTimeline(req.user.sub, facultyId);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
