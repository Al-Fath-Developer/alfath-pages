import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

function formatMonth(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

@Injectable()
export class KaderService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    facultyId: string,
    query: {
      search?: string;
      bidang?: string;
      jabatan?: string;
      status?: string;
      sort?: string;
      order?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const { search, bidang, jabatan, status, sort, order, page = 1, limit = 20 } = query;

    const where: any = {
      deletedAt: null,
      kaderBidang: {
        some: { bidang: { facultyId } },
      },
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { nim: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (bidang) {
      where.kaderBidang = {
        some: {
          bidang: { id: bidang, facultyId },
        },
      };
    }

    if (jabatan) {
      where.jabatan = jabatan;
    }

    if (status) {
      where.status = status;
    }

    const currentMonth = formatMonth(new Date());

    const users = await this.prisma.user.findMany({
      where,
      include: {
        kaderBidang: { include: { bidang: true } },
        kaderLevels: { orderBy: { createdAt: 'desc' }, take: 1 },
        activityScores: {
          where: { periodMonth: currentMonth },
          take: 1,
        },
      },
    });

    const mapped = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      nim: u.nim || '',
      jurusan: u.jurusan || '',
      noKontak: u.phone || '',
      bidang: u.kaderBidang[0]?.bidang?.name || '-',
      bidangId: u.kaderBidang[0]?.bidangId || null,
      jabatan: u.jabatan,
      level: u.kaderLevels[0]?.level || 'MULA',
      status: u.status,
      keaktifan: Math.round(u.activityScores[0]?.totalScore ?? 0),
      angkatan: u.angkatan || 0,
      currentMood: u.currentMood || null,
    }));

    if (sort === 'name') {
      mapped.sort((a, b) =>
        order === 'desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name),
      );
    } else if (sort === 'keaktifan') {
      mapped.sort((a, b) =>
        order === 'desc' ? b.keaktifan - a.keaktifan : a.keaktifan - b.keaktifan,
      );
    }

    const total = mapped.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const data = mapped.slice(offset, offset + limit);

    return { data, meta: { total, page, limit, totalPages } };
  }

  async findOne(id: string, facultyId: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
        kaderBidang: { some: { bidang: { facultyId } } },
      },
      include: {
        kaderBidang: { include: { bidang: { include: { faculty: true } } } },
        kaderLevels: { orderBy: { createdAt: 'desc' }, take: 1 },
        roles: true,
        activityScores: { orderBy: { periodMonth: 'desc' }, take: 12 },
        attendanceRecords: {
          include: { event: true },
          orderBy: { recordedAt: 'desc' },
          take: 50,
        },
        mutabaahEntries: {
          include: { items: { include: { template: true } } },
          orderBy: { weekStartDate: 'desc' },
          take: 24,
        },
        assignedTasks: {
          include: { proker: true },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!user) throw new NotFoundException('Kader tidak ditemukan');

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      nim: user.nim || '',
      jurusan: user.jurusan || '',
      noKontak: user.phone || '',
      avatarUrl: user.avatarUrl,
      angkatan: user.angkatan || 0,
      jabatan: user.jabatan,
      status: user.status,
      level: user.kaderLevels[0]?.level || 'MULA',
      bidang: user.kaderBidang[0]?.bidang?.name || '-',
      bidangId: user.kaderBidang[0]?.bidangId || null,
      faculty: user.kaderBidang[0]?.bidang?.faculty || null,
      keaktifan: user.activityScores,
      absensi: user.attendanceRecords.map((r) => ({
        id: r.id,
        eventName: r.event.title,
        date: r.recordedAt.toISOString(),
        method: r.method,
        status: r.status,
      })),
      mutabaah: user.mutabaahEntries.map((e) => ({
        id: e.id,
        weekStartDate: e.weekStartDate.toISOString(),
        items: e.items.map((i) => ({
          templateId: i.templateId,
          templateName: i.template.name,
          score: i.score,
        })),
      })),
      tasks: user.assignedTasks.map((t) => ({
        id: t.id,
        title: t.title,
        prokerTitle: t.proker.title,
        status: t.status,
        deadline: t.deadline?.toISOString() || null,
      })),
    };
  }

  async create(dto: {
    name: string;
    email: string;
    password: string;
    nim?: string;
    jurusan?: string;
    phone?: string;
    angkatan?: number;
    jabatan?: string;
    bidangId?: string;
  }) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new BadRequestException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        nim: dto.nim,
        jurusan: dto.jurusan,
        phone: dto.phone,
        angkatan: dto.angkatan,
        jabatan: (dto.jabatan as any) || 'ANGGOTA',
        status: 'ACTIVE',
      },
    });

    await this.prisma.userRole.create({
      data: {
        userId: user.id,
        role: 'KADER',
        scopeType: 'FACULTY',
        scopeId: null,
      },
    });

    if (dto.bidangId) {
      try {
        await this.prisma.kaderBidang.create({
          data: { userId: user.id, bidangId: dto.bidangId },
        });
      } catch {
        // bidang assignment is optional
      }
    }

    return { id: user.id, name: user.name, email: user.email, message: 'Kader berhasil ditambahkan' };
  }

  async update(
    id: string,
    facultyId: string,
    dto: {
      name?: string;
      email?: string;
      nim?: string;
      jurusan?: string;
      phone?: string;
      angkatan?: number;
      jabatan?: string;
      status?: string;
      bidangId?: string;
    },
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null, kaderBidang: { some: { bidang: { facultyId } } } },
    });

    if (!user) throw new NotFoundException('Kader tidak ditemukan');

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.nim !== undefined) data.nim = dto.nim;
    if (dto.jurusan !== undefined) data.jurusan = dto.jurusan;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.angkatan !== undefined) data.angkatan = dto.angkatan;
    if (dto.jabatan !== undefined) data.jabatan = dto.jabatan;
    if (dto.status !== undefined) data.status = dto.status;

    await this.prisma.user.update({ where: { id }, data });

    if (dto.bidangId !== undefined) {
      await this.prisma.kaderBidang.deleteMany({ where: { userId: id } });
      await this.prisma.kaderBidang.create({
        data: { userId: id, bidangId: dto.bidangId },
      });
    }

    return { message: 'Kader berhasil diperbarui' };
  }

  async nonaktifkan(id: string, facultyId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null, kaderBidang: { some: { bidang: { facultyId } } } },
    });

    if (!user) throw new NotFoundException('Kader tidak ditemukan');

    await this.prisma.user.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });

    return { message: 'Kader dinonaktifkan' };
  }

  async assignBidang(dto: { userIds: string[]; bidangId: string }, facultyId: string) {
    for (const userId of dto.userIds) {
      const user = await this.prisma.user.findFirst({
        where: { id: userId, deletedAt: null, kaderBidang: { some: { bidang: { facultyId } } } },
      });

      if (!user) continue;

      await this.prisma.kaderBidang.upsert({
        where: { userId_bidangId: { userId, bidangId: dto.bidangId } },
        update: {},
        create: { userId, bidangId: dto.bidangId },
      });
    }

    return { message: `${dto.userIds.length} kader berhasil dipindahkan` };
  }

  async importCsv(
    rows: Array<{ name: string; email: string; nim?: string; jurusan?: string; phone?: string; angkatan?: number; jabatan?: string }>,
    facultyId: string,
  ) {
    let created = 0;
    const errors: string[] = [];

    for (const [index, row] of rows.entries()) {
      if (!row.name || !row.email) {
        errors.push(`Baris ${index + 1}: Nama dan email wajib diisi`);
        continue;
      }

      const existing = await this.prisma.user.findUnique({
        where: { email: row.email },
      });

      if (existing) {
        errors.push(`Baris ${index + 1}: Email ${row.email} sudah terdaftar`);
        continue;
      }

      const passwordHash = await bcrypt.hash('Kader@1234', 10);

      await this.prisma.user.create({
        data: {
          name: row.name,
          email: row.email,
          passwordHash,
          nim: row.nim || null,
          jurusan: row.jurusan || null,
          phone: row.phone || null,
          angkatan: row.angkatan || null,
          jabatan: (row.jabatan as any) || 'ANGGOTA',
          status: 'ACTIVE',
        },
      });

      created++;
    }

    return { message: `${created} kader berhasil diimpor`, errors, total: rows.length, created };
  }
}
