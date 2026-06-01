/* eslint-disable @typescript-eslint/no-unsafe-argument */

import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import {
  Availability,
  JobStatus,
  Location,
  Role,
} from '../generated/prisma/enums';

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const SALT_ROUNDS = 10;

interface SeedUser {
  name: string;
  email: string;
  password: string;
  location: Location;
  city: string | null;
  availability: Availability;
  role: Role;
}

const users: SeedUser[] = [
  {
    name: 'Job Manager',
    email: process.env.SEED_ADMIN_EMAIL ?? 'admin@autoscript.io',
    password: process.env.SEED_ADMIN_PASSWORD ?? 'admin123',
    location: Location.PHYSICAL,
    city: 'Jakarta',
    availability: Availability.AVAILABLE,
    role: Role.ADMIN,
  },
  {
    name: 'Court Reporter',
    email: process.env.SEED_COURT_EMAIL ?? 'court@autoscript.io',
    password: process.env.SEED_COURT_PASSWORD ?? 'court123',
    location: Location.REMOTE,
    city: null,
    availability: Availability.AVAILABLE,
    role: Role.REPORTER,
  },
];

const JOB_COUNT = 20;

const CASE_NAMES = [
  'Acme Corp v. Globex',
  'State v. Henderson',
  'Doe v. Roe',
  'Wayne Enterprises Arbitration',
  'Stark Industries Patent Dispute',
  'Smith Family Estate',
  'Riverside Zoning Hearing',
  'Umbrella Corp Inquiry',
];

const CITIES = ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang'];

const JOB_STATUSES = Object.values(JobStatus);
const JOB_LOCATIONS = Object.values(Location);

async function seedUsers(): Promise<Partial<Record<Role, string>>> {
  const idsByRole: Partial<Record<Role, string>> = {};

  for (const user of users) {
    const password = await bcrypt.hash(user.password, SALT_ROUNDS);

    const result = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        location: user.location,
        city: user.city,
        availability: user.availability,
        role: user.role,
      },
      create: {
        name: user.name,
        email: user.email,
        password,
        location: user.location,
        city: user.city,
        availability: user.availability,
        role: user.role,
      },
      select: { id: true, name: true, email: true, role: true },
    });

    idsByRole[result.role] = result.id;
    console.log(`Seeded ${result.role}: ${result.email}`);
  }

  return idsByRole;
}

async function seedJobs(idsByRole: Partial<Record<Role, string>>) {
  const createdById = idsByRole[Role.ADMIN];
  const reporterId = idsByRole[Role.REPORTER];

  if (!createdById) {
    throw new Error('Cannot seed jobs: no ADMIN user was seeded.');
  }

  await prisma.job.deleteMany();

  const jobs = Array.from({ length: JOB_COUNT }, (_, i) => {
    const status = JOB_STATUSES[i % JOB_STATUSES.length];
    const location = JOB_LOCATIONS[i % JOB_LOCATIONS.length];
    const isAssigned = status !== JobStatus.NEW;

    return {
      caseName: `${CASE_NAMES[i % CASE_NAMES.length]} #${i + 1}`,
      status,
      location,
      city: location === Location.PHYSICAL ? CITIES[i % CITIES.length] : null,
      createdById,
      reporterId: isAssigned ? (reporterId ?? null) : null,
      duration: 60,
    };
  });

  await prisma.job.createMany({ data: jobs });
  console.log(`Seeded ${JOB_COUNT} jobs`);
}

async function main() {
  const idsByRole = await seedUsers();
  await seedJobs(idsByRole);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
