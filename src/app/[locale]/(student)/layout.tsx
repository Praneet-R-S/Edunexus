import AppShell from '@/components/layout/AppShell';
import AIChatBot from '@/components/ui/AIChatBot';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell role="student">
      {children}
      <AIChatBot subject="Mathematics" chapter="Linear Equations" />
    </AppShell>
  );
}
