import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { PrismaExceptionFilter } from '@/shared/database/exception/prisma-exception.filter.js';
import { GlobalExceptionFilter } from '@/shared/exception/global-exception.filter.js';

@Module({
  providers: [
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
  ],
})
export class ExceptionModule {}
