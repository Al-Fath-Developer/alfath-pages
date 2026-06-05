import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class AbsensiService {
  constructor(private prisma: PrismaService) {}

  // ── Personal attendance ──

  async getMyAttendance(
    userId: string,
    query: { status?: string; search?: string; page?: number; limit?: number },
  ) {
    const { status, search, page = 1, limit = 20 } = query;

    const where: any = { userId };

    if (status) {
      where.status = status;
    }

    if (search) {
      where.event = { title: { contains: search, mode: 'insensitive' } };
    }

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: { event: true },
      orderBy: { recordedAt: 'desc' },
    });

    const total = records.length;
    const hadir = records.filter((r) => r.status === 'HADIR').length;
    const izin = records.filter((r) => r.status === 'IZIN').length;
    const alpa = records.filter((r) => r.status === 'ALPA').length;

    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const data = records.slice(offset, offset + limit).map((r) => ({
      id: r.id,
      eventId: r.eventId,
      eventName: r.event.title,
      date: r.recordedAt.toISOString(),
      method: r.method,
      status: r.status,
      note: r.note,
    }));

    return {
      stats: {
        total,
        hadir,
        izin,
        alpa,
        hadirPercentage: total > 0 ? Math.round((hadir / total) * 100) : 0,
      },
      data,
      meta: { total, page, limit, totalPages },
    };
  }

  // ── Admin: Event CRUD ──

  async getEvents(facultyId: string) {
    const events = await this.prisma.attendanceEvent.findMany({
      where: { facultyId },
      include: {
        records: true,
        creator: { select: { id: true, name: true } },
        bidang: { select: { id: true, name: true } },
      },
      orderBy: { eventDate: 'desc' },
    });

    return events.map((e) => {
      const hadir = e.records.filter((r) => r.status === 'HADIR').length;
      const izin = e.records.filter((r) => r.status === 'IZIN').length;
      const alpa = e.records.filter((r) => r.status === 'ALPA').length;

      return {
        id: e.id,
        title: e.title,
        description: e.description,
        date: e.eventDate.toISOString(),
        endDate: e.eventEndDate?.toISOString() || null,
        status: e.status,
        isQrEnabled: e.isQrEnabled,
        qrToken: e.qrToken,
        creatorName: e.creator.name,
        bidang: e.bidang ? { id: e.bidang.id, name: e.bidang.name } : null,
        stats: {
          total: e.records.length,
          hadir,
          izin,
          alpa,
          belum: 0,
        },
      };
    });
  }

  async createEvent(
    facultyId: string,
    createdBy: string,
    dto: {
      title: string;
      description?: string;
      eventDate: string;
      eventEndDate?: string;
      isQrEnabled?: boolean;
      bidangId?: string;
    },
  ) {
    const event = await this.prisma.attendanceEvent.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        facultyId,
        bidangId: dto.bidangId || null,
        createdBy,
        eventDate: new Date(dto.eventDate),
        eventEndDate: dto.eventEndDate ? new Date(dto.eventEndDate) : null,
        isQrEnabled: dto.isQrEnabled ?? false,
        status: 'ACTIVE',
      },
    });

    if (dto.isQrEnabled) {
      const qrToken = crypto.randomBytes(16).toString('hex');
      await this.prisma.attendanceEvent.update({
        where: { id: event.id },
        data: {
          qrToken,
          qrExpiresAt: dto.eventEndDate
            ? new Date(new Date(dto.eventEndDate).getTime() + 30 * 60 * 1000)
            : new Date(new Date(dto.eventDate).getTime() + 24 * 60 * 60 * 1000),
        },
      });
    }

    // Auto-create CalendarEvent
    await this.prisma.calendarEvent.create({
      data: {
        title: dto.title,
        eventType: 'ATTENDANCE_EVENT',
        scopeType: 'FACULTY',
        scopeId: facultyId,
        createdBy,
        eventDate: new Date(dto.eventDate),
        eventEndDate: dto.eventEndDate ? new Date(dto.eventEndDate) : null,
        attendanceEventId: event.id,
      },
    });

    return { id: event.id, title: event.title, message: 'Event absensi berhasil dibuat' };
  }

  async updateEvent(
    id: string,
    facultyId: string,
    dto: {
      title?: string;
      description?: string;
      eventDate?: string;
      eventEndDate?: string;
      isQrEnabled?: boolean;
      status?: string;
    },
  ) {
    const event = await this.prisma.attendanceEvent.findFirst({
      where: { id, facultyId },
    });

    if (!event) throw new NotFoundException('Event tidak ditemukan');

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.eventDate !== undefined) data.eventDate = new Date(dto.eventDate);
    if (dto.eventEndDate !== undefined) data.eventEndDate = new Date(dto.eventEndDate);
    if (dto.status !== undefined) data.status = dto.status;

    await this.prisma.attendanceEvent.update({ where: { id }, data });

    if (dto.isQrEnabled && !event.qrToken) {
      const qrToken = crypto.randomBytes(16).toString('hex');
      await this.prisma.attendanceEvent.update({
        where: { id },
        data: {
          qrToken,
          isQrEnabled: true,
          qrExpiresAt: dto.eventEndDate
            ? new Date(new Date(dto.eventEndDate).getTime() + 30 * 60 * 1000)
            : new Date(new Date(event.eventDate).getTime() + 24 * 60 * 60 * 1000),
        },
      });
    }

    return { message: 'Event berhasil diperbarui' };
  }

  async deleteEvent(id: string, facultyId: string) {
    const event = await this.prisma.attendanceEvent.findFirst({
      where: { id, facultyId },
    });

    if (!event) throw new NotFoundException('Event tidak ditemukan');

    await this.prisma.attendanceEvent.delete({ where: { id } });

    return { message: 'Event berhasil dihapus' };
  }

  // ── Admin: Event detail + marking ──

  async getEventDetail(id: string, facultyId: string) {
    const event = await this.prisma.attendanceEvent.findFirst({
      where: { id, facultyId },
      include: {
        records: { include: { user: true } },
        creator: { select: { id: true, name: true } },
        bidang: { select: { id: true, name: true } },
      },
    });

    if (!event) throw new NotFoundException('Event tidak ditemukan');

    const kaderInFaculty = await this.prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        kaderBidang: { some: { bidang: { facultyId } } },
      },
      include: {
        kaderBidang: { include: { bidang: true } },
      },
      orderBy: { name: 'asc' },
    });

    const recordsMap = new Map(
      event.records.map((r) => [r.userId, r]),
    );

    const hadir = event.records.filter((r) => r.status === 'HADIR').length;
    const izin = event.records.filter((r) => r.status === 'IZIN').length;
    const alpa = event.records.filter((r) => r.status === 'ALPA').length;

    return {
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.eventDate.toISOString(),
      endDate: event.eventEndDate?.toISOString() || null,
      status: event.status,
      isQrEnabled: event.isQrEnabled,
      qrToken: event.qrToken,
      qrExpiresAt: event.qrExpiresAt?.toISOString() || null,
      creatorName: event.creator.name,
      bidang: event.bidang ? { id: event.bidang.id, name: event.bidang.name } : null,
      stats: {
        totalKader: kaderInFaculty.length,
        hadir,
        izin,
        alpa,
        belum: kaderInFaculty.length - hadir - izin - alpa,
      },
      kader: kaderInFaculty.map((k) => {
        const record = recordsMap.get(k.id);
        return {
          kaderId: k.id,
          kaderName: k.name,
          bidang: k.kaderBidang[0]?.bidang?.name || '-',
          status: record?.status || 'BELUM',
          method: record?.method || null,
          note: record?.note || null,
          recordedAt: record?.recordedAt?.toISOString() || null,
        };
      }),
    };
  }

  async markAttendance(
    id: string,
    facultyId: string,
    dto: {
      records: Array<{ userId: string; status: string; note?: string }>;
    },
  ) {
    const event = await this.prisma.attendanceEvent.findFirst({
      where: { id, facultyId },
    });

    if (!event) throw new NotFoundException('Event tidak ditemukan');

    const validStatuses = ['HADIR', 'IZIN', 'ALPA'];
    let updated = 0;

    for (const record of dto.records) {
      if (!validStatuses.includes(record.status)) continue;

      await this.prisma.attendanceRecord.upsert({
        where: {
          eventId_userId: { eventId: id, userId: record.userId },
        },
        update: {
          status: record.status as any,
          method: 'MANUAL',
          note: record.note || null,
        },
        create: {
          eventId: id,
          userId: record.userId,
          status: record.status as any,
          method: 'MANUAL',
          note: record.note || null,
        },
      });

      updated++;
    }

    return { message: `${updated} kader berhasil ditandai` };
  }
}
