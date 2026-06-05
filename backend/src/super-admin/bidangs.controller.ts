import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SuperAdminGuard } from './super-admin.guard';

interface CreateBidangDto {
  name: string;
  facultyId: string;
}

@Controller('super-admin/bidangs')
@UseGuards(SuperAdminGuard)
export class BidangsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.bidang.findMany({
      include: { faculty: true, _count: { select: { kaderBidangs: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.prisma.bidang.findUnique({
      where: { id },
      include: { faculty: true },
    });
  }

  @Post()
  async create(@Body() dto: CreateBidangDto) {
    return this.prisma.bidang.create({ data: dto });
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: Partial<CreateBidangDto>) {
    return this.prisma.bidang.update({ where: { id }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.prisma.bidang.delete({ where: { id } });
  }
}
