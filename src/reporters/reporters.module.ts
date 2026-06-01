import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ReportersController } from './reporters.controller';
import { ReportersService } from './reporters.service';

@Module({
  imports: [AuthModule],
  controllers: [ReportersController],
  providers: [ReportersService],
})
export class ReportersModule {}
