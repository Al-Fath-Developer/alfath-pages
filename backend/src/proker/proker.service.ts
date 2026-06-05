import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProkerService {
  constructor(private prisma: PrismaService) {}

  // ── Proker ──

  async findAll(
    facultyId: string,
    query: { bidang?: string; search?: string; page?: number; limit?: number },
  ) {
    const { bidang, search, page = 1, limit = 20 } = query;

    const where: any = { facultyId };

    if (bidang) {
      where.bidangId = bidang;
    }

    if (search) {
      where.title = { contains: search, mode: 'insensitive' };
    }

    const prokers = await this.prisma.proker.findMany({
      where,
      include: {
        bidang: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
        tasks: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const mapped = prokers.map((p) => {
      const totalTasks = p.tasks.length;
      const doneTasks = p.tasks.filter((t) => t.status === 'DONE').length;
      return {
        id: p.id,
        title: p.title,
        description: p.description,
        pic: p.pic,
        jenisKegiatan: p.jenisKegiatan,
        tempat: p.tempat,
        dana: p.dana,
        detail: p.detail ? JSON.parse(p.detail) : null,
        bidang: p.bidang.name,
        bidangId: p.bidangId,
        creatorName: p.creator.name,
        startDate: p.startDate.toISOString(),
        endDate: p.endDate.toISOString(),
        status: p.status,
        totalTasks,
        doneTasks,
        progress: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
      };
    });

    const total = mapped.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const data = mapped.slice(offset, offset + limit);

    return { data, meta: { total, page, limit, totalPages } };
  }

  async findOne(id: string, facultyId: string) {
    const proker = await this.prisma.proker.findFirst({
      where: { id, facultyId },
      include: {
        bidang: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
        tasks: {
          include: {
            assignee: { select: { id: true, name: true } },
            creator: { select: { id: true, name: true } },
            approver: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!proker) throw new NotFoundException('Proker tidak ditemukan');

    const totalTasks = proker.tasks.length;
    const doneTasks = proker.tasks.filter((t) => t.status === 'DONE').length;

    return {
      id: proker.id,
      title: proker.title,
      description: proker.description,
      pic: proker.pic,
      jenisKegiatan: proker.jenisKegiatan,
      tempat: proker.tempat,
      dana: proker.dana,
      detail: proker.detail ? JSON.parse(proker.detail) : null,
      bidang: proker.bidang.name,
      bidangId: proker.bidangId,
      creatorName: proker.creator.name,
      startDate: proker.startDate.toISOString(),
      endDate: proker.endDate.toISOString(),
      status: proker.status,
      totalTasks,
      doneTasks,
      progress: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
      tasks: proker.tasks.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        status: t.status,
        deadline: t.deadline?.toISOString() || null,
        rejectionNote: t.rejectionNote,
        assignedTo: t.assignee?.name || null,
        assignedToId: t.assignedTo,
        createdBy: t.creator.name,
        approvedBy: t.approver?.name || null,
      })),
    };
  }

  async create(
    facultyId: string,
    createdBy: string,
    dto: {
      title: string;
      description?: string;
      pic?: string;
      jenisKegiatan?: string;
      tempat?: string;
      dana?: string;
      detail?: any;
      bidangId: string;
      startDate: string;
      endDate: string;
    },
  ) {
    const proker = await this.prisma.proker.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        pic: dto.pic || null,
        jenisKegiatan: dto.jenisKegiatan || null,
        tempat: dto.tempat || null,
        dana: dto.dana || null,
        detail: dto.detail ? JSON.stringify(dto.detail) : null,
        bidangId: dto.bidangId,
        facultyId,
        createdBy,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: 'DRAFT',
      },
    });

    // Auto-create CalendarEvent
    await this.prisma.calendarEvent.create({
      data: {
        title: dto.title,
        eventType: 'PROKER',
        scopeType: 'FACULTY',
        scopeId: facultyId,
        bidangId: dto.bidangId || null,
        createdBy,
        eventDate: new Date(dto.startDate),
        eventEndDate: new Date(dto.endDate),
        prokerId: proker.id,
      },
    });

    return { id: proker.id, title: proker.title, message: 'Proker berhasil dibuat' };
  }

  async update(
    id: string,
    facultyId: string,
    dto: {
      title?: string;
      description?: string;
      pic?: string;
      jenisKegiatan?: string;
      tempat?: string;
      dana?: string;
      detail?: any;
      bidangId?: string;
      startDate?: string;
      endDate?: string;
      status?: string;
    },
  ) {
    const proker = await this.prisma.proker.findFirst({
      where: { id, facultyId },
    });

    if (!proker) throw new NotFoundException('Proker tidak ditemukan');

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.pic !== undefined) data.pic = dto.pic;
    if (dto.jenisKegiatan !== undefined) data.jenisKegiatan = dto.jenisKegiatan;
    if (dto.tempat !== undefined) data.tempat = dto.tempat;
    if (dto.dana !== undefined) data.dana = dto.dana;
    if (dto.detail !== undefined) data.detail = JSON.stringify(dto.detail);
    if (dto.bidangId !== undefined) data.bidangId = dto.bidangId;
    if (dto.startDate !== undefined) data.startDate = new Date(dto.startDate);
    if (dto.endDate !== undefined) data.endDate = new Date(dto.endDate);
    if (dto.status !== undefined) data.status = dto.status;

    await this.prisma.proker.update({ where: { id }, data });

    return { message: 'Proker berhasil diperbarui' };
  }

  async remove(id: string, facultyId: string) {
    const proker = await this.prisma.proker.findFirst({
      where: { id, facultyId },
    });

    if (!proker) throw new NotFoundException('Proker tidak ditemukan');

    await this.prisma.proker.delete({ where: { id } });

    return { message: 'Proker berhasil dihapus' };
  }

  // ── Task ──

  async getTasks(prokerId: string, facultyId: string) {
    const proker = await this.prisma.proker.findFirst({
      where: { id: prokerId, facultyId },
    });

    if (!proker) throw new NotFoundException('Proker tidak ditemukan');

    const tasks = await this.prisma.task.findMany({
      where: { prokerId },
      include: {
        assignee: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
        approver: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      status: t.status,
      deadline: t.deadline?.toISOString() || null,
      rejectionNote: t.rejectionNote,
      assignedTo: t.assignee?.name || null,
      assignedToId: t.assignedTo,
      createdBy: t.creator.name,
      approvedBy: t.approver?.name || null,
      createdAt: t.createdAt.toISOString(),
    }));
  }

  async createTask(
    createdBy: string,
    dto: {
      prokerId: string;
      title: string;
      description?: string;
      assignedTo?: string;
      deadline?: string;
    },
  ) {
    const task = await this.prisma.task.create({
      data: {
        prokerId: dto.prokerId,
        title: dto.title,
        description: dto.description || null,
        assignedTo: dto.assignedTo || null,
        createdBy,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        status: 'TODO',
      },
    });

    // Auto-create CalendarEvent if deadline is set
    if (dto.deadline) {
      const proker = await this.prisma.proker.findUnique({ where: { id: dto.prokerId } });
      await this.prisma.calendarEvent.create({
        data: {
          title: dto.title,
          eventType: 'TASK_DEADLINE',
          scopeType: 'FACULTY',
          scopeId: proker?.facultyId || '',
          createdBy,
          eventDate: new Date(dto.deadline),
          taskId: task.id,
        },
      });
    }

    return { id: task.id, title: task.title, message: 'Task berhasil dibuat' };
  }

  async updateTask(
    id: string,
    dto: {
      title?: string;
      description?: string;
      assignedTo?: string;
      deadline?: string;
      status?: string;
    },
  ) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) throw new NotFoundException('Task tidak ditemukan');

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.assignedTo !== undefined) data.assignedTo = dto.assignedTo;
    if (dto.deadline !== undefined) data.deadline = new Date(dto.deadline);
    if (dto.status !== undefined) data.status = dto.status;

    await this.prisma.task.update({ where: { id }, data });

    return { message: 'Task berhasil diperbarui' };
  }

  async deleteTask(id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) throw new NotFoundException('Task tidak ditemukan');

    await this.prisma.task.delete({ where: { id } });

    return { message: 'Task berhasil dihapus' };
  }

  async approveTask(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) throw new NotFoundException('Task tidak ditemukan');

    await this.prisma.task.update({
      where: { id },
      data: { status: 'DONE', approvedBy: userId },
    });

    return { message: 'Task disetujui' };
  }

  async rejectTask(id: string, userId: string, rejectionNote?: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) throw new NotFoundException('Task tidak ditemukan');

    await this.prisma.task.update({
      where: { id },
      data: { status: 'REJECTED', approvedBy: userId, rejectionNote: rejectionNote || null },
    });

    return { message: 'Task ditolak' };
  }
}
