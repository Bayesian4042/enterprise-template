import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AppValidationPipe } from '@/shared/validation/app-validation.pipe.js';

class NameDto extends createZodDto(
  z.object({
    name: z.string(),
  }),
) {}

describe('AppValidationPipe', () => {
  const pipe = new AppValidationPipe();

  it('leaves a custom parameter unchanged', () => {
    const user = { id: 'u1' };

    expect(pipe.transform(user, { type: 'custom', metatype: Object })).toBe(
      user,
    );
  });

  it('parses a Zod body', () => {
    expect(
      pipe.transform({ name: 'Ada' }, { type: 'body', metatype: NameDto }),
    ).toEqual({ name: 'Ada' });
  });

  it('rejects a body that is not a Zod DTO', () => {
    expect(() =>
      pipe.transform({}, { type: 'body', metatype: Object })).toThrow(
      /Internal Server Error/,
    );
  });
});
