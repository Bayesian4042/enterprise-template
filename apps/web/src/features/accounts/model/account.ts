import type { PersonRef, ProjectSummary } from '@/features/projects';

export interface AccountSummary {
  id: string;
  name: string;
  owner: PersonRef | null;
  activeProjects: number;
  needAttention: number;
  waitingOnClient: number;
  marginBp: number | null;
  targetMarginBp: number | null;
  clientView: boolean;
}

export interface WaitingItem {
  kind: 'decision' | 'milestone';
  title: string;
  projectId: string;
  projectName: string;
  changeId: string | null;
  who: string;
  since: string | null;
  dueDate: string | null;
}

export interface Account extends AccountSummary {
  since: string;
  clients: PersonRef[];
  delivery: { person: PersonRef; projects: number }[];
  waiting: WaitingItem[];
  responseDays: number | null;
  upcoming: {
    id: string;
    title: string;
    dueDate: string;
    owner: PersonRef;
    projectId: string;
    projectName: string;
  }[];
  projects: ProjectSummary[];
  commercial: {
    soldPaise: number;
    contractPaise: number;
    marginBp: number | null;
    targetMarginBp: number | null;
    approvedChangePaise: number;
  } | null;
}
