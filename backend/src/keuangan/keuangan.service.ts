import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class KeuanganService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    facultyId: string,
    query: {
      search?: string;
      bidang?: string;
      type?: string;
      status?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const { search, bidang, type, status, page = 1, limit = 20 } = query;

    const where: any = { facultyId };

    if (bidang) where.bidangId = bidang;
    if (type) where.type = type;
    if (status) where.status = status;

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const entries = await this.prisma.financeEntry.findMany({
      where,
      include: {
        bidang: { select: { id: true, name: true } },
        submitter: { select: { id: true, name: true } },
        approver: { select: { id: true, name: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });

    const allEntries = await this.prisma.financeEntry.findMany({
      where: { facultyId, status: 'APPROVED' },
    });

    const totalIncome = allEntries
      .filter((e) => e.type === 'INCOME')
      .reduce((sum, e) => sum + Number(e.amount), 0);

    const totalExpense = allEntries
      .filter((e) => e.type === 'EXPENSE')
      .reduce((sum, e) => sum + Number(e.amount), 0);

    const mapped = entries.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      amount: Number(e.amount),
      type: e.type,
      status: e.status,
      bidang: e.bidang?.name || null,
      bidangId: e.bidangId,
      submittedBy: e.submitter.name,
      approvedBy: e.approver?.name || null,
      proofUrl: e.proofUrl,
      rejectionNote: e.rejectionNote,
      submittedAt: e.submittedAt.toISOString(),
      approvedAt: e.approvedAt?.toISOString() || null,
    }));

    const total = mapped.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const data = mapped.slice(offset, offset + limit);

    return {
      summary: {
        saldo: totalIncome - totalExpense,
        income: totalIncome,
        expense: totalExpense,
      },
      data,
      meta: { total, page, limit, totalPages },
    };
  }

  async findOne(id: string, facultyId: string) {
    const entry = await this.prisma.financeEntry.findFirst({
      where: { id, facultyId },
      include: {
        bidang: { select: { id: true, name: true } },
        submitter: { select: { id: true, name: true } },
        approver: { select: { id: true, name: true } },
      },
    });

    if (!entry) throw new NotFoundException('Transaksi tidak ditemukan');

    return {
      id: entry.id,
      title: entry.title,
      description: entry.description,
      amount: Number(entry.amount),
      type: entry.type,
      status: entry.status,
      bidang: entry.bidang?.name || null,
      bidangId: entry.bidangId,
      submittedBy: entry.submitter.name,
      approvedBy: entry.approver?.name || null,
      proofUrl: entry.proofUrl,
      rejectionNote: entry.rejectionNote,
      submittedAt: entry.submittedAt.toISOString(),
      approvedAt: entry.approvedAt?.toISOString() || null,
    };
  }

  async create(
    facultyId: string,
    userId: string,
    dto: {
      title: string;
      description?: string;
      amount: number;
      type: string;
      bidangId?: string;
      proofUrl?: string;
    },
  ) {
    const entry = await this.prisma.financeEntry.create({
      data: {
        facultyId,
        title: dto.title,
        description: dto.description || null,
        amount: dto.amount,
        type: dto.type as any,
        bidangId: dto.bidangId || null,
        proofUrl: dto.proofUrl || null,
        submittedBy: userId,
        status: 'PENDING',
      },
    });

    return { id: entry.id, title: entry.title, message: 'Transaksi berhasil dibuat' };
  }

  async update(
    id: string,
    facultyId: string,
    dto: {
      title?: string;
      description?: string;
      amount?: number;
      type?: string;
      bidangId?: string;
      proofUrl?: string;
    },
  ) {
    const entry = await this.prisma.financeEntry.findFirst({
      where: { id, facultyId },
    });

    if (!entry) throw new NotFoundException('Transaksi tidak ditemukan');

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.amount !== undefined) data.amount = dto.amount;
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.bidangId !== undefined) data.bidangId = dto.bidangId;
    if (dto.proofUrl !== undefined) data.proofUrl = dto.proofUrl;

    await this.prisma.financeEntry.update({ where: { id }, data });

    return { message: 'Transaksi berhasil diperbarui' };
  }

  async remove(id: string, facultyId: string) {
    const entry = await this.prisma.financeEntry.findFirst({
      where: { id, facultyId },
    });

    if (!entry) throw new NotFoundException('Transaksi tidak ditemukan');

    await this.prisma.financeEntry.delete({ where: { id } });

    return { message: 'Transaksi berhasil dihapus' };
  }

  async approve(id: string, facultyId: string, userId: string) {
    const entry = await this.prisma.financeEntry.findFirst({
      where: { id, facultyId },
    });

    if (!entry) throw new NotFoundException('Transaksi tidak ditemukan');

    await this.prisma.financeEntry.update({
      where: { id },
      data: { status: 'APPROVED', approvedBy: userId, approvedAt: new Date() },
    });

    return { message: 'Transaksi disetujui' };
  }

  async reject(id: string, facultyId: string, userId: string, rejectionNote?: string) {
    const entry = await this.prisma.financeEntry.findFirst({
      where: { id, facultyId },
    });

    if (!entry) throw new NotFoundException('Transaksi tidak ditemukan');

    await this.prisma.financeEntry.update({
      where: { id },
      data: { status: 'REJECTED', approvedBy: userId, approvedAt: new Date(), rejectionNote: rejectionNote || null },
    });

    return { message: 'Transaksi ditolak' };
  }
}
