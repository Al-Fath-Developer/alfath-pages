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
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Controller('super-admin/users')
@UseGuards(SuperAdminGuard)
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.user.findMany({
      where: { deletedAt: null },
      include: {
        roles: true,
        kaderBidang: { include: { bidang: { include: { faculty: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        roles: true,
        kaderBidang: { include: { bidang: { include: { faculty: true } } } },
      },
    });
  }

  @Post()
  async create(@Body() dto: CreateUserDto) {
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        jabatan: dto.jabatan as any,
        status: (dto.status as any) || 'ACTIVE',
      },
    });

    // Create role
    await this.prisma.userRole.create({
      data: {
        userId: user.id,
        role: dto.role as any,
        scopeType: dto.role === 'SUPER_ADMIN' ? 'GLOBAL' : 'FACULTY',
        scopeId: dto.role === 'SUPER_ADMIN' ? null : dto.facultyId || null,
      },
    });

    // Assign bidang if provided
    if (dto.bidangId) {
      await this.prisma.kaderBidang.create({
        data: { userId: user.id, bidangId: dto.bidangId },
      });
    }

    return user;
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const data: any = {};
    if (dto.name) data.name = dto.name;
    if (dto.email) data.email = dto.email;
    if (dto.password) data.passwordHash = await bcrypt.hash(dto.password, 10);
    if (dto.jabatan) data.jabatan = dto.jabatan;
    if (dto.status) data.status = dto.status;

    const user = await this.prisma.user.update({
      where: { id },
      data,
    });

    // Update role if provided
    if (dto.role) {
      await this.prisma.userRole.deleteMany({ where: { userId: id } });
      await this.prisma.userRole.create({
        data: {
          userId: id,
          role: dto.role as any,
          scopeType: dto.role === 'SUPER_ADMIN' ? 'GLOBAL' : 'FACULTY',
          scopeId: dto.role === 'SUPER_ADMIN' ? null : dto.facultyId || null,
        },
      });
    }

    // Update bidang if provided
    if (dto.bidangId) {
      await this.prisma.kaderBidang.deleteMany({ where: { userId: id } });
      await this.prisma.kaderBidang.create({
        data: { userId: id, bidangId: dto.bidangId },
      });
    }

    return user;
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    // Soft delete
    return this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
