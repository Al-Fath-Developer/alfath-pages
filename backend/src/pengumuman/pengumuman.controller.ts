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
import { PengumumanService } from './pengumuman.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { JabatanGuard } from '../auth/jabatan.guard';
import { Roles } from '../auth/roles.decorator';
import { Jabatan } from '../auth/jabatan.decorator';
import { UserRoleEnum, KaderJabatan } from '@prisma/client';

@Controller('pengumuman')
@UseGuards(JwtAuthGuard)
export class PengumumanController {
  constructor(
    private pengumumanService: PengumumanService,
    private prisma: PrismaService,
  ) {}

  @Get('notifications')
  async getNotifications(@Req() req: any) {
    return this.pengumumanService.getNotifications(req.user.sub);
  }

  @Get()
  async findAll(@Req() req: any, @Query() query: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.pengumumanService.findAll(facultyId, req.user.sub, query);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.pengumumanService.findOne(id, facultyId, req.user.sub);
  }

  @Post()
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND)
  async create(
    @Req() req: any,
    @Body() dto: { title: string; content: string; excerpt?: string; coverUrl?: string },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.pengumumanService.create(facultyId, req.user.sub, dto);
  }

  @Put(':id')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND)
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: { title?: string; content?: string; excerpt?: string; coverUrl?: string },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.pengumumanService.update(id, facultyId, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND)
  async remove(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.pengumumanService.remove(id, facultyId);
  }

  @Post(':id/read')
  async markRead(@Req() req: any, @Param('id') id: string) {
    return this.pengumumanService.markRead(id, req.user.sub);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
