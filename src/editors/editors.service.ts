import { Injectable } from '@nestjs/common';
import { Availability, Location, Role } from '../../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EditorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAvailable(location?: Location) {
    return this.prisma.user.findMany({
      where: {
        role: Role.EDITOR,
        availability: Availability.AVAILABLE,
        ...(location ? { location } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        location: true,
        city: true,
        availability: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { name: 'asc' },
    });
  }
}
