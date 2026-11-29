import { LineupRoleCategory, QuickLineupItem, Side } from '../types/tactix';

export interface OpenLineupsFeedResponse {
  items: QuickLineupItem[];
  count: number;
  fetchedAt?: number;
  cached?: boolean;
  fallback?: boolean;
}

export async function fetchOpenLineupsFeed(): Promise<OpenLineupsFeedResponse> {
  try {
    const res = await fetch('/api/lineups-feed');
    if (!res.ok) {
      return { items: [], count: 0, fallback: true };
    }
    const data = (await res.json()) as Partial<OpenLineupsFeedResponse>;
    const items = Array.isArray(data.items) ? (data.items as QuickLineupItem[]) : [];
    return {
      items,
      count: typeof data.count === 'number' ? data.count : items.length,
      fetchedAt: data.fetchedAt,
      cached: data.cached,
      fallback: data.fallback,
    };
  } catch {
    return { items: [], count: 0, fallback: true };
  }
}

function resolveSideFromFilter(categoryOrSide: 'all' | LineupRoleCategory | Side): Side | null {
  if (categoryOrSide === 'attack' || categoryOrSide === 'execute' || categoryOrSide === 'post-plant') {
    return 'attack';
  }
  if (categoryOrSide === 'defense' || categoryOrSide === 'delay' || categoryOrSide === 'retake') {
    return 'defense';
  }
  return null;
}

function formatCapitalized(val: string): string {
  if (!val) return '';
  if (val.toLowerCase() === 'kayo') return 'KAY/O';
  return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
}

export function buildMetaBotDeepLink(params: {
  mapId: string;
  agentId: string;
  categoryOrSide: 'all' | LineupRoleCategory | Side;
}): string {
  const url = new URL('https://metabot.gg/th_TH/valorant/lineups');
  if (params.mapId !== 'all') {
    url.searchParams.set('map', params.mapId.toLowerCase());
  }
  if (params.agentId !== 'all') {
    url.searchParams.set('agent', params.agentId.toLowerCase());
  }
  const side = resolveSideFromFilter(params.categoryOrSide);
  if (side) {
    url.searchParams.set('side', side);
  }
  return url.toString();
}

export function buildLineupsValorantDeepLink(params: {
  mapId: string;
  agentId: string;
  categoryOrSide: 'all' | LineupRoleCategory | Side;
}): string {
  const url = new URL('https://lineupsvalorant.com/');
  if (params.mapId !== 'all') {
    url.searchParams.set('map', formatCapitalized(params.mapId));
  }
  if (params.agentId !== 'all') {
    url.searchParams.set('agent', formatCapitalized(params.agentId));
  }
  const side = resolveSideFromFilter(params.categoryOrSide);
  if (side) {
    url.searchParams.set('side', side === 'attack' ? 'Attacking' : 'Defending');
  }
  return url.toString();
}
