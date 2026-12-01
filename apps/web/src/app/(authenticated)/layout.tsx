import { AppHeaderContainer } from '@/features/auth';
import { FlagStateProvider, MaintenanceNotice } from '@/features/feature-flags';

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FlagStateProvider>
      <div className="min-h-screen">
        <MaintenanceNotice />
        <AppHeaderContainer />
        {children}
      </div>
    </FlagStateProvider>
  );
}
