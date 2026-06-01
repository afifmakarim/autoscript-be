import { IsEnum, IsIn, IsNotEmpty, IsString } from 'class-validator';
import { Role } from '../../../generated/prisma/enums';

export class AssignJobDto {
  @IsEnum(Role)
  @IsIn([Role.REPORTER, Role.EDITOR], {
    message: 'role must be REPORTER or EDITOR',
  })
  role: Role;

  @IsString()
  @IsNotEmpty()
  userId: string;
}
