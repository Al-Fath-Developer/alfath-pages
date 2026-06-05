import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PengumumanService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    facultyId: string,
    userId: string,
    query: { page?: number; limit?: number },
  ) {
    const { page = 1, limit = 20 } = query;

    const articles = await this.prisma.article.findMany({
      where: {
        facultyId,
        status: 'PUBLISHED',
      },
      include: {
        internalAuthor: { select: { id: true, name: true } },
        reads: { where: { userId } },
      },
      orderBy: { publishedAt: 'desc' },
    });

    const totalKader = await this.prisma.user.count({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        kaderBidang: { some: { bidang: { facultyId } } },
      },
    });

    const mapped = articles.map((a) => ({
      id: a.id,
      title: a.title,
      excerpt: a.excerpt || a.content.substring(0, 150),
      content: a.content,
      authorName: a.internalAuthor?.name || 'Unknown',
      publishedAt: a.publishedAt?.toISOString() || null,
      readCount: a.reads.length,
      totalKader,
      isNew: a.reads.length === 0,
      isUnread: a.reads.length === 0,
    }));

    const total = mapped.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const data = mapped.slice(offset, offset + limit);

    return { data, meta: { total, page, limit, totalPages } };
  }

  async findOne(id: string, facultyId: string, userId: string) {
    const article = await this.prisma.article.findFirst({
      where: { id, facultyId, status: 'PUBLISHED' },
      include: {
        internalAuthor: { select: { id: true, name: true } },
        reads: true,
      },
    });

    if (!article) throw new NotFoundException('Pengumuman tidak ditemukan');

    const totalKader = await this.prisma.user.count({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        kaderBidang: { some: { bidang: { facultyId } } },
      },
    });

    return {
      id: article.id,
      title: article.title,
      content: article.content,
      excerpt: article.excerpt,
      coverUrl: article.coverUrl,
      authorName: article.internalAuthor?.name || 'Unknown',
      publishedAt: article.publishedAt?.toISOString() || null,
      readCount: article.reads.length,
      totalKader,
      isUnread: !article.reads.some((r) => r.userId === userId),
    };
  }

  async create(
    facultyId: string,
    userId: string,
    dto: { title: string; content: string; excerpt?: string; coverUrl?: string },
  ) {
    const article = await this.prisma.article.create({
      data: {
        title: dto.title,
        content: dto.content,
        excerpt: dto.excerpt || null,
        coverUrl: dto.coverUrl || null,
        authorId: userId,
        authorType: 'USER',
        facultyId,
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });

    return { id: article.id, title: article.title, message: 'Pengumuman berhasil dibuat' };
  }

  async update(
    id: string,
    facultyId: string,
    dto: { title?: string; content?: string; excerpt?: string; coverUrl?: string },
  ) {
    const article = await this.prisma.article.findFirst({
      where: { id, facultyId },
    });

    if (!article) throw new NotFoundException('Pengumuman tidak ditemukan');

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.content !== undefined) data.content = dto.content;
    if (dto.excerpt !== undefined) data.excerpt = dto.excerpt;
    if (dto.coverUrl !== undefined) data.coverUrl = dto.coverUrl;

    await this.prisma.article.update({ where: { id }, data });

    return { message: 'Pengumuman berhasil diperbarui' };
  }

  async remove(id: string, facultyId: string) {
    const article = await this.prisma.article.findFirst({
      where: { id, facultyId },
    });

    if (!article) throw new NotFoundException('Pengumuman tidak ditemukan');

    await this.prisma.article.delete({ where: { id } });

    return { message: 'Pengumuman berhasil dihapus' };
  }

  async markRead(id: string, userId: string) {
    const article = await this.prisma.article.findUnique({ where: { id } });

    if (!article) throw new NotFoundException('Pengumuman tidak ditemukan');

    await this.prisma.articleRead.upsert({
      where: {
        articleId_userId: { articleId: id, userId },
      },
      update: {},
      create: { articleId: id, userId },
    });

    return { message: 'Pengumuman ditandai sudah dibaca' };
  }

  async getNotifications(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kaderBidang: { include: { bidang: { include: { faculty: true } } } } },
    });

    if (!user) throw new NotFoundException('User tidak ditemukan');

    const facultyId = user.kaderBidang[0]?.bidang?.facultyId || '';

    const unreadArticles = await this.prisma.article.findMany({
      where: {
        facultyId,
        status: 'PUBLISHED',
        reads: { none: { userId } },
      },
      include: { internalAuthor: { select: { name: true } } },
      orderBy: { publishedAt: 'desc' },
      take: 5,
    });

    return unreadArticles.map((a) => ({
      id: a.id,
      text: `Pengumuman baru: ${a.title}`,
      type: 'pengumuman',
      time: a.publishedAt?.toISOString() || a.createdAt.toISOString(),
      href: `/internal/pengumuman`,
    }));
  }
}
