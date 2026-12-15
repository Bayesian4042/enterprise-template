import { stageOf } from '@/modules/projects/domain/stages.js';

describe('stageOf', () => {
  it('matches stored names and keys to the ordered stage list', () => {
    expect(stageOf('Execution')).toMatchObject({
      key: 'execution',
      index: 6,
      total: 8,
    });
    expect(stageOf('Discovery & Planning')).toMatchObject({
      key: 'discovery',
      index: 5,
    });
    expect(stageOf('pre_sales')).toMatchObject({
      label: 'Pre-sales',
      index: 2,
    });
  });

  it('keeps an unknown stage visible instead of guessing', () => {
    expect(stageOf('Hypercare')).toMatchObject({
      label: 'Hypercare',
      index: 0,
    });
  });
});
