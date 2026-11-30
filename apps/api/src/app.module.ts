import { Controller, Get, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ProductsController } from './products.controller';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { OriginGuard, Public, SessionGuard } from './auth/auth.guard';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { AdminController } from './admin/admin.controller';
import { SiteContentController } from './site-content.controller';

@Controller('health')
class HealthController {
  constructor(private readonly prisma: PrismaService) {}
  @Public() @Get()
  async getHealth() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok', service: 'ocean-trims-api' };
  }
}

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 180 }])],
  controllers: [HealthController, ProductsController, SiteContentController, AuthController, AdminController],
  providers: [PrismaService, AuthService,
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
})
export class AppModule { }
