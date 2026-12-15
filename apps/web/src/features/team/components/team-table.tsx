'use client';

import { Building2, Check, CircleDot } from 'lucide-react';
import { useState } from 'react';
import type { Side, TeamMember } from '@/features/team/model/member';
import { Avatar, AvatarStack } from '@/shared/components/avatar';
import { OutlineBadge } from '@/shared/components/outline-badge';
import { StateMessage } from '@/shared/components/state-message';
import { ViewMenu } from '@/shared/components/view-menu';
import { shortDate } from '@/shared/format';

const HEAD = 'px-4 py-2 text-left text-xs font-medium';
const CELL = 'px-4 py-2.5';
const WIDE = 'hidden md:table-cell';

export function TeamTable({ members }: { members: TeamMember[] }) {
  const [side, setSide] = useState<Side | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const projects = uniqueProjects(members);
  const visible = members
    .filter((member) => !side || member.side === side)
    .filter(
      (member) =>
        !projectId || member.projects.some((item) => item.id === projectId),
    );
  const countLabel = `${visible.length} ${visible.length === 1 ? 'person' : 'people'}`;

  return (
    <div>
      <div className="border-border flex min-h-[60px] items-center justify-between gap-2 border-b px-4 py-3">
        <p className="text-muted text-sm">{countLabel}</p>
        <ViewMenu
          sections={
            [
              {
                title: 'Side',
                options: [
                  { value: null, label: 'Everyone' },
                  { value: 'internal', label: 'Internal' },
                  { value: 'client', label: 'Client' },
                ],
                value: side,
                onChange: (value) => setSide(value as Side | null),
              },
              {
                title: 'Project',
                options: [
                  { value: null, label: 'All projects' },
                  ...projects.map((item) => ({
                    value: item.id,
                    label: item.name,
                  })),
                ],
                value: projectId,
                onChange: setProjectId,
              },
            ]
          }
        />
      </div>

      {
        visible.length === 0 ? (
          <StateMessage
            action={
              <button
                className="text-primary underline-offset-4 hover:underline"
                onClick={
                  () => {
                    setSide(null);
                    setProjectId(null);
                  }
                }
                type="button"
              >
                Show everyone
              </button>
            }
            title="Nobody matches this view"
          >
            Try a different side or project.
          </StateMessage>
        ) : (
          <table className="w-full table-fixed border-collapse">
            <thead>
              <tr className="border-border text-muted border-b">
                <th
                  className={`${HEAD} w-auto`}
                  scope="col"
                >
                  Name
                </th>
                <th
                  className={`${HEAD} ${WIDE} w-[150px]`}
                  scope="col"
                >
                  Side
                </th>
                <th
                  className={`${HEAD} w-[150px] md:w-[200px]`}
                  scope="col"
                >
                  Projects
                </th>
                <th
                  className={`${HEAD} ${WIDE} w-[130px]`}
                  scope="col"
                >
                  Open items
                </th>
                <th
                  className={`${HEAD} ${WIDE} w-[120px]`}
                  scope="col"
                >
                  Next due
                </th>
                <th
                  className={`${HEAD} ${WIDE} w-[120px]`}
                  scope="col"
                >
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {
                visible.map((member) => (
                  <MemberRow
                    key={member.id}
                    member={member}
                  />
                ))
              }
            </tbody>
          </table>
        )
      }
    </div>
  );
}

function MemberRow({ member }: { member: TeamMember }) {
  const {
    id,
    name,
    roleLabel,
    side,
    you,
    projects,
    openItems,
    nextDue,
    joinedAt,
  } = member;

  return (
    <tr className="border-border h-[53px] border-b">
      <td className={CELL}>
        <span className="flex min-w-0 items-center gap-2">
          <Avatar
            id={id}
            name={name}
            size="sm"
          />
          <span className="truncate text-sm font-medium">{name}</span>
          <span className="text-muted hidden truncate text-xs sm:inline">
            {roleLabel}
          </span>
          {
            you ? (
              <span className="bg-subtle text-muted shrink-0 rounded px-1.5 text-[11px] font-medium">
                You
              </span>
            ) : null
          }
        </span>
      </td>
      <td className={`${CELL} ${WIDE}`}>
        {
          side === 'client' ? (
            <OutlineBadge icon={<Building2 aria-hidden />}>Client</OutlineBadge>
          ) : (
            <OutlineBadge icon={<Check aria-hidden />}>Internal</OutlineBadge>
          )
        }
      </td>
      <td className={CELL}>
        <AvatarStack
          items={
            projects.map((item) => ({
              id: item.id,
              name: item.name,
              title: item.leads ? `${item.name} · lead` : item.name,
              href: `/projects/${item.id}`,
            }))
          }
          label="Projects"
        />
      </td>
      <td className={`${CELL} ${WIDE}`}>
        <span
          className={
            `tabular inline-flex items-center gap-1.5 text-sm ${openItems > 0 ? 'text-ink' : 'text-muted'}`
          }
        >
          <CircleDot
            aria-hidden
            className="text-muted size-3.5"
          />
          {openItems}
        </span>
      </td>
      <td className={`${CELL} ${WIDE} text-muted tabular text-xs`}>
        {nextDue ? shortDate(nextDue) : '—'}
      </td>
      <td className={`${CELL} ${WIDE} text-muted tabular text-xs`}>
        {shortDate(joinedAt)}
      </td>
    </tr>
  );
}

function uniqueProjects(members: TeamMember[]) {
  const byId = new Map<string, string>();

  for (const member of members) {
    for (const item of member.projects) {
      byId.set(item.id, item.name);
    }
  }

  return [...byId.entries()]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
