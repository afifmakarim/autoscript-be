import { IsEnum, IsOptional } from 'class-validator';
import { Location } from '../../../generated/prisma/enums';

export class AvailableUsersQueryDto {
  @IsOptional()
  @IsEnum(Location)
  location?: Location;
}
