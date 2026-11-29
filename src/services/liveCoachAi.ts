import { Side } from '../types/tactix';

export type MatchMomentum = 'leading' | 'tied' | 'trailing';

export type MidRoundPivotId =
  | 'entry_down'
  | 'utility_stall'
  | 'heavy_stack'
  | 'flank_alert';

export interface CoachTeamAgentInput {
  slot: number;
  id: string;
  name: string;
  role: string;
  abilities?: string[];
}

export interface CoachEnemyAgentInput {
  name: string;
  role: string;
}

export interface CoachCalloutInput {
  key: string;
  group: string;
  x: number;
  y: number;
}

export interface LiveCoachRequest {
  mapName: string;
  sites: string[];
  side: Side;
  economy: string;
  momentum: MatchMomentum;
  ourTeam: CoachTeamAgentInput[];
  enemyTeam: CoachEnemyAgentInput[];
  callouts: CoachCalloutInput[];
  situation: string;
  tags: string[];
}

export interface MapZoneMarker {
  id: string;
  site: string;
  kind: 'danger' | 'target';
  label: string;
  detail: string;
  x: number;
  y: number;
  radius: number;
}

export interface MidRoundPivotAction {
  id: MidRoundPivotId;
  label: string;
  command: string;
}

export interface QuickCounterStratResponse {
  strategyName: string;
  momentum: MatchMomentum;
  enemyHabit: string;
  keyAdjustment: string;
  winCondition: string;
  iglVoiceCallout: string;
  zones: MapZoneMarker[];
  pivots: MidRoundPivotAction[];
}

export interface MapProBlueprint {
  keyChokes: string[];
  smokeSpotsA: string[];
  smokeSpotsB: string[];
  opAngles: string[];
  splitA: string;
  splitB: string;
  retakePlan: string;
  postPlantSpot: string;
  flankWatch: string;
}

export const MOMENTUM_META: Record<
  MatchMomentum,
  {
    id: MatchMomentum;
    label: string;
    toneLabel: string;
    description: string;
    colorClass: string;
    activeBgClass: string;
  }
> = {
  leading: {
    id: 'leading',
    label: 'กำลังนำ',
    toneLabel: 'โทน: คุมเกมนิ่ง · Anti-Throw',
    description: 'เน้นรัดกุม ไม่แจกคิลฟรี กดดันทางที่ศัตรูพลาดซ้ำ',
    colorClass: 'text-[#34D399]',
    activeBgClass: 'border-[#34D399] bg-[#34D399]/18 text-[#ECFDF5]',
  },
  tied: {
    id: 'tied',
    label: 'แต้มสูสี',
    toneLabel: 'โทน: ชัวร์เป็นคู่ · High-Value Trade',
    description: 'เน้นสกิลประสานจังหวะ เทรดคิลเป็นคู่ ชิงความได้เปรียบก่อน',
    colorClass: 'text-[#22D3EE]',
    activeBgClass: 'border-[#22D3EE] bg-[#22D3EE]/18 text-[#ECFEFF]',
  },
  trailing: {
    id: 'trailing',
    label: 'โดนนำ',
    toneLabel: 'โทน: ดุดัน · พลิกโมเมนตัม',
    description: 'กล้าชิงพื้นที่ต้นรอบ บีบไฟต์เร็ว ตัดความมั่นใจอีกฝั่ง',
    colorClass: 'text-[#FF4655]',
    activeBgClass: 'border-[#FF4655] bg-[#FF4655]/20 text-[#FFF1F2]',
  },
};

export const VCT_MAP_BLUEPRINTS: Record<string, MapProBlueprint> = {
  ascent: {
    keyChokes: ['Mid Market', 'A Main', 'B Main', 'Tiles', 'Catwalk'],
    smokeSpotsA: ['A Heaven และ A Tree', 'A Hell และ Heaven'],
    smokeSpotsB: ['B Market และ CT Spawn', 'B Stairs และ Market'],
    opAngles: ['Mid Catwalk', 'A Heaven', 'B Main Long'],
    splitA: 'ยึด Mid Market + Catwalk บีบเข้า A Tree พร้อมทีมจาก A Main',
    splitB: 'คุม Mid Market แล้วยิงทะลุ B Market ประกบตัวเฝ้า B Site',
    retakePlan: 'เข้าพร้อมกันทาง A Heaven + A Tree (หรือ B Market + CT) พร้อม Flash',
    postPlantSpot: 'ปักเปิดมุมให้คุมได้จาก A Main หรือ B Main (Default Open Plant)',
    flankWatch: 'วางกับดักคุม Tiles / A Lobby และ B Lobby กันตัวอ้อมหลัง',
  },
  haven: {
    keyChokes: ['Garage', 'Mid Window', 'A Long', 'C Long', 'A Short'],
    smokeSpotsA: ['A Heaven และ CT', 'A Hell และ Heaven'],
    smokeSpotsB: ['C Garage และ CT', 'C Platform และ CT'],
    opAngles: ['C Long', 'A Long', 'Mid Window'],
    splitA: 'คุม A Short และ A Long ปาควันเข้าพร้อมกัน 2 ทิศทาง',
    splitB: 'เจาะ Garage บีบเข้า C Site พร้อมทีมหลักที่ดันมาจาก C Long',
    retakePlan: 'ตีโอบพร้อมกันจาก CT Spawn และ Garage/Short ห้ามทยอยเดินเข้า',
    postPlantSpot: 'ปักเปิดมุมให้ยิงคุมได้จาก C Long หรือ A Long',
    flankWatch: 'วางกับดักคุม Mid Courtyard กันตัวลอบอ้อมหลัง',
  },
  bind: {
    keyChokes: ['A Short', 'B Hookah', 'A Showers', 'B Long', 'U-Hall'],
    smokeSpotsA: ['A Heaven และ U-Hall', 'A Triple Box และ Heaven'],
    smokeSpotsB: ['B Elbow และ CT', 'B Hookah และ Elbow'],
    opAngles: ['B Long', 'A Showers', 'A Heaven'],
    splitA: 'ยึด A Showers + A Short ปิด Heaven แล้วเคลียร์ U-Hall ก่อนปัก',
    splitB: 'คุม B Long คู่กับ B Hookah โดดลงไซท์พร้อมกัน 2 ระดับ',
    retakePlan: 'ปาควันปิดทางเชื่อมแล้วเข้าพร้อมกันจาก CT และ Heaven/Elbow',
    postPlantSpot: 'ปักชิดขอบให้ตัวใน Showers หรือ B Long ยิงคุมจากระยะไกล',
    flankWatch: 'ฟังเสียงวาร์ป Teleporter และวางกับดักคุม A Cave / B Fountain',
  },
  split: {
    keyChokes: ['Mid Mail', 'B Heaven', 'A Ramps', 'Sewers', 'Vents'],
    smokeSpotsA: ['A Heaven และ Screens', 'A Ramps และ Heaven'],
    smokeSpotsB: ['B Heaven และ CT', 'B Alley และ Heaven'],
    opAngles: ['Mid Mail', 'A Ramps', 'B Main'],
    splitA: 'คุม Mid Mail ดันขึ้น Vents ออกไปประกบ A Heaven พร้อมทีม A Main',
    splitB: 'ยึด Mid Mail แล้วยิงทะลุเข้า B Heaven บีบตัวเฝ้าไซท์จากด้านบน',
    retakePlan: 'ยึดพื้นที่ Heaven คืนก่อนแล้วค่อยลงเคลียร์มุมล่างพร้อมกัน',
    postPlantSpot: 'ปักจุดเปิดที่คนบน Heaven หรือ Main ยิงช่วยได้',
    flankWatch: 'วางกับดักคุม Sewers และ A Lobby กันตัวลอบตุ๋ย',
  },
  lotus: {
    keyChokes: ['A Rubble', 'B Pillars', 'C Mound', 'A Tree', 'A Link'],
    smokeSpotsA: ['A Heaven และ A Stairs', 'A Drop และ Heaven'],
    smokeSpotsB: ['C Waterfall และ CT', 'C Hall และ Waterfall'],
    opAngles: ['C Mound', 'A Rubble', 'B Main'],
    splitA: 'เปิดประตูหมุน A Link บีบเข้า B Site หรือย้อนเข้า A Tree พร้อมกัน',
    splitB: 'คุม B Pillars แล้วยิงทะลุ C Link ประกบตัวเฝ้า C Site',
    retakePlan: 'กดเปิดประตูหมุนสร้างเสียงหลอก แล้วบุกเข้าพร้อมกัน 2 ทิศทาง',
    postPlantSpot: 'ปักเปิดมุมให้ยืนคุมจาก C Mound หรือ A Rubble ได้ชัดเจน',
    flankWatch: 'วางกับดักคุม A Root และ C Lobby ดักตัวหมุนอ้อมหลัง',
  },
  sunset: {
    keyChokes: ['Mid Tiles', 'A Elbow', 'B Market', 'B Main', 'Mid Courtyard'],
    smokeSpotsA: ['A Alley และ A Link', 'A Elbow และ Alley'],
    smokeSpotsB: ['B Market และ CT', 'B Boba และ Market'],
    opAngles: ['Mid Tiles', 'B Main Long', 'A Main'],
    splitA: 'คุม Mid Tiles ดันเข้า A Link ตัดหลังตัวเฝ้า A พร้อมทีมจาก A Elbow',
    splitB: 'ยึด Mid Tiles แล้วยิงเข้า B Market ปิดล้อม B Site จาก 2 ทาง',
    retakePlan: 'ยึด B Market หรือ A Link คืนก่อน เพื่อสร้างมุมยิง Crossfire',
    postPlantSpot: 'ปักเปิดมุมให้ยิงคุมได้จาก B Main หรือ A Elbow',
    flankWatch: 'วางกับดักคุม Mid Bottom และฝั่งตรงข้ามกันตัวอ้อมหลัง',
  },
  icebox: {
    keyChokes: ['Mid Boiler', 'A Belt', 'B Green', 'Kitchen', 'Tube'],
    smokeSpotsA: ['A Screens และ Rafters', 'A Maze และ Screens'],
    smokeSpotsB: ['B Orange และ Snowman', 'B Hall และ Orange'],
    opAngles: ['Mid Boiler', 'B Green Long', 'A Pipes'],
    splitA: 'ดันผ่าน Tube ขึ้นตัดตัวบน Rafters พร้อมทีมหลักที่บุก A Belt',
    splitB: 'ดันผ่าน Kitchen ขึ้นประกบ B Orange ตัดตัวซ้อนหลังไซท์',
    retakePlan: 'ปาควันบัง Spike แล้วยิงสกิลไล่ตัวแคมป์บน Rafters/Yellow',
    postPlantSpot: 'ปักจุดเปิดให้คนใน Belt หรือ Green ยิงคุมได้ทันที',
    flankWatch: 'วางกับดักคุม Mid Blue และ Kitchen กันตัวลอบตุ๋ย',
  },
  breeze: {
    keyChokes: ['Mid Doors', 'A Cave', 'B Elbow', 'Mid Nest', 'Mid Cannon'],
    smokeSpotsA: ['A Stairs และ Bridge', 'A Back Site และ Stairs'],
    smokeSpotsB: ['B Wall และ CT', 'B Tunnel และ Wall'],
    opAngles: ['Mid Nest', 'A Cave Long', 'B Main'],
    splitA: 'ยึด Mid Doors ดันขึ้น Bridge ตัดมุมสูงพร้อมทีมที่เข้า A Cave',
    splitB: 'คุม Mid Doors แล้วยิงเข้า B Tunnel ประกบตัวเฝ้า B Site',
    retakePlan: 'ปาควันตัดเส้นเล็งไกลก่อนวิ่งเข้าประชิดจุดวาง Spike พร้อม Flash',
    postPlantSpot: 'ปักเปิดมุมให้ยิงคุมระยะไกลได้จาก A Cave หรือ B Main',
    flankWatch: 'วางกับดักคุม Mid Cannon และ A Lobby กันตัวอ้อมหลัง',
  },
  fracture: {
    keyChokes: ['A Dish', 'B Arcade', 'A Main', 'B Main', 'A Rope'],
    smokeSpotsA: ['A Rope และ CT', 'A Drop และ Rope'],
    smokeSpotsB: ['B Canteen และ Generator', 'B Tower และ Canteen'],
    opAngles: ['B Main', 'A Hall', 'B Arcade'],
    splitA: 'แบ่งทีม A Main + A Dish ปาควันพุ่งเข้าพร้อมกัน 2 ทิศทาง',
    splitB: 'แบ่งทีมเข้าพร้อมกันทาง B Main และ B Arcade บีบมุมยิงในไซท์',
    retakePlan: 'รวมกลุ่มบุกทลายจากฝั่ง Spawn เพื่อบีบพื้นที่พร้อมกัน',
    postPlantSpot: 'ปักจุดเปิดที่ทั้งฝั่ง Main และฝั่ง Dish/Arcade ยิงช่วยกันได้',
    flankWatch: 'เช็กเสียงฝีเท้าใต้สะพาน (Underpass) ตลอดเวลา',
  },
  pearl: {
    keyChokes: ['Mid Plaza', 'A Art', 'B Ramp', 'Mid Connector', 'A Link'],
    smokeSpotsA: ['A Secret และ Dugout', 'A Flowers และ Secret'],
    smokeSpotsB: ['B Hall และ Tower', 'B Link และ Tower'],
    opAngles: ['B Ramp Long', 'Mid Plaza', 'A Main'],
    splitA: 'ยึด Mid Art บีบเข้า A Link ตัดหลังตัวเฝ้า A พร้อมทีม A Main',
    splitB: 'คุม Mid Plaza แล้วยิงเข้า B Link ประกบตัวเฝ้า B พร้อมทีม B Ramp',
    retakePlan: 'ปาควันปิด B Long แล้วรวมพลเข้าพร้อมกันทาง B Tower และ CT',
    postPlantSpot: 'ปักเปิดมุมให้คนใน B Ramp หรือ A Main ยิงคุมระยะปลอดภัย',
    flankWatch: 'วางกับดักคุม Mid Shops และทางเชื่อมฝั่งตรงข้าม',
  },
  abyss: {
    keyChokes: ['Mid Catwalk', 'A Bridge', 'B Danger', 'Mid Library', 'A Security'],
    smokeSpotsA: ['A Heaven และ Tower', 'A Back Site และ Heaven'],
    smokeSpotsB: ['B Nest และ CT', 'B Danger และ Nest'],
    opAngles: ['B Main Long', 'Mid Catwalk', 'A Bridge'],
    splitA: 'คุม Mid Library บีบเข้า A Security พร้อมทีมหลักที่เข้าทาง A Main',
    splitB: 'ยึด Mid Catwalk แล้วยิงเข้า B Link ประกบตัวเฝ้า B พร้อมกัน',
    retakePlan: 'ใช้สกิลไล่มุมริมเหวและปาควันบังจุดกู้ก่อนพุ่งเข้าพร้อมกัน',
    postPlantSpot: 'ปักชิดขอบปลอดภัยให้คนใน B Main หรือ A Main ยิงคุมได้',
    flankWatch: 'วางกับดักคุม Mid Bottom ระวังตัวกระโดดข้ามช่องเสี่ยง',
  },
};

type TacticalIntent =
  | 'enemy_push'
  | 'enemy_stack'
  | 'enemy_retake'
  | 'anti_op'
  | 'anti_flank'
  | 'break_traps'
  | 'anti_rush'
  | 'anti_fake'
  | 'mid_control'
  | 'eco_stack'
  | 'man_down'
  | 'fast_exec';

function analyzeTacticalIntent(
  tags: string[],
  situation: string,
  economy: string,
  isAttack: boolean
): TacticalIntent {
  const q = `${tags.join(' ')} ${situation}`.toLowerCase();
  const ecoLow = economy.toLowerCase().includes('eco') || economy.toLowerCase().includes('pistol');

  if (q.includes('ดันสวน') || q.includes('ดันหน้า') || q.includes('aggro')) return 'enemy_push';
  if (q.includes('ซ้อนไซท์') || q.includes('stack') || q.includes('รุม')) return 'enemy_stack';
  if (q.includes('รีเทค') || q.includes('retake') || q.includes('กู้')) return 'enemy_retake';
  if (q.includes('op') || q.includes('สไน') || q.includes('operator')) return 'anti_op';
  if (q.includes('ตุ๋ย') || q.includes('หลัง') || q.includes('flank')) return 'anti_flank';
  if (q.includes('กับดัก') || q.includes('cypher') || q.includes('kj')) return 'break_traps';
  if (q.includes('โถม') || q.includes('5 คน') || q.includes('บุกเร็ว') || q.includes('rush')) return 'anti_rush';
  if (q.includes('fake') || q.includes('หลอก')) return 'anti_fake';
  if (q.includes('mid') || q.includes('กลาง')) return 'mid_control';
  if (q.includes('4v5') || q.includes('เสียคน') || q.includes('น้อยกว่า')) return 'man_down';
  if (ecoLow || q.includes('eco') || q.includes('force')) return 'eco_stack';

  return isAttack ? 'fast_exec' : 'anti_rush';
}

function clampCoord(n: number, min = 10, max = 90): number {
  return Number(Math.min(max, Math.max(min, n)).toFixed(1));
}

function pickCalloutCoord(
  callouts: CoachCalloutInput[],
  regexList: RegExp[],
  fallback: { key: string; x: number; y: number }
): { key: string; x: number; y: number } {
  for (const rx of regexList) {
    const found = callouts.find((c) => rx.test(c.key) || rx.test(c.group));
    if (found) {
      return {
        key: found.key,
        x: clampCoord(found.x),
        y: clampCoord(found.y),
      };
    }
  }
  return fallback;
}

interface SiteAnchorBundle {
  site: string;
  sitePt: { key: string; x: number; y: number };
  chokePt: { key: string; x: number; y: number };
  linkPt: { key: string; x: number; y: number };
}

function resolveSiteAnchor(
  site: string,
  callouts: CoachCalloutInput[]
): SiteAnchorBundle {
  const sUpper = site.toUpperCase();
  const groupCallouts = callouts.filter(
    (c) => c.group.toUpperCase() === sUpper || new RegExp(`^${sUpper}\\b`, 'i').test(c.key)
  );
  const searchPool = groupCallouts.length > 0 ? groupCallouts : callouts;

  const defaultSite =
    sUpper === 'A'
      ? { key: 'A Site', x: 22, y: 34 }
      : sUpper === 'C'
      ? { key: 'C Site', x: 80, y: 34 }
      : { key: 'B Site', x: 76, y: 34 };
  const defaultChoke =
    sUpper === 'A'
      ? { key: 'A Main', x: 21, y: 58 }
      : sUpper === 'C'
      ? { key: 'C Main', x: 80, y: 60 }
      : { key: 'B Main', x: 78, y: 58 };
  const defaultLink =
    sUpper === 'A'
      ? { key: 'A Link', x: 35, y: 36 }
      : sUpper === 'C'
      ? { key: 'C Link', x: 66, y: 40 }
      : { key: 'B Link', x: 64, y: 38 };

  const sitePt = pickCalloutCoord(
    searchPool,
    [new RegExp(`^${sUpper}\\s+Site$`, 'i'), /Site/i],
    defaultSite
  );

  const chokePt = pickCalloutCoord(
    searchPool,
    [
      /(Main|Long|Bath|Cave|Ramps|Rubble|Belt|Mound|Shop|Pillars|Green|Garage|Hookah|Elbow)/i,
      /(Lobby|Hall|Root|Bend|Ramp)/i,
    ],
    defaultChoke
  );

  const nonSitePool = searchPool.filter((c) => c.key !== sitePt.key && c.key !== chokePt.key);
  const linkPt = pickCalloutCoord(
    nonSitePool.length > 0 ? nonSitePool : searchPool,
    [
      /(Link|Short|Tree|Heaven|Tower|Market|Window|Screens|Drop|Rafters|Security|Waterfall|Tunnel|Kitchen|Nest|Canteen|Rope|Catwalk|Alley|Upper)/i,
      /(Side|Back|Secret|Boba|Door)/i,
    ],
    defaultLink
  );

  return { site: sUpper, sitePt, chokePt, linkPt };
}

function resolveTdmLanes(callouts: CoachCalloutInput[]) {
  const leftPt = pickCalloutCoord(callouts, [/left/i], { key: 'Left Lane', x: 22, y: 50 });
  const midPt = pickCalloutCoord(callouts, [/mid/i], { key: 'Mid Arena', x: 50, y: 50 });
  const rightPt = pickCalloutCoord(callouts, [/right/i], { key: 'Right Lane', x: 78, y: 50 });
  return [
    { lane: 'LEFT', labelPrefix: '[ซ้าย]', pt: leftPt },
    { lane: 'MID', labelPrefix: '[กลาง]', pt: midPt },
    { lane: 'RIGHT', labelPrefix: '[ขวา]', pt: rightPt },
  ];
}

function resolveZoneCollisions(zones: MapZoneMarker[]): MapZoneMarker[] {
  const adjusted = zones.map((z) => ({ ...z }));
  const minDist = 18.5;

  for (let pass = 0; pass < 7; pass += 1) {
    for (let i = 0; i < adjusted.length; i += 1) {
      for (let j = i + 1; j < adjusted.length; j += 1) {
        const a = adjusted[i];
        const b = adjusted[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist) {
          const overlap = (minDist - dist) / 2 + 0.9;
          const angle = dist > 0.25 ? Math.atan2(dy, dx) : ((i + j) % 4) * (Math.PI / 2) + 0.45;
          const pushX = Math.cos(angle) * overlap;
          const pushY = Math.sin(angle) * overlap;
          a.x = clampCoord(a.x - pushX, 9, 91);
          a.y = clampCoord(a.y - pushY, 9, 91);
          b.x = clampCoord(b.x + pushX, 9, 91);
          b.y = clampCoord(b.y + pushY, 9, 91);
        }
      }
    }
  }

  return adjusted;
}

function detectFocusSite(situation: string, sites: string[]): string {
  const cleanSites = sites.filter((s) => s !== 'TDM');
  if (cleanSites.length === 0) return 'A';
  for (const s of cleanSites) {
    const rx = new RegExp(`(^|\\s)${s}(\\s|$|ไซท์|site|main|long|link)`, 'i');
    if (rx.test(situation)) return s.toUpperCase();
  }
  return cleanSites[0].toUpperCase();
}

export function buildMidRoundPivots({
  side,
  momentum,
  targetSite,
  altSite,
  midSpot,
}: {
  side: Side;
  momentum: MatchMomentum;
  targetSite: string;
  altSite: string;
  midSpot: string;
}): MidRoundPivotAction[] {
  const aggressive = momentum === 'trailing';
  if (side === 'attack') {
    return [
      {
        id: 'entry_down',
        label: 'ตัวเปิดตายก่อน',
        command: aggressive
          ? `อย่าหยุด! ให้คนที่ 2 ปา Flash สวนเทรดคิลทันที แล้วเร่งเข้า ${altSite} แทนก่อนศัตรูหมุนทัน`
          : `หยุดเร่งเข้า ${targetSite} ทันที — ถอยรวม 4 คนที่ ${midSpot} ดึงเวลา 10 วิแล้วสลับเจาะ ${altSite}`,
      },
      {
        id: 'utility_stall',
        label: 'โดนสกิลถ่วงเวลา',
        command: `ห้ามยืนรอหน้าประตู! ทิ้ง 1 คนคุมเสียง ${targetSite} แล้วอีก 4 คนเดินเงียบหมุนไปเจาะ ${altSite} ทันที`,
      },
      {
        id: 'heavy_stack',
        label: 'เจอซ้อนไซท์หนา',
        command: `ศัตรูอยู่ ${targetSite} ครบแน่นอน — ปา 1 สกิลหลอกแล้วรีบ Rotate ข้ามฝั่งไปปัก ${altSite} เลย!`,
      },
      {
        id: 'flank_alert',
        label: 'โดนตัดหลัง / เสีย Mid',
        command: `ตัวหลังหันเช็กทาง ${midSpot} 5 วิ ส่วนกลุ่มหน้าเร่งวาง Spike ${targetSite} ให้เร็วที่สุดห้ามรอ!`,
      },
    ];
  }

  return [
    {
      id: 'entry_down',
      label: 'ตัวเปิดตายก่อน',
      command: `เสียคนแล้วห้ามดวลเพิ่ม! ถอยลึกเข้าหลังไซท์ ${targetSite} รอเพื่อนหมุนมาเล่น Retake 4 คนพร้อมกัน`,
    },
    {
      id: 'utility_stall',
      label: 'โดนสกิลถ่วงเวลา',
      command: aggressive
        ? `อย่ารอให้ศัตรูตั้งตัว — ปา Flash สวนทะลุควันแล้วดันเช็กหน้าทางเข้า ${targetSite} เก็บคิลคืน!`
        : `ถอยออกจากมุมหน้าประตู ปล่อยพื้นที่หน้า ${targetSite} แล้วตั้ง Crossfire ลึกรอเพื่อนซ้อนจาก ${midSpot}`,
    },
    {
      id: 'heavy_stack',
      label: 'โดนโถม 5 คนเต็มไซท์',
      command: `ตัวเฝ้า ${altSite} ทิ้งไซท์มาช่วย ${targetSite} ทันที! นัดรวมตัวเข้าทาง CT + ${midSpot} พร้อมกัน`,
    },
    {
      id: 'flank_alert',
      label: 'โดนตัดหลัง / เสีย Mid',
      command: `ระวังโดนตีโอบจาก ${midSpot}! ขยับมุมในไซท์ไม่ให้โดนยิงจาก Link และส่ง 1 คนดักทางเชื่อม`,
    },
  ];
}

function formatVoiceByMomentum(momentum: MatchMomentum, coreCall: string): string {
  if (momentum === 'leading') {
    return `ทุกคนใจเย็น เรานำอยู่ไม่รีบแจกคิล — ${coreCall} เล่นชัวร์ปิดรอบกัน!`;
  }
  if (momentum === 'trailing') {
    return `ทุกคนดึงสติ รอบนี้เล่นดุพลิกเกมเลย! — ${coreCall} กล้าเทรดกล้าเข้า 3-2-1 ลุย!`;
  }
  return `แต้มสูสีนะรอบนี้ เล่นเป็นคู่ชัวร์ๆ — ${coreCall} ได้คิลแล้วคุมจังหวะปิดรอบทันที!`;
}

function buildMultiSiteZonesForIntent({
  intent,
  isAttack,
  isTdm,
  siteAnchors,
  tdmLanes,
  midPt,
  focusSite,
}: {
  intent: TacticalIntent;
  isAttack: boolean;
  isTdm: boolean;
  siteAnchors: SiteAnchorBundle[];
  tdmLanes: ReturnType<typeof resolveTdmLanes>;
  midPt: { key: string; x: number; y: number } | null;
  focusSite: string;
}): MapZoneMarker[] {
  if (isTdm) {
    const tdmZones: MapZoneMarker[] = [];
    for (const lane of tdmLanes) {
      tdmZones.push({
        id: `dz-tdm-${lane.lane.toLowerCase()}`,
        site: lane.lane,
        kind: 'danger',
        label: `${lane.labelPrefix} มุมดัก/ดันสวน`,
        detail: `ระวังตัวดักเปิดมุมและสกิลขัดขวางตรง ${lane.pt.key}`,
        x: clampCoord(lane.pt.x, 12, 88),
        y: clampCoord(lane.pt.y - 9, 12, 88),
        radius: 7.4,
      });
      tdmZones.push({
        id: `tz-tdm-${lane.lane.toLowerCase()}`,
        site: lane.lane,
        kind: 'target',
        label: `${lane.labelPrefix} จุดเดินคู่เทรด`,
        detail: `ชิงพื้นที่และแลกเทรดเป็นคู่บริเวณ ${lane.pt.key}`,
        x: clampCoord(lane.pt.x, 12, 88),
        y: clampCoord(lane.pt.y + 10, 12, 88),
        radius: 7.4,
      });
    }
    return resolveZoneCollisions(tdmZones);
  }

  const zones: MapZoneMarker[] = [];
  const baseRadius = siteAnchors.length >= 3 ? 7.2 : 8.2;

  for (const anchor of siteAnchors) {
    const { site, sitePt, chokePt, linkPt } = anchor;
    const isFocused = site === focusSite;

    switch (intent) {
      case 'enemy_push': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] จุดดันสวนเร็ว`,
            detail: `ศัตรูชอบดันโผล่หน้า ${chokePt.key} ต้นรอบ ห้ามเดินเหม่อ`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] มุมซ้อนดักเทรด`,
            detail: `ตั้งเป้าคู่ดักกินคิลตัวดัน แล้วเจาะเข้า ${sitePt.key}`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius + 0.5,
          }
        );
        break;
      }

      case 'enemy_stack': {
        if (isFocused) {
          zones.push(
            {
              id: `dz-${site}-1`,
              site,
              kind: 'danger',
              label: `[${site}] ซ้อนไซท์หนา 3-4 คน`,
              detail: `เลี่ยงการบุกชนตรงๆ ใน ${sitePt.key} เสี่ยงโดนรุม`,
              x: sitePt.x,
              y: sitePt.y,
              radius: baseRadius + 0.8,
            },
            {
              id: `tz-${site}-1`,
              site,
              kind: 'target',
              label: `[${site}] ปาสกิลล่อเสียง`,
              detail: `ทิ้ง 1 คนปาสกิลล่อหน้า ${chokePt.key} ดึงตัวซ้อนไว้`,
              x: chokePt.x,
              y: chokePt.y,
              radius: baseRadius - 0.3,
            }
          );
        } else {
          zones.push(
            {
              id: `dz-${site}-1`,
              site,
              kind: 'danger',
              label: `[${site}] ระวังตัวหมุนเสริม`,
              detail: `ตัดเส้นหมุนจากทาง ${linkPt.key} ก่อนเข้าปัก Spike`,
              x: linkPt.x,
              y: linkPt.y,
              radius: baseRadius - 0.3,
            },
            {
              id: `tz-${site}-1`,
              site,
              kind: 'target',
              label: `[${site}] ไซท์โล่งเจาะเข้า`,
              detail: `ตัวเฝ้าบางมาก รีบเจาะและวาง Spike ใน ${sitePt.key}`,
              x: sitePt.x,
              y: sitePt.y,
              radius: baseRadius + 0.8,
            }
          );
        }
        break;
      }

      case 'enemy_retake': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: isAttack ? `[${site}] ทางทีม Retake` : `[${site}] จุดดักตัวรีเทค`,
            detail: isAttack
              ? `ระวังศัตรูโถมรีเทคพร้อมสกิลทาง ${linkPt.key}`
              : `ศัตรูดักยิงคนเดินเข้าหน้า ${chokePt.key} ห้ามเข้าทีละคน`,
            x: isAttack ? linkPt.x : chokePt.x,
            y: isAttack ? linkPt.y : chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: isAttack ? `[${site}] ปัก/คุมเปิดมุม` : `[${site}] จุดเข้า Retake คู่`,
            detail: isAttack
              ? `ปัก Spike จุดเปิดใน ${sitePt.key} แล้วถอยคุมจาก ${chokePt.key}`
              : `นัดเข้า ${sitePt.key} พร้อมกันจากทางเชื่อมและ CT`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius + 0.4,
          }
        );
        break;
      }

      case 'anti_op': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] เส้นเล็ง Op มุมยาว`,
            detail: `ห้าม Dry Peek ตัวเปล่าหน้า ${chokePt.key} ต้องลง Smoke/Flash`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] บีบเข้ามุมประชิด`,
            detail: `บังตา Op แล้วบีบระยะใกล้ทาง ${linkPt.key} เข้า ${sitePt.key}`,
            x: linkPt.x,
            y: linkPt.y,
            radius: baseRadius,
          }
        );
        break;
      }

      case 'anti_flank': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] เส้นอ้อมตุ๋ยหลัง`,
            detail: `ระวังตัวลอบตุ๋ยเดินอ้อมขึ้นทาง ${chokePt.key}`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] วางสาย+เข้าไซท์ไว`,
            detail: `วางกับดักกันหลังแล้วเร่งเข้าปักใน ${sitePt.key}`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius + 0.3,
          }
        );
        break;
      }

      case 'break_traps': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] ดงกับดัก Sentinel`,
            detail: `เคลียร์สาย/ป้อมหน้า ${chokePt.key} ก่อนเดินพุ่งเข้า`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] ทาง Split อ้อมสาย`,
            detail: `ใช้เส้นทางเชื่อม ${linkPt.key} บีบเข้า ${sitePt.key} สองทาง`,
            x: linkPt.x,
            y: linkPt.y,
            radius: baseRadius + 0.3,
          }
        );
        break;
      }

      case 'anti_rush': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] จุดโถม 5 คน`,
            detail: `อย่ายืนดวลหน้า ${chokePt.key} ปาควัน+ไฟถ่วงหัวขบวนทันที`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius + 0.4,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] Crossfire ลึกในไซท์`,
            detail: `ถอยรุมยิงซ้อนใน ${sitePt.key} รอเพื่อนหมุนตีขนาบ`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius + 0.4,
          }
        );
        break;
      }

      case 'anti_fake': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] ระวังสกิลล่อ Fake`,
            detail: `อย่าเพิ่งรีบหมุนทิ้งไซท์ตามเสียงหน้า ${chokePt.key}`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] คุมข่าว & Crossfire`,
            detail: `เช็กข่าวให้ชัวร์ใน ${sitePt.key} จนกว่าจะเห็น Spike`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius,
          }
        );
        break;
      }

      case 'mid_control': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] ระวังตีโอบจาก Mid`,
            detail: `ปิด/ระวังมุมศัตรูไหลเข้าทางเชื่อม ${linkPt.key}`,
            x: linkPt.x,
            y: linkPt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] ชิงพื้นที่/บีบ Split`,
            detail: `ยึดทางเข้า ${chokePt.key} คู่กับกลางเพื่อบีบ ${sitePt.key}`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius + 0.2,
          }
        );
        break;
      }

      case 'man_down': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] ห้ามดวล 1v1 มุมเปิด`,
            detail: `เลี่ยงการออกไปเสี่ยงตายเดี่ยวหน้า ${chokePt.key}`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] จุดรวม 4 คนเทรด`,
            detail: `รวมกลุ่มเทรด 2v1 ที่ ${sitePt.key} ไม่แยกกันเล่น`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius + 0.5,
          }
        );
        break;
      }

      case 'eco_stack': {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] ห้ามยิงไกลเสียเปรียบ`,
            detail: `หลีกเลี่ยงการเปิดแลกระยะไกลหน้า ${chokePt.key}`,
            x: chokePt.x,
            y: chokePt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] ซุ่มมุมแคบชิงปืน`,
            detail: `รวมกลุ่มซุ่มประชิดแถว ${linkPt.key} เพื่อรุมเอา Rifle`,
            x: linkPt.x,
            y: linkPt.y,
            radius: baseRadius + 0.3,
          }
        );
        break;
      }

      case 'fast_exec':
      default: {
        zones.push(
          {
            id: `dz-${site}-1`,
            site,
            kind: 'danger',
            label: `[${site}] จุดซ้อนสูงต้อง Smoke`,
            detail: `ปา Smoke ปิดเส้นเล็งทาง ${linkPt.key} ก่อนทีมวิ่งเข้า`,
            x: linkPt.x,
            y: linkPt.y,
            radius: baseRadius,
          },
          {
            id: `tz-${site}-1`,
            site,
            kind: 'target',
            label: `[${site}] เป้าหมายเจาะเข้า`,
            detail: `พุ่งเคลียร์และยึดพื้นที่ ${sitePt.key} พร้อมเทรดเป็นคู่`,
            x: sitePt.x,
            y: sitePt.y,
            radius: baseRadius + 0.5,
          }
        );
        break;
      }
    }
  }

  // On 2-site maps when intent specifically focuses on Mid control, add Mid anchor cleanly too
  if (intent === 'mid_control' && midPt && siteAnchors.length <= 2) {
    zones.push({
      id: 'tz-mid-core',
      site: 'Mid',
      kind: 'target',
      label: '[Mid] จุดชิงพื้นที่กลาง',
      detail: `ใช้ Flash+สแกนชิง ${midPt.key} ต้นรอบเพื่อตัดการหมุนของทั้ง A และ B`,
      x: midPt.x,
      y: midPt.y,
      radius: 7.5,
    });
  }

  return resolveZoneCollisions(zones);
}

export async function requestLiveCoachAdvice(
  input: LiveCoachRequest
): Promise<QuickCounterStratResponse> {
  const mapName = input.mapName.trim();
  const situation = input.situation.trim();
  const tags = input.tags.filter((t) => t.trim().length > 0);

  if (!mapName) throw new Error('กรุณาระบุชื่อแผนที่');
  if (!situation && tags.length === 0) {
    throw new Error('กรุณาเลือก Tag พฤติกรรมศัตรู หรือพิมพ์สถานการณ์สั้นๆ ก่อนวิเคราะห์');
  }

  const rawSites = input.sites?.length ? input.sites : ['A', 'B'];
  const isTdm = rawSites.includes('TDM');
  const standardSites = isTdm ? ['A', 'B'] : rawSites;
  const focusSite = detectFocusSite(situation, standardSites);

  const siteAnchors = standardSites.map((s) => resolveSiteAnchor(s, input.callouts));
  const focusBundle = siteAnchors.find((a) => a.site === focusSite) ?? siteAnchors[0];
  const altBundle = siteAnchors.find((a) => a.site !== focusBundle.site) ?? siteAnchors[0];

  const hasMidCallouts = input.callouts.some((c) => /mid/i.test(c.group) || /mid/i.test(c.key));
  const midPt = hasMidCallouts
    ? pickCalloutCoord(
        input.callouts,
        [/Mid\s*(Courtyard|Top|Plaza|Market|Tiles|Catwalk|Doors|Boiler|Window|Arena|Street|Piazza|Lane)?/i],
        { key: 'Mid', x: 50, y: 50 }
      )
    : null;

  const pivots = buildMidRoundPivots({
    side: input.side,
    momentum: input.momentum,
    targetSite: focusBundle.sitePt.key,
    altSite: altBundle.sitePt.key,
    midSpot: midPt?.key ?? altBundle.linkPt.key,
  });

  // Try live server Gemini endpoint when GEMINI_API_KEY is configured; fallback gracefully on 503/offline
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 14_000);
    const res = await fetch('/api/live-coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(input),
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as {
        strategyName?: string;
        momentum?: MatchMomentum;
        enemyHabit?: string;
        keyAdjustment?: string;
        winCondition?: string;
        iglVoiceCallout?: string;
        zones?: MapZoneMarker[];
      };

      if (Array.isArray(data.zones) && data.zones.length > 0 && data.iglVoiceCallout) {
        return {
          strategyName: data.strategyName || `แผนแก้เกมด่วน (${mapName})`,
          momentum: data.momentum ?? input.momentum,
          enemyHabit: data.enemyHabit || '',
          keyAdjustment: data.keyAdjustment || '',
          winCondition: data.winCondition || '',
          iglVoiceCallout: data.iglVoiceCallout,
          zones: resolveZoneCollisions(
            data.zones.map((z, idx) => ({
              id: z.id || `${z.kind === 'target' ? 'tz' : 'dz'}-srv-${idx}`,
              site: z.site || 'A',
              kind: z.kind === 'target' ? 'target' : 'danger',
              label: z.label,
              detail: z.detail,
              x: clampCoord(z.x, 9, 91),
              y: clampCoord(z.y, 9, 91),
              radius: Number(Math.min(10, Math.max(6, z.radius || 7.8)).toFixed(1)),
            }))
          ),
          pivots,
        };
      }
    }
  } catch {
    // Offline or no server API key -> use instant deterministic VCT multi-site generator below
  }

  await new Promise((r) => setTimeout(r, 110));

  const isAttack = input.side === 'attack';
  const mapKey = mapName.toLowerCase().replace(/[^a-z]/g, '');
  const mapInfo: MapProBlueprint = VCT_MAP_BLUEPRINTS[mapKey] || {
    keyChokes: siteAnchors.map((a) => a.chokePt.key),
    smokeSpotsA: [`${focusBundle.site} Heaven & CT`],
    smokeSpotsB: [`${altBundle.site} Heaven & CT`],
    opAngles: [focusBundle.chokePt.key, midPt?.key ?? altBundle.chokePt.key],
    splitA: `คุมทางเชื่อม บีบเข้า ${focusBundle.sitePt.key} พร้อมกัน 2 ทาง`,
    splitB: `คุมทางเชื่อม บีบเข้า ${altBundle.sitePt.key} พร้อมกัน 2 ทาง`,
    retakePlan: `เข้าพร้อมกันจาก CT และทางเชื่อม ${focusBundle.sitePt.key}`,
    postPlantSpot: `ปักเปิดมุมให้คุมได้จากระยะไกล`,
    flankWatch: `วางกับดักคุมทางอ้อมหลัง`,
  };

  const intent = analyzeTacticalIntent(tags, situation, input.economy, isAttack);
  const tdmLanes = resolveTdmLanes(input.callouts);

  const momentumText =
    input.momentum === 'trailing'
      ? 'เร่งจังหวะชิงพื้นที่'
      : input.momentum === 'leading'
      ? 'เล่นรัดกุมคุมจังหวะ'
      : 'ประสานสกิลเทรดเป็นคู่';

  const enemyNames = input.enemyTeam.map((e) => e.name).filter(Boolean);
  const enemyTagNote = enemyNames.length > 0 ? ` (${enemyNames.slice(0, 2).join('/')})` : '';
  const allSitesLabel = isTdm ? 'ซ้าย/กลาง/ขวา' : standardSites.join('/');
  const focusChoke = focusBundle.chokePt.key;
  const focusSiteName = focusBundle.sitePt.key;
  const altSiteName = altBundle.sitePt.key;
  const midLabel = midPt?.key ?? focusBundle.linkPt.key;

  let strategyName = '';
  let enemyHabit = '';
  let keyAdjustment = '';
  let winCondition = '';
  let voiceCore = '';

  switch (intent) {
    case 'enemy_push':
      strategyName = `แก้ทางดันสวนครบทุกไซท์ (${allSitesLabel})`;
      enemyHabit = `ศัตรูชอบดันหน้าประตู ${siteAnchors.map((a) => a.chokePt.key).join(' / ')} ต้นรอบเพื่อชิงคิลฟรี${enemyTagNote}`;
      keyAdjustment = `หยุด Hold Default 10–15 วิแรกหน้าทุกทางเข้า แล้ว${momentumText}ซ้อนเป้าดักกินคิลตัวดัน`;
      winCondition = `ดักเก็บตัวดันสวนให้ได้ก่อน 1 คน แล้วสวนเจาะไซท์ฝั่งนั้นทันที (5v4)`;
      voiceCore = `หยุดนิ่งก่อน 10 วิแรก! ตั้งเป้าซ้อนทุกหน้าประตู (${focusChoke} / ${altBundle.chokePt.key}) รอกินตัวดันสวน ได้คิลแล้วสวนเข้าเลย`;
      break;

    case 'enemy_stack':
      strategyName = `ฉีกแนวซ้อนไซท์ (${focusBundle.site} หนา -> เจาะไซท์อื่น)`;
      enemyHabit = `ศัตรูมักรวมตัวซ้อน ${focusSiteName} 3–4 คน แล้วปล่อยไซท์ที่เหลือโล่ง${enemyTagNote}`;
      keyAdjustment = `ส่ง 1 คนปาสกิลหลอกหน้า ${focusChoke} แล้วอีก 4 คนเดินเงียบหมุนไปเจาะ ${altSiteName}`;
      winCondition = `เจาะเข้าไซท์ฝั่งโล่งก่อนตัวซ้อนหมุนทัน ปิดทางเชื่อมแล้วปัก Spike ให้เร็ว`;
      voiceCore = `มันซ้อน ${focusSiteName} หนา! ส่ง 1 คนปาสกิลหลอกหน้า ${focusChoke} ที่เหลือเดินเงียบหมุนไปเจาะ ${altSiteName} พร้อมกัน!`;
      break;

    case 'enemy_retake':
      strategyName = isAttack ? `คุม Post-Plant กันรีเทค (${allSitesLabel})` : `รวมพล Retake พร้อมกัน (${allSitesLabel})`;
      enemyHabit = isAttack
        ? `ศัตรูปล่อยไซท์ง่าย แล้วรวม 4–5 คนบุก Retake พร้อมสกิลจากทางเชื่อม/CT${enemyTagNote}`
        : `ศัตรูชอบปัก Spike แล้วถอยคุมมุมไกล รอตัดคนเดินเข้ารีเทคทีละคน${enemyTagNote}`;
      keyAdjustment = isAttack
        ? `ปัก Spike จุดเปิด (Open Plant) แล้วถอยคุมมุมลึกนอกไซท์ ห้ามยืนอุดให้โดนสกิลไล่`
        : `รอเพื่อนครบแล้วนับ 3-2-1 เข้าพร้อมกัน 2 ทางทุกไซท์ พร้อม Smoke คลุม Spike`;
      winCondition = isAttack
        ? `บังคับให้ศัตรูต้องเดินฝ่า Smoke เข้ามากู้ แล้วช่วยกันยิง Crossfire ตัดเวลา`
        : `ยึดพื้นที่ขอบไซท์และปิดมุม Lineup ให้ได้ก่อนแตะกู้ Spike`;
      voiceCore = isAttack
        ? `ปักแบบเปิดมุมแล้วถอยออกมาคุมข้างนอกเลย! อย่าตายในไซท์ เก็บสกิลไว้ถ่วงเวลากู้!`
        : `ห้ามเข้าทีละคน! รอรวมครบแล้วนับ 3-2-1 เข้าสองทางพร้อม Smoke คลุม Spike!`;
      break;

    case 'anti_op':
      strategyName = `ปิดมุม Operator ทุกไซท์ (${allSitesLabel})`;
      enemyHabit = `ศัตรูถือ Operator ส่องนัดแรกมุมยาวหน้า ${siteAnchors.map((a) => a.chokePt.key).join(' / ')}${enemyTagNote}`;
      keyAdjustment = `ห้าม Dry Peek ตัวเปล่าเด็ดขาด! ลง Smoke/Flash บังเส้นเล็ง แล้วบีบเข้าทางแคบหรือทางเชื่อม`;
      winCondition = `ทำให้ Operator ยิงฟรีไม่ได้และต้องถอยทิ้งมุม จากนั้นบุกรุมเทรดระยะใกล้`;
      voiceCore = `ห้ามโผล่มุมยาวตัวเปล่า! รอ Smoke ปิดมุมสไนเปอร์กับ Flash เปิดก่อน แล้วเบียดเข้าทางแคบ!`;
      break;

    case 'anti_flank':
      strategyName = `ล็อกหลังกันตุ๋ยครบทุกเลน (${allSitesLabel})`;
      enemyHabit = `ศัตรูชอบวิ่งอ้อมหลังมาเก็บตี้เราตอนกำลังบุกหรือหมุนไซท์จากทาง ${altBundle.chokePt.key}${enemyTagNote}`;
      keyAdjustment = `วางกับดักกันหลังทุกเลน + ทิ้ง 1 คนเช็กหลัง 10 วิ ส่วน 4 คนที่เหลือเร่งเข้า ${focusSiteName}`;
      winCondition = `ตัดตัวล้วงหลังให้ได้ก่อน 1 คน หรือปิดไซท์ให้ไวก่อนอีกฝั่งอ้อมถึงหลัง`;
      voiceCore = `ระวังมันอ้อมหลัง! วางสายกันหลังแล้วรอเช็ก 10 วิ ที่เหลือสกิลครบแล้วเข้า ${focusSiteName} เลย!`;
      break;

    case 'break_traps':
      strategyName = `พังกับดัก & Split สองทาง (${allSitesLabel})`;
      enemyHabit = `Sentinel ศัตรูวางสาย/ป้อมดักหนาแน่นหน้าประตู Main ของทุกไซท์${enemyTagNote}`;
      keyAdjustment = `ใช้สกิลพังสายหน้า ${focusChoke} ก่อนเข้า หรือบีบ Split 2 ทางผ่านทางเชื่อมเข้า ${altSiteName}`;
      winCondition = `เคลียร์กับดักก่อนเปิดทาง และบีบให้ Sentinel ต้องหันรับ 2 ทิศทางพร้อมกัน`;
      voiceCore = `อย่าวิ่งชนสาย! เคลียร์กับดักให้แตกก่อน หรือสลับไป Split ผ่านทางเชื่อมเข้า ${altSiteName} พร้อมกัน!`;
      break;

    case 'anti_rush':
      strategyName = `ชะลอเกมโถม 5 คน (${allSitesLabel})`;
      enemyHabit = `ฝ่ายบุกรวม 5 คนวิ่งชาร์จเข้าประตู Main ตั้งแต่ต้นรอบพร้อม Flash${enemyTagNote}`;
      keyAdjustment = `ได้ยินเสียงวิ่งฝั่งไหนให้ปา Smoke + Molly ขวางทันที แล้วถอยไปตั้ง Crossfire มุมลึกในไซท์`;
      winCondition = `ชะลอหัวขบวนให้แตกแถวและรอเพื่อนจากไซท์อื่น/กลางหมุนมาตีขนาบข้าง`;
      voiceCore = `มันชาร์จเร็วแน่นอน! ได้ยินเสียงปุ๊บปา Smoke+ไฟขวางประตู แล้วถอยมายิงซ้อนกันลึกๆ ห้ามตายฟรี!`;
      break;

    case 'anti_fake':
      strategyName = `จับทางหลอก Fake (${allSitesLabel})`;
      enemyHabit = `ศัตรูชอบปาสกิลเสียงดังฝั่ง ${focusChoke} เพื่อล่อให้เราหมุนทิ้งอีกไซท์${enemyTagNote}`;
      keyAdjustment = `ห้ามทิ้งไซท์จนกว่าจะเห็น Spike! ให้ตัวฝั่งเงียบดันเช็กข่าวหน้าประตู`;
      winCondition = `จับได้ว่าอีกฝั่งว่างแล้วหมุนดักไซท์เป้าหมายจริงก่อนศัตรูทันปัก Spike`;
      voiceCore = `อย่าเพิ่งหมุนตามเสียงแฟลช! เฝ้าไซท์ไว้ก่อนจนกว่าจะเห็น Spike ให้ฝั่งเงียบดันเช็กข่าว!`;
      break;

    case 'mid_control':
      strategyName = `ชิง Mid ตัดเส้นหมุนทั้งแมพ (${allSitesLabel})`;
      enemyHabit = `อีกฝั่งคุม ${midLabel} ได้ทุกรอบ ทำให้ไหลเข้าทางเชื่อมทุกไซท์ได้อิสระ${enemyTagNote}`;
      keyAdjustment = `นัด 2 คนเปิด Flash + สแกนชิง ${midLabel} ตั้งแต่ 3 วิแรก พร้อมปิดทางเชื่อมทุกไซท์`;
      winCondition = `ยึดพื้นที่กลางคืนเพื่อตัดการหมุนเกมและสร้างทางเลือกบีบ 2 ทิศทาง`;
      voiceCore = `รอบนี้ชิง ${midLabel} เลย! 2 คนเปิดสแกน+Flash พร้อมกันต้นรอบ ยึดตรงกลางได้ทั้งแมพเป็นของเรา!`;
      break;

    case 'man_down':
      strategyName = `แผน 4v5 รวมกลุ่มเทรดคิล (${allSitesLabel})`;
      enemyHabit = `ศัตรูอาศัยความได้เปรียบตัวผู้เล่นเดินบีบเข้าหาพื้นที่โล่ง${enemyTagNote}`;
      keyAdjustment = isAttack
        ? `อย่ารอช้า! รวม 4 คนทุ่มสกิลเจาะเข้า ${altSiteName} ทันทีก่อนอีกฝั่งมาซ้อน`
        : `เลิกเช็กหน้าประตู ถอยรวม 3–4 คนซ้อนไซท์เดียวเพื่อรุมยิงเอาตัวคืน`;
      winCondition = `สร้างไฟต์ 2v1 ให้ได้เพื่อตีจำนวนคนกลับมาเป็น 4v4 หรือ 3v3`;
      voiceCore = isAttack
        ? `คนเราน้อยกว่าห้ามแยก! รวมตัวเข้า ${altSiteName} ทันทีด้วยสกิลที่มี ทุ่มหมดหน้าตัก!`
        : `ถอยรวมกันในไซท์เดียว ห้ามเดินออกไปตายเดี่ยว รอเล่นรุมยิงทีเดียว!`;
      break;

    case 'eco_stack':
      strategyName = `แผน Eco รุมซุ่มชิงปืน (${allSitesLabel})`;
      enemyHabit = `ศัตรูถือปืนยาวได้เปรียบระยะไกล และมักเช็กมุมไม่ละเอียดเวลาทีมเรา Eco${enemyTagNote}`;
      keyAdjustment = `ห้ามดวลระยะไกล! รวม 3–4 คนซุ่มมุมแคบตรงทางเชื่อมหรือมุมอับไซท์เพื่อรุมชิงปืน`;
      winCondition = `เก็บปืน Rifle ศัตรูให้ได้อย่างน้อย 1–2 กระบอก แล้วค่อยเปลี่ยนจังหวะเล่นต่อ`;
      voiceCore = `ปืนเราสั้นกว่า ห้ามยิงไกล! รวม 4 คนซุ่มมุมแคบรุมยิงเอาปืน Rifle มันมาเล่นต่อ!`;
      break;

    case 'fast_exec':
    default:
      strategyName = `อ่านเกมครบทุกไซท์ & เข้าทำเร็ว (${allSitesLabel})`;
      enemyHabit = `ศัตรูตั้งรับกระจายตาม ${allSitesLabel} และหมุนช้าเมื่อโดนปาควันปิดมุมสูงพร้อมกัน${enemyTagNote}`;
      keyAdjustment = `ปิด Smoke มุมสูง (${mapInfo.smokeSpotsA[0]}) สแกนเคลียร์แล้วพุ่งเข้า ${focusSiteName} พร้อมกันใน 5 วิ`;
      winCondition = `ยึดจุดปัก Spike ก่อนตัวซ้อนหมุนถึง แล้วคุม Crossfire เป็นคู่`;
      voiceCore = `รอบนี้เข้า ${focusSiteName} เร็ว! Smoke ปิดมุมสูง Flash เปิดหน้าแล้ววิ่งตามตัวเปิดเข้าพร้อมกันเลย!`;
      break;
  }

  const zones = buildMultiSiteZonesForIntent({
    intent,
    isAttack,
    isTdm,
    siteAnchors,
    tdmLanes,
    midPt,
    focusSite,
  });

  return {
    strategyName,
    momentum: input.momentum,
    enemyHabit,
    keyAdjustment,
    winCondition,
    iglVoiceCallout: formatVoiceByMomentum(input.momentum, voiceCore),
    zones,
    pivots,
  };
}

