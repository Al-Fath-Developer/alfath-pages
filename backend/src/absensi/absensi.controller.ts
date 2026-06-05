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
import { AbsensiService } from './absensi.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRoleEnum } from '@prisma/client';

@Controller('absensi')
export class AbsensiController {
  constructor(
    private absensiService: AbsensiService,
    private prisma: PrismaService,
  ) {}

  // ── Personal ──

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async getMyAttendance(@Req() req: any, @Query() query: any) {
    return this.absensiService.getMyAttendance(req.user.sub, query);
  }

  // ── Admin: Events ──

  @Get('admin/events')
  @UseGuards(RolesGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN)
  async getEvents(@Req() req: any) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.absensiService.getEvents(facultyId);
  }

  @Post('admin/events')
  @UseGuards(RolesGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN)
  async createEvent(
    @Req() req: any,
    @Body()
    dto: {
      title: string;
      description?: string;
      eventDate: string;
      eventEndDate?: string;
      isQrEnabled?: boolean;
      bidangId?: string;
    },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.absensiService.createEvent(facultyId, req.user.sub, dto);
  }

  @Put('admin/events/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN)
  async updateEvent(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    dto: {
      title?: string;
      description?: string;
      eventDate?: string;
      eventEndDate?: string;
      isQrEnabled?: boolean;
      status?: string;
    },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.absensiService.updateEvent(id, facultyId, dto);
  }

  @Delete('admin/events/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN)
  async deleteEvent(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.absensiService.deleteEvent(id, facultyId);
  }

  // ── Admin: Event Detail ──

  @Get('admin/events/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN)
  async getEventDetail(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.absensiService.getEventDetail(id, facultyId);
  }

  // ── Admin: Mark Attendance ──

  @Put('admin/events/:id/mark')
  @UseGuards(RolesGuard)
  @Roles(UserRoleEnum.FACULTY_ADMIN)
  async markAttendance(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: { records: Array<{ userId: string; status: string; note?: string }> },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.absensiService.markAttendance(id, facultyId, dto);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
