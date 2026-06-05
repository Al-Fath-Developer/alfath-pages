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
import { KalenderService } from './kalender.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('kalender')
@UseGuards(JwtAuthGuard)
export class KalenderController {
  constructor(
    private kalenderService: KalenderService,
    private prisma: PrismaService,
  ) {}

  @Get()
  async findByMonth(
    @Req() req: any,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kalenderService.findByMonth(
      facultyId,
      month ? parseInt(month, 10) : undefined,
      year ? parseInt(year, 10) : undefined,
    );
  }

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: { title: string; eventDate: string; eventEndDate?: string; description?: string; bidangId?: string; eventType?: string },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kalenderService.create(facultyId, req.user.sub, dto);
  }

  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: { title?: string; eventDate?: string; eventEndDate?: string; description?: string },
  ) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kalenderService.update(id, facultyId, dto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const facultyId = await this.getFacultyId(req.user.sub);
    return this.kalenderService.remove(id, facultyId);
  }

  private async getFacultyId(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: true } } },
    });
    return user?.kaderBidang[0]?.bidang?.facultyId || '';
  }
}
