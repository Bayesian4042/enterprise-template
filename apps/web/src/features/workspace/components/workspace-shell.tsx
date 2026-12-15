'use client';

import {
  Building2,
  ChevronDown,
  FolderClosed,
  Inbox,
  PanelLeft,
  UsersRound,
} from 'lucide-react';
import Link from 'next/link';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ProjectMark } from '@/shared/components/project-mark';

export interface ShellProject {
  id: string;
  name: string;
  needsDecision: boolean;
}

const SidebarContext = createContext<() => void>(() => undefined);

export function SidebarToggle() {
  const toggle = useContext(SidebarContext);

  return (
    <button
      aria-label="Toggle navigation"
      className="text-ink hover:bg-subtle grid size-11 place-items-center rounded-lg md:size-7"
      onClick={toggle}
      type="button"
    >
      <PanelLeft className="size-4" />
    </button>
  );
}

export interface HomeAccount {
  id: string;
  name: string;
}

export function WorkspaceShell({
  activePath,
  homeAccount,
  projects,
  userName,
  signOut,
  children,
}: {
  activePath: string;
  homeAccount: HomeAccount | null;
  projects: ShellProject[];
  userName: string | null;
  signOut: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }

    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        returnFocus.current?.focus();
      }
    };

    window.addEventListener('keydown', close);

    return () => window.removeEventListener('keydown', close);
  }, [drawerOpen]);

  function toggle() {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      setCollapsed((value) => !value);

      return;
    }

    returnFocus.current = document.activeElement as HTMLElement | null;
    setDrawerOpen(true);
  }

  const sidebar = (
    <Sidebar
      activePath={activePath}
      homeAccount={homeAccount}
      onNavigate={() => setDrawerOpen(false)}
      projects={projects}
      signOut={signOut}
      userName={userName}
    />
  );

  return (
    <SidebarContext.Provider value={toggle}>
      <div className="bg-surface flex min-h-screen">
        {
          collapsed ? null : (
            <aside className="bg-sidebar sticky top-0 hidden h-screen w-[255px] shrink-0 lg:block">
              {sidebar}
            </aside>
          )
        }

        {
          drawerOpen ? (
            <div className="fixed inset-0 z-40 lg:hidden">
              <button
                aria-label="Close navigation"
                className="bg-ink/20 absolute inset-0"
                onClick={() => setDrawerOpen(false)}
                type="button"
              />
              <aside className="bg-sidebar relative h-full w-[280px] max-w-[85vw] shadow-xl">
                {sidebar}
              </aside>
            </div>
          ) : null
        }

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </SidebarContext.Provider>
  );
}

function Sidebar({
  activePath,
  homeAccount,
  projects,
  userName,
  signOut,
  onNavigate,
}: {
  activePath: string;
  homeAccount: HomeAccount | null;
  projects: ShellProject[];
  userName: string | null;
  signOut: ReactNode;
  onNavigate: () => void;
}) {
  const decisions = projects.filter((project) => project.needsDecision).length;

  return (
    <div className="flex h-full flex-col gap-4 p-2">
      <div className="flex h-8 items-center gap-2 px-2 py-1.5">
        <span
          aria-hidden
          className="bg-subtle text-muted grid size-6 place-items-center rounded-lg text-xs font-medium"
        >
          HZ
        </span>
        <span className="text-sm font-medium">heizen</span>
      </div>

      <nav
        aria-label="Shortcuts"
        className="grid gap-0.5"
      >
        <NavLink
          active={false}
          href="/projects?show=attention"
          onNavigate={onNavigate}
        >
          <Inbox className="size-4" />
          <span className="flex-1">Decisions</span>
          {
            decisions > 0 ? (
              <span className="text-primary px-2 text-xs font-medium">
                {decisions}
                <span className="sr-only"> waiting</span>
              </span>
            ) : null
          }
        </NavLink>
      </nav>

      <CollapsibleSection title="Workspace">
        {
          homeAccount ? (
            <NavLink
              active={activePath === `/accounts/${homeAccount.id}`}
              href={`/accounts/${homeAccount.id}`}
              onNavigate={onNavigate}
            >
              <Building2 className="size-4" />
              <span className="truncate">{homeAccount.name}</span>
            </NavLink>
          ) : (
            <NavLink
              active={activePath.startsWith('/accounts')}
              href="/accounts"
              onNavigate={onNavigate}
            >
              <Building2 className="size-4" />
              Accounts
            </NavLink>
          )
        }
        <NavLink
          active={activePath === '/projects'}
          href="/projects"
          onNavigate={onNavigate}
        >
          <FolderClosed className="size-4" />
          Projects
        </NavLink>
        <NavLink
          active={activePath === '/team'}
          href="/team"
          onNavigate={onNavigate}
        >
          <UsersRound className="size-4" />
          Team
        </NavLink>
      </CollapsibleSection>

      {
        projects.length > 0 ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <CollapsibleSection title="Your projects">
              {
                projects.map((project) => (
                  <ProjectEntry
                    activePath={activePath}
                    key={project.id}
                    onNavigate={onNavigate}
                    project={project}
                  />
                ))
              }
            </CollapsibleSection>
          </div>
        ) : (
          <div className="flex-1" />
        )
      }

      <div className="grid gap-0.5 px-2 pb-1">
        {
          userName ? (
            <p className="truncate text-sm font-medium">{userName}</p>
          ) : null
        }
        {signOut}
      </div>
    </div>
  );
}

function CollapsibleSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
      <button
        aria-expanded={open}
        className="text-ink/70 hover:bg-selected/50 flex h-8 items-center justify-between rounded-lg px-2 text-xs font-medium"
        onClick={() => setOpen(!open)}
        type="button"
      >
        {title}
        <ChevronDown
          aria-hidden
          className={
            `size-3.5 transition-transform ${open ? '' : '-rotate-90'}`
          }
        />
      </button>
      {open ? children : null}
    </section>
  );
}

function ProjectEntry({
  project,
  activePath,
  onNavigate,
}: {
  project: ShellProject;
  activePath: string;
  onNavigate: () => void;
}) {
  const base = `/projects/${project.id}`;
  const [open, setOpen] = useState(true);
  const links = [
    { label: 'Overview', href: base, active: activePath === base },
    {
      label: 'Change requests',
      href: `${base}/changes`,
      active: activePath.startsWith(`${base}/changes`),
    },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
      <button
        aria-expanded={open}
        className="text-ink hover:bg-selected/50 flex min-h-11 items-center gap-2 rounded-lg p-2 text-left text-sm lg:min-h-8"
        onClick={() => setOpen(!open)}
        type="button"
      >
        <ProjectMark
          id={project.id}
          name={project.name}
          variant="letter"
        />
        <span className="min-w-0 flex-1 truncate">{project.name}</span>
        <ChevronDown
          aria-hidden
          className={
            `text-muted size-3.5 shrink-0 transition-transform ${open ? '' : '-rotate-90'}`
          }
        />
      </button>
      {
        open ? (
          <div className="border-border ml-[15px] grid gap-0.5 border-l pl-2.5">
            {
              links.map((link) => (
                <NavLink
                  active={link.active}
                  href={link.href}
                  key={link.href}
                  onNavigate={onNavigate}
                >
                  {link.label}
                </NavLink>
              ))
            }
          </div>
        ) : null
      }
    </div>
  );
}

function NavLink({
  href,
  active,
  onNavigate,
  children,
}: {
  href: string;
  active: boolean;
  onNavigate: () => void;
  children: ReactNode;
}) {
  const tone = active
    ? 'bg-primary font-medium text-white'
    : 'text-ink hover:bg-selected/50';

  return (
    <Link
      aria-current={active ? 'page' : undefined}
      className={
        `flex min-h-11 items-center gap-2 rounded-lg p-2 text-sm lg:min-h-8 ${tone}`
      }
      href={href}
      onClick={onNavigate}
    >
      {children}
    </Link>
  );
}
