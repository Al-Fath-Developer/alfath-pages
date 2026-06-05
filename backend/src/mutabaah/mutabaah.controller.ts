import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { MutabaahService } from './mutabaah.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('mutabaah')
@UseGuards(JwtAuthGuard)
export class MutabaahController {
  constructor(private mutabaahService: MutabaahService) {}

  @Get('templates')
  async getTemplates() {
    return this.mutabaahService.getTemplates();
  }

  @Get('week')
  async getWeek(@Req() req: any, @Query('date') date?: string) {
    return this.mutabaahService.getWeekEntry(req.user.sub, date);
  }

  @Post('week')
  async upsertWeek(
    @Req() req: any,
    @Body()
    dto: {
      weekStartDate: string;
      isHaid?: boolean;
      refleksi?: any;
      items?: Array<{ templateId: string; score: number; note?: string }>;
    },
  ) {
    return this.mutabaahService.upsertWeekEntry(req.user.sub, dto);
  }

  @Get()
  async getDashboard(@Req() req: any, @Query('period') period?: string) {
    return this.mutabaahService.getDashboard(req.user.sub, period);
  }
}
