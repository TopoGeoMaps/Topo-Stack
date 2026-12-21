import { Fragment } from 'react';
import type { OsrmWaypoint, RouteSummary } from '../../types';
import { waypointColor } from '../../waypointColors';
import { PinIcon } from '../PinIcon';

function pointPrompt(index: number, total: number): string {
  if (index === 0) return 'Оберіть стартову точку';
  if (index === total - 1) return 'Оберіть кінцеву точку';
  return 'Оберіть проміжну точку';
}

function formatPointText(point: OsrmWaypoint, index: number, total: number): string {
  if (!point.latlng) return pointPrompt(index, total);
  return `${point.latlng.lat.toFixed(5)}, ${point.latlng.lng.toFixed(5)}`;
}

function formatDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} км` : `${Math.round(meters)} м`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} хв`;
  return `${Math.floor(minutes / 60)} год ${minutes % 60} хв`;
}

function PointRow({
  point,
  index,
  total,
  removable,
  isPicking,
  onPick,
  onCancelPick,
  onRemove,
}: {
  point: OsrmWaypoint;
  index: number;
  total: number;
  removable: boolean;
  isPicking: boolean;
  onPick: () => void;
  onCancelPick: () => void;
  onRemove: () => void;
}) {
  return (
    <div className={`osrm-row${isPicking ? ' osrm-row--picking' : ''}`}>
      <div className="osrm-row__rail">
        <span
          className="osrm-point__badge"
          style={{ background: waypointColor(index, total) }}
        >
          {index + 1}
        </span>
      </div>
      <div className="osrm-row__content">
        <span className="osrm-point__value">{formatPointText(point, index, total)}</span>
        <button
          type="button"
          className={`osrm-point__pick${isPicking ? ' osrm-point__pick--active' : ''}`}
          onClick={isPicking ? onCancelPick : onPick}
          title={isPicking ? 'Скасувати вибір' : 'Обрати на карті'}
        >
          <PinIcon />
        </button>
        {removable && (
          <button
            type="button"
            className="osrm-point__remove"
            onClick={onRemove}
            title="Видалити точку"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

function InsertDivider({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="osrm-divider">
      <span className="osrm-divider__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <button
        type="button"
        className="osrm-divider__add"
        onClick={onAdd}
        title="Додати точку тут"
      >
        +
      </button>
      <span className="osrm-divider__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </div>
  );
}

export function OsrmPanel({
  enabled,
  waypoints,
  pickingId,
  route,
  loading,
  error,
  onPick,
  onCancelPick,
  onAddPoint,
  onRemovePoint,
  onReverse,
  onClear,
}: {
  enabled: boolean;
  waypoints: OsrmWaypoint[];
  pickingId: string | null;
  route: RouteSummary | null;
  loading: boolean;
  error: string | null;
  onPick: (id: string) => void;
  onCancelPick: () => void;
  onAddPoint: (insertIndex: number) => void;
  onRemovePoint: (id: string) => void;
  onReverse: () => void;
  onClear: () => void;
}) {
  if (!enabled) {
    return (
      <p className="panel-hint panel-hint--muted">
        OSRM не запущений. Запустіть test/OSRM.cmd.
      </p>
    );
  }

  return (
    <div className="osrm-panel">
      <p className="panel-hint">
        {pickingId
          ? 'Клацніть на карті, щоб встановити цю точку.'
          : 'Натисніть на маркер точки, а потім клацніть на карті. Кнопкою "+" додайте точку між сусідніми.'}
      </p>

      <div className="osrm-points">
        <span className="osrm-points__rail-line" aria-hidden="true" />
        {waypoints.map((point, index) => (
          <Fragment key={point.id}>
            <PointRow
              point={point}
              index={index}
              total={waypoints.length}
              removable={waypoints.length > 2}
              isPicking={pickingId === point.id}
              onPick={() => onPick(point.id)}
              onCancelPick={onCancelPick}
              onRemove={() => onRemovePoint(point.id)}
            />
            {index < waypoints.length - 1 && (
              <InsertDivider onAdd={() => onAddPoint(index + 1)} />
            )}
          </Fragment>
        ))}
      </div>

      <div className="osrm-panel__actions">
        <button type="button" onClick={onReverse}>
          Реверс
        </button>
        <button type="button" onClick={onClear}>
          Очистити
        </button>
      </div>

      {loading && <p className="panel-hint">Побудова маршруту...</p>}
      {error && <p className="panel-hint panel-hint--error">{error}</p>}

      {route && (
        <div className="osrm-panel__summary">
          <span>{formatDistance(route.distanceMeters)}</span>
          <span>{formatDuration(route.durationSeconds)}</span>
        </div>
      )}
    </div>
  );
}
