import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, Popup, TileLayer, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './leafletIconFix';
import './App.css';

import {
  DEFAULT_CENTER,
  DEFAULT_TILE_STYLE,
  DEFAULT_ZOOM,
  KOATUU_BASE,
  OSRM_BASE,
  tileUrlTemplate,
} from './config';
import { useServiceHealth } from './hooks/useServiceHealth';
import { Header } from './components/Header';
import { FloatingPanel } from './components/FloatingPanel';
import { ApiDocsWindow } from './components/ApiDocsWindow';
import { MapClickBridge, MapRef } from './components/MapBridges';
import { TileServerPanel } from './components/panels/TileServerPanel';
import { KoatuuPanel } from './components/panels/KoatuuPanel';
import { OsrmPanel } from './components/panels/OsrmPanel';
import { waypointIcon } from './components/waypointIcon';
import type { TabId } from './components/TabsNav';
import type { KoatuuItem, OsrmWaypoint, RouteSummary } from './types';

let waypointIdCounter = 0;
function createWaypoint(): OsrmWaypoint {
  waypointIdCounter += 1;
  return { id: `wp-${waypointIdCounter}`, latlng: null };
}

export default function App() {
  const statuses = useServiceHealth();

  const [panelOpen, setPanelOpen] = useState(true);
  const [apiDocsOpen, setApiDocsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('osrm');
  const [tileStyle, setTileStyle] = useState(DEFAULT_TILE_STYLE);

  const mapRef = useRef<L.Map | null>(null);
  const handleMapReady = useCallback((map: L.Map) => {
    mapRef.current = map;
  }, []);

  // Fit the map to the route only the first time it appears - dragging a
  // waypoint afterwards should keep the user's current view intact.
  const hasFitRouteRef = useRef(false);

  // --- KOATUU ---
  const [koatuuSelected, setKoatuuSelected] = useState<KoatuuItem | null>(null);
  const handleKoatuuSelect = useCallback((item: KoatuuItem) => {
    setKoatuuSelected(item);
    mapRef.current?.flyTo([item.lat, item.lon], 12, { duration: 0.75 });
  }, []);

  const [koatuuLocating, setKoatuuLocating] = useState(false);
  const [koatuuLocatePoint, setKoatuuLocatePoint] = useState<L.LatLng | null>(null);
  const [koatuuLocateResult, setKoatuuLocateResult] = useState<string | null>(null);
  const [koatuuLocateLoading, setKoatuuLocateLoading] = useState(false);
  const [koatuuLocateError, setKoatuuLocateError] = useState<string | null>(null);

  const handleKoatuuStartLocate = useCallback(() => {
    setKoatuuLocating(true);
  }, []);

  const handleKoatuuCancelLocate = useCallback(() => {
    setKoatuuLocating(false);
  }, []);

  const handleKoatuuLocateMove = useCallback((latlng: L.LatLng) => {
    setKoatuuLocatePoint(latlng);
  }, []);

  useEffect(() => {
    if (!koatuuLocatePoint) {
      setKoatuuLocateResult(null);
      return;
    }

    const controller = new AbortController();
    setKoatuuLocateLoading(true);
    setKoatuuLocateError(null);

    const url =
      `${KOATUU_BASE}/api/koatuu/nearest/text?lat=${koatuuLocatePoint.lat}&lon=${koatuuLocatePoint.lng}`;

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => setKoatuuLocateResult(text))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setKoatuuLocateError('Не вдалося визначити найближчий пункт');
          setKoatuuLocateResult(null);
        }
      })
      .finally(() => setKoatuuLocateLoading(false));

    return () => controller.abort();
  }, [koatuuLocatePoint]);

  // --- OSRM ---
  const [osrmWaypoints, setOsrmWaypoints] = useState<OsrmWaypoint[]>(() => [
    createWaypoint(),
    createWaypoint(),
  ]);
  const [osrmPickingId, setOsrmPickingId] = useState<string | null>(null);
  const [osrmRoute, setOsrmRoute] = useState<RouteSummary | null>(null);
  const [osrmLoading, setOsrmLoading] = useState(false);
  const [osrmError, setOsrmError] = useState<string | null>(null);

  const handleMapClick = useCallback(
    (latlng: L.LatLng) => {
      if (activeTab === 'koatuu' && koatuuLocating) {
        setKoatuuLocatePoint(latlng);
        setKoatuuLocating(false);
        return;
      }
      if (activeTab !== 'osrm' || !osrmPickingId) return;
      const pickedId = osrmPickingId;
      setOsrmWaypoints((prev) =>
        prev.map((point) => (point.id === pickedId ? { ...point, latlng } : point)),
      );
      setOsrmPickingId(null);
    },
    [activeTab, osrmPickingId, koatuuLocating],
  );

  const handleOsrmPick = useCallback((id: string) => {
    setOsrmPickingId(id);
  }, []);

  const handleOsrmCancelPick = useCallback(() => {
    setOsrmPickingId(null);
  }, []);

  const handleOsrmAddPoint = useCallback((insertIndex: number) => {
    setOsrmWaypoints((prev) => [
      ...prev.slice(0, insertIndex),
      createWaypoint(),
      ...prev.slice(insertIndex),
    ]);
  }, []);

  const handleOsrmRemovePoint = useCallback((id: string) => {
    setOsrmWaypoints((prev) => (prev.length <= 2 ? prev : prev.filter((p) => p.id !== id)));
    setOsrmPickingId((prev) => (prev === id ? null : prev));
  }, []);

  const handleOsrmReverse = useCallback(() => {
    setOsrmWaypoints((prev) => [...prev].reverse());
  }, []);

  const handleOsrmMove = useCallback((id: string, latlng: L.LatLng) => {
    setOsrmWaypoints((prev) =>
      prev.map((point) => (point.id === id ? { ...point, latlng } : point)),
    );
  }, []);

  const handleOsrmClear = useCallback(() => {
    setOsrmWaypoints([createWaypoint(), createWaypoint()]);
    setOsrmPickingId(null);
    setOsrmRoute(null);
    setOsrmError(null);
    hasFitRouteRef.current = false;
  }, []);

  const osrmCoordinates = osrmWaypoints
    .map((p) => p.latlng)
    .filter((latlng): latlng is L.LatLng => latlng !== null);
  const osrmReady = osrmCoordinates.length === osrmWaypoints.length && osrmWaypoints.length >= 2;

  // Icons must stay referentially stable while dragging - recreating the
  // icon object every render makes react-leaflet call marker.setIcon()
  // mid-drag, which corrupts Leaflet's drag state and throws.
  const waypointIdsKey = osrmWaypoints.map((p) => p.id).join(',');
  const waypointIcons = useMemo(
    () => osrmWaypoints.map((_, index) => waypointIcon(index, osrmWaypoints.length)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [waypointIdsKey],
  );

  useEffect(() => {
    if (!osrmReady) {
      setOsrmRoute(null);
      return;
    }

    const controller = new AbortController();
    setOsrmLoading(true);
    setOsrmError(null);

    const url =
      `${OSRM_BASE}/route/v1/driving/` +
      osrmCoordinates.map((p) => `${p.lng},${p.lat}`).join(';') +
      `?overview=full&geometries=geojson`;

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const route = data.routes?.[0];
        if (!route) throw new Error('Маршрут не знайдено');
        const coordinates: [number, number][] = route.geometry.coordinates.map(
          ([lon, lat]: [number, number]) => [lat, lon],
        );
        setOsrmRoute({
          distanceMeters: route.distance,
          durationSeconds: route.duration,
          coordinates,
        });
        if (!hasFitRouteRef.current) {
          hasFitRouteRef.current = true;
          mapRef.current?.fitBounds(L.latLngBounds(coordinates), {
            padding: [48, 48],
          });
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setOsrmError('Не вдалося побудувати маршрут');
          setOsrmRoute(null);
        }
      })
      .finally(() => setOsrmLoading(false));

    return () => controller.abort();
    // osrmCoordinates/osrmReady are derived fresh each render from
    // osrmWaypoints, so depending on osrmWaypoints itself avoids re-running
    // on every render while still re-fetching whenever a point changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [osrmWaypoints]);

  return (
    <div className="app-root">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        zoomControl={false}
        className="map-container"
      >
        <TileLayer
          key={tileStyle}
          url={tileUrlTemplate(tileStyle)}
          attribution="&copy; OpenStreetMap contributors"
        />
        <ZoomControl position="bottomright" />
        <MapRef onReady={handleMapReady} />
        <MapClickBridge onClick={handleMapClick} />

        {koatuuSelected && (
          <Marker position={[koatuuSelected.lat, koatuuSelected.lon]}>
            <Popup>
              <strong>{koatuuSelected.name}</strong>
              <br />
              {koatuuSelected.typeLabel}
              {koatuuSelected.districtName ? `, ${koatuuSelected.districtName}` : ''}
              {koatuuSelected.regionName ? `, ${koatuuSelected.regionName}` : ''}
            </Popup>
          </Marker>
        )}

        {koatuuLocatePoint && (
          <Marker
            position={koatuuLocatePoint}
            draggable
            eventHandlers={{
              dragend: (e) => handleKoatuuLocateMove(e.target.getLatLng()),
            }}
          >
            {koatuuLocateResult && <Popup>{koatuuLocateResult}</Popup>}
          </Marker>
        )}

        {osrmWaypoints.map(
          (point, index) =>
            point.latlng && (
              <Marker
                key={point.id}
                position={point.latlng}
                icon={waypointIcons[index]}
                draggable
                eventHandlers={{
                  dragend: (e) => handleOsrmMove(point.id, e.target.getLatLng()),
                }}
              />
            ),
        )}
        {osrmRoute && (
          <Polyline positions={osrmRoute.coordinates} pathOptions={{ color: '#2dd4bf', weight: 5 }} />
        )}
      </MapContainer>

      <Header
        panelOpen={panelOpen}
        onToggle={() => setPanelOpen((open) => !open)}
        apiDocsOpen={apiDocsOpen}
        onToggleApiDocs={() => setApiDocsOpen((open) => !open)}
      />

      {apiDocsOpen && (
        <ApiDocsWindow statuses={statuses} onClose={() => setApiDocsOpen(false)} />
      )}

      {panelOpen && (
        <FloatingPanel statuses={statuses} activeTab={activeTab} onTabChange={setActiveTab}>
          {activeTab === 'osrm' && (
            <OsrmPanel
              enabled={statuses.osrm === 'up'}
              waypoints={osrmWaypoints}
              pickingId={osrmPickingId}
              route={osrmRoute}
              loading={osrmLoading}
              error={osrmError}
              onPick={handleOsrmPick}
              onCancelPick={handleOsrmCancelPick}
              onAddPoint={handleOsrmAddPoint}
              onRemovePoint={handleOsrmRemovePoint}
              onReverse={handleOsrmReverse}
              onClear={handleOsrmClear}
            />
          )}
          {activeTab === 'koatuu' && (
            <KoatuuPanel
              enabled={statuses.koatuu === 'up'}
              selectedId={koatuuSelected?.id ?? null}
              onSelect={handleKoatuuSelect}
              locating={koatuuLocating}
              onStartLocate={handleKoatuuStartLocate}
              onCancelLocate={handleKoatuuCancelLocate}
              locateResult={koatuuLocateResult}
              locateLoading={koatuuLocateLoading}
              locateError={koatuuLocateError}
            />
          )}
          {activeTab === 'tileServer' && (
            <TileServerPanel
              value={tileStyle}
              onChange={setTileStyle}
              enabled={statuses.tileServer === 'up'}
            />
          )}
        </FloatingPanel>
      )}
    </div>
  );
}
