import { useEffect, useRef, useState } from 'react';
import { KOATUU_BASE, OSRM_BASE, TILE_SERVER_BASE } from '../config';
import type { ServiceId, ServiceStatus } from '../types';

const POLL_INTERVAL_MS = 5000;
const TIMEOUT_MS = 3000;

async function checkUrl(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

const CHECKS: Record<ServiceId, () => Promise<boolean>> = {
  tileServer: () => checkUrl(`${TILE_SERVER_BASE}/health`),
  koatuu: () => checkUrl(`${KOATUU_BASE}/api/koatuu?query=a&pageSize=1`),
  osrm: () =>
    checkUrl(
      `${OSRM_BASE}/route/v1/driving/30.5,50.45;30.51,50.46?overview=false`,
    ),
};

export function useServiceHealth(): Record<ServiceId, ServiceStatus> {
  const [statuses, setStatuses] = useState<Record<ServiceId, ServiceStatus>>({
    tileServer: 'checking',
    koatuu: 'checking',
    osrm: 'checking',
  });
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    async function runChecks() {
      const ids = Object.keys(CHECKS) as ServiceId[];
      const results = await Promise.all(ids.map((id) => CHECKS[id]()));
      if (!mounted.current) return;
      setStatuses((prev) => {
        const next = { ...prev };
        ids.forEach((id, index) => {
          next[id] = results[index] ? 'up' : 'down';
        });
        return next;
      });
    }

    runChecks();
    const interval = setInterval(runChecks, POLL_INTERVAL_MS);
    return () => {
      mounted.current = false;
      clearInterval(interval);
    };
  }, []);

  return statuses;
}
