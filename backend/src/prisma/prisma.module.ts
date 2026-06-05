import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// Modul ini mendefinisikan PrismaModule yang menyediakan PrismaService sebagai provider global.
// Dengan menggunakan @Global(), PrismaService dapat diakses di seluruh aplikasi tanpa perlu mengimpor PrismaModule di setiap modul yang membutuhkannya.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
