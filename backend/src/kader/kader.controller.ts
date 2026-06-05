import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { KaderService } from './kader.service';
import { PrismaService } from '../prisma/prisma.service';
import { RolesGuard } from '../auth/roles.guard';
import { JabatanGuard } from '../auth/jabatan.guard';
import { Roles } from '../auth/roles.decorator';
import { Jabatan } from '../auth/jabatan.decorator';
import { UserRoleEnum, KaderJabatan } from '@prisma/client';

@Controller('kader')
@UseGuards(RolesGuard, JabatanGuard)
@Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
@Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND)
export class KaderController {
  constructor(
    private kaderService: KaderService,
    private prisma: PrismaService,
  ) {}

  @Get()
  async findAll(@Req() req: any, @Query() query: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kaderService.findAll(facultyId, query);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kaderService.findOne(id, facultyId);
  }

  @Post()
  async create(@Body() dto: any) {
    return this.kaderService.create(dto);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kaderService.update(id, facultyId, dto);
  }

  @Put(':id/nonaktifkan')
  async nonaktifkan(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kaderService.nonaktifkan(id, facultyId);
  }

  @Post('assign-bidang')
  async assignBidang(@Req() req: any, @Body() dto: { userIds: string[]; bidangId: string }) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kaderService.assignBidang(dto, facultyId);
  }

  @Post('import-csv')
  async importCsv(
    @Req() req: any,
    @Body() dto: { data: Array<{ name: string; email: string; nim?: string; jurusan?: string; phone?: string; angkatan?: number; jabatan?: string }> },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kaderService.importCsv(dto.data, facultyId);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
