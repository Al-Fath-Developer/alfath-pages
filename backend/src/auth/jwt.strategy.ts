import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

// Ini adalah strategi JWT yang digunakan untuk otentikasi pengguna dalam aplikasi NestJS.
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  // Konstruktor ini mengkonfigurasi strategi JWT dengan menentukan cara mengekstrak token dari header Authorization dan rahasia yang digunakan untuk memverifikasi token.
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }
  // Metode validate ini dipanggil setelah token JWT berhasil diverifikasi.
  // Ia menerima payload dari token dan dapat digunakan untuk melakukan validasi tambahan atau mengambil informasi pengguna yang diperlukan untuk otentikasi.
    async validate(payload: any) {
        return { sub: payload.sub, email: payload.email, roles: payload.roles, jabatan: payload.jabatan };
    }
}
