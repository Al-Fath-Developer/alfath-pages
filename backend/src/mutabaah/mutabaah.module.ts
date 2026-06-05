import { Module } from '@nestjs/common';
import { MutabaahController } from './mutabaah.controller';
import { MutabaahService } from './mutabaah.service';

@Module({
  controllers: [MutabaahController],
  providers: [MutabaahService],
})
export class MutabaahModule {}
