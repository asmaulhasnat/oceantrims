import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseUUIDPipe, Post, Put, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { AuthRequest, Roles, userSelect } from '../auth/auth.guard';
import { hashPassword } from '../auth/password';
import { CreateUserDto, ProductDto, ResetUserPasswordDto, SiteContentUpdateDto, UpdateInquiryDto, UpdateUserDto } from './admin.dto';
import { reserveProductCode } from './product-codes';
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from '../site-content.defaults';

@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('overview')
  async overview(@Req() req: AuthRequest) {
    const superAdmin = req.user.role === Role.SUPER_ADMIN;
    const [total, published, categories, team, activity] = await this.prisma.$transaction([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { published: true } }),
      this.prisma.product.findMany({ where: { category: { not: null } }, distinct: ['category'], select: { category: true } }),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.auditLog.findMany({ where: superAdmin ? {} : { action: { startsWith: 'PRODUCT_' } }, orderBy: { createdAt: 'desc' }, take: 8, include: { actor: { select: { name: true } } } }),
    ]);
    return { total, published, drafts: total - published, categories: categories.filter(c => c.category).length, team: superAdmin ? team : undefined, activity };
  }

  @Get('products')
  products() { return this.prisma.product.findMany({ orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }], take: 1000 }); }

  @Post('products')
  createProduct(@Body() body: ProductDto, @Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      const code = await reserveProductCode(tx, body.kind, body.productType);
      const product = await tx.product.create({ data: { ...body, code, category: body.category || null, material: body.material || null } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'PRODUCT_CREATED', targetId: product.id, detail: `Created ${product.name}` } });
      return product;
    });
  }

  @Put('products/:id')
  updateProduct(@Param('id', ParseUUIDPipe) id: string, @Body() body: ProductDto, @Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      const current = await tx.product.findUniqueOrThrow({ where: { id } });
      if (current.kind !== body.kind || current.productType !== body.productType) throw new BadRequestException('Product kind and type are fixed after creation to preserve printed sticker codes. Create a new product for a different type.');
      const product = await tx.product.update({ where: { id }, data: { ...body, category: body.category || null, material: body.material || null, imageUrl: body.imageUrl || null } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'PRODUCT_UPDATED', targetId: id, detail: `Updated ${product.name}${product.published ? ' · published' : ' · draft'}` } });
      return product;
    });
  }

  @Delete('products/:id')
  deleteProduct(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.prisma.$transaction(async tx => {
      const product = await tx.product.delete({ where: { id } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'PRODUCT_DELETED', targetId: id, detail: `Deleted ${product.name}` } });
      return { message: 'Product deleted' };
    });
  }

  @Get('site-content')
  async getSiteContent() {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: 'front_ui' } });
    return mergeSiteContent(row?.value);
  }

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

  @Get('inquiries')
  inquiries() {
    return this.prisma.contactInquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 300,
    });
  }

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

  @Roles(Role.SUPER_ADMIN) @Get('users')
  users() { return this.prisma.user.findMany({ select: userSelect, orderBy: { createdAt: 'asc' } }); }

  @Roles(Role.SUPER_ADMIN) @Post('users')
  async createUser(@Body() body: CreateUserDto, @Req() req: AuthRequest) {
    const passwordHash = await hashPassword(body.password);
    return this.prisma.$transaction(async tx => {
      const user = await tx.user.create({ data: { name: body.name, email: body.email, role: body.role, passwordHash }, select: userSelect });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'USER_CREATED', targetId: user.id, detail: `Added ${user.name} as ${user.role === Role.SUPER_ADMIN ? 'super admin' : 'admin'}` } });
      return user;
    });
  }

  @Roles(Role.SUPER_ADMIN) @Put('users/:id')
  async updateUser(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateUserDto, @Req() req: AuthRequest) {
    if (id === req.user.id && (!body.isActive || body.role !== Role.SUPER_ADMIN)) throw new BadRequestException('You cannot deactivate or demote your own account');
    return this.prisma.$transaction(async tx => {
      // Serialize access changes so concurrent requests cannot remove the last active super admin.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(812673)`;
      const current = await tx.user.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Account not found');
      if (current.role === Role.SUPER_ADMIN && current.isActive && (body.role !== Role.SUPER_ADMIN || !body.isActive)) {
        if (await tx.user.count({ where: { role: Role.SUPER_ADMIN, isActive: true } }) <= 1) throw new BadRequestException('Keep at least one active super admin');
      }
      const user = await tx.user.update({ where: { id }, data: body, select: userSelect });
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'USER_ACCESS_UPDATED', targetId: id, detail: `Updated access for ${user.name} · ${user.isActive ? 'active' : 'deactivated'}` } });
      return user;
    });
  }

  @Roles(Role.SUPER_ADMIN) @Delete('users/:id')
  async deleteUser(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    if (id === req.user.id) throw new BadRequestException('You cannot delete your own account');
    return this.prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(812673)`;
      const current = await tx.user.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Account not found');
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

  @Roles(Role.SUPER_ADMIN) @Post('users/:id/reset-password')
  async resetUserPassword(@Param('id', ParseUUIDPipe) id: string, @Body() body: ResetUserPasswordDto, @Req() req: AuthRequest) {
    const passwordHash = await hashPassword(body.newPassword);
    return this.prisma.$transaction(async tx => {
      const current = await tx.user.findUnique({ where: { id } });
      if (!current) throw new NotFoundException('Account not found');
      await tx.user.update({ where: { id }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.auditLog.create({ data: { actorId: req.user.id, action: 'USER_PASSWORD_RESET', targetId: id, detail: `Reset password for ${current.name} (${current.email})` } });
      return { message: `Password reset for ${current.name}. Their active sessions have been signed out.` };
    });
  }
}
