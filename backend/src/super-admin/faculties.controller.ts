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
import { CreateFacultyDto, UpdateFacultyDto } from './dto/create-faculty.dto';

@Controller('super-admin/faculties')
@UseGuards(SuperAdminGuard)
export class FacultiesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.faculty.findMany({
      include: { bidangs: true, _count: { select: { userRoles: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.prisma.faculty.findUnique({
      where: { id },
      include: { bidangs: true },
    });
  }

  @Post()
  async create(@Body() dto: CreateFacultyDto) {
    return this.prisma.faculty.create({ data: dto });
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateFacultyDto) {
    return this.prisma.faculty.update({ where: { id }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.prisma.faculty.delete({ where: { id } });
  }
}
