import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { KeuanganService } from './keuangan.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { JabatanGuard } from '../auth/jabatan.guard';
import { Roles } from '../auth/roles.decorator';
import { Jabatan } from '../auth/jabatan.decorator';
import { UserRoleEnum, KaderJabatan } from '@prisma/client';

@Controller('keuangan')
@UseGuards(JwtAuthGuard)
export class KeuanganController {
  constructor(
    private keuanganService: KeuanganService,
    private prisma: PrismaService,
  ) {}

  @Get()
  async findAll(@Req() req: any, @Query() query: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.keuanganService.findAll(facultyId, query);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.keuanganService.findOne(id, facultyId);
  }

  @Post()
  async create(
    @Req() req: any,
    @Body()
    dto: {
      title: string;
      description?: string;
      amount: number;
      type: string;
      bidangId?: string;
      proofUrl?: string;
    },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.keuanganService.create(facultyId, req.user.sub, dto);
  }

  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    dto: {
      title?: string;
      description?: string;
      amount?: number;
      type?: string;
      bidangId?: string;
      proofUrl?: string;
    },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.keuanganService.update(id, facultyId, dto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.keuanganService.remove(id, facultyId);
  }

  @Put(':id/approve')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND)
  async approve(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.keuanganService.approve(id, facultyId, req.user.sub);
  }

  @Put(':id/reject')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND)
  async reject(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: { rejectionNote?: string },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.keuanganService.reject(id, facultyId, req.user.sub, dto.rejectionNote);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
