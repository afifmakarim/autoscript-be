import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Role } from '../../generated/prisma/enums';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AvailableUsersQueryDto } from '../common/dto/available-users-query.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ReportersService } from './reporters.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reporter')
export class ReportersController {
  constructor(private readonly reportersService: ReportersService) {}

  @Roles(Role.ADMIN)
  @Get()
  findAvailable(@Query() query: AvailableUsersQueryDto) {
    return this.reportersService.findAvailable(query.location);
  }
}
