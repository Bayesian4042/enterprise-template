import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TeamContainer } from '@/features/team';

export const metadata: Metadata = { title: 'Team' };

export default function TeamPage() {
  return (
    <Suspense>
      <TeamContainer />
    </Suspense>
  );
}
