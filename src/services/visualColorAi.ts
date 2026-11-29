export type ValorantMapBgId = 'sand' | 'concrete' | 'snow';
export type EnemyHighlightId = 'red' | 'purple' | 'yellow-p' | 'yellow-d';
export type CrosshairColorId =
  | 'white'
  | 'green'
  | 'yellowgreen'
  | 'cyan'
  | 'pink'
  | 'red'
  | 'yellow';

export interface ValorantMapBgDef {
  id: ValorantMapBgId;
  name: string;
  mapExamples: string;
  brightness: 'bright' | 'dark';
  brightnessLabel: string;
  bgHex: string;
  accentHex: string;
  floorHex: string;
  gridHex: string;
}

export interface EnemyHighlightDef {
  id: EnemyHighlightId;
  name: string;
  thaiLabel: string;
  shortName: string;
  hex: string;
  glowHex: string;
  settingLabel: string;
}

export interface CrosshairColorDef {
  id: CrosshairColorId;
  name: string;
  thaiLabel: string;
  shortName: string;
  hex: string;
  valorantHex: string;
}

export const VALORANT_MAP_BACKGROUNDS: ValorantMapBgDef[] = [
  {
    id: 'sand',
    name: 'โทนทรายสว่าง',
    mapExamples: 'Bind / Breeze',
    brightness: 'bright',
    brightnessLabel: 'พื้นหลังสว่างอบอุ่น',
    bgHex: '#C9AD7F',
    accentHex: '#A78757',
    floorHex: '#B99968',
    gridHex: 'rgba(92, 69, 36, 0.14)',
  },
  {
    id: 'concrete',
    name: 'โทนปูนเทาเข้ม',
    mapExamples: 'Ascent / Split',
    brightness: 'dark',
    brightnessLabel: 'พื้นหลังมืดคอนกรีต',
    bgHex: '#2C333F',
    accentHex: '#1D222B',
    floorHex: '#242A34',
    gridHex: 'rgba(148, 163, 184, 0.08)',
  },
  {
    id: 'snow',
    name: 'โทนหิมะสว่าง',
    mapExamples: 'Icebox',
    brightness: 'bright',
    brightnessLabel: 'พื้นหลังสว่างจัด',
    bgHex: '#D9E5F0',
    accentHex: '#AEBFD0',
    floorHex: '#C7D6E4',
    gridHex: 'rgba(51, 65, 85, 0.11)',
  },
];

export const ENEMY_HIGHLIGHT_COLORS: EnemyHighlightDef[] = [
  {
    id: 'red',
    name: 'แดง (Red)',
    thaiLabel: 'สีแดง (Red)',
    shortName: 'Red',
    hex: '#FF2A2A',
    glowHex: '#FF4655',
    settingLabel: 'Red (Default)',
  },
  {
    id: 'purple',
    name: 'ม่วง (Purple)',
    thaiLabel: 'สีม่วง (Purple)',
    shortName: 'Purple',
    hex: '#D83BFF',
    glowHex: '#E879F9',
    settingLabel: 'Purple (Tritanopia)',
  },
  {
    id: 'yellow-p',
    name: 'เหลือง (Yellow - Protanopia)',
    thaiLabel: 'สีเหลือง (Yellow - Protanopia)',
    shortName: 'Yellow (P)',
    hex: '#FFE600',
    glowHex: '#FEF08A',
    settingLabel: 'Yellow (Protanopia)',
  },
  {
    id: 'yellow-d',
    name: 'เหลืองเขียว (Yellow - Deuteranopia)',
    thaiLabel: 'สีเหลืองเขียว (Yellow - Deuteranopia)',
    shortName: 'Yellow (D)',
    hex: '#C8FF00',
    glowHex: '#D9F99D',
    settingLabel: 'Yellow (Deuteranopia)',
  },
];

export const CROSSHAIR_COLORS: CrosshairColorDef[] = [
  {
    id: 'white',
    name: 'White',
    thaiLabel: 'สีขาว (White)',
    shortName: 'White',
    hex: '#FFFFFF',
    valorantHex: 'FFFFFF',
  },
  {
    id: 'green',
    name: 'Green',
    thaiLabel: 'สีเขียว (Green)',
    shortName: 'Green',
    hex: '#00FF00',
    valorantHex: '00FF00',
  },
  {
    id: 'yellowgreen',
    name: 'Yellow Green',
    thaiLabel: 'สีเหลืองเขียว (Yellow Green)',
    shortName: 'Yellow Green',
    hex: '#BFFF00',
    valorantHex: '7FFF00',
  },
  {
    id: 'cyan',
    name: 'Cyan',
    thaiLabel: 'สีฟ้าอมเขียว (Cyan)',
    shortName: 'Cyan',
    hex: '#00FFFF',
    valorantHex: '00FFFF',
  },
  {
    id: 'pink',
    name: 'Pink',
    thaiLabel: 'สีชมพู (Pink)',
    shortName: 'Pink',
    hex: '#FF4DCA',
    valorantHex: 'FF00FF',
  },
  {
    id: 'red',
    name: 'Red',
    thaiLabel: 'สีแดง (Red)',
    shortName: 'Red',
    hex: '#FF2A2A',
    valorantHex: 'FF0000',
  },
  {
    id: 'yellow',
    name: 'Yellow',
    thaiLabel: 'สีเหลือง (Yellow)',
    shortName: 'Yellow',
    hex: '#FFFF00',
    valorantHex: 'FFFF00',
  },
];

export interface EnemyTrialRecord {
  colorId: EnemyHighlightId;
  bgId: ValorantMapBgId;
  brightness: 'bright' | 'dark';
  reactionMs: number;
  clicks: number;
  hits: number;
}

export interface CrosshairTrialRecord {
  colorId: CrosshairColorId;
  bgId: ValorantMapBgId;
  enemyColorId: EnemyHighlightId;
  timeToTargetMs: number;
  clicks: number;
  hits: number;
}

export interface EnemyColorSummary {
  colorId: EnemyHighlightId;
  name: string;
  shortName: string;
  hex: string;
  avgReactionMs: number;
  minReactionMs: number;
  accuracyPct: number;
  hits: number;
  clicks: number;
  brightAvgMs: number;
  darkAvgMs: number;
}

export interface BackgroundSummary {
  bgId: ValorantMapBgId;
  name: string;
  mapExamples: string;
  brightness: 'bright' | 'dark';
  avgReactionMs: number;
  accuracyPct: number;
  hits: number;
  clicks: number;
}

export interface CrosshairColorSummary {
  colorId: CrosshairColorId;
  name: string;
  thaiLabel: string;
  hex: string;
  avgTimeToTargetMs: number;
  missRatePct: number;
  hits: number;
  misses: number;
  clicks: number;
}

export interface VisualTestStats {
  enemyColors: EnemyColorSummary[];
  backgrounds: BackgroundSummary[];
  crosshairColors: CrosshairColorSummary[];
  brightAvgMs: number;
  darkAvgMs: number;
  overallEnemyAvgMs: number;
  overallCrosshairAvgMs: number;
}

export interface VisualAiResult {
  source: 'gemini' | 'algorithm';
  bestSetupHeadline: string;
  recommendedEnemyColorId: EnemyHighlightId;
  recommendedCrosshairColorId: CrosshairColorId;
  eyeProfileSummary: string;
  camouflageWarning: string;
  inGameTips: string[];
}

const CLASH_MATRIX: Record<EnemyHighlightId, Partial<Record<CrosshairColorId, number>>> = {
  red: { red: 65, pink: 20 },
  purple: { pink: 45, red: 15 },
  'yellow-p': { yellow: 65, yellowgreen: 45, white: 18 },
  'yellow-d': { yellowgreen: 65, yellow: 45, green: 25 },
};

export function doColorsClash(
  enemyId: EnemyHighlightId,
  crosshairId: CrosshairColorId
): boolean {
  return (CLASH_MATRIX[enemyId]?.[crosshairId] ?? 0) >= 40;
}

export function computeVisualTestStats(
  enemyTrials: EnemyTrialRecord[],
  crosshairTrials: CrosshairTrialRecord[]
): VisualTestStats {
  const enemyColors: EnemyColorSummary[] = ENEMY_HIGHLIGHT_COLORS.map((def) => {
    const items = enemyTrials.filter((t) => t.colorId === def.id);
    const totalHits = items.reduce((sum, t) => sum + t.hits, 0);
    const totalClicks = items.reduce((sum, t) => sum + t.clicks, 0);
    const avgReactionMs =
      items.length > 0
        ? Math.round(items.reduce((sum, t) => sum + t.reactionMs, 0) / items.length)
        : 0;
    const minReactionMs =
      items.length > 0 ? Math.round(Math.min(...items.map((t) => t.reactionMs))) : 0;
    const brightItems = items.filter((t) => t.brightness === 'bright');
    const darkItems = items.filter((t) => t.brightness === 'dark');

    return {
      colorId: def.id,
      name: def.name,
      shortName: def.shortName,
      hex: def.hex,
      avgReactionMs,
      minReactionMs,
      accuracyPct: totalClicks > 0 ? Math.round((totalHits / totalClicks) * 100) : 100,
      hits: totalHits,
      clicks: totalClicks,
      brightAvgMs:
        brightItems.length > 0
          ? Math.round(
              brightItems.reduce((sum, t) => sum + t.reactionMs, 0) / brightItems.length
            )
          : avgReactionMs,
      darkAvgMs:
        darkItems.length > 0
          ? Math.round(
              darkItems.reduce((sum, t) => sum + t.reactionMs, 0) / darkItems.length
            )
          : avgReactionMs,
    };
  });

  const backgrounds: BackgroundSummary[] = VALORANT_MAP_BACKGROUNDS.map((bg) => {
    const items = enemyTrials.filter((t) => t.bgId === bg.id);
    const totalHits = items.reduce((sum, t) => sum + t.hits, 0);
    const totalClicks = items.reduce((sum, t) => sum + t.clicks, 0);
    return {
      bgId: bg.id,
      name: bg.name,
      mapExamples: bg.mapExamples,
      brightness: bg.brightness,
      avgReactionMs:
        items.length > 0
          ? Math.round(items.reduce((sum, t) => sum + t.reactionMs, 0) / items.length)
          : 0,
      accuracyPct: totalClicks > 0 ? Math.round((totalHits / totalClicks) * 100) : 100,
      hits: totalHits,
      clicks: totalClicks,
    };
  });

  const crosshairColors: CrosshairColorSummary[] = CROSSHAIR_COLORS.map((def) => {
    const items = crosshairTrials.filter((t) => t.colorId === def.id);
    const totalHits = items.reduce((sum, t) => sum + t.hits, 0);
    const totalClicks = items.reduce((sum, t) => sum + t.clicks, 0);
    const misses = Math.max(0, totalClicks - totalHits);
    return {
      colorId: def.id,
      name: def.name,
      thaiLabel: def.thaiLabel,
      hex: def.hex,
      avgTimeToTargetMs:
        items.length > 0
          ? Math.round(items.reduce((sum, t) => sum + t.timeToTargetMs, 0) / items.length)
          : 0,
      missRatePct: totalClicks > 0 ? Math.round((misses / totalClicks) * 100) : 0,
      hits: totalHits,
      misses,
      clicks: totalClicks,
    };
  });

  const brightTrials = enemyTrials.filter((t) => t.brightness === 'bright');
  const darkTrials = enemyTrials.filter((t) => t.brightness === 'dark');

  const brightAvgMs =
    brightTrials.length > 0
      ? Math.round(brightTrials.reduce((s, t) => s + t.reactionMs, 0) / brightTrials.length)
      : 0;
  const darkAvgMs =
    darkTrials.length > 0
      ? Math.round(darkTrials.reduce((s, t) => s + t.reactionMs, 0) / darkTrials.length)
      : 0;
  const overallEnemyAvgMs =
    enemyTrials.length > 0
      ? Math.round(enemyTrials.reduce((s, t) => s + t.reactionMs, 0) / enemyTrials.length)
      : 0;
  const overallCrosshairAvgMs =
    crosshairTrials.length > 0
      ? Math.round(
          crosshairTrials.reduce((s, t) => s + t.timeToTargetMs, 0) / crosshairTrials.length
        )
      : 0;

  return {
    enemyColors,
    backgrounds,
    crosshairColors,
    brightAvgMs,
    darkAvgMs,
    overallEnemyAvgMs,
    overallCrosshairAvgMs,
  };
}

export function pickBestVisualPair(stats: VisualTestStats): {
  bestEnemy: EnemyColorSummary;
  worstEnemy: EnemyColorSummary;
  bestCrosshair: CrosshairColorSummary;
  worstCrosshair: CrosshairColorSummary;
} {
  const validEnemies = stats.enemyColors.filter((e) => e.hits > 0);
  const scoredEnemies = (validEnemies.length > 0 ? validEnemies : stats.enemyColors).map(
    (e) => ({
      item: e,
      // Lower is better: reaction ms + penalty for low accuracy + slight penalty for inconsistency between bright & dark
      score:
        (e.avgReactionMs || 999) +
        (100 - e.accuracyPct) * 3.5 +
        Math.abs(e.brightAvgMs - e.darkAvgMs) * 0.25,
    })
  );
  scoredEnemies.sort((a, b) => a.score - b.score);

  const bestEnemy = scoredEnemies[0].item;
  const worstEnemy = scoredEnemies[scoredEnemies.length - 1].item;

  const validCrosshairs = stats.crosshairColors.filter((c) => c.hits > 0);
  const scoredCrosshairs = (
    validCrosshairs.length > 0 ? validCrosshairs : stats.crosshairColors
  ).map((c) => {
    const clashPenalty = CLASH_MATRIX[bestEnemy.colorId]?.[c.colorId] ?? 0;
    return {
      item: c,
      score: (c.avgTimeToTargetMs || 999) + c.missRatePct * 4.2 + clashPenalty,
    };
  });
  scoredCrosshairs.sort((a, b) => a.score - b.score);

  const bestCrosshair = scoredCrosshairs[0].item;
  const worstCrosshair = scoredCrosshairs[scoredCrosshairs.length - 1].item;

  return { bestEnemy, worstEnemy, bestCrosshair, worstCrosshair };
}

export function generateVisualAnalysis(stats: VisualTestStats): VisualAiResult {
  const { bestEnemy, worstEnemy, bestCrosshair, worstCrosshair } = pickBestVisualPair(stats);

  const enemyDef =
    ENEMY_HIGHLIGHT_COLORS.find((e) => e.id === bestEnemy.colorId) ?? ENEMY_HIGHLIGHT_COLORS[0];
  const chDef =
    CROSSHAIR_COLORS.find((c) => c.id === bestCrosshair.colorId) ?? CROSSHAIR_COLORS[3];

  const brightDiff = stats.brightAvgMs - stats.darkAvgMs;
  const lightingInsight =
    Math.abs(brightDiff) <= 18
      ? `สายตาคุณปรับตัวระหว่างแมพสว่าง (${stats.brightAvgMs}ms) กับแมพมืด (${stats.darkAvgMs}ms) ได้สมดุลดีมาก`
      : brightDiff > 18
      ? `คุณตอบสนองบนแมพมืดอย่าง Ascent/Split เร็วกว่า (${stats.darkAvgMs}ms) แต่บนแมพแสงจ้าอย่าง Bind/Icebox ช้าลงเล็กน้อย (${stats.brightAvgMs}ms)`
      : `คุณมองเห็นเป้าบนแมพสว่างอย่าง Bind/Icebox ได้ไวเป็นพิเศษ (${stats.brightAvgMs}ms) เทียบกับแมพมืด (${stats.darkAvgMs}ms)`;

  const clashAvoided = doColorsClash(bestEnemy.colorId, bestCrosshair.colorId)
    ? 'และให้ความคมชัดสูงสุดในทุกสภาพแสง'
    : 'และสีเป้าไม่กลืนกับสีขอบศัตรู';

  const bestSetupHeadline = `แนะนำให้ใช้ Enemy Highlight: ${enemyDef.thaiLabel} คู่กับ Crosshair: ${chDef.thaiLabel} เพราะคุณตอบสนองต่อขอบศัตรูสีนี้เร็วที่สุดที่ ${bestEnemy.avgReactionMs}ms (แม่นยำ ${bestEnemy.accuracyPct}%) ล็อกเป้าไวที่ ${bestCrosshair.avgTimeToTargetMs}ms ${clashAvoided}`;

  const slowestBg = [...stats.backgrounds].sort((a, b) => b.avgReactionMs - a.avgReactionMs)[0];

  return {
    source: 'algorithm',
    bestSetupHeadline,
    recommendedEnemyColorId: bestEnemy.colorId,
    recommendedCrosshairColorId: bestCrosshair.colorId,
    eyeProfileSummary: `${lightingInsight} โดยสีขอบศัตรู ${enemyDef.name} ทำความเร็วเฉลี่ย ${bestEnemy.avgReactionMs}ms และเป้าเล็ง ${chDef.thaiLabel} ช่วยให้ล็อกเป้าไวที่สุด (พลาดเพียง ${bestCrosshair.missRatePct}%)`,
    camouflageWarning: `ระวังสีขอบศัตรู ${worstEnemy.name} ที่ตอบสนองช้าที่สุด (${worstEnemy.avgReactionMs}ms) และเป้าสี ${worstCrosshair.name} ที่มีอัตราพลาดสูง (${worstCrosshair.missRatePct}%) โดยเฉพาะในฉาก${slowestBg?.name ?? 'สว่าง'} (${slowestBg?.mapExamples ?? ''})`,
    inGameTips: [
      `ตั้งค่า Settings > General > Enemy Highlight Color เป็น "${enemyDef.settingLabel}" เพื่อดึงปฏิกิริยาตอบสนองไวระดับ ${bestEnemy.avgReactionMs}ms`,
      `ใช้สีเป้า ${chDef.name} (#${chDef.valorantHex}) พร้อมเปิด Outlines บางๆ (Opacity 0.35–0.5) เพื่อป้องกันเป้ากลืนในจุดสว่างของแมพ Icebox / Breeze`,
      `เปิด Bloom ในตั้งค่าวิดีโอเป็น ON (เฉพาะเวลาไม่กิน FPS) เพื่อให้เส้นขอบ ${enemyDef.shortName} เรืองแสงตัดฉากหลังชัดเจนขึ้นในระยะไกล`,
    ],
  };
}

function isValidEnemyId(val: unknown): val is EnemyHighlightId {
  return val === 'red' || val === 'purple' || val === 'yellow-p' || val === 'yellow-d';
}

function isValidCrosshairId(val: unknown): val is CrosshairColorId {
  return (
    val === 'white' ||
    val === 'green' ||
    val === 'yellowgreen' ||
    val === 'cyan' ||
    val === 'pink' ||
    val === 'red' ||
    val === 'yellow'
  );
}

export async function requestVisualAnalysis(stats: VisualTestStats): Promise<VisualAiResult> {
  const fallback = generateVisualAnalysis(stats);

  const enemyLines = stats.enemyColors
    .map(
      (e) =>
        `${e.colorId} (${e.name}): avg=${e.avgReactionMs}ms, min=${e.minReactionMs}ms, acc=${e.accuracyPct}%, brightBg=${e.brightAvgMs}ms, darkBg=${e.darkAvgMs}ms`
    )
    .join('\n');

  const bgLines = stats.backgrounds
    .map(
      (b) =>
        `${b.bgId} (${b.name} ${b.mapExamples} [${b.brightness}]): avg=${b.avgReactionMs}ms, acc=${b.accuracyPct}%`
    )
    .join('\n');

  const crosshairLines = stats.crosshairColors
    .map(
      (c) =>
        `${c.colorId} (${c.name}): timeToTarget=${c.avgTimeToTargetMs}ms, missRate=${c.missRatePct}%, hits=${c.hits}, misses=${c.misses}`
    )
    .join('\n');

  const prompt = `Analyze this Valorant player's visual & color contrast test metrics and recommend the optimal non-clashing Enemy Highlight + Crosshair color setup in Thai:

[Part 1: Enemy Highlight Reaction Test]
${enemyLines}

[Background Map Lighting Breakdown]
${bgLines}
Bright Map Avg: ${stats.brightAvgMs}ms vs Dark Map Avg: ${stats.darkAvgMs}ms

[Part 2: Crosshair Visibility & Contrast Test (7 Colors)]
${crosshairLines}

Constraints:
- Do NOT pair red crosshair with red enemy highlight, pink crosshair with purple highlight, or yellow/yellowgreen crosshair with yellow-p/yellow-d highlight if a strong non-clashing option is nearly as fast or faster.
- Reference exact ms and % values from the test results above.
- Output concise natural Thai coaching.`;

  try {
    const res = await fetch('/api/visual-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });

    if (!res.ok) {
      return fallback;
    }

    const data = (await res.json()) as { rawText?: string };
    if (!data.rawText) {
      return fallback;
    }

    const parsed = JSON.parse(data.rawText) as Partial<VisualAiResult>;
    if (!parsed.bestSetupHeadline || !parsed.eyeProfileSummary) {
      return fallback;
    }

    const enemyId = isValidEnemyId(parsed.recommendedEnemyColorId)
      ? parsed.recommendedEnemyColorId
      : fallback.recommendedEnemyColorId;
    const chId = isValidCrosshairId(parsed.recommendedCrosshairColorId)
      ? parsed.recommendedCrosshairColorId
      : fallback.recommendedCrosshairColorId;

    return {
      source: 'gemini',
      bestSetupHeadline: parsed.bestSetupHeadline.trim(),
      recommendedEnemyColorId: enemyId,
      recommendedCrosshairColorId: chId,
      eyeProfileSummary: parsed.eyeProfileSummary.trim(),
      camouflageWarning:
        typeof parsed.camouflageWarning === 'string' && parsed.camouflageWarning.trim()
          ? parsed.camouflageWarning.trim()
          : fallback.camouflageWarning,
      inGameTips:
        Array.isArray(parsed.inGameTips) && parsed.inGameTips.length > 0
          ? parsed.inGameTips.slice(0, 3).map((t) => String(t).trim())
          : fallback.inGameTips,
    };
  } catch {
    return fallback;
  }
}
