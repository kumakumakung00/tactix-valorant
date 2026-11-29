import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface CoachTeamAgentInput {
  slot: number;
  id: string;
  name: string;
  role: string;
  abilities?: string[];
}

interface CoachEnemyAgentInput {
  name: string;
  role: string;
}

interface CoachCalloutInput {
  key: string;
  group: string;
  x: number;
  y: number;
}

type MatchMomentum = 'leading' | 'tied' | 'trailing';

interface LiveCoachRequestBody {
  mapName?: string;
  sites?: string[];
  side?: 'attack' | 'defense';
  economy?: string;
  momentum?: MatchMomentum;
  ourTeam?: CoachTeamAgentInput[];
  enemyTeam?: CoachEnemyAgentInput[];
  callouts?: CoachCalloutInput[];
  situation?: string;
  tags?: string[];
}

interface RawMapZoneMarker {
  site?: string;
  kind?: string;
  label?: string;
  detail?: string;
  x?: number;
  y?: number;
  radius?: number;
}

interface NormalizedMapZone {
  id: string;
  site: string;
  kind: 'danger' | 'target';
  label: string;
  detail: string;
  x: number;
  y: number;
  radius: number;
}

interface RawQuickCoachResponse {
  strategyName?: string;
  enemyHabit?: string;
  keyAdjustment?: string;
  winCondition?: string;
  iglVoiceCallout?: string;
  zones?: RawMapZoneMarker[];
}

function clampCoord(val: unknown, fallback = 50): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Number(Math.min(91, Math.max(9, num)).toFixed(1));
}

function clampRadius(val: unknown, fallback = 7.8): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Number(Math.min(10, Math.max(6, num)).toFixed(1));
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function pickCalloutAnchor(
  callouts: CoachCalloutInput[],
  regexList: RegExp[],
  fallback: { key: string; x: number; y: number }
): { key: string; x: number; y: number } {
  for (const rx of regexList) {
    const found = callouts.find((c) => rx.test(c.key) || rx.test(c.group));
    if (found) {
      return {
        key: found.key,
        x: clampCoord(found.x, fallback.x),
        y: clampCoord(found.y, fallback.y),
      };
    }
  }
  return fallback;
}

function resolveZoneCollisions(zones: NormalizedMapZone[]): NormalizedMapZone[] {
  const adjusted = zones.map((z) => ({ ...z }));
  const minDist = 17.5;

  for (let pass = 0; pass < 6; pass += 1) {
    for (let i = 0; i < adjusted.length; i += 1) {
      for (let j = i + 1; j < adjusted.length; j += 1) {
        const a = adjusted[i];
        const b = adjusted[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist) {
          const overlap = (minDist - dist) / 2 + 0.8;
          const angle = dist > 0.2 ? Math.atan2(dy, dx) : ((i + j) % 4) * (Math.PI / 2) + 0.4;
          const pushX = Math.cos(angle) * overlap;
          const pushY = Math.sin(angle) * overlap;
          a.x = clampCoord(a.x - pushX, a.x);
          a.y = clampCoord(a.y - pushY, a.y);
          b.x = clampCoord(b.x + pushX, b.x);
          b.y = clampCoord(b.y + pushY, b.y);
        }
      }
    }
  }

  return adjusted;
}

function normalizeSiteTag(rawSite: unknown, label: string, expectedSites: string[]): string {
  const s = typeof rawSite === 'string' ? rawSite.trim().toUpperCase() : '';
  if (s && expectedSites.includes(s)) return s;
  if (expectedSites.includes('TDM')) {
    if (s === 'LEFT' || s === 'RIGHT' || s === 'MID' || s === 'TDM') return s;
    if (/ซ้าย|left/i.test(label)) return 'LEFT';
    if (/ขวา|right/i.test(label)) return 'RIGHT';
    if (/กลาง|mid/i.test(label)) return 'MID';
    return 'TDM';
  }
  for (const site of expectedSites) {
    const rx = new RegExp(`(^|\\[|\\s)${site}(\\]|\\s|$|:)`, 'i');
    if (rx.test(s) || rx.test(label)) return site;
  }
  if (/mid|กลาง/i.test(s) || /mid|กลาง/i.test(label)) return 'Mid';
  return expectedSites[0] || 'A';
}

function buildFallbackZonesForSite(
  site: string,
  side: 'attack' | 'defense',
  callouts: CoachCalloutInput[],
  hasBothKinds: { hasDanger: boolean; hasTarget: boolean }
): NormalizedMapZone[] {
  const out: NormalizedMapZone[] = [];
  if (site === 'LEFT' || site === 'MID' || site === 'RIGHT') {
    const spot =
      site === 'LEFT'
        ? pickCalloutAnchor(callouts, [/left/i], { key: 'Left Lane', x: 22, y: 50 })
        : site === 'RIGHT'
        ? pickCalloutAnchor(callouts, [/right/i], { key: 'Right Lane', x: 78, y: 50 })
        : pickCalloutAnchor(callouts, [/mid/i], { key: 'Mid Arena', x: 50, y: 50 });

    const labelPrefix = site === 'LEFT' ? '[ซ้าย]' : site === 'RIGHT' ? '[ขวา]' : '[กลาง]';
    if (!hasBothKinds.hasDanger) {
      out.push({
        id: `srv-dz-${site.toLowerCase()}`,
        site,
        kind: 'danger',
        label: `${labelPrefix} มุมดักยิง`,
        detail: `ระวังศัตรูดักเปิดมุมและโถมพร้อมกันตรง ${spot.key}`,
        x: clampCoord(spot.x, 50),
        y: clampCoord(spot.y - 7, 42),
        radius: 7.5,
      });
    }
    if (!hasBothKinds.hasTarget) {
      out.push({
        id: `srv-tz-${site.toLowerCase()}`,
        site,
        kind: 'target',
        label: `${labelPrefix} จุดชิงพื้นที่`,
        detail: `คุมจังหวะเดินคู่แลกเทรดตรง ${spot.key}`,
        x: clampCoord(spot.x, 50),
        y: clampCoord(spot.y + 8, 58),
        radius: 7.5,
      });
    }
    return out;
  }

  const fallbackSiteCoord =
    site === 'A'
      ? { key: 'A Site', x: 22, y: 34 }
      : site === 'C'
      ? { key: 'C Site', x: 80, y: 34 }
      : { key: 'B Site', x: 76, y: 34 };
  const fallbackChokeCoord =
    site === 'A'
      ? { key: 'A Main', x: 21, y: 58 }
      : site === 'C'
      ? { key: 'C Main', x: 80, y: 60 }
      : { key: 'B Main', x: 76, y: 58 };

  const sitePt = pickCalloutAnchor(
    callouts,
    [new RegExp(`^${site}\\s+Site$`, 'i'), new RegExp(`${site}.*Site`, 'i')],
    fallbackSiteCoord
  );
  const chokePt = pickCalloutAnchor(
    callouts,
    [
      new RegExp(`^${site}\\s+(Main|Long|Bath|Cave|Ramps|Rubble|Belt|Mound|Shop|Pillars)`, 'i'),
      new RegExp(`^${site}\\s+(Link|Short|Window|Hookah|Garage|Market|Waterfall|Elbow)`, 'i'),
    ],
    fallbackChokeCoord
  );

  if (!hasBothKinds.hasDanger) {
    out.push({
      id: `srv-dz-${site.toLowerCase()}`,
      site,
      kind: 'danger',
      label: `[${site}] ${side === 'attack' ? 'จุดศัตรูดัก/ซ้อน' : 'จุดโถม/เช็กเร็ว'}`,
      detail: `ระวังการปะทะหน้า ${chokePt.key} ห้ามโผล่ตัวเปล่า`,
      x: chokePt.x,
      y: chokePt.y,
      radius: 7.8,
    });
  }
  if (!hasBothKinds.hasTarget) {
    out.push({
      id: `srv-tz-${site.toLowerCase()}`,
      site,
      kind: 'target',
      label: `[${site}] ${side === 'attack' ? 'ช่องเจาะ/เปิดมุม' : 'มุมตั้งรับ Crossfire'}`,
      detail:
        side === 'attack'
          ? `จุดเข้าทำและคุมพื้นที่ ${sitePt.key}`
          : `ยืนซ้อนช่วยกันใน ${sitePt.key} ไม่ให้โดนตัดเดี่ยว`,
      x: sitePt.x,
      y: sitePt.y,
      radius: 8.2,
    });
  }
  return out;
}

function ensureAllSitesCoveredServer(
  zones: NormalizedMapZone[],
  sites: string[],
  side: 'attack' | 'defense',
  callouts: CoachCalloutInput[]
): NormalizedMapZone[] {
  const requiredBuckets = sites.includes('TDM') ? ['LEFT', 'MID', 'RIGHT'] : sites;
  const result = [...zones];

  for (const bucket of requiredBuckets) {
    const existing = result.filter((z) => z.site === bucket);
    const hasDanger = existing.some((z) => z.kind === 'danger');
    const hasTarget = existing.some((z) => z.kind === 'target');
    if (!hasDanger || !hasTarget) {
      const additions = buildFallbackZonesForSite(bucket, side, callouts, {
        hasDanger,
        hasTarget,
      });
      result.push(...additions);
    }
  }

  return resolveZoneCollisions(result);
}

async function callGeminiWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0],
  maxAttempts = 3
) {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      lastErr = err;
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 0;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        status === 503 ||
        status === 502 ||
        status === 500 ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('high demand');

      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastErr;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/live-coach', async (req, res) => {
    try {
      const body = (req.body ?? {}) as LiveCoachRequestBody;
      const mapName = typeof body.mapName === 'string' ? body.mapName.trim() : '';
      const side = body.side === 'defense' ? 'defense' : 'attack';
      const economy = typeof body.economy === 'string' ? body.economy.trim() : 'full';
      const momentum: MatchMomentum =
        body.momentum === 'leading' || body.momentum === 'trailing' ? body.momentum : 'tied';
      const situation = typeof body.situation === 'string' ? body.situation.trim() : '';
      const tags = Array.isArray(body.tags)
        ? body.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 12)
        : [];

      if (!mapName) {
        return res.status(400).json({ error: 'กรุณาระบุชื่อแผนที่' });
      }
      if (!situation && tags.length === 0) {
        return res.status(400).json({ error: 'กรุณาพิมพ์สถานการณ์หรือเลือก Tag พฤติกรรมศัตรูอย่างน้อย 1 ข้อ' });
      }

      const ourTeam = Array.isArray(body.ourTeam) ? body.ourTeam.slice(0, 5) : [];
      const enemyTeam = Array.isArray(body.enemyTeam) ? body.enemyTeam.slice(0, 5) : [];
      const callouts = Array.isArray(body.callouts) ? body.callouts.slice(0, 32) : [];
      const sites = Array.isArray(body.sites) && body.sites.length > 0 ? body.sites : ['A', 'B'];
      const isTdm = sites.includes('TDM');

      const ai = getAiClient();

      const teamLine =
        ourTeam.length > 0
          ? ourTeam
              .map(
                (a) =>
                  `${a.slot}:${a.name}(${a.role})${
                    a.abilities?.length ? `[${a.abilities.slice(0, 2).join(',')}]` : ''
                  }`
              )
              .join('|')
          : '1:Entry|2:Initiator|3:Controller|4:Sentinel|5:Flex';

      const enemyLine =
        enemyTeam.length > 0 ? enemyTeam.map((e) => e.name).join(',') : '';

      const calloutLine =
        callouts.length > 0
          ? callouts.map((c) => `${c.key}[${c.group}]@${Math.round(c.x)},${Math.round(c.y)}`).join(';')
          : 'Atk@50,88;Mid@50,50;Def@50,12';

      const requiredCoverageRule = isTdm
        ? 'TDM map: MUST return Danger+Target zones covering ALL 3 lanes: LEFT, MID, RIGHT (6 zones total).'
        : `Standard map with sites [${sites.join(', ')}]: MUST return at least 1 danger (red) AND 1 target (green) zone for EVERY SINGLE SITE (${sites.join(', ')}) simultaneously (${sites.length * 2} zones). Never omit any site (include both A and B, and C if ${sites.includes('C')}).`;

      const momentumHint =
        momentum === 'trailing'
          ? 'trailing (โดนนำ -> โทนดุดัน กล้าชิงพื้นที่และเทรดเร็ว)'
          : momentum === 'leading'
          ? 'leading (กำลังนำ -> โทนรัดกุม คุมเกมนิ่ง Anti-Throw)'
          : 'tied (แต้มสูสี -> โทนเล่นเป็นคู่ ชัวร์และแลกเทรด)';

      const prompt = [
        `Map: ${mapName} | Sites: ${sites.join('/')} | Side: ${side} | Economy: ${economy} | Momentum: ${momentumHint}`,
        `OurTeam: ${teamLine}`,
        enemyLine ? `EnemyTeam: ${enemyLine}` : '',
        `MapCallouts(0-100 coords): ${calloutLine}`,
        `EnemyBehaviorAndIssue: ${[...tags, situation].filter(Boolean).join(' / ')}`,
        `MandatoryMapZoneRule: ${requiredCoverageRule}`,
        `SpacingRule: Keep every zone (x,y) separated by >= 18 units so labels never overlap. Prefix each label with [A], [B], [C], or [ซ้าย]/[กลาง]/[ขวา] and keep label <= 20 Thai/Eng chars.`,
      ]
        .filter(Boolean)
        .join('\n');

      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error('REQUEST_TIMEOUT'));
        }, 60_000);
      });

      const response = await Promise.race([
        callGeminiWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a VCT Valorant IGL & Quick Counter-Strat Coach. Output strict compact JSON in Thai readable in 5 seconds. Always populate zones covering ALL sites on the map simultaneously (every site in Sites must have both danger and target zones with separated x,y coordinates).',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                strategyName: {
                  type: Type.STRING,
                  description: 'ชื่อแผนแก้เกมสั้นๆ 3-6 คำ',
                },
                enemyHabit: {
                  type: Type.STRING,
                  description: 'จุดอ่อน/นิสัยศัตรู 1-2 ประโยคสั้นๆ อ่านจบใน 2 วิ',
                },
                keyAdjustment: {
                  type: Type.STRING,
                  description: 'สิ่งที่ทีมเราต้องปรับเปลี่ยนในรอบนี้ให้เข้ากับสถานะเงินและโมเมนตัม 1-2 ประโยค',
                },
                winCondition: {
                  type: Type.STRING,
                  description: 'เงื่อนไขชนะรอบนี้แบบชัดเจน 1-2 ประโยคสั้นๆ',
                },
                iglVoiceCallout: {
                  type: Type.STRING,
                  description: 'สคริปต์ภาษาพูดสำหรับ IGL อ่านออกไมค์สั่งเพื่อนช่วง Buy Phase 1-2 ประโยคตามโทนโมเมนตัม',
                },
                zones: {
                  type: Type.ARRAY,
                  description:
                    'โซนอันตราย (danger สีแดง) และช่องโหว่/เป้าหมาย (target สีเขียว) ต้องครอบคลุมครบทุก Site ของแผนที่พร้อมกัน (ทุกไซท์ต้องมีอย่างน้อย 1 danger และ 1 target) พิกัดห่างกัน >= 18 หน่วย',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      site: {
                        type: Type.STRING,
                        description: 'ชื่อไซท์ของโซนนี้ เช่น A, B, C หรือ LEFT, MID, RIGHT สำหรับ TDM',
                      },
                      kind: {
                        type: Type.STRING,
                        description: 'danger | target',
                      },
                      label: {
                        type: Type.STRING,
                        description: 'ป้ายสั้นไม่เกิน 20 ตัวอักษร ขึ้นต้นด้วย [A], [B], [C] เช่น [A] ดันสวนเร็ว หรือ [B] เจาะไซท์โล่ง',
                      },
                      detail: {
                        type: Type.STRING,
                        description: 'คำอธิบาย 1 บรรทัดว่าควรระวังหรือเข้าทำอย่างไรในจุดนั้น',
                      },
                      x: { type: Type.NUMBER, description: 'พิกัด X บนแผนที่ (9-91)' },
                      y: { type: Type.NUMBER, description: 'พิกัด Y บนแผนที่ (9-91)' },
                      radius: { type: Type.NUMBER, description: 'รัศมีวงกลม (6.5-9.5)' },
                    },
                    required: ['site', 'kind', 'label', 'detail', 'x', 'y', 'radius'],
                  },
                },
              },
              required: [
                'strategyName',
                'enemyHabit',
                'keyAdjustment',
                'winCondition',
                'iglVoiceCallout',
                'zones',
              ],
            },
          },
        }),
        timeoutPromise,
      ]).finally(() => {
        if (timeoutId !== undefined) clearTimeout(timeoutId);
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'AI ไม่ได้ส่งคำตอบกลับมา กรุณาลองใหม่อีกครั้ง' });
      }

      const parsed = JSON.parse(rawText) as RawQuickCoachResponse;

      const rawZones = (Array.isArray(parsed.zones) ? parsed.zones : []).slice(0, 8);
      const normalizedZones: NormalizedMapZone[] = rawZones.map((z, idx) => {
        const kind = z.kind === 'target' ? 'target' : 'danger';
        const rawLabel =
          typeof z.label === 'string' && z.label.trim()
            ? z.label.trim().slice(0, 28)
            : kind === 'danger'
            ? 'จุดอันตราย'
            : 'ช่องโหว่เป้าหมาย';
        const site = normalizeSiteTag(z.site, rawLabel, sites);
        return {
          id: `${kind === 'danger' ? 'dz' : 'tz'}-ai-${idx + 1}`,
          site,
          kind,
          label: rawLabel.startsWith('[') ? rawLabel : `[${site}] ${rawLabel}`,
          detail:
            typeof z.detail === 'string' && z.detail.trim()
              ? z.detail.trim()
              : rawLabel,
          x: clampCoord(z.x, 50),
          y: clampCoord(z.y, 50),
          radius: clampRadius(z.radius, 7.8),
        };
      });

      const completeZones = ensureAllSitesCoveredServer(normalizedZones, sites, side, callouts);

      return res.json({
        strategyName:
          typeof parsed.strategyName === 'string' && parsed.strategyName.trim()
            ? parsed.strategyName.trim()
            : `แผนแก้เกมด่วน (${mapName})`,
        momentum,
        enemyHabit:
          typeof parsed.enemyHabit === 'string' && parsed.enemyHabit.trim()
            ? parsed.enemyHabit.trim()
            : 'ศัตรูเล่นรูปแบบเดิมซ้ำและมักเปิดพื้นที่จุดปะทะหลัก',
        keyAdjustment:
          typeof parsed.keyAdjustment === 'string' && parsed.keyAdjustment.trim()
            ? parsed.keyAdjustment.trim()
            : 'ปรับจังหวะเปิดสกิลประสานคู่และคุมทางเชื่อมก่อนเข้าทำ',
        winCondition:
          typeof parsed.winCondition === 'string' && parsed.winCondition.trim()
            ? parsed.winCondition.trim()
            : 'เก็บคิลเปิดให้ได้ก่อนหรือเจาะไซท์ที่ศัตรูเฝ้าบางแล้วคุม Post-Plant',
        iglVoiceCallout:
          typeof parsed.iglVoiceCallout === 'string' && parsed.iglVoiceCallout.trim()
            ? parsed.iglVoiceCallout.trim()
            : 'ทุกคนคุมจังหวะเป็นคู่ เล่นชัวร์ตามแผนแล้วปิดรอบด้วยกัน!',
        zones: completeZones,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;

      if (message === 'MISSING_API_KEY') {
        return res.status(503).json({
          error:
            'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ — กรุณาเพิ่มคีย์ใน Settings > Secrets',
        });
      }
      if (
        status === 403 ||
        message.includes('API_KEY_INVALID') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('API key not valid')
      ) {
        return res.status(403).json({
          error:
            'GEMINI_API_KEY ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน — กรุณาตรวจสอบใน Settings > Secrets',
          detail: message,
        });
      }
      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'โควตาการใช้งาน Gemini API เต็มชั่วคราว กรุณารอสักครู่แล้วลองใหม่',
          detail: message,
        });
      }
      if (status === 404 || message.includes('NOT_FOUND')) {
        return res.status(404).json({
          error: 'ไม่พบโมเดล AI ที่ระบุบน Gemini API',
          detail: message,
        });
      }
      if (message === 'REQUEST_TIMEOUT') {
        return res.status(504).json({
          error: 'หมดเวลาการเชื่อมต่อ Gemini API (เกิน 60 วินาที) — กรุณากดขอคำสั่งใหม่อีกครั้ง',
        });
      }
      if (status === 503 || message.includes('UNAVAILABLE') || message.includes('high demand')) {
        return res.status(503).json({
          error: 'เซิร์ฟเวอร์ Gemini AI มีผู้ใช้งานหนาแน่นชั่วคราว กรุณากดส่งอีกครั้งในอีกสักครู่',
          detail: message,
        });
      }
      console.error('[/api/live-coach] error:', err);
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: `เชื่อมต่อ AI Coach ไม่สำเร็จ (${status}): ${message}`,
      });
    }
  });

  app.post('/api/sens-analysis', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        prompt?: string;
      };
      const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt) {
        return res.status(400).json({ error: 'Missing prompt' });
      }

      const ai = getAiClient();
      const response = await callGeminiWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Empty AI response' });
      }
      return res.json({ rawText });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      if (message === 'MISSING_API_KEY') {
        return res.status(503).json({ error: 'GEMINI_API_KEY is not configured' });
      }
      console.error('[/api/sens-analysis] error:', err);
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  app.post('/api/visual-analysis', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        prompt?: string;
      };
      const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt) {
        return res.status(400).json({ error: 'Missing prompt' });
      }

      const ai = getAiClient();
      const response = await callGeminiWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a Valorant Pro Visual Ergonomics & Aim Coach. Analyze the user reaction time (ms), accuracy (%), bright vs dark map performance, and crosshair time-to-target/miss-rate across all tested Valorant colors. Recommend the single best non-clashing Enemy Highlight + Crosshair pair in concise natural Thai.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bestSetupHeadline: {
                type: Type.STRING,
                description:
                  'ประโยคสรุปแนะนำ Best Setup ภาษาไทย เช่น "แนะนำให้ใช้ Enemy Highlight: ... คู่กับ Crosshair: ... เพราะ..." พร้อมตัวเลข ms จริงจากสถิติ',
              },
              recommendedEnemyColorId: {
                type: Type.STRING,
                description: 'One of: red, purple, yellow-p, yellow-d',
              },
              recommendedCrosshairColorId: {
                type: Type.STRING,
                description: 'One of: white, green, yellowgreen, cyan, pink, red, yellow',
              },
              eyeProfileSummary: {
                type: Type.STRING,
                description: 'สรุปจุดเด่นการตอบสนองของสายตาบนแมพสว่าง vs แมพมืด (2-3 ประโยคภาษาไทย)',
              },
              camouflageWarning: {
                type: Type.STRING,
                description: 'ข้อควรระวังเรื่องสีที่กลืนกับฉากหรือทำให้ตอบสนองช้า (1-2 ประโยคภาษาไทย)',
              },
              inGameTips: {
                type: Type.ARRAY,
                description: 'คำแนะนำตั้งค่าในเกม Valorant 3 ข้อสั้นๆ',
                items: { type: Type.STRING },
              },
            },
            required: [
              'bestSetupHeadline',
              'recommendedEnemyColorId',
              'recommendedCrosshairColorId',
              'eyeProfileSummary',
              'camouflageWarning',
              'inGameTips',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Empty AI response' });
      }
      return res.json({ rawText });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      if (message === 'MISSING_API_KEY') {
        return res.status(503).json({ error: 'GEMINI_API_KEY is not configured' });
      }
      console.error('[/api/visual-analysis] error:', err);
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        return next();
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        return next();
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TACTIX server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
