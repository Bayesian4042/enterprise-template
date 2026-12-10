import { configEnvFile } from '@/config/app.config.js';

describe('configEnvFile', () => {
  it('uses the mode file for development and test', () => {
    expect(configEnvFile('development')).toBe('.env.development');
    expect(configEnvFile('test')).toBe('.env.test');
  });

  it('uses .env otherwise', () => {
    expect(configEnvFile('production')).toBe('.env');
    expect(configEnvFile(undefined)).toBe('.env');
  });
});
