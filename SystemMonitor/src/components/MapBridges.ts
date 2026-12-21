import { useEffect } from 'react';
import L from 'leaflet';
import { useMap, useMapEvents } from 'react-leaflet';

/** Hands the live Leaflet map instance up to a parent outside the MapContainer tree. */
export function MapRef({ onReady }: { onReady: (map: L.Map) => void }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
  }, [map, onReady]);
  return null;
}

/** Forwards map clicks to a parent outside the MapContainer tree. */
export function MapClickBridge({
  onClick,
}: {
  onClick: (latlng: L.LatLng) => void;
}) {
  useMapEvents({
    click(e) {
      onClick(e.latlng);
    },
  });
  return null;
}
