import 'dotenv/config';
import { Role } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { hashPassword } from './auth/password';

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.ADMIN_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || !password || password.length < 8 || password.length > 128) throw new Error('Set ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD (8–128 characters) in apps/api/.env or the environment.');
  const prisma = new PrismaService();
  try {
    const passwordHash = await hashPassword(password);
    await prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(812673)`;
      if (await tx.user.count({ where: { role: Role.SUPER_ADMIN, isActive: true } })) throw new Error('A super admin already exists. Add further accounts through the admin panel.');
      const user = await tx.user.create({ data: { email, name, passwordHash, role: Role.SUPER_ADMIN } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'USER_BOOTSTRAPPED', targetId: user.id, detail: 'Created the initial super admin' } });
    });
    console.log('Initial super admin created. Sign in at /login. Remove ADMIN_PASSWORD from your environment after setup.');
  } finally { await prisma.$disconnect(); }
}

main().catch(error => { console.error(error instanceof Error ? error.message : 'Account creation failed'); process.exitCode = 1; });
