import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Role } from '../../generated/prisma/enums';
import { JwtPayload } from '../auth/auth.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JobsService } from './jobs.service';

@UseGuards(JwtAuthGuard)
@Controller('assignment')
export class AssignmentController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  findMyAssignments(@CurrentUser() user: JwtPayload) {
    return this.jobsService.findAssignments(user.sub);
  }

  @Post(':jobId/finish')
  finishAssignment(
    @Param('jobId') jobId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.jobsService.finishAssignment(
      jobId,
      user.sub,
      user.role as Role,
    );
  }
}
