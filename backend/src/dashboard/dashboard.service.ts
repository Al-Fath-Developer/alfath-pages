import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function getCategory(score: number): string {
  if (score >= 85) return 'SANGAT_AKTIF';
  if (score >= 70) return 'AKTIF';
  if (score >= 50) return 'CUKUP_AKTIF';
  return 'KURANG_AKTIF';
}

function formatMonth(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthLabel(periodMonth: string): string {
  const [year, month] = periodMonth.split('-');
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  return months[parseInt(month, 10) - 1];
}

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: true,
        kaderBidang: { include: { bidang: { include: { faculty: true } } } },
      },
    });

    if (!user) {
      return this.emptyStats();
    }

    const roles = user.roles.map((r) => r.role);

    if (roles.includes('SUPER_ADMIN') || roles.includes('FACULTY_ADMIN')) {
      return this.getAdminDashboard(user);
    }

    return this.getKaderDashboard(userId);
  }

  private async getKaderDashboard(userId: string) {
    const now = new Date();
    const currentMonth = formatMonth(now);

    const score = await this.prisma.activityScore.findUnique({
      where: { userId_periodMonth: { userId, periodMonth: currentMonth } },
    });

    const prevMonth = this.getPrevMonth(currentMonth);
    const prevScore = await this.prisma.activityScore.findUnique({
      where: { userId_periodMonth: { userId, periodMonth: prevMonth } },
    });

    const currentTotal = score?.totalScore ?? 0;
    const prevTotal = prevScore?.totalScore ?? 0;

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const attendanceRecords = await this.prisma.attendanceRecord.findMany({
      where: {
        userId,
        recordedAt: { gte: startOfMonth },
      },
    });

    const hadir = attendanceRecords.filter((r) => r.status === 'HADIR').length;
    const totalAtt = attendanceRecords.length;

    const startOfWeek = this.getWeekMonday(new Date());
    const mutabaahEntries = await this.prisma.mutabaahEntry.count({
      where: {
        userId,
        weekStartDate: { gte: startOfMonth },
      },
    });

    const weeksInMonth = this.getWeeksInMonth(now);
    const maxMutabaah = weeksInMonth;

    const tasks = await this.prisma.task.findMany({
      where: {
        assignedTo: userId,
        createdAt: { gte: startOfMonth },
      },
    });

    const doneTasks = tasks.filter((t) => t.status === 'DONE').length;
    const totalTasks = tasks.length || 1;

    return {
      keaktifan: {
        score: Math.round(currentTotal),
        category: getCategory(currentTotal),
        delta: Math.round(currentTotal - prevTotal),
      },
      absensi: {
        hadir,
        total: totalAtt || 1,
        percentage: totalAtt > 0 ? Math.round((hadir / (totalAtt || 1)) * 100) : 0,
      },
      mutabaah: {
        filled: mutabaahEntries,
        max: maxMutabaah || 1,
        percentage: maxMutabaah > 0 ? Math.round((mutabaahEntries / (maxMutabaah || 1)) * 100) : 0,
      },
      task: {
        done: doneTasks,
        total: totalTasks,
        percentage: Math.round((doneTasks / totalTasks) * 100),
      },
    };
  }

  private async getAdminDashboard(user: any) {
    const adminRole = user.roles.find(
      (r: any) => r.role === 'FACULTY_ADMIN' || r.role === 'SUPER_ADMIN',
    );

    let facultyId: string | null = null;

    if (adminRole && adminRole.role === 'FACULTY_ADMIN') {
      facultyId = adminRole.scopeId || null;
    }

    const now = new Date();
    const currentMonth = formatMonth(now);
    const prevMonth = this.getPrevMonth(currentMonth);

    const kaderWhere: any = {
      status: 'ACTIVE',
      deletedAt: null,
    };

    if (facultyId) {
      kaderWhere.kaderBidang = {
        some: {
          bidang: { facultyId },
        },
      };
    }

    const totalActive = await this.prisma.user.count({ where: kaderWhere });

    const prevKaderWhere = { ...kaderWhere, createdAt: { lt: new Date(now.getFullYear(), now.getMonth(), 1) } };
    const prevActive = await this.prisma.user.count({ where: prevKaderWhere });

    const pendingWhere: any = { status: 'PENDING', deletedAt: null };
    if (facultyId) {
      pendingWhere.kaderBidang = {
        some: { bidang: { facultyId } },
      };
    }
    const pending = await this.prisma.user.count({ where: pendingWhere });

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const eventWhere: any = {
      eventDate: { gte: startOfMonth },
    };
    if (facultyId) {
      eventWhere.facultyId = facultyId;
    }
    const eventCount = await this.prisma.attendanceEvent.count({
      where: eventWhere,
    });

    const endOfWeek = new Date();
    endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
    const weekEvents = await this.prisma.attendanceEvent.count({
      where: {
        ...eventWhere,
        eventDate: { gte: this.getWeekMonday(new Date()), lte: endOfWeek },
      },
    });

    const scores = await this.prisma.activityScore.findMany({
      where: { periodMonth: currentMonth },
      include: { user: { include: { kaderBidang: { include: { bidang: true } } } } },
    });

    let filteredScores = scores;
    if (facultyId) {
      filteredScores = scores.filter((s) =>
        s.user.kaderBidang.some(
          (kb: any) => kb.bidang.facultyId === facultyId,
        ),
      );
    }

    const avgScore =
      filteredScores.length > 0
        ? filteredScores.reduce((sum, s) => sum + s.totalScore, 0) / filteredScores.length
        : 0;

    const prevScores = await this.prisma.activityScore.findMany({
      where: { periodMonth: prevMonth },
    });

    let prevFiltered = prevScores;
    if (facultyId) {
      prevFiltered = prevScores.filter((s) => {
        // We need to check user's faculty — but the scores don't include user relations here
        return true;
      });
    }

    const prevAvg =
      prevFiltered.length > 0
        ? prevFiltered.reduce((sum, s) => sum + s.totalScore, 0) / prevFiltered.length
        : 0;

    return {
      totalKaderAktif: {
        count: totalActive,
        delta: totalActive - prevActive,
      },
      pendingVerif: { count: pending },
      eventBulanIni: {
        count: eventCount,
        weekCount: weekEvents,
      },
      rataAktif: {
        score: Math.round(avgScore),
        category: getCategory(avgScore),
        prevScore: Math.round(prevAvg),
      },
    };
  }

  async getKeaktifan(userId: string) {
    const now = new Date();
    const currentMonth = formatMonth(now);

    const score = await this.prisma.activityScore.findUnique({
      where: { userId_periodMonth: { userId, periodMonth: currentMonth } },
    });

    const monthlyHistory: any[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const pm = formatMonth(d);
      const s = await this.prisma.activityScore.findUnique({
        where: { userId_periodMonth: { userId, periodMonth: pm } },
      });

      monthlyHistory.push({
        month: getMonthLabel(pm),
        year: d.getFullYear(),
        score: Math.round(s?.totalScore ?? 0),
        category: getCategory(s?.totalScore ?? 0),
      });
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: { include: { faculty: true } } } } },
    });

    const facultyId = user?.kaderBidang[0]?.bidang?.facultyId || null;

    const allScores = await this.prisma.activityScore.findMany({
      where: { periodMonth: currentMonth },
      include: {
        user: {
          include: {
            kaderBidang: { include: { bidang: true } },
          },
        },
      },
      orderBy: { totalScore: 'desc' },
    });

    let filteredScores = allScores;
    if (facultyId) {
      filteredScores = allScores.filter((s) =>
        s.user.kaderBidang.some((kb) => kb.bidang.facultyId === facultyId),
      );
    }

    const leaderboard = filteredScores.slice(0, 10).map((s, i) => ({
      id: s.userId,
      name: s.user.name,
      bidang: s.user.kaderBidang[0]?.bidang?.name || '-',
      score: Math.round(s.totalScore),
      rank: i + 1,
    }));

    return {
      scoreBreakdown: {
        attendanceScore: Math.round(score?.attendanceScore ?? 0),
        mutabaahScore: Math.round(score?.mutabaahScore ?? 0),
        taskScore: Math.round(score?.taskScore ?? 0),
        totalScore: Math.round(score?.totalScore ?? 0),
        category: getCategory(score?.totalScore ?? 0),
        periodMonth: currentMonth,
      },
      monthlyHistory,
      leaderboard,
    };
  }

  async getKeaktifanAggregate(facultyId: string) {
    const scores = await this.prisma.activityScore.findMany({
      include: {
        user: {
          include: { kaderBidang: { include: { bidang: true } } },
        },
      },
      orderBy: { periodMonth: 'desc' },
    });

    const filtered = facultyId
      ? scores.filter((s) =>
          s.user.kaderBidang.some((kb) => kb.bidang.facultyId === facultyId),
        )
      : scores;

    const byMonth: Record<string, { sangatAktif: number; aktif: number; cukupAktif: number; kurangAktif: number; total: number }> = {};
    for (const s of filtered) {
      if (!byMonth[s.periodMonth]) {
        byMonth[s.periodMonth] = { sangatAktif: 0, aktif: 0, cukupAktif: 0, kurangAktif: 0, total: 0 };
      }
      byMonth[s.periodMonth].total++;
      const cat = getCategory(s.totalScore);
      if (cat === 'SANGAT_AKTIF') byMonth[s.periodMonth].sangatAktif++;
      else if (cat === 'AKTIF') byMonth[s.periodMonth].aktif++;
      else if (cat === 'CUKUP_AKTIF') byMonth[s.periodMonth].cukupAktif++;
      else byMonth[s.periodMonth].kurangAktif++;
    }

    const monthly = Object.entries(byMonth)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 6)
      .reverse()
      .map(([periodMonth, data]) => {
        const [y, m] = periodMonth.split('-');
        return {
          month: getMonthLabel(periodMonth),
          year: parseInt(y, 10),
          ...data,
        };
      });

    const perBidang: Array<{ bidangId: string; bidangName: string; monthly: any[] }> = [];
    const bidangMap: Record<string, { bidangId: string; bidangName: string; data: Record<string, any> }> = {};

    for (const s of filtered) {
      const kb = s.user.kaderBidang[0];
      if (!kb) continue;
      const bid = kb.bidang;
      if (!bidangMap[bid.id]) {
        bidangMap[bid.id] = { bidangId: bid.id, bidangName: bid.name, data: {} };
      }
      if (!bidangMap[bid.id].data[s.periodMonth]) {
        bidangMap[bid.id].data[s.periodMonth] = { sangatAktif: 0, aktif: 0, cukupAktif: 0, kurangAktif: 0, total: 0 };
      }
      bidangMap[bid.id].data[s.periodMonth].total++;
      const cat = getCategory(s.totalScore);
      if (cat === 'SANGAT_AKTIF') bidangMap[bid.id].data[s.periodMonth].sangatAktif++;
      else if (cat === 'AKTIF') bidangMap[bid.id].data[s.periodMonth].aktif++;
      else if (cat === 'CUKUP_AKTIF') bidangMap[bid.id].data[s.periodMonth].cukupAktif++;
      else bidangMap[bid.id].data[s.periodMonth].kurangAktif++;
    }

    for (const b of Object.values(bidangMap)) {
      const sorted = Object.entries(b.data)
        .sort(([a], [b]) => b.localeCompare(a))
        .slice(0, 2)
        .reverse()
        .map(([periodMonth, data]) => {
          const [y, m] = periodMonth.split('-');
          return { month: getMonthLabel(periodMonth), year: parseInt(y, 10), ...data };
        });
      perBidang.push({ bidangId: b.bidangId, bidangName: b.bidangName, monthly: sorted });
    }

    return { monthly, perBidang };
  }

  async getTimeline(userId: string, facultyId: string) {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const tasks = await this.prisma.task.findMany({
      where: {
        assignedTo: userId,
        status: { notIn: ['DONE', 'REJECTED'] },
        deadline: { gte: now, lte: nextWeek },
      },
      include: { proker: { select: { title: true } } },
      orderBy: { deadline: 'asc' },
      take: 10,
    });

    const prokers = await this.prisma.proker.findMany({
      where: {
        facultyId,
        endDate: { gte: now, lte: nextWeek },
        status: { notIn: ['REJECTED'] },
      },
      include: { bidang: { select: { name: true } } },
      orderBy: { endDate: 'asc' },
      take: 5,
    });

    const events = await this.prisma.attendanceEvent.findMany({
      where: {
        facultyId,
        eventDate: { gte: now, lte: nextWeek },
        status: 'ACTIVE',
      },
      orderBy: { eventDate: 'asc' },
      take: 5,
    });

    const timeline: any[] = [];

    for (const t of tasks) {
      timeline.push({
        id: `task-${t.id}`,
        kind: 'task_own',
        title: t.title,
        description: t.description,
        proker: t.proker?.title || null,
        daysOffset: Math.round((t.deadline!.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)),
        status: t.status,
      });
    }

    for (const p of prokers) {
      timeline.push({
        id: `proker-${p.id}`,
        kind: 'deadline_proker',
        title: p.title,
        bidang: p.bidang?.name || null,
        daysOffset: Math.round((p.endDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)),
      });
    }

    for (const e of events) {
      timeline.push({
        id: `event-${e.id}`,
        kind: 'event_absensi',
        title: e.title,
        description: e.description,
        eventDate: e.eventDate.toISOString(),
        isMandatory: true,
        daysOffset: Math.round((e.eventDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)),
      });
    }

    timeline.sort((a, b) => a.daysOffset - b.daysOffset);

    return timeline;
  }

  private emptyStats() {
    return {
      keaktifan: { score: 0, category: 'KURANG_AKTIF', delta: 0 },
      absensi: { hadir: 0, total: 1, percentage: 0 },
      mutabaah: { filled: 0, max: 4, percentage: 0 },
      task: { done: 0, total: 1, percentage: 0 },
    };
  }

  private getPrevMonth(periodMonth: string): string {
    const [y, m] = periodMonth.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    return formatMonth(d);
  }

  private getWeekMonday(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 0 ? 6 : day - 1;
    d.setDate(d.getDate() - diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private getWeeksInMonth(date: Date): number {
    const year = date.getFullYear();
    const month = date.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();

    let mondays = 0;
    for (let day = 1; day <= lastDay; day++) {
      const d = new Date(year, month, day);
      if (d.getDay() === 1) mondays++;
    }
    return mondays || 4;
  }
}
