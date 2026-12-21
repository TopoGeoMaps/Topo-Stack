import type L from 'leaflet';

export type ServiceId = 'tileServer' | 'koatuu' | 'osrm';

export type ServiceStatus = 'checking' | 'up' | 'down';

export interface ServiceInfo {
  id: ServiceId;
  name: string;
  port: number;
  status: ServiceStatus;
}

export interface KoatuuItem {
  id: number;
  code: string | null;
  typeLabel: string;
  name: string;
  districtName: string | null;
  regionName: string | null;
  lon: number;
  lat: number;
}

export interface KoatuuSearchResult {
  page: number;
  pageSize: number;
  total: number;
  items: KoatuuItem[];
}

export interface RouteSummary {
  distanceMeters: number;
  durationSeconds: number;
  coordinates: [number, number][];
}

export interface OsrmWaypoint {
  id: string;
  latlng: L.LatLng | null;
}
