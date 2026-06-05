import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BidangService } from './bidang.service';
import { PrismaService } from '../prisma/prisma.service';
import { RolesGuard } from '../auth/roles.guard';
import { JabatanGuard } from '../auth/jabatan.guard';
import { Roles } from '../auth/roles.decorator';
import { Jabatan } from '../auth/jabatan.decorator';
import { UserRoleEnum, KaderJabatan } from '@prisma/client';

@Controller('bidang')
@UseGuards(RolesGuard, JabatanGuard)
@Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
@Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND)
export class BidangController {
  constructor(
    private bidangService: BidangService,
    private prisma: PrismaService,
  ) {}

  @Get()
  async findAll(@Req() req: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.bidangService.findAll(facultyId);
  }

  @Post()
  async create(@Req() req: any, @Body() dto: { name: string }) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.bidangService.create(facultyId, dto.name);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: { name: string }) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.bidangService.update(id, facultyId, dto.name);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.bidangService.remove(id, facultyId);
  }

  @Put(':id/assign')
  async assign(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: { kepalaId?: string | null; wakilId?: string | null; sekbendId?: string | null },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.bidangService.assign(id, facultyId, dto);
  }

  @Get(':id/anggota')
  async getAnggota(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.bidangService.getAnggota(id, facultyId);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
