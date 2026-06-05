import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
  // Service ini bertanggung jawab untuk mengelola autentikasi pengguna, termasuk login dan pembuatan token JWT.
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async login(dto: LoginDto) {
    // Metode ini menangani proses login pengguna.
    // Pertama, ia mencari pengguna berdasarkan email menggunakan UserService.

    // Pastikan email tersedia sebelum memanggil service (menghindari 'undefined' pada parameter)
    if (!dto.email) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = await this.userService.findByEmail(dto.email);
    // Jika pengguna tidak ditemukan, lemparkan UnauthorizedException.
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // Selanjutnya, periksa apakah password yang diberikan cocok dengan password yang disimpan di database menggunakan bcrypt.
    const isPasswordValid = await bcrypt.compare(
      dto.password!,
      user.passwordHash,
    );
    // Jika password tidak valid, lemparkan UnauthorizedException.
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // Simpan mood ke database
    if (dto.mood) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { currentMood: dto.mood },
      });
    } else {
      user.currentMood = user.currentMood ?? 'happy';
    }

    // Jika autentikasi berhasil, buat payload untuk token JWT yang berisi informasi pengguna seperti ID, email, dan peran (roles).
    const payload = {
      sub: user.id,
      email: user.email,
      roles: user.roles?.map((r) => r.role) || [],
      jabatan: user.jabatan,
    };

    // Buat token akses (access token) yang memiliki masa berlaku singkat, misalnya 15 menit.
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });

    // Buat token refresh (refresh token) yang memiliki masa berlaku lebih lama, misalnya 7 hari.
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    // Kembalikan token akses dan token refresh kepada pengguna.
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.roles?.[0]?.role || 'KADER',
        jabatan: user.jabatan,
        bidang: user.kaderBidang?.[0]?.bidang.name || null,
        faculty: user.kaderBidang?.[0]?.bidang.faculty || {
          id: '',
          name: '',
          shortName: '',
        },
        level: user.kaderLevels?.[0]?.level || 'MULA',
        currentMood: user.currentMood || dto.mood || 'happy',
      },
    };
  }

  async refreshToken(user: any) {
    // Metode ini menangani proses refresh token, yang memungkinkan pengguna untuk mendapatkan token akses baru menggunakan token refresh yang masih valid.
    const payload = { sub: user.sub, email: user.email, roles: user.roles, jabatan: user.jabatan };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    return { accessToken };
  }

  async getProfile(userId: string) {
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const { passwordHash, ...result } = user;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.roles?.[0]?.role || 'KADER',
      jabatan: user.jabatan,
      bidang: user.kaderBidang?.[0]?.bidang?.name || null,
      faculty: user.kaderBidang?.[0]?.bidang?.faculty || {
        id: '',
        name: '',
        shortName: '',
      },
      level: user.kaderLevels?.[0]?.level || 'MULA',
      status: user.status,
      currentMood: user.currentMood || 'happy',
    };
  }

  async register(dto: RegisterDto) {
    const existing = await this.userService.findByEmail(dto.email);
    if (existing) {
      throw new BadRequestException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        status: 'PENDING',
        jabatan: 'ANGGOTA',
      },
    });

    return {
      message: 'Akun berhasil dibuat. Silakan tunggu verifikasi admin.',
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userService.findByEmail(dto.email);
    if (!user) {
      return { message: 'Jika email terdaftar, link reset akan dikirim.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 jam

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiresAt },
    });

    return {
      message: 'Jika email terdaftar, link reset akan dikirim.',
      resetToken,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: dto.token,
        resetTokenExpiresAt: { gte: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Token tidak valid atau sudah kadaluarsa');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    });

    return { message: 'Password berhasil diubah.' };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.nim !== undefined) data.nim = dto.nim;
    if (dto.angkatan !== undefined) data.angkatan = dto.angkatan;
    if (dto.jurusan !== undefined) data.jurusan = dto.jurusan;
    if (dto.currentMood !== undefined) data.currentMood = dto.currentMood;

    const user = await this.prisma.user.update({
      where: { id: userId },
      data,
      include: {
        roles: true,
        kaderBidang: { include: { bidang: { include: { faculty: true } } } },
        kaderLevels: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      nim: user.nim,
      angkatan: user.angkatan,
      role: user.roles?.[0]?.role || 'KADER',
      jabatan: user.jabatan,
      bidang: user.kaderBidang?.[0]?.bidang?.name || null,
      faculty: user.kaderBidang?.[0]?.bidang?.faculty || {
        id: '',
        name: '',
        shortName: '',
      },
      level: user.kaderLevels?.[0]?.level || 'MULA',
      status: user.status,
      currentMood: 'happy',
    };
  }
}
