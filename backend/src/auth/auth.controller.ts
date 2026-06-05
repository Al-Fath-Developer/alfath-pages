import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Request,
  Res,
  Req,
  Put,
  HttpCode,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  // Controller ini bertanggung jawab untuk menangani rute-rute yang terkait dengan autentikasi, seperti login, refresh token, dan mendapatkan profil pengguna.
  constructor(
    private authService: AuthService,
    private jwtService: JwtService,
  ) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto);
    // Setelah berhasil login, kita bisa menyimpan token refresh di cookie untuk keamanan yang lebih baik.
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true, // Hanya dapat diakses oleh server, tidak dapat diakses oleh JavaScript di browser
      secure: false, // Setel ke true jika menggunakan HTTPS untuk memastikan cookie hanya dikirim melalui koneksi yang aman
      sameSite: 'lax', // Mencegah cookie dikirim dalam permintaan lintas situs, tetapi masih memungkinkan dalam beberapa kasus seperti navigasi langsung
      maxAge: 7 * 24 * 60 * 60 * 1000, // Masa berlaku cookie selama 7 hari
    });
    return { accessToken: result.accessToken, user: result.user }; // Hanya mengembalikan access token dan informasi pengguna, refresh token disimpan di cookie
  }

  @Post('refresh')
  async refreshToken(@Request() req: any) {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return req.status(401).json({ message: 'Refresh token not found' });
    }
    try {
      const payload = this.jwtService.verify(token);
      const result = await this.authService.refreshToken(payload);
      return { accessToken: result.accessToken };
    } catch (error) {
      return req.status(401).json({ message: 'Invalid refresh token' });
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@Req() req: any) {
    return this.authService.getProfile(req.user.sub);
  }

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Put('profile')
  async updateProfile(@Req() req: any, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(req.user.sub, dto);
  }
}
