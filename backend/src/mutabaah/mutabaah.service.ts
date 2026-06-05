import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function getWeekMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatWeekRange(monday: Date): string {
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];

  const sm = months[monday.getMonth()];
  const em = months[sunday.getMonth()];

  if (monday.getMonth() === sunday.getMonth()) {
    return `${monday.getDate()}–${sunday.getDate()} ${em}`;
  }

  return `${monday.getDate()} ${sm} – ${sunday.getDate()} ${em}`;
}

@Injectable()
export class MutabaahService {
  constructor(private prisma: PrismaService) {}

  async getTemplates() {
    return this.prisma.mutabaahTemplate.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async getWeekEntry(userId: string, date?: string) {
    const targetDate = date ? new Date(date) : new Date();
    const weekMonday = getWeekMonday(targetDate);

    const entry = await this.prisma.mutabaahEntry.findUnique({
      where: {
        userId_weekStartDate: {
          userId,
          weekStartDate: weekMonday,
        },
      },
      include: {
        items: { include: { template: true } },
      },
    });

    const templates = await this.getTemplates();

    if (!entry) {
      return {
        entry: null,
        templates,
        weekStartDate: weekMonday.toISOString(),
        weekRange: formatWeekRange(weekMonday),
      };
    }

    return {
      entry: {
        id: entry.id,
        weekStartDate: entry.weekStartDate.toISOString(),
        weekRange: formatWeekRange(entry.weekStartDate),
        isHaid: entry.isHaid,
        refleksi: entry.refleksi ? JSON.parse(entry.refleksi) : null,
        totalScore: entry.items.reduce((sum, i) => sum + i.score, 0),
        items: entry.items.map((i) => ({
          templateId: i.templateId,
          templateName: i.template.name,
          score: i.score,
          maxScore: i.template.maxScore,
        })),
      },
      templates,
      weekStartDate: weekMonday.toISOString(),
      weekRange: formatWeekRange(weekMonday),
    };
  }

  async upsertWeekEntry(
    userId: string,
    dto: {
      weekStartDate: string;
      isHaid?: boolean;
      refleksi?: any;
      items?: Array<{ templateId: string; score: number; note?: string }>;
    },
  ) {
    const weekMonday = new Date(dto.weekStartDate);
    weekMonday.setHours(0, 0, 0, 0);

    const existing = await this.prisma.mutabaahEntry.findUnique({
      where: {
        userId_weekStartDate: { userId, weekStartDate: weekMonday },
      },
    });

    const entry = await this.prisma.mutabaahEntry.upsert({
      where: {
        userId_weekStartDate: { userId, weekStartDate: weekMonday },
      },
      update: {
        isHaid: dto.isHaid ?? existing?.isHaid ?? false,
        refleksi: dto.refleksi ? JSON.stringify(dto.refleksi) : existing?.refleksi ?? null,
      },
      create: {
        userId,
        weekStartDate: weekMonday,
        isHaid: dto.isHaid ?? false,
        refleksi: dto.refleksi ? JSON.stringify(dto.refleksi) : null,
      },
    });

    if (dto.items && dto.items.length > 0) {
      await this.prisma.mutabaahEntryItem.deleteMany({
        where: { entryId: entry.id },
      });

      for (const item of dto.items) {
        await this.prisma.mutabaahEntryItem.create({
          data: {
            entryId: entry.id,
            templateId: item.templateId,
            score: item.score,
            note: item.note || null,
          },
        });
      }
    }

    return { message: 'Mutabaah mingguan berhasil disimpan' };
  }

  async getDashboard(userId: string, period?: string) {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case '3m':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        break;
      case '6m':
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        break;
      case '9m':
        startDate = new Date(now.getFullYear(), now.getMonth() - 9, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    }

    const entries = await this.prisma.mutabaahEntry.findMany({
      where: {
        userId,
        weekStartDate: { gte: startDate },
      },
      include: {
        items: { include: { template: true } },
      },
      orderBy: { weekStartDate: 'desc' },
    });

    const filledEntries = entries.filter((e) => e.items.length > 0);
    const avgScore =
      filledEntries.length > 0
        ? filledEntries.reduce((sum, e) => {
            const t = e.items.reduce((s, i) => s + i.score, 0);
            return sum + t;
          }, 0) / filledEntries.length
        : 0;

    let streak = 0;
    const sortedByDate = [...entries].sort(
      (a, b) => b.weekStartDate.getTime() - a.weekStartDate.getTime(),
    );

    const currentMonday = getWeekMonday(new Date());
    let checkMonday = new Date(currentMonday);

    for (let i = 0; i < 52; i++) {
      const hasEntry = sortedByDate.some(
        (e) => e.weekStartDate.getTime() === checkMonday.getTime() && e.items.length > 0,
      );

      if (hasEntry) {
        streak++;
      } else if (i > 0) {
        break;
      }

      checkMonday.setDate(checkMonday.getDate() - 7);
    }

    const totalWeeks = Math.ceil(
      (now.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000),
    );

    const perTemplateScore: Record<string, { name: string; total: number; count: number; maxScore: number }> = {};

    for (const entry of filledEntries) {
      for (const item of entry.items) {
        const tid = item.templateId;
        if (!perTemplateScore[tid]) {
          perTemplateScore[tid] = {
            name: item.template.name,
            total: 0,
            count: 0,
            maxScore: item.template.maxScore,
          };
        }
        perTemplateScore[tid].total += item.score;
        perTemplateScore[tid].count++;
      }
    }

    const breakdown = Object.values(perTemplateScore).map((v) => ({
      name: v.name,
      avgScore: Math.round((v.total / v.count) * 10) / 10,
      maxScore: v.maxScore,
    }));

    const trend = entries
      .sort((a, b) => a.weekStartDate.getTime() - b.weekStartDate.getTime())
      .map((e) => {
        const t = e.items.reduce((s, i) => s + i.score, 0);
        return {
          weekStartDate: e.weekStartDate.toISOString(),
          weekRange: formatWeekRange(e.weekStartDate),
          totalScore: t,
          isHaid: e.isHaid,
        };
      });

    const totalPossibleWeeks = totalWeeks || 1;

    return {
      stats: {
        avgScore: Math.round(avgScore),
        streak,
        filledWeeks: filledEntries.length,
        totalWeeks: totalPossibleWeeks,
      },
      trend,
      breakdown,
      history: entries.map((e) => {
        const t = e.items.reduce((s, i) => s + i.score, 0);
        return {
          id: e.id,
          weekStartDate: e.weekStartDate.toISOString(),
          weekRange: formatWeekRange(e.weekStartDate),
          isFilled: e.items.length > 0,
          isHaid: e.isHaid,
          totalScore: t,
          refleksi: e.refleksi ? JSON.parse(e.refleksi) : null,
          items: e.items.map((i) => ({
            templateId: i.templateId,
            templateName: i.template.name,
            score: i.score,
            maxScore: i.template.maxScore,
          })),
        };
      }),
    };
  }
}
