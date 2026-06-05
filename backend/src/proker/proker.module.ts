import { Module } from '@nestjs/common';
import { ProkerController } from './proker.controller';
import { ProkerService } from './proker.service';

@Module({
  controllers: [ProkerController],
  providers: [ProkerService],
})
export class ProkerModule {}
