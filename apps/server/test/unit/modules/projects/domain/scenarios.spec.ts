import {
  compassInput,
  compassPackages,
  LAKH_PAISE,
} from '@test/modules/projects/compass-fixture.js';
import { compareOptions } from '@/modules/projects/domain/scenarios.js';

describe('compareOptions', () => {
  const comparison = compareOptions(compassInput());
  const option = (key: string) =>
    comparison.scenarios.find((scenario) => scenario.key === key)!;

  it('keeps the original sale as the reference', () => {
    expect(comparison.original).toMatchObject({
      hours: 1_200,
      costPaise: 21 * LAKH_PAISE,
      contractPaise: 30 * LAKH_PAISE,
      profitPaise: 9 * LAKH_PAISE,
      marginBp: 3_000,
      finishDate: '2027-03-12',
    });
  });

  it('absorbing costs margin and ten working days', () => {
    expect(option('absorb').outcome).toMatchObject({
      hours: 1_440,
      costPaise: 25.2 * LAKH_PAISE,
      contractPaise: 30 * LAKH_PAISE,
      profitPaise: 4.8 * LAKH_PAISE,
      marginBp: 1_600,
      finishDate: '2027-03-26',
    });
    expect(option('absorb').extraWorkingDays).toBe(10);
  });

  it('client funding restores margin but still moves the date', () => {
    expect(option('fund').outcome).toMatchObject({
      hours: 1_440,
      costPaise: 25.2 * LAKH_PAISE,
      contractPaise: 36 * LAKH_PAISE,
      profitPaise: 10.8 * LAKH_PAISE,
      marginBp: 3_000,
      finishDate: '2027-03-26',
    });
    expect(option('fund').summary).toContain('₹6L');
  });

  it('swapping optional analytics keeps the original baseline', () => {
    expect(option('swap')).toMatchObject({
      feasible: true,
      deferredPackages: ['WP-09'],
      outcome: {
        hours: 1_200,
        costPaise: 21 * LAKH_PAISE,
        contractPaise: 30 * LAKH_PAISE,
        marginBp: 3_000,
        finishDate: '2027-03-12',
      },
    });
  });

  it('recommends the swap and states its conditions', () => {
    expect(comparison.recommended).toBe('swap');
    expect(comparison.headline).toBe(
      'You can keep 12 Mar and 30% margin if Compass agrees to move optional analytics to Phase 2.',
    );
    expect(option('swap').conditions).toContain(
      'Catalogue readiness clears its 190 open exceptions',
    );
    expect(comparison.consequence).toBe(
      'Keeping all scope needs 10 more working days. Catalogue readiness still has 190 exceptions to clear.',
    );
  });

  it('will not swap work that has started', () => {
    const started = compassPackages.map((item) =>
      item.code === 'WP-09'
        ? { ...item, status: 'in_progress' as const, hoursSpent: 10 }
        : item);
    const result = compareOptions(compassInput({ packages: started }));
    const swap = result.scenarios.find((scenario) => scenario.key === 'swap')!;

    expect(swap.feasible).toBe(false);
    expect(result.recommended).toBe('fund');
  });

  it('will not swap work another package depends on', () => {
    const needed = [
      ...compassPackages,
      {
        ...compassPackages[0]!,
        code: 'WP-10',
        status: 'not_started' as const,
        dependsOn: ['WP-09'],
      },
    ];
    const swap = compareOptions(
      compassInput({ packages: needed }),
    ).scenarios.find((scenario) => scenario.key === 'swap')!;

    expect(swap.feasible).toBe(false);
    expect(swap.blockers[0]).toMatch(/No optional work package/);
  });

  it('explains when the free optional work is too small', () => {
    const swap = compareOptions(
      compassInput({ extraHours: 300 }),
    ).scenarios.find((scenario) => scenario.key === 'swap')!;

    expect(swap.feasible).toBe(false);
    expect(swap.blockers[0]).toBe(
      'Unstarted optional work frees 240 h, but the change needs 300 h.',
    );
  });
});
