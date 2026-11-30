import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import { PrismaService } from '../prisma.service';
import { hashToken } from './password';
import { resolveUserPermissions } from './rbac';

export const SESSION_COOKIE = 'ocean_session';
export const Public = () => SetMetadata('public', true);
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
export const RequirePermissions = (...permissions: string[]) => SetMetadata('permissions', permissions);

export const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  customRoleId: true,
  customRole: { select: { id: true, key: true, name: true, permissions: true } },
  isActive: true,
  createdAt: true,
} as const;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  customRoleId: string | null;
  customRole: { id: string; key: string; name: string; permissions: string[] } | null;
  permissions: string[];
  isActive: boolean;
  createdAt: Date;
};

export type AuthRequest = Request & { user: SessionUser };

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext) {
    if (this.reflector.getAllAndOverride<boolean>('public', [context.getHandler(), context.getClass()])) return true;
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token: unknown = request.cookies?.[SESSION_COOKIE];
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw new UnauthorizedException('Please sign in to continue');
    const session = await this.prisma.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: { select: userSelect } } });
    if (!session || session.expiresAt <= new Date() || !session.user.isActive) throw new UnauthorizedException('Your session has ended. Please sign in again');

    const permissions = await resolveUserPermissions(this.prisma, session.user);
    request.user = { ...session.user, permissions };

    const roles = this.reflector.getAllAndOverride<Role[]>('roles', [context.getHandler(), context.getClass()]);
    if (roles && !roles.includes(session.user.role)) throw new ForbiddenException('Super admin access is required');

    const requiredPerms = this.reflector.getAllAndOverride<string[]>('permissions', [context.getHandler(), context.getClass()]);
    if (requiredPerms && requiredPerms.length > 0) {
      const missing = requiredPerms.filter((p) => !permissions.includes(p));
      if (missing.length > 0) {
        throw new ForbiddenException(`Missing access permission: ${missing.join(', ')}`);
      }
    }

    return true;
  }
}

@Injectable()
export class OriginGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
    const expected = process.env.APP_ORIGIN || 'http://localhost:3000';
    const allowed = new Set([expected]);
    if (process.env.NODE_ENV !== 'production') {
      const local = new URL(expected);
      if (['localhost', '127.0.0.1'].includes(local.hostname)) {
        local.hostname = local.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
        allowed.add(local.origin);
      }
    }
    if (!request.headers.origin || !allowed.has(request.headers.origin)) throw new ForbiddenException('Request origin is not allowed');
    return true;
  }
}
