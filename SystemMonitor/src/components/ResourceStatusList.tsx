import type { ServiceId, ServiceStatus } from '../types';
import { KOATUU_BASE, OSRM_BASE, TILE_SERVER_BASE } from '../config';

const SERVICE_META: Record<ServiceId, { name: string; base: string }> = {
  tileServer: { name: 'Tile-Server', base: TILE_SERVER_BASE },
  koatuu: { name: 'KOATUU', base: KOATUU_BASE },
  osrm: { name: 'OSRM', base: OSRM_BASE },
};

const ORDER: ServiceId[] = ['tileServer', 'koatuu', 'osrm'];

export function ResourceStatusList({
  statuses,
}: {
  statuses: Record<ServiceId, ServiceStatus>;
}) {
  return (
    <ul className="resource-list">
      {ORDER.map((id) => {
        const meta = SERVICE_META[id];
        const status = statuses[id];
        return (
          <li key={id} className="resource-list__item">
            <span className={`status-dot status-dot--${status}`} />
            <span className="resource-list__name">{meta.name}</span>
            <span className="resource-list__base">{meta.base}</span>
          </li>
        );
      })}
    </ul>
  );
}
