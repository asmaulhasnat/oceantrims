import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma.service';
import { hashPassword, hashToken, verifyPassword } from './password';
import { userSelect } from './auth.guard';
import { resolveUserPermissions } from './rbac';

const dummyHash = hashPassword('timing-only-placeholder-not-an-account');
export const SESSION_DURATION = 8 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const valid = await verifyPassword(password, user?.passwordHash || await dummyHash);
    if (!user || !valid || !user.isActive) throw new UnauthorizedException('Email or password is incorrect');
    const token = randomBytes(32).toString('hex');
    await this.prisma.$transaction(async tx => {
      await tx.session.deleteMany({ where: { expiresAt: { lte: new Date() } } });
      await tx.session.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + SESSION_DURATION) } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'AUTH_LOGIN', detail: `${user.name} signed in` } });
    });
    const safeUser = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: userSelect });
    const permissions = await resolveUserPermissions(this.prisma, safeUser);
    return { token, user: { ...safeUser, permissions } };
  }

  async logout(token: string) { await this.prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } }); }

  async changePassword(id: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id } });
    if (!await verifyPassword(currentPassword, user.passwordHash)) throw new UnauthorizedException('Current password is incorrect');
    if (currentPassword === newPassword) throw new BadRequestException('Choose a different new password');
    const passwordHash = await hashPassword(newPassword);
    await this.prisma.$transaction(async tx => {
      await tx.user.update({ where: { id }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.auditLog.create({ data: { actorId: id, action: 'AUTH_PASSWORD_CHANGED', detail: `${user.name} changed their password` } });
    });
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) return { resetToken: null };
    const resetToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await this.prisma.$transaction(async tx => {
      await tx.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await tx.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(resetToken), expiresAt } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'AUTH_PASSWORD_RESET_REQUESTED', detail: `${user.name} requested a password reset` } });
    });
    return { resetToken };
  }

  async resetPassword(token: string, newPassword: string) {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!record || record.usedAt || record.expiresAt <= new Date() || !record.user.isActive) {
      throw new BadRequestException('Reset link is invalid or has expired');
    }
    const passwordHash = await hashPassword(newPassword);
    await this.prisma.$transaction(async tx => {
      await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
      await tx.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
      await tx.session.deleteMany({ where: { userId: record.userId } });
      await tx.auditLog.create({ data: { actorId: record.userId, action: 'AUTH_PASSWORD_RESET', detail: `${record.user.name} reset their password` } });
    });
  }

  async updateProfile(id: string, name: string, email: string) {
    const existing = await this.prisma.user.findFirst({ where: { email, id: { not: id } } });
    if (existing) throw new BadRequestException('Another account already uses that email address');
    return this.prisma.$transaction(async tx => {
      const updated = await tx.user.update({
        where: { id },
        data: { name, email },
        select: userSelect,
      });
      await tx.auditLog.create({
        data: { actorId: id, action: 'AUTH_PROFILE_UPDATED', detail: `${updated.name} updated their profile` },
      });
      const permissions = await resolveUserPermissions(this.prisma, updated);
      return { ...updated, permissions };
    });
  }
}
