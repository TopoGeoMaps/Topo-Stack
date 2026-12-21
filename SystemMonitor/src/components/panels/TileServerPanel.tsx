import { TILE_STYLES, tilePreviewUrl } from '../../config';

export function TileServerPanel({
  value,
  onChange,
  enabled,
}: {
  value: string;
  onChange: (styleId: string) => void;
  enabled: boolean;
}) {
  if (!enabled) {
    return (
      <p className="panel-hint panel-hint--muted">
        Tile-Server не запущений. Запустіть test/Tile-Server.cmd.
      </p>
    );
  }

  return (
    <div className="tile-style-grid">
      {TILE_STYLES.map((style) => (
        <button
          key={style.id}
          type="button"
          className={`tile-style-card${value === style.id ? ' tile-style-card--active' : ''}`}
          onClick={() => onChange(style.id)}
          title={style.label}
        >
          <img
            className="tile-style-card__preview"
            src={tilePreviewUrl(style.id)}
            alt={style.label}
            loading="lazy"
          />
          <span className="tile-style-card__label">{style.label}</span>
        </button>
      ))}
    </div>
  );
}
