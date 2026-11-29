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

function clamp(n: number): number {
  return Math.min(90, Math.max(10, Math.round(n)));
}

function pickCalloutCoord(
  callouts: CoachCalloutInput[],
  regexList: RegExp[],
  fallback: { key: string; x: number; y: number }
): { key: string; x: number; y: number } {
  for (const rx of regexList) {
    const found = callouts.find((c) => rx.test(c.key) || rx.test(c.group));
    if (found) return { key: found.key, x: clamp(found.x), y: clamp(found.y) };
  }
  return fallback;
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

  await new Promise((r) => setTimeout(r, 140));

  const isAttack = input.side === 'attack';
  const targetSite = input.sites?.at(0) || 'A';
  const altSite = input.sites?.at(1) || 'B';
  const mapKey = mapName.toLowerCase().replace(/[^a-z]/g, '');

  const mapInfo: MapProBlueprint = VCT_MAP_BLUEPRINTS[mapKey] || {
    keyChokes: [`${targetSite} Main`, 'Mid', `${altSite} Main`],
    smokeSpotsA: [`${targetSite} Heaven & CT`],
    smokeSpotsB: [`${altSite} Heaven & CT`],
    opAngles: [`${targetSite} Long`, 'Mid'],
    splitA: `คุม Mid บีบเข้า ${targetSite} พร้อมกัน 2 ทาง`,
    splitB: `คุม Mid บีบเข้า ${altSite} พร้อมกัน 2 ทาง`,
    retakePlan: `เข้าพร้อมกันจาก CT และทางเชื่อม ${targetSite}`,
    postPlantSpot: `ปักเปิดมุมให้คุมได้จากระยะไกล`,
    flankWatch: `วางกับดักคุมทางอ้อมหลัง`,
  };

  const intent = analyzeTacticalIntent(tags, situation, input.economy, isAttack);

  // Resolve real callout positions for Danger Zones (Red) and Target Zones (Green)
  const siteAPt = pickCalloutCoord(input.callouts, [/^A\s+Site$/i, /A.*Site/i], {
    key: `${targetSite} Site`,
    x: 26,
    y: 28,
  });
  const siteBPt = pickCalloutCoord(input.callouts, [/^B\s+Site$/i, /B.*Site/i, /C.*Site/i], {
    key: `${altSite} Site`,
    x: 74,
    y: 30,
  });
  const midPt = pickCalloutCoord(input.callouts, [/Mid\s*(Courtyard|Top|Plaza|Market|Tiles|Catwalk|Doors|Boiler)?/i], {
    key: mapInfo.keyChokes[0] || 'Mid',
    x: 50,
    y: 48,
  });
  const aMainPt = pickCalloutCoord(input.callouts, [/A\s*(Main|Long|Bath|Cave|Ramp|Rubble|Belt)/i], {
    key: `${targetSite} Main`,
    x: 25,
    y: 52,
  });
  const bMainPt = pickCalloutCoord(input.callouts, [/B\s*(Main|Long|Hookah|Green|Tunnel|Garage)/i], {
    key: `${altSite} Main`,
    x: 75,
    y: 52,
  });
  const aLinkPt = pickCalloutCoord(input.callouts, [/A\s*(Link|Short|Tree|Heaven|Screens|Bridge)/i], {
    key: `${targetSite} Link`,
    x: 36,
    y: 36,
  });
  const bLinkPt = pickCalloutCoord(input.callouts, [/B\s*(Link|Market|Window|Elbow|Tower)/i], {
    key: `${altSite} Link`,
    x: 64,
    y: 36,
  });
  const defPt = pickCalloutCoord(input.callouts, [/Def/i, /Spawn/i], {
    key: 'CT Spawn',
    x: 50,
    y: 18,
  });
  const atkPt = pickCalloutCoord(input.callouts, [/Atk/i], {
    key: 'Atk Lobby',
    x: 50,
    y: 80,
  });

  const momentumText =
    input.momentum === 'trailing'
      ? 'เร่งจังหวะชิงพื้นที่'
      : input.momentum === 'leading'
      ? 'เล่นรัดกุมคุมจังหวะ'
      : 'ประสานสกิลเทรดเป็นคู่';

  const enemyNames = input.enemyTeam.map((e) => e.name).filter(Boolean);
  const enemyTagNote = enemyNames.length > 0 ? ` (${enemyNames.slice(0, 2).join('/')})` : '';

  let strategyName = '';
  let enemyHabit = '';
  let keyAdjustment = '';
  let winCondition = '';
  let voiceCore = '';
  let zones: MapZoneMarker[] = [];

  switch (intent) {
    case 'enemy_push': {
      strategyName = `แก้ทางศัตรูชอบดันสวน (${mapName})`;
      enemyHabit = `ศัตรูใจร้อนชอบดันหน้าประตู ${aMainPt.key} / ${midPt.key} ต้นรอบเพื่อชิงคิลฟรี${enemyTagNote}`;
      keyAdjustment = `หยุดรอ Hold Default 10–15 วิแรกหน้าทางเข้า แล้ว${momentumText}ซ้อนเป้าดักกินคิลตัวดัน`;
      winCondition = `ดักเก็บตัวดันสวนให้ได้ก่อน 1 คน แล้วเร่งเข้าไซท์ฝั่งนั้นทันที (5v4)`;
      voiceCore = `หยุดนิ่งก่อน 10 วิแรก! ตั้งเป้าคู่หน้า ${aMainPt.key} กับ ${midPt.key} รอกินตัวดันสวน ได้คิลปุ๊บสวนเข้าไซท์เลย`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: จุดศัตรูดันสวน', detail: `ศัตรูมักโถมออกมาเช็ก ${aMainPt.key}`, x: aMainPt.x, y: aMainPt.y, radius: 9 },
        { id: 'dz-2', kind: 'danger', label: 'อันตราย: ดันสวน Mid', detail: `ระวังตัวโผล่เร็วตรง ${midPt.key}`, x: midPt.x, y: midPt.y, radius: 8 },
        { id: 'tz-1', kind: 'target', label: 'ช่องโหว่: ไซท์หลังตัวดันตาย', detail: `พอตัดตัวดันได้ ให้เจาะ ${siteAPt.key} ทันที`, x: siteAPt.x, y: siteAPt.y, radius: 10 },
        { id: 'tz-2', kind: 'target', label: 'จุดดักซ้อนเทรด (Safe Trap)', detail: `จับคู่ซ้อนรอหน้า ${aMainPt.key}`, x: clamp((aMainPt.x + atkPt.x) / 2), y: clamp((aMainPt.y + atkPt.y) / 2), radius: 7.5 },
      ];
      break;
    }

    case 'enemy_stack': {
      strategyName = `ฉีกแนวซ้อนไซท์หนา (${mapName})`;
      enemyHabit = `ศัตรูทิ้งอีกฝั่งโล่งเพื่อรวมตัวซ้อนไซท์ ${siteAPt.key} หนาแน่น 3–4 คน${enemyTagNote}`;
      keyAdjustment = `ส่ง 1 คนปาเสียงหลอกหน้า ${aMainPt.key} แล้วอีก 4 คนเดินเงียบหมุนไปเจาะ ${siteBPt.key} + ${bLinkPt.key}`;
      winCondition = `เจาะเข้า ${siteBPt.key} ก่อนตัวซ้อนหมุนทัน ปิด CT แล้วปัก Spike ให้เร็ว`;
      voiceCore = `มันซ้อน ${siteAPt.key} หนา! ส่ง 1 คนปาเสียงหลอกหน้า ${aMainPt.key} ที่เหลือเดินเงียบไปเจาะ ${siteBPt.key} พร้อมกัน!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: ซ้อนไซท์หนา 3-4 คน', detail: `เลี่ยงการบุกชนตรงๆ ที่ ${siteAPt.key}`, x: siteAPt.x, y: siteAPt.y, radius: 11 },
        { id: 'tz-1', kind: 'target', label: 'ช่องโหว่: ไซท์โล่งควรเจาะเข้า', detail: `ศัตรูเฝ้าบางมาก รีบปักที่ ${siteBPt.key}`, x: siteBPt.x, y: siteBPt.y, radius: 10.5 },
        { id: 'tz-2', kind: 'target', label: 'ทางเจาะรอง: ตีโอบทางเชื่อม', detail: `บีบเข้าทาง ${bLinkPt.key} ตัดตัวซ้อน`, x: bLinkPt.x, y: bLinkPt.y, radius: 8 },
      ];
      break;
    }

    case 'enemy_retake': {
      strategyName = isAttack ? `ปิดเกม Post-Plant กันรีเทค` : `รวมพล Retake ตัดกำลัง`;
      enemyHabit = isAttack
        ? `ศัตรูยอมปล่อยไซท์ง่าย แล้วรวม 4–5 คนบุก Retake พร้อมสกิลจากทาง ${defPt.key}${enemyTagNote}`
        : `ศัตรูชอบปักแล้วถอยคุมมุมไกล รอตัดคนเดินเข้ารีเทคทีละคน${enemyTagNote}`;
      keyAdjustment = isAttack
        ? `ปัก Spike จุดเปิด (Open Plant) แล้วถอยออกมาดักมุมลึกนอกไซท์ ห้ามยืนอุดในไซท์ให้โดนสกิลไล่`
        : `รอเพื่อนครบแล้วนับ 3-2-1 เข้าพร้อมกัน 2 ทาง (${defPt.key} + ${aLinkPt.key}) พร้อม Smoke คลุม Spike`;
      winCondition = isAttack
        ? `บังคับให้ศัตรูต้องเดินฝ่า Smoke เข้ามากู้ แล้วช่วยกันยิง Crossfire ตัดเวลา`
        : `ยึดพื้นที่ขอบไซท์และปิดมุม Lineup ให้ได้ก่อนแตะกู้ Spike`;
      voiceCore = isAttack
        ? `ปัก ${siteAPt.key} แบบเปิดมุมแล้วถอยออกมา ${aMainPt.key} เลย! อย่าตายในไซท์ เก็บสกิลไว้ถ่วงเวลากู้!`
        : `ห้ามเข้าทีละคน! รอรวมครบแล้วนับ 3-2-1 เข้า ${siteAPt.key} สองทางพร้อม Smoke คลุม Spike!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: เส้นทางทีม Retake', detail: `ศัตรูโถมกลับมาพร้อมสกิลทาง ${defPt.key}`, x: defPt.x, y: defPt.y, radius: 9.5 },
        { id: 'dz-2', kind: 'danger', label: 'จุดอันตราย: มุมอับในไซท์', detail: `อย่ายืนแออัดในมุมแคบตรง ${aLinkPt.key}`, x: aLinkPt.x, y: aLinkPt.y, radius: 7.5 },
        { id: 'tz-1', kind: 'target', label: 'จุดชนะ: ปัก/คุม Post-Plant เปิดมุม', detail: `คุมมุมยิงกว้างใส่ ${siteAPt.key}`, x: siteAPt.x, y: siteAPt.y, radius: 9.5 },
        { id: 'tz-2', kind: 'target', label: 'พื้นที่ได้เปรียบ: จุดยืนถ่วงเวลา', detail: `ถอยมาคุมระยะปลอดภัยตรง ${aMainPt.key}`, x: aMainPt.x, y: aMainPt.y, radius: 8 },
      ];
      break;
    }

    case 'anti_op': {
      strategyName = `ปิดตา Operator มุมยาว (${mapName})`;
      enemyHabit = `ศัตรูถือ Operator ยืนดักยิงนัดแรกตรง ${mapInfo.opAngles[0]} และ ${aMainPt.key}${enemyTagNote}`;
      keyAdjustment = `ห้าม Dry Peek ตัวเปล่า! ลง Smoke/Flash บังเส้นเล็ง แล้วบีบเข้าทางแคบ ${midPt.key} หรือ ${bLinkPt.key}`;
      winCondition = `ทำให้ Operator ยิงฟรีไม่ได้และต้องถอยทิ้งมุม จากนั้นบุกรุมเทรดระยะใกล้`;
      voiceCore = `ห้ามโผล่มุมยาวตัวเปล่า! รอ Smoke ปิด ${aMainPt.key} กับ Flash เปิดก่อน แล้วเบียดเข้าทางแคบ ${midPt.key}!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: เส้นเล็ง Operator', detail: `ห้ามเดินเช็กตัวเปล่าตรง ${aMainPt.key}`, x: aMainPt.x, y: aMainPt.y, radius: 9.5 },
        { id: 'dz-2', kind: 'danger', label: 'อันตราย: มุมสไนเปอร์ซ้อน', detail: `ระวัง Op ส่องไกลจาก ${aLinkPt.key}`, x: aLinkPt.x, y: aLinkPt.y, radius: 8 },
        { id: 'tz-1', kind: 'target', label: 'ช่องโหว่: เส้นทางระยะประชิด', detail: `เจาะทาง ${midPt.key} บีบระยะใกล้`, x: midPt.x, y: midPt.y, radius: 9 },
        { id: 'tz-2', kind: 'target', label: 'ช่องโหว่: ไซท์ที่ Op คุมไม่ถึง', detail: `สลับเจาะเข้า ${siteBPt.key}`, x: siteBPt.x, y: siteBPt.y, radius: 10 },
      ];
      break;
    }

    case 'anti_flank': {
      strategyName = `ล็อกหลังดักตัวตุ๋ย (${mapName})`;
      enemyHabit = `ศัตรูชอบวิ่งอ้อมหลังมาเก็บตี้เราตอนกำลังบุกหรือหมุนไซท์จากทาง ${bMainPt.key}${enemyTagNote}`;
      keyAdjustment = `วางกับดัก + ทิ้ง 1 คนรอเช็กหลังนิ่งๆ 10 วิแรก ส่วน 4 คนที่เหลือเร่งเข้า ${siteAPt.key} ให้ไว`;
      winCondition = `ตัดตัวล้วงหลังให้ได้ก่อน 1 คน หรือปิดไซท์ให้ไวก่อนอีกฝั่งอ้อมถึงหลัง`;
      voiceCore = `ระวังมันอ้อมหลัง! ทิ้ง 1 คนรอเช็กหลังตรง ${bMainPt.key} 10 วิ ที่เหลือสกิลครบแล้วเข้า ${siteAPt.key} เลย!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: จุดศัตรูอ้อมตุ๋ยหลัง', detail: `เส้นอ้อมหลังยอดฮิตจาก ${bMainPt.key}`, x: bMainPt.x, y: bMainPt.y, radius: 9.5 },
        { id: 'tz-1', kind: 'target', label: 'จุดดักเก็บตัวตุ๋ย', detail: `ซุ่มรอเช็กหลังหน้า ${atkPt.key}`, x: clamp((bMainPt.x + atkPt.x) / 2), y: clamp((bMainPt.y + atkPt.y) / 2), radius: 8 },
        { id: 'tz-2', kind: 'target', label: 'ช่องโหว่: เร่งเข้าไซท์ 4v4', detail: `เมื่อตัวอ้อมไม่อยู่ไซท์ รีบเจาะ ${siteAPt.key}`, x: siteAPt.x, y: siteAPt.y, radius: 10 },
      ];
      break;
    }

    case 'break_traps': {
      strategyName = `พังกับดัก & Split สองทาง`;
      enemyHabit = `Sentinel ศัตรูวางสาย/ป้อมดักหนาแน่นหน้า ${aMainPt.key} เพื่อหยุดเกมบุกของเรา${enemyTagNote}`;
      keyAdjustment = `ใช้สกิลพังสายก่อนเดินเข้า หรือสลับไปทำ Split 2 ทางผ่าน ${midPt.key} เข้า ${siteBPt.key}`;
      winCondition = `เคลียร์กับดักก่อนเปิดทาง และบีบให้ Sentinel ต้องหันรับ 2 ทิศทางพร้อมกัน`;
      voiceCore = `อย่าวิ่งชนสายที่ ${aMainPt.key}! เคลียร์กับดักให้แตกก่อน หรือสลับไปเจาะ ${midPt.key} เข้า ${siteBPt.key} พร้อมกัน!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: ดงกับดัก Cypher/KJ', detail: `สายและป้อมแน่นมากหน้า ${aMainPt.key}`, x: aMainPt.x, y: aMainPt.y, radius: 9.5 },
        { id: 'tz-1', kind: 'target', label: 'ช่องโหว่: เจาะ Split ทางกลาง', detail: `อ้อมกับดักเข้าทาง ${midPt.key}`, x: midPt.x, y: midPt.y, radius: 8.5 },
        { id: 'tz-2', kind: 'target', label: 'ช่องโหว่: ไซท์ฝั่งตรงข้าม', detail: `บีบเข้า ${siteBPt.key} ลดแรงต้าน`, x: siteBPt.x, y: siteBPt.y, radius: 10 },
      ];
      break;
    }

    case 'anti_rush': {
      strategyName = `ชะลอเกมโถม 5 คน (Anti-Rush)`;
      enemyHabit = `ฝ่ายบุกรวม 5 คนวิ่งชาร์จเข้าประตู ${aMainPt.key} พร้อม Flash ตั้งแต่ต้นรอบ${enemyTagNote}`;
      keyAdjustment = `ได้ยินเสียงวิ่งให้ปา Smoke + Molly ขวางประตูทันที แล้วถอยไปตั้ง Crossfire มุมลึกใน ${siteAPt.key}`;
      winCondition = `ชะลอหัวขบวนให้แตกแถวและรอเพื่อนจาก ${midPt.key} หมุนมาตีขนาบข้าง`;
      voiceCore = `มันชาร์จเร็วแน่นอน! ได้ยินเสียงปุ๊บปา Smoke+ไฟขวาง ${aMainPt.key} แล้วถอยมายิงซ้อนกันลึกๆ ห้ามตายฟรี!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: จุดโถม 5 คน', detail: `ห้ามยืนดวลหน้าประตู ${aMainPt.key}`, x: aMainPt.x, y: aMainPt.y, radius: 10 },
        { id: 'tz-1', kind: 'target', label: 'จุดตั้งรับได้เปรียบ: Crossfire ลึก', detail: `ถอยรุมยิงซ้อนใน ${siteAPt.key}`, x: siteAPt.x, y: siteAPt.y, radius: 9.5 },
        { id: 'tz-2', kind: 'target', label: 'จุดหมุนตีขนาบ (Flank Angle)', detail: `ตัว Mid โผล่ตัดท้ายขบวนทาง ${aLinkPt.key}`, x: aLinkPt.x, y: aLinkPt.y, radius: 8 },
      ];
      break;
    }

    case 'anti_fake': {
      strategyName = `จับทางหลอก Fake (Info Hold)`;
      enemyHabit = `ศัตรูชอบปาสกิลหลอกเสียงดังฝั่ง ${aMainPt.key} เพื่อล่อให้เราหมุนทิ้งอีกไซท์${enemyTagNote}`;
      keyAdjustment = `ห้ามทิ้งไซท์จนกว่าจะเห็น Spike! ให้ตัวฝั่งเงียบ (${bMainPt.key}) ดันเช็กข่าวหน้าประตู`;
      winCondition = `จับได้ว่าอีกฝั่งว่างแล้วหมุนดักไซท์เป้าหมายจริงก่อนศัตรูทันปัก Spike`;
      voiceCore = `อย่าเพิ่งหมุนตามเสียงแฟลชที่ ${aMainPt.key}! เฝ้าไซท์ไว้ก่อนจนกว่าจะเห็น Spike ให้ฝั่ง ${bMainPt.key} ดันเช็กข่าว!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: จุดล่อเสียง Fake', detail: `มักปาสกิลหลอกหน้า ${aMainPt.key}`, x: aMainPt.x, y: aMainPt.y, radius: 9 },
        { id: 'tz-1', kind: 'target', label: 'ช่องโหว่: ดันเช็กข่าวฝั่งเงียบ', detail: `เดินเช็กพื้นที่หน้า ${bMainPt.key}`, x: bMainPt.x, y: bMainPt.y, radius: 8.5 },
        { id: 'tz-2', kind: 'target', label: 'จุดยืนกลางอ่านเกม', detail: `คุมทางเชื่อมจาก ${midPt.key}`, x: midPt.x, y: midPt.y, radius: 8 },
      ];
      break;
    }

    case 'mid_control': {
      strategyName = `ชิงพื้นที่ Mid ตัดเส้นหมุนเกม`;
      enemyHabit = `อีกฝั่งคุม ${midPt.key} ได้ทุกรอบ ทำให้ตีโอบเข้าไซท์จากทางเชื่อมได้อิสระ${enemyTagNote}`;
      keyAdjustment = `นัด 2 คนเปิด Flash + สแกนชิง ${midPt.key} ตั้งแต่ 3 วินาทีแรก พร้อม Smoke ปิดทางเชื่อม`;
      winCondition = `ยึด ${midPt.key} คืนได้เพื่อตัดการหมุนเกมและสร้างทางเลือกบุก/ซ้อน 2 ทาง`;
      voiceCore = `รอบนี้ชิง ${midPt.key} เลย! 2 คนเปิดสแกน+Flash พร้อมกันต้นรอบ ยึดตรงกลางได้เกมเป็นของเรา!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: ศัตรูคุม Mid ไว้', detail: `ระวังมุมส่องและ Flash สวนตรง ${midPt.key}`, x: midPt.x, y: midPt.y, radius: 9.5 },
        { id: 'tz-1', kind: 'target', label: 'ช่องโหว่: ทางบีบเข้า A Link', detail: `ยึด Mid แล้วเจาะเข้า ${aLinkPt.key}`, x: aLinkPt.x, y: aLinkPt.y, radius: 8.5 },
        { id: 'tz-2', kind: 'target', label: 'ช่องโหว่: ทางบีบเข้า B Link', detail: `หรือสลับบีบเข้า ${bLinkPt.key}`, x: bLinkPt.x, y: bLinkPt.y, radius: 8.5 },
      ];
      break;
    }

    case 'man_down': {
      strategyName = `แผน 4v5 รวมกลุ่มเทรดคิล`;
      enemyHabit = `ศัตรูอาศัยความได้เปรียบตัวผู้เล่นเดินบีบเข้าหาพื้นที่โล่ง${enemyTagNote}`;
      keyAdjustment = isAttack
        ? `อย่ารอช้า! รวม 4 คนทุ่มสกิลทั้งหมดเจาะเข้า ${siteBPt.key} ทันทีก่อนอีกฝั่งมาซ้อน`
        : `เลิกเช็กหน้าประตู ถอยรวม 3–4 คนซ้อนไซท์เดียว (Gamble Stack) เพื่อรุมยิงเอาตัวคืน`;
      winCondition = `สร้างไฟต์ 2v1 ให้ได้เพื่อตีจำนวนคนกลับมาเป็น 4v4 หรือ 3v3`;
      voiceCore = isAttack
        ? `คนเราน้อยกว่าห้ามแยก! รวมตัวเข้า ${siteBPt.key} ทันทีด้วยสกิลที่มี ทุ่มหมดหน้าตัก!`
        : `ถอยรวมกันใน ${siteAPt.key} ห้ามเดินออกไปตายเดี่ยว รอเล่นรุมยิงทีเดียว!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: ห้ามดวล 1v1 มุมเปิด', detail: `เลี่ยงการปะทะเดี่ยวตรง ${aMainPt.key}`, x: aMainPt.x, y: aMainPt.y, radius: 9 },
        { id: 'tz-1', kind: 'target', label: 'จุดรวมพล: รวมพลังเข้าทำ/ซ้อน', detail: `รวม 4 คนที่ ${isAttack ? siteBPt.key : siteAPt.key}`, x: isAttack ? siteBPt.x : siteAPt.x, y: isAttack ? siteBPt.y : siteAPt.y, radius: 10.5 },
      ];
      break;
    }

    case 'eco_stack': {
      strategyName = `แผนประหยัดงบ รุมชิงปืน (Eco/Pistol)`;
      enemyHabit = `ศัตรูถือปืนยาวได้เปรียบระยะไกล และมักเช็กมุมไม่ละเอียดเวลาทีมเรา Eco${enemyTagNote}`;
      keyAdjustment = `ห้ามดวลระยะไกล! รวมกลุ่ม 3–4 คนซุ่มมุมแคบหน้า ${midPt.key} หรือ ${aMainPt.key} เพื่อรุมยิงชิงปืน`;
      winCondition = `เก็บปืน Rifle ศัตรูให้ได้อย่างน้อย 1–2 กระบอก แล้วค่อยเปลี่ยนจังหวะเข้าไซท์`;
      voiceCore = `ปืนเราสั้นกว่า ห้ามยิงไกล! รวม 4 คนซุ่มมุมแคบตรง ${midPt.key} รุมยิงเอาปืน Rifle มันมาเล่นต่อ!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: มุมเปิดระยะไกล', detail: `ห้ามยืนยิงสู้ระยะไกลตรง ${bMainPt.key}`, x: bMainPt.x, y: bMainPt.y, radius: 9.5 },
        { id: 'tz-1', kind: 'target', label: 'จุดได้เปรียบ: ซุ่มระยะประชิด', detail: `รวมกลุ่มดักชิงปืนในมุมแคบ ${midPt.key}`, x: midPt.x, y: midPt.y, radius: 9 },
      ];
      break;
    }

    case 'fast_exec':
    default: {
      strategyName = `เข้าทำเร็วตัดจังหวะ (${targetSite} Execute)`;
      enemyHabit = `ศัตรูตั้งรับมาตรฐานใน ${siteAPt.key} แต่หมุนตัวช่วยช้าถ้าโดนกดดันเร็ว${enemyTagNote}`;
      keyAdjustment = `ลง Smoke ปิด ${mapInfo.smokeSpotsA[0]} สแกนมุมซ้อน แล้วพุ่งเข้า ${siteAPt.key} พร้อมกันใน 5 วิ`;
      winCondition = `ยึดพื้นที่วาง Spike ก่อนตัวซ้อนหมุนถึง แล้วถอยคุม Post-Plant เป็นคู่`;
      voiceCore = `รอบนี้เข้า ${siteAPt.key} เร็ว! Smoke ปิดมุมสูง Flash เปิดหน้าแล้ววิ่งตามตัวเปิดเข้าพร้อมกันเลย!`;
      zones = [
        { id: 'dz-1', kind: 'danger', label: 'อันตราย: จุดซ้อนมุมสูง/CT', detail: `ต้องปา Smoke ปิดเส้นเล็งทาง ${aLinkPt.key}`, x: aLinkPt.x, y: aLinkPt.y, radius: 8.5 },
        { id: 'tz-1', kind: 'target', label: 'ช่องโหว่: พื้นที่เป้าหมายเจาะเข้า', detail: `พุ่งยึดพื้นที่วาง Spike ใน ${siteAPt.key}`, x: siteAPt.x, y: siteAPt.y, radius: 10.5 },
        { id: 'tz-2', kind: 'target', label: 'เส้นทางเสริม: บีบจาก Mid', detail: `ส่ง 1–2 คนกดดันทาง ${midPt.key}`, x: midPt.x, y: midPt.y, radius: 8 },
      ];
      break;
    }
  }

  return {
    strategyName,
    momentum: input.momentum,
    enemyHabit,
    keyAdjustment,
    winCondition,
    iglVoiceCallout: formatVoiceByMomentum(input.momentum, voiceCore),
    zones,
    pivots: buildMidRoundPivots({
      side: input.side,
      momentum: input.momentum,
      targetSite: siteAPt.key,
      altSite: siteBPt.key,
      midSpot: midPt.key,
    }),
  };
}
