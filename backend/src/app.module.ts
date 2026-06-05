import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { KaderModule } from './kader/kader.module';
import { BidangModule } from './bidang/bidang.module';
import { MutabaahModule } from './mutabaah/mutabaah.module';
import { AbsensiModule } from './absensi/absensi.module';
import { ProkerModule } from './proker/proker.module';
import { KeuanganModule } from './keuangan/keuangan.module';
import { PenilaianModule } from './penilaian/penilaian.module';
import { PengumumanModule } from './pengumuman/pengumuman.module';
import { KalenderModule } from './kalender/kalender.module';

@Module({
  imports: [
    AuthModule, PrismaModule, SuperAdminModule,
    DashboardModule, KaderModule, BidangModule, MutabaahModule, AbsensiModule,
    ProkerModule, KeuanganModule, PenilaianModule, PengumumanModule, KalenderModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
