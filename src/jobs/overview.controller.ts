import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '../../generated/prisma/enums';
import { JwtPayload } from '../auth/auth.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JobsService } from './jobs.service';

@UseGuards(JwtAuthGuard)
@Controller('overview')
export class OverviewController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  getOverview(@CurrentUser() user: JwtPayload) {
    return this.jobsService.getOverview(user.sub, user.role as Role);
  }
}
