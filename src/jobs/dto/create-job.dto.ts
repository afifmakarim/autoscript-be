import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Location } from '../../../generated/prisma/enums';

export class CreateJobDto {
  @IsString()
  @IsNotEmpty()
  caseName: string;

  @IsInt()
  @Min(1)
  duration: number;

  @IsOptional()
  @IsEnum(Location)
  location?: Location;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  city?: string;
}
