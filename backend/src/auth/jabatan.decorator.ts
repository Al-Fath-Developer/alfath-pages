import { SetMetadata } from '@nestjs/common';
import { KaderJabatan } from '@prisma/client';

export const JABATAN_KEY = 'jabatan';
export const Jabatan = (...jabatan: KaderJabatan[]) =>
  SetMetadata(JABATAN_KEY, jabatan);
