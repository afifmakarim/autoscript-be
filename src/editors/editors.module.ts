import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { EditorsController } from './editors.controller';
import { EditorsService } from './editors.service';

@Module({
  imports: [AuthModule],
  controllers: [EditorsController],
  providers: [EditorsService],
})
export class EditorsModule {}
