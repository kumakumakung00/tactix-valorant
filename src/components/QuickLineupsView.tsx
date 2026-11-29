import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ClipboardPaste,
  Crosshair,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  Filter,
  Globe,
  ImagePlus,
  Loader2,
  MapPin,
  Maximize2,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Swords,
  Target,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  COMMON_TARGET_SITES,
  PRESET_QUICK_LINEUPS,
  QUICK_LINEUP_AGENT_IDS,
  QUICK_LINEUP_MAP_IDS,
} from '../data/quickLineups';
import {
  buildLineupsValorantDeepLink,
  buildMetaBotDeepLink,
  fetchOpenLineupsFeed,
} from '../services/lineupsFeed';
import { Agent, LineupRoleCategory, QuickLineupItem, Side, ValorantMap } from '../types/tactix';
import { AgentAvatar } from './AgentAvatar';

const CUSTOM_LINEUPS_STORAGE_KEY = 'tactix:quick-lineups:v1';
const PRESET_PATCHES_STORAGE_KEY = 'tactix:quick-lineup-patches:v1';
const LINEUPS_PER_PAGE = 18;

const CATEGORY_META: Record<
  LineupRoleCategory,
  { label: string; shortLabel: string; side: Side; purpose: string }
> = {
  execute: {
    label: 'ฝั่งบุก (เข้าตีไซท์ - Execute)',
    shortLabel: 'ฝั่งบุก · Execute',
    side: 'attack',
    purpose: 'Execute',
  },
  'post-plant': {
    label: 'ฝั่งบุก (หลังวางสไปค์ - Post-Plant)',
    shortLabel: 'ฝั่งบุก · Post-Plant',
    side: 'attack',
    purpose: 'Post-Plant',
  },
  delay: {
    label: 'ฝั่งรับ (ดักทาง - Delay)',
    shortLabel: 'ฝั่งรับ · Delay',
    side: 'defense',
    purpose: 'Delay',
  },
  retake: {
    label: 'ฝั่งรับ (ยึดคืน - Retake)',
    shortLabel: 'ฝั่งรับ · Retake',
    side: 'defense',
    purpose: 'Retake',
  },
};

interface QuickLineupsViewProps {
  maps: ValorantMap[];
  agents: Agent[];
}

function parseYoutubeTimestamp(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().toLowerCase();
  if (/^\d+$/.test(cleaned)) return Number(cleaned);
  let total = 0;
  const hMatch = cleaned.match(/(\d+)h/);
  const mMatch = cleaned.match(/(\d+)m/);
  const sMatch = cleaned.match(/(\d+)s/);
  if (hMatch) total += Number(hMatch[1]) * 3600;
  if (mMatch) total += Number(mMatch[1]) * 60;
  if (sMatch) total += Number(sMatch[1]);
  return total > 0 ? total : undefined;
}

function parseYoutubeUrl(urlStr: string): { videoId: string; startSec?: number } | null {
  const trimmed = urlStr.trim();
  if (!trimmed) return null;
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(normalized);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = u.pathname.replace(/^\//, '').split('/')[0] ?? '';
    } else if (host.includes('youtube.com')) {
      if (u.pathname.startsWith('/watch')) {
        videoId = u.searchParams.get('v') ?? '';
      } else if (u.pathname.startsWith('/embed/')) {
        videoId = u.pathname.split('/')[2] ?? '';
      } else if (u.pathname.startsWith('/shorts/')) {
        videoId = u.pathname.split('/')[2] ?? '';
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    const startSec =
      parseYoutubeTimestamp(u.searchParams.get('t')) ??
      parseYoutubeTimestamp(u.searchParams.get('start'));

    return { videoId, startSec };
  } catch {
    return null;
  }
}

function resolveLineupYoutubeEmbed(item: QuickLineupItem): {
  videoId: string;
  embedUrl: string;
  startSec: number;
} | null {
  const parsedFromUrl = item.youtubeUrl ? parseYoutubeUrl(item.youtubeUrl) : null;
  const videoId = item.youtubeVideoId ?? parsedFromUrl?.videoId ?? '';
  if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;

  const startSec =
    typeof item.youtubeStartSec === 'number'
      ? item.youtubeStartSec
      : parsedFromUrl?.startSec ?? 0;

  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    loop: '1',
    playlist: videoId,
    rel: '0',
    playsinline: '1',
  });
  if (startSec > 0) {
    params.set('start', String(startSec));
    params.set('end', String(startSec + 15));
  }

  return {
    videoId,
    startSec,
    embedUrl: `https://www.youtube.com/embed/${videoId}?${params.toString()}`,
  };
}

function readAndCompressBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maxW = 1080;
        const maxH = 680;
        let w = img.naturalWidth || maxW;
        let h = img.naturalHeight || maxH;
        const ratio = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * ratio));
        h = Math.max(1, Math.round(h * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(blob);
  });
}

function MiniMapRadar({
  map,
  standX,
  standY,
  landX,
  landY,
  targetLabel,
  compact = false,
  interactiveMode,
  onPickPoint,
}: {
  map: ValorantMap;
  standX: number;
  standY: number;
  landX: number;
  landY: number;
  targetLabel?: string;
  compact?: boolean;
  interactiveMode?: 'stand' | 'land' | null;
  onPickPoint?: (x: number, y: number) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [map.id, map.displayIcon]);

  const useLiveImg = Boolean(map.displayIcon) && !imgFailed;

  const midX = (standX + landX) / 2;
  const midY = (standY + landY) / 2;
  const dx = landX - standX;
  const dy = landY - standY;
  const dist = Math.hypot(dx, dy) || 1;
  const lift = Math.min(14, Math.max(5, dist * 0.2));
  const ctrlX = midX - (dy / dist) * lift * 0.4;
  const ctrlY = midY - lift;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveMode || !onPickPoint) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    onPickPoint(Math.max(4, Math.min(96, x)), Math.max(4, Math.min(96, y)));
  };

  return (
    <div
      onClick={handleClick}
      className={`relative h-full w-full overflow-hidden bg-[#0D121B] select-none ${
        interactiveMode ? 'cursor-crosshair' : ''
      }`}
    >
      {useLiveImg ? (
        <img
          src={map.displayIcon}
          alt={map.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain opacity-95"
          draggable={false}
        />
      ) : (
        <svg viewBox="0 0 600 600" className="h-full w-full">
          <rect width="600" height="600" fill="#0D121B" />
          {map.fallbackGeometry.floors.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#1C2433" />
          ))}
          {map.fallbackGeometry.sites.map((s) => (
            <g key={s.label}>
              <rect
                x={s.x + 4}
                y={s.y + 4}
                width={s.w - 8}
                height={s.h - 8}
                fill="rgba(255, 70, 85, 0.14)"
                stroke="#FF4655"
                strokeDasharray="6 4"
                strokeWidth="1.5"
              />
              <text
                x={s.x + s.w / 2}
                y={s.y + s.h / 2 + 16}
                textAnchor="middle"
                fill="#FF4655"
                className="font-display text-[40px] font-bold"
              >
                {s.label}
              </text>
            </g>
          ))}
        </svg>
      )}

      {/* Trajectory + Stand (Blue) + Land (Red) SVG Overlay */}
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
        {!compact &&
          map.callouts
            .filter((c) => c.group !== 'Atk' && c.group !== 'Def')
            .slice(0, 8)
            .map((c) => (
              <text
                key={c.key}
                x={c.x}
                y={c.y}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="2.3"
                opacity="0.72"
                className="font-sans font-semibold"
                style={{
                  paintOrder: 'stroke',
                  stroke: 'rgba(11, 14, 20, 0.92)',
                  strokeWidth: '0.6',
                }}
              >
                {c.key}
              </text>
            ))}

        {/* Flight Trajectory Arc */}
        <path
          d={`M ${standX} ${standY} Q ${ctrlX} ${ctrlY} ${landX} ${landY}`}
          fill="none"
          stroke="#FBBF24"
          strokeWidth={compact ? '1.3' : '0.85'}
          strokeDasharray={compact ? '2.5 1.8' : '1.8 1.2'}
          opacity="0.95"
        />

        {/* Landing Spot (Red) */}
        <circle
          cx={landX}
          cy={landY}
          r={compact ? 5.8 : 4.2}
          fill="rgba(255, 70, 85, 0.28)"
          stroke="#FF4655"
          strokeWidth={compact ? '0.95' : '0.6'}
        />
        <circle
          cx={landX}
          cy={landY}
          r={compact ? 2.1 : 1.5}
          fill="#FF4655"
          stroke="#FFFFFF"
          strokeWidth="0.4"
        />

        {/* Standing Spot (Blue / Cyan) */}
        <circle
          cx={standX}
          cy={standY}
          r={compact ? 4.4 : 3.4}
          fill="rgba(56, 189, 248, 0.28)"
          stroke="#38BDF8"
          strokeWidth={compact ? '0.9' : '0.6'}
        />
        <circle
          cx={standX}
          cy={standY}
          r={compact ? 1.8 : 1.35}
          fill="#38BDF8"
          stroke="#0B0E14"
          strokeWidth="0.35"
        />

        {!compact && (
          <>
            <text
              x={standX}
              y={Math.max(6, standY - 4.5)}
              textAnchor="middle"
              fill="#7DD3FC"
              fontSize="2.8"
              fontWeight="bold"
              style={{
                paintOrder: 'stroke',
                stroke: 'rgba(11, 14, 20, 0.95)',
                strokeWidth: '0.75',
              }}
            >
              จุดยืน
            </text>
            <text
              x={landX}
              y={Math.min(96, landY + 7.2)}
              textAnchor="middle"
              fill="#FECDD3"
              fontSize="2.8"
              fontWeight="bold"
              style={{
                paintOrder: 'stroke',
                stroke: 'rgba(11, 14, 20, 0.95)',
                strokeWidth: '0.75',
              }}
            >
              {targetLabel ? `จุดตก: ${targetLabel}` : 'จุดตก'}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

export function QuickLineupsView({ maps, agents }: QuickLineupsViewProps) {
  const standardMaps = useMemo(
    () => maps.filter((m) => m.category !== 'tdm'),
    [maps]
  );

  const mapById = useMemo(() => {
    const m = new Map<string, ValorantMap>();
    standardMaps.forEach((item) => m.set(item.id, item));
    return m;
  }, [standardMaps]);

  const agentById = useMemo(() => {
    const m = new Map<string, Agent>();
    agents.forEach((item) => m.set(item.id, item));
    return m;
  }, [agents]);

  // Custom lineups + user media overrides for preset lineups persisted in localStorage
  const [customLineups, setCustomLineups] = useState<QuickLineupItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_LINEUPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return (parsed as QuickLineupItem[]).map((item) => ({
            ...item,
            category:
              item.category ??
              (item.side === 'defense'
                ? item.purpose?.toLowerCase().includes('retake')
                  ? 'retake'
                  : 'delay'
                : item.purpose?.toLowerCase().includes('exec')
                ? 'execute'
                : 'post-plant'),
            source: 'custom',
          }));
        }
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [presetPatches, setPresetPatches] = useState<
    Record<string, Partial<QuickLineupItem>>
  >(() => {
    try {
      const raw = localStorage.getItem(PRESET_PATCHES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return parsed as Record<string, Partial<QuickLineupItem>>;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  const [openDbLineups, setOpenDbLineups] = useState<QuickLineupItem[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedOffline, setFeedOffline] = useState(false);

  useEffect(() => {
    let active = true;
    setFeedLoading(true);
    fetchOpenLineupsFeed().then((res) => {
      if (!active) return;
      setOpenDbLineups(res.items);
      setFeedOffline(Boolean(res.fallback && res.items.length === 0));
      setFeedLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_LINEUPS_STORAGE_KEY, JSON.stringify(customLineups));
    } catch {
      // Ignore quota errors
    }
  }, [customLineups]);

  useEffect(() => {
    try {
      localStorage.setItem(PRESET_PATCHES_STORAGE_KEY, JSON.stringify(presetPatches));
    } catch {
      // Ignore quota errors
    }
  }, [presetPatches]);

  const allLineups = useMemo(() => {
    const mergedPresets = PRESET_QUICK_LINEUPS.map((preset) => {
      const patch = presetPatches[preset.id];
      return patch ? { ...preset, ...patch, id: preset.id, isCustom: false } : preset;
    });
    const mergedOpenDb = openDbLineups.map((dbItem) => {
      const patch = presetPatches[dbItem.id];
      return patch ? { ...dbItem, ...patch, id: dbItem.id, isCustom: false } : dbItem;
    });
    return [...customLineups, ...mergedPresets, ...mergedOpenDb];
  }, [customLineups, presetPatches, openDbLineups]);

  // Quick Filter States
  const [mapFilter, setMapFilter] = useState<string>('all');
  const [agentFilter, setAgentFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | LineupRoleCategory>('all');
  const [siteFilter, setSiteFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(LINEUPS_PER_PAGE);

  // Toggle video vs image inside Panel 2 per card (default 'image' when screenshot exists so page loads instantly; click switches cleanly to inline looping video)
  const [activeMediaTabById, setActiveMediaTabById] = useState<Record<string, 'video' | 'image'>>({});

  // Builder Modal State (works for both new custom lineups & attaching real screenshot/YouTube to presets or DB entries)
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingIsPreset, setEditingIsPreset] = useState(false);
  const [formMapId, setFormMapId] = useState('ascent');
  const [formAgentId, setFormAgentId] = useState('sova');
  const [formAbility, setFormAbility] = useState('Recon Bolt');
  const [formCategory, setFormCategory] = useState<LineupRoleCategory>('post-plant');
  const [formTargetSite, setFormTargetSite] = useState('A Default');
  const [formStandingLabel, setFormStandingLabel] = useState('');
  const [formAimLabel, setFormAimLabel] = useState('');
  const [formAimDetail, setFormAimDetail] = useState('');
  const [formHudCue, setFormHudCue] = useState('');
  const [formThrowMethod, setFormThrowMethod] = useState('กดยิงคลิกซ้ายธรรมดา');
  const [formFlightSec, setFormFlightSec] = useState('');
  const [formStandX, setFormStandX] = useState(55);
  const [formStandY, setFormStandY] = useState(70);
  const [formLandX, setFormLandX] = useState(35);
  const [formLandY, setFormLandY] = useState(20);
  const [pinMode, setPinMode] = useState<'stand' | 'land'>('stand');
  const [formStandingImg, setFormStandingImg] = useState('');
  const [formAimImg, setFormAimImg] = useState('');
  const [formYoutubeUrl, setFormYoutubeUrl] = useState('');
  const [formYoutubeStart, setFormYoutubeStart] = useState('');
  const [pasteTargetSlot, setPasteTargetSlot] = useState<'stand' | 'aim'>('aim');
  const [imgUploading, setImgUploading] = useState<'stand' | 'aim' | null>(null);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);

  // Lightbox Zoom / Video Modal
  const [lightboxData, setLightboxData] = useState<{
    title: string;
    subtitle: string;
    imageUrl?: string;
    youtubeEmbedUrl?: string;
    lineup?: QuickLineupItem;
  } | null>(null);

  const availableTargetSites = useMemo(() => {
    const relevant = allLineups.filter((l) => {
      if (mapFilter !== 'all' && l.mapId !== mapFilter) return false;
      if (agentFilter !== 'all' && l.agentId !== agentFilter) return false;
      if (categoryFilter !== 'all' && l.category !== categoryFilter) return false;
      return true;
    });
    const counts = new Map<string, number>();
    relevant.forEach((l) => {
      counts.set(l.targetSite, (counts.get(l.targetSite) ?? 0) + 1);
    });
    const ordered = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([site]) => site)
      .slice(0, 12);
    if (ordered.length === 0) {
      return [...COMMON_TARGET_SITES];
    }
    return ordered;
  }, [allLineups, mapFilter, agentFilter, categoryFilter]);

  useEffect(() => {
    if (siteFilter !== 'all' && !availableTargetSites.includes(siteFilter)) {
      setSiteFilter('all');
    }
  }, [availableTargetSites, siteFilter]);

  useEffect(() => {
    setVisibleCount(LINEUPS_PER_PAGE);
  }, [mapFilter, agentFilter, categoryFilter, siteFilter, searchQuery]);

  const filteredLineups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLineups.filter((item) => {
      if (mapFilter !== 'all' && item.mapId !== mapFilter) return false;
      if (agentFilter !== 'all' && item.agentId !== agentFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (siteFilter !== 'all' && item.targetSite !== siteFilter) return false;
      if (q) {
        const mapName = mapById.get(item.mapId)?.name.toLowerCase() ?? item.mapId;
        const agentName = agentById.get(item.agentId)?.name.toLowerCase() ?? item.agentId;
        const tagsStr = item.tags?.join(' ').toLowerCase() ?? '';
        const hay = `${mapName} ${agentName} ${item.abilityName} ${item.targetSite} ${item.standingLabel} ${item.aimLabel} ${item.aimDetail ?? ''} ${item.throwMethod} ${item.purpose} ${tagsStr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allLineups, mapFilter, agentFilter, categoryFilter, siteFilter, searchQuery, mapById, agentById]);

  const displayedLineups = useMemo(
    () => filteredLineups.slice(0, visibleCount),
    [filteredLineups, visibleCount]
  );

  const hasActiveFilters =
    mapFilter !== 'all' ||
    agentFilter !== 'all' ||
    categoryFilter !== 'all' ||
    siteFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setMapFilter('all');
    setAgentFilter('all');
    setCategoryFilter('all');
    setSiteFilter('all');
    setSearchQuery('');
  };

  const featuredMaps = useMemo(() => {
    const ordered: ValorantMap[] = [];
    for (const id of QUICK_LINEUP_MAP_IDS) {
      const m = mapById.get(id);
      if (m) ordered.push(m);
    }
    for (const l of allLineups) {
      const m = mapById.get(l.mapId);
      if (m && !ordered.some((o) => o.id === m.id)) ordered.push(m);
    }
    return ordered;
  }, [mapById, allLineups]);

  const featuredAgents = useMemo(() => {
    const ordered: Agent[] = [];
    for (const id of QUICK_LINEUP_AGENT_IDS) {
      const ag = agentById.get(id);
      if (ag) ordered.push(ag);
    }
    for (const l of allLineups) {
      const ag = agentById.get(l.agentId);
      if (ag && !ordered.some((o) => o.id === ag.id)) ordered.push(ag);
    }
    return ordered;
  }, [agentById, allLineups]);

  const metaBotDeepLink = useMemo(
    () =>
      buildMetaBotDeepLink({
        mapId: mapFilter,
        agentId: agentFilter,
        categoryOrSide: categoryFilter,
      }),
    [mapFilter, agentFilter, categoryFilter]
  );

  const lineupsValorantDeepLink = useMemo(
    () =>
      buildLineupsValorantDeepLink({
        mapId: mapFilter,
        agentId: agentFilter,
        categoryOrSide: categoryFilter,
      }),
    [mapFilter, agentFilter, categoryFilter]
  );

  const activeDeepLinkLabel = useMemo(() => {
    const parts: string[] = [];
    if (mapFilter !== 'all') parts.push(mapById.get(mapFilter)?.name ?? mapFilter);
    if (agentFilter !== 'all') parts.push(agentById.get(agentFilter)?.name ?? agentFilter);
    if (categoryFilter !== 'all') parts.push(CATEGORY_META[categoryFilter].shortLabel);
    return parts.length > 0 ? parts.join(' · ') : 'ทุกแผนที่ · ทุก Agent';
  }, [mapFilter, agentFilter, categoryFilter, mapById, agentById]);

  const openCreateModal = () => {
    setEditingId(null);
    setEditingIsPreset(false);
    const initialMap = mapFilter !== 'all' ? mapFilter : 'ascent';
    const initialAgent = agentFilter !== 'all' ? agentFilter : 'sova';
    const agObj = agentById.get(initialAgent);
    setFormMapId(initialMap);
    setFormAgentId(initialAgent);
    setFormAbility(agObj?.abilities[1]?.name ?? agObj?.abilities[0]?.name ?? 'Recon Bolt');
    setFormCategory(categoryFilter !== 'all' ? categoryFilter : 'post-plant');
    setFormTargetSite(siteFilter !== 'all' ? siteFilter : 'A Default');
    setFormStandingLabel('');
    setFormAimLabel('');
    setFormAimDetail('');
    setFormHudCue('');
    setFormThrowMethod('กดยิงคลิกซ้ายธรรมดา');
    setFormFlightSec('');
    setFormStandX(56);
    setFormStandY(70);
    setFormLandX(36);
    setFormLandY(22);
    setPinMode('stand');
    setFormStandingImg('');
    setFormAimImg('');
    setFormYoutubeUrl('');
    setFormYoutubeStart('');
    setPasteTargetSlot('aim');
    setPasteNotice(null);
    setBuilderOpen(true);
  };

  const openEditModal = (item: QuickLineupItem, isPreset: boolean) => {
    setEditingId(item.id);
    setEditingIsPreset(isPreset);
    setFormMapId(item.mapId);
    setFormAgentId(item.agentId);
    setFormAbility(item.abilityName);
    setFormCategory(item.category);
    setFormTargetSite(item.targetSite);
    setFormStandingLabel(item.standingLabel);
    setFormAimLabel(item.aimLabel);
    setFormAimDetail(item.aimDetail ?? '');
    setFormHudCue(item.hudCue ?? '');
    setFormThrowMethod(item.throwMethod);
    setFormFlightSec(item.flightSec ?? '');
    setFormStandX(item.standX);
    setFormStandY(item.standY);
    setFormLandX(item.landX);
    setFormLandY(item.landY);
    setPinMode('stand');
    setFormStandingImg(item.standingImageUrl ?? '');
    setFormAimImg(item.aimImageUrl ?? '');
    setFormYoutubeUrl(item.youtubeUrl ?? '');
    setFormYoutubeStart(
      typeof item.youtubeStartSec === 'number' ? String(item.youtubeStartSec) : ''
    );
    setPasteTargetSlot('aim');
    setPasteNotice(null);
    setBuilderOpen(true);
  };

  const handleAgentPickInModal = (nextAgentId: string) => {
    setFormAgentId(nextAgentId);
    const ag = agentById.get(nextAgentId);
    if (ag?.abilities?.length) {
      const preferred =
        ag.abilities.find((a) =>
          /recon|snake|incendiary|nanoswarm|mosh|haunt|frag|shock|poison|swarm|seize/i.test(
            a.name
          )
        ) ?? ag.abilities[0];
      setFormAbility(preferred.name);
    }
  };

  const handleImageFileChange = async (
    kind: 'stand' | 'aim',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgUploading(kind);
    try {
      const compressed = await readAndCompressBlob(file);
      if (kind === 'stand') setFormStandingImg(compressed);
      else setFormAimImg(compressed);
    } finally {
      setImgUploading(null);
      e.target.value = '';
    }
  };

  // Handle Ctrl+V paste of screenshots directly into the modal or specific slot
  const handleClipboardPaste = useCallback(
    async (e: React.ClipboardEvent, explicitSlot?: 'stand' | 'aim') => {
      const items = Array.from(e.clipboardData?.items ?? []);
      const imgItem = items.find((it) => it.type.startsWith('image/'));
      if (!imgItem) return;
      const file = imgItem.getAsFile();
      if (!file) return;
      e.preventDefault();
      e.stopPropagation();

      const targetSlot = explicitSlot ?? pasteTargetSlot;
      setImgUploading(targetSlot);
      try {
        const compressed = await readAndCompressBlob(file);
        if (targetSlot === 'stand') {
          setFormStandingImg(compressed);
          setPasteNotice('วางภาพจุดยืน (ภาพที่ 1) จากคลิปบอร์ดเรียบร้อย');
        } else {
          setFormAimImg(compressed);
          setPasteNotice('วางภาพจุดเล็งเป้า (ภาพที่ 2) จากคลิปบอร์ดเรียบร้อย');
        }
      } finally {
        setImgUploading(null);
      }
    },
    [pasteTargetSlot]
  );

  const handleYoutubeUrlChange = (val: string) => {
    setFormYoutubeUrl(val);
    const parsed = parseYoutubeUrl(val);
    if (parsed && typeof parsed.startSec === 'number' && !formYoutubeStart) {
      setFormYoutubeStart(String(parsed.startSec));
    }
  };

  const parsedModalYoutube = useMemo(() => {
    const parsed = parseYoutubeUrl(formYoutubeUrl);
    if (!parsed) return null;
    const secNum = Number(formYoutubeStart);
    const startSec =
      formYoutubeStart.trim() !== '' && Number.isFinite(secNum) && secNum >= 0
        ? Math.floor(secNum)
        : parsed.startSec ?? 0;
    return { videoId: parsed.videoId, startSec };
  }, [formYoutubeUrl, formYoutubeStart]);

  const handleSaveLineup = (e: React.FormEvent) => {
    e.preventDefault();
    const standText = formStandingLabel.trim() || 'จุดยืนที่บันทึกไว้';
    const aimText = formAimLabel.trim() || 'จุดอ้างอิงที่บันทึกไว้';
    const throwText = formThrowMethod.trim() || 'กดยิงคลิกซ้ายธรรมดา';
    const siteText = formTargetSite.trim() || 'A Default';
    const startSecNum = Number(formYoutubeStart);
    const cleanStartSec =
      formYoutubeStart.trim() !== '' && Number.isFinite(startSecNum) && startSecNum >= 0
        ? Math.floor(startSecNum)
        : parsedModalYoutube?.startSec;

    if (editingIsPreset && editingId) {
      setPresetPatches((prev) => ({
        ...prev,
        [editingId]: {
          standingLabel: standText,
          aimLabel: aimText,
          aimDetail: formAimDetail.trim() || undefined,
          hudCue: formHudCue.trim() || undefined,
          throwMethod: throwText,
          summaryLine: `${standText} -> ${aimText} -> ${throwText}`,
          standX: formStandX,
          standY: formStandY,
          landX: formLandX,
          landY: formLandY,
          standingImageUrl: formStandingImg.trim() || undefined,
          aimImageUrl: formAimImg.trim() || undefined,
          youtubeUrl: formYoutubeUrl.trim() || undefined,
          youtubeVideoId: parsedModalYoutube?.videoId,
          youtubeStartSec: cleanStartSec,
        },
      }));
      setBuilderOpen(false);
      return;
    }

    const catMeta = CATEGORY_META[formCategory];
    const newItem: QuickLineupItem = {
      id: editingId ?? `custom-lineup-${Date.now().toString(36)}`,
      mapId: formMapId,
      agentId: formAgentId,
      abilityName: formAbility.trim() || 'Utility',
      side: catMeta.side,
      category: formCategory,
      purpose: catMeta.purpose,
      targetSite: siteText,
      standingLabel: standText,
      aimLabel: aimText,
      aimDetail: formAimDetail.trim() || undefined,
      hudCue: formHudCue.trim() || undefined,
      throwMethod: throwText,
      summaryLine: `${standText} -> ${aimText} -> ${throwText}`,
      flightSec: formFlightSec.trim() || undefined,
      standX: formStandX,
      standY: formStandY,
      landX: formLandX,
      landY: formLandY,
      standingImageUrl: formStandingImg.trim() || undefined,
      aimImageUrl: formAimImg.trim() || undefined,
      youtubeUrl: formYoutubeUrl.trim() || undefined,
      youtubeVideoId: parsedModalYoutube?.videoId,
      youtubeStartSec: cleanStartSec,
      source: 'custom',
      isCustom: true,
      createdAt: Date.now(),
    };

    setCustomLineups((prev) => {
      if (editingId) {
        return prev.map((it) => (it.id === editingId ? newItem : it));
      }
      return [newItem, ...prev];
    });
    setBuilderOpen(false);
  };

  const handleDeleteCustomLineup = useCallback((id: string) => {
    setCustomLineups((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleResetPresetPatch = useCallback((id: string) => {
    setPresetPatches((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const builderMap = mapById.get(formMapId) ?? standardMaps[0];
  const builderAgent = agentById.get(formAgentId);

  return (
    <div className="scrollbar-thin h-full w-full overflow-y-auto bg-[#0B0E14] text-[#F1F5F9]">
      <div className="mx-auto max-w-7xl space-y-4 p-4 lg:p-5">
        {/* Quick Filter Bar & Header */}
        <section className="border border-[#263145] bg-[#111620] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263145] pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]">
                <Crosshair className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-lg font-bold tracking-wide text-[#F1F5F9] sm:text-xl">
                    คลังสูตร Lineup (Quick Lineups)
                  </h1>
                  <span className="font-mono-tabular flex items-center gap-1.5 border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-2 py-0.5 text-[11px] font-bold text-[#FBBF24]">
                    {feedLoading ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        กำลังซิงค์ฐานข้อมูลเปิด...
                      </>
                    ) : (
                      <>
                        <Database className="h-3 w-3" />
                        {allLineups.length} สูตรจริง · VCT + Open DB
                      </>
                    )}
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  ดึงสูตรพร้อมสกรีนช็อตจริงจากฐานข้อมูลเปิดและเล่นคลิปสั้น YouTube Loop ภายในเว็บทันที ไม่ต้องสลับแท็บ
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex items-center gap-1.5 border border-[#263145] bg-[#0B0E14] px-3 py-2 text-xs font-semibold text-[#94A3B8] hover:border-[#475569] hover:text-[#F1F5F9]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  ล้างตัวกรอง
                </button>
              )}
              <button
                type="button"
                onClick={openCreateModal}
                className="clip-angle-sm flex items-center gap-2 bg-[#FF4655] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E03545] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                + เพิ่มสูตร Lineup ใหม่
              </button>
            </div>
          </div>

          {/* Quick Filter Grid */}
          <div className="space-y-2.5 text-xs">
            {/* Row 1: Map + Search */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 pr-1 text-[11px] font-bold text-[#94A3B8]">
                  <MapPin className="h-3.5 w-3.5 text-[#FF4655]" />
                  แผนที่:
                </span>
                <button
                  type="button"
                  onClick={() => setMapFilter('all')}
                  className={`border px-2.5 py-1 font-semibold transition-colors ${
                    mapFilter === 'all'
                      ? 'border-[#FF4655] bg-[#FF4655]/18 text-[#F1F5F9]'
                      : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  ทุกแผนที่
                </button>
                {featuredMaps.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMapFilter(m.id)}
                    className={`border px-2.5 py-1 font-semibold transition-colors ${
                      mapFilter === m.id
                        ? 'border-[#FF4655] bg-[#FF4655]/18 text-[#F1F5F9]'
                        : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาเช่น Recon, Default, B..."
                  className="w-full border border-[#263145] bg-[#0B0E14] py-1.5 pl-8 pr-3 text-xs text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D3EE] focus:outline-none"
                />
              </div>
            </div>

            {/* Row 2: Popular Agents */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 pr-1 text-[11px] font-bold text-[#94A3B8]">
                <Filter className="h-3.5 w-3.5 text-[#22D3EE]" />
                Agent:
              </span>
              <button
                type="button"
                onClick={() => setAgentFilter('all')}
                className={`border px-2.5 py-1 font-semibold transition-colors ${
                  agentFilter === 'all'
                    ? 'border-[#22D3EE] bg-[#22D3EE]/18 text-[#22D3EE]'
                    : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                }`}
              >
                ทุกตัวละคร
              </button>
              {featuredAgents.map((ag) => {
                const active = agentFilter === ag.id;
                return (
                  <button
                    key={ag.id}
                    type="button"
                    onClick={() => setAgentFilter(ag.id)}
                    className={`flex items-center gap-1.5 border px-2 py-0.5 font-semibold transition-colors ${
                      active
                        ? 'border-[#22D3EE] bg-[#22D3EE]/18 text-[#F1F5F9]'
                        : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    <AgentAvatar agent={ag} size="sm" />
                    <span>{ag.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Row 3: Granular 4-Subcategory Side/Role Filter */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#263145]/70 pt-2.5">
              <span className="pr-1 text-[11px] font-bold text-[#94A3B8]">หมวดหมู่ (ฝั่ง/บทบาท):</span>
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`border px-2.5 py-1 font-semibold transition-colors ${
                  categoryFilter === 'all'
                    ? 'border-[#F1F5F9]/50 bg-[#1E293B] text-white'
                    : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                }`}
              >
                ทั้งหมด
              </button>
              {(['execute', 'post-plant', 'delay', 'retake'] as LineupRoleCategory[]).map((cat) => {
                const meta = CATEGORY_META[cat];
                const isAtk = meta.side === 'attack';
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`flex items-center gap-1.5 border px-2.5 py-1 font-semibold transition-colors ${
                      active
                        ? isAtk
                          ? 'border-[#FF4655] bg-[#FF4655]/18 text-[#FECDD3]'
                          : 'border-[#22D3EE] bg-[#22D3EE]/18 text-[#CFFAFE]'
                        : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {isAtk ? <Swords className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
                    {meta.label}
                  </button>
                );
              })}
            </div>

            {/* Row 4: Target Site */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 pr-1 text-[11px] font-bold text-[#94A3B8]">
                <Target className="h-3.5 w-3.5 text-[#34D399]" />
                จุดเป้าหมาย:
              </span>
              <button
                type="button"
                onClick={() => setSiteFilter('all')}
                className={`border px-2 py-1 text-[11px] font-semibold transition-colors ${
                  siteFilter === 'all'
                    ? 'border-[#34D399] bg-[#34D399]/18 text-[#A7F3D0]'
                    : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                }`}
              >
                ทุกจุด
              </button>
              {availableTargetSites.map((site) => (
                <button
                  key={site}
                  type="button"
                  onClick={() => setSiteFilter(site)}
                  className={`border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    siteFilter === site
                      ? 'border-[#34D399] bg-[#34D399]/18 text-[#A7F3D0]'
                      : 'border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {site}
                </button>
              ))}
            </div>
          </div>

          {/* World Database Deep-Link Integration Bar (1,700+ Verified Clips) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#263145] bg-[#0D131D] px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <Globe className="h-4 w-4 shrink-0 text-[#22D3EE]" />
              <div className="min-w-0">
                <span className="font-bold text-[#F1F5F9]">
                  ค้นหาสูตรเพิ่มเติมจากฐานข้อมูลโลก (1,700+ สูตร)
                </span>
                <span className="ml-2 text-[11px] text-[#94A3B8]">
                  ล็อกตัวกรองอัตโนมัติ: <strong className="text-[#22D3EE]">{activeDeepLinkLabel}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={metaBotDeepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 border border-[#FF4655]/50 bg-[#FF4655]/15 px-3 py-1.5 text-[11px] font-bold text-[#FECDD3] transition-colors hover:bg-[#FF4655]/25"
              >
                <span>เปิดใน MetaBot.GG</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={lineupsValorantDeepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 border border-[#22D3EE]/45 bg-[#22D3EE]/12 px-3 py-1.5 text-[11px] font-bold text-[#CFFAFE] transition-colors hover:bg-[#22D3EE]/22"
              >
                <span>เปิดใน LineupsValorant</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </section>

        {/* Results Count Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <span>
            แสดงผล{' '}
            <strong className="font-mono-tabular text-[#F1F5F9]">{displayedLineups.length}</strong> จาก{' '}
            <strong className="font-mono-tabular text-[#F1F5F9]">{filteredLineups.length}</strong> สูตรที่ตรงตัวกรอง
            {' '}(คลังรวม {allLineups.length} สูตร{feedOffline ? ' · โหมดออฟไลน์' : ''})
          </span>
          <span className="font-mono-tabular text-[11px]">
            สูตรส่วนตัวที่บันทึกไว้: {customLineups.length} สูตร
          </span>
        </div>

        {/* Empty State */}
        {filteredLineups.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-[#263145] bg-[#111620] p-10 text-center">
            <Eye className="h-8 w-8 text-[#64748B]" />
            <div className="space-y-1">
              <div className="text-sm font-bold text-[#F1F5F9]">
                ไม่พบสูตร Lineup ที่ตรงกับตัวกรองในชุดปัจจุบัน
              </div>
              <p className="text-xs text-[#94A3B8]">
                ลองล้างตัวกรอง, กดเพิ่มสูตรส่วนตัว หรือเปิดดูในฐานข้อมูลโลก (1,700+ สูตร) ที่ล็อกตัวกรองให้แล้วด้านบน
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="border border-[#263145] bg-[#0B0E14] px-4 py-2 text-xs font-semibold text-[#CBD5E1] hover:text-white"
              >
                แสดงทั้งหมด
              </button>
              <a
                href={metaBotDeepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 border border-[#22D3EE]/45 bg-[#22D3EE]/12 px-4 py-2 text-xs font-bold text-[#22D3EE]"
              >
                ค้นหาใน MetaBot.GG ({activeDeepLinkLabel})
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={openCreateModal}
                className="bg-[#FF4655] px-4 py-2 text-xs font-bold text-white hover:bg-[#E03545]"
              >
                + เพิ่มสูตรสำหรับจุดนี้
              </button>
            </div>
          </div>
        ) : (
          /* Split-View Lineup Cards */
          <div className="space-y-4">
            {displayedLineups.map((item) => {
              const mapObj = mapById.get(item.mapId) ?? standardMaps[0];
              const agObj = agentById.get(item.agentId);
              const isAttack = item.side === 'attack';
              const ytInfo = resolveLineupYoutubeEmbed(item);
              const hasPatchedPreset = !item.isCustom && Boolean(presetPatches[item.id]);

              // When both screenshot and video exist, show instant screenshot by default and play looping video inline on click;
              // when only video exists without screenshot, play inline video immediately.
              const preferredTab =
                activeMediaTabById[item.id] ?? (item.aimImageUrl ? 'image' : ytInfo ? 'video' : 'image');
              const showingVideo = Boolean(ytInfo) && preferredTab === 'video';
              const showingAimImage = Boolean(item.aimImageUrl) && !showingVideo;

              return (
                <article
                  key={item.id}
                  className="border border-[#263145] bg-[#111620] transition-colors hover:border-[#3B4B66]"
                >
                  {/* Card Top Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263145] bg-[#151C28] px-4 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {agObj && <AgentAvatar agent={agObj} size="sm" />}
                      <span className="font-display text-sm font-bold text-[#F1F5F9]">
                        {agObj?.name ?? item.agentId} · {item.abilityName}
                      </span>
                      <span className="border border-[#263145] bg-[#0B0E14] px-2 py-0.5 text-[11px] font-bold text-[#F1F5F9]">
                        {mapObj?.name ?? item.mapId}
                      </span>
                      <span
                        className={`border px-2 py-0.5 text-[11px] font-bold ${
                          isAttack
                            ? 'border-[#FF4655]/50 bg-[#FF4655]/15 text-[#FECDD3]'
                            : 'border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#CFFAFE]'
                        }`}
                      >
                        {CATEGORY_META[item.category]?.shortLabel ?? `${isAttack ? 'ฝั่งบุก' : 'ฝั่งรับ'} · ${item.purpose}`}
                      </span>
                      <span className="border border-[#34D399]/50 bg-[#34D399]/15 px-2 py-0.5 text-[11px] font-bold text-[#A7F3D0]">
                        จุดตก: {item.targetSite}
                      </span>
                      {item.flightSec && (
                        <span className="font-mono-tabular text-[11px] text-[#94A3B8]">
                          ลอย {item.flightSec}
                        </span>
                      )}
                      {item.isCustom ? (
                        <span className="border border-[#FBBF24]/50 bg-[#FBBF24]/15 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                          สูตรของฉัน
                        </span>
                      ) : item.source === 'open-db' ? (
                        <span className="border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-2 py-0.5 text-[10px] font-semibold text-[#7DD3FC]">
                          Open DB
                        </span>
                      ) : (
                        <span className="border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-2 py-0.5 text-[10px] font-semibold text-[#FDE68A]">
                          VCT Preset
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {ytInfo && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMediaTabById((prev) => ({
                              ...prev,
                              [item.id]: showingVideo ? 'image' : 'video',
                            }))
                          }
                          className={`flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            showingVideo
                              ? 'border-[#22D3EE]/50 bg-[#22D3EE]/18 text-[#CFFAFE]'
                              : 'border-[#FF4655]/50 bg-[#FF4655]/15 text-[#FECDD3] hover:bg-[#FF4655]/25'
                          }`}
                        >
                          <Play className="h-3 w-3 fill-current" />
                          {showingVideo ? 'กลับไปดูรูปจุดเล็ง' : 'เล่นคลิปสั้นในช่อง (Loop)'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditModal(item, !item.isCustom)}
                        className="flex items-center gap-1 border border-[#263145] bg-[#0B0E14] px-2.5 py-1 text-[11px] font-semibold text-[#CBD5E1] hover:border-[#22D3EE] hover:text-[#22D3EE]"
                      >
                        <Edit3 className="h-3 w-3" />
                        {item.isCustom ? 'แก้ไข' : 'แนบภาพ/คลิป'}
                      </button>

                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomLineup(item.id)}
                          className="flex items-center gap-1 border border-[#F87171]/40 bg-[#F87171]/10 px-2.5 py-1 text-[11px] font-semibold text-[#F87171] hover:bg-[#F87171]/20"
                        >
                          <Trash2 className="h-3 w-3" />
                          ลบ
                        </button>
                      )}
                      {hasPatchedPreset && (
                        <button
                          type="button"
                          onClick={() => handleResetPresetPatch(item.id)}
                          title="คืนค่าสูตรมาตรฐาน"
                          className="border border-[#263145] bg-[#0B0E14] px-2 py-1 text-[10px] text-[#94A3B8] hover:text-white"
                        >
                          รีเซ็ต
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 2-Column Split-View Visuals */}
                  <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
                    {/* Left Panel: Standing Position (Real In-Game Screenshot + 2D Minimap) */}
                    <div className="flex flex-col border border-[#263145] bg-[#0B0E14]">
                      <div className="flex items-center justify-between gap-2 border-b border-[#263145] px-3 py-1.5 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold text-[#38BDF8] shrink-0">
                            1. จุดยืน (Standing Position)
                          </span>
                          <span className="hidden sm:inline text-[10px] text-[#94A3B8] truncate">
                            ฟ้า = จุดยืน · แดง = จุดตก
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {item.landingImageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxData({
                                  title: `${agObj?.name ?? item.agentId} · ภาพจุดตกจริง (${item.targetSite})`,
                                  subtitle: item.aimLabel,
                                  imageUrl: item.landingImageUrl,
                                })
                              }
                              className="text-[11px] font-semibold text-[#34D399] hover:underline"
                            >
                              ดูภาพจุดตก
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxData({
                                title: `${agObj?.name ?? item.agentId} · จุดยืน (${mapObj?.name ?? item.mapId})`,
                                subtitle: item.standingLabel,
                                imageUrl: item.standingImageUrl,
                                lineup: item,
                              })
                            }
                            className="flex items-center gap-1 text-[11px] text-[#94A3B8] hover:text-[#38BDF8]"
                          >
                            <Maximize2 className="h-3 w-3" />
                            ขยาย
                          </button>
                        </div>
                      </div>

                      <div className="relative h-60 sm:h-64 w-full overflow-hidden">
                        {item.standingImageUrl ? (
                          <div className="grid h-full w-full grid-cols-[1.15fr_0.85fr]">
                            {/* Real In-Game Standing Screenshot */}
                            <div className="relative h-full border-r border-[#263145]">
                              <img
                                src={item.standingImageUrl}
                                alt={`จุดยืน ${item.standingLabel}`}
                                loading="lazy"
                                className="h-full w-full cursor-pointer object-cover"
                                onClick={() =>
                                  setLightboxData({
                                    title: `${agObj?.name ?? item.agentId} · ภาพจุดยืนในเกมจริง`,
                                    subtitle: item.standingLabel,
                                    imageUrl: item.standingImageUrl,
                                  })
                                }
                              />
                              <span className="pointer-events-none absolute left-2 bottom-2 bg-[#0B0E14]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#38BDF8]">
                                ภาพจุดยืนจริง
                              </span>
                            </div>
                            {/* 2D Minimap alongside screenshot */}
                            {mapObj && (
                              <div className="h-full">
                                <MiniMapRadar
                                  map={mapObj}
                                  standX={item.standX}
                                  standY={item.standY}
                                  landX={item.landX}
                                  landY={item.landY}
                                  targetLabel={item.targetSite}
                                />
                              </div>
                            )}
                          </div>
                        ) : mapObj ? (
                          <MiniMapRadar
                            map={mapObj}
                            standX={item.standX}
                            standY={item.standY}
                            landX={item.landX}
                            landY={item.landY}
                            targetLabel={item.targetSite}
                          />
                        ) : null}

                        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-[#0B0E14]/90 to-transparent px-3 py-2 text-[11px] font-semibold text-[#E2E8F0]">
                          {item.standingLabel}
                        </div>
                      </div>
                    </div>

                    {/* Right Panel: Real In-Game Crosshair Aim Spot (Inline Loop YouTube Embed / Real Screenshot / Landmark Reference) */}
                    <div className="flex flex-col border border-[#263145] bg-[#0B0E14]">
                      <div className="flex items-center justify-between gap-2 border-b border-[#263145] px-3 py-1.5 text-xs">
                        <span className="font-bold text-[#FF4655]">
                          2. จุดเล็งเป้า (Crosshair Aim Spot)
                        </span>
                        <div className="flex items-center gap-2">
                          {ytInfo && item.aimImageUrl && (
                            <div className="flex border border-[#263145] bg-[#111620] text-[10px]">
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveMediaTabById((p) => ({ ...p, [item.id]: 'image' }))
                                }
                                className={`px-2 py-0.5 font-semibold ${
                                  !showingVideo ? 'bg-[#22D3EE] text-[#0B0E14]' : 'text-[#94A3B8]'
                                }`}
                              >
                                รูปจุดเล็ง
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveMediaTabById((p) => ({ ...p, [item.id]: 'video' }))
                                }
                                className={`px-2 py-0.5 font-semibold ${
                                  showingVideo ? 'bg-[#FF4655] text-white' : 'text-[#94A3B8]'
                                }`}
                              >
                                คลิป (Loop)
                              </button>
                            </div>
                          )}
                          {(showingAimImage || showingVideo) && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxData({
                                  title: `${agObj?.name ?? item.agentId} · จุดเล็งเป้า (${item.targetSite})`,
                                  subtitle: `${item.aimLabel} — ${item.throwMethod}`,
                                  imageUrl: showingAimImage ? item.aimImageUrl : undefined,
                                  youtubeEmbedUrl: showingVideo && ytInfo ? ytInfo.embedUrl : undefined,
                                })
                              }
                              className="flex items-center gap-1 text-[11px] text-[#94A3B8] hover:text-[#FF4655]"
                            >
                              <Maximize2 className="h-3 w-3" />
                              ขยายเต็มจอ
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="relative h-60 sm:h-64 w-full overflow-hidden">
                        {showingVideo && ytInfo ? (
                          <iframe
                            src={ytInfo.embedUrl}
                            title={`YouTube loop ${agObj?.name ?? item.agentId} ${item.targetSite}`}
                            className="h-full w-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : showingAimImage && item.aimImageUrl ? (
                          <>
                            <img
                              src={item.aimImageUrl}
                              alt={`จุดเล็ง ${item.aimLabel}`}
                              loading="lazy"
                              className="h-full w-full cursor-pointer object-cover"
                              onClick={() =>
                                setLightboxData({
                                  title: `${agObj?.name ?? item.agentId} · จุดเล็งเป้าในเกมจริง`,
                                  subtitle: `${item.aimLabel} — ${item.throwMethod}`,
                                  imageUrl: item.aimImageUrl,
                                })
                              }
                            />
                            {ytInfo && (
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveMediaTabById((p) => ({ ...p, [item.id]: 'video' }))
                                }
                                className="absolute right-2.5 top-2.5 flex items-center gap-1.5 border border-[#FF4655]/70 bg-[#0B0E14]/90 px-2.5 py-1 text-[11px] font-bold text-[#FECDD3] shadow hover:bg-[#FF4655] hover:text-white"
                              >
                                <Play className="h-3 w-3 fill-current" />
                                เล่นคลิปในช่องนี้ (Loop)
                              </button>
                            )}
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/85 to-transparent px-3 pb-2 pt-5 text-[11px] font-semibold text-[#F1F5F9]">
                              {item.aimLabel}
                            </div>
                          </>
                        ) : (
                          /* Clean In-Game Landmark & HUD Alignment Reference Card (Zero Cartoon SVG) */
                          <div className="flex h-full flex-col justify-between bg-[#0E141F] p-4">
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-[#FF4655]">
                                  จุดอ้างอิงในฉากเกมจริง (Landmark Reference)
                                </span>
                                <span className="border border-[#FBBF24]/45 bg-[#FBBF24]/12 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                                  {item.throwMethod}
                                </span>
                              </div>

                              <p className="text-sm font-bold leading-snug text-[#F1F5F9]">
                                {item.aimLabel}
                              </p>

                              {item.aimDetail && (
                                <p className="text-xs leading-relaxed text-[#CBD5E1]">
                                  {item.aimDetail}
                                </p>
                              )}
                            </div>

                            <div className="space-y-2 border-t border-[#263145] pt-2.5">
                              {item.hudCue && (
                                <div className="flex items-center gap-2 bg-[#141C2A] px-2.5 py-1.5 text-[11px] text-[#7DD3FC]">
                                  <Crosshair className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                                  <span className="font-semibold">{item.hudCue}</span>
                                </div>
                              )}

                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={buildMetaBotDeepLink({
                                    mapId: item.mapId,
                                    agentId: item.agentId,
                                    categoryOrSide: item.category,
                                  })}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex flex-1 items-center justify-center gap-1.5 border border-[#FF4655]/50 bg-[#FF4655]/15 px-3 py-1.5 text-[11px] font-bold text-[#FECDD3] transition-colors hover:bg-[#FF4655]/25 whitespace-nowrap"
                                >
                                  <ExternalLink className="h-3 w-3 text-[#FF4655]" />
                                  ดูภาพ/คลิปตรงรุ่นใน MetaBot.GG
                                </a>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(item, !item.isCustom)}
                                  className="flex items-center gap-1.5 border border-[#22D3EE]/45 bg-[#22D3EE]/12 px-3 py-1.5 text-[11px] font-bold text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/22 whitespace-nowrap"
                                >
                                  <ImagePlus className="h-3.5 w-3.5" />
                                  ฝังรูป / คลิป YouTube
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 1-Line Throw Instruction Strip at Bottom */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263145] bg-[#0E131C] px-4 py-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 bg-[#FF4655]/20 px-2 py-0.5 text-[11px] font-bold text-[#FF4655]">
                        วิธีปา
                      </span>
                      <p className="truncate font-semibold text-[#F1F5F9]">
                        {item.summaryLine}
                      </p>
                    </div>
                    <span className="shrink-0 border border-[#FBBF24]/50 bg-[#FBBF24]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FDE68A]">
                      {item.throwMethod}
                    </span>
                  </div>
                </article>
              );
            })}

            {filteredLineups.length > visibleCount && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + LINEUPS_PER_PAGE)}
                  className="flex items-center gap-2 border border-[#22D3EE]/50 bg-[#22D3EE]/12 px-5 py-2.5 text-xs font-bold text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/22"
                >
                  <ChevronDown className="h-4 w-4" />
                  แสดงเพิ่มอีก {Math.min(LINEUPS_PER_PAGE, filteredLineups.length - visibleCount)} สูตร
                  {' '}(เหลืออีก {filteredLineups.length - visibleCount} สูตร)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredLineups.length)}
                  className="border border-[#263145] bg-[#111620] px-4 py-2.5 text-xs font-semibold text-[#CBD5E1] hover:text-white"
                >
                  แสดงทั้งหมด {filteredLineups.length} สูตร
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Custom Lineup Builder / Media Attachment Modal */}
      {builderOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setBuilderOpen(false)}
          onPaste={(e) => void handleClipboardPaste(e)}
        >
          <div
            className="scrollbar-thin max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[#263145] bg-[#111620] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#263145] bg-[#151C28] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#FF4655]" />
                <h2 className="font-display text-base font-bold text-[#F1F5F9]">
                  {editingIsPreset
                    ? 'แนบรูปสกรีนช็อตจริง / คลิป YouTube ให้สูตรนี้'
                    : editingId
                    ? 'แก้ไขสูตร Lineup ส่วนตัว'
                    : 'เพิ่มสูตร Lineup ใหม่ (Custom Lineup Builder)'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="p-1 text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLineup} className="space-y-4 p-5 text-xs">
              {pasteNotice && (
                <div className="border border-[#34D399]/50 bg-[#34D399]/15 px-3 py-2 text-xs font-semibold text-[#A7F3D0]">
                  {pasteNotice}
                </div>
              )}

              {/* Row 1: Map, Agent, Ability, Side */}
              <div className="grid gap-3 sm:grid-cols-4">
                <label className="space-y-1">
                  <span className="font-semibold text-[#94A3B8]">แผนที่ (Map)</span>
                  <select
                    value={formMapId}
                    disabled={editingIsPreset}
                    onChange={(e) => setFormMapId(e.target.value)}
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none disabled:opacity-60"
                  >
                    {standardMaps.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#94A3B8]">Agent</span>
                  <select
                    value={formAgentId}
                    disabled={editingIsPreset}
                    onChange={(e) => handleAgentPickInModal(e.target.value)}
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none disabled:opacity-60"
                  >
                    {agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#94A3B8]">ชื่อสกิล</span>
                  <input
                    type="text"
                    value={formAbility}
                    disabled={editingIsPreset}
                    onChange={(e) => setFormAbility(e.target.value)}
                    placeholder="เช่น Recon Bolt, Snake Bite"
                    required
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none disabled:opacity-60"
                  />
                  {!editingIsPreset && builderAgent?.abilities?.length ? (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {builderAgent.abilities.slice(0, 3).map((ab) => (
                        <button
                          key={ab.name}
                          type="button"
                          onClick={() => setFormAbility(ab.name)}
                          className={`border px-1.5 py-0.5 text-[10px] ${
                            formAbility === ab.name
                              ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                              : 'border-[#263145] text-[#94A3B8]'
                          }`}
                        >
                          {ab.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#94A3B8]">หมวดหมู่ (ฝั่ง &amp; หน้าที่)</span>
                  <select
                    value={formCategory}
                    disabled={editingIsPreset}
                    onChange={(e) => setFormCategory(e.target.value as LineupRoleCategory)}
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none disabled:opacity-60"
                  >
                    {(['execute', 'post-plant', 'delay', 'retake'] as LineupRoleCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Row 2: Target Site, Purpose, Flight Time */}
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[#94A3B8]">จุดเป้าหมาย (Target Site)</span>
                  <input
                    type="text"
                    value={formTargetSite}
                    disabled={editingIsPreset}
                    onChange={(e) => setFormTargetSite(e.target.value)}
                    placeholder="เช่น A Default, A Dice, B Main"
                    required
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none disabled:opacity-60"
                  />
                  {!editingIsPreset && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {COMMON_TARGET_SITES.slice(0, 5).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setFormTargetSite(st)}
                          className="border border-[#263145] bg-[#0B0E14] px-1.5 py-0.5 text-[10px] text-[#94A3B8] hover:text-white"
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#94A3B8]">จุดยืน (Standing)</span>
                  <input
                    type="text"
                    value={formStandingLabel}
                    onChange={(e) => setFormStandingLabel(e.target.value)}
                    placeholder="เช่น ยืนชิดมุมกล่องเขียว A Lobby"
                    required
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#38BDF8] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#94A3B8]">วิธีปา / ชาร์จ / เด้ง</span>
                  <input
                    type="text"
                    value={formThrowMethod}
                    onChange={(e) => setFormThrowMethod(e.target.value)}
                    placeholder="เช่น กดยิงคลิกซ้ายธรรมดา / ชาร์จ 2 ขีด"
                    required
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#FBBF24] focus:outline-none"
                  />
                </label>
              </div>

              {/* Row 3: Aim Label + Detailed Reference + HUD cue */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="font-semibold text-[#FF4655]">จุดเล็งเป้าในเกมจริง (Aim Spot)</span>
                  <input
                    type="text"
                    value={formAimLabel}
                    onChange={(e) => setFormAimLabel(e.target.value)}
                    placeholder="เช่น เล็งมุมขวาบนของป้ายไฟนีออน"
                    required
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#FF4655] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#22D3EE]">วิธีทาบ UI / ระดับชาร์จ (HUD Alignment Cue)</span>
                  <input
                    type="text"
                    value={formHudCue}
                    onChange={(e) => setFormHudCue(e.target.value)}
                    placeholder="เช่น เอาเส้นขีด UI ของสกิลไปทาบกับมุมหลังคา"
                    className="w-full border border-[#263145] bg-[#0B0E14] px-2.5 py-2 text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none"
                  />
                </label>
              </div>

              {/* YouTube Embed Link + Start Seconds */}
              <div className="border border-[#FF4655]/35 bg-[#0B0E14] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-bold text-[#FECDD3]">
                    <Video className="h-4 w-4 text-[#FF4655]" />
                    ฝังคลิป YouTube จุดเล็งในเกมจริง (Embed + วินาทีเริ่มเล่น)
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">
                    รองรับลิงก์ youtube.com, youtu.be และ Shorts พร้อมระบุวินาทีเริ่มเล่นตรงจังหวะเล็ง
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                  <input
                    type="url"
                    value={formYoutubeUrl}
                    onChange={(e) => handleYoutubeUrlChange(e.target.value)}
                    placeholder="วางลิงก์ YouTube เช่น https://www.youtube.com/watch?v=...&t=45s"
                    className="w-full border border-[#263145] bg-[#111620] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#FF4655] focus:outline-none"
                  />
                  <div className="flex items-center">
                    <input
                      type="number"
                      min="0"
                      value={formYoutubeStart}
                      onChange={(e) => setFormYoutubeStart(e.target.value)}
                      placeholder="เริ่มวินาที"
                      className="w-full border border-[#263145] bg-[#111620] px-2.5 py-2 font-mono-tabular text-xs text-[#F1F5F9] focus:border-[#FF4655] focus:outline-none"
                    />
                    <span className="border border-l-0 border-[#263145] bg-[#171E2B] px-2.5 py-2 text-[11px] text-[#94A3B8]">
                      วินาที
                    </span>
                  </div>
                </div>

                {parsedModalYoutube && (
                  <div className="h-48 w-full overflow-hidden border border-[#263145]">
                    <iframe
                      src={`https://www.youtube.com/embed/${parsedModalYoutube.videoId}?start=${parsedModalYoutube.startSec}&rel=0`}
                      title="YouTube preview"
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>

              {/* 2 Image Upload + Ctrl+V Clipboard Paste + URL Inputs */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Image 1: Standing Position */}
                <div
                  tabIndex={0}
                  onFocus={() => setPasteTargetSlot('stand')}
                  onPaste={(e) => void handleClipboardPaste(e, 'stand')}
                  className={`space-y-2 border p-3 outline-none transition-colors ${
                    pasteTargetSlot === 'stand'
                      ? 'border-[#38BDF8] bg-[#0E1624]'
                      : 'border-[#263145] bg-[#0B0E14]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#38BDF8]">ภาพที่ 1: จุดยืน (Standing)</span>
                    <label className="flex cursor-pointer items-center gap-1 border border-[#38BDF8]/50 bg-[#38BDF8]/15 px-2.5 py-1 text-[11px] font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/25">
                      <Upload className="h-3 w-3" />
                      {imgUploading === 'stand' ? 'กำลังย่อ...' : 'อัปโหลดไฟล์'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleImageFileChange('stand', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={formStandingImg.startsWith('data:') ? '' : formStandingImg}
                    onChange={(e) => setFormStandingImg(e.target.value)}
                    placeholder="วาง URL รูปภาพจุดยืน หรือกด Ctrl+V วางภาพ..."
                    className="w-full border border-[#263145] bg-[#111620] px-2.5 py-1.5 text-[11px] text-[#F1F5F9] focus:border-[#38BDF8] focus:outline-none"
                  />
                  {formStandingImg ? (
                    <div className="relative h-36 w-full overflow-hidden border border-[#263145]">
                      <img src={formStandingImg} alt="ตัวอย่างจุดยืน" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormStandingImg('')}
                        className="absolute right-1.5 top-1.5 bg-[#0B0E14]/90 px-2 py-0.5 text-[10px] text-[#F87171]"
                      >
                        ลบรูป
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => setPasteTargetSlot('stand')}
                      className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-[#263145] px-2 text-center text-[11px] text-[#94A3B8] hover:border-[#38BDF8]"
                    >
                      <ClipboardPaste className="h-4 w-4 text-[#38BDF8]" />
                      <span>คลิกช่องนี้แล้วกด Ctrl+V เพื่อวางภาพที่แคปหน้าจอมาได้ทันที</span>
                    </div>
                  )}
                </div>

                {/* Image 2: Crosshair Aim Spot */}
                <div
                  tabIndex={0}
                  onFocus={() => setPasteTargetSlot('aim')}
                  onPaste={(e) => void handleClipboardPaste(e, 'aim')}
                  className={`space-y-2 border p-3 outline-none transition-colors ${
                    pasteTargetSlot === 'aim'
                      ? 'border-[#FF4655] bg-[#191016]'
                      : 'border-[#263145] bg-[#0B0E14]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#FF4655]">ภาพที่ 2: จุดเล็งเป้า (Aim Spot)</span>
                    <label className="flex cursor-pointer items-center gap-1 border border-[#FF4655]/50 bg-[#FF4655]/15 px-2.5 py-1 text-[11px] font-bold text-[#FECDD3] hover:bg-[#FF4655]/25">
                      <Upload className="h-3 w-3" />
                      {imgUploading === 'aim' ? 'กำลังย่อ...' : 'อัปโหลดไฟล์'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleImageFileChange('aim', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={formAimImg.startsWith('data:') ? '' : formAimImg}
                    onChange={(e) => setFormAimImg(e.target.value)}
                    placeholder="วาง URL รูปภาพจุดเล็งเป้า หรือกด Ctrl+V วางภาพ..."
                    className="w-full border border-[#263145] bg-[#111620] px-2.5 py-1.5 text-[11px] text-[#F1F5F9] focus:border-[#FF4655] focus:outline-none"
                  />
                  {formAimImg ? (
                    <div className="relative h-36 w-full overflow-hidden border border-[#263145]">
                      <img src={formAimImg} alt="ตัวอย่างจุดเล็ง" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormAimImg('')}
                        className="absolute right-1.5 top-1.5 bg-[#0B0E14]/90 px-2 py-0.5 text-[10px] text-[#F87171]"
                      >
                        ลบรูป
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => setPasteTargetSlot('aim')}
                      className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-[#263145] px-2 text-center text-[11px] text-[#94A3B8] hover:border-[#FF4655]"
                    >
                      <ClipboardPaste className="h-4 w-4 text-[#FF4655]" />
                      <span>คลิกช่องนี้แล้วกด Ctrl+V เพื่อวางภาพที่แคปหน้าจอมาได้ทันที</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Minimap Click-to-Pin Selector */}
              {builderMap && (
                <div className="border border-[#263145] bg-[#0B0E14] p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#CBD5E1]">
                      ปักหมุดจุดยืน (สีฟ้า) และจุดตก (สีแดง) บนแผนที่ 2D
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPinMode('stand')}
                        className={`border px-2.5 py-1 text-[11px] font-bold ${
                          pinMode === 'stand'
                            ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-[#7DD3FC]'
                            : 'border-[#263145] text-[#94A3B8]'
                        }`}
                      >
                        ปักจุดยืน (ฟ้า)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPinMode('land')}
                        className={`border px-2.5 py-1 text-[11px] font-bold ${
                          pinMode === 'land'
                            ? 'border-[#FF4655] bg-[#FF4655]/20 text-[#FECDD3]'
                            : 'border-[#263145] text-[#94A3B8]'
                        }`}
                      >
                        ปักจุดตก (แดง)
                      </button>
                    </div>
                  </div>
                  <div className="mx-auto h-52 w-52 overflow-hidden border border-[#263145]">
                    <MiniMapRadar
                      map={builderMap}
                      standX={formStandX}
                      standY={formStandY}
                      landX={formLandX}
                      landY={formLandY}
                      targetLabel={formTargetSite}
                      interactiveMode={pinMode}
                      onPickPoint={(x, y) => {
                        if (pinMode === 'stand') {
                          setFormStandX(x);
                          setFormStandY(y);
                        } else {
                          setFormLandX(x);
                          setFormLandY(y);
                        }
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-[#263145] pt-3">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="border border-[#263145] bg-[#0B0E14] px-4 py-2 font-semibold text-[#94A3B8] hover:text-white"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="bg-[#FF4655] px-5 py-2 font-bold text-white hover:bg-[#E03545]"
                >
                  {editingIsPreset || editingId
                    ? 'บันทึกการเปลี่ยนแปลงลงเครื่อง'
                    : 'บันทึกสูตร Lineup ลงเครื่อง'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Full Zoom / YouTube Modal */}
      {lightboxData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxData(null)}
        >
          <div
            className="w-full max-w-4xl border border-[#263145] bg-[#111620] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#263145] px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-[#F1F5F9]">{lightboxData.title}</h3>
                <p className="text-xs text-[#94A3B8]">{lightboxData.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxData(null)}
                className="p-1 text-[#94A3B8] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="h-[62vh] w-full bg-[#0B0E14]">
              {lightboxData.youtubeEmbedUrl ? (
                <iframe
                  src={lightboxData.youtubeEmbedUrl}
                  title={lightboxData.title}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : lightboxData.imageUrl ? (
                <img
                  src={lightboxData.imageUrl}
                  alt={lightboxData.title}
                  className="h-full w-full object-contain"
                />
              ) : lightboxData.lineup ? (
                <MiniMapRadar
                  map={mapById.get(lightboxData.lineup.mapId) ?? standardMaps[0]}
                  standX={lightboxData.lineup.standX}
                  standY={lightboxData.lineup.standY}
                  landX={lightboxData.lineup.landX}
                  landY={lightboxData.lineup.landY}
                  targetLabel={lightboxData.lineup.targetSite}
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
