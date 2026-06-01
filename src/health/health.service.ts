import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type HealthStatus = 'up' | 'down';

export interface ServiceHealth {
  status: HealthStatus;
  responseTime?: number;
  error?: string;
}

export interface HealthCheckResult {
  status: HealthStatus;
  timestamp: string;
  uptime: number;
  services: Record<string, ServiceHealth>;
}

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthCheckResult> {
    const services: Record<string, ServiceHealth> = {
      database: await this.checkDatabase(),
    };

    const isHealthy = Object.values(services).every(
      (service) => service.status === 'up',
    );

    return {
      status: isHealthy ? 'up' : 'down',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      services,
    };
  }

  private async checkDatabase(): Promise<ServiceHealth> {
    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'up', responseTime: Date.now() - start };
    } catch (error) {
      return {
        status: 'down',
        responseTime: Date.now() - start,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
