import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is required. Configure apps/api/.env.');
    const schema = new URL(connectionString).searchParams.get('schema') || 'public';
    super({ adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5000 }, { schema }) });
  }

  async onModuleDestroy() { await this.$disconnect(); }
}
