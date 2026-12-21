export type WaypointRole = 'start' | 'via' | 'end';

export function waypointRole(index: number, total: number): WaypointRole {
  if (index === 0) return 'start';
  if (index === total - 1) return 'end';
  return 'via';
}

export function waypointColor(index: number, total: number): string {
  const role = waypointRole(index, total);
  return role === 'start' ? '#2dd4bf' : role === 'end' ? '#f87171' : '#fbbf24';
}
