import { Hourglass, OctagonAlert } from 'lucide-react';
import Link from 'next/link';
import type { AccountSummary } from '@/features/accounts/model/account';
import { Avatar } from '@/shared/components/avatar';
import { AccountMark } from '@/shared/components/project-mark';
import { percent } from '@/shared/format';

const GRID =
  'grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 md:grid-cols-[20px_minmax(0,1fr)_180px_88px_128px_144px_64px]';

export function AccountList({ accounts }: { accounts: AccountSummary[] }) {
  const showMargin = accounts.some((account) => account.marginBp !== null);
  const projects = accounts.reduce(
    (sum, account) => sum + account.activeProjects,
    0,
  );

  return (
    <div>
      <div className="border-border flex min-h-15 items-center border-b px-4 py-3">
        <p className="text-muted text-sm">
          {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} ·{' '}
          {projects} active {projects === 1 ? 'project' : 'projects'}
        </p>
      </div>
      <div
        aria-label="Accounts"
        role="table"
      >
        <div
          className={
            `border-border text-muted hidden h-8 border-b px-4 text-xs font-medium md:grid ${GRID}`
          }
          role="row"
        >
          <span role="columnheader" />
          <span role="columnheader">Name</span>
          <span role="columnheader">Owner</span>
          <span role="columnheader">Projects</span>
          <span role="columnheader">Need attention</span>
          <span role="columnheader">Waiting on client</span>
          <span role="columnheader">{showMargin ? 'Margin' : ''}</span>
        </div>

        {
          accounts.map((account) => (
            <AccountRow
              account={account}
              key={account.id}
            />
          ))
        }
      </div>
    </div>
  );
}

function AccountRow({ account }: { account: AccountSummary }) {
  const {
    id,
    name,
    owner,
    activeProjects,
    needAttention,
    waitingOnClient,
    marginBp,
    targetMarginBp,
  } = account;
  const below =
    marginBp !== null && targetMarginBp !== null && marginBp < targetMarginBp;

  return (
    <Link
      className={`border-border hover:bg-subtle h-[53px] border-b px-4 ${GRID}`}
      href={`/accounts/${id}`}
      role="row"
    >
      <span role="cell">
        <AccountMark
          id={id}
          name={name}
        />
      </span>
      <span
        className="truncate text-sm font-medium"
        role="cell"
      >
        {name}
      </span>
      <span
        className="hidden min-w-0 items-center gap-2 text-sm md:flex"
        role="cell"
      >
        {
          owner ? (
            <>
              <Avatar
                id={owner.id}
                name={owner.name}
                size="sm"
              />
              <span className="truncate">{owner.name}</span>
            </>
          ) : (
            <span className="text-muted">No owner</span>
          )
        }
      </span>
      <span
        className="tabular hidden text-sm md:block"
        role="cell"
      >
        {activeProjects}
      </span>
      <Count
        icon={<OctagonAlert aria-hidden />}
        tone="critical"
        value={needAttention}
      />
      <Count
        icon={<Hourglass aria-hidden />}
        tone="caution"
        value={waitingOnClient}
      />
      <span
        className={
          `tabular hidden text-sm md:block ${below ? 'text-critical font-medium' : ''}`
        }
        role="cell"
        title={
          targetMarginBp === null || marginBp === null
            ? undefined
            : `Forecast ${percent(marginBp)}, target ${percent(targetMarginBp)}`
        }
      >
        {marginBp === null ? '' : percent(Math.round(marginBp / 100) * 100)}
      </span>
    </Link>
  );
}

function Count({
  value,
  icon,
  tone,
}: {
  value: number;
  icon: React.ReactNode;
  tone: 'critical' | 'caution';
}) {
  const colour = tone === 'critical' ? 'text-critical' : 'text-caution';

  return (
    <span
      className={
        `tabular hidden items-center gap-1.5 text-sm md:flex [&_svg]:size-3.5 ${value > 0 ? colour : 'text-muted'}`
      }
      role="cell"
    >
      {icon}
      {value}
    </span>
  );
}
