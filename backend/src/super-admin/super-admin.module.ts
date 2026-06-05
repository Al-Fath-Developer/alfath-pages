import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { FacultiesController } from './faculties.controller';
import { BidangsController } from './bidangs.controller';
import { StatsController } from './stats.controller';

@Module({
  controllers: [
    UsersController,
    FacultiesController,
    BidangsController,
    StatsController,
  ],
})
export class SuperAdminModule {}
