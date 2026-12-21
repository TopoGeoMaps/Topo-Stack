import type { ReactNode } from 'react';
import type { ServiceId, ServiceStatus } from '../types';
import { ResourceStatusList } from './ResourceStatusList';
import { TabsNav, type TabId } from './TabsNav';

export function FloatingPanel({
  statuses,
  activeTab,
  onTabChange,
  children,
}: {
  statuses: Record<ServiceId, ServiceStatus>;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  children: ReactNode;
}) {
  return (
    <section className="floating-panel">
      <ResourceStatusList statuses={statuses} />
      <TabsNav active={activeTab} onChange={onTabChange} statuses={statuses} />
      <div className="floating-panel__content">{children}</div>
    </section>
  );
}
