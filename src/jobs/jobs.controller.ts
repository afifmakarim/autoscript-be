import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '../../generated/prisma/enums';
import { JwtPayload } from '../auth/auth.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { AssignJobDto } from './dto/assign-job.dto';
import { CreateJobDto } from './dto/create-job.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { JobsService } from './jobs.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() createJobDto: CreateJobDto, @CurrentUser() user: JwtPayload) {
    return this.jobsService.create(createJobDto, user.sub);
  }

  @Roles(Role.ADMIN)
  @Get()
  findAll(@Query() query: QueryJobsDto) {
    return this.jobsService.findAll(query);
  }

  @Roles(Role.ADMIN)
  @Post(':jobId/assign')
  assign(@Param('jobId') jobId: string, @Body() assignJobDto: AssignJobDto) {
    return this.jobsService.assign(
      jobId,
      assignJobDto.role,
      assignJobDto.userId,
    );
  }

  @Roles(Role.ADMIN)
  @Patch(':jobId')
  updateJob(@Param('jobId') jobId: string, @Body() updateJobDto: UpdateJobDto) {
    return this.jobsService.updateJob(jobId, updateJobDto);
  }
}
