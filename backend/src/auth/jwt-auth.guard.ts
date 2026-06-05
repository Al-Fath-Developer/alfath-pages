import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Ini adalah guard yang digunakan untuk melindungi rute-rute yang memerlukan autentikasi menggunakan JWT.
// Guard ini menggunakan strategi 'jwt' yang telah didefinisikan sebelumnya dalam JwtStrategy.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
