// Synthetic development fixtures. Never run against test or production data.
import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { createPrismaClient } from '@repo/database';
import { DEFAULT_ROLES } from '../src/modules/projects/domain/person.ts';

process.loadEnvFile(new URL('../.env.development', import.meta.url));

if (process.env['NODE_ENV'] !== 'development') {
  throw new Error('The sample seed runs only when NODE_ENV is development');
}

const PASSWORD = process.env['DEV_SEED_PASSWORD'] ?? 'compass-demo-2027';
const RATE_PAISE = 175_000n;
const LAKH = 10_000_000n;
const SAMPLE = '(sample)';

const prisma = createPrismaClient(process.env['DATABASE_URL']!);

type PersonSeed = {
  key: string;
  name: string;
  role: string;
  side?: string;
  login?: boolean;
};

const heizenPeople: PersonSeed[] = [
  { key: 'karl', name: 'Karl Marx', role: 'pm', login: true },
  { key: 'anna', name: 'Anna Weber', role: 'fde', login: true },
  { key: 'felix', name: 'Felix Braun', role: 'sde' },
  { key: 'lena', name: 'Lena Hoffmann', role: 'sde' },
  { key: 'jonas', name: 'Jonas Keller', role: 'sales', login: true },
  { key: 'eva', name: 'Eva Schneider', role: 'heizen_lead' },
  { key: 'clara', name: 'Clara Vogel', role: 'solution', login: true },
  {
    key: 'max',
    name: 'Max Fischer',
    role: 'client_sponsor',
    side: 'client',
    login: true,
  },
  { key: 'sofia', name: 'Sofia Lang', role: 'pm' },
  {
    key: 'lea',
    name: 'Lea Brandt',
    role: 'client_reviewer',
    side: 'client',
  },
];

await seed();
await prisma.$disconnect();

async function seed() {
  if (process.argv.includes('--reset')) {
    const { count } = await prisma.workspace.deleteMany({
      where: { name: { endsWith: SAMPLE } },
    });

    console.log(`Removed ${count} sample workspaces.`);
  }

  const existing = await prisma.workspace.findFirst({
    where: { name: `Heizen ${SAMPLE}` },
  });

  if (existing) {
    console.log('Sample data is already loaded. Nothing changed.');

    return;
  }

  const heizen = await prisma.workspace.create({
    data: { name: `Heizen ${SAMPLE}` },
  });
  const people = await createPeople(heizen.id, heizenPeople);
  const id = (key: string) => people[key]!;

  const compass = await createCompassProject(heizen.id, id);

  await createAllergenProject(heizen.id, compass, id);
  await createMenuProject(heizen.id, compass, id);
  await createSupplierProject(heizen.id, id);
  await createIsolatedWorkspace();

  console.log(
    '\nSample data loaded. Sign in with any of these (development only):',
  );

  for (const person of heizenPeople.filter((item) => item.login)) {
    console.log(
      `  ${emailFor(person.key).padEnd(28)} ${person.name} · ${person.role}`,
    );
  }

  console.log(`  Password: ${PASSWORD}\n`);
}

async function createPeople(workspaceId: string, seeds: PersonSeed[]) {
  const ids: Record<string, string> = {};

  await createRoles(workspaceId);

  for (const seed of seeds) {
    const userId = seed.login ? await ensureUser(seed) : null;
    const person = await prisma.person.create({
      data: {
        workspaceId,
        userId,
        name: seed.name,
        role: seed.role,
        side: seed.side ?? 'internal',
      },
    });

    ids[seed.key] = person.id;
  }

  return ids;
}

async function createRoles(workspaceId: string) {
  await prisma.deliveryRole.createMany({
    data: DEFAULT_ROLES.map((role) => ({
      workspaceId,
      key: role.key,
      label: role.label,
      side: role.side,
      capabilities: [...role.capabilities],
      position: role.position,
    })),
  });
}

async function ensureUser(seed: PersonSeed): Promise<string> {
  const email = emailFor(seed.key);
  const found = await prisma.user.findUnique({ where: { email } });

  if (found) {
    return found.id;
  }

  const userId = randomUUID();

  await prisma.user.create({
    data: { id: userId, name: seed.name, email, emailVerified: true },
  });
  await prisma.account.create({
    data: {
      id: randomUUID(),
      accountId: userId,
      providerId: 'credential',
      userId,
      password: await hashPassword(PASSWORD),
    },
  });

  return userId;
}

async function createCompassProject(
  workspaceId: string,
  id: (key: string) => string,
) {
  const client = await prisma.client.create({
    data: {
      workspaceId,
      name: 'Compass',
      ownerId: id('jonas'),
      createdAt: new Date('2025-03-03T09:00:00Z'),
    },
  });

  // Compass people see Compass projects and nothing else.
  await prisma.person.updateMany({
    where: { id: { in: [id('max'), id('lea')] } },
    data: { clientId: client.id },
  });
  const project = await prisma.project.create({
    data: {
      workspaceId,
      clientId: client.id,
      code: 'AMM',
      name: 'Article Master Management',
      stage: 'Execution',
      leadId: id('karl'),
      startDate: date('2027-01-04'),
      hoursPerWeek: 120,
      costRatePaise: RATE_PAISE,
      targetMarginBp: 3_000,
    },
  });

  await prisma.baseline.create({
    data: {
      projectId: project.id,
      version: 1,
      hours: 1_200,
      costPaise: 1_200n * RATE_PAISE,
      contractPaise: 30n * LAKH,
      finishDate: date('2027-03-12'),
      reason: 'Signed SOW and approved plan',
      createdByPersonId: id('karl'),
    },
  });

  const packages = [
    [
      'WP-01',
      'Catalogue profile',
      'Versioned data dictionary and quality baseline',
      120,
      120,
      'done',
      'anna',
      [],
    ],
    [
      'WP-02',
      'Validation rules',
      'Duplicate codes, missing fields and invalid units flagged with reasons',
      180,
      180,
      'done',
      'felix',
      ['WP-01'],
    ],
    [
      'WP-03',
      'Hierarchy mapping',
      'One approved hierarchy path per article',
      240,
      150,
      'in_progress',
      'anna',
      ['WP-02'],
    ],
    [
      'WP-04',
      'Review workflow',
      'Reviewer, timestamp, decision and correction retained',
      160,
      0,
      'not_started',
      'lena',
      ['WP-03'],
    ],
    [
      'WP-05',
      'Publication',
      'Failed validation blocks publication; retries never duplicate',
      140,
      0,
      'not_started',
      'felix',
      ['WP-04'],
    ],
    [
      'WP-06',
      'Pilot and handover',
      'UAT evidence, rollback test, training and support owner',
      120,
      0,
      'not_started',
      'karl',
      ['WP-05'],
    ],
    [
      'WP-09',
      'Optional analytics',
      'Separately accepted scope with no release dependency',
      240,
      0,
      'not_started',
      'anna',
      [],
    ],
  ] as const;

  await prisma.workPackage.createMany({
    data: packages.map(([
      code,
      title,
      deliverable,
      hours,
      hoursSpent,
      status,
      owner,
      dependsOn,
    ]) => ({
      projectId: project.id,
      code,
      title,
      deliverable,
      hours,
      hoursSpent,
      status,
      ownerId: id(owner),
      optional: code === 'WP-09',
      dependsOn: [...dependsOn],
    })),
  });

  await prisma.milestone.createMany({
    data: [
      {
        projectId: project.id,
        title: 'Hierarchy mapping signed off',
        dueDate: date('2027-02-19'),
        ownerId: id('anna'),
        evidence: 'Batch reconciliation with an owner for every exception',
      },
      {
        projectId: project.id,
        title: 'UAT sign-off',
        dueDate: date('2027-03-05'),
        ownerId: id('max'),
        evidence: 'Signed UAT record and passing acceptance tests',
      },
      {
        projectId: project.id,
        title: 'Full release',
        dueDate: date('2027-03-12'),
        ownerId: id('karl'),
        evidence: 'Every article valid, acceptance signed, no critical blocker',
      },
    ],
  });

  await prisma.qualityGate.create({
    data: {
      projectId: project.id,
      name: 'Catalogue readiness',
      unit: 'article exceptions',
      total: 6_000,
      passed: 5_810,
      sourceVersion: 'Batch 07',
      syncedAt: new Date('2027-02-12T09:30:00Z'),
      ownerId: id('felix'),
      exceptions: {
        create: [
          {
            label: 'Missing category reference',
            count: 142,
            ownerId: id('felix'),
          },
          {
            label: 'Ambiguous hierarchy match',
            count: 48,
            ownerId: id('lena'),
          },
        ],
      },
    },
  });

  await prisma.changeRequest.create({
    data: {
      projectId: project.id,
      code: 'CR-014',
      title: 'Second approver for ambiguous matches',
      request:
        'Compass wants a second person to approve every ambiguous hierarchy match before it is published.',
      rationale:
        'Fewer wrong categories reach downstream ordering and reporting.',
      source: 'Client request, steering call on 10 Feb 2027',
      requesterId: id('max'),
      estimatorId: id('anna'),
      extraHours: 240,
      scopeClause:
        'SOW §4.2: “Uncertain records are routed to a reviewer for a manual decision.” A second approval step is not included.',
      classification: 'Must-have, outside the signed scope',
    },
  });

  return client.id;
}

async function createAllergenProject(
  workspaceId: string,
  clientId: string,
  id: (key: string) => string,
) {
  const project = await prisma.project.create({
    data: {
      workspaceId,
      clientId,
      code: 'ALG',
      name: 'Allergen Labelling',
      stage: 'Release',
      leadId: id('sofia'),
      startDate: date('2026-10-05'),
      hoursPerWeek: 60,
      costRatePaise: RATE_PAISE,
      targetMarginBp: 3_000,
    },
  });

  await prisma.baseline.createMany({
    data: [
      {
        projectId: project.id,
        version: 1,
        hours: 640,
        costPaise: 640n * RATE_PAISE,
        contractPaise: 16n * LAKH,
        finishDate: date('2027-01-15'),
        reason: 'Signed SOW',
        createdByPersonId: id('sofia'),
      },
      {
        projectId: project.id,
        version: 2,
        hours: 700,
        costPaise: 700n * RATE_PAISE,
        contractPaise: 18n * LAKH,
        finishDate: date('2027-01-22'),
        reason: 'CR-003 approved: Fund the work',
        createdByPersonId: id('jonas'),
      },
    ],
  });

  await prisma.workPackage.createMany({
    data: [
      {
        projectId: project.id,
        code: 'WP-01',
        title: 'Label rules',
        deliverable: '14 allergens mapped to every recipe',
        hours: 300,
        hoursSpent: 300,
        status: 'done',
        ownerId: id('anna'),
      },
      {
        projectId: project.id,
        code: 'WP-02',
        title: 'Print integration',
        deliverable: 'Labels print from the kitchen terminal',
        hours: 400,
        hoursSpent: 360,
        status: 'in_progress',
        ownerId: id('felix'),
        dependsOn: ['WP-01'],
      },
    ],
  });

  await prisma.milestone.createMany({
    data: [
      {
        projectId: project.id,
        title: 'Release tests passing',
        dueDate: date('2027-01-08'),
        ownerId: id('anna'),
        evidence: 'All 40 label scenarios pass on the release build',
        done: true,
      },
      {
        projectId: project.id,
        title: 'UAT sign-off',
        dueDate: date('2027-01-15'),
        ownerId: id('lea'),
        evidence: 'Signed UAT record from two pilot kitchens',
      },
      {
        projectId: project.id,
        title: 'Go-live',
        dueDate: date('2027-01-22'),
        ownerId: id('sofia'),
        evidence: 'Labels live in all pilot kitchens with a rollback plan',
      },
    ],
  });

  await prisma.qualityGate.create({
    data: {
      projectId: project.id,
      name: 'Label scenarios',
      unit: 'failing scenarios',
      total: 40,
      passed: 40,
      sourceVersion: 'Release 1.2',
      syncedAt: new Date('2027-01-08T16:00:00Z'),
      ownerId: id('anna'),
    },
  });

  const change = await prisma.changeRequest.create({
    data: {
      projectId: project.id,
      code: 'CR-003',
      title: 'Bilingual labels',
      request: 'Compass wants every label printed in English and German.',
      rationale: 'Two pilot kitchens serve German-speaking staff.',
      source: 'Client request, pilot review on 28 Nov 2026',
      requesterId: id('max'),
      estimatorId: id('anna'),
      extraHours: 60,
      scopeClause: 'SOW §3.1: labels in English.',
      classification: 'Must-have, outside the signed scope',
      state: 'approved',
      proposedOption: 'fund',
      proposalVersion: 1,
      baselineVersion: 1,
    },
  });

  await prisma.changeEvent.createMany({
    data: [
      {
        changeId: change.id,
        personId: id('sofia'),
        action: 'submitted',
        detail: 'Asked Sales lead and Client sponsor to decide.',
        proposalVersion: 1,
        createdAt: new Date('2026-12-01T10:00:00Z'),
      },
      {
        changeId: change.id,
        personId: id('max'),
        action: 'approved',
        detail: 'Approved “Fund the work”.',
        proposalVersion: 1,
        createdAt: new Date('2026-12-04T15:00:00Z'),
      },
    ],
  });

  await prisma.approval.createMany({
    data: [
      {
        changeId: change.id,
        proposalVersion: 1,
        step: 'internal',
        roleLabel: 'Sales lead',
        personId: id('jonas'),
        decision: 'approve',
        createdAt: new Date('2026-12-02T09:00:00Z'),
      },
      {
        changeId: change.id,
        proposalVersion: 1,
        step: 'client',
        roleLabel: 'Client sponsor',
        personId: id('max'),
        decision: 'approve',
        createdAt: new Date('2026-12-04T15:00:00Z'),
      },
    ],
  });
}

async function createMenuProject(
  workspaceId: string,
  clientId: string,
  id: (key: string) => string,
) {
  const project = await prisma.project.create({
    data: {
      workspaceId,
      clientId,
      code: 'MNA',
      name: 'Menu Analytics',
      stage: 'Mobilisation',
      leadId: id('karl'),
      startDate: date('2027-01-11'),
      hoursPerWeek: 60,
      costRatePaise: RATE_PAISE,
      targetMarginBp: 3_000,
    },
  });

  await prisma.baseline.create({
    data: {
      projectId: project.id,
      version: 1,
      hours: 600,
      costPaise: 600n * RATE_PAISE,
      contractPaise: 12n * LAKH,
      finishDate: date('2027-03-19'),
      reason: 'Signed SOW, discounted to win the analytics work',
      createdByPersonId: id('karl'),
    },
  });

  await prisma.workPackage.create({
    data: {
      projectId: project.id,
      code: 'WP-01',
      title: 'Discovery',
      deliverable: 'KPI baseline and data sources agreed',
      hours: 120,
      status: 'not_started',
      ownerId: id('anna'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      {
        projectId: project.id,
        title: 'Kick-off workshop',
        dueDate: date('2027-01-11'),
        ownerId: id('karl'),
        evidence: 'Named team, escalation path and agreed agenda',
      },
      {
        projectId: project.id,
        title: 'Plan approval',
        dueDate: date('2027-01-29'),
        ownerId: id('max'),
        evidence: 'Compass approves KPIs, plan and budget',
      },
    ],
  });
}

async function createSupplierProject(
  workspaceId: string,
  id: (key: string) => string,
) {
  const client = await prisma.client.create({
    data: {
      workspaceId,
      name: 'Nordwind Foods',
      ownerId: id('jonas'),
      createdAt: new Date('2026-09-14T09:00:00Z'),
    },
  });
  const project = await prisma.project.create({
    data: {
      workspaceId,
      clientId: client.id,
      code: 'SOP',
      name: 'Supplier Onboarding Portal',
      stage: 'Discovery & Planning',
      leadId: id('sofia'),
      startDate: date('2027-02-01'),
      hoursPerWeek: 80,
      costRatePaise: RATE_PAISE,
      targetMarginBp: 3_000,
    },
  });

  await prisma.baseline.create({
    data: {
      projectId: project.id,
      version: 1,
      hours: 640,
      costPaise: 640n * RATE_PAISE,
      contractPaise: 16n * LAKH,
      finishDate: date('2027-04-09'),
      reason: 'Accepted proposal',
    },
  });

  await prisma.workPackage.createMany({
    data: [
      {
        projectId: project.id,
        code: 'WP-01',
        title: 'Discovery',
        deliverable: 'Requirements, KPI baseline and WBS',
        hours: 120,
        hoursSpent: 60,
        status: 'in_progress',
        ownerId: id('sofia'),
      },
      {
        projectId: project.id,
        code: 'WP-02',
        title: 'Supplier intake',
        deliverable: 'Self-service supplier registration',
        hours: 320,
        status: 'not_started',
        ownerId: id('anna'),
        dependsOn: ['WP-01'],
      },
      {
        projectId: project.id,
        code: 'WP-03',
        title: 'Pilot',
        deliverable: 'Ten suppliers onboarded end to end',
        hours: 200,
        status: 'not_started',
        ownerId: id('sofia'),
        dependsOn: ['WP-02'],
      },
    ],
  });

  await prisma.milestone.create({
    data: {
      projectId: project.id,
      title: 'Requirements approved by Nordwind',
      dueDate: date('2027-02-26'),
      ownerId: id('sofia'),
      evidence: 'Signed requirements and an agreed KPI baseline',
    },
  });
}

async function createIsolatedWorkspace() {
  const other = await prisma.workspace.create({
    data: { name: `Another organisation ${SAMPLE}` },
  });
  await createRoles(other.id);

  const [person] = await Promise.all([
    prisma.person.create({
      data: { workspaceId: other.id, name: 'Olga Berg', role: 'pm' },
    }),
  ]);
  const client = await prisma.client.create({
    data: { workspaceId: other.id, name: 'Acme Retail' },
  });
  const project = await prisma.project.create({
    data: {
      workspaceId: other.id,
      clientId: client.id,
      code: 'WHS',
      name: 'Warehouse Slotting',
      stage: 'Execution',
      leadId: person.id,
      startDate: date('2027-01-11'),
      hoursPerWeek: 80,
      costRatePaise: RATE_PAISE,
      targetMarginBp: 2_500,
    },
  });

  await prisma.baseline.create({
    data: {
      projectId: project.id,
      version: 1,
      hours: 400,
      costPaise: 400n * RATE_PAISE,
      contractPaise: 10n * LAKH,
      finishDate: date('2027-03-05'),
      reason: 'Signed SOW',
    },
  });
}

function emailFor(key: string): string {
  return `${key}@heizen.example`;
}

function date(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}
