import { Body, Controller, Get, Post } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { Public } from './auth/auth.guard';
import { CreateInquiryDto } from './admin/admin.dto';
import { mergeSiteContent } from './site-content.defaults';

@Controller()
export class SiteContentController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get('site-content')
  async getSiteContent() {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: 'front_ui' } }).catch(() => null);
    return mergeSiteContent(row?.value);
  }

  @Public()
  @Post('inquiries')
  async submitInquiry(@Body() body: CreateInquiryDto) {
    const reference = `OT-${Date.now().toString(36).toUpperCase()}`;
    const created = await this.prisma.contactInquiry.create({
      data: {
        reference,
        name: body.name,
        company: body.company || null,
        email: body.email,
        phone: body.phone || null,
        topic: body.topic || 'Custom Sample Kit Request',
        categories: Array.isArray(body.categories) ? body.categories : [],
        message: body.message,
      },
    });
    return { ok: true, id: created.id, reference: created.reference };
  }
}
