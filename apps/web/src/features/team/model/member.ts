export type Side = 'internal' | 'client';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  roleLabel: string;
  side: Side;
  you: boolean;
  projects: { id: string; name: string; leads: boolean }[];
  openItems: number;
  nextDue: string | null;
  joinedAt: string;
}
