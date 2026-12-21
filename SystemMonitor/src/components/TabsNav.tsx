import type { ServiceId, ServiceStatus } from '../types';

export type TabId = 'osrm' | 'koatuu' | 'tileServer';

const TABS: { id: TabId; label: string; service: ServiceId }[] = [
  { id: 'osrm', label: 'OSRM', service: 'osrm' },
  { id: 'koatuu', label: 'KOATUU', service: 'koatuu' },
  { id: 'tileServer', label: 'Tile-Server', service: 'tileServer' },
];

export function TabsNav({
  active,
  onChange,
  statuses,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
  statuses: Record<ServiceId, ServiceStatus>;
}) {
  return (
    <nav className="tabs-nav">
      {TABS.map((tab) => {
        const status = statuses[tab.service];
        const disabled = status === 'down';
        return (
          <button
            key={tab.id}
            type="button"
            className={`tabs-nav__tab${active === tab.id ? ' tabs-nav__tab--active' : ''}`}
            onClick={() => onChange(tab.id)}
            disabled={disabled}
            title={disabled ? 'Сервіс не запущений' : undefined}
          >
            <span className={`status-dot status-dot--${status}`} />
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
