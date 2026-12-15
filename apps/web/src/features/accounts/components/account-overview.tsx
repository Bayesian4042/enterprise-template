'use client';

import { Flag, Scale } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Account, WaitingItem } from '@/features/accounts/model/account';
import { ProjectTable } from '@/features/projects';
import { Avatar } from '@/shared/components/avatar';
import { AccountMark } from '@/shared/components/project-mark';
import {
  monthYear,
  percent,
  rupees,
  shortDate,
  signedRupees,
} from '@/shared/format';

const DAY_MS = 86_400_000;

export function AccountOverview({ account }: { account: Account }) {
  const {
    id,
    name,
    owner,
    since,
    activeProjects,
    needAttention,
    clientView,
    waiting,
    responseDays,
    projects,
    upcoming,
    commercial,
    delivery,
    clients,
  } = account;
  const meta = [
    owner ? `Owner ${owner.name}` : null,
    `Client since ${monthYear(since)}`,
    `${activeProjects} active`,
    needAttention > 0
      ? `${needAttention} ${needAttention === 1 ? 'needs' : 'need'} attention`
      : null,
  ].filter(Boolean);

  return (
    <div className="pb-10">
      <header className="border-border flex items-center gap-4 border-b px-4 py-6 md:px-6">
        <AccountMark
          id={id}
          name={name}
          size="lg"
        />
        <div className="grid min-w-0 gap-1">
          <h2 className="truncate text-xl font-semibold">{name}</h2>
          <p className="text-muted truncate text-sm">{meta.join(' · ')}</p>
        </div>
      </header>

      <Section
        count={waiting.length}
        note={
          responseDays === null
            ? undefined
            : `Decides in ${responseDays} ${responseDays === 1 ? 'day' : 'days'} on average`
        }
        title={clientView ? 'Waiting on you' : `Waiting on ${name}`}
      >
        {
          waiting.length === 0 ? (
            <p className="text-muted border-border mx-4 rounded-[10px] border px-4 py-5 text-sm">
              Nothing is waiting on {clientView ? 'you' : name} right now.
            </p>
          ) : (
            <ul className="border-border divide-border mx-4 divide-y rounded-[10px] border">
              {
                waiting.map((item) => (
                  <WaitingRow
                    item={item}
                    key={`${item.projectId}-${item.kind}-${item.title}`}
                  />
                ))
              }
            </ul>
          )
        }
      </Section>

      <Section
        count={projects.length}
        title="Projects"
      >
        <ProjectTable
          projects={projects}
          showAccount={false}
        />
      </Section>

      <div className="grid gap-x-0 md:grid-cols-2">
        <Section
          count={upcoming.length}
          title="Coming up"
        >
          {
            upcoming.length === 0 ? (
              <p className="text-muted mx-4 text-sm">No open milestones.</p>
            ) : (
              <ul className="border-border divide-border mx-4 divide-y rounded-[10px] border">
                {
                  upcoming.map((item) => (
                    <li key={item.id}>
                      <Link
                        className="hover:bg-subtle grid min-h-[52px] grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3 px-3 first:rounded-t-[10px] last:rounded-b-[10px]"
                        href={`/projects/${item.projectId}`}
                      >
                        <span className="text-muted tabular text-xs">
                          {shortDate(item.dueDate)}
                        </span>
                        <span className="grid min-w-0 text-sm">
                          <span className="truncate">{item.title}</span>
                          <span className="text-muted truncate text-xs">
                            {item.projectName}
                          </span>
                        </span>
                        <span title={item.owner.name}>
                          <Avatar
                            id={item.owner.id}
                            name={item.owner.name}
                            size="sm"
                          />
                        </span>
                      </Link>
                    </li>
                  ))
                }
              </ul>
            )
          }
        </Section>

        <div>
          {
            commercial ? (
              <Section title="Commercial">
                <dl className="border-border divide-border mx-4 divide-y rounded-[10px] border text-sm">
                  <Figure label="Sold">
                    {rupees(commercial.soldPaise).short}
                  </Figure>
                  <Figure label="Approved changes">
                    {
                      commercial.approvedChangePaise === 0
                        ? 'None'
                        : signedRupees(commercial.approvedChangePaise)
                    }
                  </Figure>
                  <Figure label="Current contract">
                    {rupees(commercial.contractPaise).short}
                  </Figure>
                  <Figure label="Forecast margin">
                    <MarginValue
                      marginBp={commercial.marginBp}
                      targetMarginBp={commercial.targetMarginBp}
                    />
                  </Figure>
                </dl>
              </Section>
            ) : null
          }
          <Section title="People">
            <div className="border-border divide-border mx-4 divide-y rounded-[10px] border">
              <PeopleGroup title="Heizen">
                {
                  delivery.map(({ person, projects: count }) => (
                    <Person
                      detail={
                        `${count} ${count === 1 ? 'project' : 'projects'}`
                      }
                      id={person.id}
                      key={person.id}
                      name={person.name}
                      role={person.roleLabel}
                    />
                  ))
                }
              </PeopleGroup>
              <PeopleGroup title={name}>
                {
                  clients.map((person) => (
                    <Person
                      id={person.id}
                      key={person.id}
                      name={person.name}
                      role={person.roleLabel}
                    />
                  ))
                }
              </PeopleGroup>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  count,
  note,
  children,
}: {
  title: string;
  count?: number;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="pt-5">
      <div className="mx-2 flex h-9 items-center gap-2 px-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        {
          count === undefined ? null : (
            <span className="text-muted text-xs">{count}</span>
          )
        }
        {
          note ? (
            <span className="text-muted ml-auto truncate text-xs">{note}</span>
          ) : null
        }
      </div>
      {children}
    </section>
  );
}

function WaitingRow({ item }: { item: WaitingItem }) {
  const href = item.changeId
    ? `/projects/${item.projectId}/changes/${item.changeId}`
    : `/projects/${item.projectId}`;
  const Icon = item.kind === 'decision' ? Scale : Flag;

  return (
    <li>
      <Link
        className="hover:bg-subtle grid min-h-[56px] grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 px-3 first:rounded-t-[10px] last:rounded-b-[10px] md:grid-cols-[20px_minmax(0,1fr)_180px_120px]"
        href={href}
      >
        <Icon
          aria-hidden
          className="text-primary size-4"
        />
        <span className="grid min-w-0 text-sm">
          <span className="truncate font-medium">{item.title}</span>
          <span className="text-muted truncate text-xs">
            {item.projectName}
          </span>
        </span>
        <span className="text-muted hidden truncate text-sm md:block">
          {item.who}
        </span>
        <span className="text-muted tabular text-right text-xs">
          {timing(item)}
        </span>
      </Link>
    </li>
  );
}

function timing(item: WaitingItem): string {
  if (item.since) {
    const days = Math.floor((Date.now() - Date.parse(item.since)) / DAY_MS);

    return days < 1 ? 'Asked today' : `Asked ${days}d ago`;
  }

  return item.dueDate ? `Due ${shortDate(item.dueDate)}` : '';
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular font-medium">{children}</dd>
    </div>
  );
}

function MarginValue({
  marginBp,
  targetMarginBp,
}: {
  marginBp: number | null;
  targetMarginBp: number | null;
}) {
  if (marginBp === null) {
    return <>—</>;
  }

  const below = targetMarginBp !== null && marginBp < targetMarginBp;

  return (
    <span className={below ? 'text-critical' : ''}>
      {percent(Math.round(marginBp / 10) * 10)}
      {
        targetMarginBp === null ? null : (
          <span className="text-muted font-normal">
            {' '}
            · target {percent(targetMarginBp)}
          </span>
        )
      }
    </span>
  );
}

function PeopleGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 px-3 py-3">
      <p className="text-muted px-1 text-xs font-medium">{title}</p>
      {children}
    </div>
  );
}

function Person({
  id,
  name,
  role,
  detail,
}: {
  id: string;
  name: string;
  role: string;
  detail?: string;
}) {
  return (
    <div className="flex min-h-9 items-center gap-2 px-1 text-sm">
      <Avatar
        id={id}
        name={name}
        size="sm"
      />
      <span className="truncate font-medium">{name}</span>
      <span className="text-muted truncate text-xs">{role}</span>
      {
        detail ? (
          <span className="text-muted ml-auto shrink-0 text-xs">{detail}</span>
        ) : null
      }
    </div>
  );
}
