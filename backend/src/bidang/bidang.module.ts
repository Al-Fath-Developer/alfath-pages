import { Module } from '@nestjs/common';
import { BidangController } from './bidang.controller';
import { BidangService } from './bidang.service';

@Module({
  controllers: [BidangController],
  providers: [BidangService],
})
export class BidangModule {}
