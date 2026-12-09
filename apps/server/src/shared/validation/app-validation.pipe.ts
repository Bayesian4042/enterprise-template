import { Injectable, type ArgumentMetadata } from '@nestjs/common';
import { createZodValidationPipe } from 'nestjs-zod';

const ZodValidationPipe = createZodValidationPipe({
  strictSchemaDeclaration: true,
});

@Injectable()
export class AppValidationPipe extends ZodValidationPipe {
  override transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type === 'custom') {
      return value;
    }

    return super.transform(value, metadata);
  }
}
