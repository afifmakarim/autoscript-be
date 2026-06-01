import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Role } from '../../generated/prisma/enums';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AvailableUsersQueryDto } from '../common/dto/available-users-query.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { EditorsService } from './editors.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('editor')
export class EditorsController {
  constructor(private readonly editorsService: EditorsService) {}

  @Roles(Role.ADMIN)
  @Get()
  findAvailable(@Query() query: AvailableUsersQueryDto) {
    return this.editorsService.findAvailable(query.location);
  }
}
