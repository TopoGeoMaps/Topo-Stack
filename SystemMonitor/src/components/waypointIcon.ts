import L from 'leaflet';
import { waypointColor } from '../waypointColors';

export function waypointIcon(index: number, total: number): L.DivIcon {
  const color = waypointColor(index, total);

  return L.divIcon({
    className: 'waypoint-marker',
    html: `<span style="background:${color}">${index + 1}</span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}
