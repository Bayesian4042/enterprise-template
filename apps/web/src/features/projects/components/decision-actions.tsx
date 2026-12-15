'use client';

import { CheckCircle2, CircleDashed, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { type Change, type OptionKey } from '@/features/projects/model/project';
import { Button, buttonClass } from '@/shared/components/button';
import { dateTime } from '@/shared/format';

export interface DecisionHandlers {
  onPropose: (option: OptionKey) => void;
  onSubmit: () => void;
  onDecide: (verdict: 'approve' | 'reject', reason?: string) => void;
}

export function DecisionActions({
  change,
  selected,
  pending,
  error,
  handlers,
}: {
  change: Change;
  selected: OptionKey | null;
  pending: boolean;
  error: string | null;
  handlers: DecisionHandlers;
}) {
  const { state, proposedOption, viewer, comparison, project, stale } = change;
  const chosen = comparison.scenarios.find((item) => item.key === selected);
  const proposed = comparison.scenarios.find(
    (item) => item.key === proposedOption,
  );
  const selectionSaved = selected === proposedOption && state !== 'open';
  const canEditProposal =
    viewer.canPropose &&
    (state === 'open' || state === 'proposed' || state === 'in_approval');

  return (
    <section
      aria-labelledby="decision-actions"
      className="border-border grid gap-4 rounded-[10px] border p-5"
    >
      <h2
        className="font-semibold"
        id="decision-actions"
      >
        {heading(state)}
      </h2>

      {
        stale ? (
          <Notice tone="caution">
            The approved plan changed after this proposal was frozen. Propose
            again so approvers see current figures.
          </Notice>
        ) : null
      }

      {
        state === 'approved' && proposed ? (
          <Notice tone="positive">
            Every approver agreed to “{proposed.title}”. Baseline v
            {project.baselineVersion} is now the plan
            {
              proposed.deferredPackages.length > 0
                ? `, and ${proposed.deferredPackages.join(', ')} moved to Phase 2`
                : ''
            }
            .{' '}
            <Link
              className="font-medium underline underline-offset-4"
              href={`/projects/${project.id}`}
            >
              See the updated project
            </Link>
          </Notice>
        ) : null
      }

      {
        state === 'rejected' ? (
          <Notice tone="neutral">
            The proposal was rejected. Baseline v{project.baselineVersion}{' '}
            stays. A blocked release still needs its own decision.
          </Notice>
        ) : null
      }

      {
        state !== 'open' &&
        state !== 'proposed' &&
        change.approvals.length > 0 ? (
          <ApprovalList approvals={change.approvals} />
        ) : null
      }

      {
        canEditProposal ? (
          <div className="grid gap-3">
            <p className="text-muted">
              {
                chosen
                  ? state === 'in_approval' && selectionSaved
                    ? `Waiting for approvers on “${chosen.title}”. Choosing another option restarts approval.`
                    : selectionSaved
                      ? `“${chosen.title}” is saved as your proposal. Nothing changes until every approver agrees.`
                      : `You selected “${chosen.title}”. Saving it is not client consent and changes nothing yet.`
                  : 'Select an option in the comparison above.'
              }
            </p>
            <div className="flex flex-wrap gap-2">
              {
                selectionSaved && state === 'proposed' ? (
                  <Button
                    disabled={pending}
                    onClick={handlers.onSubmit}
                    variant="primary"
                  >
                    {pending ? 'Asking…' : 'Ask for approval'}
                  </Button>
                ) : selectionSaved ? null : (
                  <Button
                    disabled={pending || !selected}
                    onClick={() => selected && handlers.onPropose(selected)}
                    variant="primary"
                  >
                    {pending ? 'Saving…' : 'Save as proposal'}
                  </Button>
                )
              }
            </div>
          </div>
        ) : null
      }

      {
        viewer.canDecide && proposed ? (
          <ApproverChoice
            optionTitle={proposed.title}
            pending={pending}
            onDecide={handlers.onDecide}
            roleLabel={viewer.roleLabel}
          />
        ) : null
      }

      {
        !viewer.canPropose &&
        !viewer.canDecide &&
        (state === 'open' || state === 'proposed') ? (
          <p className="text-muted">
            {project.lead.name} decides which option to propose. You will be
            asked if your approval is needed.
          </p>
        ) : null
      }

      {
        error ? (
          <p
            className="text-critical"
            role="alert"
          >
            {error}
          </p>
        ) : null
      }
    </section>
  );
}

function heading(state: Change['state']): string {
  switch (state) {
    case 'open':
    case 'proposed':
      return 'Your decision';
    case 'in_approval':
      return 'Approvals';
    case 'approved':
      return 'Approved and applied';
    case 'rejected':
      return 'Rejected';
  }
}

function ApprovalList({ approvals }: { approvals: Change['approvals'] }) {
  return (
    <ul className="grid gap-2">
      {
        approvals.map((approval) => {
          const Icon =
            approval.decision === 'approve'
              ? CheckCircle2
              : approval.decision === 'reject'
                ? XCircle
                : CircleDashed;
          const tone =
            approval.decision === 'approve'
              ? 'text-positive'
              : approval.decision === 'reject'
                ? 'text-critical'
                : 'text-muted';
          const status =
            approval.decision === 'pending'
              ? 'Waiting'
              : `${approval.decision === 'approve' ? 'Approved' : 'Rejected'} by ${approval.personName}${approval.decidedAt ? `, ${dateTime(approval.decidedAt)}` : ''}`;

          return (
            <li
              className="flex items-start gap-3"
              key={approval.step}
            >
              <Icon
                aria-hidden
                className={`mt-0.5 size-4 shrink-0 ${tone}`}
              />
              <div className="grid">
                <span className="font-medium">{approval.label}</span>
                <span className="text-muted text-xs">{status}</span>
                {
                  approval.reason ? (
                    <span className="text-muted text-xs">
                      “{approval.reason}”
                    </span>
                  ) : null
                }
              </div>
            </li>
          );
        })
      }
    </ul>
  );
}

function ApproverChoice({
  optionTitle,
  roleLabel,
  pending,
  onDecide,
}: {
  optionTitle: string;
  roleLabel: string;
  pending: boolean;
  onDecide: (verdict: 'approve' | 'reject', reason?: string) => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState(false);
  const reasonId = useId();

  if (rejecting) {
    return (
      <form
        className="grid gap-3"
        onSubmit={
          (event) => {
            event.preventDefault();
            onDecide('reject', reason);
          }
        }
      >
        <label
          className="grid gap-1"
          htmlFor={reasonId}
        >
          <span className="font-medium">
            Why are you rejecting “{optionTitle}”?
          </span>
          <span className="text-muted text-xs">
            The project manager and other approvers will see this.
          </span>
        </label>
        <textarea
          className="border-border min-h-24 rounded-md border p-3"
          id={reasonId}
          onChange={(event) => setReason(event.target.value)}
          required
          value={reason}
        />
        <div className="flex flex-wrap gap-2">
          <button
            className={buttonClass('danger')}
            disabled={pending || reason.trim() === ''}
            type="submit"
          >
            {pending ? 'Recording…' : 'Reject proposal'}
          </button>
          <Button
            onClick={() => setRejecting(false)}
            variant="quiet"
          >
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="border-border grid gap-3 border-t pt-4">
      <p>
        You are asked to decide as{' '}
        <strong className="font-medium">{roleLabel}</strong> on “{optionTitle}”.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          onClick={() => setConfirming(true)}
          variant="primary"
        >
          Approve
        </Button>
        <Button
          disabled={pending}
          onClick={() => setRejecting(true)}
        >
          Reject…
        </Button>
      </div>
      <ConfirmDialog
        onCancel={() => setConfirming(false)}
        onConfirm={
          () => {
            setConfirming(false);
            onDecide('approve');
          }
        }
        open={confirming}
        title={`Approve “${optionTitle}”?`}
      >
        Your approval is recorded with your name and time and cannot be
        withdrawn. When every approver agrees, the plan, budget and scope update
        together.
      </ConfirmDialog>
    </div>
  );
}

function ConfirmDialog({
  open,
  title,
  children,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;

    if (open && element && !element.open) {
      element.showModal();
    }

    if (!open && element?.open) {
      element.close();
    }
  }, [open]);

  return (
    <dialog
      aria-labelledby={titleId}
      className="border-border backdrop:bg-ink/30 m-auto w-[min(440px,calc(100vw-32px))] rounded-[10px] border p-0 shadow-xl"
      onCancel={onCancel}
      ref={dialog}
      role="alertdialog"
    >
      <div className="grid gap-3 p-6">
        <h3
          className="text-lg font-semibold"
          id={titleId}
        >
          {title}
        </h3>
        <p className="text-muted">{children}</p>
        <div className="mt-2 flex justify-end gap-2">
          <Button
            autoFocus
            onClick={onCancel}
          >
            Not yet
          </Button>
          <Button
            onClick={onConfirm}
            variant="primary"
          >
            Approve
          </Button>
        </div>
      </div>
    </dialog>
  );
}

function Notice({
  tone,
  children,
}: {
  tone: 'positive' | 'caution' | 'neutral';
  children: React.ReactNode;
}) {
  const tones = {
    positive: 'bg-positive-soft text-positive',
    caution: 'bg-caution-soft text-caution',
    neutral: 'bg-sidebar text-ink',
  };

  return (
    <p
      className={`rounded-lg px-4 py-3 ${tones[tone]}`}
      role="status"
    >
      {children}
    </p>
  );
}
