import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Crosshair,
  Eye,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CROSSHAIR_COLORS,
  CrosshairColorDef,
  CrosshairColorId,
  CrosshairTrialRecord,
  ENEMY_HIGHLIGHT_COLORS,
  EnemyHighlightDef,
  EnemyHighlightId,
  EnemyTrialRecord,
  VALORANT_MAP_BACKGROUNDS,
  ValorantMapBgDef,
  VisualAiResult,
  VisualTestStats,
  computeVisualTestStats,
  doColorsClash,
  generateVisualAnalysis,
  requestVisualAnalysis,
} from '../services/visualColorAi';

type Phase = 'setup' | 'test' | 'result';
type TestPart = 'enemy' | 'crosshair';
type TestLengthMode = 'quick' | 'standard';

interface EnemyScheduleItem {
  color: EnemyHighlightDef;
  bg: ValorantMapBgDef;
}

interface CrosshairScheduleItem {
  crosshair: CrosshairColorDef;
  bg: ValorantMapBgDef;
  enemyHighlight: EnemyHighlightDef;
}

interface ActiveTarget {
  x: number;
  y: number;
  radius: number;
  visible: boolean;
  spawnTime: number;
  visibleAt: number;
  clicksOnTarget: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

interface FloatingFeedback {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  vy: number;
}

const DEFAULT_ARENA_W = 1280;
const DEFAULT_ARENA_H = 680;
const VISUAL_RESULT_STORAGE_KEY = 'tactix:visual-profile:v1';

function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildEnemySchedule(mode: TestLengthMode): EnemyScheduleItem[] {
  // Ensures every Enemy Highlight color appears equally across all 3 Valorant map backgrounds:
  // Quick = 4 colors * 3 backgrounds = 12 targets
  // Standard = 4 colors * 3 backgrounds * 2 passes = 24 targets
  const passes = mode === 'quick' ? 1 : 2;
  const items: EnemyScheduleItem[] = [];
  for (let p = 0; p < passes; p += 1) {
    for (const color of ENEMY_HIGHLIGHT_COLORS) {
      for (const bg of VALORANT_MAP_BACKGROUNDS) {
        items.push({ color, bg });
      }
    }
  }
  return shuffleArray(items);
}

function buildCrosshairSchedule(): CrosshairScheduleItem[] {
  // Always rotates every 5 targets through all 7 standard Valorant crosshair colors (35 targets total)
  const shuffledCrosshairs = shuffleArray(CROSSHAIR_COLORS);
  const items: CrosshairScheduleItem[] = [];
  const enemyCycle = shuffleArray(ENEMY_HIGHLIGHT_COLORS);
  let enemyIdx = 0;

  for (const ch of shuffledCrosshairs) {
    // Pick varied map backgrounds across the 5 shots for this crosshair color
    const bgs = shuffleArray([
      VALORANT_MAP_BACKGROUNDS[0],
      VALORANT_MAP_BACKGROUNDS[1],
      VALORANT_MAP_BACKGROUNDS[2],
      VALORANT_MAP_BACKGROUNDS[Math.floor(Math.random() * 3)],
      VALORANT_MAP_BACKGROUNDS[Math.floor(Math.random() * 3)],
    ]);
    for (let i = 0; i < 5; i += 1) {
      items.push({
        crosshair: ch,
        bg: bgs[i],
        enemyHighlight: enemyCycle[enemyIdx % enemyCycle.length],
      });
      enemyIdx += 1;
    }
  }
  return items;
}

export function VisualColorTestView() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [lengthMode, setLengthMode] = useState<TestLengthMode>('standard');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [part, setPart] = useState<TestPart>('enemy');
  const [waitingToStartPart, setWaitingToStartPart] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalForPart, setTotalForPart] = useState(24);
  const [activeLabelInfo, setActiveLabelInfo] = useState<{
    primary: string;
    primaryHex: string;
    bgName: string;
  }>({
    primary: 'Red',
    primaryHex: '#FF2A2A',
    bgName: 'Bind / Breeze',
  });
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const [arenaSize, setArenaSize] = useState<{ w: number; h: number }>({
    w: DEFAULT_ARENA_W,
    h: DEFAULT_ARENA_H,
  });

  // Persisted / computed results
  const [stats, setStats] = useState<VisualTestStats | null>(() => {
    try {
      const raw = localStorage.getItem(VISUAL_RESULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { stats?: VisualTestStats };
        if (parsed?.stats?.enemyColors?.length) return parsed.stats;
      }
    } catch {
      // Ignore storage error
    }
    return null;
  });
  const [aiResult, setAiResult] = useState<VisualAiResult | null>(() => {
    try {
      const raw = localStorage.getItem(VISUAL_RESULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { aiResult?: VisualAiResult };
        if (parsed?.aiResult?.bestSetupHeadline) return parsed.aiResult;
      }
    } catch {
      // Ignore storage error
    }
    return null;
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewBgId, setPreviewBgId] = useState<'sand' | 'concrete' | 'snow'>('sand');

  // Refs for 60fps canvas simulation without layout jitter
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaWrapRef = useRef<HTMLDivElement | null>(null);
  const lastViewportRef = useRef<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : DEFAULT_ARENA_W,
    h: typeof window !== 'undefined' ? window.innerHeight : DEFAULT_ARENA_H,
  });

  const runningRef = useRef(false);
  const waitingRef = useRef(true);
  const partRef = useRef<TestPart>('enemy');
  const enemyScheduleRef = useRef<EnemyScheduleItem[]>([]);
  const crosshairScheduleRef = useRef<CrosshairScheduleItem[]>([]);
  const indexRef = useRef(0);
  const enemyTrialsRef = useRef<EnemyTrialRecord[]>([]);
  const crosshairTrialsRef = useRef<CrosshairTrialRecord[]>([]);

  const targetRef = useRef<ActiveTarget | null>(null);
  const cursorRef = useRef<{ x: number; y: number }>({ x: DEFAULT_ARENA_W / 2, y: DEFAULT_ARENA_H / 2 });
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingFeedback[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const soundEnabledRef = useRef(soundEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bannerTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const playTone = useCallback((kind: 'hit' | 'miss' | 'switch') => {
    if (!soundEnabledRef.current) return;
    try {
      const AudioCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (kind === 'hit') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.exponentialRampToValueAtTime(1120, now + 0.055);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.085);
      } else if (kind === 'switch') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(680, now + 0.06);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(190, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      }
    } catch {
      // Ignore audio failures
    }
  }, []);

  const showFloatingBanner = useCallback((msg: string) => {
    setBannerMessage(msg);
    if (bannerTimeoutRef.current !== null) {
      window.clearTimeout(bannerTimeoutRef.current);
    }
    bannerTimeoutRef.current = window.setTimeout(() => {
      setBannerMessage(null);
    }, 2200);
  }, []);

  // Lock outer scroll during active test
  useEffect(() => {
    if (phase !== 'test') return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [phase]);

  // Zero-flicker ResizeObserver matching SensFinderView
  useEffect(() => {
    if (phase !== 'test') return;
    const el = arenaWrapRef.current;
    if (!el) return;

    const updateSize = (force: boolean) => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(480, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      const vpW = window.innerWidth;
      const vpH = window.innerHeight;
      const viewportChanged =
        Math.abs(vpW - lastViewportRef.current.w) > 2 ||
        Math.abs(vpH - lastViewportRef.current.h) > 2;

      if (!force && runningRef.current && !viewportChanged) {
        return;
      }
      lastViewportRef.current = { w, h };
      setArenaSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    updateSize(true);
    const ro = new ResizeObserver(() => updateSize(false));
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);

  const spawnTargetForIndex = useCallback(
    (idx: number, currentPart: TestPart, width: number, height: number) => {
      const marginX = Math.min(130, width * 0.14);
      const marginY = Math.min(110, height * 0.16);
      const minDistFromCursor = Math.min(175, Math.min(width, height) * 0.25);

      let tx = width / 2;
      let ty = height / 2;
      for (let attempt = 0; attempt < 20; attempt += 1) {
        const rx = marginX + Math.random() * Math.max(60, width - marginX * 2);
        const ry = marginY + Math.random() * Math.max(60, height - marginY * 2);
        const dist = Math.hypot(rx - cursorRef.current.x, ry - cursorRef.current.y);
        if (dist >= minDistFromCursor || attempt === 19) {
          tx = rx;
          ty = ry;
          break;
        }
      }

      const now = performance.now();
      // Randomized short tactical foreperiod so user reacts purely to visual cue
      const delayMs = currentPart === 'enemy' ? 260 + Math.random() * 340 : 180 + Math.random() * 220;

      targetRef.current = {
        x: tx,
        y: ty,
        radius: currentPart === 'enemy' ? 23 : 21,
        visible: false,
        spawnTime: now,
        visibleAt: now + delayMs,
        clicksOnTarget: 0,
      };

      if (currentPart === 'enemy') {
        const item = enemyScheduleRef.current[idx];
        if (item) {
          setActiveLabelInfo({
            primary: item.color.name,
            primaryHex: item.color.hex,
            bgName: `${item.bg.name} (${item.bg.mapExamples})`,
          });
        }
      } else {
        const item = crosshairScheduleRef.current[idx];
        if (item) {
          setActiveLabelInfo({
            primary: item.crosshair.thaiLabel,
            primaryHex: item.crosshair.hex,
            bgName: `${item.bg.name} (${item.bg.mapExamples})`,
          });
          if (idx > 0 && idx % 5 === 0) {
            const colorGroup = Math.floor(idx / 5) + 1;
            playTone('switch');
            showFloatingBanner(
              `สลับสีเป้าเล็งอัตโนมัติ: ${item.crosshair.name} (${colorGroup}/7)`
            );
          }
        }
      }
    },
    [playTone, showFloatingBanner]
  );

  const finalizeAllTests = useCallback(async () => {
    runningRef.current = false;
    waitingRef.current = true;
    const computed = computeVisualTestStats(
      enemyTrialsRef.current,
      crosshairTrialsRef.current
    );
    setStats(computed);
    const localBest = generateVisualAnalysis(computed);
    setAiResult(localBest);
    setPhase('result');
    setIsAnalyzing(true);

    try {
      const aiAnalysis = await requestVisualAnalysis(computed);
      setAiResult(aiAnalysis);
      try {
        localStorage.setItem(
          VISUAL_RESULT_STORAGE_KEY,
          JSON.stringify({ stats: computed, aiResult: aiAnalysis })
        );
      } catch {
        // Ignore quota error
      }
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const beginCurrentPart = useCallback(() => {
    if (!waitingRef.current) return;
    waitingRef.current = false;
    setWaitingToStartPart(false);
    runningRef.current = true;
    indexRef.current = 0;
    setCurrentIndex(0);

    const w = arenaWrapRef.current?.clientWidth || arenaSize.w;
    const h = arenaWrapRef.current?.clientHeight || arenaSize.h;
    cursorRef.current = { x: w / 2, y: h / 2 };

    const activePart = partRef.current;
    if (activePart === 'enemy') {
      setTotalForPart(enemyScheduleRef.current.length);
      spawnTargetForIndex(0, 'enemy', w, h);
    } else {
      setTotalForPart(crosshairScheduleRef.current.length);
      const firstCh = crosshairScheduleRef.current[0]?.crosshair;
      if (firstCh) {
        showFloatingBanner(`เริ่มสีเป้าเล็ง: ${firstCh.name} (1/7)`);
      }
      spawnTargetForIndex(0, 'crosshair', w, h);
    }
  }, [arenaSize.h, arenaSize.w, showFloatingBanner, spawnTargetForIndex]);

  const startNewTest = useCallback(() => {
    enemyScheduleRef.current = buildEnemySchedule(lengthMode);
    crosshairScheduleRef.current = buildCrosshairSchedule();
    enemyTrialsRef.current = [];
    crosshairTrialsRef.current = [];
    particlesRef.current = [];
    floatingTextsRef.current = [];

    partRef.current = 'enemy';
    setPart('enemy');
    indexRef.current = 0;
    setCurrentIndex(0);
    setTotalForPart(enemyScheduleRef.current.length);

    waitingRef.current = true;
    runningRef.current = false;
    setWaitingToStartPart(true);
    setBannerMessage(null);
    setPhase('test');

    const first = enemyScheduleRef.current[0];
    if (first) {
      setActiveLabelInfo({
        primary: first.color.name,
        primaryHex: first.color.hex,
        bgName: `${first.bg.name} (${first.bg.mapExamples})`,
      });
    }
  }, [lengthMode]);

  const handleCancelTest = useCallback(() => {
    runningRef.current = false;
    waitingRef.current = true;
    setBannerMessage(null);
    setPhase(stats ? 'result' : 'setup');
  }, [stats]);

  // Keyboard shortcuts: Spacebar to start part, Escape to cancel
  useEffect(() => {
    if (phase !== 'test') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && waitingRef.current) {
        e.preventDefault();
        beginCurrentPart();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        handleCancelTest();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, beginCurrentPart, handleCancelTest]);

  // Canvas mouse tracking
  const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    cursorRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }, []);

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!runningRef.current || waitingRef.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / Math.max(1, rect.width);
      const scaleY = canvas.height / Math.max(1, rect.height);
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;
      cursorRef.current = { x: cx, y: cy };

      const target = targetRef.current;
      if (!target || !target.visible) {
        if (target && !target.visible) {
          floatingTextsRef.current.push({
            x: cx,
            y: cy - 18,
            text: 'รอเป้าโผล่ก่อนยิง!',
            color: '#FBBF24',
            alpha: 1,
            vy: -32,
          });
        }
        return;
      }

      target.clicksOnTarget += 1;
      const dist = Math.hypot(cx - target.x, cy - target.y);

      if (dist <= target.radius + 2) {
        // Hit!
        const now = performance.now();
        const elapsedMs = Math.max(95, Math.min(2500, Math.round(now - target.visibleAt)));
        playTone('hit');

        const activePart = partRef.current;
        const idx = indexRef.current;

        let particleColor = '#34D399';
        if (activePart === 'enemy') {
          const item = enemyScheduleRef.current[idx];
          if (item) {
            particleColor = item.color.hex;
            enemyTrialsRef.current.push({
              colorId: item.color.id,
              bgId: item.bg.id,
              brightness: item.bg.brightness,
              reactionMs: elapsedMs,
              clicks: target.clicksOnTarget,
              hits: 1,
            });
          }
        } else {
          const item = crosshairScheduleRef.current[idx];
          if (item) {
            particleColor = item.crosshair.hex;
            crosshairTrialsRef.current.push({
              colorId: item.crosshair.id,
              bgId: item.bg.id,
              enemyColorId: item.enemyHighlight.id,
              timeToTargetMs: elapsedMs,
              clicks: target.clicksOnTarget,
              hits: 1,
            });
          }
        }

        for (let i = 0; i < 10; i += 1) {
          const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
          const speed = 75 + Math.random() * 140;
          particlesRef.current.push({
            x: target.x,
            y: target.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            color: particleColor,
            size: 2.2 + Math.random() * 2.2,
          });
        }

        floatingTextsRef.current.push({
          x: target.x,
          y: target.y - target.radius - 10,
          text: `${elapsedMs}ms`,
          color: elapsedMs <= 260 ? '#34D399' : '#F8FAFC',
          alpha: 1,
          vy: -42,
        });

        const nextIdx = idx + 1;
        const total =
          activePart === 'enemy'
            ? enemyScheduleRef.current.length
            : crosshairScheduleRef.current.length;

        if (nextIdx >= total) {
          if (activePart === 'enemy') {
            // Transition smoothly to Part 2 Ready Overlay
            runningRef.current = false;
            waitingRef.current = true;
            targetRef.current = null;
            partRef.current = 'crosshair';
            setPart('crosshair');
            indexRef.current = 0;
            setCurrentIndex(0);
            setTotalForPart(crosshairScheduleRef.current.length);
            setWaitingToStartPart(true);
            setBannerMessage(null);

            const firstCh = crosshairScheduleRef.current[0];
            if (firstCh) {
              setActiveLabelInfo({
                primary: firstCh.crosshair.thaiLabel,
                primaryHex: firstCh.crosshair.hex,
                bgName: `${firstCh.bg.name} (${firstCh.bg.mapExamples})`,
              });
            }
          } else {
            // Completed both parts!
            void finalizeAllTests();
          }
        } else {
          indexRef.current = nextIdx;
          setCurrentIndex(nextIdx);
          spawnTargetForIndex(nextIdx, activePart, canvas.width, canvas.height);
        }
      } else {
        // Missed shot
        playTone('miss');
        floatingTextsRef.current.push({
          x: cx,
          y: cy - 12,
          text: 'MISS',
          color: '#F87171',
          alpha: 0.9,
          vy: -26,
        });
      }
    },
    [finalizeAllTests, playTone, spawnTargetForIndex]
  );

  // 60fps Canvas Draw Loop
  useEffect(() => {
    if (phase !== 'test') return;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }

      const dt =
        lastFrameTimeRef.current > 0
          ? Math.min(0.05, (now - lastFrameTimeRef.current) / 1000)
          : 0.016;
      lastFrameTimeRef.current = now;

      const w = canvas.width;
      const h = canvas.height;
      const activePart = partRef.current;
      const idx = indexRef.current;

      // Determine active background, target highlight, and crosshair color
      let bgDef: ValorantMapBgDef = VALORANT_MAP_BACKGROUNDS[1];
      let enemyDef: EnemyHighlightDef = ENEMY_HIGHLIGHT_COLORS[0];
      let crosshairColorHex = '#FFFFFF';
      let drawCrosshairOutline = true;

      if (activePart === 'enemy') {
        const item = enemyScheduleRef.current[idx] ?? enemyScheduleRef.current[0];
        if (item) {
          bgDef = item.bg;
          enemyDef = item.color;
        }
        crosshairColorHex = '#F8FAFC';
        drawCrosshairOutline = true;
      } else {
        const item = crosshairScheduleRef.current[idx] ?? crosshairScheduleRef.current[0];
        if (item) {
          bgDef = item.bg;
          enemyDef = item.enemyHighlight;
          crosshairColorHex = item.crosshair.hex;
        }
        // Minimal outline so true color contrast vs map background/highlight is genuinely tested
        drawCrosshairOutline = false;
      }

      // 1. Draw Valorant Map Environment Simulation
      ctx.fillStyle = bgDef.bgHex;
      ctx.fillRect(0, 0, w, h);

      // Tactical horizon / wall / floor bands mimicking Valorant site geometry
      const horizonY = Math.round(h * 0.62);
      ctx.fillStyle = bgDef.floorHex;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Subtle architectural boxes/pillars in background
      ctx.fillStyle = bgDef.accentHex;
      ctx.fillRect(Math.round(w * 0.06), Math.round(horizonY - h * 0.34), Math.round(w * 0.12), Math.round(h * 0.34));
      ctx.fillRect(Math.round(w * 0.81), Math.round(horizonY - h * 0.28), Math.round(w * 0.13), Math.round(h * 0.28));
      ctx.fillRect(Math.round(w * 0.42), Math.round(horizonY - h * 0.16), Math.round(w * 0.16), Math.round(h * 0.16));

      // Subtle perspective grid
      ctx.strokeStyle = bgDef.gridHex;
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 80) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, horizonY);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

      // 2. Reveal target when foreperiod expires
      const target = targetRef.current;
      if (runningRef.current && !waitingRef.current && target) {
        if (!target.visible && now >= target.visibleAt) {
          target.visible = true;
          target.visibleAt = now;
        }

        if (target.visible) {
          // Valorant Fresnel enemy highlight glow + neutral dark head/gear core
          ctx.save();
          ctx.shadowColor = enemyDef.glowHex;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#2E3440';
          ctx.fill();

          // Bright highlight outline (double pass for authentic Valorant outline look)
          ctx.lineWidth = 4;
          ctx.strokeStyle = enemyDef.hex;
          ctx.stroke();
          ctx.restore();

          // Crisp inner highlight rim
          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius - 2, 0, Math.PI * 2);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = enemyDef.glowHex;
          ctx.stroke();

          // Subtle visor detail inside silhouette
          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius * 0.32, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.fill();
        }
      }

      // 3. Update & render particles
      const aliveParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= dt * 2.4;
        if (p.alpha > 0.02) {
          aliveParticles.push(p);
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      particlesRef.current = aliveParticles;

      // 4. Update & render floating ms/MISS texts
      const aliveTexts: FloatingFeedback[] = [];
      for (const ft of floatingTextsRef.current) {
        ft.y += ft.vy * dt;
        ft.alpha -= dt * 1.35;
        if (ft.alpha > 0.02) {
          aliveTexts.push(ft);
          ctx.save();
          ctx.globalAlpha = ft.alpha;
          ctx.font = 'bold 13px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          // Subtle pill-less shadow so text is legible on both snow & dark concrete
          ctx.fillStyle = 'rgba(11, 14, 20, 0.78)';
          ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, ft.x, ft.y);
          ctx.restore();
        }
      }
      floatingTextsRef.current = aliveTexts;

      // 5. Render authentic Valorant Crosshair at cursor
      if (!waitingRef.current) {
        const cx = cursorRef.current.x;
        const cy = cursorRef.current.y;
        const gap = 3;
        const len = 7;
        const thick = 2;

        ctx.save();
        if (drawCrosshairOutline) {
          ctx.fillStyle = 'rgba(11, 14, 20, 0.85)';
          // Outlined bars for Part 1 neutral reticle
          ctx.fillRect(cx - thick / 2 - 1, cy - gap - len - 1, thick + 2, len + 2);
          ctx.fillRect(cx - thick / 2 - 1, cy + gap - 1, thick + 2, len + 2);
          ctx.fillRect(cx - gap - len - 1, cy - thick / 2 - 1, len + 2, thick + 2);
          ctx.fillRect(cx + gap - 1, cy - thick / 2 - 1, len + 2, thick + 2);
        } else {
          // Very faint shadow hairline (0.18 opacity) realistic to low-outline Valorant crosshairs
          ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
          ctx.fillRect(cx - thick / 2 - 0.5, cy - gap - len - 0.5, thick + 1, len + 1);
          ctx.fillRect(cx - thick / 2 - 0.5, cy + gap - 0.5, thick + 1, len + 1);
          ctx.fillRect(cx - gap - len - 0.5, cy - thick / 2 - 0.5, len + 1, thick + 1);
          ctx.fillRect(cx + gap - 0.5, cy - thick / 2 - 0.5, len + 1, thick + 1);
        }

        ctx.fillStyle = crosshairColorHex;
        ctx.fillRect(cx - thick / 2, cy - gap - len, thick, len);
        ctx.fillRect(cx - thick / 2, cy + gap, thick, len);
        ctx.fillRect(cx - gap - len, cy - thick / 2, len, thick);
        ctx.fillRect(cx + gap, cy - thick / 2, len, thick);
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(render);
    };

    lastFrameTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(render);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase]);

  const handleRetryAi = useCallback(async () => {
    if (!stats || isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      const updated = await requestVisualAnalysis(stats);
      setAiResult(updated);
      try {
        localStorage.setItem(
          VISUAL_RESULT_STORAGE_KEY,
          JSON.stringify({ stats, aiResult: updated })
        );
      } catch {
        // Ignore storage error
      }
    } finally {
      setIsAnalyzing(false);
    }
  }, [isAnalyzing, stats]);

  const winningEnemyDef = useMemo(() => {
    const id = aiResult?.recommendedEnemyColorId;
    return ENEMY_HIGHLIGHT_COLORS.find((e) => e.id === id) ?? ENEMY_HIGHLIGHT_COLORS[2];
  }, [aiResult]);

  const winningCrosshairDef = useMemo(() => {
    const id = aiResult?.recommendedCrosshairColorId;
    return CROSSHAIR_COLORS.find((c) => c.id === id) ?? CROSSHAIR_COLORS[3];
  }, [aiResult]);

  const previewBgDef = useMemo(
    () => VALORANT_MAP_BACKGROUNDS.find((b) => b.id === previewBgId) ?? VALORANT_MAP_BACKGROUNDS[0],
    [previewBgId]
  );

  const enemyChartMaxMs = useMemo(() => {
    if (!stats) return 450;
    const maxVal = Math.max(...stats.enemyColors.map((e) => e.avgReactionMs), 250);
    return Math.ceil(maxVal * 1.15);
  }, [stats]);

  const crosshairChartMaxMs = useMemo(() => {
    if (!stats) return 450;
    const maxVal = Math.max(...stats.crosshairColors.map((c) => c.avgTimeToTargetMs), 250);
    return Math.ceil(maxVal * 1.15);
  }, [stats]);

  return (
    <div className="h-full w-full overflow-y-auto bg-[#0B0E14] text-[#F1F5F9]">
      <div className="mx-auto max-w-6xl space-y-5 p-4 lg:p-6">
        {/* Top Setup / Control Header */}
        <section className="border border-[#263145] bg-[#111620] p-4 lg:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#263145] pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
                <Eye className="h-4 w-4" />
                <span>AI Visual &amp; Color Contrast Lab</span>
              </div>
              <h1 className="font-display text-xl font-bold text-[#F1F5F9] sm:text-2xl">
                ทดสอบสีขอบตัวศัตรู &amp; สีเป้าเล็ง (AI Visual &amp; Color Test)
              </h1>
              <p className="max-w-2xl text-xs leading-relaxed text-[#94A3B8]">
                วัดความเร็วการตอบสนองของสายตาจริงบนฉากหลังโทนแผนที่ Valorant เพื่อหาคู่{' '}
                <strong className="text-[#F1F5F9]">Enemy Highlight + Crosshair Color</strong>{' '}
                ที่สายตาคุณมองเห็นไวที่สุดและสีไม่กลืนกัน
              </p>
            </div>

            {phase !== 'test' && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex border border-[#263145] bg-[#0B0E14] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setLengthMode('quick')}
                    className={`px-3 py-1.5 font-semibold transition-colors ${
                      lengthMode === 'quick'
                        ? 'bg-[#22D3EE] text-[#0B0E14]'
                        : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    โหมดเร็ว (12 + 35 เป้า)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLengthMode('standard')}
                    className={`px-3 py-1.5 font-semibold transition-colors ${
                      lengthMode === 'standard'
                        ? 'bg-[#FF4655] text-white'
                        : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    มาตรฐานแนะนำ (24 + 35 เป้า)
                  </button>
                </div>

                {stats && phase === 'setup' && (
                  <button
                    type="button"
                    onClick={() => setPhase('result')}
                    className="border border-[#263145] bg-[#171E2B] px-3 py-2 text-xs font-semibold text-[#CBD5E1] hover:border-[#475569] hover:text-white"
                  >
                    ดูผลล่าสุด
                  </button>
                )}
              </div>
            )}
          </div>

          {phase === 'setup' && (
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Part 1 Overview */}
                <div className="border border-[#263145] bg-[#0B0E14] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#FF4655]">
                      ส่วนที่ 1: ทดสอบสีขอบตัวศัตรู (Enemy Highlight)
                    </h2>
                    <span className="font-mono-tabular text-xs font-semibold text-[#94A3B8]">
                      {lengthMode === 'quick' ? '12 เป้า' : '24 เป้า'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#94A3B8]">
                    สุ่มเกิดเป้าบนฉากหลัง 3 โทนแผนที่จริงในเกม และวัดความเร็วตอบสนอง (ms) + ความแม่นยำ (%)
                    แยกตามสีขอบตัวละครครบทั้ง 4 แบบ
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {ENEMY_HIGHLIGHT_COLORS.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-2 border border-[#263145] bg-[#111620] px-2.5 py-1.5 text-xs"
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border-2 bg-[#2E3440]"
                          style={{ borderColor: c.hex, boxShadow: `0 0 8px ${c.glowHex}` }}
                        />
                        <span className="truncate text-[#E2E8F0]">{c.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-[#94A3B8]">
                    {VALORANT_MAP_BACKGROUNDS.map((bg) => (
                      <span
                        key={bg.id}
                        className="inline-flex items-center gap-1.5 border border-[#263145] bg-[#111620] px-2 py-1"
                      >
                        <span
                          className="h-2.5 w-2.5 border border-white/20"
                          style={{ backgroundColor: bg.bgHex }}
                        />
                        {bg.name} ({bg.mapExamples})
                      </span>
                    ))}
                  </div>
                </div>

                {/* Part 2 Overview */}
                <div className="border border-[#263145] bg-[#0B0E14] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#22D3EE]">
                      ส่วนที่ 2: ทดสอบสีเป้าเล็ง (Crosshair Visibility)
                    </h2>
                    <span className="font-mono-tabular text-xs font-semibold text-[#94A3B8]">
                      35 เป้า (สลับทุก 5 เป้า)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#94A3B8]">
                    ระบบจะเปลี่ยนสีเป้าเล็งบนหน้าจออัตโนมัติทุกๆ 5 เป้าหมาย ครบทั้ง 7 สีมาตรฐานของ Valorant
                    เพื่อวัดความเร็วล็อกเป้า (Time to Target) และอัตราการยิงพลาด (Miss Rate %)
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 pt-1">
                    {CROSSHAIR_COLORS.map((ch) => (
                      <div
                        key={ch.id}
                        className="flex items-center gap-2 border border-[#263145] bg-[#111620] px-2 py-1.5 text-[11px]"
                      >
                        <span
                          className="h-3 w-3 shrink-0 border border-white/15"
                          style={{ backgroundColor: ch.hex }}
                        />
                        <span className="truncate text-[#E2E8F0]">{ch.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs text-[#94A3B8]">
                  คำแนะนำ: ปรับความสว่างหน้าจอและเปิดไฟห้องตามปกติที่เล่นเกมจริง เพื่อผลลัพธ์แม่นยำที่สุด
                </div>
                <button
                  type="button"
                  onClick={startNewTest}
                  className="flex items-center gap-2 bg-[#FF4655] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#E03545] active:scale-[0.99]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  เริ่มทดสอบสายตา 2 ส่วนต่อเนื่อง
                </button>
              </div>
            </div>
          )}
        </section>

        {/* FULL-SCREEN RESPONSIVE TEST ARENA */}
        {phase === 'test' && (
          <div className="fixed inset-0 z-50 flex flex-col justify-between gap-2.5 overflow-hidden bg-[#0B0E14] p-4 sm:p-5 select-none">
            {/* Top Stage Bar */}
            <div className="grid shrink-0 grid-cols-2 gap-2 text-center text-xs">
              <div
                className={`border py-2 font-bold transition-colors ${
                  part === 'enemy'
                    ? 'border-[#FF4655] bg-[#FF4655]/20 text-[#FF4655]'
                    : 'border-[#263145] bg-[#111620] text-[#64748B]'
                }`}
              >
                ส่วนที่ 1/2: ทดสอบสีขอบตัวศัตรู (4 สี × 3 แมพ)
              </div>
              <div
                className={`border py-2 font-bold transition-colors ${
                  part === 'crosshair'
                    ? 'border-[#22D3EE] bg-[#22D3EE]/20 text-[#22D3EE]'
                    : 'border-[#263145] bg-[#111620] text-[#64748B]'
                }`}
              >
                ส่วนที่ 2/2: ทดสอบสีเป้าเล็ง (7 สีมาตรฐาน · สลับทุก 5 เป้า)
              </div>
            </div>

            {/* Locked Arena Container */}
            <div
              ref={arenaWrapRef}
              className="relative flex-1 min-h-0 w-full overflow-hidden border border-[#263145] bg-[#0B0E14] shadow-2xl"
            >
              <canvas
                ref={canvasRef}
                width={arenaSize.w}
                height={arenaSize.h}
                onMouseMove={handleCanvasMouseMove}
                onMouseDown={handleCanvasMouseDown}
                className="block h-full w-full"
                style={{ cursor: waitingToStartPart ? 'default' : 'none' }}
                aria-label="พื้นที่ทดสอบสีขอบศัตรูและสีเป้าเล็ง"
              />

              {/* Floating Banner (position: absolute -> zero layout shift) */}
              {bannerMessage && !waitingToStartPart && (
                <div className="pointer-events-none absolute top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap border border-[#22D3EE]/60 bg-[#0B0E14]/90 px-4 py-1.5 text-xs font-bold text-[#22D3EE] shadow-lg backdrop-blur-sm">
                  {bannerMessage}
                </div>
              )}

              {/* Ready Overlay between setups and parts */}
              {waitingToStartPart && (
                <div
                  onMouseDown={(e) => e.stopPropagation()}
                  className="absolute inset-0 z-20 flex items-center justify-center bg-[#0B0E14]/80 p-4 backdrop-blur-sm cursor-default"
                >
                  <div
                    className={`w-full max-w-lg border bg-[#111620]/95 p-6 text-center shadow-2xl space-y-4 ${
                      part === 'enemy' ? 'border-[#FF4655]/50' : 'border-[#22D3EE]/50'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 text-xs font-bold">
                      <span
                        className={`border px-2.5 py-0.5 ${
                          part === 'enemy'
                            ? 'border-[#FF4655]/40 bg-[#FF4655]/15 text-[#FF4655]'
                            : 'border-[#22D3EE]/40 bg-[#22D3EE]/15 text-[#22D3EE]'
                        }`}
                      >
                        {part === 'enemy' ? 'PART 1 OF 2' : 'PART 2 OF 2'}
                      </span>
                      <span className="border border-[#263145] bg-[#0B0E14] px-2.5 py-0.5 font-mono-tabular text-[#FBBF24]">
                        {totalForPart} เป้าหมาย
                      </span>
                    </div>

                    {part === 'enemy' ? (
                      <div className="space-y-2">
                        <h3 className="font-display text-xl font-bold text-[#FF4655]">
                          ส่วนที่ 1: ทดสอบสีขอบตัวศัตรู (Enemy Highlight)
                        </h3>
                        <p className="text-sm leading-relaxed text-[#F1F5F9]">
                          สังเกตเป้าวงกลมที่โผล่บนพื้นหลังแมพสว่าง-มืด แล้วคลิกยิงให้ไวและแม่นยำที่สุด
                        </p>
                        <p className="text-xs text-[#94A3B8]">
                          ทดสอบครบ 4 สีขอบ (Red, Purple, Yellow-P, Yellow-D) บนฉาก Bind / Ascent / Icebox
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <h3 className="font-display text-xl font-bold text-[#22D3EE]">
                          ส่วนที่ 2: ทดสอบสีเป้าเล็ง (7 สีมาตรฐาน Valorant)
                        </h3>
                        <p className="text-sm leading-relaxed text-[#F1F5F9]">
                          เป้าเล็งของคุณจะสลับสีอัตโนมัติทุกๆ 5 เป้าหมายบนฉากหลังที่เปลี่ยนไปเรื่อยๆ
                        </p>
                        <p className="text-xs text-[#94A3B8]">
                          ระบบจะวัดเวลาล็อกเป้า (Time to Target) และอัตราการยิงพลาดของเป้าทั้ง 7 สี
                        </p>
                      </div>
                    )}

                    <div className="pt-2 space-y-2">
                      <button
                        type="button"
                        onClick={beginCurrentPart}
                        className={`inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold transition-colors ${
                          part === 'enemy'
                            ? 'bg-[#FF4655] text-white hover:bg-[#E03545]'
                            : 'bg-[#22D3EE] text-[#0B0E14] hover:bg-[#06B6D4]'
                        }`}
                      >
                        <Play className="h-4 w-4 fill-current" />
                        คลิกเพื่อเริ่มทดสอบ (หรือกด Spacebar)
                      </button>
                      <div className="text-[11px] text-[#64748B]">
                        อย่ารีบคลิกก่อนเป้าโผล่บนจอ — รอเห็นเป้าแล้วค่อยลั่นไก
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Fixed-height Bottom Telemetry Bar */}
            <div className="flex h-8 shrink-0 items-center justify-between gap-3 text-xs text-[#94A3B8]">
              <div className="flex min-w-0 items-center gap-3 truncate">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F1F5F9]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 border border-white/25"
                    style={{ backgroundColor: activeLabelInfo.primaryHex }}
                  />
                  {part === 'enemy' ? 'สีขอบศัตรู:' : 'สีเป้าเล็ง:'} {activeLabelInfo.primary}
                </span>
                <span className="hidden sm:inline text-[#64748B]">|</span>
                <span className="hidden sm:inline truncate">ฉาก: {activeLabelInfo.bgName}</span>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="font-mono-tabular font-bold text-[#F1F5F9]">
                  เป้าหมายที่ {Math.min(currentIndex + 1, totalForPart)} / {totalForPart}
                </span>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((v) => !v)}
                  className="border border-[#263145] bg-[#111620] p-1 text-[#94A3B8] hover:text-[#F1F5F9]"
                  title={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
                >
                  {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleCancelTest}
                  className="border border-[#F87171]/50 bg-[#F87171]/10 px-2.5 py-1 text-[11px] font-semibold text-[#F87171] hover:bg-[#F87171]/20"
                >
                  ESC / ยกเลิก
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VISUAL PROFILE RESULT & AI RECOMMENDATION */}
        {phase === 'result' && stats && aiResult && (
          <div className="space-y-5">
            {/* Best Setup AI Recommendation Hero */}
            <section className="border border-[#22D3EE]/50 bg-[#111620] p-5">
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#22D3EE]">
                      <Sparkles className="h-4 w-4" />
                      Visual Profile Result · Best Setup ที่ AI แนะนำ
                    </span>
                    <span className="font-mono-tabular text-[#64748B]">
                      ({aiResult.source === 'gemini' ? 'Gemini Visual Analysis' : 'Algorithm Analysis'})
                    </span>
                  </div>

                  <p className="text-base font-bold leading-relaxed text-[#F1F5F9] sm:text-lg">
                    {aiResult.bestSetupHeadline}
                  </p>

                  {/* Recommended Pair Cards */}
                  <div className="grid gap-3 sm:grid-cols-2 pt-1">
                    <div className="flex items-center gap-3 border border-[#263145] bg-[#0B0E14] p-3">
                      <span
                        className="h-9 w-9 shrink-0 rounded-full border-4 bg-[#2E3440]"
                        style={{
                          borderColor: winningEnemyDef.hex,
                          boxShadow: `0 0 12px ${winningEnemyDef.glowHex}`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#94A3B8]">Enemy Highlight ที่แนะนำ</div>
                        <div className="truncate text-sm font-bold text-[#F1F5F9]">
                          {winningEnemyDef.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 border border-[#263145] bg-[#0B0E14] p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#263145] bg-[#1F242D]">
                        <Crosshair className="h-5 w-5" style={{ color: winningCrosshairDef.hex }} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#94A3B8]">Crosshair Color ที่แนะนำ</div>
                        <div className="truncate text-sm font-bold text-[#F1F5F9]">
                          {winningCrosshairDef.thaiLabel}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Best-Setup Visual Swatch Preview */}
                <div className="border border-[#263145] bg-[#0B0E14] p-3 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                    <span>ตัวอย่างสีจริงบนฉากแมพ</span>
                    <div className="flex gap-1">
                      {VALORANT_MAP_BACKGROUNDS.map((bg) => (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => setPreviewBgId(bg.id)}
                          className={`border px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                            previewBgId === bg.id
                              ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                              : 'border-[#263145] text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {bg.mapExamples.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    className="relative flex h-32 items-center justify-center overflow-hidden border border-[#263145]"
                    style={{ backgroundColor: previewBgDef.bgHex }}
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 h-10"
                      style={{ backgroundColor: previewBgDef.floorHex }}
                    />
                    {/* Simulated Enemy Circle with Winning Highlight */}
                    <div
                      className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 bg-[#2E3440]"
                      style={{
                        borderColor: winningEnemyDef.hex,
                        boxShadow: `0 0 14px ${winningEnemyDef.glowHex}`,
                      }}
                    >
                      {/* Crosshair overlaid */}
                      <div className="relative h-6 w-6">
                        <span
                          className="absolute left-1/2 top-0 h-2 w-0.5 -translate-x-1/2"
                          style={{ backgroundColor: winningCrosshairDef.hex }}
                        />
                        <span
                          className="absolute bottom-0 left-1/2 h-2 w-0.5 -translate-x-1/2"
                          style={{ backgroundColor: winningCrosshairDef.hex }}
                        />
                        <span
                          className="absolute left-0 top-1/2 h-0.5 w-2 -translate-y-1/2"
                          style={{ backgroundColor: winningCrosshairDef.hex }}
                        />
                        <span
                          className="absolute right-0 top-1/2 h-0.5 w-2 -translate-y-1/2"
                          style={{ backgroundColor: winningCrosshairDef.hex }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-center text-[11px] text-[#94A3B8]">
                    {previewBgDef.name} ({previewBgDef.mapExamples})
                  </div>
                </div>
              </div>
            </section>

            {/* Bar Charts Row: Enemy Highlight vs Crosshair Colors */}
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Chart 1: Enemy Highlight Reaction Time */}
              <section className="border border-[#263145] bg-[#111620] p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-[#263145] pb-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
                      <BarChart3 className="h-4 w-4 text-[#FF4655]" />
                      กราฟเปรียบเทียบ Reaction Time สีขอบศัตรู (ms)
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                      แท่งสั้นกว่า = ตอบสนองเร็วกว่า · เทียบทั้ง 4 สีขอบตัวละคร
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#94A3B8]">
                    เฉลี่ย {stats.overallEnemyAvgMs}ms
                  </span>
                </div>

                <div className="space-y-3">
                  {[...stats.enemyColors]
                    .sort((a, b) => (a.avgReactionMs || 9999) - (b.avgReactionMs || 9999))
                    .map((item, idx) => {
                      const pct = Math.max(
                        12,
                        Math.min(100, Math.round((item.avgReactionMs / enemyChartMaxMs) * 100))
                      );
                      const isWinner = item.colorId === winningEnemyDef.id;
                      return (
                        <div key={item.colorId} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="h-3 w-3 shrink-0 rounded-full border-2 bg-[#2E3440]"
                                style={{ borderColor: item.hex }}
                              />
                              <span className={`truncate font-semibold ${isWinner ? 'text-[#34D399]' : 'text-[#E2E8F0]'}`}>
                                #{idx + 1} {item.name}
                              </span>
                              {isWinner && (
                                <span className="border border-[#34D399]/50 bg-[#34D399]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#34D399]">
                                  เร็วสุด
                                </span>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-3 font-mono-tabular">
                              <span className="text-[11px] text-[#94A3B8]">แม่น {item.accuracyPct}%</span>
                              <span className="font-bold text-[#F1F5F9]">{item.avgReactionMs}ms</span>
                            </div>
                          </div>
                          <div className="h-3.5 w-full overflow-hidden border border-[#263145] bg-[#0B0E14]">
                            <div
                              className="h-full transition-all duration-500"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: item.hex,
                                opacity: isWinner ? 1 : 0.78,
                              }}
                            />
                          </div>
                          <div className="flex justify-between text-[10px] text-[#64748B] font-mono-tabular">
                            <span>แมพสว่าง: {item.brightAvgMs}ms</span>
                            <span>แมพมืด: {item.darkAvgMs}ms</span>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Background Luminance Breakdown */}
                <div className="border-t border-[#263145] pt-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#CBD5E1]">
                    <span>ความเร็วแยกตามสภาพแสงพื้นหลัง (Map Tone)</span>
                    <span className="font-mono-tabular text-[11px] text-[#94A3B8]">
                      สว่าง {stats.brightAvgMs}ms vs มืด {stats.darkAvgMs}ms
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {stats.backgrounds.map((bg) => (
                      <div key={bg.bgId} className="border border-[#263145] bg-[#0B0E14] p-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#E2E8F0]">
                          {bg.brightness === 'bright' ? (
                            <Sun className="h-3.5 w-3.5 text-[#FBBF24]" />
                          ) : (
                            <Moon className="h-3.5 w-3.5 text-[#38BDF8]" />
                          )}
                          <span className="truncate">{bg.mapExamples}</span>
                        </div>
                        <div className="mt-1 font-mono-tabular text-sm font-bold text-[#F1F5F9]">
                          {bg.avgReactionMs}ms
                        </div>
                        <div className="font-mono-tabular text-[10px] text-[#94A3B8]">
                          แม่นยำ {bg.accuracyPct}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Chart 2: Crosshair Visibility & Time-to-Target */}
              <section className="border border-[#263145] bg-[#111620] p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-[#263145] pb-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
                      <Crosshair className="h-4 w-4 text-[#22D3EE]" />
                      กราฟเปรียบเทียบ Time to Target สีเป้าเล็ง 7 สี (ms)
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                      แท่งสั้นกว่า = มองเห็นและล็อกเป้าไวกว่า · เทียบกับ Miss Rate %
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#94A3B8]">
                    เฉลี่ย {stats.overallCrosshairAvgMs}ms
                  </span>
                </div>

                <div className="space-y-2.5">
                  {[...stats.crosshairColors]
                    .sort((a, b) => (a.avgTimeToTargetMs || 9999) - (b.avgTimeToTargetMs || 9999))
                    .map((item, idx) => {
                      const pct = Math.max(
                        12,
                        Math.min(
                          100,
                          Math.round((item.avgTimeToTargetMs / crosshairChartMaxMs) * 100)
                        )
                      );
                      const isWinner = item.colorId === winningCrosshairDef.id;
                      const clashesWithEnemy = doColorsClash(winningEnemyDef.id, item.colorId);

                      return (
                        <div key={item.colorId} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="h-3 w-3 shrink-0 border border-white/25"
                                style={{ backgroundColor: item.hex }}
                              />
                              <span className={`truncate font-semibold ${isWinner ? 'text-[#22D3EE]' : 'text-[#E2E8F0]'}`}>
                                #{idx + 1} {item.name}
                              </span>
                              {isWinner && (
                                <span className="border border-[#22D3EE]/50 bg-[#22D3EE]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#22D3EE]">
                                  Best Pair
                                </span>
                              )}
                              {clashesWithEnemy && !isWinner && (
                                <span className="border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-1.5 py-0.5 text-[10px] text-[#FBBF24]">
                                  สีใกล้ขอบศัตรู
                                </span>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-3 font-mono-tabular">
                              <span
                                className={`text-[11px] ${
                                  item.missRatePct > 15 ? 'text-[#F87171]' : 'text-[#94A3B8]'
                                }`}
                              >
                                พลาด {item.missRatePct}%
                              </span>
                              <span className="font-bold text-[#F1F5F9]">
                                {item.avgTimeToTargetMs}ms
                              </span>
                            </div>
                          </div>
                          <div className="h-3 w-full overflow-hidden border border-[#263145] bg-[#0B0E14]">
                            <div
                              className="h-full transition-all duration-500"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: item.hex,
                                opacity: isWinner ? 1 : 0.8,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </section>
            </div>

            {/* Detailed AI Coaching Insights & Settings Advice */}
            <section className="border border-[#263145] bg-[#111620] p-4 lg:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263145] pb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
                  <ShieldCheck className="h-4 w-4 text-[#34D399]" />
                  <span>ผลวิเคราะห์ความไวสายตาและคำแนะนำตั้งค่าในเกม</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRetryAi}
                    disabled={isAnalyzing}
                    className="flex items-center gap-1.5 border border-[#263145] bg-[#0B0E14] px-3 py-1.5 text-xs font-semibold text-[#CBD5E1] hover:border-[#22D3EE] hover:text-[#22D3EE] disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    {isAnalyzing ? 'กำลังวิเคราะห์ด้วย AI...' : 'ขอ AI วิเคราะห์ใหม่'}
                  </button>
                  <button
                    type="button"
                    onClick={startNewTest}
                    className="flex items-center gap-1.5 bg-[#FF4655] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#E03545]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    ทดสอบใหม่อีกครั้ง
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="border border-[#263145] bg-[#0B0E14] p-3.5 space-y-1.5">
                  <div className="text-xs font-bold text-[#22D3EE]">สรุปการตอบสนองของสายตา</div>
                  <p className="text-xs leading-relaxed text-[#CBD5E1]">
                    {aiResult.eyeProfileSummary}
                  </p>
                </div>
                <div className="border border-[#263145] bg-[#0B0E14] p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#FBBF24]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>จุดที่สีกลืนกับฉาก / ควรหลีกเลี่ยง</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#CBD5E1]">
                    {aiResult.camouflageWarning}
                  </p>
                </div>
              </div>

              <div className="border border-[#263145] bg-[#0B0E14] p-3.5 space-y-2">
                <div className="text-xs font-bold text-[#34D399]">
                  แนวทางปรับตั้งค่าใน Valorant (Actionable Settings):
                </div>
                <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                  {aiResult.inGameTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
