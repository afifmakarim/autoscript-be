import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobStatus, Role } from '../../generated/prisma/enums';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createJobDto: CreateJobDto, createdById: string) {
    return await this.prisma.job.create({
      data: {
        caseName: createJobDto.caseName,
        duration: createJobDto.duration,
        location: createJobDto.location,
        city: createJobDto.city,
        createdById,
      },
    });
  }

  async assign(jobId: string, role: Role, userId: string) {
    await this.ensureUserHasRole(userId, role);

    const data: Prisma.JobUncheckedUpdateInput =
      role === Role.REPORTER
        ? { reporterId: userId, status: JobStatus.ASSIGNED }
        : { editorId: userId };

    return this.updateJob(jobId, data);
  }

  async completeJob(jobId: string) {
    return this.updateJob(jobId, { status: JobStatus.COMPLETED });
  }

  private async ensureUserHasRole(userId: string, role: Role) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== role) {
      throw new BadRequestException(`User is not a ${role}`);
    }
  }

  public async updateJob(jobId: string, data: Prisma.JobUncheckedUpdateInput) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return this.prisma.job.update({ where: { id: jobId }, data });
  }

  async finishAssignment(jobId: string, userId: string, role: Role) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    let status: JobStatus;

    if (role === Role.REPORTER) {
      if (job.reporterId !== userId) {
        throw new ForbiddenException('You are not the reporter for this job');
      }
      status = JobStatus.TRANSCRIBED;
    } else if (role === Role.EDITOR) {
      if (job.editorId !== userId) {
        throw new ForbiddenException('You are not the editor for this job');
      }
      status = JobStatus.REVIEWED;
    } else {
      throw new BadRequestException(
        'Only a REPORTER or EDITOR can finish an assignment',
      );
    }

    return this.prisma.job.update({ where: { id: jobId }, data: { status } });
  }

  async getOverview(userId: string, role: Role) {
    const isReporter = role === Role.REPORTER;
    const isEditor = role === Role.EDITOR;

    if (!isReporter && !isEditor) {
      return { role, completedCount: 0, totalPayout: 0, tasks: [] };
    }

    const assigneeColumn = isReporter
      ? Prisma.sql`"reporterId"`
      : Prisma.sql`"editorId"`;
    const payoutExpr = isReporter
      ? Prisma.sql`duration * 2000`
      : Prisma.sql`50000`;

    const rows = await this.prisma.$queryRaw<
      {
        id: string;
        caseName: string;
        duration: number;
        status: string;
        payout: number;
      }[]
    >(Prisma.sql`
      SELECT id,
             "caseName",
             duration,
             status::text AS status,
             ${payoutExpr} AS payout
      FROM tasks
      WHERE ${assigneeColumn} = ${userId}
        AND status = 'COMPLETED'
      ORDER BY "updatedAt" DESC
    `);

    const tasks = rows.map((row) => ({ ...row, payout: Number(row.payout) }));
    const totalPayout = tasks.reduce((sum, task) => sum + task.payout, 0);

    return {
      role,
      completedCount: tasks.length,
      totalPayout,
      tasks,
    };
  }

  async findAssignments(userId: string) {
    return await this.prisma.job.findMany({
      where: {
        OR: [{ reporterId: userId }, { editorId: userId }],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { name: true } },
        editor: { select: { name: true } },
      },
    });
  }

  async findAll({ page, limit }: QueryJobsDto) {
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.job.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: {
            select: {
              name: true,
            },
          },
          editor: {
            select: {
              name: true,
            },
          },
        },
      }),
      this.prisma.job.count(),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
