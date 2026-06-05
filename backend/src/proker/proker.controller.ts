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
import { ProkerService } from './proker.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { JabatanGuard } from '../auth/jabatan.guard';
import { Roles } from '../auth/roles.decorator';
import { Jabatan } from '../auth/jabatan.decorator';
import { UserRoleEnum, KaderJabatan } from '@prisma/client';

@Controller()
@UseGuards(JwtAuthGuard)
export class ProkerController {
  constructor(
    private prokerService: ProkerService,
    private prisma: PrismaService,
  ) {}

  // ── Proker ──

  @Get('proker')
  async findAll(@Req() req: any, @Query() query: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.prokerService.findAll(facultyId, query);
  }

  @Get('proker/:id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.prokerService.findOne(id, facultyId);
  }

  @Post('proker')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND, KaderJabatan.KEPALA_BIDANG)
  async create(
    @Req() req: any,
    @Body()
    dto: {
      title: string;
      description?: string;
      pic?: string;
      jenisKegiatan?: string;
      tempat?: string;
      dana?: string;
      detail?: any;
      bidangId: string;
      startDate: string;
      endDate: string;
    },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.prokerService.create(facultyId, req.user.sub, dto);
  }

  @Put('proker/:id')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND, KaderJabatan.KEPALA_BIDANG)
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    dto: {
      title?: string;
      description?: string;
      pic?: string;
      jenisKegiatan?: string;
      tempat?: string;
      dana?: string;
      detail?: any;
      bidangId?: string;
      startDate?: string;
      endDate?: string;
      status?: string;
    },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.prokerService.update(id, facultyId, dto);
  }

  @Delete('proker/:id')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND, KaderJabatan.KEPALA_BIDANG)
  async remove(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.prokerService.remove(id, facultyId);
  }

  // ── Tasks ──

  @Get('proker/:prokerId/tasks')
  async getTasks(@Req() req: any, @Param('prokerId') prokerId: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.prokerService.getTasks(prokerId, facultyId);
  }

  @Post('tasks')
  async createTask(
    @Req() req: any,
    @Body()
    dto: {
      prokerId: string;
      title: string;
      description?: string;
      assignedTo?: string;
      deadline?: string;
    },
  ) {
    return this.prokerService.createTask(req.user.sub, dto);
  }

  @Put('tasks/:id')
  async updateTask(
    @Param('id') id: string,
    @Body()
    dto: {
      title?: string;
      description?: string;
      assignedTo?: string;
      deadline?: string;
      status?: string;
    },
  ) {
    return this.prokerService.updateTask(id, dto);
  }

  @Delete('tasks/:id')
  async deleteTask(@Param('id') id: string) {
    return this.prokerService.deleteTask(id);
  }

  @Put('tasks/:id/approve')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND, KaderJabatan.KEPALA_BIDANG)
  async approveTask(@Req() req: any, @Param('id') id: string) {
    return this.prokerService.approveTask(id, req.user.sub);
  }

  @Put('tasks/:id/reject')
  @UseGuards(RolesGuard, JabatanGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN, UserRoleEnum.KADER)
  @Jabatan(KaderJabatan.KETUA, KaderJabatan.WAKIL_KETUA, KaderJabatan.SEKBEND, KaderJabatan.KEPALA_BIDANG)
  async rejectTask(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: { rejectionNote?: string },
  ) {
    return this.prokerService.rejectTask(id, req.user.sub, dto.rejectionNote);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
