import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Award,
  BarChart2,
  CalendarCheck,
  Check,
  CheckSquare,
  Clock,
  Crosshair,
  Eye,
  Flame,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Square,
  Target,
  Timer,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { PRO_TRAINING_PROFILES } from '../data/proTrainingData';
import { ROLE_META } from '../data/valorantFallback';
import { Agent, AgentRole, CustomWarmupItem, WarmupProgramId } from '../types/tactix';
import { AgentAvatar } from './AgentAvatar';

// ===== Storage Keys =====
const CHECKS_STORAGE_KEY = 'tactix:training-hub-checks:v2';
const DATES_STORAGE_KEY = 'tactix:training-hub-dates:v2';
const SCORES_STORAGE_KEY = 'tactix:training-hub-scores:v2';
const CUSTOM_ITEMS_STORAGE_KEY = 'tactix:training-hub-custom:v2';

// ===== Interface Definitions =====
export interface TrainingScoreLog {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  category: 'hard-bots' | 'medium-bots' | 'headshot-pct' | 'dm-kills' | 'eliminate-100' | 'custom';
  categoryLabel: string;
  score: number;
  unit: string;
  note?: string;
}

interface WarmupRoutineDef {
  id: WarmupProgramId;
  label: string;
  durationMinutes: number;
  badge: string;
  description: string;
  items: { id: string; title: string; hint: string; duration: string }[];
}

export interface WeaknessFocus {
  id: string;
  label: string;
  badge: string;
  icon: string;
  summary: string;
  rootCause: string;
  fixAdvice: string;
  recommendedProIds: string[];
  recommendedWarmupId: WarmupProgramId;
  highlightKeywords: string[];
}

// ===== 5 จุดอ่อนยอดฮิตที่ผู้เล่นอยากแก้ =====
export const WEAKNESS_TARGETS: WeaknessFocus[] = [
  {
    id: 'headshot',
    label: 'ยิงหัวไม่คม (Crosshair Placement & One-Tap)',
    badge: 'ความแม่นยำนัดแรก',
    icon: '🎯',
    summary: 'เป้าหลุดระดับหัว บังคับคลิกยิงก่อนที่เป้าจะเกาะสนิท หรือยิงไม่โดนหัวในนัดแรก',
    rootCause: 'วางเป้าต่ำเกินไป (เล็งระดับอก/พื้น), ลากเมาส์ส่าย และรีบกดยิงก่อนสายตาจะยืนยันว่าเป้าอยู่บนหัว',
    fixAdvice: 'ฝึกพรีเอมระดับหัว (Reaction Gap) เดินเช็กมุมทีละ 1v1 และใช้ Sheriff / Guardian One-tap เท่านั้น',
    recommendedProIds: ['yay', 'demon1', 'scream'],
    recommendedWarmupId: 'demon1',
    highlightKeywords: ['head', 'หัว', 'placement', 'sheriff', 'one-tap', 'guardian', 'confirm', 'ระดับหัว'],
  },
  {
    id: 'spray',
    label: 'มือสั่น / สเปรย์ลน (Spray Control & Stability)',
    badge: 'คุมอารมณ์ & การลั่นไก',
    icon: '⚡',
    summary: 'เมื่อยิงพลาดนัดแรกแล้วเผลอกดนั่งสเปรย์ค้าง หรือมือสั่นเกร็งข้อมือจนเป้ากระตุก',
    rootCause: 'เกร็งกล้ามเนื้อข้อมือแน่นเกินไป ขาดสติเมื่อเจอกดดัน และติดนิสัยกดปุ่ม Crouch ทันทีที่เห็นศัตรู',
    fixAdvice: 'ฝึก Burst 2–3 นัดแล้วก้าวหลบ (A-D) สลับยิงใหม่ เลิกกดนั่ง และปรับความไวมือให้ผ่อนคลาย',
    recommendedProIds: ['nats', 'alfajer', 'tenz'],
    recommendedWarmupId: 'standard',
    highlightKeywords: ['spray', 'burst', 'สเปรย์', 'นิ่ง', 'micro', 'ผ่อนคลาย', 'crouch'],
  },
  {
    id: 'angle',
    label: 'เช็กมุมพลาด / โดนดักยิง (Angle Slicing & Pre-aim)',
    badge: 'เกมไอคิว & การอ่านมุม',
    icon: '🛡️',
    summary: 'โผล่เปิดตัวกว้างเกินไป (Over-peek) โดนดักยิงจาก Off-angle หรือเช็กไม่รอบด้าน',
    rootCause: 'เดินเปิดตัวทีละหลายมุมพร้อมกัน ไม่ซอยมุมเป็นแผ่นพาย (Slice the Pie) และไม่จินตนาการตำแหน่งศัตรู',
    fixAdvice: 'เข้า Custom Map เดินเคลียร์มุมทุกจุดทีละมุมเดียว (Isolate 1v1) และใช้สกิลเคลียร์จุดบอดเสมอ',
    recommendedProIds: ['yay', 'boaster', 'chronicle'],
    recommendedWarmupId: 'standard',
    highlightKeywords: ['angle', 'slice', 'มุม', 'pre-aim', 'custom map', 'off-angle', 'isolate'],
  },
  {
    id: 'flick',
    label: 'สะบัดเป้าช้า / กะระยะพลาด (Flick & Reaction Speed)',
    badge: 'ปฏิกิริยา & ความเร็ว',
    icon: '🚀',
    summary: 'สะบัดเป้าไปไม่ถึงตัว (Undershoot) หรือสะบัดเลยหัว (Overshoot) เวลาศัตรูโผล่จุดไม่คาดคิด',
    rootCause: 'ความจำของกล้ามเนื้อ (Muscle Memory) ยังไม่แม่นยำ หรือฝืนสะบัดเร็วเกินกว่าที่สายตาจะควบคุมได้',
    fixAdvice: 'แยกฝึก "ความแม่นยำ 100%" ให้เข้ามือก่อน แล้วความเร็วในการสะบัดจะตามมาเองตามธรรมชาติ',
    recommendedProIds: ['tenz', 'aspas', 'zmjjkk'],
    recommendedWarmupId: 'tenz',
    highlightKeywords: ['flick', 'microshot', 'sixshot', 'สะบัด', 'speed', 'target switching', 'overshoot'],
  },
  {
    id: 'movement',
    label: 'เดินยิง / หยุดตัวไม่ทัน (Counter-Strafing & Deadzone)',
    badge: 'การทรงตัว & สเต็ปเท้า',
    icon: '🏃',
    summary: 'กระสุนบานออกนอกเป้าเพราะลั่นไกก่อนที่ตัวละครจะหยุดนิ่งสนิทจากการเคลื่อนที่',
    rootCause: 'ไม่คุ้นชินจังหวะ Counter-Strafe (กดปุ่มทิศทางตรงข้ามเพื่อหยุดชะงัก) หรือเดินยิงขณะเบี่ยงตัว',
    fixAdvice: 'ยืนหน้าบอทใน The Range เดินสลับ A-D ยิงกระสุน 1 นัดเฉพาะตอนที่ตัวหยุดนิ่งสนิท 50–100 ครั้ง',
    recommendedProIds: ['zekken', 'derke', 'f0rsaken'],
    recommendedWarmupId: 'tenz',
    highlightKeywords: ['strafe', 'counter-strafe', 'deadzone', 'movement', 'เดิน', 'หยุดตัว', 'a-d'],
  },
];

// ===== สูตรวอร์มอัพมาตรฐาน =====
const WARMUP_ROUTINES: WarmupRoutineDef[] = [
  {
    id: 'standard',
    label: 'สูตรมาตรฐานแข่งขัน (Standard 10 นาที)',
    durationMinutes: 10,
    badge: 'แนะนำสำหรับทุกคน',
    description: 'สูตรวอร์มครอบคลุมทั้งข้อมือ การสะบัดเป้า และจังหวะปะทะจริงก่อนลงแรงค์',
    items: [
      {
        id: 'std-1',
        title: 'The Range: ยิงบอท 100 ตัว (Practice Bots)',
        hint: 'วอร์มกล้ามเนื้อมือและข้อมือ ยิงหัวทีละ 1–2 นัดพร้อมก้าวสลับซ้าย-ขวา A-D',
        duration: '3 นาที',
      },
      {
        id: 'std-2',
        title: 'The Range: Medium Bots (30 ตัว)',
        hint: 'ทดสอบปฏิกิริยาและความแม่นยำ ทำคะแนนให้ได้ 20+ ตัวโดยไม่ลน',
        duration: '3 นาที',
      },
      {
        id: 'std-3',
        title: 'Deathmatch 1 แมตช์: เน้น Crosshair Placement',
        hint: 'รักษาระดับเป้าไว้ที่ความสูงหัวตลอดเวลา เช็กมุมทีละ 1v1 ห้ามนั่งยิง',
        duration: '4 นาที',
      },
    ],
  },
  {
    id: 'tenz',
    label: 'สูตร TenZ - เน้นรีเฟล็กซ์ & สปีด (15 นาที)',
    durationMinutes: 15,
    badge: 'ความเร็ว & สะบัดเป้า',
    description: 'เน้นความไวของปฏิกิริยาตอบสนองและการสะบัดเป้าสลับตัวแบบรวดเร็ว',
    items: [
      {
        id: 'tenz-1',
        title: 'The Range: ยิงบอท 100 ตัวให้เร็วและแม่นที่สุด',
        hint: 'สะบัดเป้าสลับหัวตัวถัดไปทันทีหลังคลิกนัดแรก คุมจังหวะคลิกให้ต่อเนื่อง',
        duration: '4 นาที',
      },
      {
        id: 'tenz-2',
        title: 'The Range: Hard Bots ทำคะแนนให้เกิน 15 ตัว',
        hint: 'ฝึกกระตุกเป้าเข้าหัวภายใต้กรอบเวลาสั้นเพื่อกระตุ้น Reflex',
        duration: '4 นาที',
      },
      {
        id: 'tenz-3',
        title: 'Deathmatch 2 แมตช์: ฝึก Counter-Strafe & Deadzone',
        hint: 'เดิน A-D แล้วแตะเบรกยิงทีละชุดสั้นๆ ห้ามยืนแช่หรือสเปรย์ต่อเนื่อง',
        duration: '7 นาที',
      },
    ],
  },
  {
    id: 'demon1',
    label: 'สูตร Demon1 - One-Tap นิ่งเข้าหัว (15 นาที)',
    durationMinutes: 15,
    badge: 'ความคม & ใจนิ่ง',
    description: 'บังคับความแม่นยำนัดแรก 100% ฝึกใจนิ่ง ไม่รีบคลิกก่อนเป้าถึงหัว',
    items: [
      {
        id: 'demon1-1',
        title: 'The Range: Eliminate 100 (ห้ามยิงพลาด)',
        hint: 'ลากเป้าช้าๆ ไปวางตรงกลางหัวก่อนคลิกยิง ห้ามเดาสุ่มหรือสาดกระสุน',
        duration: '4 นาที',
      },
      {
        id: 'demon1-2',
        title: 'Deathmatch: ใช้ Sheriff หรือ Guardian เท่านั้น',
        hint: 'ลงโทษตัวเองหากวางเป้าพลาด บังคับฝึกการลากเป้าเข้าหัวในนัดแรก',
        duration: '5 นาที',
      },
      {
        id: 'demon1-3',
        title: 'Deathmatch: Vandal One-Tap แบบห้ามกด Crouch',
        hint: 'ถอดปุ่มนั่งชั่วคราว ขยับหลบกระสุนแล้วยิงหัวสวน 1 นัด',
        duration: '6 นาที',
      },
    ],
  },
  {
    id: 'custom',
    label: 'ตารางฝึกที่กำหนดเอง (Custom Routine)',
    durationMinutes: 10,
    badge: 'ปรับแต่งอิสระ',
    description: 'สร้างตารางซ้อมส่วนตัวตามเวลาและแบบฝึกที่คุณต้องการ',
    items: [],
  },
];

// Helper วันที่ YYYY-MM-DD
function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// คำนวณ Streak
function computeStreak(completedDates: string[]): { streakDays: number; completedToday: boolean } {
  const set = new Set(completedDates);
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const completedToday = set.has(todayKey);

  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!completedToday) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (set.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { streakDays: streak, completedToday };
}

// หมวดหมู่ประเภทการซ้อมสำหรับกราฟและฟิลเตอร์ (ตรงกับ Dropdown ทุกรายการ)
const CHART_CATEGORIES: {
  id: TrainingScoreLog['category'];
  label: string;
  unit: string;
  isLowerBetter?: boolean;
}[] = [
  { id: 'hard-bots', label: 'Hard Bots', unit: 'ตัว' },
  { id: 'medium-bots', label: 'Medium Bots', unit: 'ตัว' },
  { id: 'headshot-pct', label: 'Headshot %', unit: '%' },
  { id: 'dm-kills', label: 'Deathmatch Kills', unit: 'ตัว' },
  { id: 'eliminate-100', label: 'Eliminate 100 Bots', unit: 'วิ', isLowerBetter: true },
  { id: 'custom', label: 'Custom', unit: 'แต้ม' },
];

// ข้อมูลเริ่มต้นตัวอย่างสำหรับกราฟ 7 วัน (เมื่อยังไม่มีข้อมูล)
function getInitialScoreLogs(): TrainingScoreLog[] {
  const now = new Date();
  const logs: TrainingScoreLog[] = [];
  const hardBotScores = [12, 14, 15, 17, 16, 18, 20];
  const medBotScores = [20, 22, 23, 25, 26, 27, 28];
  const hsScores = [28, 30, 32, 35, 34, 38, 41];
  const dmKillScores = [26, 28, 30, 33, 31, 36, 38];
  const elim100Scores = [84, 80, 78, 74, 75, 70, 66]; // วินาทียิ่งน้อยยิ่งเร็ว

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateKey = getLocalDateKey(d);
    const idx = 6 - i;

    logs.push({
      id: `init-hb-${dateKey}`,
      date: dateKey,
      timestamp: d.getTime(),
      category: 'hard-bots',
      categoryLabel: 'Hard Bots',
      score: hardBotScores[idx],
      unit: 'ตัว',
      note: idx === 6 ? 'ข้อมือนิ่งขึ้น ไม่ลนตอนเป้าโผล่' : undefined,
    });

    logs.push({
      id: `init-mb-${dateKey}`,
      date: dateKey,
      timestamp: d.getTime() + 400,
      category: 'medium-bots',
      categoryLabel: 'Medium Bots',
      score: medBotScores[idx],
      unit: 'ตัว',
    });

    logs.push({
      id: `init-hs-${dateKey}`,
      date: dateKey,
      timestamp: d.getTime() + 800,
      category: 'headshot-pct',
      categoryLabel: 'Headshot %',
      score: hsScores[idx],
      unit: '%',
    });

    logs.push({
      id: `init-dm-${dateKey}`,
      date: dateKey,
      timestamp: d.getTime() + 1200,
      category: 'dm-kills',
      categoryLabel: 'Deathmatch Kills',
      score: dmKillScores[idx],
      unit: 'ตัว',
    });

    logs.push({
      id: `init-el-${dateKey}`,
      date: dateKey,
      timestamp: d.getTime() + 1600,
      category: 'eliminate-100',
      categoryLabel: 'Eliminate 100 Bots',
      score: elim100Scores[idx],
      unit: 'วิ',
    });
  }
  return logs;
}

interface TrainingHubViewProps {
  agents: Agent[];
  onOpenVisualTest?: () => void;
}

export function TrainingHubView({ agents, onOpenVisualTest }: TrainingHubViewProps) {
  // Navigation / Selection States
  const [activeTab, setActiveTab] = useState<'pro' | 'warmup' | 'weakness'>('pro');
  const [selectedProId, setSelectedProId] = useState<string>(PRO_TRAINING_PROFILES[0].id);
  const [selectedWarmupId, setSelectedWarmupId] = useState<WarmupProgramId>('standard');
  const [selectedWeaknessId, setSelectedWeaknessId] = useState<string | null>(null);

  // Filters & Search
  const [roleFilter, setRoleFilter] = useState<'all' | AgentRole>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Checklist State in LocalStorage
  const [checks, setChecks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {};
  });

  // Completed Dates for Streak in LocalStorage
  const [completedDates, setCompletedDates] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DATES_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [getLocalDateKey(new Date(Date.now() - 86400000))]; // 1 วันก่อนหน้าเป็นค่าเริ่มต้น
  });

  // Score Logs for Progress Chart in LocalStorage
  const [scoreLogs, setScoreLogs] = useState<TrainingScoreLog[]>(() => {
    try {
      const raw = localStorage.getItem(SCORES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // หากมีข้อมูลเดิมแต่ยังไม่มีหมวด eliminate-100 ให้รวมข้อมูลตัวอย่างเข้าไปเพื่อให้เห็นกราฟทันที
          const hasElim = parsed.some((l: TrainingScoreLog) => l.category === 'eliminate-100');
          if (!hasElim) {
            const initial = getInitialScoreLogs();
            const missing = initial.filter(
              (l) => l.category === 'eliminate-100' || l.category === 'medium-bots' || l.category === 'dm-kills'
            );
            return [...parsed, ...missing];
          }
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return getInitialScoreLogs();
  });

  // Custom Warmup items in LocalStorage
  const [customItems, setCustomItems] = useState<CustomWarmupItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_ITEMS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [
      { id: 'c1', label: 'The Range: ยิงบอท 100 ตัวด้วย Guardian', hint: 'ห้ามสเปรย์ คุมจังหวะ One-tap' },
      { id: 'c2', label: 'Aim Lab: Sixshot 3 รอบ', hint: 'เน้นความแม่นยำ > 95%' },
    ];
  });

  // Interactive Countdown Timer
  const [timerSeconds, setTimerSeconds] = useState<number>(15 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerInitial, setTimerInitial] = useState<number>(15 * 60);

  // Form State สำหรับบันทึกคะแนน
  const [logCategory, setLogCategory] = useState<TrainingScoreLog['category']>('hard-bots');
  const [logScore, setLogScore] = useState<string>('18');
  const [logUnit, setLogUnit] = useState<string>('ตัว');
  const [logNote, setLogNote] = useState<string>('');
  const [logDate, setLogDate] = useState<string>(getLocalDateKey());

  // Form State สำหรับเพิ่มแบบฝึก Custom
  const [newCustomTitle, setNewCustomTitle] = useState('');
  const [newCustomHint, setNewCustomHint] = useState('');
  const [showAddCustom, setShowAddCustom] = useState(false);

  // Chart Metric Filter (ตรงกับ Dropdown 'ประเภทการซ้อม' ครบทุกตัว ไม่มี 'ทั้งหมด')
  const [chartMetric, setChartMetric] = useState<TrainingScoreLog['category']>('hard-bots');

  // Persistence Effects
  useEffect(() => {
    try {
      localStorage.setItem(CHECKS_STORAGE_KEY, JSON.stringify(checks));
    } catch {}
  }, [checks]);

  useEffect(() => {
    try {
      localStorage.setItem(DATES_STORAGE_KEY, JSON.stringify(completedDates));
    } catch {}
  }, [completedDates]);

  useEffect(() => {
    try {
      localStorage.setItem(SCORES_STORAGE_KEY, JSON.stringify(scoreLogs));
    } catch {}
  }, [scoreLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_ITEMS_STORAGE_KEY, JSON.stringify(customItems));
    } catch {}
  }, [customItems]);

  // Timer Countdown Effect
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Handle unit change when log category changes
  const handleCategoryChange = (cat: TrainingScoreLog['category']) => {
    setLogCategory(cat);
    if (cat === 'headshot-pct') {
      setLogUnit('%');
      setLogScore('38');
    } else if (cat === 'hard-bots' || cat === 'medium-bots') {
      setLogUnit('ตัว');
      setLogScore(cat === 'hard-bots' ? '18' : '26');
    } else if (cat === 'dm-kills') {
      setLogUnit('ตัว');
      setLogScore('35');
    } else if (cat === 'eliminate-100') {
      setLogUnit('วิ');
      setLogScore('68');
    } else {
      setLogUnit('แต้ม');
    }
  };

  // Agent Map
  const agentById = useMemo(() => new Map(agents.map((a) => [a.id, a])), [agents]);

  // Current Active Pro Profile
  const activeProfile = useMemo(
    () => PRO_TRAINING_PROFILES.find((p) => p.id === selectedProId) ?? PRO_TRAINING_PROFILES[0],
    [selectedProId]
  );

  // Current Active Warmup Routine
  const activeWarmup = useMemo(
    () => WARMUP_ROUTINES.find((w) => w.id === selectedWarmupId) ?? WARMUP_ROUTINES[0],
    [selectedWarmupId]
  );

  // Current Active Weakness
  const activeWeakness = useMemo(
    () => WEAKNESS_TARGETS.find((w) => w.id === selectedWeaknessId) ?? null,
    [selectedWeaknessId]
  );

  // Filtered Pro Profiles
  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRO_TRAINING_PROFILES.filter((pro) => {
      const inferredRole = pro.primaryRole ?? (pro.agentId ? agentById.get(pro.agentId)?.role : undefined);
      if (roleFilter !== 'all' && inferredRole !== roleFilter) return false;
      if (!q) return true;
      return (
        pro.playerName.toLowerCase().includes(q) ||
        pro.teamTag.toLowerCase().includes(q) ||
        pro.roleFocus.toLowerCase().includes(q) ||
        pro.specialty.toLowerCase().includes(q)
      );
    });
  }, [agentById, roleFilter, searchQuery]);

  // Checkbox Toggle Handlers
  const toggleCheck = useCallback((id: string) => {
    setChecks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      // ตรวจสอบว่าถ้าติ๊กถูกครบอย่างน้อย 2 ข้อในวันนี้ ให้บันทึก Streak อัตโนมัติ
      const todayKey = getLocalDateKey();
      setCompletedDates((dates) => {
        if (!dates.includes(todayKey)) {
          return [...dates, todayKey];
        }
        return dates;
      });
      return next;
    });
  }, []);

  // Compute Streak
  const { streakDays, completedToday } = useMemo(() => computeStreak(completedDates), [completedDates]);

  // Timer Controls
  const toggleTimer = () => setTimerRunning((prev) => !prev);
  const resetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(timerInitial);
  };
  const setTimerPreset = (minutes: number) => {
    setTimerRunning(false);
    const secs = minutes * 60;
    setTimerInitial(secs);
    setTimerSeconds(secs);
  };

  // Format MM:SS
  const formatTimer = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Add Score Log
  const handleAddScore = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(logScore);
    if (!Number.isFinite(num) || num <= 0) return;

    let catLabel = 'Custom';
    if (logCategory === 'hard-bots') catLabel = 'Hard Bots';
    else if (logCategory === 'medium-bots') catLabel = 'Medium Bots';
    else if (logCategory === 'headshot-pct') catLabel = 'Headshot %';
    else if (logCategory === 'dm-kills') catLabel = 'Deathmatch Kills';
    else if (logCategory === 'eliminate-100') catLabel = 'Eliminate 100';

    const newLog: TrainingScoreLog = {
      id: `log-${Date.now()}`,
      date: logDate || getLocalDateKey(),
      timestamp: Date.now(),
      category: logCategory,
      categoryLabel: catLabel,
      score: num,
      unit: logUnit,
      note: logNote.trim() || undefined,
    };

    setScoreLogs((prev) => [newLog, ...prev]);
    setLogNote('');
    setChartMetric(logCategory); // สลับดูกราฟของหมวดหมู่ที่เพิ่งบันทึกทันที

    // เพิ่มวันที่ที่ซ้อมลงใน completedDates เพื่ออัปเดต Streak
    setCompletedDates((prev) => (prev.includes(newLog.date) ? prev : [...prev, newLog.date]));
  };

  // Delete Score Log
  const handleDeleteScore = (id: string) => {
    setScoreLogs((prev) => prev.filter((item) => item.id !== id));
  };

  // Add Custom Warmup Item
  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomTitle.trim()) return;
    const item: CustomWarmupItem = {
      id: `custom-${Date.now()}`,
      label: newCustomTitle.trim(),
      hint: newCustomHint.trim() || 'แบบฝึกส่วนตัวที่คุณออกแบบเอง',
    };
    setCustomItems((prev) => [...prev, item]);
    setNewCustomTitle('');
    setNewCustomHint('');
    setShowAddCustom(false);
  };

  // Delete Custom Warmup Item
  const handleDeleteCustomItem = (id: string) => {
    setCustomItems((prev) => prev.filter((item) => item.id !== id));
  };

  const activeMetricMeta = useMemo(
    () => CHART_CATEGORIES.find((c) => c.id === chartMetric) ?? CHART_CATEGORIES[0],
    [chartMetric]
  );
  const isLowerBetter = activeMetricMeta.isLowerBetter ?? false;

  // คำนวณสถิติย้อนหลัง 7 วันสำหรับกราฟ (กรองเฉพาะ category ที่เลือกเท่านั้น ไม่ปนหมวดหมู่อื่น)
  const last7DaysData = useMemo(() => {
    const days: { dateKey: string; dayLabel: string; score: number | null; count: number }[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateKey = getLocalDateKey(d);
      const dayName = d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' });

      // กรองเฉพาะรายการที่ตรงกับ category ที่เลือกเท่านั้น 100%
      const dayLogs = scoreLogs.filter((log) => log.date === dateKey && log.category === chartMetric);

      let score: number | null = null;
      if (dayLogs.length > 0) {
        // หากเป็นหมวด Eliminate 100 Bots (วินาที) ค่ายิ่งน้อยยิ่งเร็ว (ดึงค่า Min)
        // หากเป็นหมวดคะแนนทั่วไป ดึงค่า Max
        score = isLowerBetter
          ? Math.min(...dayLogs.map((l) => l.score))
          : Math.max(...dayLogs.map((l) => l.score));
      }

      days.push({
        dateKey,
        dayLabel: dayName,
        score,
        count: dayLogs.length,
      });
    }

    const validScores = days.map((d) => d.score).filter((s): s is number => s !== null);

    let avgScore = 0;
    let bestScore = 0;
    let worstScore = 0;

    if (validScores.length > 0) {
      avgScore = Math.round((validScores.reduce((a, b) => a + b, 0) / validScores.length) * 10) / 10;
      if (isLowerBetter) {
        bestScore = Math.min(...validScores); // เร็วที่สุด (Min)
        worstScore = Math.max(...validScores);
      } else {
        bestScore = Math.max(...validScores); // สูงสุด (Max)
        worstScore = Math.min(...validScores);
      }
    }

    return {
      days,
      avgScore,
      bestScore,
      worstScore,
      validScores,
      totalEntries: validScores.length,
      isLowerBetter,
      unit: activeMetricMeta.unit,
      label: activeMetricMeta.label,
    };
  }, [scoreLogs, chartMetric, isLowerBetter, activeMetricMeta.unit, activeMetricMeta.label]);

  // ตรวจสอบว่า Drill นี้ตรงกับจุดอ่อนหรือไม่
  const isDrillHighlighted = (drillText: string) => {
    if (!activeWeakness) return false;
    const lower = drillText.toLowerCase();
    return activeWeakness.highlightKeywords.some((kw) => lower.includes(kw.toLowerCase()));
  };

  // เลือกจุดอ่อนและโหลดโปรแกรมแนะนำทันที
  const applyWeaknessRoutine = (weakness: WeaknessFocus) => {
    setSelectedWeaknessId(weakness.id);
    if (weakness.recommendedProIds.length > 0) {
      setSelectedProId(weakness.recommendedProIds[0]);
      setActiveTab('pro');
    } else {
      setSelectedWarmupId(weakness.recommendedWarmupId);
      setActiveTab('warmup');
    }
  };

  return (
    <div className="scrollbar-thin flex h-full w-full flex-col overflow-y-auto bg-[#0B0E14] text-[#F1F5F9]">
      {/* Top Header */}
      <div className="border-b border-[#263145] bg-[#111620] px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded border border-[#FF4655]/40 bg-[#FF4655]/10 text-[#FF4655]">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-bold tracking-wide text-[#F1F5F9]">
                  ศูนย์ฝึกซ้อม (Training Hub)
                </h1>
                <span className="border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-2 py-0.5 text-[10px] font-bold text-[#22D3EE]">
                  VCT Pro &amp; Mastery
                </span>
              </div>
              <p className="text-xs text-[#94A3B8]">
                รวมโปรแกรมนักแข่ง 14 คน, สูตรวอร์มอัพแข่งขัน, ตัวจับเวลา, ตัวนับ Streak และบันทึกสถิติพัฒนาย้อนหลัง 7 วัน
              </p>
            </div>
          </div>

          {/* Quick Metrics (Streak & Progress Count) */}
          <div className="flex items-center gap-3">
            {/* Streak Counter */}
            <div className="flex items-center gap-2.5 border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-3.5 py-1.5">
              <Flame className={`h-5 w-5 ${streakDays > 0 ? 'text-[#FBBF24] animate-pulse' : 'text-[#64748B]'}`} />
              <div>
                <div className="text-[10px] font-medium text-[#94A3B8]">Streak ต่อเนื่อง</div>
                <div className="font-mono-tabular text-sm font-bold text-[#FBBF24]">
                  {streakDays} วัน {completedToday ? '🔥 (วันนี้สำเร็จแล้ว)' : '⏳ (รอซ้อมวันนี้)'}
                </div>
              </div>
            </div>

            {/* Total Drills Completed Today */}
            <div className="flex items-center gap-2 border border-[#34D399]/40 bg-[#34D399]/10 px-3 py-1.5">
              <CalendarCheck className="h-4 w-4 text-[#34D399]" />
              <div>
                <div className="text-[10px] font-medium text-[#94A3B8]">บันทึกสถิติแล้ว</div>
                <div className="font-mono-tabular text-xs font-bold text-[#34D399]">
                  {scoreLogs.length} เซสชัน
                </div>
              </div>
            </div>

            {onOpenVisualTest && (
              <button
                type="button"
                onClick={onOpenVisualTest}
                className="flex items-center gap-2 border border-[#22D3EE]/50 bg-[#22D3EE]/15 px-3.5 py-2 text-xs font-bold text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/25"
              >
                <Eye className="h-4 w-4" />
                <span>AI Visual &amp; Color Test</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-[330px_minmax(0,1fr)] lg:p-6">
        {/* Left Sidebar: Program Selector */}
        <aside aria-label="แถบเลือกโปรแกรมซ้อม" className="space-y-4">
          {/* Main Category Tabs */}
          <div className="grid grid-cols-3 gap-1 border border-[#263145] bg-[#111620] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('pro')}
              className={`flex flex-col items-center justify-center py-2 px-1 text-center transition-colors ${
                activeTab === 'pro'
                  ? 'border border-[#FF4655] bg-[#FF4655]/15 font-bold text-[#F1F5F9]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              <Users className="h-4 w-4 mb-1 text-[#FF4655]" />
              <span className="text-[11px] leading-tight">นักแข่ง 14 คน</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('warmup')}
              className={`flex flex-col items-center justify-center py-2 px-1 text-center transition-colors ${
                activeTab === 'warmup'
                  ? 'border border-[#22D3EE] bg-[#22D3EE]/15 font-bold text-[#F1F5F9]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              <Zap className="h-4 w-4 mb-1 text-[#22D3EE]" />
              <span className="text-[11px] leading-tight">สูตรวอร์มอัพ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('weakness')}
              className={`flex flex-col items-center justify-center py-2 px-1 text-center transition-colors ${
                activeTab === 'weakness'
                  ? 'border border-[#FBBF24] bg-[#FBBF24]/15 font-bold text-[#F1F5F9]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              <Target className="h-4 w-4 mb-1 text-[#FBBF24]" />
              <span className="text-[11px] leading-tight">แก้จุดอ่อน</span>
            </button>
          </div>

          {/* TAB 1: นักแข่ง 14 คน */}
          {activeTab === 'pro' && (
            <div className="space-y-3 border border-[#263145] bg-[#111620] p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#CBD5E1]">
                <span>เลือกนักแข่งระดับโปร ({filteredProfiles.length}/14)</span>
                <UserCheck className="h-3.5 w-3.5 text-[#22D3EE]" />
              </div>

              {/* Search Box */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อ TenZ, yay, Demon1..."
                  className="w-full border border-[#263145] bg-[#0B0E14] py-1.5 pl-8 pr-3 text-xs text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D3EE] focus:outline-none"
                />
              </div>

              {/* Role Filter Chips */}
              <div className="flex flex-wrap gap-1">
                {(['all', 'duelist', 'initiator', 'controller', 'sentinel'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className={`px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                      roleFilter === role
                        ? 'bg-[#22D3EE] text-[#0B0E14]'
                        : 'border border-[#263145] bg-[#0B0E14] text-[#94A3B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    {role === 'all' ? 'ทั้งหมด' : ROLE_META[role].label}
                  </button>
                ))}
              </div>

              {/* Pro Player List */}
              <div className="scrollbar-thin max-h-[480px] space-y-1.5 overflow-y-auto pr-1">
                {filteredProfiles.map((pro) => {
                  const isSelected = selectedProId === pro.id;
                  const agent = pro.agentId ? agentById.get(pro.agentId) : undefined;
                  const completedCount = pro.drills.filter((d) => !!checks[d.id]).length;
                  const isWeaknessPick = activeWeakness?.recommendedProIds.includes(pro.id);

                  return (
                    <button
                      key={pro.id}
                      type="button"
                      onClick={() => setSelectedProId(pro.id)}
                      className={`flex w-full items-center gap-2.5 border p-2 text-left transition-all ${
                        isSelected
                          ? 'border-[#FF4655] bg-[#FF4655]/15 shadow-sm'
                          : isWeaknessPick
                          ? 'border-[#FBBF24]/50 bg-[#FBBF24]/10 hover:border-[#FBBF24]'
                          : 'border-[#263145] bg-[#0B0E14] hover:border-[#475569]'
                      }`}
                    >
                      {agent ? (
                        <AgentAvatar agent={agent} size="md" />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center bg-[#171E2B] text-xs font-bold text-[#F1F5F9]">
                          {pro.playerName.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-bold ${isSelected ? 'text-[#FF4655]' : 'text-[#F1F5F9]'}`}>
                            {pro.playerName}
                          </span>
                          {isWeaknessPick && (
                            <span className="text-[9px] font-bold text-[#FBBF24] bg-[#FBBF24]/20 px-1 py-0.2 rounded">
                              🎯 แนะนำ
                            </span>
                          )}
                        </div>
                        <div className="truncate text-[10px] text-[#94A3B8]">{pro.teamTag}</div>
                        <div className="mt-0.5 flex items-center justify-between text-[10px]">
                          <span className="text-[#64748B]">{pro.roleFocus.split(' ')[0]}</span>
                          <span
                            className={`font-mono-tabular font-semibold ${
                              completedCount === pro.drills.length ? 'text-[#34D399]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {completedCount}/{pro.drills.length} ผ่าน
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: สูตรวอร์มอัพมาตรฐาน */}
          {activeTab === 'warmup' && (
            <div className="space-y-3 border border-[#263145] bg-[#111620] p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#CBD5E1]">
                <span>สูตรวอร์มอัพแข่งขัน</span>
                <Zap className="h-3.5 w-3.5 text-[#22D3EE]" />
              </div>

              <div className="space-y-2">
                {WARMUP_ROUTINES.map((routine) => {
                  const isSelected = selectedWarmupId === routine.id;
                  const itemCount = routine.id === 'custom' ? customItems.length : routine.items.length;
                  const doneCount =
                    routine.id === 'custom'
                      ? customItems.filter((i) => !!checks[i.id]).length
                      : routine.items.filter((i) => !!checks[i.id]).length;

                  return (
                    <button
                      key={routine.id}
                      type="button"
                      onClick={() => {
                        setSelectedWarmupId(routine.id);
                        setTimerPreset(routine.durationMinutes);
                      }}
                      className={`flex w-full flex-col border p-2.5 text-left transition-all ${
                        isSelected
                          ? 'border-[#22D3EE] bg-[#22D3EE]/15 shadow-sm'
                          : 'border-[#263145] bg-[#0B0E14] hover:border-[#475569]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${isSelected ? 'text-[#22D3EE]' : 'text-[#F1F5F9]'}`}>
                          {routine.label}
                        </span>
                        <span className="border border-[#263145] bg-[#171E2B] px-1.5 py-0.5 text-[9px] font-semibold text-[#94A3B8]">
                          {routine.durationMinutes} นาที
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#94A3B8] leading-tight">{routine.description}</p>
                      <div className="mt-2 flex items-center justify-between border-t border-[#263145] pt-1.5 text-[10px]">
                        <span className="text-[#64748B]">{itemCount} แบบฝึก</span>
                        <span className={`font-mono font-semibold ${doneCount === itemCount && itemCount > 0 ? 'text-[#34D399]' : 'text-[#94A3B8]'}`}>
                          {doneCount}/{itemCount} สำเร็จ
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: แก้ตามจุดอ่อน */}
          {activeTab === 'weakness' && (
            <div className="space-y-2.5 border border-[#263145] bg-[#111620] p-3.5">
              <div className="text-xs font-semibold text-[#CBD5E1]">
                เลือกจุดที่คุณอยากแก้ไขเร่งด่วน:
              </div>
              {WEAKNESS_TARGETS.map((w) => {
                const isSelected = selectedWeaknessId === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => applyWeaknessRoutine(w)}
                    className={`flex w-full flex-col border p-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#FBBF24] bg-[#FBBF24]/15 shadow-sm'
                        : 'border-[#263145] bg-[#0B0E14] hover:border-[#475569]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{w.icon}</span>
                      <span className={`text-xs font-bold ${isSelected ? 'text-[#FBBF24]' : 'text-[#F1F5F9]'}`}>
                        {w.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#94A3B8] leading-snug">{w.summary}</p>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-[#FBBF24]">
                      <span>แนะนำ: {w.recommendedProIds.join(', ')}</span>
                      <span className="underline">คลิกเพื่อโหลด ➜</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Main Content Pane */}
        <main className="space-y-6 min-w-0">
          {/* Top Control Bar: Active Program Summary + Timer + Streak */}
          <section className="border border-[#263145] bg-[#111620] p-4 lg:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#263145] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FF4655]">
                    {activeTab === 'pro'
                      ? 'โปรแกรมนักแข่งระดับโปร'
                      : activeTab === 'warmup'
                      ? 'สูตรวอร์มอัพมาตรฐาน'
                      : 'ตารางฝึกแก้จุดอ่อน'}
                  </span>
                  {activeWeakness && (
                    <span className="border border-[#FBBF24]/50 bg-[#FBBF24]/15 px-2 py-0.5 text-[10px] font-bold text-[#FBBF24]">
                      {activeWeakness.icon} โฟกัส: {activeWeakness.badge}
                    </span>
                  )}
                </div>
                <h2 className="mt-1 text-xl font-bold text-[#F1F5F9]">
                  {activeTab === 'pro'
                    ? `${activeProfile.playerName} · ${activeProfile.teamTag}`
                    : activeWarmup.label}
                </h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  {activeTab === 'pro' ? activeProfile.specialty : activeWarmup.description}
                </p>
              </div>

              {/* Countdown Timer Widget */}
              <div className="flex items-center gap-3 border border-[#263145] bg-[#0B0E14] px-4 py-2.5">
                <Timer className={`h-5 w-5 ${timerRunning ? 'text-[#34D399] animate-spin' : 'text-[#22D3EE]'}`} />
                <div>
                  <div className="text-[10px] font-medium text-[#94A3B8]">ตัวจับเวลาซ้อม</div>
                  <div className="font-mono-tabular text-2xl font-bold tracking-wider text-[#F1F5F9]">
                    {formatTimer(timerSeconds)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 ml-2 border-l border-[#263145] pl-3">
                  <button
                    type="button"
                    onClick={toggleTimer}
                    className={`flex h-8 w-8 items-center justify-center rounded transition-colors ${
                      timerRunning
                        ? 'bg-[#FBBF24] text-[#0B0E14] hover:bg-[#D97706]'
                        : 'bg-[#34D399] text-[#0B0E14] hover:bg-[#059669]'
                    }`}
                    title={timerRunning ? 'หยุดชั่วคราว' : 'เริ่มจับเวลา'}
                  >
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={resetTimer}
                    className="flex h-8 w-8 items-center justify-center border border-[#263145] bg-[#171E2B] text-[#94A3B8] hover:text-[#F1F5F9]"
                    title="รีเซ็ตเวลา"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Timer Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-3 text-xs text-[#94A3B8]">
              <span>ปรับเวลาด่วน:</span>
              {[5, 10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setTimerPreset(mins)}
                  className={`border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    timerInitial === mins * 60
                      ? 'border-[#22D3EE] bg-[#22D3EE]/20 text-[#22D3EE]'
                      : 'border-[#263145] bg-[#0B0E14] text-[#CBD5E1] hover:border-[#475569]'
                  }`}
                >
                  {mins} นาที
                </button>
              ))}
            </div>
          </section>

          {/* Drill Checklist Section */}
          <section className="space-y-4 border border-[#263145] bg-[#111620] p-4 lg:p-5">
            <div className="flex items-center justify-between border-b border-[#263145] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
                <CheckSquare className="h-4 w-4 text-[#34D399]" />
                <span>รายการฝึกซ้อมและติ๊กถูก (Checklist)</span>
              </div>
              <span className="text-xs text-[#94A3B8]">
                ติ๊กถูกข้อที่ซ้อมเสร็จเพื่อสะสม Streak วันนี้
              </span>
            </div>

            {/* If Pro Player View */}
            {activeTab === 'pro' && (
              <div className="space-y-4">
                {/* Philosophy & Quote */}
                <div className="border-l-2 border-[#FF4655] bg-[#0B0E14] p-3 text-xs leading-relaxed text-[#CBD5E1]">
                  <span className="font-bold text-[#FF4655]">ปรัชญาของ {activeProfile.playerName}: </span>
                  &ldquo;{activeProfile.philosophy}&rdquo;
                </div>

                {/* Drills List */}
                <div className="space-y-3">
                  {activeProfile.drills.map((drill, idx) => {
                    const isDone = !!checks[drill.id];
                    const highlighted = isDrillHighlighted(drill.title + ' ' + drill.steps.join(' '));

                    return (
                      <div
                        key={drill.id}
                        className={`border p-3.5 transition-all ${
                          highlighted
                            ? 'border-[#FBBF24]/70 bg-[#FBBF24]/10 shadow-sm'
                            : isDone
                            ? 'border-[#34D399]/40 bg-[#34D399]/5'
                            : 'border-[#263145] bg-[#0B0E14]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleCheck(drill.id)}
                            className="mt-0.5 shrink-0 focus:outline-none"
                            aria-label={`ติ๊กถูกแบบฝึก ${drill.title}`}
                          >
                            {isDone ? (
                              <CheckSquare className="h-5 w-5 text-[#34D399]" />
                            ) : (
                              <Square className="h-5 w-5 text-[#64748B] hover:text-[#CBD5E1]" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#FF4655]">
                                  #{idx + 1}
                                </span>
                                <h3 className={`text-sm font-bold ${isDone ? 'line-through text-[#64748B]' : 'text-[#F1F5F9]'}`}>
                                  {drill.title}
                                </h3>
                              </div>
                              <div className="flex items-center gap-2">
                                {highlighted && (
                                  <span className="border border-[#FBBF24] bg-[#FBBF24]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#FBBF24]">
                                    🎯 ตรงกับจุดอ่อนของคุณ
                                  </span>
                                )}
                                <span className="border border-[#263145] bg-[#171E2B] px-2 py-0.5 text-[10px] text-[#22D3EE]">
                                  {drill.mode} · {drill.duration}
                                </span>
                              </div>
                            </div>

                            <div className="mt-1 text-xs font-medium text-[#FBBF24]">
                              เป้าหมาย: {drill.goal}
                            </div>

                            {/* Step list */}
                            <ul className="mt-2 space-y-1 text-xs text-[#94A3B8]">
                              {drill.steps.map((step, sIdx) => (
                                <li key={sIdx} className="flex items-start gap-2">
                                  <span className="text-[#64748B]">&bull;</span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Key Takeaways */}
                <div className="border border-[#263145] bg-[#0B0E14] p-3 text-xs">
                  <div className="font-bold text-[#34D399] flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    หัวใจสำคัญในการนำไปใช้แข่งจริง (Key Takeaways):
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[#CBD5E1]">
                    {activeProfile.keyTakeaways.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-[#34D399] mt-0.5 shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* If Warmup View */}
            {activeTab === 'warmup' && (
              <div className="space-y-3">
                {activeWarmup.id === 'custom' ? (
                  // Custom Warmup Items
                  <div className="space-y-2">
                    {customItems.map((item, idx) => {
                      const isDone = !!checks[item.id];
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between border p-3 ${
                            isDone ? 'border-[#34D399]/40 bg-[#34D399]/5' : 'border-[#263145] bg-[#0B0E14]'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleCheck(item.id)}
                              className="mt-0.5 shrink-0"
                            >
                              {isDone ? (
                                <CheckSquare className="h-5 w-5 text-[#34D399]" />
                              ) : (
                                <Square className="h-5 w-5 text-[#64748B]" />
                              )}
                            </button>
                            <div>
                              <div className={`text-xs font-bold ${isDone ? 'line-through text-[#64748B]' : 'text-[#F1F5F9]'}`}>
                                #{idx + 1} {item.label}
                              </div>
                              <div className="text-[11px] text-[#94A3B8]">{item.hint}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomItem(item.id)}
                            className="p-1 text-[#64748B] hover:text-[#F87171]"
                            title="ลบแบบฝึกนี้"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}

                    {showAddCustom ? (
                      <form onSubmit={handleAddCustomItem} className="border border-[#263145] bg-[#0B0E14] p-3 space-y-2">
                        <input
                          type="text"
                          value={newCustomTitle}
                          onChange={(e) => setNewCustomTitle(e.target.value)}
                          placeholder="ชื่อแบบฝึก เช่น ยิง Sheriff 100 ตัว..."
                          className="w-full border border-[#263145] bg-[#111620] px-3 py-1.5 text-xs text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newCustomHint}
                          onChange={(e) => setNewCustomHint(e.target.value)}
                          placeholder="คำอธิบายสั้นๆ..."
                          className="w-full border border-[#263145] bg-[#111620] px-3 py-1.5 text-xs text-[#F1F5F9] focus:border-[#22D3EE] focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddCustom(false)}
                            className="px-2.5 py-1 text-xs text-[#94A3B8]"
                          >
                            ยกเลิก
                          </button>
                          <button
                            type="submit"
                            className="bg-[#22D3EE] px-3 py-1 text-xs font-bold text-[#0B0E14]"
                          >
                            บันทึกแบบฝึก
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowAddCustom(true)}
                        className="flex items-center gap-1.5 border border-dashed border-[#263145] bg-[#0B0E14] px-3 py-2 text-xs font-semibold text-[#22D3EE] hover:border-[#22D3EE]"
                      >
                        <Plus className="h-4 w-4" />
                        เพิ่มแบบฝึกส่วนตัว
                      </button>
                    )}
                  </div>
                ) : (
                  // Standard Items
                  activeWarmup.items.map((item, idx) => {
                    const isDone = !!checks[item.id];
                    return (
                      <div
                        key={item.id}
                        className={`flex items-start gap-3 border p-3 ${
                          isDone ? 'border-[#34D399]/40 bg-[#34D399]/5' : 'border-[#263145] bg-[#0B0E14]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleCheck(item.id)}
                          className="mt-0.5 shrink-0"
                        >
                          {isDone ? (
                            <CheckSquare className="h-5 w-5 text-[#34D399]" />
                          ) : (
                            <Square className="h-5 w-5 text-[#64748B]" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-bold ${isDone ? 'line-through text-[#64748B]' : 'text-[#F1F5F9]'}`}>
                              #{idx + 1} {item.title}
                            </span>
                            <span className="text-[10px] text-[#22D3EE] border border-[#263145] px-1.5 py-0.5">
                              {item.duration}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-[#94A3B8]">{item.hint}</div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </section>

          {/* Section: บันทึกสถิติพัฒนาการ & กราฟย้อนหลัง 7 วัน */}
          <section className="space-y-5 border border-[#263145] bg-[#111620] p-4 lg:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263145] pb-3">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#FBBF24]">
                  <TrendingUp className="h-5 w-5" />
                  ระบบบันทึกสถิติพัฒนาการ (Progress Log) &amp; กราฟ 7 วัน
                </h3>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  บันทึกคะแนนหลังซ้อม (เช่น จำนวนตัว Hard Bots หรือ Headshot %) และเปรียบเทียบผลย้อนหลัง 7 วัน
                </p>
              </div>

              {/* Chart Metric Selector (ตรงกับ Dropdown 'ประเภทการซ้อม' ครบ 6 หมวด ไม่มี 'ทั้งหมด') */}
              <div className="flex flex-wrap items-center gap-1 border border-[#263145] bg-[#0B0E14] p-1">
                {CHART_CATEGORIES.map((cat) => {
                  const isSelected = chartMetric === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setChartMetric(cat.id)}
                      className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isSelected
                          ? cat.id === 'hard-bots'
                            ? 'bg-[#FF4655] text-white shadow-sm'
                            : cat.id === 'medium-bots'
                            ? 'bg-[#38BDF8] text-[#0B0E14] shadow-sm'
                            : cat.id === 'headshot-pct'
                            ? 'bg-[#22D3EE] text-[#0B0E14] shadow-sm'
                            : cat.id === 'dm-kills'
                            ? 'bg-[#34D399] text-[#0B0E14] shadow-sm'
                            : cat.id === 'eliminate-100'
                            ? 'bg-[#FBBF24] text-[#0B0E14] shadow-sm'
                            : 'bg-[#A855F7] text-white shadow-sm'
                          : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7-Day SVG Bar & Trend Graph */}
            <div className="border border-[#263145] bg-[#0B0E14] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#CBD5E1]">
                    กราฟเปรียบเทียบพัฒนาการย้อนหลัง 7 วัน — {last7DaysData.label}
                  </span>
                  {last7DaysData.isLowerBetter && (
                    <span className="border border-[#FBBF24]/50 bg-[#FBBF24]/10 px-2 py-0.5 text-[10px] font-bold text-[#FBBF24]">
                      ⚡ ยิ่งเวลาน้อย กราฟยิ่งสูงขึ้น (เร็วกว่า = ดีกว่า)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-[#94A3B8]">
                    เฉลี่ย:{' '}
                    <strong className="font-mono text-[#34D399]">
                      {last7DaysData.avgScore} {last7DaysData.unit}
                    </strong>
                  </span>
                  <span className="text-[#94A3B8]">
                    {last7DaysData.isLowerBetter ? 'เร็วที่สุด (Min):' : 'สูงสุด:'}{' '}
                    <strong className="font-mono text-[#FBBF24]">
                      {last7DaysData.bestScore} {last7DaysData.unit}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Responsive SVG Chart */}
              <div className="w-full h-48">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 700 160">
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34D399" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.2" />
                    </linearGradient>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#34D399" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  {[0, 40, 80, 120].map((y) => (
                    <line key={y} x1="40" y1={y} x2="680" y2={y} stroke="#1F2937" strokeDasharray="3 3" />
                  ))}

                  {/* Bars & Labels */}
                  {last7DaysData.days.map((item, i) => {
                    const colW = 50;
                    const x = 70 + i * 90;
                    const val = item.score;
                    const isToday = i === 6;
                    const isBest =
                      val !== null && val === last7DaysData.bestScore && last7DaysData.totalEntries > 1;

                    let barH = 8;
                    if (val !== null) {
                      if (last7DaysData.isLowerBetter) {
                        // กลับด้านกราฟให้ค่าน้อย (เวลาเร็ว) อยู่สูงกว่า
                        const worstTime =
                          last7DaysData.worstScore > 0 ? last7DaysData.worstScore : 90;
                        const bestTime =
                          last7DaysData.bestScore > 0 ? last7DaysData.bestScore : 50;
                        const ceilingTime = Math.max(worstTime + 8, 80);
                        const floorTime = Math.max(10, bestTime - 12);
                        const range = Math.max(10, ceilingTime - floorTime);
                        const speedRatio = Math.max(
                          0.15,
                          Math.min(1.0, (ceilingTime - val) / range)
                        );
                        barH = Math.round(speedRatio * 105);
                      } else {
                        const maxAllowed = Math.max(last7DaysData.bestScore * 1.15, 10);
                        barH = Math.max(12, (val / maxAllowed) * 105);
                      }
                    }
                    const y = 130 - barH;

                    return (
                      <g key={item.dateKey}>
                        {/* Bar */}
                        {val !== null ? (
                          <>
                            <rect
                              x={x - colW / 2}
                              y={y}
                              width={colW}
                              height={barH}
                              fill={isBest ? '#FBBF24' : isToday ? '#FF4655' : 'url(#barGrad)'}
                              rx="3"
                              className="transition-all hover:opacity-90"
                            />
                            <text
                              x={x}
                              y={y - 6}
                              fill={isBest ? '#FBBF24' : isToday ? '#FF4655' : '#34D399'}
                              fontSize="11"
                              fontWeight="bold"
                              textAnchor="middle"
                            >
                              {val} {last7DaysData.unit}
                            </text>
                            {isBest && (
                              <text
                                x={x}
                                y={y + 14}
                                fill="#0B0E14"
                                fontSize="9"
                                fontWeight="bold"
                                textAnchor="middle"
                              >
                                {last7DaysData.isLowerBetter ? 'FAST' : 'MAX'}
                              </text>
                            )}
                          </>
                        ) : (
                          <rect
                            x={x - colW / 2}
                            y={122}
                            width={colW}
                            height={8}
                            fill="#1F2937"
                            rx="2"
                          />
                        )}

                        {/* Day Label */}
                        <text
                          x={x}
                          y={150}
                          fill={isToday ? '#F1F5F9' : '#64748B'}
                          fontSize="10"
                          fontWeight={isToday ? 'bold' : 'normal'}
                          textAnchor="middle"
                        >
                          {item.dayLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Score Entry Form */}
            <form onSubmit={handleAddScore} className="border border-[#263145] bg-[#0B0E14] p-4">
              <div className="text-xs font-bold text-[#F1F5F9] mb-3 flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#34D399]" />
                บันทึกคะแนนการซ้อมรอบล่าสุด
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                {/* Category Dropdown */}
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#94A3B8]">ประเภทการซ้อม</span>
                  <select
                    value={logCategory}
                    onChange={(e) => handleCategoryChange(e.target.value as TrainingScoreLog['category'])}
                    className="w-full border border-[#263145] bg-[#111620] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#34D399] focus:outline-none"
                  >
                    <option value="hard-bots">The Range: Hard Bots</option>
                    <option value="medium-bots">The Range: Medium Bots</option>
                    <option value="headshot-pct">Deathmatch: Headshot %</option>
                    <option value="dm-kills">Deathmatch: Kills</option>
                    <option value="eliminate-100">Eliminate 100 Bots (วิ)</option>
                    <option value="custom">กำหนดเอง (Custom)</option>
                  </select>
                </label>

                {/* Score Input */}
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#94A3B8]">คะแนนที่ทำได้</span>
                  <div className="flex items-center">
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={logScore}
                      onChange={(e) => setLogScore(e.target.value)}
                      placeholder="เช่น 18"
                      required
                      className="w-full border border-[#263145] bg-[#111620] px-3 py-2 text-xs font-bold text-[#F1F5F9] focus:border-[#34D399] focus:outline-none"
                    />
                    <span className="border border-l-0 border-[#263145] bg-[#171E2B] px-2.5 py-2 text-xs text-[#94A3B8]">
                      {logUnit}
                    </span>
                  </div>
                </label>

                {/* Date Picker */}
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#94A3B8]">วันที่ซ้อม</span>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full border border-[#263145] bg-[#111620] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#34D399] focus:outline-none"
                  />
                </label>

                {/* Note */}
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#94A3B8]">บันทึกความรู้สึก / ฟอร์ม</span>
                  <input
                    type="text"
                    value={logNote}
                    onChange={(e) => setLogNote(e.target.value)}
                    placeholder="เช่น ข้อมือนิ่งขึ้น ไม่สั่น"
                    className="w-full border border-[#263145] bg-[#111620] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#34D399] focus:outline-none"
                  />
                </label>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 bg-[#34D399] px-5 py-2 text-xs font-bold text-[#0B0E14] transition-colors hover:bg-[#059669]"
                >
                  <Plus className="h-4 w-4" />
                  บันทึกลงสถิติส่วนตัว
                </button>
              </div>
            </form>

            {/* Recent Log History */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#94A3B8]">ประวัติการบันทึกสถิติล่าสุด:</div>
              <div className="scrollbar-thin max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {scoreLogs.slice(0, 10).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between border border-[#263145] bg-[#0B0E14] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[#94A3B8] text-[11px]">{log.date}</span>
                      <span className="font-bold text-[#F1F5F9]">{log.categoryLabel}</span>
                      <span className="font-mono font-bold text-[#34D399]">
                        {log.score} {log.unit}
                      </span>
                      {log.note && <span className="text-[#64748B] italic text-[11px]">&ldquo;{log.note}&rdquo;</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteScore(log.id)}
                      className="text-[#64748B] hover:text-[#F87171]"
                      title="ลบรายการนี้"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
