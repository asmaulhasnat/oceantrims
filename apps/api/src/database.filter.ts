import { ArgumentsHost, Catch, ExceptionFilter, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError, Prisma.PrismaClientInitializationError)
export class DatabaseFilter implements ExceptionFilter {
  private readonly logger = new Logger(DatabaseFilter.name);
  catch(error: Prisma.PrismaClientKnownRequestError | Prisma.PrismaClientInitializationError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined;
    const statusCode = code === 'P2002' ? 409 : code === 'P2025' ? 404 : 503;
    const message = statusCode === 409 ? 'That email or product slug is already in use' : statusCode === 404 ? 'The requested record was not found' : 'The service is temporarily unavailable. Please try again.';
    this.logger.error(`Database request failed: ${code || 'initialization'}`);
    response.status(statusCode).json({ statusCode, message });
  }
}
