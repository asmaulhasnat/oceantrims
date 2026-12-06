import { Controller, Get, Logger, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { Public } from './auth/auth.guard';

@Controller('products')
export class ProductsController {
  private readonly logger = new Logger(ProductsController.name);
  constructor(private readonly prisma: PrismaService) {}

  @Public() @Get()
  async findAll() {
    try {
      return await this.prisma.product.findMany({
        where: { published: true },
        orderBy: [{ kind: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
        take: 100,
        select: { id: true, slug: true, name: true, description: true, category: true, material: true, size: true, weight: true, imageUrl: true, imageUrls: true, kind: true, productType: true, code: true, isSample: true },
      });
    } catch (error) {
      this.logger.error('Product query failed', error instanceof Error ? error.stack : undefined);
      throw new ServiceUnavailableException('Product catalogue is temporarily unavailable');
    }
  }
}
