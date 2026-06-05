import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PenilaianService } from './penilaian.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { JabatanGuard } from '../auth/jabatan.guard';
import { Roles } from '../auth/roles.decorator';
import { Jabatan } from '../auth/jabatan.decorator';
import { UserRoleEnum, KaderJabatan } from '@prisma/client';

@Controller('penilaian')
export class PenilaianController {
  constructor(
    private penilaianService: PenilaianService,
    private prisma: PrismaService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getLeaderboard(@Req() req: any, @Query('month') month?: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.penilaianService.getLeaderboard(facultyId, month);
  }

  @Post('input')
  @UseGuards(JwtAuthGuard, RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND, KaderJabatan.KEPALA_BIDANG)
  async bulkInput(
    @Req() req: any,
    @Body()
    dto: {
      periodMonth: string;
      entries: Array<{
        userId: string;
        kehadiran: Array<{ eventId: string; eventName: string; hadir: boolean }>;
        kontribusi: { diskusi: number; inisiatif: number; tugas: number; kerjasama: number; komunikasi: number };
        kas: boolean;
      }>;
    },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.penilaianService.bulkInput(facultyId, dto);
  }

  @Get('rekap')
  @UseGuards(JwtAuthGuard)
  async getRekap(@Req() req: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.penilaianService.getRekap(facultyId);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
