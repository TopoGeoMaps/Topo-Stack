import { useEffect, useState } from 'react';
import { KOATUU_BASE } from '../../config';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { KoatuuItem, KoatuuSearchResult } from '../../types';
import { PinIcon } from '../PinIcon';

function highlightMatch(text: string, query: string) {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return text;

  const index = text
    .toLocaleLowerCase('uk')
    .indexOf(trimmedQuery.toLocaleLowerCase('uk'));
  if (index === -1) return text;

  const matchEnd = index + trimmedQuery.length;
  return (
    <>
      {text.slice(0, index)}
      <mark className="koatuu-search__highlight">
        {text.slice(index, matchEnd)}
      </mark>
      {text.slice(matchEnd)}
    </>
  );
}

export function KoatuuPanel({
  enabled,
  selectedId,
  onSelect,
  locating,
  onStartLocate,
  onCancelLocate,
  locateResult,
  locateLoading,
  locateError,
}: {
  enabled: boolean;
  selectedId: number | null;
  onSelect: (item: KoatuuItem) => void;
  locating: boolean;
  onStartLocate: () => void;
  onCancelLocate: () => void;
  locateResult: string | null;
  locateLoading: boolean;
  locateError: string | null;
}) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const [items, setItems] = useState<KoatuuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!enabled || trimmed.length < 2) {
      setItems([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(
      `${KOATUU_BASE}/api/koatuu?query=${encodeURIComponent(trimmed)}&pageSize=20`,
      { signal: controller.signal },
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<KoatuuSearchResult>;
      })
      .then((data) => setItems(data.items))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError('Не вдалося виконати пошук');
          setItems([]);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [debouncedQuery, enabled]);

  if (!enabled) {
    return (
      <p className="panel-hint panel-hint--muted">
        KOATUU не запущений. Запустіть test/KOATUU.cmd.
      </p>
    );
  }

  return (
    <div className="koatuu-search">
      <div className="koatuu-search__row">
        <input
          type="text"
          className="koatuu-search__input"
          placeholder="Пошук населеного пункту..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="button"
          className={`koatuu-search__locate${locating ? ' koatuu-search__locate--active' : ''}`}
          onClick={locating ? onCancelLocate : onStartLocate}
          title={locating ? 'Скасувати вибір' : 'Обрати точку на карті, щоб дізнатись найближчий населений пункт'}
        >
          <PinIcon />
        </button>
      </div>

      {locating && (
        <p className="panel-hint">Клацніть на карті, щоб описати цю точку.</p>
      )}
      {locateLoading && <p className="panel-hint">Пошук найближчого пункту...</p>}
      {locateError && <p className="panel-hint panel-hint--error">{locateError}</p>}
      {locateResult && !locating && (
        <p className="koatuu-locate-result">{locateResult}</p>
      )}

      {loading && <p className="panel-hint">Пошук...</p>}
      {error && <p className="panel-hint panel-hint--error">{error}</p>}

      {items.length > 0 && (
        <ul className="koatuu-search__results">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`koatuu-search__result${item.id === selectedId ? ' koatuu-search__result--active' : ''}`}
                onClick={() => onSelect(item)}
              >
                <span className="koatuu-search__result-name">
                  {highlightMatch(item.name, query)}
                </span>
                <span className="koatuu-search__result-meta">
                  {item.typeLabel}
                  {item.districtName && (
                    <>
                      {' · '}
                      {highlightMatch(item.districtName, query)}
                    </>
                  )}
                  {item.regionName && (
                    <>
                      {' · '}
                      {highlightMatch(item.regionName, query)}
                    </>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && query.trim().length >= 2 && items.length === 0 && (
        <p className="panel-hint panel-hint--muted">Нічого не знайдено</p>
      )}
    </div>
  );
}
