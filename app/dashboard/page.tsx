import { AppShell, SectionContainer } from '@/components/layout';
import SeoCommandCenter from '@/components/SeoCommandCenter';

export default function DashboardPage() {
  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <SeoCommandCenter />
      </SectionContainer>
    </AppShell>
  );
}
