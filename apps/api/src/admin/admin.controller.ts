import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, ParseUUIDPipe, Post, Put, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { AuthRequest, RequirePermissions, userSelect } from '../auth/auth.guard';
import { hashPassword } from '../auth/password';
import { ACCESS_POINTS, ALL_PERMISSIONS, ensureDefaultRoles } from '../auth/rbac';
import { AccessoryKindDto, CreateUserDto, CustomRoleDto, ProductDto, ResetUserPasswordDto, SiteContentUpdateDto, UpdateInquiryDto, UpdateUserDto } from './admin.dto';
import { ensureDefaultAccessoryKinds, reserveProductCode } from './product-codes';
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from '../site-content.defaults';

@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @RequirePermissions('overview.view')
  @Get('overview')
  async overview(@Req() req: AuthRequest) {
    const canSeeTeam = req.user.permissions.includes('users.read');
    const [total, published, categories, team, activity] = await this.prisma.$transaction([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { published: true } }),
      this.prisma.product.findMany({ where: { category: { not: null } }, distinct: ['category'], select: { category: true } }),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.auditLog.findMany({ where: req.user.role === Role.SUPER_ADMIN ? {} : { action: { startsWith: 'PRODUCT_' } }, orderBy: { createdAt: 'desc' }, take: 8, include: { actor: { select: { name: true } } } }),
    ]);
    return { total, published, drafts: total - published, categories: categories.filter(c => c.category).length, team: canSeeTeam ? team : undefined, activity };
  }

  @RequirePermissions('products.read')
  @Get('accessory-kinds')
  async accessoryKinds() {
    await ensureDefaultAccessoryKinds(this.prisma);
    return this.prisma.accessoryKind.findMany({ orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }] });
  }

  @RequirePermissions('kinds.manage')
  @Post('accessory-kinds')
  async createAccessoryKind(@Body() body: AccessoryKindDto, @Req() req: AuthRequest) {
    await ensureDefaultAccessoryKinds(this.prisma);
    const cleanTypes = body.types.map(t => t.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(Boolean);
    return this.prisma.$transaction(async tx => {
      const exists = await tx.accessoryKind.findUnique({ where: { key: body.key } });
      if (exists) throw new BadRequestException(`Accessory kind key "${body.key}" already exists.`);
      const created = await tx.accessoryKind.create({
        data: {
          key: body.key,
          label: body.label,
          prefix: body.prefix,
          types: cleanTypes.length ? cleanTypes : ['GENERAL'],
          sortOrder: body.sortOrder ?? 0,
        },
      });
      await tx.auditLog.create({
        data: { actorId: req.user.id, action: 'ACCESSORY_KIND_CREATED', targetId: created.id, detail: `Created accessory kind ${created.label} (${created.key})` },
      });
      return created;
    });
  }

  @RequirePermissions('kinds.manage')
  @Put('accessory-kinds/:id')
  async updateAccessoryKind(@Param('id', ParseUUIDPipe) id: string, @Body() body: AccessoryKindDto, @Req() req: AuthRequest) {
    const cleanTypes = body.types.map(t => t.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(Boolean);
    return this.prisma.$transaction(async tx => {
      const current = await tx.accessoryKind.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Accessory kind not found');
      if (current.key !== body.key) {
        const conflict = await tx.accessoryKind.findUnique({ where: { key: body.key } });
        if (conflict) throw new BadRequestException(`Accessory kind key "${body.key}" already exists.`);
        await tx.product.updateMany({ where: { kind: current.key }, data: { kind: body.key } });
      }
      const updated = await tx.accessoryKind.update({
        where: { id },
        data: {
          key: body.key,
          label: body.label,
          prefix: body.prefix,
          types: cleanTypes.length ? cleanTypes : ['GENERAL'],
          sortOrder: body.sortOrder ?? current.sortOrder,
        },
      });
      await tx.auditLog.create({
        data: { actorId: req.user.id, action: 'ACCESSORY_KIND_UPDATED', targetId: id, detail: `Updated accessory kind ${updated.label} (${updated.key})` },
      });
      return updated;
    });
  }

  @RequirePermissions('kinds.manage')
  @Delete('accessory-kinds/:id')
  async deleteAccessoryKind(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      const current = await tx.accessoryKind.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Accessory kind not found');
      const inUse = await tx.product.count({ where: { kind: current.key } });
      if (inUse > 0) {
        throw new BadRequestException(`Cannot delete "${current.label}" because ${inUse} product(s) use it. Reassign those products first.`);
      }
      await tx.accessoryKind.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: req.user.id, action: 'ACCESSORY_KIND_DELETED', targetId: id, detail: `Deleted accessory kind ${current.label} (${current.key})` },
      });
      return { message: 'Accessory kind deleted' };
    });
  }

  @RequirePermissions('products.read')
  @Get('products')
  products() { return this.prisma.product.findMany({ orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }], take: 1000 }); }

  @RequirePermissions('products.write')
  @Post('products')
  createProduct(@Body() body: ProductDto, @Req() req: AuthRequest) {
    const { regenerateCode: _ignore, imageUrls: submittedImages, imageUrl, ...fields } = body;
    const imageUrls = (submittedImages ?? (imageUrl ? [imageUrl] : [])).slice(0, 5);
    return this.prisma.$transaction(async tx => {
      const code = await reserveProductCode(tx, fields.kind, fields.productType);
      const kindRow = await tx.accessoryKind.findUnique({ where: { key: fields.kind } });
      if (kindRow && !kindRow.types.includes(fields.productType)) {
        await tx.accessoryKind.update({
          where: { id: kindRow.id },
          data: { types: [...kindRow.types, fields.productType] },
        });
      }
      const product = await tx.product.create({ data: { ...fields, imageUrls, imageUrl: imageUrls[0] || null, code, category: fields.category || null, material: fields.material || null, size: fields.size || null, weight: fields.weight || null } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'PRODUCT_CREATED', targetId: product.id, detail: `Created ${product.name}` } });
      return product;
    });
  }

  @RequirePermissions('products.write')
  @Put('products/:id')
  updateProduct(@Param('id', ParseUUIDPipe) id: string, @Body() body: ProductDto, @Req() req: AuthRequest) {
    const { regenerateCode, imageUrls: submittedImages, imageUrl, ...fields } = body;
    return this.prisma.$transaction(async tx => {
      const current = await tx.product.findUniqueOrThrow({ where: { id } });
      const imageUrls = (submittedImages ?? (imageUrl !== undefined ? (imageUrl ? [imageUrl] : []) : current.imageUrls.length ? current.imageUrls : current.imageUrl ? [current.imageUrl] : [])).slice(0, 5);
      const nextCode = regenerateCode && (current.kind !== fields.kind || current.productType !== fields.productType)
        ? await reserveProductCode(tx, fields.kind, fields.productType)
        : current.code;
      const kindRow = await tx.accessoryKind.findUnique({ where: { key: fields.kind } });
      if (kindRow && !kindRow.types.includes(fields.productType)) {
        await tx.accessoryKind.update({
          where: { id: kindRow.id },
          data: { types: [...kindRow.types, fields.productType] },
        });
      }
      const product = await tx.product.update({
        where: { id },
        data: { ...fields, imageUrls, code: nextCode, category: fields.category || null, material: fields.material || null, size: fields.size || null, weight: fields.weight || null, imageUrl: imageUrls[0] || null },
      });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'PRODUCT_UPDATED', targetId: id, detail: `Updated ${product.name}${product.published ? ' · published' : ' · draft'}` } });
      return product;
    });
  }

  @RequirePermissions('products.write')
  @Delete('products/:id')
  deleteProduct(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      const product = await tx.product.delete({ where: { id } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'PRODUCT_DELETED', targetId: id, detail: `Deleted ${product.name}` } });
      return { message: 'Product deleted' };
    });
  }

  @RequirePermissions('content.manage')
  @Get('site-content')
  async getSiteContent() {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: 'front_ui' } });
    return mergeSiteContent(row?.value);
  }

  @RequirePermissions('content.manage')
  @Put('site-content')
  async updateSiteContent(@Body() body: SiteContentUpdateDto, @Req() req: AuthRequest) {
    const merged = mergeSiteContent(body.value);
    return this.prisma.$transaction(async tx => {
      await tx.siteSetting.upsert({
        where: { key: 'front_ui' },
        update: { value: merged as object },
        create: { key: 'front_ui', value: merged as object },
      });
      await tx.auditLog.create({
        data: {
          actorId: req.user.id,
          action: 'SITE_CONTENT_UPDATED',
          detail: 'Updated front website UI content & images',
        },
      });
      return merged;
    });
  }

  @RequirePermissions('content.manage')
  @Post('site-content/reset')
  async resetSiteContent(@Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      await tx.siteSetting.deleteMany({ where: { key: 'front_ui' } });
      await tx.auditLog.create({
        data: {
          actorId: req.user.id,
          action: 'SITE_CONTENT_RESET',
          detail: 'Reset front website UI content to defaults',
        },
      });
      return DEFAULT_SITE_CONTENT;
    });
  }

  @RequirePermissions('inquiries.read')
  @Get('inquiries')
  inquiries() {
    return this.prisma.contactInquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 300,
    });
  }

  @RequirePermissions('inquiries.manage')
  @Put('inquiries/:id')
  async updateInquiry(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateInquiryDto,
    @Req() req: AuthRequest,
  ) {
    return this.prisma.$transaction(async tx => {
      const current = await tx.contactInquiry.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Inquiry not found');
      const updated = await tx.contactInquiry.update({
        where: { id },
        data: {
          ...(body.status ? { status: body.status } : {}),
          ...(body.adminNote !== undefined ? { adminNote: body.adminNote || null } : {}),
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: req.user.id,
          action: 'INQUIRY_UPDATED',
          targetId: id,
          detail: `Updated inquiry ${updated.reference} status to ${updated.status}`,
        },
      });
      return updated;
    });
  }

  @RequirePermissions('inquiries.manage')
  @Delete('inquiries/:id')
  async deleteInquiry(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      const current = await tx.contactInquiry.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Inquiry not found');
      await tx.contactInquiry.delete({ where: { id } });
      await tx.auditLog.create({
        data: {
          actorId: req.user.id,
          action: 'INQUIRY_DELETED',
          targetId: id,
          detail: `Deleted inquiry ${current.reference} (${current.email})`,
        },
      });
      return { message: 'Inquiry deleted' };
    });
  }

  @RequirePermissions('users.read')
  @Get('users')
  users() { return this.prisma.user.findMany({ select: userSelect, orderBy: { createdAt: 'asc' } }); }

  @RequirePermissions('users.manage')
  @Post('users')
  async createUser(@Body() body: CreateUserDto, @Req() req: AuthRequest) {
    if (req.user.role !== Role.SUPER_ADMIN && body.role === Role.SUPER_ADMIN) {
      throw new ForbiddenException('Only a Super Admin can create Super Admin accounts');
    }
    const passwordHash = await hashPassword(body.password);
    return this.prisma.$transaction(async tx => {
      const user = await tx.user.create({
        data: {
          name: body.name,
          email: body.email,
          role: body.role,
          customRoleId: body.role === Role.SUPER_ADMIN ? null : body.customRoleId || null,
          passwordHash,
        },
        select: userSelect,
      });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'USER_CREATED', targetId: user.id, detail: `Added ${user.name} as ${user.customRole?.name || (user.role === Role.SUPER_ADMIN ? 'Super Admin' : 'Admin')}` } });
      return user;
    });
  }

  @RequirePermissions('users.manage')
  @Put('users/:id')
  async updateUser(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateUserDto, @Req() req: AuthRequest) {
    if (id === req.user.id && (!body.isActive || body.role !== req.user.role)) throw new BadRequestException('You cannot deactivate or change the role of your own account');
    if (req.user.role !== Role.SUPER_ADMIN && body.role === Role.SUPER_ADMIN) {
      throw new ForbiddenException('Only a Super Admin can assign Super Admin access');
    }
    return this.prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(812673)`;
      const current = await tx.user.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Account not found');
      if (req.user.role !== Role.SUPER_ADMIN && current.role === Role.SUPER_ADMIN) {
        throw new ForbiddenException('Only a Super Admin can modify a Super Admin account');
      }
      if (current.role === Role.SUPER_ADMIN && current.isActive && (body.role !== Role.SUPER_ADMIN || !body.isActive)) {
        if (await tx.user.count({ where: { role: Role.SUPER_ADMIN, isActive: true } }) <= 1) throw new BadRequestException('Keep at least one active super admin');
      }
      const user = await tx.user.update({
        where: { id },
        data: {
          ...(body.name ? { name: body.name } : {}),
          ...(body.email ? { email: body.email } : {}),
          role: body.role,
          customRoleId: body.role === Role.SUPER_ADMIN ? null : body.customRoleId ?? null,
          isActive: body.isActive,
        },
        select: userSelect,
      });
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'USER_ACCESS_UPDATED', targetId: id, detail: `Updated access for ${user.name} · ${user.isActive ? 'active' : 'deactivated'}` } });
      return user;
    });
  }

  @RequirePermissions('users.manage')
  @Delete('users/:id')
  async deleteUser(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    if (id === req.user.id) throw new BadRequestException('You cannot delete your own account');
    return this.prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(812673)`;
      const current = await tx.user.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Account not found');
      if (req.user.role !== Role.SUPER_ADMIN && current.role === Role.SUPER_ADMIN) {
        throw new ForbiddenException('Only a Super Admin can delete a Super Admin account');
      }
      if (current.role === Role.SUPER_ADMIN && current.isActive) {
        if (await tx.user.count({ where: { role: Role.SUPER_ADMIN, isActive: true } }) <= 1) throw new BadRequestException('Keep at least one active super admin');
      }
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.auditLog.deleteMany({ where: { actorId: id } });
      await tx.user.delete({ where: { id } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'USER_DELETED', targetId: id, detail: `Deleted ${current.name} (${current.email})` } });
      return { message: 'Account deleted' };
    });
  }

  @RequirePermissions('users.manage')
  @Post('users/:id/reset-password')
  async resetUserPassword(@Param('id', ParseUUIDPipe) id: string, @Body() body: ResetUserPasswordDto, @Req() req: AuthRequest) {
    const passwordHash = await hashPassword(body.newPassword);
    return this.prisma.$transaction(async tx => {
      const current = await tx.user.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Account not found');
      if (req.user.role !== Role.SUPER_ADMIN && current.role === Role.SUPER_ADMIN) {
        throw new ForbiddenException('Only a Super Admin can reset a Super Admin password');
      }
      await tx.user.update({ where: { id }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'USER_PASSWORD_RESET', targetId: id, detail: `Reset password for ${current.name} (${current.email})` } });
      return { message: `Password reset for ${current.name}. Their active sessions have been signed out.` };
    });
  }

  @RequirePermissions('users.read')
  @Get('roles')
  async roles() {
    await ensureDefaultRoles(this.prisma);
    const roles = await this.prisma.customRole.findMany({
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
      include: { _count: { select: { users: true } } },
    });
    return { accessPoints: ACCESS_POINTS, roles };
  }

  @RequirePermissions('roles.manage')
  @Post('roles')
  async createRole(@Body() body: CustomRoleDto, @Req() req: AuthRequest) {
    await ensureDefaultRoles(this.prisma);
    const validSet = new Set(ALL_PERMISSIONS);
    const permissions = body.permissions.filter((p) => validSet.has(p));
    return this.prisma.$transaction(async tx => {
      const exists = await tx.customRole.findUnique({ where: { key: body.key } });
      if (exists) throw new BadRequestException(`Role key "${body.key}" already exists.`);
      const created = await tx.customRole.create({
        data: {
          key: body.key,
          name: body.name,
          description: body.description || null,
          permissions,
          isSystem: false,
        },
        include: { _count: { select: { users: true } } },
      });
      await tx.auditLog.create({
        data: { actorId: req.user.id, action: 'ROLE_CREATED', targetId: created.id, detail: `Created role ${created.name} (${created.key})` },
      });
      return created;
    });
  }

  @RequirePermissions('roles.manage')
  @Put('roles/:id')
  async updateRole(@Param('id', ParseUUIDPipe) id: string, @Body() body: CustomRoleDto, @Req() req: AuthRequest) {
    const validSet = new Set(ALL_PERMISSIONS);
    const permissions = body.permissions.filter((p) => validSet.has(p));
    return this.prisma.$transaction(async tx => {
      const current = await tx.customRole.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Role not found');
      if (current.key === 'SUPER_ADMIN') {
        throw new ForbiddenException('Super Admin always retains all access points');
      }
      if (!current.isSystem && current.key !== body.key) {
        const conflict = await tx.customRole.findUnique({ where: { key: body.key } });
        if (conflict) throw new BadRequestException(`Role key "${body.key}" already exists.`);
      }
      const updated = await tx.customRole.update({
        where: { id },
        data: {
          ...(current.isSystem ? {} : { key: body.key }),
          name: body.name,
          description: body.description || null,
          permissions,
        },
        include: { _count: { select: { users: true } } },
      });
      await tx.auditLog.create({
        data: { actorId: req.user.id, action: 'ROLE_UPDATED', targetId: id, detail: `Updated role ${updated.name} (${updated.permissions.length} access points)` },
      });
      return updated;
    });
  }

  @RequirePermissions('roles.manage')
  @Delete('roles/:id')
  async deleteRole(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      const current = await tx.customRole.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
      if (!current) throw new NotFoundException('Role not found');
      if (current.isSystem) throw new BadRequestException('System roles cannot be deleted');
      if (current._count.users > 0) {
        throw new BadRequestException(`Cannot delete "${current.name}" because ${current._count.users} user(s) are assigned to it.`);
      }
      await tx.customRole.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: req.user.id, action: 'ROLE_DELETED', targetId: id, detail: `Deleted role ${current.name} (${current.key})` },
      });
      return { message: 'Role deleted' };
    });
  }
}
