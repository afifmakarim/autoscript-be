import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AssignmentController } from './assignment.controller';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { OverviewController } from './overview.controller';

@Module({
  imports: [AuthModule],
  controllers: [JobsController, AssignmentController, OverviewController],
  providers: [JobsService],
})
export class JobsModule {}
