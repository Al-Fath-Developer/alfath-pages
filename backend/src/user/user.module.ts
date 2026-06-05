import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { PrismaModule } from '../prisma/prisma.module';

// Modul ini mendefinisikan UserModule yang mengimpor PrismaModule untuk menggunakan PrismaService di dalam UserService.
// UserService dideklarasikan sebagai provider dalam modul ini, sehingga dapat diinjeksikan ke dalam controller atau service lain yang membutuhkannya.
@Module({
  imports: [PrismaModule],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
