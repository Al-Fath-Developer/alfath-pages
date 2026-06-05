import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class KalenderService {
  constructor(private prisma: PrismaService) {}

  async findByMonth(
    facultyId: string,
    month?: number,
    year?: number,
  ) {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    const events = await this.prisma.calendarEvent.findMany({
      where: {
        scopeId: facultyId,
        scopeType: 'FACULTY',
        eventDate: { gte: startDate, lte: endDate },
      },
      include: {
        creator: { select: { id: true, name: true } },
        bidang: { select: { id: true, name: true } },
        attendanceEvent: { select: { id: true, title: true } },
        task: { select: { id: true, title: true, proker: { select: { id: true, title: true } } } },
        proker: { select: { id: true, title: true } },
      },
      orderBy: { eventDate: 'asc' },
    });

    return events.map((e) => ({
      id: e.id,
      title: e.title,
      type: e.eventType,
      description: e.description,
      eventDate: e.eventDate.toISOString(),
      eventEndDate: e.eventEndDate?.toISOString() || null,
      creatorName: e.creator.name,
      bidang: e.bidang ? { id: e.bidang.id, name: e.bidang.name } : null,
      source: {
        attendanceEvent: e.attendanceEvent
          ? { id: e.attendanceEvent.id, title: e.attendanceEvent.title }
          : null,
        task: e.task
          ? { id: e.task.id, title: e.task.title, prokerTitle: e.task.proker?.title || null }
          : null,
        proker: e.proker ? { id: e.proker.id, title: e.proker.title } : null,
      },
    }));
  }

  async create(
    facultyId: string,
    userId: string,
    dto: {
      title: string;
      eventDate: string;
      eventEndDate?: string;
      description?: string;
      bidangId?: string;
      eventType?: string;
    },
  ) {
    const typeMap: Record<string, string> = {
      absensi: 'ATTENDANCE_EVENT',
      task: 'TASK_DEADLINE',
      proker: 'PROKER',
      manual: 'MANUAL',
    };
    const event = await this.prisma.calendarEvent.create({
      data: {
        title: dto.title,
        eventType: (typeMap[dto.eventType || 'manual'] || 'MANUAL') as any,
        scopeType: 'FACULTY',
        scopeId: facultyId,
        bidangId: dto.bidangId || null,
        createdBy: userId,
        eventDate: new Date(dto.eventDate),
        eventEndDate: dto.eventEndDate ? new Date(dto.eventEndDate) : null,
        description: dto.description || null,
      },
    });

    return { id: event.id, title: event.title, message: 'Agenda berhasil dibuat' };
  }

  async update(
    id: string,
    facultyId: string,
    dto: {
      title?: string;
      eventDate?: string;
      eventEndDate?: string;
      description?: string;
    },
  ) {
    const event = await this.prisma.calendarEvent.findFirst({
      where: { id, scopeId: facultyId, eventType: 'MANUAL' },
    });

    if (!event) throw new NotFoundException('Agenda tidak ditemukan');

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.eventDate !== undefined) data.eventDate = new Date(dto.eventDate);
    if (dto.eventEndDate !== undefined) data.eventEndDate = new Date(dto.eventEndDate);
    if (dto.description !== undefined) data.description = dto.description;

    await this.prisma.calendarEvent.update({ where: { id }, data });

    return { message: 'Agenda berhasil diperbarui' };
  }

  async remove(id: string, facultyId: string) {
    const event = await this.prisma.calendarEvent.findFirst({
      where: { id, scopeId: facultyId, eventType: 'MANUAL' },
    });

    if (!event) throw new NotFoundException('Agenda tidak ditemukan');

    await this.prisma.calendarEvent.delete({ where: { id } });

    return { message: 'Agenda berhasil dihapus' };
  }
}
