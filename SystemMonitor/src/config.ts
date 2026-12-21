export const TILE_SERVER_BASE = 'http://localhost:6010';
export const KOATUU_BASE = 'http://localhost:6011';
export const OSRM_BASE = 'http://localhost:6012';

export const DEFAULT_CENTER: [number, number] = [48.3794, 31.1656];
export const DEFAULT_ZOOM = 6;

export interface TileStyle {
  id: string;
  label: string;
}

export const TILE_STYLES: TileStyle[] = [
  { id: 'osm-preview', label: 'OSM preview' },
  { id: 'basic-preview', label: 'Basic' },
  { id: 'dark-preview', label: 'Dark' },
  { id: 'grayscale-preview', label: 'Grayscale' },
  { id: 'openstreetmap', label: 'OpenStreetMap' },
  { id: 'versatiles-colorful', label: 'Versatiles' },
];

export const DEFAULT_TILE_STYLE = TILE_STYLES[0].id;

export function tileUrlTemplate(styleId: string): string {
  return `${TILE_SERVER_BASE}/styles/${styleId}/{z}/{x}/{y}.png`;
}

// Tile covering Kyiv at zoom 10 - gives a recognisable preview instead of
// the near-blank world tile at z/x/y 0/0/0.
const PREVIEW_ZOOM = 10;
const PREVIEW_X = 598;
const PREVIEW_Y = 345;

export function tilePreviewUrl(styleId: string): string {
  return `${TILE_SERVER_BASE}/styles/${styleId}/${PREVIEW_ZOOM}/${PREVIEW_X}/${PREVIEW_Y}.png`;
}
