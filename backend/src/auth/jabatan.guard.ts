import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { JABATAN_KEY } from './jabatan.decorator';

@Injectable()
export class JabatanGuard extends AuthGuard('jwt') implements CanActivate {
  constructor(private reflector: Reflector) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isAuthenticated = (await super.canActivate(context)) as boolean;
    if (!isAuthenticated) return false;

    const requiredJabatan = this.reflector.getAllAndOverride<string[]>(
      JABATAN_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredJabatan || requiredJabatan.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.jabatan) {
      throw new ForbiddenException('Akses tidak diizinkan');
    }

    const hasJabatan = requiredJabatan.includes(user.jabatan);

    if (!hasJabatan) {
      throw new ForbiddenException('Akses tidak diizinkan untuk jabatan ini');
    }

    return true;
  }
}
