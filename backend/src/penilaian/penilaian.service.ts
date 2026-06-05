import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function formatMonth(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

const WEIGHTS = { kehadiran: 0.25, kontribusi: 0.65, kas: 0.1 };

function computeScores(
  kehadiran: Array<{ eventId: string; eventName: string; hadir: boolean }>,
  kontribusi: { diskusi: number; inisiatif: number; tugas: number; kerjasama: number; komunikasi: number },
  kas: boolean,
) {
  const totalAgenda = kehadiran.length || 1;
  const jumlahHadir = kehadiran.filter((k) => k.hadir).length;
  const hadirScore = Math.round((jumlahHadir / totalAgenda) * 100);

  const kontribusiValues = [
    kontribusi.diskusi,
    kontribusi.inisiatif,
    kontribusi.tugas,
    kontribusi.kerjasama,
    kontribusi.komunikasi,
  ];
  const kontribusiSum = kontribusiValues.reduce((s, v) => s + (v || 0), 0);
  const kontribusiScore = Math.round((kontribusiSum / 25) * 100);

  const kasScore = kas ? 100 : 0;

  const totalScore = Math.round(
    hadirScore * WEIGHTS.kehadiran +
    kontribusiScore * WEIGHTS.kontribusi +
    kasScore * WEIGHTS.kas,
  );

  return { hadirScore, kontribusiScore, kasScore, totalScore, jumlahHadir, totalAgenda };
}

@Injectable()
export class PenilaianService {
  constructor(private prisma: PrismaService) {}

  async getLeaderboard(facultyId: string, month?: string) {
    const periodMonth = month || formatMonth(new Date());

    const penilaians = await this.prisma.penilaian.findMany({
      where: { facultyId, periodMonth },
      include: { user: true },
      orderBy: { totalScore: 'desc' },
    });

    const maxScore = penilaians.length > 0 ? penilaians[0].totalScore : 0;

    const mvpThreshold = penilaians.length > 0 ? penilaians[0].totalScore : -1;

    return penilaians.map((p, i) => ({
      id: p.id,
      anggotaId: p.userId,
      nama: p.user.name,
      kehadiran: (p.kehadiran as any[]).map((k: any) => ({
        eventId: k.eventId,
        eventName: k.eventName,
        hadir: k.hadir,
      })),
      totalAgenda: (p.kehadiran as any[]).length,
      jumlahHadir: (p.kehadiran as any[]).filter((k: any) => k.hadir).length,
      persenHadir: p.hadirScore,
      kontribusi: p.kontribusi,
      skorKontribusi: p.kontribusiScore,
      kas: p.kas,
      skorTotal: p.totalScore,
      peringkat: i + 1,
       isMvp: p.totalScore === mvpThreshold && p.totalScore > 0,
      isComplete: p.isComplete,
      komentar: p.komentar,
    }));
  }

  async bulkInput(
    facultyId: string,
    dto: {
      periodMonth: string;
      entries: Array<{
        userId: string;
        kehadiran: Array<{ eventId: string; eventName: string; hadir: boolean }>;
        kontribusi: { diskusi: number; inisiatif: number; tugas: number; kerjasama: number; komunikasi: number };
        kas: boolean;
        komentar?: string;
      }>;
    },
  ) {
    let saved = 0;

    for (const entry of dto.entries) {
      const scores = computeScores(entry.kehadiran, entry.kontribusi, entry.kas);

      await this.prisma.penilaian.upsert({
        where: {
          userId_periodMonth: {
            userId: entry.userId,
            periodMonth: dto.periodMonth,
          },
        },
        update: {
          kehadiran: entry.kehadiran as any,
          kontribusi: entry.kontribusi as any,
          kas: entry.kas,
          komentar: entry.komentar ?? null,
          hadirScore: scores.hadirScore,
          kontribusiScore: scores.kontribusiScore,
          kasScore: scores.kasScore,
          totalScore: scores.totalScore,
          isComplete: true,
        },
        create: {
          userId: entry.userId,
          periodMonth: dto.periodMonth,
          facultyId,
          kehadiran: entry.kehadiran as any,
          kontribusi: entry.kontribusi as any,
          kas: entry.kas,
          komentar: entry.komentar ?? null,
          hadirScore: scores.hadirScore,
          kontribusiScore: scores.kontribusiScore,
          kasScore: scores.kasScore,
          totalScore: scores.totalScore,
          isComplete: true,
        },
      });

      saved++;
    }

    // Recalculate rankings
    const all = await this.prisma.penilaian.findMany({
      where: { facultyId, periodMonth: dto.periodMonth },
      orderBy: { totalScore: 'desc' },
    });

    for (let i = 0; i < all.length; i++) {
      await this.prisma.penilaian.update({
        where: { id: all[i].id },
        data: { peringkat: i + 1 },
      });
    }

    return { message: `${saved} penilaian berhasil disimpan` };
  }

  async getRekap(facultyId: string) {
    const penilaians = await this.prisma.penilaian.findMany({
      where: { facultyId, isComplete: true },
      include: { user: true },
      orderBy: { periodMonth: 'desc' },
    });

    const byMonth: Record<string, any[]> = {};
    for (const p of penilaians) {
      if (!byMonth[p.periodMonth]) byMonth[p.periodMonth] = [];
      byMonth[p.periodMonth].push(p);
    }

    const mvpBulanan: Array<{ bulan: string; namaMvp: string; skor: number }> = [];

    for (const [bulan, entries] of Object.entries(byMonth)) {
      const sorted = entries.sort((a, b) => b.totalScore - a.totalScore);
      if (sorted.length > 0 && sorted[0].totalScore > 0) {
        mvpBulanan.push({
          bulan,
          namaMvp: sorted[0].user.name,
          skor: sorted[0].totalScore,
        });
      }
    }

    mvpBulanan.sort((a, b) => b.bulan.localeCompare(a.bulan));

    const tallyMap: Record<string, number> = {};
    for (const m of mvpBulanan) {
      tallyMap[m.namaMvp] = (tallyMap[m.namaMvp] || 0) + 1;
    }

    const mvpTally = Object.entries(tallyMap)
      .map(([nama, totalMvp]) => ({ nama, totalMvp }))
      .sort((a, b) => b.totalMvp - a.totalMvp);

    return { mvpBulanan, mvpTally };
  }
}
