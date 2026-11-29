import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  ChevronDown,
  Clock,
  Coins,
  Compass,
  Copy,
  Crosshair,
  Eye,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Send,
  Shield,
  Swords,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { ROLES_ORDER, ROLE_META } from '../data/valorantFallback';
import { useMapOrientation, ROTATION_TRANSITION } from '../hooks/useMapOrientation';
import {
  Agent,
  AgentRole,
  LiveMatchEconomy,
  LiveMatchProblemId,
  Side,
  ValorantMap,
} from '../types/tactix';
import {
  LIVE_MATCH_ECONOMIES,
  buildEnemyCounterWarnings,
} from '../utils/liveMatchEngine';
import {
  MOMENTUM_META,
  MapZoneMarker,
  MatchMomentum,
  MidRoundPivotId,
  QuickCounterStratResponse,
  buildMidRoundPivots,
  requestLiveCoachAdvice,
} from '../services/liveCoachAi';
import { AgentAvatar } from './AgentAvatar';

export interface LiveMatchState {
  mapId: string;
  side: Side;
  economy: LiveMatchEconomy;
  momentum?: MatchMomentum;
  ourTeam: (string | null)[];
  enemyTeam: (string | null)[];
  problemId?: LiveMatchProblemId | null;
  variation?: 1 | 2 | 3;
  situationText?: string;
  selectedTags?: string[];
}

interface LiveMatchViewProps {
  maps: ValorantMap[];
  agents: Agent[];
  matchState: LiveMatchState;
  boardOurTeam: (string | null)[];
  onChangeMatchState: (updater: (prev: LiveMatchState) => LiveMatchState) => void;
  onResetMatch: () => void;
}

const CORE_ENEMY_BEHAVIOR_TAGS = [
  'ศัตรูชอบดันสวน',
  'ศัตรูชอบซ้อนไซท์',
  'ศัตรูเน้นรีเทค',
];

const EXTRA_TAGS_BY_SIDE: Record<Side, string[]> = {
  attack: [
    'ศัตรูมี Op',
    'ศัตรูชอบตุ๋ยหลัง',
    'ศัตรูวางกับดักหนา',
    'เสียพื้นที่ Mid',
    'แพ้จำนวนคน 4v5',
  ],
  defense: [
    'ศัตรูชอบโถม 5 คน',
    'ศัตรูชอบหลอก Fake',
    'ศัตรูยึด Mid ตลอด',
    'ศัตรูมี Op',
    'แพ้จำนวนคน 4v5',
  ],
};

const BUY_PHASE_DURATION_SEC = 30;

function updateSlot(
  team: (string | null)[],
  slotIndex: number,
  agentId: string | null
): (string | null)[] {
  if (slotIndex < 0 || slotIndex >= 5) return team;
  const next = team.map((id) => (agentId !== null && id === agentId ? null : id));
  next[slotIndex] = agentId;
  return next;
}

export function LiveMatchView({
  maps,
  agents,
  matchState,
  boardOurTeam,
  onChangeMatchState,
  onResetMatch,
}: LiveMatchViewProps) {
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const [showCallouts, setShowCallouts] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);
  const [pickingSlot, setPickingSlot] = useState<{
    team: 'our' | 'enemy';
    index: number;
  } | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerRole, setPickerRole] = useState<AgentRole | 'all'>('all');

  const [coachPlan, setCoachPlan] = useState<QuickCounterStratResponse | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [activePivotId, setActivePivotId] = useState<MidRoundPivotId | null>(null);
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const [siteFilter, setSiteFilter] = useState<string>('all');
  const [copiedVoice, setCopiedVoice] = useState(false);

  // 30-second Buy Phase countdown simulator
  const [buySecondsLeft, setBuySecondsLeft] = useState<number>(BUY_PHASE_DURATION_SEC);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const mapMenuRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const momentum: MatchMomentum = matchState.momentum ?? 'tied';
  const momentumInfo = MOMENTUM_META[momentum];

  const activeMap = useMemo(
    () => maps.find((m) => m.id === matchState.mapId) ?? maps[0],
    [maps, matchState.mapId]
  );

  const {
    rotation,
    displayRotation,
    manualQuarterTurns,
    rotateManually,
    isSideways,
    getCenterOffset,
    counterRotateSvg,
    counterRotateHtml,
  } = useMapOrientation(activeMap.callouts, matchState.side, activeMap.id);

  const agentById = useMemo(() => new Map(agents.map((a) => [a.id, a])), [agents]);
  const standardMaps = useMemo(() => maps.filter((m) => m.category !== 'tdm'), [maps]);
  const tdmMaps = useMemo(() => maps.filter((m) => m.category === 'tdm'), [maps]);

  const situationText = matchState.situationText ?? '';
  const selectedTags = matchState.selectedTags ?? [];

  useEffect(() => {
    setImgFailed(false);
  }, [activeMap.id, activeMap.displayIcon]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setBuySecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!mapMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (mapMenuRef.current && !mapMenuRef.current.contains(e.target as Node)) {
        setMapMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [mapMenuOpen]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize((prev) =>
        prev.width === Math.floor(rect.width) && prev.height === Math.floor(rect.height)
          ? prev
          : { width: Math.floor(rect.width), height: Math.floor(rect.height) }
      );
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activeEconomyMeta = useMemo(
    () =>
      LIVE_MATCH_ECONOMIES.find((e) => e.id === matchState.economy) ?? LIVE_MATCH_ECONOMIES[3],
    [matchState.economy]
  );

  const enemyCounters = useMemo(
    () => buildEnemyCounterWarnings(matchState.enemyTeam, matchState.side, agents),
    [matchState.enemyTeam, matchState.side, agents]
  );

  const filteredPickerAgents = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return agents.filter((a) => {
      if (pickerRole !== 'all' && a.role !== pickerRole) return false;
      if (q && !a.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [agents, pickerRole, pickerSearch]);

  const livePivots = useMemo(() => {
    if (coachPlan?.pivots?.length) return coachPlan.pivots;
    const targetSite = activeMap.sites[0] ? `${activeMap.sites[0]} Site` : 'A Site';
    const altSite = activeMap.sites[1] ? `${activeMap.sites[1]} Site` : 'B Site';
    const midSpot =
      activeMap.callouts.find((c) => c.group.toLowerCase().includes('mid'))?.key ?? 'Mid';
    return buildMidRoundPivots({
      side: matchState.side,
      momentum,
      targetSite,
      altSite,
      midSpot,
    });
  }, [coachPlan, activeMap.sites, activeMap.callouts, matchState.side, momentum]);

  const activePivot = useMemo(
    () => livePivots.find((p) => p.id === activePivotId) ?? null,
    [livePivots, activePivotId]
  );

  const squareSize =
    stageSize.width > 0 && stageSize.height > 0
      ? Math.floor(Math.min(stageSize.width, stageSize.height))
      : 0;

  const mapFit = useMemo(() => {
    const pts = activeMap.callouts;
    if (pts.length === 0 || stageSize.width <= 0 || stageSize.height <= 0 || squareSize <= 0) {
      return { autoScale: 1.08, centerX: 50, centerY: 50 };
    }
    let minX = 100;
    let maxX = 0;
    let minY = 100;
    let maxY = 0;
    for (const c of pts) {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }
    const mapSpanX = Math.max(24, Math.min(100, maxX + 4) - Math.max(0, minX - 4));
    const mapSpanY = Math.max(24, Math.min(100, maxY + 3) - Math.max(0, minY - 4));
    const spanX = isSideways ? mapSpanY : mapSpanX;
    const spanY = isSideways ? mapSpanX : mapSpanY;
    const centerX = Math.min(62, Math.max(38, (minX + maxX) / 2));
    const centerY = Math.min(62, Math.max(38, (minY + maxY) / 2));
    const fitX = stageSize.width / (squareSize * (spanX / 100));
    const fitY = stageSize.height / (squareSize * (spanY / 100));
    const autoScale = Math.min(1.5, Math.max(1.06, Math.min(fitX, fitY)));
    return { autoScale, centerX, centerY };
  }, [activeMap.callouts, stageSize.width, stageSize.height, squareSize, isSideways]);

  const centerOffset = getCenterOffset(mapFit.centerX, mapFit.centerY);

  const useLiveMapImg = !!activeMap.displayIcon && !imgFailed;
  const siteLabels = useMemo(
    () => activeMap.callouts.filter((c) => c.name === 'Site'),
    [activeMap.callouts]
  );

  const handleHalftimeSwap = () => {
    setCoachPlan(null);
    setCoachError(null);
    setActivePivotId(null);
    setActiveZoneId(null);
    setBuySecondsLeft(BUY_PHASE_DURATION_SEC);
    setTimerRunning(false);
    onChangeMatchState((prev) => ({
      ...prev,
      side: prev.side === 'attack' ? 'defense' : 'attack',
      economy: 'pistol',
      selectedTags: [],
    }));
  };

  const handleToggleTag = (tag: string) => {
    onChangeMatchState((prev) => {
      const current = prev.selectedTags ?? [];
      const next = current.includes(tag)
        ? current.filter((t) => t !== tag)
        : [...current, tag];
      return { ...prev, selectedTags: next };
    });
  };

  const handleAskCoach = async () => {
    if (coachLoading) return;
    if (!situationText.trim() && selectedTags.length === 0) {
      setCoachError('กรุณาเลือกพฤติกรรมศัตรู หรือพิมพ์สถานการณ์สั้นๆ ก่อนวิเคราะห์');
      return;
    }

    setCoachLoading(true);
    setCoachError(null);
    setActiveZoneId(null);

    try {
      const ourTeamPayload = matchState.ourTeam
        .map((id, idx) => {
          const ag = id ? agentById.get(id) : undefined;
          if (!ag) return null;
          return {
            slot: idx + 1,
            id: ag.id,
            name: ag.name,
            role: ROLE_META[ag.role].label,
            abilities: ag.abilities.slice(0, 4).map((ab) => ab.name),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const enemyTeamPayload = matchState.enemyTeam
        .map((id) => {
          const ag = id ? agentById.get(id) : undefined;
          if (!ag) return null;
          return { name: ag.name, role: ROLE_META[ag.role].label };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const calloutsPayload = activeMap.callouts.map((c) => ({
        key: c.key,
        group: c.group,
        x: c.x,
        y: c.y,
      }));

      const result = await requestLiveCoachAdvice({
        mapName: activeMap.name,
        sites: activeMap.sites,
        side: matchState.side,
        economy: `${activeEconomyMeta.label} (${activeEconomyMeta.th})`,
        momentum,
        ourTeam: ourTeamPayload,
        enemyTeam: enemyTeamPayload,
        callouts: calloutsPayload,
        situation: situationText.trim(),
        tags: selectedTags,
      });

      setCoachPlan(result);
      setSiteFilter('all');
      setBuySecondsLeft(BUY_PHASE_DURATION_SEC);
      setTimerRunning(true);
    } catch (err) {
      setCoachError(
        err instanceof Error ? err.message : 'ไม่สามารถวิเคราะห์แผนแก้เกมได้ในขณะนี้'
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const handleCopyVoiceScript = async () => {
    if (!coachPlan?.iglVoiceCallout) return;
    try {
      await navigator.clipboard.writeText(coachPlan.iglVoiceCallout);
      setCopiedVoice(true);
      window.setTimeout(() => setCopiedVoice(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const canCopyBoardTeam = boardOurTeam.some(Boolean);
  const allBehaviorTags = [...CORE_ENEMY_BEHAVIOR_TAGS, ...EXTRA_TAGS_BY_SIDE[matchState.side]];
  const ourPickedCount = matchState.ourTeam.filter(Boolean).length;
  const zones: MapZoneMarker[] = coachPlan?.zones ?? [];

  const availableSiteFilters = useMemo(() => {
    const order = activeMap.sites.includes('TDM')
      ? ['LEFT', 'MID', 'RIGHT']
      : [...activeMap.sites, 'Mid'];
    const present = new Set(zones.map((z) => z.site));
    return order.filter((s) => present.has(s));
  }, [activeMap.sites, zones]);

  const visibleZones = useMemo(() => {
    if (siteFilter === 'all') return zones;
    return zones.filter((z) => z.site === siteFilter);
  }, [zones, siteFilter]);

  // Compute screen-space label placement ('bottom' | 'top' | 'right' | 'left') so labels never collide at any map rotation
  const badgePlacementById = useMemo(() => {
    type Placement = 'bottom' | 'top' | 'right' | 'left';
    const placements = new Map<string, Placement>();
    if (visibleZones.length === 0) return placements;

    const rad = (displayRotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const toScreen = (x: number, y: number) => {
      const dx = x - 50;
      const dy = y - 50;
      return {
        sx: 50 + dx * cos - dy * sin,
        sy: 50 + dx * sin + dy * cos,
      };
    };

    const items = visibleZones
      .map((z) => ({ z, ...toScreen(z.x, z.y) }))
      .sort((a, b) => a.sy - b.sy);

    interface Box {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    }

    const placedLabelBoxes: Box[] = [];
    // Reserve icon dots first so labels also avoid covering another zone's icon dot
    for (const item of items) {
      placedLabelBoxes.push({
        x1: item.sx - 3.5,
        y1: item.sy - 3.5,
        x2: item.sx + 3.5,
        y2: item.sy + 3.5,
      });
    }

    const boxOverlapArea = (a: Box, b: Box) => {
      const ix = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
      const iy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
      return ix * iy;
    };

    const candidateBox = (sx: number, sy: number, p: Placement): Box => {
      const halfW = 14.5;
      const h = 7.2;
      if (p === 'bottom') {
        return { x1: sx - halfW, y1: sy + 3.2, x2: sx + halfW, y2: sy + 3.2 + h };
      }
      if (p === 'top') {
        return { x1: sx - halfW, y1: sy - 3.2 - h, x2: sx + halfW, y2: sy - 3.2 };
      }
      if (p === 'right') {
        return { x1: sx + 3.6, y1: sy - h / 2, x2: sx + 3.6 + halfW * 1.9, y2: sy + h / 2 };
      }
      return { x1: sx - 3.6 - halfW * 1.9, y1: sy - h / 2, x2: sx - 3.6, y2: sy + h / 2 };
    };

    const candidateOrder = (sx: number, sy: number): Placement[] => {
      const preferTop = sy > 76;
      const preferLeft = sx > 72;
      const preferRight = sx < 28;
      const base: Placement[] = preferTop
        ? ['top', 'bottom', preferLeft ? 'left' : 'right', preferLeft ? 'right' : 'left']
        : ['bottom', 'top', preferRight ? 'right' : 'left', preferRight ? 'left' : 'right'];
      return base;
    };

    for (const item of items) {
      const order = candidateOrder(item.sx, item.sy);
      let bestP: Placement = order[0];
      let bestPenalty = Number.POSITIVE_INFINITY;

      for (const p of order) {
        const box = candidateBox(item.sx, item.sy, p);
        let penalty = 0;
        for (const existing of placedLabelBoxes) {
          penalty += boxOverlapArea(box, existing);
        }
        // Penalize going outside map viewport
        if (box.x1 < 2 || box.x2 > 98 || box.y1 < 2 || box.y2 > 98) {
          penalty += 80;
        }
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          bestP = p;
        }
        if (penalty === 0) break;
      }

      placements.set(item.z.id, bestP);
      placedLabelBoxes.push(candidateBox(item.sx, item.sy, bestP));
    }

    return placements;
  }, [visibleZones, displayRotation]);

  const timerColorClass =
    buySecondsLeft === 0
      ? 'text-[#FF4655]'
      : buySecondsLeft <= 8
      ? 'text-[#FF4655]'
      : buySecondsLeft <= 15
      ? 'text-[#FBBF24]'
      : 'text-[#34D399]';

  const timerBarColor =
    buySecondsLeft <= 8
      ? 'bg-[#FF4655]'
      : buySecondsLeft <= 15
      ? 'bg-[#FBBF24]'
      : 'bg-[#34D399]';

  const timerProgressPct = Math.round((buySecondsLeft / BUY_PHASE_DURATION_SEC) * 100);

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0B0E14] text-[#F1F5F9]">
      {/* 1. Top Live Match Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#263145] bg-[#111620] px-4 py-2">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Map Dropdown Selector */}
          <div ref={mapMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setMapMenuOpen((o) => !o)}
              className="clip-angle-sm flex items-center gap-2 border border-[#263145] bg-[#171E2B] px-3 py-1.5 text-left transition-colors hover:border-[#FF4655] whitespace-nowrap"
            >
              <span className="text-[11px] font-medium text-[#94A3B8]">แผนที่:</span>
              <span className="font-display text-sm font-bold uppercase tracking-wider text-[#F1F5F9]">
                {activeMap.name}
              </span>
              <span className="font-mono-tabular text-[11px] text-[#94A3B8]">
                {activeMap.sites.join('/')}
              </span>
              <ChevronDown className="h-4 w-4 text-[#94A3B8]" />
            </button>

            {mapMenuOpen && (
              <div className="absolute left-0 top-11 z-50 w-76 border border-[#2E3B52] bg-[#111620] p-1.5 shadow-2xl">
                <div className="scrollbar-thin max-h-88 overflow-y-auto">
                  <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    โหมดมาตรฐาน 5v5 ({standardMaps.length})
                  </div>
                  {standardMaps.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setCoachPlan(null);
                        setActiveZoneId(null);
                        setSiteFilter('all');
                        onChangeMatchState((prev) => ({ ...prev, mapId: m.id }));
                        setMapMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-2.5 py-2 text-left text-xs transition-colors ${
                        m.id === activeMap.id
                          ? 'bg-[#FF4655]/15 text-[#F1F5F9]'
                          : 'text-[#CBD5E1] hover:bg-[#171E2B]'
                      }`}
                    >
                      <span className="font-display text-sm font-semibold uppercase">{m.name}</span>
                      <span className="font-mono-tabular text-[11px] text-[#94A3B8]">
                        {m.sites.join('/')}
                      </span>
                    </button>
                  ))}
                  {tdmMaps.length > 0 && (
                    <>
                      <div className="mt-1 border-t border-[#263145] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                        TDM ({tdmMaps.length})
                      </div>
                      {tdmMaps.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setCoachPlan(null);
                            setActiveZoneId(null);
                            onChangeMatchState((prev) => ({ ...prev, mapId: m.id }));
                            setMapMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between px-2.5 py-2 text-left text-xs transition-colors ${
                            m.id === activeMap.id
                              ? 'bg-[#22D3EE]/15 text-[#F1F5F9]'
                              : 'text-[#CBD5E1] hover:bg-[#171E2B]'
                          }`}
                        >
                          <span className="font-display text-sm font-semibold uppercase">
                            {m.name}
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[#22D3EE]">TDM</span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Attack / Defense Toggle */}
          <div
            className="flex items-center border border-[#263145] bg-[#0B0E14] p-0.5"
            role="group"
            aria-label="เลือกฝั่งการเล่น"
          >
            <button
              type="button"
              onClick={() => {
                setCoachPlan(null);
                setActivePivotId(null);
                setActiveZoneId(null);
                setSiteFilter('all');
                onChangeMatchState((prev) => ({
                  ...prev,
                  side: 'attack',
                  selectedTags: [],
                }));
              }}
              aria-pressed={matchState.side === 'attack'}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                matchState.side === 'attack'
                  ? 'bg-[#FF4655] text-white'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              ฝั่งบุก · Attack
            </button>
            <button
              type="button"
              onClick={() => {
                setCoachPlan(null);
                setActivePivotId(null);
                setActiveZoneId(null);
                setSiteFilter('all');
                onChangeMatchState((prev) => ({
                  ...prev,
                  side: 'defense',
                  selectedTags: [],
                }));
              }}
              aria-pressed={matchState.side === 'defense'}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                matchState.side === 'defense'
                  ? 'bg-[#22D3EE] text-[#0B0E14]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              ฝั่งรับ · Defense
            </button>
          </div>

          {/* Halftime Button */}
          <button
            type="button"
            onClick={handleHalftimeSwap}
            className="flex items-center gap-1.5 border border-[#FBBF24]/50 bg-[#FBBF24]/12 px-3 py-1.5 text-xs font-semibold text-[#FDE68A] transition-colors hover:bg-[#FBBF24]/22 whitespace-nowrap"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#FBBF24]" />
            สลับฝั่งครึ่งหลัง
          </button>
        </div>

        {/* Reset Match Button */}
        <button
          type="button"
          onClick={() => {
            setCoachPlan(null);
            setCoachError(null);
            setActivePivotId(null);
            setActiveZoneId(null);
            setBuySecondsLeft(BUY_PHASE_DURATION_SEC);
            setTimerRunning(false);
            onResetMatch();
          }}
          className="clip-angle-sm flex items-center gap-1.5 bg-[#FF4655] px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#DC2626] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          จบเกม / รีเซ็ตแมตช์
        </button>
      </div>

      {/* Main 3-Column Quick Counter-Strat & IGL Assistant Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[268px_350px_minmax(0,1fr)] lg:overflow-hidden xl:grid-cols-[284px_376px_minmax(0,1fr)]">
        {/* Column 1: Left (Match Momentum + Economy + Teams) */}
        <aside className="scrollbar-thin flex min-h-0 flex-col gap-4 border-b border-[#263145] bg-[#111620] p-4 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          {/* Match Momentum Selector */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#F1F5F9]">
                <TrendingUp className="h-3.5 w-3.5 text-[#22D3EE]" />
                โมเมนตัมเกม
              </h2>
              <span className={`text-[11px] font-medium ${momentumInfo.colorClass}`}>
                {momentumInfo.label}
              </span>
            </div>

            <div
              className="grid grid-cols-3 gap-1"
              role="group"
              aria-label="เลือกโมเมนตัมเกม"
            >
              {(['leading', 'tied', 'trailing'] as MatchMomentum[]).map((mKey) => {
                const meta = MOMENTUM_META[mKey];
                const active = momentum === mKey;
                return (
                  <button
                    key={mKey}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      onChangeMatchState((prev) => ({ ...prev, momentum: mKey }));
                    }}
                    className={`flex items-center justify-center gap-1 border py-1.5 px-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? meta.activeBgClass
                        : 'border-[#263145] bg-[#171E2B] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {mKey === 'leading' && <TrendingUp className="h-3 w-3 shrink-0" />}
                    {mKey === 'trailing' && <TrendingDown className="h-3 w-3 shrink-0" />}
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="border border-[#263145] bg-[#171E2B]/80 px-2.5 py-2 text-[11px] leading-relaxed text-[#CBD5E1]">
              <span className={`block font-semibold ${momentumInfo.colorClass}`}>
                {momentumInfo.toneLabel}
              </span>
              {momentumInfo.description}
            </p>
          </section>

          {/* Economy Selector */}
          <section className="space-y-2 border-t border-[#263145] pt-3.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#F1F5F9]">
                <Coins className="h-3.5 w-3.5 text-[#FBBF24]" />
                สถานะเงินรอบนี้
              </h2>
              <span className="text-[11px] font-medium text-[#94A3B8]">
                {activeEconomyMeta.th}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {LIVE_MATCH_ECONOMIES.map((eco) => {
                const active = matchState.economy === eco.id;
                return (
                  <button
                    key={eco.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChangeMatchState((prev) => ({ ...prev, economy: eco.id }))
                    }
                    className={`border py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#FBBF24] bg-[#FBBF24]/18 text-[#FDE68A]'
                        : 'border-[#263145] bg-[#171E2B] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {eco.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Our Team 5 Slots */}
          <section className="space-y-2 border-t border-[#263145] pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                <Users className="h-3.5 w-3.5" />
                ทีมเรา ({ourPickedCount}/5)
              </h2>
              {canCopyBoardTeam && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeMatchState((prev) => ({
                      ...prev,
                      ourTeam: [...boardOurTeam],
                    }))
                  }
                  className="text-[10px] font-semibold text-[#94A3B8] hover:text-[#22D3EE] whitespace-nowrap"
                >
                  ดึงทีมจากกระดาน
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {matchState.ourTeam.map((agId, idx) => {
                const ag = agId ? agentById.get(agId) : undefined;
                return (
                  <div
                    key={`live-our-${idx}`}
                    className="flex h-9 items-center gap-2 border border-[#263145] bg-[#171E2B] px-2"
                  >
                    <span className="w-3.5 font-mono-tabular text-[11px] text-[#64748B]">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPickingSlot({ team: 'our', index: idx });
                        setPickerSearch('');
                        setPickerRole('all');
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      {ag ? (
                        <>
                          <AgentAvatar agent={ag} size="xs" />
                          <span className="truncate font-display text-xs font-semibold uppercase text-[#F1F5F9]">
                            {ag.name}
                          </span>
                          <span
                            className={`ml-auto text-[10px] ${ROLE_META[ag.role].colorClass}`}
                          >
                            {ROLE_META[ag.role].label}
                          </span>
                        </>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs text-[#64748B]">
                          <Plus className="h-3.5 w-3.5" />
                          เลือก Agent ทีมเรา
                        </span>
                      )}
                    </button>
                    {ag && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeMatchState((prev) => ({
                            ...prev,
                            ourTeam: updateSlot(prev.ourTeam, idx, null),
                          }))
                        }
                        aria-label={`นำ ${ag.name} ออก`}
                        className="text-[#64748B] hover:text-[#FF4655]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Enemy Team 5 Slots */}
          <section className="space-y-2 border-t border-[#263145] pt-3.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#FF4655]">
                <Crosshair className="h-3.5 w-3.5" />
                ทีมศัตรู ({matchState.enemyTeam.filter(Boolean).length}/5)
              </h2>
            </div>

            <div className="space-y-1.5">
              {matchState.enemyTeam.map((agId, idx) => {
                const ag = agId ? agentById.get(agId) : undefined;
                return (
                  <div
                    key={`live-enemy-${idx}`}
                    className="flex h-9 items-center gap-2 border border-[#263145] bg-[#171E2B] px-2"
                  >
                    <span className="w-3.5 font-mono-tabular text-[11px] text-[#64748B]">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPickingSlot({ team: 'enemy', index: idx });
                        setPickerSearch('');
                        setPickerRole('all');
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      {ag ? (
                        <>
                          <AgentAvatar agent={ag} size="xs" />
                          <span className="truncate font-display text-xs font-semibold uppercase text-[#F1F5F9]">
                            {ag.name}
                          </span>
                          <span
                            className={`ml-auto text-[10px] ${ROLE_META[ag.role].colorClass}`}
                          >
                            {ROLE_META[ag.role].label}
                          </span>
                        </>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs text-[#64748B]">
                          <Plus className="h-3.5 w-3.5" />
                          เลือก Agent ศัตรู
                        </span>
                      )}
                    </button>
                    {ag && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeMatchState((prev) => ({
                            ...prev,
                            enemyTeam: updateSlot(prev.enemyTeam, idx, null),
                          }))
                        }
                        aria-label={`นำ ${ag.name} ออก`}
                        className="text-[#64748B] hover:text-[#FF4655]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </aside>

        {/* Column 2: Center (Quick Counter-Strat Input + Enemy Behavior Tags + Mid-Round Pivot) */}
        <section className="scrollbar-thin flex min-h-0 flex-col gap-4 border-b border-[#263145] bg-[#0B0E14] p-4 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <header className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#22D3EE]">
                ผู้ช่วย IGL · ช่วง Buy Phase 30 วิ
              </span>
              <span
                className={`font-display text-xs font-bold uppercase ${
                  matchState.side === 'attack' ? 'text-[#FF4655]' : 'text-[#22D3EE]'
                }`}
              >
                {matchState.side === 'attack' ? 'ฝั่งบุก · Attack' : 'ฝั่งรับ · Defense'}
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#F1F5F9]">
              ระบบแก้เกมด่วน 30 วินาที
            </h2>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              เลือกพฤติกรรมศัตรูที่เห็นในรอบที่ผ่านมา เพื่อรับแผนแก้ทาง 3 ข้อแบบอ่านจบใน 5 วิ พร้อมสคริปต์สั่งเพื่อนออกไมค์
            </p>
          </header>

          {/* Context Summary Line */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border border-[#263145] bg-[#111620] px-3 py-2 text-[11px] text-[#CBD5E1]">
            <span>แผนที่: <strong className="text-[#F1F5F9]">{activeMap.name}</strong></span>
            <span className="text-[#475569]" aria-hidden="true">·</span>
            <span>โมเมนตัม: <strong className={momentumInfo.colorClass}>{momentumInfo.label}</strong></span>
            <span className="text-[#475569]" aria-hidden="true">·</span>
            <span>เงิน: <strong className="text-[#FBBF24]">{activeEconomyMeta.label}</strong></span>
          </div>

          {/* Enemy Behavior Tags */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                พฤติกรรมศัตรู ({selectedTags.length})
              </span>
              {selectedTags.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeMatchState((prev) => ({ ...prev, selectedTags: [] }))
                  }
                  className="text-[11px] text-[#94A3B8] hover:text-[#FF4655]"
                >
                  ล้าง Tag
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {allBehaviorTags.map((tag) => {
                const active = selectedTags.includes(tag);
                const isCore = CORE_ENEMY_BEHAVIOR_TAGS.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleTag(tag)}
                    className={`border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#FF4655] bg-[#FF4655]/20 text-[#F1F5F9]'
                        : isCore
                        ? 'border-[#334155] bg-[#171E2B] text-[#F1F5F9] hover:border-[#FF4655]/70'
                        : 'border-[#263145] bg-[#111620] text-[#CBD5E1] hover:border-[#475569] hover:bg-[#171E2B]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Short Situation Note */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="live-coach-situation"
                className="font-display text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
              >
                ระบุอาการเพิ่มเติม (ไม่บังคับ)
              </label>
              {situationText.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeMatchState((prev) => ({ ...prev, situationText: '' }))
                  }
                  className="text-[11px] text-[#64748B] hover:text-[#F1F5F9]"
                >
                  ล้างข้อความ
                </button>
              )}
            </div>
            <textarea
              id="live-coach-situation"
              rows={2}
              value={situationText}
              onChange={(e) =>
                onChangeMatchState((prev) => ({ ...prev, situationText: e.target.value }))
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  void handleAskCoach();
                }
              }}
              placeholder="เช่น: ชอบดันสวน A Main 2 คนทุกต้นรอบ หรือ ซ้อน B 3 ตัวตลอด"
              className="w-full resize-none border border-[#263145] bg-[#111620] p-2.5 text-xs leading-relaxed text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          {/* Primary Submit CTA */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={coachLoading || (!situationText.trim() && selectedTags.length === 0)}
              onClick={() => void handleAskCoach()}
              className="clip-angle-sm flex w-full items-center justify-center gap-2 bg-[#FF4655] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {coachLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>กำลังวิเคราะห์แก้เกมด่วน...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>สร้างแผนแก้เกม 30 วิ (เริ่มนับถอยหลัง)</span>
                </>
              )}
            </button>

            {coachPlan && (
              <button
                type="button"
                onClick={() => {
                  setCoachPlan(null);
                  setCoachError(null);
                  setActiveZoneId(null);
                }}
                className="flex w-full items-center justify-center gap-1.5 border border-[#263145] bg-[#111620] py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#475569] hover:text-[#F1F5F9]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                ล้างแผนปัจจุบัน
              </button>
            )}
          </div>

          {coachError && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-[#FF4655]/60 bg-[#FF4655]/15 p-2.5 text-xs leading-relaxed text-[#FECDD3]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
              <span className="min-w-0 flex-1">{coachError}</span>
            </div>
          )}

          {/* Mid-Round Pivot Emergency Buttons */}
          <div className="space-y-2 border-t border-[#263145] pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                <Zap className="h-3.5 w-3.5" />
                แผนฉุกเฉินกลางรอบ (Mid-Round Pivot)
              </h3>
              {activePivot && (
                <button
                  type="button"
                  onClick={() => setActivePivotId(null)}
                  className="text-[11px] text-[#64748B] hover:text-[#F1F5F9]"
                >
                  ซ่อน
                </button>
              )}
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              กดเมื่อเกิดเหตุไม่คาดคิดกลางรอบ เพื่อรับคำสั่งสั้นๆ 1 บรรทัดสั่งหมุนหรือดึงจังหวะทันที
            </p>

            <div className="grid grid-cols-2 gap-1.5">
              {livePivots.map((pivot) => {
                const isSelected = activePivotId === pivot.id;
                return (
                  <button
                    key={pivot.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setActivePivotId((prev) => (prev === pivot.id ? null : pivot.id))
                    }
                    className={`border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-[#FBBF24] bg-[#FBBF24]/20 text-[#FEF3C7]'
                        : 'border-[#263145] bg-[#111620] text-[#E2E8F0] hover:border-[#FBBF24]/60 hover:bg-[#171E2B]'
                    }`}
                  >
                    {pivot.label}
                  </button>
                );
              })}
            </div>

            {activePivot && (
              <div
                role="status"
                className="border border-[#FBBF24]/60 bg-[#FBBF24]/12 px-3 py-2.5 text-xs font-semibold leading-snug text-[#FEF3C7]"
              >
                <span className="mr-1.5 text-[#FBBF24]">[สั่งกลางรอบ]</span>
                {activePivot.command}
              </div>
            )}
          </div>
        </section>

        {/* Column 3: Right (2D Danger/Target Zone Map + 30s Timer + IGL Voice Callout + 5s 3-Part Brief) */}
        <section className="scrollbar-thin flex min-h-0 flex-col bg-[#0B0E14] lg:overflow-y-auto">
          {/* 2D Map Preview: Danger Zone (Red) & Target Zone (Green) + 30s Buy Phase Simulator */}
          <div className="flex flex-col border-b border-[#263145] bg-[#111620]">
            {/* Map Header + Buy Phase 30s Countdown Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263145] px-4 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-[#F1F5F9] whitespace-nowrap">
                  โซนอันตราย &amp; ช่องโหว่ 2D · {activeMap.name}
                </span>
                {coachPlan && (
                  <span className="truncate text-xs font-semibold text-[#34D399]">
                    — {coachPlan.strategyName}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* 30-second Buy Phase Simulator */}
                <div className="flex items-center gap-1.5 border border-[#263145] bg-[#0B0E14] px-2.5 py-1">
                  <Clock className={`h-3.5 w-3.5 ${timerColorClass}`} />
                  <span className="text-[11px] font-medium text-[#94A3B8] whitespace-nowrap">
                    Buy Phase
                  </span>
                  <span
                    className={`font-mono-tabular text-sm font-bold ${timerColorClass}`}
                  >
                    00:{String(buySecondsLeft).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (buySecondsLeft === 0) {
                        setBuySecondsLeft(BUY_PHASE_DURATION_SEC);
                        setTimerRunning(true);
                      } else {
                        setTimerRunning((r) => !r);
                      }
                    }}
                    aria-label={timerRunning ? 'หยุดตัวจับเวลา' : 'เริ่มนับ 30 วินาที'}
                    className="ml-1 flex h-6 items-center gap-1 border border-[#263145] bg-[#171E2B] px-2 text-[11px] font-semibold text-[#F1F5F9] hover:border-[#22D3EE]"
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>หยุด</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        <span>{buySecondsLeft === 0 ? 'เริ่มใหม่' : 'เริ่ม'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setBuySecondsLeft(BUY_PHASE_DURATION_SEC);
                    }}
                    aria-label="รีเซ็ตเวลา 30 วินาที"
                    className="flex h-6 items-center border border-[#263145] bg-[#171E2B] px-1.5 text-[11px] text-[#94A3B8] hover:text-white"
                    title="รีเซ็ต 30 วิ"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCallouts((v) => !v)}
                  aria-pressed={showCallouts}
                  className={`flex shrink-0 items-center gap-1 border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    showCallouts
                      ? 'border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#22D3EE]'
                      : 'border-[#263145] bg-[#171E2B] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Callouts
                </button>
              </div>
            </div>

            {/* Thin Buy Phase Progress Track */}
            <div className="h-1 w-full bg-[#0B0E14]">
              <div
                className={`h-full transition-all duration-300 ${timerBarColor}`}
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>

            {/* Map Stage */}
            <div
              ref={stageRef}
              className="relative flex h-[300px] items-center justify-center overflow-hidden bg-[#0B0E14] sm:h-[360px] xl:h-[390px]"
            >
              {activeMap.splash && (
                <img
                  src={activeMap.splash}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 saturate-75"
                />
              )}
              <div
                aria-hidden="true"
                className="bg-tactical-grid pointer-events-none absolute inset-0 opacity-40"
              />

              <div
                className="relative z-10 aspect-square"
                style={{
                  width: squareSize > 0 ? `${squareSize}px` : '100%',
                  height: squareSize > 0 ? `${squareSize}px` : '100%',
                  transform: `scale(${mapFit.autoScale})`,
                  transformOrigin: 'center center',
                }}
              >
                <div
                  className="relative h-full w-full"
                  style={{
                    transform: `translate(${centerOffset.x.toFixed(2)}%, ${centerOffset.y.toFixed(2)}%) rotate(${displayRotation}deg)`,
                    transformOrigin: 'center center',
                    transition: `transform ${ROTATION_TRANSITION}`,
                  }}
                >
                  {useLiveMapImg ? (
                    <img
                      src={activeMap.displayIcon}
                      alt={`แผนที่ ${activeMap.name}`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="pointer-events-none h-full w-full object-contain opacity-95"
                      draggable={false}
                    />
                  ) : (
                    <svg
                      viewBox="0 0 600 600"
                      className="pointer-events-none h-full w-full"
                      role="img"
                      aria-label={`แผนผังแผนที่ ${activeMap.name}`}
                    >
                      {activeMap.fallbackGeometry.floors.map((r, idx) => (
                        <rect
                          key={idx}
                          x={r.x}
                          y={r.y}
                          width={r.w}
                          height={r.h}
                          fill="#1C2433"
                        />
                      ))}
                      {activeMap.fallbackGeometry.sites.map((s) => (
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
                            y={s.y + s.h / 2 + 18}
                            textAnchor="middle"
                            fill="#FF4655"
                            className="font-display text-[48px] font-bold"
                            style={counterRotateSvg(s.x + s.w / 2, s.y + s.h / 2)}
                          >
                            {s.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  )}

                  {/* SVG Layer: Callouts + Danger Zones (Red) + Target Zones (Green) ONLY — No Route Lines */}
                  <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
                    <defs>
                      <radialGradient id="lm-danger-grad">
                        <stop offset="0%" stopColor="#FF4655" stopOpacity="0.52" />
                        <stop offset="70%" stopColor="#FF4655" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#FF4655" stopOpacity="0.02" />
                      </radialGradient>
                      <radialGradient id="lm-target-grad">
                        <stop offset="0%" stopColor="#34D399" stopOpacity="0.52" />
                        <stop offset="70%" stopColor="#34D399" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#34D399" stopOpacity="0.02" />
                      </radialGradient>
                    </defs>

                    {useLiveMapImg &&
                      siteLabels.map((sl) => (
                        <text
                          key={sl.key}
                          x={sl.x}
                          y={sl.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="#F1F5F9"
                          fontSize="4.2"
                          opacity="0.7"
                          className="font-display font-bold"
                          style={{
                            paintOrder: 'stroke',
                            stroke: 'rgba(11, 14, 20, 0.9)',
                            strokeWidth: '0.8',
                            ...counterRotateSvg(sl.x, sl.y),
                          }}
                        >
                          {sl.group}
                        </text>
                      ))}

                    {showCallouts &&
                      activeMap.callouts
                        .filter((c) => c.name !== 'Site')
                        .map((c) => (
                          <g key={c.key}>
                            <circle
                              cx={c.x}
                              cy={c.y}
                              r="0.5"
                              fill={
                                c.group === 'Atk'
                                  ? '#FF4655'
                                  : c.group === 'Def'
                                  ? '#22D3EE'
                                  : '#94A3B8'
                              }
                            />
                            <text
                              x={c.x}
                              y={c.y - 1.1}
                              textAnchor="middle"
                              fill="#CBD5E1"
                              fontSize="1.55"
                              className="font-display font-semibold"
                              style={{
                                paintOrder: 'stroke',
                                stroke: 'rgba(11, 14, 20, 0.94)',
                                strokeWidth: '0.5',
                                strokeLinejoin: 'round',
                                ...counterRotateSvg(c.x, c.y),
                              }}
                            >
                              {c.key}
                            </text>
                          </g>
                        ))}

                    {/* Danger Zones (Red) and Target Zones (Green) */}
                    {visibleZones.map((z) => {
                      const isDanger = z.kind === 'danger';
                      const isSelected = activeZoneId === z.id;
                      const strokeColor = isDanger ? '#FF4655' : '#34D399';
                      return (
                        <g key={z.id}>
                          <circle
                            cx={z.x}
                            cy={z.y}
                            r={z.radius}
                            fill={isDanger ? 'url(#lm-danger-grad)' : 'url(#lm-target-grad)'}
                            stroke={strokeColor}
                            strokeWidth={isSelected ? '0.9' : '0.5'}
                            strokeDasharray={isDanger ? '2 1.1' : undefined}
                            opacity={isSelected ? 1 : 0.88}
                          />
                          <circle
                            cx={z.x}
                            cy={z.y}
                            r={z.radius * 0.44}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth="0.32"
                            opacity="0.65"
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Non-overlapping Compact Zone Badges Overlay */}
                  {visibleZones.map((z) => {
                    const isDanger = z.kind === 'danger';
                    const isSelected = activeZoneId === z.id;
                    const placement = badgePlacementById.get(z.id) ?? 'bottom';
                    const labelPositionClass =
                      placement === 'top'
                        ? 'bottom-full left-1/2 mb-1 -translate-x-1/2'
                        : placement === 'right'
                        ? 'left-full top-1/2 ml-1 -translate-y-1/2'
                        : placement === 'left'
                        ? 'right-full top-1/2 mr-1 -translate-y-1/2'
                        : 'top-full left-1/2 mt-1 -translate-x-1/2';

                    return (
                      <button
                        key={`badge-${z.id}`}
                        type="button"
                        onClick={() => setActiveZoneId((prev) => (prev === z.id ? null : z.id))}
                        style={{ left: `${z.x}%`, top: `${z.y}%`, ...counterRotateHtml }}
                        title={`${z.label} — ${z.detail}`}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none ${
                          isSelected ? 'z-30' : 'z-10 hover:z-30'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-[1.5px] bg-[#0B0E14]/95 shadow-md transition-transform ${
                            isDanger
                              ? 'border-[#FF4655] text-[#FF4655]'
                              : 'border-[#34D399] text-[#34D399]'
                          } ${isSelected ? 'scale-120 ring-2 ring-white' : 'group-hover:scale-110'}`}
                        >
                          {isDanger ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <Target className="h-3 w-3" />
                          )}
                        </span>
                        <span
                          className={`pointer-events-none absolute ${labelPositionClass} max-w-[116px] truncate whitespace-nowrap border bg-[#0B0E14]/95 px-1.5 py-0.5 text-[9.5px] font-semibold leading-tight shadow ${
                            isDanger
                              ? 'border-[#FF4655]/85 text-[#FECDD3]'
                              : 'border-[#34D399]/85 text-[#A7F3D0]'
                          } ${isSelected ? 'border-white text-white' : ''}`}
                        >
                          {z.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compass & 90deg rotate */}
              <div className="absolute right-2 top-2 z-20 flex items-center gap-1.5">
                <div
                  className="pointer-events-none flex items-center gap-1.5 border border-[#263145] bg-[#0B0E14]/85 px-2 py-1 font-mono-tabular text-[10px] text-[#94A3B8]"
                  aria-label={`ทิศเหนือของแผนที่หมุน ${rotation} องศา`}
                >
                  <div
                    className="relative flex h-5 w-5 items-center justify-center rounded-full border border-[#263145]"
                    style={{
                      transform: `rotate(${displayRotation}deg)`,
                      transition: `transform ${ROTATION_TRANSITION}`,
                    }}
                  >
                    <Compass className="h-3 w-3 text-[#94A3B8]" />
                    <span
                      className="absolute -top-0.5 left-1/2 h-1.5 w-1 -translate-x-1/2 bg-[#FF4655]"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-[#F1F5F9]">N</span>
                  <span>{rotation > 0 ? `+${rotation}` : rotation}°</span>
                </div>
                <button
                  type="button"
                  onClick={rotateManually}
                  title="หมุนแผนที่ 90°"
                  aria-label="หมุนแผนที่ 90 องศา"
                  className={`flex items-center gap-1 border px-2 py-1 text-[11px] font-medium transition-colors ${
                    manualQuarterTurns !== 0
                      ? 'border-[#FF4655] bg-[#FF4655]/20 text-white'
                      : 'border-[#263145] bg-[#0B0E14]/85 text-[#CBD5E1] hover:border-[#475569] hover:text-white'
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  90°
                </button>
              </div>

              {/* Buy Phase Zero-Second Banner */}
              {buySecondsLeft === 0 && (
                <div className="pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 border border-[#FF4655] bg-[#0B0E14]/95 px-3 py-1 text-[11px] font-bold text-[#FECDD3] shadow-lg whitespace-nowrap">
                  หมดเวลา Buy Phase — ใช้ปุ่ม Mid-Round Pivot ด้านซ้ายได้ทันที
                </div>
              )}
            </div>

            {/* Map Legend & Multi-Site Zone Filter Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263145] bg-[#0B0E14] px-4 py-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-3.5">
                <span className="flex items-center gap-1.5 font-medium text-[#FECDD3] whitespace-nowrap">
                  <span className="inline-block h-2.5 w-2.5 border border-[#FF4655] bg-[#FF4655]/35" />
                  Danger (แดง)
                </span>
                <span className="flex items-center gap-1.5 font-medium text-[#A7F3D0] whitespace-nowrap">
                  <span className="inline-block h-2.5 w-2.5 border border-[#34D399] bg-[#34D399]/35" />
                  Target (เขียว)
                </span>
              </div>

              {availableSiteFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-1" role="group" aria-label="กรองโซนตามไซท์">
                  <button
                    type="button"
                    onClick={() => setSiteFilter('all')}
                    className={`border px-2 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                      siteFilter === 'all'
                        ? 'border-[#22D3EE] bg-[#22D3EE]/18 text-[#ECFEFF]'
                        : 'border-[#263145] bg-[#111620] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    ทุกไซท์ ({zones.length})
                  </button>
                  {availableSiteFilters.map((siteKey) => {
                    const count = zones.filter((z) => z.site === siteKey).length;
                    const displaySite =
                      siteKey === 'LEFT'
                        ? 'ซ้าย'
                        : siteKey === 'MID'
                        ? 'กลาง'
                        : siteKey === 'RIGHT'
                        ? 'ขวา'
                        : siteKey === 'Mid'
                        ? 'Mid'
                        : `Site ${siteKey}`;
                    const active = siteFilter === siteKey;
                    return (
                      <button
                        key={siteKey}
                        type="button"
                        onClick={() => setSiteFilter(siteKey)}
                        className={`border px-2 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#22D3EE] bg-[#22D3EE]/18 text-[#ECFEFF]'
                            : 'border-[#263145] bg-[#111620] text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {displaySite} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Site-by-Site Zone Breakdown Cards */}
            {visibleZones.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5 border-t border-[#263145]/80 bg-[#0F141D] px-4 py-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {visibleZones.map((z) => {
                  const isDanger = z.kind === 'danger';
                  const isSelected = activeZoneId === z.id;
                  return (
                    <button
                      key={`summary-${z.id}`}
                      type="button"
                      onClick={() => setActiveZoneId((prev) => (prev === z.id ? null : z.id))}
                      className={`flex items-start gap-2 border px-2.5 py-1.5 text-left transition-colors ${
                        isSelected
                          ? isDanger
                            ? 'border-[#FF4655] bg-[#FF4655]/18'
                            : 'border-[#34D399] bg-[#34D399]/18'
                          : 'border-[#263145] bg-[#111620] hover:border-[#475569]'
                      }`}
                    >
                      <span
                        className={`mt-1 inline-block h-2 w-2 shrink-0 ${
                          isDanger ? 'bg-[#FF4655]' : 'bg-[#34D399]'
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-[11px] font-semibold ${
                            isDanger ? 'text-[#FECDD3]' : 'text-[#A7F3D0]'
                          }`}
                        >
                          {z.label}
                        </span>
                        <span className="mt-0.5 block line-clamp-1 text-[10px] text-[#94A3B8]">
                          {z.detail}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 5-Second Coach Readout + IGL Voice Callout + Enemy Counter Tips */}
          <div className="space-y-4 p-4">
            {coachLoading ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 border border-dashed border-[#263145] bg-[#111620] p-6 text-center">
                <Loader2 className="h-5 w-5 animate-spin text-[#22D3EE]" />
                <p className="text-xs font-semibold text-[#CBD5E1]">
                  กำลังสรุปแผนแก้เกม 30 วิ สำหรับ {activeMap.name}...
                </p>
              </div>
            ) : coachPlan ? (
              <>
                {/* 1. IGL Voice Callout Script Box */}
                <div className="border border-[#22D3EE]/50 bg-[#111620] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mic className="h-4 w-4 text-[#22D3EE]" />
                      <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                        สคริปต์สั่งเพื่อนร่วมทีม (IGL Voice Callout)
                      </h3>
                      <span className="text-[11px] text-[#94A3B8]">
                        · {MOMENTUM_META[coachPlan.momentum].label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyVoiceScript()}
                      className="flex items-center gap-1.5 border border-[#263145] bg-[#171E2B] px-2.5 py-1 text-[11px] font-semibold text-[#E2E8F0] transition-colors hover:border-[#22D3EE] hover:text-white whitespace-nowrap"
                    >
                      {copiedVoice ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34D399]" />
                          <span className="text-[#34D399]">คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>คัดลอกคำพูด</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="mt-2.5 text-sm font-semibold leading-relaxed text-[#F8FAFC] sm:text-[15px]">
                    &ldquo;{coachPlan.iglVoiceCallout}&rdquo;
                  </p>
                </div>

                {/* 2. 5-Second 3-Part Counter Brief */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div className="border border-[#FF4655]/45 bg-[#111620] p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCA5A5]">
                      1. จุดอ่อนศัตรู (Enemy Habit)
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F1F5F9]">
                      {coachPlan.enemyHabit}
                    </p>
                  </div>

                  <div className="border border-[#22D3EE]/45 bg-[#111620] p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#67E8F9]">
                      2. สิ่งที่ทีมเราต้องเปลี่ยนรอบนี้
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F1F5F9]">
                      {coachPlan.keyAdjustment}
                    </p>
                  </div>

                  <div className="border border-[#34D399]/45 bg-[#111620] p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6EE7B7]">
                      3. เงื่อนไขชนะรอบนี้ (Win Condition)
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F1F5F9]">
                      {coachPlan.winCondition}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex min-h-[190px] flex-col items-center justify-center border border-dashed border-[#263145] bg-[#111620]/70 p-6 text-center">
                <p className="font-display text-sm font-bold text-[#F1F5F9]">
                  พร้อมสรุปแผนแก้เกมด่วน 30 วินาที
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#94A3B8]">
                  เลือกโมเมนตัมเกมด้านซ้าย กด Tag พฤติกรรมศัตรูตรงกลาง แล้วกด &ldquo;สร้างแผนแก้เกม 30 วิ&rdquo; เพื่อรับสคริปต์สั่งเพื่อนออกไมค์ แผนย่อ 3 ส่วน และโซนอันตราย/ช่องโหว่บนแผนที่ 2D
                </p>
              </div>
            )}

            {/* Enemy Agent Specific Counter Warnings */}
            <div className="border border-[#263145] bg-[#111620] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#FB923C]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  ข้อควรระวังสกิลตัวละครศัตรู
                </h3>
                <span className="font-mono-tabular text-[11px] text-[#94A3B8]">
                  {enemyCounters.length}/5 ตัว
                </span>
              </div>

              {enemyCounters.length === 0 ? (
                <p className="mt-2 text-xs text-[#64748B]">
                  เลือก Agent ศัตรูทางซ้ายเพื่อดูคำเตือนรับมือสกิลเฉพาะตัวแบบเร็ว
                </p>
              ) : (
                <ul className="mt-2.5 grid grid-cols-1 gap-2 md:grid-cols-2">
                  {enemyCounters.map((item) => (
                    <li
                      key={item.agent.id}
                      className="flex items-start gap-2.5 border border-[#F97316]/35 bg-[#171E2B] p-2.5"
                    >
                      <AgentAvatar agent={item.agent} size="xs" />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-xs font-bold uppercase text-[#FED7AA]">
                          {item.agent.name}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#E2E8F0]">
                          {item.tip}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Fast Agent Picker Modal */}
      {pickingSlot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setPickingSlot(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col border border-[#2E3B52] bg-[#111620] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#263145] px-4 py-3">
              <span className="font-display text-sm font-bold uppercase tracking-wide text-[#F1F5F9]">
                เลือก Agent ({pickingSlot.team === 'our' ? 'ทีมเรา' : 'ทีมศัตรู'} · ช่องที่{' '}
                {pickingSlot.index + 1})
              </span>
              <button
                type="button"
                onClick={() => setPickingSlot(null)}
                aria-label="ปิดหน้าต่างเลือกตัวละคร"
                className="text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 border-b border-[#263145] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#64748B]" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="พิมพ์ชื่อ Agent..."
                  autoFocus
                  className="w-full border border-[#263145] bg-[#0B0E14] py-2 pl-9 pr-3 text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#FF4655] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPickerRole('all')}
                  className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                    pickerRole === 'all'
                      ? 'bg-[#FF4655] text-white'
                      : 'bg-[#171E2B] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  ทั้งหมด
                </button>
                {ROLES_ORDER.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setPickerRole(r)}
                    className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                      pickerRole === r
                        ? 'bg-[#263145] text-[#F1F5F9]'
                        : 'bg-[#171E2B] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {ROLE_META[r].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="scrollbar-thin grid grid-cols-4 gap-2 overflow-y-auto p-3 sm:grid-cols-6">
              {filteredPickerAgents.map((a) => {
                const targetTeam =
                  pickingSlot.team === 'our' ? matchState.ourTeam : matchState.enemyTeam;
                const inTeamElsewhere = targetTeam.some(
                  (id, i) => id === a.id && i !== pickingSlot.index
                );
                const isSelected = targetTeam[pickingSlot.index] === a.id;

                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      onChangeMatchState((prev) => ({
                        ...prev,
                        [pickingSlot.team === 'our' ? 'ourTeam' : 'enemyTeam']: updateSlot(
                          pickingSlot.team === 'our' ? prev.ourTeam : prev.enemyTeam,
                          pickingSlot.index,
                          a.id
                        ),
                      }));
                      setPickingSlot(null);
                    }}
                    className={`flex flex-col items-center gap-1 border p-1.5 transition-colors ${
                      isSelected
                        ? 'border-[#FF4655] bg-[#FF4655]/15'
                        : 'border-[#263145] bg-[#171E2B] hover:border-[#475569]'
                    } ${inTeamElsewhere ? 'opacity-45' : ''}`}
                  >
                    <AgentAvatar agent={a} size="sm" />
                    <span className="w-full truncate text-center font-display text-[10px] font-medium uppercase text-[#E2E8F0]">
                      {a.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
