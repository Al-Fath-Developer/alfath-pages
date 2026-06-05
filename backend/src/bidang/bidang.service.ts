import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BidangService {
  constructor(private prisma: PrismaService) {}

  async findAll(facultyId: string) {
    const bidangs = await this.prisma.bidang.findMany({
      where: { facultyId },
      include: {
        kaderBidangs: {
          include: { user: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return bidangs.map((b) => {
      const anggota = b.kaderBidangs.map((kb) => kb.user);
      const kepala = anggota.find((u) => u.jabatan === 'KEPALA_BIDANG');
      const wakil = anggota.find((u) => u.jabatan === 'WAKIL_KEPALA_BIDANG');
      const sekbend = anggota.find((u) => u.jabatan === 'SEKBEND_BIDANG');

      return {
        id: b.id,
        name: b.name,
        facultyId: b.facultyId,
        kepalaId: kepala?.id || null,
        kepalaName: kepala?.name || null,
        wakilId: wakil?.id || null,
        wakilName: wakil?.name || null,
        sekbendId: sekbend?.id || null,
        sekbendName: sekbend?.name || null,
        jumlahAnggota: anggota.length,
      };
    });
  }

  async create(facultyId: string, name: string) {
    const existing = await this.prisma.bidang.findFirst({
      where: { name, facultyId },
    });

    if (existing) {
      throw new BadRequestException('Bidang dengan nama tersebut sudah ada');
    }

    const bidang = await this.prisma.bidang.create({
      data: { name, facultyId },
    });

    return { id: bidang.id, name: bidang.name, message: 'Bidang berhasil dibuat' };
  }

  async update(id: string, facultyId: string, name: string) {
    const bidang = await this.prisma.bidang.findFirst({
      where: { id, facultyId },
    });

    if (!bidang) throw new NotFoundException('Bidang tidak ditemukan');

    const updated = await this.prisma.bidang.update({
      where: { id },
      data: { name },
    });

    return { id: updated.id, name: updated.name, message: 'Bidang berhasil diperbarui' };
  }

  async remove(id: string, facultyId: string) {
    const bidang = await this.prisma.bidang.findFirst({
      where: { id, facultyId },
    });

    if (!bidang) throw new NotFoundException('Bidang tidak ditemukan');

    await this.prisma.bidang.delete({ where: { id } });

    return { message: 'Bidang berhasil dihapus' };
  }

  async assign(
    id: string,
    facultyId: string,
    dto: { kepalaId?: string | null; wakilId?: string | null; sekbendId?: string | null },
  ) {
    const bidang = await this.prisma.bidang.findFirst({
      where: { id, facultyId },
      include: {
        kaderBidangs: { include: { user: true } },
      },
    });

    if (!bidang) throw new NotFoundException('Bidang tidak ditemukan');

    const anggota = bidang.kaderBidangs.map((kb) => kb.user);

    // Reset current kepengurusan in this bidang to ANGGOTA
    for (const user of anggota) {
      if (
        user.jabatan === 'KEPALA_BIDANG' ||
        user.jabatan === 'WAKIL_KEPALA_BIDANG' ||
        user.jabatan === 'SEKBEND_BIDANG'
      ) {
        await this.prisma.user.update({
          where: { id: user.id },
          data: { jabatan: 'ANGGOTA' },
        });
      }
    }

    const assignments: { userId: string; jabatan: string }[] = [];

    if (dto.kepalaId) assignments.push({ userId: dto.kepalaId, jabatan: 'KEPALA_BIDANG' });
    if (dto.wakilId) assignments.push({ userId: dto.wakilId, jabatan: 'WAKIL_KEPALA_BIDANG' });
    if (dto.sekbendId) assignments.push({ userId: dto.sekbendId, jabatan: 'SEKBEND_BIDANG' });

    for (const assign of assignments) {
      await this.prisma.user.update({
        where: { id: assign.userId },
        data: { jabatan: assign.jabatan as any },
      });

      // Ensure user is in this bidang
      await this.prisma.kaderBidang.upsert({
        where: {
          userId_bidangId: { userId: assign.userId, bidangId: id },
        },
        update: {},
        create: { userId: assign.userId, bidangId: id },
      });
    }

    return { message: 'Kepengurusan bidang berhasil diperbarui' };
  }

  async getAnggota(id: string, facultyId: string) {
    const bidang = await this.prisma.bidang.findFirst({
      where: { id, facultyId },
      include: {
        kaderBidangs: {
          include: {
            user: {
              include: {
                kaderLevels: { orderBy: { createdAt: 'desc' }, take: 1 },
              },
            },
          },
        },
      },
    });

    if (!bidang) throw new NotFoundException('Bidang tidak ditemukan');

    return bidang.kaderBidangs.map((kb) => ({
      id: kb.user.id,
      name: kb.user.name,
      email: kb.user.email,
      jabatan: kb.user.jabatan,
      level: kb.user.kaderLevels[0]?.level || 'MULA',
      status: kb.user.status,
      joinedAt: kb.joinedAt.toISOString(),
    }));
  }
}
