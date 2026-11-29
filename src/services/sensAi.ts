export type TestMode = 'quick' | 'standard' | 'pro';

export const STAGE_COUNT = 5;

export interface TestModeMeta {
  id: TestMode;
  label: string;
  stageDurationSec: number;
  totalDurationSec: number;
  description: string;
  badge: string;
}

function buildTestMode(
  id: TestMode,
  name: string,
  stageDurationSec: number,
  detail: string,
  badge: string
): TestModeMeta {
  const totalDurationSec = stageDurationSec * STAGE_COUNT;
  return {
    id,
    label: `${name} (${totalDurationSec} วิ)`,
    stageDurationSec,
    totalDurationSec,
    description: `ด่านละ ${stageDurationSec} วินาที · ${STAGE_COUNT} ด่านรวม ${totalDurationSec} วิ · ${detail}`,
    badge,
  };
}

export const TEST_MODES: Record<TestMode, TestModeMeta> = {
  quick: buildTestMode('quick', 'Quick', 15, 'เช็กด่วนระหว่างรอคิว', 'เช็กด่วน'),
  standard: buildTestMode('standard', 'Standard', 30, 'ค่าเริ่มต้น — แนะนำ', 'แนะนำ'),
  pro: buildTestMode('pro', 'Pro', 45, 'วิเคราะห์ละเอียด วัดความนิ่งระยะยาว', 'แม่นยำสูงสุด'),
};

export interface SensTestStats {
  dpi: number;
  currentSens: number;
  testMode: TestMode;
  testDurationSeconds: number;

  // Stage 1: Flick & Micro-Adjust
  flickAccuracyPct: number;
  overshootPct: number;
  undershootPct: number;
  avgMicroAdjustMs: number;
  flickHits: number;
  flickTotalShots: number;

  // Stage 2: Smooth Tracking
  trackingPct: number; // Time on Target (%)
  stabilityScore: number; // Hand stability (0-100)

  // Stage 3: Multi-Target Switch
  sweepSpeedPxPerSec: number; // Sweep speed (px/s)
  switchAccuracyPct: number;
  switchTargetsHit: number;
  switchTotalShots: number;

  // Stage 4: Recoil Control & Burst
  recoilStabilityPct: number; // Vertical stability inside center target (%)
  recoilUnderPullPct: number; // Drifted high above center (%)
  recoilOverPullPct: number; // Pulled too low below center (%)
  recoilBurstsCount: number;

  // Stage 5: Micro-Correction & Angle Hold
  microReactionMs: number; // Reaction time from wall peek (ms)
  microAccuracyPct: number; // Wrist micro-adjust shot accuracy (%)
  microHits: number;
  microTotalShots: number;
  microPeeksTotal: number;
}

export interface StageFeedbackItem {
  stage: number;
  name: string;
  status: 'strong' | 'balanced' | 'improve';
  strength: string;
  improvement: string;
}

export interface SensAiResult {
  recommendedSens: string;
  recommendedEdpi: string;
  sensAt800: string;
  sensAt1600: string;
  cm360: string;
  confidenceScore: number;
  headline: string;
  strengths: string[];
  weaknesses: string[];
  tips: string[];
  stageFeedback: StageFeedbackItem[];
}

const SENS_TIMEOUT_MS = 22_000;

export function calcEdpi(dpi: number, sens: number): number {
  return Math.round(dpi * sens * 100) / 100;
}

export function calcCm360(dpi: number, sens: number): number {
  if (sens <= 0 || dpi <= 0) return 0;
  return Math.round((13062.86 / (sens * dpi)) * 10) / 10;
}

/**
 * คำนวณค่า Sens, eDPI และทางเลือกสำหรับ 800 / 1600 DPI
 * อิงตามสถิติจริงครบทั้ง 5 ด่าน (Flick, Tracking, Switch, Recoil, Micro-Correction)
 */
export function calculateRecommendedSens(stats: SensTestStats): {
  recommendedSens: string;
  recommendedEdpi: string;
  sensAt800: string;
  sensAt1600: string;
  cm360: string;
  confidenceScore: number;
} {
  const currentEdpi = calcEdpi(stats.dpi, stats.currentSens);
  let targetEdpi = currentEdpi > 0 ? currentEdpi : 280;

  // 1. ด่าน 1: ชดเชยค่า Overshoot vs Undershoot
  const netShootDiff = stats.overshootPct - stats.undershootPct;
  if (netShootDiff > 12) {
    const reduction = Math.min(0.16, (netShootDiff / 100) * 0.25);
    targetEdpi *= 1 - reduction;
  } else if (netShootDiff < -12) {
    const increase = Math.min(0.16, (Math.abs(netShootDiff) / 100) * 0.25);
    targetEdpi *= 1 + increase;
  }

  // 2. ด่าน 2: ปรับตามความนิ่งของมือและการเลี้ยงเป้า (Tracking & Stability)
  if (stats.stabilityScore < 60 && targetEdpi > 235) {
    targetEdpi *= 0.94;
  } else if (stats.stabilityScore >= 85 && stats.trackingPct >= 75 && stats.undershootPct > 35) {
    targetEdpi *= 1.04;
  }

  // 3. ด่าน 3: ปรับตาม Sweep Speed & Switch Accuracy
  if (stats.sweepSpeedPxPerSec < 750 && targetEdpi < 260) {
    targetEdpi *= 1.05;
  } else if (stats.sweepSpeedPxPerSec > 1600 && stats.switchAccuracyPct < 60) {
    targetEdpi *= 0.94;
  }

  // 4. ด่าน 4: ปรับตามการคุมแรงดีดแนวตั้ง (Recoil Control)
  const recoilImbalance = stats.recoilUnderPullPct - stats.recoilOverPullPct;
  if (stats.recoilStabilityPct < 72) {
    if (recoilImbalance > 18) {
      // ดึงเมาส์ลงไม่สุด (Under-pull) -> เพิ่ม Sens เล็กน้อยให้กดแรงดีดถึงเป้าไวขึ้น
      targetEdpi *= 1 + Math.min(0.07, (recoilImbalance / 100) * 0.1);
    } else if (recoilImbalance < -18) {
      // ดึงเมาส์ลึกเกินไป (Over-pull) -> ลด Sens เล็กน้อยให้คุมระยะกดแนวดิ่งแม่นขึ้น
      targetEdpi *= 1 - Math.min(0.07, (Math.abs(recoilImbalance) / 100) * 0.1);
    }
  }

  // 5. ด่าน 5: ปรับตามความแม่นยำการขยับข้อมือระยะสั้น (Micro-Correction & Angle Hold)
  if (stats.microTotalShots >= 3) {
    if (stats.microAccuracyPct < 58 && targetEdpi > 225) {
      // ยิงหลุดเป้าหัวระยะสั้นบ่อย -> ลด Sens เพื่อให้นิ้วและข้อมือหยุดตรงหัวคมขึ้น
      targetEdpi *= 0.94;
    } else if (stats.microAccuracyPct >= 80 && stats.microReactionMs > 360 && targetEdpi < 250) {
      targetEdpi *= 1.03;
    }
  }

  // 6. กรอบมาตรฐานการแข่งขัน Valorant Pro (180 - 320 eDPI)
  targetEdpi = Math.max(180, Math.min(320, Math.round(targetEdpi)));

  const safeDpi = stats.dpi > 0 ? stats.dpi : 800;
  const recommendedSensNum = Math.round((targetEdpi / safeDpi) * 1000) / 1000;
  const sensAt800Num = Math.round((targetEdpi / 800) * 1000) / 1000;
  const sensAt1600Num = Math.round((targetEdpi / 1600) * 1000) / 1000;
  const cm360Str = String(calcCm360(safeDpi, recommendedSensNum));

  // 7. คำนวณ Confidence Score ตามข้อมูลครบทั้ง 5 ด่าน
  let baseConfidence = 91;
  if (stats.testMode === 'pro') baseConfidence = 97;
  else if (stats.testMode === 'quick') baseConfidence = 85;

  const totalShots = stats.flickTotalShots + stats.switchTotalShots + stats.microTotalShots;
  if (totalShots >= 40) baseConfidence += 1;
  if (stats.recoilBurstsCount >= 4) baseConfidence += 1;
  if (stats.stabilityScore >= 75 && stats.recoilStabilityPct >= 70) baseConfidence += 1;
  const confidenceScore = Math.min(99, Math.max(80, baseConfidence));

  return {
    recommendedSens: recommendedSensNum.toFixed(3),
    recommendedEdpi: String(targetEdpi),
    sensAt800: sensAt800Num.toFixed(3),
    sensAt1600: sensAt1600Num.toFixed(3),
    cm360: cm360Str,
    confidenceScore,
  };
}

function buildStageFeedbackFallback(stats: SensTestStats): StageFeedbackItem[] {
  const s1Status: StageFeedbackItem['status'] =
    stats.flickAccuracyPct >= 75 && Math.abs(stats.overshootPct - stats.undershootPct) <= 20
      ? 'strong'
      : stats.flickAccuracyPct < 55
      ? 'improve'
      : 'balanced';

  const s2Status: StageFeedbackItem['status'] =
    stats.trackingPct >= 70 && stats.stabilityScore >= 75
      ? 'strong'
      : stats.trackingPct < 50 || stats.stabilityScore < 60
      ? 'improve'
      : 'balanced';

  const s3Status: StageFeedbackItem['status'] =
    stats.switchAccuracyPct >= 75 && stats.sweepSpeedPxPerSec >= 950
      ? 'strong'
      : stats.switchAccuracyPct < 55
      ? 'improve'
      : 'balanced';

  const s4Status: StageFeedbackItem['status'] =
    stats.recoilStabilityPct >= 72
      ? 'strong'
      : stats.recoilStabilityPct < 52
      ? 'improve'
      : 'balanced';

  const s5Status: StageFeedbackItem['status'] =
    stats.microAccuracyPct >= 72 && stats.microReactionMs <= 310
      ? 'strong'
      : stats.microAccuracyPct < 55 || stats.microReactionMs > 420
      ? 'improve'
      : 'balanced';

  return [
    {
      stage: 1,
      name: 'ด่าน 1 · Flick & Micro-Adjust',
      status: s1Status,
      strength: `แม่นยำการสะบัด ${stats.flickAccuracyPct}% และแก้เป้าเฉลี่ย ${stats.avgMicroAdjustMs}ms`,
      improvement:
        stats.overshootPct > stats.undershootPct + 12
          ? `มีอาการลากเลยเป้า (${stats.overshootPct}%) ควรลดจังหวะเบรกหรือใช้ Sens ที่แนะนำ`
          : stats.undershootPct > stats.overshootPct + 12
          ? `มีอาการลากไม่ถึงเป้า (${stats.undershootPct}%) ต้องขยับแขนส่งแรงให้สุดระยะมากขึ้น`
          : 'สมดุล Overshoot/Undershoot ดีแล้ว เน้นฝึกเบรกข้อมือให้คมขึ้นในระยะไกล',
    },
    {
      stage: 2,
      name: 'ด่าน 2 · Smooth Tracking',
      status: s2Status,
      strength: `เกาะเป้าเคลื่อนที่ได้ ${stats.trackingPct}% ด้วยความนิ่งของมือ ${stats.stabilityScore}%`,
      improvement:
        stats.stabilityScore < 68
          ? 'ปลายเมาส์ยังสั่นเล็กน้อยเวลาตามเป้า ควรผ่อนแรงบีบเมาส์และใช้แขนนำข้อมือ'
          : 'รักษาระดับความเร็วการตามเป้าให้เนียนต่อเนื่องเวลามีศัตรู Strafe สลับซ้าย-ขวา',
    },
    {
      stage: 3,
      name: 'ด่าน 3 · Multi-Target Switch',
      status: s3Status,
      strength: `ความเร็วกวาดเมาส์ ${stats.sweepSpeedPxPerSec} px/s เข้าเป้า ${stats.switchAccuracyPct}%`,
      improvement:
        stats.switchAccuracyPct < 65
          ? 'ลดสปีดช่วงเข้าเป้า 10% สุดท้ายเพื่อล็อกเป้าให้ชัวร์ก่อนคลิกยิง'
          : 'เร่งจังหวะกวาดข้ามมุมกว้างเมื่อเจอศัตรูโผล่พร้อมกันมากกว่า 1 ตัว',
    },
    {
      stage: 4,
      name: 'ด่าน 4 · Recoil Control & Burst',
      status: s4Status,
      strength: `คุมแนวตั้งนิ่ง ${stats.recoilStabilityPct}% (ทำ Burst & Reset ${stats.recoilBurstsCount} รอบ)`,
      improvement:
        stats.recoilUnderPullPct > stats.recoilOverPullPct + 12
          ? `ดึงเมาส์ลงไม่สุด ${stats.recoilUnderPullPct}% (กระสุนเหินสูง) ให้เริ่มกดเมาส์ลงตั้งแต่นัดที่ 2–3 ทันที`
          : stats.recoilOverPullPct > stats.recoilUnderPullPct + 12
          ? `ดึงเมาส์ลึกเกิน ${stats.recoilOverPullPct}% ให้ผ่อนความเร็วกดลงหลังนัดที่ 5 และปล่อยคลิกรีเซ็ตไวขึ้น`
          : 'จังหวะกดแรงดีดและปล่อยคลิกรีเซ็ตสมดุลดี ฝึกยิง Burst 3-4 นัดให้คงเส้นคงวา',
    },
    {
      stage: 5,
      name: 'ด่าน 5 · Micro-Correction & Angle Hold',
      status: s5Status,
      strength: `เวลาตอบสนองดักมุม ${stats.microReactionMs}ms · แม่นยำข้อมือระยะสั้น ${stats.microAccuracyPct}%`,
      improvement:
        stats.microReactionMs > 340
          ? 'ควรวางเป้าห่างจากขอบกำแพงเพิ่มอีกเล็กน้อย (Pixel Gap) เพื่อให้คลิกทันโดยไม่ต้องสะบัด'
          : stats.microAccuracyPct < 65
          ? 'คุมระยะขยับข้อมือตอน Jiggle/Wide Swing ไม่ให้กระชากเกินหัวศัตรู'
          : 'อ่านระยะ Jiggle Peek กับ Wide Swing ได้คม รักษาความสม่ำเสมอเวลา Pre-aim',
    },
  ];
}

/**
 * สร้างผลวิเคราะห์ทางคณิตศาสตร์ทันที (Fallback กรณีไม่มีคีย์หรือเน็ตมีปัญหา)
 */
export function generateAlgorithmicAnalysis(stats: SensTestStats): SensAiResult {
  const calc = calculateRecommendedSens(stats);
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const tips: string[] = [];

  if (stats.flickAccuracyPct >= 70) {
    strengths.push(`ด่าน Flick แม่นยำ ${stats.flickAccuracyPct}% สแนปเป้าหมายได้เฉียบคม`);
  }
  if (stats.trackingPct >= 65 && stats.stabilityScore >= 72) {
    strengths.push(`เกาะเป้า Tracking ${stats.trackingPct}% และมือมีความนิ่ง ${stats.stabilityScore}%`);
  }
  if (stats.sweepSpeedPxPerSec >= 1050) {
    strengths.push(`กวาดสลับเป้าเร็ว (${stats.sweepSpeedPxPerSec} px/s) รับมือการเทรดหลายมุมได้ดี`);
  }
  if (stats.recoilStabilityPct >= 70) {
    strengths.push(`คุมแรงดีดแนวตั้งได้นิ่ง ${stats.recoilStabilityPct}% รักษาแนวกระสุนระดับหัว/อกได้ดี`);
  }
  if (stats.microAccuracyPct >= 70 || stats.microReactionMs <= 290) {
    strengths.push(`ดักมุมและขยับข้อมือระยะสั้นไว (${stats.microReactionMs}ms · แม่น ${stats.microAccuracyPct}%)`);
  }
  if (strengths.length === 0) {
    strengths.push('คุมจังหวะการเล็งพื้นฐานครบทั้ง 5 ด้านได้สม่ำเสมอ พร้อมปรับเข้าหาค่า Sens ที่แนะนำ');
  }

  if (stats.overshootPct >= 52) {
    weaknesses.push(`ลากเลยเป้า (Overshoot ${stats.overshootPct}%) บ่งบอกว่า Sens เดิมสูงเกินแรงเบรก`);
  }
  if (stats.undershootPct >= 52) {
    weaknesses.push(`ลากไม่ถึงเป้า (Undershoot ${stats.undershootPct}%) ต้องออกแรงแก้เมาส์ซ้ำสองจังหวะ`);
  }
  if (stats.recoilStabilityPct < 62) {
    const issue =
      stats.recoilUnderPullPct >= stats.recoilOverPullPct
        ? `ดึงไม่สุด ${stats.recoilUnderPullPct}%`
        : `ดึงลึกเกิน ${stats.recoilOverPullPct}%`;
    weaknesses.push(`คุมแรงดีดแนวตั้งหลุดโซน (${stats.recoilStabilityPct}% · ${issue})`);
  }
  if (stats.microAccuracyPct < 62 || stats.microReactionMs > 380) {
    weaknesses.push(
      `จังหวะดักมุมระยะสั้นยังช้าหรือหลุดเป้า (Reaction ${stats.microReactionMs}ms · แม่น ${stats.microAccuracyPct}%)`
    );
  }
  if (stats.stabilityScore < 65) {
    weaknesses.push(`ความนิ่งของมือแกว่ง (${stats.stabilityScore}%) มีอาการสั่นเล็กน้อยขณะตามเป้า`);
  }
  if (weaknesses.length === 0) {
    weaknesses.push('เพิ่มความสม่ำเสมอในการรีเซ็ตแรงดีด Burst และฝึก Wide Swing จากมุมกำแพงให้แม่นยิ่งขึ้น');
  }

  tips.push(
    `ปรับใช้ Sens แนะนำ ${calc.recommendedSens} (eDPI ${calc.recommendedEdpi}) เพื่อให้สมดุลทั้ง Flick, Tracking, คุมแรงดีด และดักมุม`
  );
  tips.push(
    `หากใช้ 1600 DPI ตั้ง Sens ${calc.sensAt1600} (หรือ 800 DPI ตั้ง ${calc.sensAt800}) เพื่อลด Sensor Input Latency`
  );
  tips.push(
    'ฝึกใน The Range: ยิง Burst 3–4 นัดกดแนวตั้งใส่กำแพงระยะ 20m แล้วสลับเช็กการวางเป้า Pre-aim ขอบมุม'
  );
  tips.push(
    'ลง Deathmatch เน้นถือมุมขอบกำแพง (Angle Hold) และขยับข้อมือยิงหัวระยะสั้น 2–3 แมตช์เพื่อล็อก Muscle Memory'
  );

  const headline =
    stats.overshootPct > stats.undershootPct + 15
      ? `ลด Sens เป็น ${calc.recommendedSens} เพื่อลด Overshoot และคมขึ้นทั้งการดักมุมระยะสั้นกับคุมแรงดีด`
      : stats.undershootPct > stats.overshootPct + 15
      ? `ปรับ Sens เป็น ${calc.recommendedSens} เพื่อช่วยให้ดึงแนวตั้งคุม Recoil ถึงจุดและเข้าเป้าได้ทันจังหวะ`
      : `ค่า Sens ${calc.recommendedSens} (eDPI ${calc.recommendedEdpi}) สมดุลครบทั้ง 5 ทักษะหลักของ Valorant`;

  return {
    ...calc,
    headline,
    strengths,
    weaknesses,
    tips,
    stageFeedback: buildStageFeedbackFallback(stats),
  };
}

function buildPrompt(input: SensTestStats): string {
  const edpi = calcEdpi(input.dpi, input.currentSens);
  const calc = calculateRecommendedSens(input);
  const modeMeta = TEST_MODES[input.testMode];

  return [
    `คุณคือโค้ช Aim ประจำทีม Valorant VCT วิเคราะห์สถิติจริงครบ 5 ด่านของนักกีฬา:`,
    `- ข้อมูลปัจจุบัน: DPI ${input.dpi}, Sens ${input.currentSens} (eDPI ${edpi})`,
    `- ระดับเวลาทดสอบ: โหมด ${modeMeta.label} (รวม ${modeMeta.totalDurationSec} วินาที)`,
    `- ด่าน 1 (Flick & Micro-Adjust): แม่นยำ ${input.flickAccuracyPct}%, Overshoot ${input.overshootPct}%, Undershoot ${input.undershootPct}%, เวลาแก้เป้า ${input.avgMicroAdjustMs}ms (${input.flickHits}/${input.flickTotalShots} เป้า)`,
    `- ด่าน 2 (Smooth Tracking): เกาะเป้า ${input.trackingPct}%, ความนิ่ง Stability ${input.stabilityScore}%`,
    `- ด่าน 3 (Multi-Target Switch): Sweep Speed ${input.sweepSpeedPxPerSec} px/s, แม่นยำ ${input.switchAccuracyPct}% (${input.switchTargetsHit} เป้า)`,
    `- ด่าน 4 (Recoil Control & Burst): ความนิ่งแนวตั้ง ${input.recoilStabilityPct}%, ดึงไม่สุด (Under-pull) ${input.recoilUnderPullPct}%, ดึงลึกเกิน (Over-pull) ${input.recoilOverPullPct}% (${input.recoilBurstsCount} bursts)`,
    `- ด่าน 5 (Micro-Correction & Angle Hold): Reaction Time ${input.microReactionMs}ms, แม่นยำข้อมือระยะสั้น ${input.microAccuracyPct}% (${input.microHits}/${input.microPeeksTotal} peeks)`,
    `- ผลคำนวณสมดุล 5 ด่าน: Sens แนะนำ ${calc.recommendedSens} (eDPI ${calc.recommendedEdpi}), 800 DPI = ${calc.sensAt800}, 1600 DPI = ${calc.sensAt1600}, cm/360 = ${calc.cm360} cm, Confidence Score ${calc.confidenceScore}%`,
    `จงตอบกลับด้วย JSON ภาษาไทยเท่านั้น ตามโครงสร้างนี้:`,
    `{`,
    `  "headline": "สรุปผลและค่า Sens แนะนำที่สมดุลทั้ง Flick/Tracking/Recoil/Micro-Correction ใน 1 ประโยค",`,
    `  "confidenceScore": ${calc.confidenceScore},`,
    `  "recommendedSens": "${calc.recommendedSens}",`,
    `  "recommendedEdpi": "${calc.recommendedEdpi}",`,
    `  "sensAt800": "${calc.sensAt800}",`,
    `  "sensAt1600": "${calc.sensAt1600}",`,
    `  "cm360": "${calc.cm360}",`,
    `  "strengths": ["จุดเด่นภาพรวม 1", "จุดเด่นภาพรวม 2", "จุดเด่นภาพรวม 3"],`,
    `  "weaknesses": ["จุดที่ต้องปรับ 1", "จุดที่ต้องปรับ 2"],`,
    `  "tips": ["แผนซ้อมเข้าหา Sens ใหม่", "การตั้งค่า DPI", "วิธีซ้อม Recoil & Angle Hold ใน The Range"],`,
    `  "stageFeedback": [`,
    `    { "stage": 1, "name": "ด่าน 1 · Flick & Micro-Adjust", "status": "strong|balanced|improve", "strength": "จุดเด่นด่าน 1", "improvement": "จุดที่ควรปรับด่าน 1" },`,
    `    { "stage": 2, "name": "ด่าน 2 · Smooth Tracking", "status": "strong|balanced|improve", "strength": "จุดเด่นด่าน 2", "improvement": "จุดที่ควรปรับด่าน 2" },`,
    `    { "stage": 3, "name": "ด่าน 3 · Multi-Target Switch", "status": "strong|balanced|improve", "strength": "จุดเด่นด่าน 3", "improvement": "จุดที่ควรปรับด่าน 3" },`,
    `    { "stage": 4, "name": "ด่าน 4 · Recoil Control & Burst", "status": "strong|balanced|improve", "strength": "จุดเด่นด่าน 4", "improvement": "จุดที่ควรปรับด่าน 4" },`,
    `    { "stage": 5, "name": "ด่าน 5 · Micro-Correction & Angle Hold", "status": "strong|balanced|improve", "strength": "จุดเด่นด่าน 5", "improvement": "จุดที่ควรปรับด่าน 5" }`,
    `  ]`,
    `}`,
    `ตอบเฉพาะ JSON ล้วน ห้ามมีข้อความอื่นนอก JSON`,
  ].join('\n');
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function parseSensResponse(rawText: string, fallback: SensAiResult): SensAiResult {
  let jsonStr = rawText.trim();
  const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    jsonStr = fenceMatch[1].trim();
  }
  const braceStart = jsonStr.indexOf('{');
  const braceEnd = jsonStr.lastIndexOf('}');
  if (braceStart === -1 || braceEnd === -1) {
    return fallback;
  }
  jsonStr = jsonStr.slice(braceStart, braceEnd + 1);

  try {
    const data = JSON.parse(jsonStr) as Record<string, unknown>;
    const strengths = Array.isArray(data.strengths)
      ? data.strengths.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : fallback.strengths;
    const weaknesses = Array.isArray(data.weaknesses)
      ? data.weaknesses.filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
      : fallback.weaknesses;
    const tips = Array.isArray(data.tips)
      ? data.tips.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
      : fallback.tips;

    const rawStageFeedback = Array.isArray(data.stageFeedback) ? data.stageFeedback : [];
    const parsedStageFeedback: StageFeedbackItem[] = fallback.stageFeedback.map((fb, idx) => {
      const candidate = rawStageFeedback.find(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' &&
          item !== null &&
          Number((item as Record<string, unknown>).stage) === fb.stage
      ) ??
        (rawStageFeedback[idx] && typeof rawStageFeedback[idx] === 'object'
          ? (rawStageFeedback[idx] as Record<string, unknown>)
          : undefined);

      if (!candidate) return fb;
      const stRaw = typeof candidate.status === 'string' ? candidate.status : '';
      const status: StageFeedbackItem['status'] =
        stRaw === 'strong' || stRaw === 'balanced' || stRaw === 'improve' ? stRaw : fb.status;

      return {
        stage: fb.stage,
        name: asString(candidate.name, fb.name),
        status,
        strength: asString(candidate.strength, fb.strength),
        improvement: asString(candidate.improvement, fb.improvement),
      };
    });

    const conf =
      typeof data.confidenceScore === 'number' && Number.isFinite(data.confidenceScore)
        ? Math.min(99, Math.max(70, Math.round(data.confidenceScore)))
        : fallback.confidenceScore;

    return {
      recommendedSens: asString(data.recommendedSens, fallback.recommendedSens),
      recommendedEdpi: asString(data.recommendedEdpi, fallback.recommendedEdpi),
      sensAt800: asString(data.sensAt800, fallback.sensAt800),
      sensAt1600: asString(data.sensAt1600, fallback.sensAt1600),
      cm360: asString(data.cm360, fallback.cm360),
      confidenceScore: conf,
      headline: asString(data.headline, fallback.headline),
      strengths: strengths.length > 0 ? strengths : fallback.strengths,
      weaknesses: weaknesses.length > 0 ? weaknesses : fallback.weaknesses,
      tips: tips.length > 0 ? tips : fallback.tips,
      stageFeedback: parsedStageFeedback,
    };
  } catch {
    return fallback;
  }
}

export async function requestSensAnalysis(input: SensTestStats): Promise<SensAiResult> {
  const fallback = generateAlgorithmicAnalysis(input);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SENS_TIMEOUT_MS);

  try {
    const res = await fetch('/api/sens-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        prompt: buildPrompt(input),
      }),
    });

    if (!res.ok) {
      return fallback;
    }

    const payload = (await res.json()) as { rawText?: string };
    const rawText = payload.rawText ?? '';
    if (!rawText.trim()) {
      return fallback;
    }

    return parseSensResponse(rawText, fallback);
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeoutId);
  }
}

