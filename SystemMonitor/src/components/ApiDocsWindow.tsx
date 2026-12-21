import { ApiDocsPanel } from './panels/ApiDocsPanel';
import type { ServiceId, ServiceStatus } from '../types';

export function ApiDocsWindow({
  statuses,
  onClose,
}: {
  statuses: Record<ServiceId, ServiceStatus>;
  onClose: () => void;
}) {
  return (
    <section className="api-window">
      <div className="api-window__header">
        <span className="api-window__title">API</span>
        <button
          type="button"
          className="api-window__close"
          onClick={onClose}
          title="Закрити"
        >
          ✕
        </button>
      </div>
      <div className="api-window__content">
        <ApiDocsPanel statuses={statuses} />
      </div>
    </section>
  );
}
