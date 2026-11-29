import {
  Agent,
  AgentRole,
  BoardElements,
  FallbackMapGeometry,
  MapCallout,
  PresetPlanSeed,
  Side,
  StrategyPlay,
  ValorantMap,
} from '../types/tactix';

export const ROLES_ORDER: AgentRole[] = ['duelist', 'initiator', 'controller', 'sentinel'];

export const ROLE_META: Record<
  AgentRole,
  { label: string; th: string; colorClass: string; bgClass: string; borderClass: string; hex: string }
> = {
  duelist: {
    label: 'Duelist',
    th: 'เปิดหน้า / เข้าทำ',
    colorClass: 'text-[#FB923C]',
    bgClass: 'bg-[#FB923C]/15 text-[#FB923C]',
    borderClass: 'border-[#FB923C]/40',
    hex: '#FB923C',
  },
  initiator: {
    label: 'Initiator',
    th: 'หาข้อมูล / เปิดทาง',
    colorClass: 'text-[#FACC15]',
    bgClass: 'bg-[#FACC15]/15 text-[#FACC15]',
    borderClass: 'border-[#FACC15]/40',
    hex: '#FACC15',
  },
  controller: {
    label: 'Controller',
    th: 'ปิดควัน / คุมพื้นที่',
    colorClass: 'text-[#60A5FA]',
    bgClass: 'bg-[#60A5FA]/15 text-[#60A5FA]',
    borderClass: 'border-[#60A5FA]/40',
    hex: '#60A5FA',
  },
  sentinel: {
    label: 'Sentinel',
    th: 'กันไซท์ / ระวังหลัง',
    colorClass: 'text-[#34D399]',
    bgClass: 'bg-[#34D399]/15 text-[#34D399]',
    borderClass: 'border-[#34D399]/40',
    hex: '#34D399',
  },
};

export const ROUND_TYPES = [
  { id: 'pistol', label: 'Pistol', th: 'รอบปืนพก' },
  { id: 'eco', label: 'Eco / Save', th: 'รอบประหยัด' },
  { id: 'bonus', label: 'Bonus', th: 'รอบโบนัส' },
  { id: 'full', label: 'Full Buy', th: 'ซื้อเต็ม' },
  { id: 'retake', label: 'Retake', th: 'แผนรีเทค' },
] as const;

export function normalizeId(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const makeAgent = (name: string, role: AgentRole, abilityNames: string[]): Agent => ({
  id: normalizeId(name),
  name,
  role,
  abilities: abilityNames.map((aName, idx) => ({
    slot: ['Ability1', 'Ability2', 'Grenade', 'Ultimate'][idx] ?? `Slot${idx + 1}`,
    name: aName,
    description: '',
  })),
});

export const FALLBACK_AGENTS: Agent[] = [
  makeAgent('Jett', 'duelist', ['Updraft', 'Tailwind', 'Cloudburst', 'Blade Storm']),
  makeAgent('Phoenix', 'duelist', ['Curveball', 'Hot Hands', 'Blaze', 'Run it Back']),
  makeAgent('Reyna', 'duelist', ['Devour', 'Dismiss', 'Leer', 'Empress']),
  makeAgent('Raze', 'duelist', ['Blast Pack', 'Paint Shells', 'Boom Bot', 'Showstopper']),
  makeAgent('Yoru', 'duelist', ['Blindside', 'Gatecrash', 'Fakeout', 'Dimensional Drift']),
  makeAgent('Neon', 'duelist', ['Relay Bolt', 'High Gear', 'Fast Lane', 'Overdrive']),
  makeAgent('Iso', 'duelist', ['Undercut', 'Double Tap', 'Contingency', 'Kill Contract']),
  makeAgent('Waylay', 'duelist', ['Lightspeed', 'Refract', 'Saturate', 'Convergent Paths']),
  makeAgent('Sova', 'initiator', ['Shock Bolt', 'Recon Bolt', 'Owl Drone', "Hunter's Fury"]),
  makeAgent('Breach', 'initiator', ['Flashpoint', 'Fault Line', 'Aftershock', 'Rolling Thunder']),
  makeAgent('Skye', 'initiator', ['Trailblazer', 'Guiding Light', 'Regrowth', 'Seekers']),
  makeAgent('KAY/O', 'initiator', ['FLASH/drive', 'ZERO/point', 'FRAG/ment', 'NULL/cmd']),
  makeAgent('Fade', 'initiator', ['Seize', 'Haunt', 'Prowler', 'Nightfall']),
  makeAgent('Gekko', 'initiator', ['Wingman', 'Dizzy', 'Mosh Pit', 'Thrash']),
  makeAgent('Tejo', 'initiator', ['Special Delivery', 'Guided Salvo', 'Stealth Drone', 'Armageddon']),
  makeAgent('Brimstone', 'controller', ['Incendiary', 'Sky Smoke', 'Stim Beacon', 'Orbital Strike']),
  makeAgent('Omen', 'controller', ['Paranoia', 'Dark Cover', 'Shrouded Step', 'From the Shadows']),
  makeAgent('Viper', 'controller', ['Poison Cloud', 'Toxic Screen', 'Snake Bite', "Viper's Pit"]),
  makeAgent('Astra', 'controller', ['Nova Pulse', 'Nebula', 'Gravity Well', 'Cosmic Divide']),
  makeAgent('Harbor', 'controller', ['Cove', 'High Tide', 'Cascade', 'Reckoning']),
  makeAgent('Clove', 'controller', ['Meddle', 'Ruse', 'Pick-Me-Up', 'Not Dead Yet']),
  makeAgent('Sage', 'sentinel', ['Slow Orb', 'Healing Orb', 'Barrier Orb', 'Resurrection']),
  makeAgent('Cypher', 'sentinel', ['Cyber Cage', 'Spycam', 'Trapwire', 'Neural Theft']),
  makeAgent('Killjoy', 'sentinel', ['Alarmbot', 'Turret', 'Nanoswarm', 'Lockdown']),
  makeAgent('Chamber', 'sentinel', ['Headhunter', 'Rendezvous', 'Trademark', 'Tour De Force']),
  makeAgent('Deadlock', 'sentinel', ['Sonic Sensor', 'Barrier Mesh', 'GravNet', 'Annihilation']),
  makeAgent('Vyse', 'sentinel', ['Shear', 'Arc Rose', 'Razorvine', 'Steel Garden']),
];

const DEFAULT_DEF_SPAWN = { x: 230, y: 28, w: 140, h: 70 };
const DEFAULT_ATK_SPAWN = { x: 230, y: 502, w: 140, h: 70 };

export const GENERIC_2SITE_GEOMETRY: FallbackMapGeometry = {
  defenderSpawn: DEFAULT_DEF_SPAWN,
  attackerSpawn: DEFAULT_ATK_SPAWN,
  sites: [
    { x: 50, y: 150, w: 170, h: 155, label: 'A' },
    { x: 380, y: 150, w: 170, h: 155, label: 'B' },
  ],
  floors: [
    { x: 85, y: 305, w: 65, h: 225 },
    { x: 85, y: 480, w: 155, h: 50 },
    { x: 265, y: 98, w: 70, h: 404 },
    { x: 450, y: 305, w: 65, h: 225 },
    { x: 360, y: 480, w: 155, h: 50 },
    { x: 220, y: 245, w: 50, h: 44 },
    { x: 330, y: 245, w: 50, h: 44 },
    { x: 135, y: 60, w: 40, h: 95 },
    { x: 135, y: 60, w: 100, h: 40 },
    { x: 425, y: 60, w: 40, h: 95 },
    { x: 365, y: 60, w: 100, h: 40 },
  ],
  callouts: [
    { x: 118, y: 415, text: 'A MAIN' },
    { x: 482, y: 415, text: 'B MAIN' },
    { x: 300, y: 360, text: 'MID' },
  ],
};

export const GENERIC_3SITE_GEOMETRY: FallbackMapGeometry = {
  defenderSpawn: DEFAULT_DEF_SPAWN,
  attackerSpawn: DEFAULT_ATK_SPAWN,
  sites: [
    { x: 40, y: 140, w: 145, h: 145, label: 'A' },
    { x: 235, y: 205, w: 130, h: 115, label: 'B' },
    { x: 415, y: 140, w: 145, h: 145, label: 'C' },
  ],
  floors: [
    { x: 80, y: 285, w: 60, h: 245 },
    { x: 80, y: 480, w: 160, h: 50 },
    { x: 460, y: 285, w: 60, h: 245 },
    { x: 360, y: 480, w: 160, h: 50 },
    { x: 270, y: 320, w: 60, h: 182 },
    { x: 270, y: 98, w: 60, h: 108 },
    { x: 100, y: 60, w: 40, h: 80 },
    { x: 100, y: 60, w: 130, h: 40 },
    { x: 460, y: 60, w: 40, h: 80 },
    { x: 370, y: 60, w: 130, h: 40 },
    { x: 140, y: 385, w: 130, h: 40 },
    { x: 330, y: 385, w: 130, h: 40 },
  ],
  callouts: [
    { x: 110, y: 360, text: 'A MAIN' },
    { x: 300, y: 440, text: 'B MAIN' },
    { x: 490, y: 360, text: 'C MAIN' },
  ],
};

export const FALLBACK_CALLOUTS: Record<string, MapCallout[]> = {
  ascent: [
    { key: 'A Tree', group: 'A', name: 'Tree', x: 39.8, y: 29.5 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 60.3, y: 25.9 },
    { key: 'A Main', group: 'A', name: 'Main', x: 48.4, y: 20.1 },
    { key: 'A Window', group: 'A', name: 'Window', x: 24.1, y: 29.2 },
    { key: 'A Site', group: 'A', name: 'Site', x: 35.0, y: 14.2 },
    { key: 'A Rafters', group: 'A', name: 'Rafters', x: 23.9, y: 14.4 },
    { key: 'A Garden', group: 'A', name: 'Garden', x: 28.5, y: 30.9 },
    { key: 'A Wine', group: 'A', name: 'Wine', x: 48.6, y: 5.8 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 81.7, y: 56.9 },
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 13.2, y: 43.4 },
    { key: 'B Lobby', group: 'B', name: 'Lobby', x: 71.7, y: 67.8 },
    { key: 'B Main', group: 'B', name: 'Main', x: 40.5, y: 71.2 },
    { key: 'B Boat House', group: 'B', name: 'Boat House', x: 27.0, y: 88.7 },
    { key: 'B Site', group: 'B', name: 'Site', x: 28.5, y: 73.7 },
    { key: 'Mid Bottom', group: 'Mid', name: 'Bottom', x: 39.7, y: 49.5 },
    { key: 'Mid Catwalk', group: 'Mid', name: 'Catwalk', x: 52.5, y: 41.1 },
    { key: 'Mid Courtyard', group: 'Mid', name: 'Courtyard', x: 49.3, y: 48.8 },
    { key: 'Mid Cubby', group: 'Mid', name: 'Cubby', x: 45.5, y: 33.6 },
    { key: 'Mid Link', group: 'Mid', name: 'Link', x: 51.4, y: 61.7 },
    { key: 'Mid Market', group: 'Mid', name: 'Market', x: 29.8, y: 49.7 },
    { key: 'Mid Pizza', group: 'Mid', name: 'Pizza', x: 30.6, y: 44.7 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 66.5, y: 38.0 },
  ],
  haven: [
    { key: 'A Garden', group: 'A', name: 'Garden', x: 74.2, y: 41.0 },
    { key: 'A Link', group: 'A', name: 'Link', x: 29.0, y: 32.4 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 62.4, y: 38.5 },
    { key: 'A Long', group: 'A', name: 'Long', x: 57.6, y: 17.7 },
    { key: 'A Sewer', group: 'A', name: 'Sewer', x: 50.0, y: 38.4 },
    { key: 'A Site', group: 'A', name: 'Site', x: 40.2, y: 17.0 },
    { key: 'A Tower', group: 'A', name: 'Tower', x: 30.8, y: 13.9 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 89.5, y: 51.2 },
    { key: 'B Back', group: 'B', name: 'Back', x: 29.4, y: 49.5 },
    { key: 'B Site', group: 'B', name: 'Site', x: 40.1, y: 50.1 },
    { key: 'C Cubby', group: 'C', name: 'Cubby', x: 60.1, y: 80.2 },
    { key: 'C Garage', group: 'C', name: 'Garage', x: 49.3, y: 62.9 },
    { key: 'C Link', group: 'C', name: 'Link', x: 34.3, y: 64.9 },
    { key: 'C Lobby', group: 'C', name: 'Lobby', x: 66.4, y: 76.6 },
    { key: 'C Long', group: 'C', name: 'Long', x: 64.4, y: 89.4 },
    { key: 'C Site', group: 'C', name: 'Site', x: 41.8, y: 82.1 },
    { key: 'C Window', group: 'C', name: 'Window', x: 41.9, y: 64.3 },
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 14.0, y: 42.2 },
    { key: 'Mid Courtyard', group: 'Mid', name: 'Courtyard', x: 59.0, y: 50.6 },
    { key: 'Mid Doors', group: 'Mid', name: 'Doors', x: 62.4, y: 63.1 },
    { key: 'Mid Window', group: 'Mid', name: 'Window', x: 67.6, y: 49.6 },
  ],
  bind: [
    { key: 'A Bath', group: 'A', name: 'Bath', x: 83.9, y: 43.0 },
    { key: 'A Cubby', group: 'A', name: 'Cubby', x: 58.7, y: 46.0 },
    { key: 'A Exit', group: 'A', name: 'Exit', x: 92.4, y: 52.2 },
    { key: 'A Lamps', group: 'A', name: 'Lamps', x: 58.2, y: 33.9 },
    { key: 'A Link', group: 'A', name: 'Link', x: 51.8, y: 59.2 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 76.3, y: 60.7 },
    { key: 'A Short', group: 'A', name: 'Short', x: 62.4, y: 49.7 },
    { key: 'A Site', group: 'A', name: 'Site', x: 73.4, y: 33.3 },
    { key: 'A Teleporter', group: 'A', name: 'Teleporter', x: 60.6, y: 41.1 },
    { key: 'A Tower', group: 'A', name: 'Tower', x: 72.8, y: 20.8 },
    { key: 'Atk Cave', group: 'Atk', name: 'Cave', x: 59.2, y: 73.6 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 58.2, y: 95.8 },
    { key: 'B Elbow', group: 'B', name: 'Elbow', x: 15.8, y: 30.6 },
    { key: 'B Exit', group: 'B', name: 'Exit', x: 47.3, y: 44.1 },
    { key: 'B Fountain', group: 'B', name: 'Fountain', x: 25.9, y: 62.9 },
    { key: 'B Garden', group: 'B', name: 'Garden', x: 24.7, y: 42.8 },
    { key: 'B Hall', group: 'B', name: 'Hall', x: 28.5, y: 20.2 },
    { key: 'B Link', group: 'B', name: 'Link', x: 42.2, y: 59.2 },
    { key: 'B Long', group: 'B', name: 'Long', x: 19.3, y: 51.5 },
    { key: 'B Short', group: 'B', name: 'Short', x: 39.7, y: 53.0 },
    { key: 'B Site', group: 'B', name: 'Site', x: 29.2, y: 31.2 },
    { key: 'B Teleporter', group: 'B', name: 'Teleporter', x: 15.1, y: 43.5 },
    { key: 'B Window', group: 'B', name: 'Window', x: 32.3, y: 44.7 },
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 51.7, y: 10.4 },
  ],
  split: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 14.3, y: 53.0 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 84.7, y: 54.9 },
    { key: 'A Back', group: 'A', name: 'Back', x: 22.9, y: 12.5 },
    { key: 'A Site', group: 'A', name: 'Site', x: 31.5, y: 18.4 },
    { key: 'A Rafters', group: 'A', name: 'Rafters', x: 35.4, y: 27.4 },
    { key: 'A Screens', group: 'A', name: 'Screens', x: 15.0, y: 25.7 },
    { key: 'A Tower', group: 'A', name: 'Tower', x: 31.6, y: 33.6 },
    { key: 'A Ramps', group: 'A', name: 'Ramps', x: 47.2, y: 36.0 },
    { key: 'A Main', group: 'A', name: 'Main', x: 49.2, y: 20.8 },
    { key: 'A Sewer', group: 'A', name: 'Sewer', x: 65.8, y: 31.8 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 65.0, y: 16.6 },
    { key: 'Mid Mail', group: 'Mid', name: 'Mail', x: 46.7, y: 60.7 },
    { key: 'Mid Vent', group: 'Mid', name: 'Vent', x: 42.6, y: 45.1 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 48.4, y: 54.0 },
    { key: 'Mid Bottom', group: 'Mid', name: 'Bottom', x: 61.6, y: 54.8 },
    { key: 'B Site', group: 'B', name: 'Site', x: 35.4, y: 86.7 },
    { key: 'B Tower', group: 'B', name: 'Tower', x: 43.0, y: 68.4 },
    { key: 'B Rafters', group: 'B', name: 'Rafters', x: 36.9, y: 74.7 },
    { key: 'B Stairs', group: 'B', name: 'Stairs', x: 31.5, y: 61.5 },
    { key: 'B Alley', group: 'B', name: 'Alley', x: 21.3, y: 78.8 },
    { key: 'B Back', group: 'B', name: 'Back', x: 26.4, y: 94.0 },
    { key: 'B Link', group: 'B', name: 'Link', x: 65.7, y: 70.0 },
    { key: 'B Garage', group: 'B', name: 'Garage', x: 54.2, y: 86.8 },
    { key: 'B Lobby', group: 'B', name: 'Lobby', x: 68.7, y: 79.7 },
  ],
  lotus: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 57.7, y: 22.0 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 51.1, y: 81.7 },
    { key: 'A Site', group: 'A', name: 'Site', x: 85.5, y: 36.1 },
    { key: 'A Top', group: 'A', name: 'Top', x: 81.8, y: 25.1 },
    { key: 'A Drop', group: 'A', name: 'Drop', x: 89.3, y: 23.3 },
    { key: 'A Hut', group: 'A', name: 'Hut', x: 85.5, y: 34.8 },
    { key: 'A Stairs', group: 'A', name: 'Stairs', x: 73.3, y: 32.3 },
    { key: 'A Tree', group: 'A', name: 'Tree', x: 85.5, y: 47.5 },
    { key: 'A Link', group: 'A', name: 'Link', x: 60.5, y: 48.5 },
    { key: 'A Door', group: 'A', name: 'Door', x: 82.9, y: 51.4 },
    { key: 'A Main', group: 'A', name: 'Main', x: 75.4, y: 53.7 },
    { key: 'A Rubble', group: 'A', name: 'Rubble', x: 80.9, y: 60.1 },
    { key: 'A Root', group: 'A', name: 'Root', x: 69.2, y: 60.1 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 66.6, y: 72.4 },
    { key: 'B Site', group: 'B', name: 'Site', x: 50.3, y: 45.9 },
    { key: 'B Upper', group: 'B', name: 'Upper', x: 56.4, y: 36.5 },
    { key: 'B Main', group: 'B', name: 'Main', x: 45.1, y: 56.7 },
    { key: 'B Pillars', group: 'B', name: 'Pillars', x: 50.3, y: 66.1 },
    { key: 'C Site', group: 'C', name: 'Site', x: 14.8, y: 43.7 },
    { key: 'C Gravel', group: 'C', name: 'Gravel', x: 32.9, y: 27.4 },
    { key: 'C Hall', group: 'C', name: 'Hall', x: 14.8, y: 34.9 },
    { key: 'C Link', group: 'C', name: 'Link', x: 35.6, y: 37.7 },
    { key: 'C Waterfall', group: 'C', name: 'Waterfall', x: 31.1, y: 43.4 },
    { key: 'C Door', group: 'C', name: 'Door', x: 32.9, y: 57.1 },
    { key: 'C Bend', group: 'C', name: 'Bend', x: 7.5, y: 51.0 },
    { key: 'C Main', group: 'C', name: 'Main', x: 22.8, y: 53.5 },
    { key: 'C Mound', group: 'C', name: 'Mound', x: 34.1, y: 64.0 },
    { key: 'C Lobby', group: 'C', name: 'Lobby', x: 34.1, y: 81.7 },
  ],
  sunset: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 34.5, y: 21.9 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 46.9, y: 98.6 },
    { key: 'A Site', group: 'A', name: 'Site', x: 75.0, y: 43.8 },
    { key: 'A Alley', group: 'A', name: 'Alley', x: 78.1, y: 25.0 },
    { key: 'A Link', group: 'A', name: 'Link', x: 73.4, y: 34.4 },
    { key: 'A Elbow', group: 'A', name: 'Elbow', x: 82.8, y: 50.0 },
    { key: 'A Main', group: 'A', name: 'Main', x: 67.2, y: 54.7 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 65.6, y: 65.6 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 34.4, y: 36.0 },
    { key: 'Mid Courtyard', group: 'Mid', name: 'Courtyard', x: 40.6, y: 56.2 },
    { key: 'Mid Tiles', group: 'Mid', name: 'Tiles', x: 53.1, y: 65.6 },
    { key: 'Mid Bottom', group: 'Mid', name: 'Bottom', x: 34.2, y: 65.6 },
    { key: 'B Site', group: 'B', name: 'Site', x: 4.4, y: 56.2 },
    { key: 'B Boba', group: 'B', name: 'Boba', x: 12.6, y: 34.4 },
    { key: 'B Market', group: 'B', name: 'Market', x: 23.5, y: 53.1 },
    { key: 'B Main', group: 'B', name: 'Main', x: 5.9, y: 67.2 },
    { key: 'B Lobby', group: 'B', name: 'Lobby', x: 29.7, y: 78.1 },
  ],
  icebox: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 97.0, y: 57.5 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 14.0, y: 58.7 },
    { key: 'A Site', group: 'A', name: 'Site', x: 69.1, y: 76.5 },
    { key: 'A Rafters', group: 'A', name: 'Rafters', x: 76.6, y: 76.9 },
    { key: 'A Screen', group: 'A', name: 'Screen', x: 70.0, y: 67.2 },
    { key: 'A Nest', group: 'A', name: 'Nest', x: 52.5, y: 78.3 },
    { key: 'A Pipes', group: 'A', name: 'Pipes', x: 49.3, y: 74.7 },
    { key: 'A Belt', group: 'A', name: 'Belt', x: 39.9, y: 82.3 },
    { key: 'Mid Boiler', group: 'Mid', name: 'Boiler', x: 67.1, y: 54.8 },
    { key: 'Mid Pallet', group: 'Mid', name: 'Pallet', x: 58.8, y: 62.5 },
    { key: 'Mid Blue', group: 'Mid', name: 'Blue', x: 53.0, y: 50.8 },
    { key: 'B Site', group: 'B', name: 'Site', x: 64.6, y: 18.0 },
    { key: 'B Snowman', group: 'B', name: 'Snowman', x: 74.5, y: 14.3 },
    { key: 'B Back', group: 'B', name: 'Back', x: 76.8, y: 28.7 },
    { key: 'B Hall', group: 'B', name: 'Hall', x: 68.0, y: 28.3 },
    { key: 'B Fence', group: 'B', name: 'Fence', x: 71.9, y: 27.9 },
    { key: 'B Hut', group: 'B', name: 'Hut', x: 77.7, y: 40.7 },
    { key: 'B Kitchen', group: 'B', name: 'Kitchen', x: 70.5, y: 46.5 },
    { key: 'B Snow Pile', group: 'B', name: 'Snow Pile', x: 64.0, y: 43.2 },
    { key: 'B Orange', group: 'B', name: 'Orange', x: 58.3, y: 35.0 },
    { key: 'B Tube', group: 'B', name: 'Tube', x: 55.2, y: 47.0 },
    { key: 'B Yellow', group: 'B', name: 'Yellow', x: 45.8, y: 15.7 },
    { key: 'B Cubby', group: 'B', name: 'Cubby', x: 39.0, y: 22.9 },
    { key: 'B Green', group: 'B', name: 'Green', x: 41.0, y: 33.7 },
    { key: 'B Garage', group: 'B', name: 'Garage', x: 35.8, y: 39.5 },
  ],
  pearl: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 51.0, y: 5.1 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 43.4, y: 95.9 },
    { key: 'A Site', group: 'A', name: 'Site', x: 91.5, y: 40.0 },
    { key: 'A Flowers', group: 'A', name: 'Flowers', x: 67.6, y: 19.3 },
    { key: 'A Secret', group: 'A', name: 'Secret', x: 77.9, y: 10.0 },
    { key: 'A Dugout', group: 'A', name: 'Dugout', x: 93.7, y: 31.8 },
    { key: 'A Link', group: 'A', name: 'Link', x: 77.6, y: 44.4 },
    { key: 'A Art', group: 'A', name: 'Art', x: 74.6, y: 56.0 },
    { key: 'A Main', group: 'A', name: 'Main', x: 77.9, y: 41.9 },
    { key: 'A Restaurant', group: 'A', name: 'Restaurant', x: 70.0, y: 57.0 },
    { key: 'Def Water', group: 'Def', name: 'Water', x: 62.1, y: 30.7 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 53.7, y: 75.4 },
    { key: 'Mid Connector', group: 'Mid', name: 'Connector', x: 62.1, y: 44.4 },
    { key: 'Mid Doors', group: 'Mid', name: 'Doors', x: 52.7, y: 54.9 },
    { key: 'Mid Plaza', group: 'Mid', name: 'Plaza', x: 45.5, y: 70.2 },
    { key: 'Def Records', group: 'Def', name: 'Records', x: 36.6, y: 21.6 },
    { key: 'B Site', group: 'B', name: 'Site', x: 25.8, y: 46.4 },
    { key: 'B Tower', group: 'B', name: 'Tower', x: 25.8, y: 25.0 },
    { key: 'B Hall', group: 'B', name: 'Hall', x: 9.4, y: 33.1 },
    { key: 'B Tunnel', group: 'B', name: 'Tunnel', x: 31.2, y: 21.6 },
    { key: 'B Screen', group: 'B', name: 'Screen', x: 9.0, y: 42.8 },
    { key: 'B Link', group: 'B', name: 'Link', x: 43.4, y: 56.5 },
    { key: 'B Main', group: 'B', name: 'Main', x: 13.9, y: 60.0 },
    { key: 'B Ramp', group: 'B', name: 'Ramp', x: 18.4, y: 78.0 },
    { key: 'B Club', group: 'B', name: 'Club', x: 36.7, y: 85.4 },
  ],
  breeze: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 71.2, y: 21.0 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 43.4, y: 87.3 },
    { key: 'A Site', group: 'A', name: 'Site', x: 90.8, y: 49.5 },
    { key: 'A Bridge', group: 'A', name: 'Bridge', x: 71.2, y: 24.5 },
    { key: 'A Ramp', group: 'A', name: 'Ramp', x: 65.6, y: 32.2 },
    { key: 'A Pyramids', group: 'A', name: 'Pyramids', x: 84.7, y: 46.9 },
    { key: 'A Shop', group: 'A', name: 'Shop', x: 76.3, y: 68.3 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 70.3, y: 92.1 },
    { key: 'Mid Nest', group: 'Mid', name: 'Nest', x: 48.4, y: 22.8 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 50.2, y: 40.1 },
    { key: 'Mid Wood Doors', group: 'Mid', name: 'Wood Doors', x: 64.4, y: 49.5 },
    { key: 'Mid Hall', group: 'Mid', name: 'Hall', x: 63.9, y: 53.5 },
    { key: 'Mid Pillar', group: 'Mid', name: 'Pillar', x: 49.8, y: 54.1 },
    { key: 'Mid Cannon', group: 'Mid', name: 'Cannon', x: 33.6, y: 63.0 },
    { key: 'Mid Bottom', group: 'Mid', name: 'Bottom', x: 49.8, y: 72.3 },
    { key: 'B Site', group: 'B', name: 'Site', x: 7.0, y: 38.2 },
    { key: 'B Back', group: 'B', name: 'Back', x: 6.8, y: 30.5 },
    { key: 'B Wall', group: 'B', name: 'Wall', x: 25.5, y: 23.5 },
    { key: 'Def Arches', group: 'Def', name: 'Arches', x: 37.4, y: 17.5 },
    { key: 'B Tunnel', group: 'B', name: 'Tunnel', x: 36.4, y: 38.2 },
    { key: 'B Elbow', group: 'B', name: 'Elbow', x: 26.2, y: 50.6 },
    { key: 'B Main', group: 'B', name: 'Main', x: 15.4, y: 58.5 },
    { key: 'B Window', group: 'B', name: 'Window', x: 17.3, y: 67.7 },
  ],
  fracture: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 50.4, y: 44.2 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 48.3, y: 81.7 },
    { key: 'Atk Bridge', group: 'Atk', name: 'Bridge', x: 49.8, y: 12.6 },
    { key: 'A Site', group: 'A', name: 'Site', x: 82.0, y: 52.2 },
    { key: 'A Link', group: 'A', name: 'Link', x: 65.9, y: 48.7 },
    { key: 'A Rope', group: 'A', name: 'Rope', x: 63.9, y: 63.8 },
    { key: 'A Drop', group: 'A', name: 'Drop', x: 77.7, y: 43.0 },
    { key: 'A Dish', group: 'A', name: 'Dish', x: 66.6, y: 27.5 },
    { key: 'A Gate', group: 'A', name: 'Gate', x: 67.9, y: 14.5 },
    { key: 'A Main', group: 'A', name: 'Main', x: 82.6, y: 69.7 },
    { key: 'A Door', group: 'A', name: 'Door', x: 70.8, y: 70.3 },
    { key: 'A Hall', group: 'A', name: 'Hall', x: 71.7, y: 76.1 },
    { key: 'B Site', group: 'B', name: 'Site', x: 9.3, y: 51.8 },
    { key: 'B Link', group: 'B', name: 'Link', x: 34.3, y: 43.8 },
    { key: 'B Canteen', group: 'B', name: 'Canteen', x: 31.2, y: 60.1 },
    { key: 'B Generator', group: 'B', name: 'Generator', x: 29.3, y: 50.4 },
    { key: 'B Tower', group: 'B', name: 'Tower', x: 12.0, y: 44.2 },
    { key: 'B Arcade', group: 'B', name: 'Arcade', x: 23.1, y: 36.2 },
    { key: 'B Bench', group: 'B', name: 'Bench', x: 33.1, y: 26.1 },
    { key: 'B Tunnel', group: 'B', name: 'Tunnel', x: 24.0, y: 57.9 },
    { key: 'B Main', group: 'B', name: 'Main', x: 14.0, y: 69.0 },
    { key: 'B Tree', group: 'B', name: 'Tree', x: 23.6, y: 76.9 },
  ],
  abyss: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 7.3, y: 42.3 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 90.1, y: 42.3 },
    { key: 'A Site', group: 'A', name: 'Site', x: 48.4, y: 15.2 },
    { key: 'A Secret', group: 'A', name: 'Secret', x: 18.8, y: 19.4 },
    { key: 'A Security', group: 'A', name: 'Security', x: 25.9, y: 10.3 },
    { key: 'A Tower', group: 'A', name: 'Tower', x: 49.0, y: 25.5 },
    { key: 'A Bridge', group: 'A', name: 'Bridge', x: 47.0, y: 3.8 },
    { key: 'A Link', group: 'A', name: 'Link', x: 30.2, y: 27.3 },
    { key: 'A Vent', group: 'A', name: 'Vent', x: 47.4, y: 36.2 },
    { key: 'A Main', group: 'A', name: 'Main', x: 63.4, y: 19.2 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 77.5, y: 23.7 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 30.8, y: 43.7 },
    { key: 'Mid Library', group: 'Mid', name: 'Library', x: 45.1, y: 52.6 },
    { key: 'Mid Catwalk', group: 'Mid', name: 'Catwalk', x: 54.3, y: 45.1 },
    { key: 'Mid Bottom', group: 'Mid', name: 'Bottom', x: 54.7, y: 53.2 },
    { key: 'Mid Bend', group: 'Mid', name: 'Bend', x: 58.7, y: 63.8 },
    { key: 'B Site', group: 'B', name: 'Site', x: 40.5, y: 85.8 },
    { key: 'B Tower', group: 'B', name: 'Tower', x: 29.8, y: 81.8 },
    { key: 'B Link', group: 'B', name: 'Link', x: 31.0, y: 66.2 },
    { key: 'B Main', group: 'B', name: 'Main', x: 62.4, y: 86.0 },
    { key: 'B Nest', group: 'B', name: 'Nest', x: 67.4, y: 90.3 },
    { key: 'B Lobby', group: 'B', name: 'Lobby', x: 82.6, y: 79.6 },
    { key: 'B Danger', group: 'B', name: 'Danger', x: 55.7, y: 97.4 },
  ],
  corrode: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 12.4, y: 49.9 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 92.3, y: 50.2 },
    { key: 'A Site', group: 'A', name: 'Site', x: 39.8, y: 25.8 },
    { key: 'A Crane', group: 'A', name: 'Crane', x: 24.3, y: 20.3 },
    { key: 'A Elbow', group: 'A', name: 'Elbow', x: 38.1, y: 10.9 },
    { key: 'A Link', group: 'A', name: 'Link', x: 45.3, y: 37.5 },
    { key: 'A Pocket', group: 'A', name: 'Pocket', x: 47.0, y: 10.9 },
    { key: 'A Yard', group: 'A', name: 'Yard', x: 47.0, y: 19.7 },
    { key: 'A Main', group: 'A', name: 'Main', x: 61.2, y: 8.5 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 70.8, y: 19.7 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 39.8, y: 49.1 },
    { key: 'Mid Window', group: 'Mid', name: 'Window', x: 30.9, y: 49.1 },
    { key: 'Mid Stairs', group: 'Mid', name: 'Stairs', x: 42.3, y: 49.1 },
    { key: 'Mid Bottom', group: 'Mid', name: 'Bottom', x: 53.8, y: 49.1 },
    { key: 'B Site', group: 'B', name: 'Site', x: 44.4, y: 69.0 },
    { key: 'B Tower', group: 'B', name: 'Tower', x: 32.1, y: 74.6 },
    { key: 'B Arch', group: 'B', name: 'Arch', x: 21.8, y: 71.7 },
    { key: 'B Elbow', group: 'B', name: 'Elbow', x: 32.1, y: 89.1 },
    { key: 'B Link', group: 'B', name: 'Link', x: 39.8, y: 59.0 },
    { key: 'B Main', group: 'B', name: 'Main', x: 57.9, y: 69.0 },
    { key: 'B Lobby', group: 'B', name: 'Lobby', x: 72.0, y: 61.7 },
  ],
  summit: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 51.1, y: 7.3 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 4.0, y: 89.6 },
    { key: 'A Site', group: 'A', name: 'Site', x: 91.7, y: 40.3 },
    { key: 'A Art', group: 'A', name: 'Art', x: 79.2, y: 26.5 },
    { key: 'A Cave', group: 'A', name: 'Cave', x: 95.7, y: 26.5 },
    { key: 'A Hall', group: 'A', name: 'Hall', x: 69.2, y: 26.5 },
    { key: 'A Link', group: 'A', name: 'Link', x: 65.1, y: 36.0 },
    { key: 'A Garden', group: 'A', name: 'Garden', x: 79.2, y: 40.3 },
    { key: 'A Main', group: 'A', name: 'Main', x: 69.4, y: 56.6 },
    { key: 'A Lobby', group: 'A', name: 'Lobby', x: 69.4, y: 74.1 },
    { key: 'Mid Window', group: 'Mid', name: 'Window', x: 48.4, y: 32.6 },
    { key: 'Mid Fountain', group: 'Mid', name: 'Fountain', x: 51.1, y: 55.3 },
    { key: 'Mid Bend', group: 'Mid', name: 'Bend', x: 63.6, y: 49.3 },
    { key: 'Mid Top', group: 'Mid', name: 'Top', x: 53.7, y: 67.7 },
    { key: 'Mid Bottom', group: 'Mid', name: 'Bottom', x: 48.4, y: 41.6 },
    { key: 'Mid Tiles', group: 'Mid', name: 'Tiles', x: 36.5, y: 60.7 },
    { key: 'B Site', group: 'B', name: 'Site', x: 15.1, y: 33.8 },
    { key: 'B Tower', group: 'B', name: 'Tower', x: 15.6, y: 21.6 },
    { key: 'B Gym', group: 'B', name: 'Gym', x: 28.0, y: 19.0 },
    { key: 'B Drop', group: 'B', name: 'Drop', x: 5.3, y: 24.0 },
    { key: 'B Trophy', group: 'B', name: 'Trophy', x: 32.3, y: 29.8 },
    { key: 'B Link', group: 'B', name: 'Link', x: 33.1, y: 41.6 },
    { key: 'B Main', group: 'B', name: 'Main', x: 18.6, y: 49.1 },
    { key: 'B Lobby', group: 'B', name: 'Lobby', x: 28.9, y: 59.5 },
  ],
  district: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 50, y: 12 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 50, y: 88 },
    { key: 'Mid Street', group: 'Mid', name: 'Street', x: 50, y: 50 },
    { key: 'Left Alley', group: 'TDM', name: 'Left Alley', x: 22, y: 50 },
    { key: 'Right Arcade', group: 'TDM', name: 'Right Arcade', x: 78, y: 50 },
  ],
  kasbah: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 50, y: 12 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 50, y: 88 },
    { key: 'Mid Plaza', group: 'Mid', name: 'Plaza', x: 50, y: 50 },
    { key: 'Left Ramp', group: 'TDM', name: 'Left Ramp', x: 22, y: 50 },
    { key: 'Right Arch', group: 'TDM', name: 'Right Arch', x: 78, y: 50 },
  ],
  drift: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 50, y: 12 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 50, y: 88 },
    { key: 'Mid Lane', group: 'Mid', name: 'Lane', x: 50, y: 50 },
    { key: 'Left Bridge', group: 'TDM', name: 'Left Bridge', x: 22, y: 50 },
    { key: 'Right Market', group: 'TDM', name: 'Right Market', x: 78, y: 50 },
  ],
  glitch: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 50, y: 12 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 50, y: 88 },
    { key: 'Mid Arena', group: 'Mid', name: 'Arena', x: 50, y: 50 },
    { key: 'Left Zone', group: 'TDM', name: 'Left Zone', x: 22, y: 50 },
    { key: 'Right Zone', group: 'TDM', name: 'Right Zone', x: 78, y: 50 },
  ],
  piazza: [
    { key: 'Def Spawn', group: 'Def', name: 'Spawn', x: 50, y: 12 },
    { key: 'Atk Spawn', group: 'Atk', name: 'Spawn', x: 50, y: 88 },
    { key: 'Mid Piazza', group: 'Mid', name: 'Piazza', x: 50, y: 50 },
    { key: 'Left Arch', group: 'TDM', name: 'Left Arch', x: 22, y: 50 },
    { key: 'Right Cafe', group: 'TDM', name: 'Right Cafe', x: 78, y: 50 },
  ],
};

export const MAP_FEATURES_TH: Record<string, string> = {
  ascent: 'ประตูปิดไซท์ได้ · Mid เปิดกว้างควบคุมจังหวะเกม',
  haven: '3 ไซท์ (A/B/C) · ต้องหมุนทีมและอ่านข่าวไว',
  bind: 'ไม่มี Mid · มีประตูวาร์ป 2 จุดสลับไซท์เร็ว',
  split: 'Mid สูงชัน · คุม Heaven เพื่อเปิดทางเข้าไซท์',
  lotus: '3 ไซท์ · ประตูหมุนและกำแพงทำลายได้',
  sunset: 'Mid คอนโทรลสำคัญ · Market เชื่อม B เร็ว',
  icebox: 'แนวตั้งเยอะ · ซิปไลน์และการวาง Spike หลากหลาย',
  breeze: 'พื้นที่กว้างมาก · ดวลระยะไกลและม่าน Viper สำคัญ',
  pearl: 'ไม่มีกิมมิกพิเศษ · เน้นคุม Mid และ Post-plant B Long',
  fracture: 'ฝั่งบุกโอบได้ 2 ด้าน · ฝั่งรับต้องชิงพื้นที่เชิงรุก',
  abyss: 'ไม่มีขอบเขตตกเหวตาย · กระโดดอ้อมและคุม Mid',
  corrode: '2 ไซท์ยุทธวิธี · มี Mid Window/Stairs เชื่อม A-B เร็ว',
  summit: '2 ไซท์ · มีโซน B Drop/Trophy และ Mid Fountain',
  district: 'Team Deathmatch · ตรอกเมืองปะทะระยะกลาง-ใกล้',
  kasbah: 'Team Deathmatch · ลานป้อมปราการสลับมุมสูง',
  drift: 'Team Deathmatch · ทางยาวตรงกลางวัดคมระยะไกล',
  glitch: 'Team Deathmatch · อารีน่า 2 โซนสลับสภาพแวดล้อม',
  piazza: 'Team Deathmatch · จัตุรัสเปิดกว้างดวลปืนเร็ว',
};

export const FALLBACK_MAPS: ValorantMap[] = [
  {
    id: 'ascent',
    uuid: '7eaecc1b-4337-bbf6-6ab9-04b8f06b3319',
    name: 'Ascent',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.ascent,
    callouts: FALLBACK_CALLOUTS.ascent,
    fallbackGeometry: {
      defenderSpawn: DEFAULT_DEF_SPAWN,
      attackerSpawn: DEFAULT_ATK_SPAWN,
      sites: [
        { x: 50, y: 150, w: 180, h: 160, label: 'A' },
        { x: 380, y: 150, w: 180, h: 160, label: 'B' },
      ],
      floors: [
        { x: 80, y: 300, w: 70, h: 230 },
        { x: 80, y: 480, w: 160, h: 50 },
        { x: 260, y: 98, w: 80, h: 404 },
        { x: 450, y: 300, w: 70, h: 230 },
        { x: 360, y: 480, w: 160, h: 50 },
        { x: 220, y: 240, w: 50, h: 44 },
        { x: 330, y: 262, w: 60, h: 44 },
        { x: 140, y: 60, w: 40, h: 100 },
        { x: 140, y: 60, w: 100, h: 40 },
        { x: 420, y: 60, w: 40, h: 100 },
        { x: 360, y: 60, w: 100, h: 40 },
      ],
      callouts: [
        { x: 115, y: 420, text: 'A MAIN' },
        { x: 485, y: 420, text: 'B MAIN' },
        { x: 300, y: 380, text: 'MID' },
        { x: 300, y: 160, text: 'MARKET' },
      ],
    },
  },
  {
    id: 'haven',
    uuid: '2bee0dc9-4ffe-519b-1cbd-7fbe763a6047',
    name: 'Haven',
    category: 'standard',
    sites: ['A', 'B', 'C'],
    feature: MAP_FEATURES_TH.haven,
    callouts: FALLBACK_CALLOUTS.haven,
    fallbackGeometry: {
      defenderSpawn: DEFAULT_DEF_SPAWN,
      attackerSpawn: DEFAULT_ATK_SPAWN,
      sites: [
        { x: 40, y: 140, w: 150, h: 150, label: 'A' },
        { x: 240, y: 220, w: 120, h: 120, label: 'B' },
        { x: 420, y: 140, w: 150, h: 150, label: 'C' },
      ],
      floors: [
        { x: 80, y: 290, w: 60, h: 240 },
        { x: 80, y: 480, w: 160, h: 50 },
        { x: 470, y: 290, w: 60, h: 240 },
        { x: 360, y: 480, w: 170, h: 50 },
        { x: 270, y: 340, w: 60, h: 162 },
        { x: 270, y: 98, w: 60, h: 122 },
        { x: 100, y: 60, w: 40, h: 80 },
        { x: 100, y: 60, w: 130, h: 40 },
        { x: 470, y: 60, w: 40, h: 80 },
        { x: 370, y: 60, w: 140, h: 40 },
        { x: 330, y: 400, w: 140, h: 40 },
        { x: 140, y: 400, w: 130, h: 40 },
      ],
      callouts: [
        { x: 110, y: 360, text: 'A LONG' },
        { x: 500, y: 360, text: 'C LONG' },
        { x: 400, y: 423, text: 'GARAGE' },
        { x: 300, y: 470, text: 'MID' },
      ],
    },
  },
  {
    id: 'bind',
    uuid: '2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba',
    name: 'Bind',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.bind,
    callouts: FALLBACK_CALLOUTS.bind,
    fallbackGeometry: {
      defenderSpawn: DEFAULT_DEF_SPAWN,
      attackerSpawn: DEFAULT_ATK_SPAWN,
      sites: [
        { x: 50, y: 140, w: 170, h: 150, label: 'A' },
        { x: 380, y: 140, w: 170, h: 170, label: 'B' },
      ],
      floors: [
        { x: 90, y: 290, w: 60, h: 240 },
        { x: 90, y: 480, w: 150, h: 50 },
        { x: 450, y: 310, w: 60, h: 220 },
        { x: 360, y: 480, w: 150, h: 50 },
        { x: 240, y: 380, w: 120, h: 122 },
        { x: 150, y: 400, w: 90, h: 50 },
        { x: 360, y: 400, w: 90, h: 50 },
        { x: 250, y: 130, w: 100, h: 60 },
        { x: 220, y: 145, w: 30, h: 30 },
        { x: 120, y: 60, w: 40, h: 80 },
        { x: 120, y: 60, w: 110, h: 40 },
        { x: 440, y: 60, w: 40, h: 80 },
        { x: 370, y: 60, w: 110, h: 40 },
      ],
      callouts: [
        { x: 120, y: 360, text: 'A SHORT' },
        { x: 480, y: 370, text: 'B LONG' },
        { x: 300, y: 395, text: 'LOBBY' },
        { x: 300, y: 205, text: 'TELEPORT' },
      ],
      teleporters: { from: { x: 300, y: 450 }, to: { x: 300, y: 160 } },
    },
  },
  {
    id: 'split',
    uuid: 'd960549e-485c-e861-8d71-aa9d1aed12a2',
    name: 'Split',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.split,
    callouts: FALLBACK_CALLOUTS.split,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'lotus',
    uuid: '2fe4ed3a-450a-948b-6d6b-e89a78e680a9',
    name: 'Lotus',
    category: 'standard',
    sites: ['A', 'B', 'C'],
    feature: MAP_FEATURES_TH.lotus,
    callouts: FALLBACK_CALLOUTS.lotus,
    fallbackGeometry: GENERIC_3SITE_GEOMETRY,
  },
  {
    id: 'sunset',
    uuid: '92584fbe-486a-b1b2-9faa-39b0f486b498',
    name: 'Sunset',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.sunset,
    callouts: FALLBACK_CALLOUTS.sunset,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'icebox',
    uuid: 'e2ad5c54-4114-a870-9641-8ea21279579a',
    name: 'Icebox',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.icebox,
    callouts: FALLBACK_CALLOUTS.icebox,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'pearl',
    uuid: 'fd267378-4d1d-484f-ff52-77821ed10dc2',
    name: 'Pearl',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.pearl,
    callouts: FALLBACK_CALLOUTS.pearl,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'breeze',
    uuid: '2fb9a4fd-47b8-4e7d-a969-74b4046ebd53',
    name: 'Breeze',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.breeze,
    callouts: FALLBACK_CALLOUTS.breeze,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'fracture',
    uuid: 'b529448b-4d60-346e-e89e-00a4c527a405',
    name: 'Fracture',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.fracture,
    callouts: FALLBACK_CALLOUTS.fracture,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'abyss',
    uuid: '224b0a95-48b9-f703-1bd8-67aca101a61f',
    name: 'Abyss',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.abyss,
    callouts: FALLBACK_CALLOUTS.abyss,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'corrode',
    uuid: '1c18ab1f-420d-0d8b-71d0-77ad3c439115',
    name: 'Corrode',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.corrode,
    callouts: FALLBACK_CALLOUTS.corrode,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'summit',
    uuid: '756da597-416b-c0f2-f47b-afbdf28670bc',
    name: 'Summit',
    category: 'standard',
    sites: ['A', 'B'],
    feature: MAP_FEATURES_TH.summit,
    callouts: FALLBACK_CALLOUTS.summit,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'district',
    uuid: '690b3ed2-4dff-945b-8223-6da834e30d24',
    name: 'District',
    category: 'tdm',
    sites: ['TDM'],
    feature: MAP_FEATURES_TH.district,
    callouts: FALLBACK_CALLOUTS.district,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'kasbah',
    uuid: '12452a9d-48c3-0b02-e7eb-0381c3520404',
    name: 'Kasbah',
    category: 'tdm',
    sites: ['TDM'],
    feature: MAP_FEATURES_TH.kasbah,
    callouts: FALLBACK_CALLOUTS.kasbah,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'drift',
    uuid: '2c09d728-42d5-30d8-43dc-96a05cc7ee9d',
    name: 'Drift',
    category: 'tdm',
    sites: ['TDM'],
    feature: MAP_FEATURES_TH.drift,
    callouts: FALLBACK_CALLOUTS.drift,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'glitch',
    uuid: 'd6336a5a-428f-c591-98db-c8a291159134',
    name: 'Glitch',
    category: 'tdm',
    sites: ['TDM'],
    feature: MAP_FEATURES_TH.glitch,
    callouts: FALLBACK_CALLOUTS.glitch,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
  {
    id: 'piazza',
    uuid: 'de28aa9b-4cbe-1003-320e-6cb3ec309557',
    name: 'Piazza',
    category: 'tdm',
    sites: ['TDM'],
    feature: MAP_FEATURES_TH.piazza,
    callouts: FALLBACK_CALLOUTS.piazza,
    fallbackGeometry: GENERIC_2SITE_GEOMETRY,
  },
];

export const MAP_TIPS: Record<string, Record<Side, string[]>> = {
  ascent: {
    attack: [
      'ยึด Mid Catwalk หรือ Market ก่อน เพื่อตัดการหมุนของฝั่งรับระหว่าง A และ B',
      'ใช้ควันปิด Heaven (Rafters) และ Door/Tree ก่อนพุ่งเข้าไซท์ A',
      'เก็บยูทิลิตี้ Molly / Shock Dart ไว้ถ่วงเวลาการรีเทคหลังวาง Spike',
    ],
    defense: [
      'กดปิดประตูเหล็กเมื่อถูกบุกหนัก เพื่อบังคับให้ศัตรูต้องยิงเปิดประตูและเสียเวลา',
      'วาง Sentinel (Cypher/Killjoy) คุม B Main ป้องกันการ Rush เร็ว',
      'ส่ง Initiator เช็คข้อมูล Mid ช่วงต้นรอบเพื่อรู้ทิศทางเกมบุกทันที',
    ],
  },
  haven: {
    attack: [
      'ทำเสียงหลอกไซท์หนึ่งแล้วหมุนเร็วไปอีกไซท์ เพราะฝั่งรับต้องกระจายกันถึง 3 ไซท์',
      'คุม Garage ให้ได้เพื่อเปิดทางกดดันทั้ง B และ C พร้อมกัน',
      'ใช้แฟลชหรือโดรนเปิด A Long ก่อนเข้าปะทะมุม A Tower',
    ],
    defense: [
      'จัดโครงสร้าง 1-3-1 หรือ 2-1-2 ให้ทุกไซท์มีคนคอยรายงานข้อมูล',
      'Controller ยืนโซนกลาง (B/Mid) เพื่อให้ปา Smoke ช่วยได้ทันทั้ง 3 ไซท์',
      'เมื่อเสียไซท์แล้วให้รวมกลุ่มรีเทคพร้อมกัน อย่าเดินเข้าไปตายทีละคน',
    ],
  },
  bind: {
    attack: [
      'ใช้ประตูวาร์ป (Teleporter) หลอกเสียงและสลับไซท์เมื่ออีกฝั่งส่งคนไปซ้อน',
      'ปา Smoke ปิด B Hall และ Elbow ก่อนโถมเข้าทาง Hookah (B Window)',
      'เข้า A Short และ A Bath พร้อมกัน 2 ทาง เพื่อไม่ให้ฝั่งรับเล็งดักทางเดียว',
    ],
    defense: [
      'ตั้งใจฟังเสียงประตูวาร์ปเพื่ออ่านการหมุนทีมของฝั่งบุกทันที',
      'วางกับดักและสกิลถ่วงเวลาที่ A Short และ B Window ซึ่งเป็นคอขวดแคบ',
      'เล่นแบบถอยหลังไซท์และเน้น Retake ร่วมกัน เพราะเส้นทางหมุนของฝั่งรับสั้น',
    ],
  },
  split: {
    attack: [
      'Mid Control คือหัวใจของ Split — ยึด Vent หรือ Mail เพื่อบีบ A Heaven หรือ B Heaven',
      'ปิดควันที่ A Ramps และ A Heaven ก่อนเข้าไซท์ A',
      'ใช้ Breacher/Flash เคลียร์มุม B Garage ก่อนลงไซท์ B',
    ],
    defense: [
      'ส่ง 2 คนคุม Mid/Vent อย่างแน่นหนา เพราะถ้าเสีย Mid จะเสียพื้นที่ Heaven ทั้งสองฝั่ง',
      'Sage/Cypher เหมาะมากสำหรับปิดทางเข้า B Main ที่แคบ',
      'ใช้มุมสูงจาก Rafters/Heaven ยิงกดดันคู่กับเพื่อนที่คอยดักมุมล่าง',
    ],
  },
  lotus: {
    attack: [
      'ชิงพื้นที่ A Rubble ตั้งแต่ต้นรอบด้วยยูทิลิตี้เพื่อคุมจังหวะเกม',
      'ใช้ประตูหมุนเชื่อม A-B และ B-C เพื่อหมุนไซท์เร็วหลังหลอกฝั่งรับ',
      'พังประตูลับที่ C Link เพื่อเปิดมุมยิงหลังไซท์ C',
    ],
    defense: [
      'ต้องสู้ชิงพื้นที่ A Main (Rubble) ช่วงต้นรอบ อย่าปล่อยให้ฝั่งบุกยืนคุมฟรี',
      'วาง Sentinel คุม C Mound หรือ B Main เพื่อดักการย่องเข้าเงียบ',
      'เตรียมยูทิลิตี้ Retake ไซท์ A เพราะเข้าได้หลายทาง',
    ],
  },
  sunset: {
    attack: [
      'คุม Mid Tiles และ Top Mid เพื่อแยกฝั่งรับและเจาะ Market เข้า B',
      'เคลียร์มุม A Elbow และ A Alley ก่อนเข้าวาง Spike ไซท์ A',
      'เล่น Post-plant B จาก B Main ด้วย Lineup หรือสกิลถ่วงเวลา',
    ],
    defense: [
      'คุม Mid Tiles ร่วมกับ Initiator เพื่อไม่ให้ฝั่งบุกเดินเข้า Market สบาย',
      'วางกับดักกัน B Main เพราะทางบุกตรงและเร็วมาก',
      'ซ้อนมุมยิง A Elbow + Site เพื่อแลกคิลได้เปรียบ',
    ],
  },
  icebox: {
    attack: [
      'ใช้ม่าน Viper/Harbor ตัดสายตามุมสูงที่ A Rafters และ A Screen ก่อนวาง Spike',
      'เช็คคนซ่อนที่ B Yellow และ B Snowman ด้วยโดรนก่อนเข้าไซท์ B',
      'ส่ง 1 คนป่วน Mid Tube / Kitchen เพื่อดึงตัวซ้อนของฝั่งรับ',
    ],
    defense: [
      'คุม Mid Boiler/Kitchen เพื่อไม่ให้ฝั่งบุกโอบหลังไซท์ A และ B ผ่านท่อ',
      'เล่นมุมยกระดับที่ A Rafters และ B Hut คู่กับสกิลหน่วงเวลา',
      'หากเสีย B Yellow ให้ถอยคุม Snowman รอเพื่อนหมุนมา Retake พร้อมกัน',
    ],
  },
  pearl: {
    attack: [
      'B Ramp ไป B Long เป็นจุดยิง Post-plant ที่ทรงพลัง — เคลียร์ B Tower ก่อนวาง Spike',
      'เจาะ Mid Plaza → Mid Doors เพื่อบีบ B Link หรือ A Art ได้ทั้ง 2 ไซท์',
      'ปา Smoke ปิด A Flowers และ A Secret ก่อนเข้าไซท์ A',
    ],
    defense: [
      'อย่าปล่อยให้ฝั่งบุกยึด B Main/Ramp ได้ฟรีโดยไม่เสียสกิล เพราะจะรีเทค B ยากมาก',
      'วาง Sentinel หรือ Controller คุม Mid Connector / A Art เพื่อตัดการ Split',
      'ใช้แฟลชสวนทางยาว B Long หรือ A Main เพื่อเก็บข้อมูลและชิงจังหวะ',
    ],
  },
  breeze: {
    attack: [
      'ม่าน Viper หรือ Harbor สำคัญมากสำหรับตัดมุมยิงกว้างใน A Site และ B Site',
      'ส่งคนเช็ค Mid Pillar → Mid Wood Doors เพื่อลอบเจาะ A Bridge หรือ B Elbow',
      'วาง Spike เปิด A Main หรือ B Main แล้วถอยเล่นระยะไกล',
    ],
    defense: [
      'คุม Mid Nest และ Mid Wood Doors ให้ดีเพื่อป้องกันการ Split เข้า A/B',
      'Operator มีประสิทธิภาพสูงมากทั้งที่ A Pyramids และ B Back',
      'รีบสกัดการเดินผ่าน B Tunnel หากอีกฝั่งพยายามหมุนไซท์เร็ว',
    ],
  },
  fracture: {
    attack: [
      'ใช้ Zipline ข้ามไปฝั่ง Dish / Arcade เพื่อบีบไซท์จาก 2 ด้านพร้อมกัน',
      'ปา Smoke ปิดมุมจาก Def Spawn และ A Link / B Link ก่อนลงไซท์',
      'ประสานจังหวะเข้า A Main + A Drop ให้พร้อมกันในวินาทีเดียว',
    ],
    defense: [
      'ห้ามนั่งรอรับในไซท์อย่างเดียว — ต้องดันชิงพื้นที่ฝั่งใดฝั่งหนึ่ง (เช่น A Main หรือ B Main) ช่วงต้นรอบ',
      'ใช้ Def Spawn เป็นจุดหมุนเร็วและซ้อนยิง Crossfire ระหว่างสองทางเข้า',
      'ระวังการโอบหลังผ่าน B Canteen และ A Rope ตลอดเวลา',
    ],
  },
  abyss: {
    attack: [
      'ระวังขอบเหวและใช้สกิลกระโดด/วาร์ปสร้างมุมเข้าทำที่ไม่คาดคิด',
      'ยึด Mid Catwalk เพื่อเข้า A Vent หรือ Mid Bend เพื่อเจาะ B Link',
      'ปา Smoke ปิด A Secret / A Bridge และ B Tower ก่อนวาง Spike',
    ],
    defense: [
      'วางกับดักและสกิลดักเสียงที่ Mid Library/Catwalk เพื่ออ่านแผน Split',
      'ใช้ตำแหน่งสูงที่ A Tower และ B Tower คุมทางเข้าหลักทั้งสองไซท์',
      'ระวังโดนผลัก/ดึงตกเหวบริเวณ B Danger และ A Bridge',
    ],
  },
  corrode: {
    attack: [
      'คุม Mid Stairs และ Mid Window เพื่อเปิดทางบีบทั้ง A Link และ B Link',
      'ปา Smoke ปิดมุมสูงที่ A Crane / A Elbow และ B Tower ก่อนเข้าวาง Spike',
      'ใช้แฟลชเปิดมุมแคบที่ A Pocket หรือ B Arch ก่อนเดินเคลียร์ไซท์',
    ],
    defense: [
      'คุมพื้นที่ Mid Top และ Mid Window ร่วมกันเพื่อตัดการหมุนเกมของฝั่งบุก',
      'วาง Sentinel คุม A Main หรือ B Main เพื่อชะลอเกมบุกเร็ว',
      'ใช้โครงสร้าง Crossfire ระหว่าง A Crane กับ A Pocket หรือ B Tower กับ B Arch',
    ],
  },
  summit: {
    attack: [
      'ชิงพื้นที่ Mid Fountain → Mid Window เพื่อบีบ A Link หรือ B Trophy',
      'ปา Smoke ปิด A Art / A Cave ก่อนดันเข้า A Site จาก A Main',
      'ประสานเข้าทาง B Main คู่กับ B Drop/Trophy เพื่อบีบ B Site พร้อมกัน',
    ],
    defense: [
      'คุม Mid Fountain และ Mid Window เพื่อรู้การกระจายตัวของฝั่งบุกทันที',
      'วางสกิลกันทางลงที่ B Drop และคุมมุม B Gym/Tower',
      'ใช้มุมลึกที่ A Cave / A Art เล่นซ้อนรอจังหวะเพื่อนหมุนมา Retake',
    ],
  },
};

export function getTipsForMap(mapId: string, side: Side): string[] {
  const byMap = MAP_TIPS[mapId];
  if (byMap) return byMap[side];
  return side === 'attack'
    ? [
        'ใช้สกิลหาข้อมูลเคลียร์มุมอันตรายก่อนเข้าไซท์ทุกครั้ง',
        'ปา Smoke ปิดมุมสไนเปอร์และทางหมุนของฝั่งรับก่อนพุ่งเข้าทำ',
        'วาง Spike ในจุดที่ทีมสามารถคุมจากระยะปลอดภัยได้หลังวางเสร็จ',
      ]
    : [
        'กระจายกำลังคุมจุดเข้าหลักและส่งสัญญาณเตือนทันทีเมื่อเห็นศัตรู',
        'เก็บ Smoke และ Molly ไว้ถ่วงเวลาการเข้าไซท์ รอเพื่อนร่วมทีมหมุนมาซ้อน',
        'ประสานสกิลแฟลชและ Recon เพื่อชิงจังหวะ Retake พร้อมกันทั้งทีม',
      ];
}

export const PRESET_SEEDS: PresetPlanSeed[] = [
  // ==================== ASCENT ====================
  {
    id: 'ascent-attack-a',
    mapId: 'ascent',
    side: 'attack',
    name: 'A Split ผ่าน Mid Tree',
    roundType: 'full',
    smokes: [
      { x: 24.5, y: 17.5, label: 'A Heaven' },
      { x: 33.0, y: 29.0, label: 'A Garden' },
      { x: 36.5, y: 51.0, label: 'Mid Market' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', { x: 42.5, y: 15.5 }, 'A Site'],
      ['Mid Top', 'Mid Catwalk', 'Mid Cubby', 'A Tree', { x: 37.0, y: 23.0 }, 'A Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 29.5, y: 12.5 }, label: 'เช็คหลัง Gen/Site' },
      { kind: 'flash', pos: { x: 42.5, y: 15.5 }, label: 'แฟลชปาก A Main' },
      { kind: 'spike', pos: { x: 32.5, y: 14.5 }, label: 'วาง Spike เปิด A Main' },
    ],
    notes: [
      'Smoke ปิด A Heaven (Rafters), ช่องประตู A Garden และปากทางเข้า Mid Market ตัดการซ้อนและทางหมุน',
      'ทีมหลัก 3 คนออกจาก A Lobby ดันผ่านปากประตู A Main ใช้แฟลช + Recon เปิดไซท์พร้อมกัน',
      'อีก 2 คนยึด Mid ผ่าน Catwalk → Cubby แล้วบีบเข้าทางประตู A Tree เพื่อประกบ 2 ทิศทาง',
    ],
  },
  {
    id: 'ascent-attack-b',
    mapId: 'ascent',
    side: 'attack',
    name: 'Fast B Execute + Market',
    roundType: 'full',
    smokes: [
      { x: 35.0, y: 62.5, label: 'B Market' },
      { x: 22.5, y: 65.5, label: 'B CT / Lane' },
      { x: 25.5, y: 82.5, label: 'Boat House' },
    ],
    routes: [
      ['Atk Spawn', 'B Lobby', 'B Main', { x: 38.5, y: 71.5 }, 'B Site'],
      ['Mid Top', 'Mid Courtyard', { x: 36.5, y: 51.0 }, 'Mid Market', { x: 35.0, y: 62.5 }],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 38.5, y: 71.5 }, label: 'แฟลชปากประตู B Main' },
      { kind: 'molly', pos: { x: 27.0, y: 87.5 }, label: 'ไล่คนหลัง Boat' },
      { kind: 'spike', pos: { x: 28.5, y: 75.5 }, label: 'วาง Spike Default' },
    ],
    notes: [
      'Smoke ปิดประตู B Market, ช่อง B CT/Lane และหน้า Boat House ตัดมุมยิงขวางจากฝั่งรับ',
      '3 คนเร่งสปีดผ่าน B Main เคลียร์ Switch เพื่อปิดประตู Market ทันที',
      '2 คนคุม Mid กดดัน Market ตัดกำลังเสริมฝั่งรับที่หมุนมาจาก A',
    ],
  },
  {
    id: 'ascent-attack-fake',
    mapId: 'ascent',
    side: 'attack',
    name: 'หลอก A → หมุนเจาะ Mid เข้า B',
    roundType: 'bonus',
    smokes: [
      { x: 24.5, y: 17.5, label: 'A Heaven' },
      { x: 36.5, y: 51.0, label: 'Mid Market' },
      { x: 22.5, y: 65.5, label: 'B CT / Lane' },
    ],
    routes: [
      ['A Lobby', 'A Main'],
      ['Atk Spawn', 'Mid Top', 'Mid Courtyard', { x: 36.5, y: 51.0 }, 'Mid Market', { x: 35.0, y: 62.5 }, 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 36.5, y: 51.0 }, label: 'แฟลชเจาะ Market' },
      { kind: 'spike', pos: { x: 29.0, y: 74.5 }, label: 'วาง Spike เปิด Market' },
    ],
    notes: [
      'ส่ง 1-2 คนโยนสกิลและ Smoke หลอกที่ A Main ให้ฝั่งรับหมุนไปซ้อน A',
      'กลุ่มหลัก 3-4 คนดักรอ Mid แล้วเร่งเจาะปากประตู Mid Market ลงไซท์ B พร้อมกัน',
      'ปิดประตู Market และวาง Spike เปิดทาง Market สำหรับเล่น Post-plant',
    ],
  },
  {
    id: 'ascent-defense-standard',
    mapId: 'ascent',
    side: 'defense',
    name: 'ตั้งรับมาตรฐาน 2-1-2',
    roundType: 'full',
    smokes: [
      { x: 42.5, y: 15.5, label: 'A Main' },
      { x: 38.5, y: 71.5, label: 'B Main' },
      { x: 58.0, y: 40.5, label: 'Mid Top' },
    ],
    routes: [
      ['Def Spawn', 'A Garden', 'A Tree', 'A Site'],
      ['Def Spawn', 'Mid Market', 'Mid Courtyard'],
      ['Def Spawn', { x: 22.5, y: 65.5 }, 'B Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 39.5, y: 71.5 }, label: 'กับดักปาก B Main' },
      { kind: 'recon', pos: { x: 56.5, y: 40.5 }, label: 'เช็คข่าว Mid Top' },
    ],
    notes: [
      'จัดกำลัง 2-1-2: A 2 คน (Site + Tree), Mid 1 คนคอยเช็คข่าว, B 2 คน',
      'Sentinel วางกับดักปากทาง B Main เพื่อปล่อยตัวอีกคนช่วยซ้อน Mid หรือ Market ได้เร็ว',
      'หากฝั่งบุกโถมเข้าไซท์ ให้รีบ Smoke ปิดปากทางเข้า (Choke) และปิดประตูถ่วงเวลา',
    ],
  },
  {
    id: 'ascent-defense-midpush',
    mapId: 'ascent',
    side: 'defense',
    name: 'ดันชิงพื้นที่ Mid + Catwalk',
    roundType: 'pistol',
    smokes: [
      { x: 59.5, y: 39.5, label: 'Mid Top' },
      { x: 38.5, y: 71.5, label: 'B Main' },
    ],
    routes: [
      ['A Tree', 'Mid Cubby', 'Mid Catwalk'],
      ['Mid Market', 'Mid Courtyard', 'Mid Bottom'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 51.5, y: 46.5 }, label: 'แฟลชสวน Mid' },
      { kind: 'recon', pos: { x: 51.5, y: 56.5 }, label: 'สแกน Mid Link' },
    ],
    notes: [
      'ต้นรอบปา Smoke ปิดปากทาง Mid Top แล้วส่ง 2 คนดันยึด Catwalk + Courtyard ทันที',
      'ได้ข้อมูลครบแล้วให้ 1 คนคุม Mid ส่วนอีกคนกลับไปซ้อนไซท์',
      'เหมาะสำหรับรอบ Pistol หรือ Anti-Eco เพื่อชิงความได้เปรียบพื้นที่กลาง',
    ],
  },
  {
    id: 'ascent-defense-retake',
    mapId: 'ascent',
    side: 'defense',
    name: 'ถอยเล่น Retake ไซท์ A (คุม B แน่น)',
    roundType: 'retake',
    smokes: [
      { x: 42.5, y: 15.5, label: 'A Main' },
      { x: 37.0, y: 23.0, label: 'A Tree Door' },
    ],
    routes: [
      ['Def Spawn', 'A Garden', 'A Site'],
      ['Mid Market', 'Mid Pizza', 'A Tree'],
    ],
    utilities: [
      { kind: 'molly', pos: { x: 33.5, y: 14.5 }, label: 'ตัดการวาง Spike' },
      { kind: 'flash', pos: { x: 25.0, y: 17.5 }, label: 'แฟลชรีเทค Heaven' },
    ],
    notes: [
      'ปล่อย 1 คนคอยเก็บข้อมูล A Main แบบปลอดภัย ห้ามแลกชีวิตก่อนเพื่อนมา',
      'รวมทีมบุกคืนพร้อมกัน 2 ทาง: จาก A Garden/Heaven และจาก A Tree',
      'ใช้ Recon + แฟลชเปิดพร้อม Smoke ปิดปากทาง A Main และประตู A Tree ก่อนเข้าไปกู้ Spike',
    ],
  },

  // ==================== HAVEN ====================
  {
    id: 'haven-attack-a',
    mapId: 'haven',
    side: 'attack',
    name: 'A Split (Long + Sewer)',
    roundType: 'full',
    smokes: [
      { x: 32.5, y: 14.5, label: 'A Tower' },
      { x: 28.0, y: 23.5, label: 'A Link (CT)' },
    ],
    routes: [
      ['Atk Spawn', 'A Garden', 'A Lobby', 'A Long', { x: 50.5, y: 17.5 }, 'A Site'],
      ['A Lobby', 'A Sewer', { x: 47.5, y: 24.5 }, 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 50.5, y: 17.5 }, label: 'แฟลชปาก A Long' },
      { kind: 'recon', pos: { x: 36.5, y: 14.5 }, label: 'สแกนหลังกล่อง A' },
      { kind: 'spike', pos: { x: 40.5, y: 17.0 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'Smoke ปิดขอบ A Tower (Heaven) และปากประตู A Link (CT) ตัดตัวซ้อนจากกลางแผนที่',
      '3 คนบุกทาง A Long ใช้โดรน/แฟลชเปิดปากทางก่อนเข้าปะทะ',
      '2 คนย่องเข้าทาง A Sewer (Short) เพื่อบีบฝั่งรับที่ยืนหลังกล่องไซท์ A',
    ],
  },
  {
    id: 'haven-attack-b',
    mapId: 'haven',
    side: 'attack',
    name: 'Mid B + Garage กดดันตรงกลาง',
    roundType: 'bonus',
    smokes: [
      { x: 36.5, y: 42.0, label: 'A Link' },
      { x: 31.5, y: 50.0, label: 'B Back' },
      { x: 36.5, y: 58.0, label: 'C Link' },
    ],
    routes: [
      ['Atk Spawn', 'Mid Window', 'Mid Courtyard', { x: 46.5, y: 50.5 }, 'B Site'],
      ['Mid Doors', 'C Garage'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 39.5, y: 47.5 }, label: 'สแกนหลังไซท์ B' },
      { kind: 'spike', pos: { x: 40.5, y: 50.5 }, label: 'วาง Spike ไซท์ B' },
    ],
    notes: [
      'Smoke ปิดกึ่งกลางช่องประตู A Link (36.5,42), ช่อง B Back หลังไซท์ (31.5,50) และทางออก C Link (36.5,58) พอดีช่องทางเดิน',
      '3 คนดันผ่าน Mid Courtyard เข้าไซท์ B ตรง ๆ หลังเช็คข้อมูลครบ',
      '2 คนยึด Mid Doors → C Garage เพื่อดักตัวหมุนจากไซท์ C',
    ],
  },
  {
    id: 'haven-attack-c',
    mapId: 'haven',
    side: 'attack',
    name: 'C Crunch (C Long + Garage)',
    roundType: 'full',
    smokes: [
      { x: 36.0, y: 76.5, label: 'C Link' },
      { x: 34.0, y: 84.0, label: 'CT / Spawn C' },
      { x: 43.5, y: 75.5, label: 'Garage Window' },
    ],
    routes: [
      ['Atk Spawn', 'C Lobby', 'C Long', { x: 52.0, y: 84.5 }, 'C Site'],
      ['Mid Doors', 'C Garage', { x: 43.5, y: 75.5 }, 'C Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 39.5, y: 83.5 }, label: 'สแกนหลังไซท์ C' },
      { kind: 'spike', pos: { x: 43.5, y: 83.0 }, label: 'วาง Spike เปิด C Long' },
    ],
    notes: [
      'Smoke ปิดปากประตู C Link, มุม CT Back C และทางออก Garage Window ตัดทางรีเทคทั้งหมด',
      '2 คนคุม Mid Doors เจาะ C Garage แล้วยึดทางเชื่อมเข้าข้างไซท์',
      '3 คนดันผ่านปากทาง C Long พร้อมแฟลชเปิด เคลียร์มุม Cubby แล้ววาง Spike เปิด Long',
    ],
  },
  {
    id: 'haven-defense-std',
    mapId: 'haven',
    side: 'defense',
    name: 'ตั้งรับ 1-3-1 คุม Mid & Garage',
    roundType: 'full',
    smokes: [
      { x: 50.5, y: 17.5, label: 'A Long' },
      { x: 63.0, y: 50.5, label: 'Mid Window' },
      { x: 52.0, y: 84.5, label: 'C Long' },
    ],
    routes: [
      ['Def Spawn', 'A Tower', 'A Site'],
      ['Def Spawn', 'B Site'],
      ['Def Spawn', 'C Link', 'C Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 56.5, y: 63.0 }, label: 'คุมปาก Garage' },
      { kind: 'recon', pos: { x: 53.5, y: 17.5 }, label: 'เช็ค A Long ต้นรอบ' },
    ],
    notes: [
      'จัดกำลัง 1-3-1: A 1 คน, B+Garage 3 คนคุมโซนกลาง, C 1 คน',
      'Smoke ปิดปากทางออก A Long, Mid Window และ C Long พอดีคอขวดเพื่อชะลอจังหวะบุก',
      'ถ้าฝั่งบุกเข้าไซท์ที่มีคนเดียว ให้ถอยตั้งหลักรอทีมหมุนมา Retake พร้อมกัน',
    ],
  },
  {
    id: 'haven-defense-apush',
    mapId: 'haven',
    side: 'defense',
    name: 'ดันชิง A Long ต้นรอบ (2 คน)',
    roundType: 'pistol',
    smokes: [
      { x: 61.5, y: 24.5, label: 'A Lobby' },
      { x: 52.0, y: 84.5, label: 'C Long' },
    ],
    routes: [
      ['A Site', 'A Long', 'A Lobby'],
      ['Def Spawn', 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 53.5, y: 17.5 }, label: 'แฟลชชิง A Long' },
      { kind: 'molly', pos: { x: 48.0, y: 26.5 }, label: 'กันคนย่อง Sewer' },
    ],
    notes: [
      'ส่ง Duelist + Initiator ดันชิง A Long ต้นรอบพร้อมแฟลชและ Smoke ปิดปากทาง A Lobby',
      'หาก A Long ว่างให้ทิ้ง 1 คนยืนลึกแล้วส่งคนอื่นขยับไปช่วยคุม Mid และ C',
    ],
  },
  {
    id: 'haven-defense-retake',
    mapId: 'haven',
    side: 'defense',
    name: 'แผน Play Retake ไซท์ C & A',
    roundType: 'retake',
    smokes: [
      { x: 52.0, y: 84.5, label: 'C Long' },
      { x: 43.5, y: 75.5, label: 'C Garage' },
      { x: 50.5, y: 17.5, label: 'A Long' },
    ],
    routes: [
      ['Def Spawn', 'C Link', { x: 36.0, y: 76.5 }, 'C Site'],
      ['Mid Doors', 'C Garage', { x: 43.5, y: 75.5 }, 'C Site'],
      ['A Tower', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 36.0, y: 76.5 }, label: 'แฟลชรีเทค C Link' },
      { kind: 'recon', pos: { x: 41.5, y: 82.0 }, label: 'สแกนหลังกล่อง C' },
    ],
    notes: [
      'ยืนเล่นหลังมุมปลอดภัยในไซท์ C/A เพื่อเก็บข้อมูลแล้วถอยรอทีม',
      'รวมทีมรีเทคพร้อมกันจาก C Link + C Garage ด้วยแฟลชและ Recon พร้อม Smoke ปิด C Long',
    ],
  },

  // ==================== BIND ====================
  {
    id: 'bind-attack-a',
    mapId: 'bind',
    side: 'attack',
    name: 'A Execute (Short + Bath)',
    roundType: 'full',
    smokes: [
      { x: 73.0, y: 24.5, label: 'A Heaven' },
      { x: 63.5, y: 25.0, label: 'A CT / Truck' },
      { x: 65.5, y: 34.5, label: 'A Lamps' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Bath', { x: 79.5, y: 36.5 }, 'A Site'],
      ['Atk Cave', 'A Link', 'A Short', { x: 67.5, y: 42.5 }, 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 79.5, y: 36.5 }, label: 'แฟลชปาก Showers' },
      { kind: 'molly', pos: { x: 60.0, y: 34.0 }, label: 'เคลียร์มุม U-Hall' },
      { kind: 'spike', pos: { x: 72.5, y: 33.5 }, label: 'วาง Spike หน้ากล่อง' },
    ],
    notes: [
      'Smoke ปิดขอบ A Tower (Heaven), ปากทาง CT และทางออก Lamps (U-Hall) พอดีช่องเดิน',
      '3 คนดันผ่าน A Bath (Showers) ใช้แฟลชเปิดปากประตูเข้าไซท์พร้อมกัน',
      '2 คนบีบจาก A Short คุมพื้นที่หน้า U-Hall และระวังการวาร์ปหมุนของฝั่งรับ',
    ],
  },
  {
    id: 'bind-attack-b',
    mapId: 'bind',
    side: 'attack',
    name: 'B Execute (Long + Hookah)',
    roundType: 'full',
    smokes: [
      { x: 19.5, y: 29.0, label: 'B Elbow' },
      { x: 28.5, y: 23.0, label: 'B Hall (CT)' },
    ],
    routes: [
      ['Atk Spawn', 'B Fountain', 'B Long', 'B Garden', { x: 23.5, y: 37.0 }, 'B Site'],
      ['B Link', 'B Short', 'B Window', 'B Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 32.0, y: 43.0 }, label: 'เช็คคนใน Hookah' },
      { kind: 'molly', pos: { x: 28.5, y: 31.5 }, label: 'ไล่คนหลัง Tube' },
      { kind: 'spike', pos: { x: 26.5, y: 33.0 }, label: 'วาง Spike เปิด B Long' },
    ],
    notes: [
      'Smoke ปิดปากทาง B Elbow และปากประตู B Hall (CT) พอดีช่องเดิน ตัดคนยิงซ้อนจากด้านหลัง',
      '2 คนเข้ายึด B Window (Hookah) ก่อนโดดลงไซท์พร้อมเพื่อน',
      '3 คนดัน B Long → Garden แล้ววาง Spike เปิดทาง B Long เล่น Post-plant',
    ],
  },
  {
    id: 'bind-attack-tp',
    mapId: 'bind',
    side: 'attack',
    name: 'หลอก A แล้ววาร์ป B Teleporter',
    roundType: 'bonus',
    smokes: [
      { x: 65.5, y: 34.5, label: 'A Lamps' },
      { x: 28.5, y: 23.0, label: 'B Hall (CT)' },
      { x: 19.5, y: 29.0, label: 'B Elbow' },
    ],
    routes: [
      ['Atk Cave', 'A Short', 'A Teleporter'],
      ['B Exit', 'B Long', 'B Garden', 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 67.5, y: 42.5 }, label: 'ล่อฝั่งรับซ้อน A' },
      { kind: 'spike', pos: { x: 27.5, y: 32.5 }, label: 'วาง Spike ไซท์ B' },
    ],
    notes: [
      'ทำเสียงยิงและโยนสกิลที่ A Short ให้ฝั่งรับส่งคนจาก B มาซ้อน A',
      'เข้าประตูวาร์ป A Teleporter → B Exit แล้วพุ่งเข้า B Site ผ่าน B Garden ทันที',
    ],
  },
  {
    id: 'bind-defense-std',
    mapId: 'bind',
    side: 'defense',
    name: 'ตั้งรับ 2-1-2 คุมคอขวด',
    roundType: 'full',
    smokes: [
      { x: 67.5, y: 42.5, label: 'A Short' },
      { x: 32.5, y: 41.5, label: 'B Hookah' },
      { x: 20.5, y: 44.5, label: 'B Long' },
    ],
    routes: [
      ['Def Spawn', 'A Site'],
      ['Def Spawn', 'B Hall', 'B Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 67.0, y: 46.5 }, label: 'กับดัก A Short' },
      { kind: 'molly', pos: { x: 32.5, y: 43.0 }, label: 'สกัดคนโดด Hookah' },
    ],
    notes: [
      'Bind ไม่มี Mid — เน้น 2 คนไซท์ A และ 2 คนไซท์ B โดยวาง Smoke ปิดคอขวด A Short, Hookah และ B Long',
      'ฟังเสียงประตูวาร์ปตลอดเวลาเพื่อรู้ทันทีว่าฝั่งบุกย้ายไซท์',
    ],
  },
  {
    id: 'bind-defense-showers',
    mapId: 'bind',
    side: 'defense',
    name: 'ดันชิง A Bath (Showers) ต้นรอบ',
    roundType: 'pistol',
    smokes: [
      { x: 83.0, y: 49.0, label: 'A Bath Entry' },
      { x: 20.5, y: 44.5, label: 'B Long' },
    ],
    routes: [
      ['A Site', 'A Bath', 'A Lobby'],
      ['A Lamps', 'A Short'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 82.0, y: 42.0 }, label: 'แฟลชสวน Showers' },
      { kind: 'recon', pos: { x: 20.5, y: 48.0 }, label: 'เช็คข่าว B Long' },
    ],
    notes: [
      'ส่ง 2 คนดันยึด A Bath ตั้งแต่ต้นรอบพร้อมแฟลชและ Smoke ปิดทางเข้า A Lobby',
      'คนที่อยู่ A Lamps คอยส่องปากทาง A Short และซ้อนยิงช่วยเพื่อนใน Bath',
    ],
  },
  {
    id: 'bind-defense-retake',
    mapId: 'bind',
    side: 'defense',
    name: 'Retake B (Hall + Elbow) + คุมวาร์ป',
    roundType: 'retake',
    smokes: [
      { x: 32.5, y: 41.5, label: 'B Hookah' },
      { x: 23.5, y: 37.0, label: 'B Garden' },
    ],
    routes: [
      ['Def Spawn', 'B Hall', { x: 28.5, y: 23.0 }, 'B Site'],
      ['Def Spawn', 'B Elbow', { x: 19.5, y: 29.0 }, 'B Site'],
      ['A Teleporter', 'B Exit'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 19.5, y: 29.0 }, label: 'แฟลชเปิด Elbow' },
      { kind: 'molly', pos: { x: 27.5, y: 31.5 }, label: 'ตัดการวาง Spike' },
    ],
    notes: [
      'Smoke ปิดช่องลง Hookah และทางออก B Garden แล้วประสาน Retake จาก Hall + Elbow พร้อมกัน',
    ],
  },

  // ==================== SPLIT ====================
  {
    id: 'split-attack-mid',
    mapId: 'split',
    side: 'attack',
    name: 'ยึด Mid บีบขึ้น Heaven (A/B Split)',
    roundType: 'full',
    smokes: [
      { x: 42.5, y: 47.0, label: 'Mid Vent' },
      { x: 46.0, y: 58.0, label: 'Mid Mail' },
      { x: 34.5, y: 23.5, label: 'A Heaven' },
    ],
    routes: [
      ['Atk Spawn', 'Mid Bottom', 'Mid Top', 'A Ramps', 'A Tower', 'A Site'],
      ['A Lobby', 'A Main', { x: 43.5, y: 21.0 }, 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 52.0, y: 54.0 }, label: 'แฟลชยึด Mid' },
      { kind: 'spike', pos: { x: 30.5, y: 18.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'Smoke ปิดช่อง Mid Vent, ช่อง Mid Mail และขอบ A Heaven (Rafters) พอดีช่องเดิน',
      '3 คนบุกยึด Mid → A Ramps → A Tower เพื่อบีบไซท์ A จากด้านบน',
      '2 คนดันปากประตู A Main พร้อมกันเมื่อทีมบน Heaven พร้อมลงไซท์',
    ],
  },
  {
    id: 'split-attack-b',
    mapId: 'split',
    side: 'attack',
    name: 'B Split (Garage + Mid Mail)',
    roundType: 'full',
    smokes: [
      { x: 38.0, y: 74.0, label: 'B Heaven' },
      { x: 27.0, y: 81.0, label: 'B Alley (CT)' },
      { x: 42.5, y: 47.0, label: 'Mid Vent' },
    ],
    routes: [
      ['Atk Spawn', 'B Lobby', 'B Garage', { x: 48.0, y: 87.5 }, 'B Site'],
      ['Mid Bottom', 'Mid Top', 'Mid Mail', 'B Tower'],
    ],
    utilities: [
      { kind: 'molly', pos: { x: 27.5, y: 91.5 }, label: 'ไล่คนหลัง Pillar' },
      { kind: 'flash', pos: { x: 48.0, y: 87.5 }, label: 'แฟลชปาก B Garage' },
      { kind: 'spike', pos: { x: 35.5, y: 86.5 }, label: 'วาง Spike Default B' },
    ],
    notes: [
      'Smoke ปิดขอบ B Heaven (Rafters) และปากทาง B Alley (CT) ก่อนออกจาก B Garage',
      '2 คนเจาะผ่าน Mid Mail เพื่อกดดัน B Tower และตัดตัวซ้อน',
      '3 คนออกปากทาง B Garage พร้อมแฟลชเคลียร์มุมแคบและวาง Spike หลัง Pillar',
    ],
  },
  {
    id: 'split-attack-arush',
    mapId: 'split',
    side: 'attack',
    name: 'Fast A Rush (Main + Ramp) รอบ Pistol',
    roundType: 'pistol',
    smokes: [
      { x: 34.5, y: 23.5, label: 'A Heaven' },
      { x: 20.5, y: 23.5, label: 'A Screens' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', { x: 43.5, y: 21.0 }, 'A Site'],
      ['A Main', 'A Ramps', 'A Tower'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 43.5, y: 21.0 }, label: 'แฟลชออก A Main' },
      { kind: 'spike', pos: { x: 30.0, y: 18.0 }, label: 'วาง Spike เร็ว' },
    ],
    notes: [
      'โถมเข้าปากประตู A Main 5 คนตั้งแต่เริ่มรอบด้วยแฟลชและ Smoke ปิด A Heaven + A Screens',
    ],
  },
  {
    id: 'split-defense-mid',
    mapId: 'split',
    side: 'defense',
    name: 'คุม Mid แน่นหนา (2-2-1)',
    roundType: 'full',
    smokes: [
      { x: 53.0, y: 54.0, label: 'Mid Top' },
      { x: 43.5, y: 21.0, label: 'A Main' },
      { x: 48.0, y: 87.5, label: 'B Garage' },
    ],
    routes: [
      ['A Tower', 'A Ramps', 'Mid Vent'],
      ['B Tower', 'Mid Mail'],
      ['Def Spawn', 'B Alley', 'B Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 48.5, y: 87.5 }, label: 'สกัดปาก B Garage' },
      { kind: 'recon', pos: { x: 54.5, y: 54.0 }, label: 'เช็คข่าว Mid' },
    ],
    notes: [
      'Split ต้องไม่เสีย Mid — Smoke ปิดปากทาง Mid Top, A Main และ B Garage พอดีช่องเดิน',
      'Sentinel วางสกิลสกัดปากทาง B Garage เพื่อให้ 1 คนยืนคุม B ได้อย่างมั่นใจ',
    ],
  },
  {
    id: 'split-defense-apush',
    mapId: 'split',
    side: 'defense',
    name: 'ดันชิง A Main ต้นรอบ',
    roundType: 'bonus',
    smokes: [
      { x: 55.5, y: 20.5, label: 'A Lobby' },
      { x: 53.0, y: 54.0, label: 'Mid Top' },
    ],
    routes: [
      ['A Site', 'A Main', 'A Lobby'],
      ['A Ramps', 'Mid Vent'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 47.0, y: 21.0 }, label: 'แฟลชชิง A Main' },
      { kind: 'molly', pos: { x: 48.5, y: 87.5 }, label: 'ถ่วง B Garage' },
    ],
    notes: [
      'ส่ง 2 คนดันยึดพื้นที่ A Main / Sewer เพื่อเช็คข้อมูลและบีบพื้นที่ฝั่งบุก',
    ],
  },
  {
    id: 'split-defense-retake',
    mapId: 'split',
    side: 'defense',
    name: 'Retake B จาก Tower + Alley',
    roundType: 'retake',
    smokes: [
      { x: 48.0, y: 87.5, label: 'B Garage' },
      { x: 35.0, y: 92.0, label: 'B Back' },
    ],
    routes: [
      ['B Tower', 'B Rafters', 'B Site'],
      ['Def Spawn', 'B Alley', { x: 27.0, y: 81.0 }, 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 27.0, y: 81.0 }, label: 'แฟลชเปิด B Alley' },
    ],
    notes: [
      'รักษาพื้นที่ B Tower ไว้ให้ได้ แล้วประสานลงพร้อมคนที่เดินเข้า B Alley',
    ],
  },

  // ==================== LOTUS ====================
  {
    id: 'lotus-attack-a',
    mapId: 'lotus',
    side: 'attack',
    name: 'ชิงพื้นที่ A Rubble + Execute A',
    roundType: 'full',
    smokes: [
      { x: 76.5, y: 32.5, label: 'A Stairs' },
      { x: 85.5, y: 27.5, label: 'A Drop / Top' },
      { x: 67.5, y: 49.5, label: 'A Link' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Rubble', 'A Main', { x: 79.0, y: 52.0 }, 'A Site'],
      ['A Lobby', 'A Root', 'A Door', 'A Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 83.5, y: 36.0 }, label: 'สแกนไซท์ A' },
      { kind: 'flash', pos: { x: 81.0, y: 50.0 }, label: 'เปิดประตูหมุน A' },
      { kind: 'spike', pos: { x: 84.5, y: 39.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'ใช้สกิลชิงพื้นที่ A Rubble ตั้งแต่ 3 วินาทีแรกเพื่อไม่ให้ฝั่งรับดันมายืนฟรี',
      'ปา Smoke ปิดปากทาง A Stairs, A Drop/Top และทางเชื่อม A Link ก่อนเข้าไซท์ A',
    ],
  },
  {
    id: 'lotus-attack-c',
    mapId: 'lotus',
    side: 'attack',
    name: 'C Execute + ประตูหมุน B-C',
    roundType: 'full',
    smokes: [
      { x: 16.0, y: 36.5, label: 'C Hall / Gravel' },
      { x: 26.5, y: 43.0, label: 'C Waterfall' },
      { x: 32.0, y: 37.5, label: 'C Link' },
    ],
    routes: [
      ['Atk Spawn', 'C Lobby', 'C Mound', 'C Main', { x: 20.5, y: 50.5 }, 'C Site'],
      ['B Pillars', 'B Main', 'C Door', 'C Waterfall', 'C Site'],
    ],
    utilities: [
      { kind: 'molly', pos: { x: 9.5, y: 50.5 }, label: 'ไล่คนหลัง Bend' },
      { kind: 'spike', pos: { x: 15.5, y: 45.5 }, label: 'วาง Spike เปิด C Mound' },
    ],
    notes: [
      'Smoke ปิดทางออก C Hall/Gravel, ช่อง C Waterfall และ C Link ตัดมุมรีเทคทั้งหมด',
      '3 คนดันผ่าน C Mound → C Main เคลียร์มุม Bend พร้อมวาง Spike เปิด Mound',
    ],
  },
  {
    id: 'lotus-attack-bfake',
    mapId: 'lotus',
    side: 'attack',
    name: 'B Fast Rush + หมุนเข้า A/C',
    roundType: 'pistol',
    smokes: [
      { x: 54.5, y: 39.0, label: 'B Upper' },
      { x: 41.5, y: 41.0, label: 'C Link (B)' },
      { x: 58.0, y: 46.5, label: 'A Link (B)' },
    ],
    routes: [
      ['Atk Spawn', 'B Pillars', 'B Main', { x: 48.5, y: 55.5 }, 'B Site'],
      ['B Site', 'A Link', 'A Door', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 48.5, y: 55.5 }, label: 'แฟลชเข้าไซท์ B' },
      { kind: 'spike', pos: { x: 50.5, y: 46.5 }, label: 'วาง Spike ไซท์ B' },
    ],
    notes: [
      'ตีไซท์ B อย่างรวดเร็วพร้อม Smoke ปิด B Upper, C Link และ A Link พอดีปากทาง',
    ],
  },
  {
    id: 'lotus-defense-arubble',
    mapId: 'lotus',
    side: 'defense',
    name: 'สู้ชิง A Rubble ตั้งแต่ต้นรอบ',
    roundType: 'full',
    smokes: [
      { x: 77.5, y: 57.5, label: 'A Rubble' },
      { x: 48.5, y: 55.5, label: 'B Main' },
      { x: 20.5, y: 50.5, label: 'C Main' },
    ],
    routes: [
      ['A Site', 'A Main', 'A Rubble'],
      ['Def Spawn', 'B Upper', 'B Site'],
      ['C Gravel', 'C Hall', 'C Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 79.0, y: 55.0 }, label: 'แฟลชชิง A Rubble' },
      { kind: 'wall', pos: { x: 21.5, y: 52.0 }, label: 'กับดักคุมไซท์ C' },
    ],
    notes: [
      'Lotus ฝั่งรับต้องชิงพื้นที่ A Rubble ช่วงต้นรอบด้วย Recon + แฟลช + Smoke',
      'วาง Sentinel คุมปากทาง C Main เพื่อป้องกันการบุกเงียบ',
    ],
  },
  {
    id: 'lotus-defense-retake',
    mapId: 'lotus',
    side: 'defense',
    name: 'ตั้งรับ 1-1-3 เน้นคุม A และ C',
    roundType: 'retake',
    smokes: [
      { x: 79.0, y: 52.0, label: 'A Main' },
      { x: 20.5, y: 50.5, label: 'C Main' },
    ],
    routes: [
      ['Def Spawn', 'A Stairs', 'A Site'],
      ['Def Spawn', 'B Upper', 'B Site'],
      ['Def Spawn', 'C Gravel', 'C Link', 'C Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 48.5, y: 55.5 }, label: 'เช็ค B Main' },
    ],
    notes: [
      'ปล่อยไซท์ B ไว้ 1 คนคอยส่องและถ่วงเวลา หากโดนบุกหนักให้ถอยมารอ Retake จาก A Link และ C Link',
    ],
  },
  {
    id: 'lotus-defense-cpush',
    mapId: 'lotus',
    side: 'defense',
    name: 'ดันชิง C Mound ต้นรอบ (2 คน)',
    roundType: 'bonus',
    smokes: [
      { x: 28.5, y: 60.5, label: 'C Mound' },
      { x: 48.5, y: 55.5, label: 'B Main' },
    ],
    routes: [
      ['C Site', 'C Main', 'C Mound'],
      ['A Site', 'A Main', 'A Root'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 23.0, y: 54.0 }, label: 'แฟลชชิง C Mound' },
    ],
    notes: [
      'ส่ง 2 คนดันยึด C Mound ตั้งแต่ต้นรอบเพื่อจับจังหวะฝั่งบุกและตัดข้อมูลฝั่ง C',
    ],
  },

  // ==================== SUNSET ====================
  {
    id: 'sunset-attack-bsplit',
    mapId: 'sunset',
    side: 'attack',
    name: 'Mid Tiles → เจาะ Market เข้า B',
    roundType: 'full',
    smokes: [
      { x: 36.0, y: 39.5, label: 'Mid Top' },
      { x: 12.0, y: 44.5, label: 'B Boba (CT)' },
      { x: 19.5, y: 52.5, label: 'B Market' },
    ],
    routes: [
      ['Atk Spawn', 'Mid Tiles', 'Mid Courtyard', { x: 32.5, y: 54.0 }, 'B Market', 'B Site'],
      ['B Lobby', 'B Main', { x: 10.5, y: 63.0 }, 'B Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 39.5, y: 52.0 }, label: 'สแกน Mid' },
      { kind: 'flash', pos: { x: 10.5, y: 63.0 }, label: 'แฟลชปาก B Main' },
      { kind: 'spike', pos: { x: 6.5, y: 57.5 }, label: 'วาง Spike เปิด B Main' },
    ],
    notes: [
      'Smoke ปิดปากทาง Mid Top, ช่อง B Boba และหน้าต่าง Market เพื่อเปิดทางเจาะไซท์ B',
      '2-3 คนเจาะผ่าน Market เข้าหลังไซท์ B คู่กับทีมหลักที่ออก B Main',
    ],
  },
  {
    id: 'sunset-attack-a',
    mapId: 'sunset',
    side: 'attack',
    name: 'A Split (Main + A Elbow)',
    roundType: 'full',
    smokes: [
      { x: 78.5, y: 34.0, label: 'A Alley (CT)' },
      { x: 70.5, y: 37.5, label: 'A Link' },
      { x: 36.0, y: 39.5, label: 'Mid Top' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', { x: 69.5, y: 51.0 }, 'A Site'],
      ['A Lobby', 'A Elbow', { x: 87.0, y: 49.0 }, 'A Site'],
    ],
    utilities: [
      { kind: 'molly', pos: { x: 75.5, y: 43.0 }, label: 'ไล่คนหลังกล่อง A' },
      { kind: 'spike', pos: { x: 74.0, y: 45.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'Smoke ปิดปากทาง A Alley, A Link และ Mid Top ตัดตัวซ้อนที่มาจาก Mid และ Def Spawn',
      'แบ่งทีมเข้าปากทาง A Main และ A Elbow พร้อมกันเพื่อบีบคนป้องกันในไซท์ A',
    ],
  },
  {
    id: 'sunset-attack-brush',
    mapId: 'sunset',
    side: 'attack',
    name: 'B Main Fast Rush รอบ Pistol/Eco',
    roundType: 'pistol',
    smokes: [
      { x: 12.0, y: 44.5, label: 'B Boba (CT)' },
      { x: 19.5, y: 52.5, label: 'B Market' },
    ],
    routes: [
      ['Atk Spawn', 'B Lobby', 'B Main', { x: 10.5, y: 63.0 }, 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 10.5, y: 63.0 }, label: 'แฟลชออก B Main' },
      { kind: 'spike', pos: { x: 6.0, y: 57.5 }, label: 'วาง Spike ทันที' },
    ],
    notes: [
      'โถมเข้า B Main พร้อมแฟลช 2 ลูกและ Smoke ปิดปากประตู B Market + Boba',
    ],
  },
  {
    id: 'sunset-defense-mid',
    mapId: 'sunset',
    side: 'defense',
    name: 'ชิงพื้นที่ Mid Tiles + Top Mid',
    roundType: 'full',
    smokes: [
      { x: 37.5, y: 62.5, label: 'Mid Bottom' },
      { x: 10.5, y: 63.0, label: 'B Main' },
      { x: 69.5, y: 51.0, label: 'A Main' },
    ],
    routes: [
      ['Def Spawn', 'Mid Top', 'Mid Courtyard'],
      ['B Boba', 'B Market', 'B Site'],
      ['A Alley', 'A Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 10.5, y: 63.5 }, label: 'กับดักปาก B Main' },
      { kind: 'recon', pos: { x: 45.0, y: 61.0 }, label: 'เช็คข่าว Mid Tiles' },
    ],
    notes: [
      'ใช้ Initiator + Controller ชิง Mid Courtyard/Tiles ต้นรอบเพื่อตัดแผน B Split',
    ],
  },
  {
    id: 'sunset-defense-a',
    mapId: 'sunset',
    side: 'defense',
    name: 'ดันเช็ค A Main + Crossfire Elbow',
    roundType: 'pistol',
    smokes: [
      { x: 66.5, y: 59.5, label: 'A Lobby' },
      { x: 37.5, y: 62.5, label: 'Mid Tiles' },
    ],
    routes: [
      ['A Site', 'A Elbow', 'A Lobby'],
      ['A Link', 'A Main'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 69.5, y: 51.0 }, label: 'แฟลชสวน A Main' },
    ],
    notes: [
      'เล่น Crossfire ระหว่าง A Elbow และปากทาง A Main เพื่อเก็บคิลแรกในรอบ Pistol',
    ],
  },
  {
    id: 'sunset-defense-bretake',
    mapId: 'sunset',
    side: 'defense',
    name: 'Play Retake B (Market + Boba)',
    roundType: 'retake',
    smokes: [
      { x: 10.5, y: 63.0, label: 'B Main' },
    ],
    routes: [
      ['Def Spawn', 'B Boba', { x: 12.0, y: 44.5 }, 'B Site'],
      ['Mid Top', 'B Market', { x: 19.5, y: 52.5 }, 'B Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 6.5, y: 56.0 }, label: 'สแกนในไซท์ B' },
    ],
    notes: [
      'ถ้า B Main บุกหนักให้ถอยมารวมตัวกันแล้วรีเทคพร้อมกันทาง Market และ Boba',
    ],
  },

  // ==================== ICEBOX ====================
  {
    id: 'icebox-attack-a',
    mapId: 'icebox',
    side: 'attack',
    name: 'A Execute (Belt + Pipes)',
    roundType: 'full',
    smokes: [
      { x: 75.0, y: 76.5, label: 'A Rafters' },
      { x: 68.5, y: 68.5, label: 'A Screen' },
      { x: 60.5, y: 81.5, label: 'A Maze / Gen' },
    ],
    routes: [
      ['Atk Spawn', 'A Belt', 'A Nest', 'A Site'],
      ['Atk Spawn', 'A Pipes', 'A Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 73.5, y: 76.5 }, label: 'สแกน Rafters/Site' },
      { kind: 'spike', pos: { x: 65.5, y: 77.5 }, label: 'วาง Spike มุม Belt' },
    ],
    notes: [
      'ปาม่าน/Smoke ปิดขอบ A Rafters และช่อง A Screen พอดีทางออกเพื่อตัดมุมสูงฝั่งรับ',
      'วาง Spike ตำแหน่งเปิดทาง A Belt เพื่อให้เพื่อนคุมจากระยะไกลได้',
    ],
  },
  {
    id: 'icebox-attack-b',
    mapId: 'icebox',
    side: 'attack',
    name: 'B Execute + Mid Tube Lurker',
    roundType: 'full',
    smokes: [
      { x: 73.5, y: 16.5, label: 'B Snowman' },
      { x: 69.5, y: 25.5, label: 'B Hall / Fence' },
      { x: 70.5, y: 34.0, label: 'B Kitchen / Orange' },
    ],
    routes: [
      ['Atk Spawn', 'B Garage', 'B Green', 'B Yellow', 'B Site'],
      ['Mid Blue', 'B Tube', 'B Kitchen'],
    ],
    utilities: [
      { kind: 'molly', pos: { x: 52.0, y: 16.5 }, label: 'เคลียร์หลัง Yellow' },
      { kind: 'spike', pos: { x: 62.5, y: 19.0 }, label: 'วาง Spike ไซท์ B' },
    ],
    notes: [
      'Smoke ปิดช่อง B Snowman, B Hall และทางออก Kitchen/Orange ก่อนผ่าน B Yellow',
      'ส่ง 1 คนแอบเข้า B Tube คุม B Kitchen เพื่อดักตัวหมุนจากไซท์ A',
    ],
  },
  {
    id: 'icebox-defense-std',
    mapId: 'icebox',
    side: 'defense',
    name: 'คุม Mid Boiler + ตั้งรับไซท์',
    roundType: 'full',
    smokes: [
      { x: 48.5, y: 80.5, label: 'A Belt / Nest' },
      { x: 41.5, y: 32.0, label: 'B Green' },
      { x: 54.5, y: 48.0, label: 'B Tube / Blue' },
    ],
    routes: [
      ['Def Spawn', 'A Screen', 'A Site'],
      ['Def Spawn', 'Mid Boiler', 'B Kitchen'],
      ['B Snowman', 'B Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 56.5, y: 47.0 }, label: 'กันคนย่อง Tube' },
      { kind: 'recon', pos: { x: 45.0, y: 79.0 }, label: 'สแกน A Belt ต้นรอบ' },
    ],
    notes: [
      'วางกับดักที่ B Tube / B Kitchen ป้องกันการลอบยิงหลัง และ Smoke ปิดปากทาง Belt กับ B Green',
    ],
  },
  {
    id: 'icebox-defense-bpush',
    mapId: 'icebox',
    side: 'defense',
    name: 'ดันชิง B Green + Garage ต้นรอบ',
    roundType: 'bonus',
    smokes: [
      { x: 37.5, y: 38.0, label: 'B Garage' },
      { x: 48.5, y: 80.5, label: 'A Belt / Nest' },
    ],
    routes: [
      ['B Site', 'B Yellow', 'B Green', 'B Garage'],
      ['A Rafters', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 41.5, y: 33.0 }, label: 'แฟลชชิง B Green' },
    ],
    notes: [
      'ดันยึดพื้นที่ B Green เพื่อเช็คข่าวฝั่ง B — หากว่างให้ดึงคนกลับไปซ้อน Mid และ A',
    ],
  },

  // ==================== PEARL ====================
  {
    id: 'pearl-attack-b',
    mapId: 'pearl',
    side: 'attack',
    name: 'B Long Post-Plant Execute',
    roundType: 'full',
    smokes: [
      { x: 25.5, y: 33.0, label: 'B Tower' },
      { x: 13.0, y: 35.5, label: 'B Hall (CT)' },
      { x: 36.0, y: 51.0, label: 'B Link' },
    ],
    routes: [
      ['Atk Spawn', 'B Club', 'B Ramp', 'B Main', { x: 16.0, y: 55.5 }, 'B Site'],
      ['Mid Plaza', 'B Link', { x: 36.0, y: 51.0 }, 'B Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 20.0, y: 42.5 }, label: 'สแกน B Screen/Tower' },
      { kind: 'spike', pos: { x: 17.5, y: 49.0 }, label: 'วาง Spike เปิด B Long' },
    ],
    notes: [
      'Smoke ปิดขอบ B Tower (Heaven), ปากทาง B Hall (CT) และ B Link เพื่อปิดทางรีเทค',
      'ยึด B Main/Ramp แล้ววาง Spike ตำแหน่งเปิดทาง B Long เพื่อถอยมาคุมระยะไกล',
    ],
  },
  {
    id: 'pearl-attack-a',
    mapId: 'pearl',
    side: 'attack',
    name: 'A Split (A Main + A Art)',
    roundType: 'full',
    smokes: [
      { x: 85.5, y: 30.0, label: 'A Flowers / CT' },
      { x: 92.5, y: 32.0, label: 'A Secret / Dugout' },
      { x: 57.5, y: 47.0, label: 'Mid Connector' },
    ],
    routes: [
      ['Atk Spawn', 'A Restaurant', 'A Main', { x: 83.5, y: 41.0 }, 'A Site'],
      ['Mid Plaza', 'Mid Doors', 'A Art', 'A Link', { x: 79.5, y: 44.0 }, 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 83.5, y: 41.0 }, label: 'แฟลชออก A Main' },
      { kind: 'spike', pos: { x: 90.0, y: 40.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'แบ่ง 2 คนยึด Mid Plaza → Mid Doors → A Art เพื่อตีโอบทางเชื่อม A Link',
      '3 คนบุกปากทาง A Main พร้อม Smoke ปิด A Flowers และ Secret/Dugout',
    ],
  },
  {
    id: 'pearl-defense-mid',
    mapId: 'pearl',
    side: 'defense',
    name: 'คุม Mid Connector + B Ramp',
    roundType: 'full',
    smokes: [
      { x: 52.5, y: 58.0, label: 'Mid Doors' },
      { x: 16.0, y: 55.5, label: 'B Main' },
      { x: 83.5, y: 41.0, label: 'A Main' },
    ],
    routes: [
      ['Def Records', 'Mid Connector', 'Mid Doors'],
      ['B Tower', 'B Site'],
      ['A Flowers', 'A Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 76.0, y: 51.0 }, label: 'กันคนย่อง A Art' },
      { kind: 'recon', pos: { x: 15.0, y: 58.0 }, label: 'สแกน B Long' },
    ],
    notes: [
      'คุม Mid Connector ให้แน่นเพื่อไม่ให้ฝั่งบุกเจาะทั้ง A Art และ B Link',
      'Smoke ปิดปากทาง B Main / A Main เพื่อชะลอการวาง Spike เปิด Long',
    ],
  },
  {
    id: 'pearl-defense-apush',
    mapId: 'pearl',
    side: 'defense',
    name: 'ดันชิง A Main + Restaurant',
    roundType: 'pistol',
    smokes: [
      { x: 72.5, y: 52.5, label: 'A Restaurant' },
      { x: 16.0, y: 55.5, label: 'B Main' },
    ],
    routes: [
      ['A Site', 'A Main', 'A Restaurant'],
      ['B Screen', 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 79.5, y: 42.5 }, label: 'แฟลชสวน A Main' },
    ],
    notes: [
      'ดันยึด A Main ช่วงต้นรอบเพื่อรู้ตำแหน่งบุก — ถ้าว่างให้รีบขยับไปช่วย B Ramp',
    ],
  },

  // ==================== BREEZE ====================
  {
    id: 'breeze-attack-a',
    mapId: 'breeze',
    side: 'attack',
    name: 'A Execute + Mid Wood Doors',
    roundType: 'full',
    smokes: [
      { x: 79.0, y: 31.0, label: 'A Bridge (CT)' },
      { x: 74.5, y: 48.0, label: 'A Stairs / Hall' },
      { x: 48.5, y: 25.5, label: 'Mid Nest' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Shop', { x: 81.0, y: 61.0 }, 'A Pyramids', 'A Site'],
      ['Mid Bottom', 'Mid Pillar', 'Mid Wood Doors', 'Mid Hall', 'A Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 88.0, y: 46.0 }, label: 'สแกนหลัง Pyramids' },
      { kind: 'spike', pos: { x: 86.5, y: 48.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'Smoke ปิดปากทาง A Bridge, ช่องทางเดิน A Hall และหน้าต่าง Mid Nest ตัดระยะสไนเปอร์',
      '2 คนเจาะ Mid Wood Doors บีบข้างไซท์ A พร้อมกับทีมหลักที่ออกปากทาง A Shop',
    ],
  },
  {
    id: 'breeze-attack-b',
    mapId: 'breeze',
    side: 'attack',
    name: 'B Main + B Elbow Execute',
    roundType: 'full',
    smokes: [
      { x: 22.0, y: 27.5, label: 'B Wall / Back' },
      { x: 36.5, y: 25.5, label: 'Def Arches (CT)' },
      { x: 26.5, y: 38.5, label: 'B Tunnel' },
    ],
    routes: [
      ['Atk Spawn', 'B Window', 'B Main', { x: 12.5, y: 49.5 }, 'B Site'],
      ['Mid Bottom', 'Mid Cannon', 'B Elbow', 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 12.5, y: 49.5 }, label: 'แฟลชออก B Main' },
      { kind: 'spike', pos: { x: 9.5, y: 40.0 }, label: 'วาง Spike หลัง Pillar B' },
    ],
    notes: [
      'Smoke ปิดปากทาง B Wall, Def Arches และทางเชื่อม B Tunnel พอดีช่องทางเดิน',
      'แบ่ง 2 คนเข้าทาง Mid Cannon → B Elbow เพื่อบีบไซท์ B จาก 2 ทาง',
    ],
  },
  {
    id: 'breeze-attack-eco',
    mapId: 'breeze',
    side: 'attack',
    name: 'Mid Cannon → A Bridge ไว (Pistol/Eco)',
    roundType: 'pistol',
    smokes: [
      { x: 48.5, y: 25.5, label: 'Mid Nest' },
      { x: 79.0, y: 31.0, label: 'A Bridge (CT)' },
    ],
    routes: [
      ['Atk Spawn', 'Mid Bottom', 'Mid Pillar', 'Mid Wood Doors', 'Mid Hall', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 65.0, y: 49.5 }, label: 'แฟลชเปิดประตูไม้' },
      { kind: 'spike', pos: { x: 87.5, y: 49.0 }, label: 'วาง Spike เร็วไซท์ A' },
    ],
    notes: [
      'เดินรวมกลุ่ม 5 คนเข้าทาง Mid Pillar เพื่อลดระยะปืนสั้นแล้วทะลุประตูไม้เข้าไซท์ A',
    ],
  },
  {
    id: 'breeze-defense-std',
    mapId: 'breeze',
    side: 'defense',
    name: 'คุม Mid Nest + ซ้อนไซท์ระยะไกล',
    roundType: 'full',
    smokes: [
      { x: 81.0, y: 61.0, label: 'A Shop' },
      { x: 12.5, y: 49.5, label: 'B Main' },
      { x: 50.0, y: 47.0, label: 'Mid Top / Pillar' },
    ],
    routes: [
      ['Def Spawn', 'A Bridge', 'A Site'],
      ['Def Spawn', 'Mid Nest', 'Mid Top'],
      ['Def Arches', 'B Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 27.0, y: 38.5 }, label: 'กันคนอ้อม B Tunnel' },
      { kind: 'recon', pos: { x: 49.8, y: 54.0 }, label: 'สแกน Mid ต้นรอบ' },
    ],
    notes: [
      'ให้คนถือปืนยาว/Operator ยืนคุม Mid Nest และ A Bridge เพื่อส่องพื้นที่เปิดกว้าง',
      'Smoke ปิดปากทางออก A Shop และ B Main เพื่อตัดระยะเข้าทำ',
    ],
  },
  {
    id: 'breeze-defense-apush',
    mapId: 'breeze',
    side: 'defense',
    name: 'ดันชิง A Hall/Shop + Retake B',
    roundType: 'bonus',
    smokes: [
      { x: 75.0, y: 74.0, label: 'A Lobby / Shop' },
      { x: 12.5, y: 49.5, label: 'B Main' },
    ],
    routes: [
      ['A Site', 'A Pyramids', 'A Shop'],
      ['Def Arches', 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 80.0, y: 63.0 }, label: 'แฟลชชิง A Shop' },
    ],
    notes: [
      'ดันเช็ค A Shop ต้นรอบเพื่อเก็บข้อมูล — หากไม่มีคนบุกให้หมุนซ้อน Mid กับ B ทันที',
    ],
  },

  // ==================== FRACTURE ====================
  {
    id: 'fracture-attack-a',
    mapId: 'fracture',
    side: 'attack',
    name: 'บีบไซท์ A (A Main + A Drop/Dish)',
    roundType: 'full',
    smokes: [
      { x: 71.0, y: 50.0, label: 'A Link (CT)' },
      { x: 74.5, y: 58.5, label: 'A Rope / Sands' },
      { x: 78.5, y: 44.5, label: 'A Drop' },
    ],
    routes: [
      ['Atk Spawn', 'A Hall', 'A Door', 'A Main', { x: 85.0, y: 62.5 }, 'A Site'],
      ['Atk Bridge', 'A Gate', 'A Dish', { x: 78.5, y: 44.5 }, 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 85.0, y: 62.5 }, label: 'แฟลชออก A Main' },
      { kind: 'molly', pos: { x: 81.5, y: 52.5 }, label: 'ไล่คนบนไซท์ A' },
      { kind: 'spike', pos: { x: 82.0, y: 55.0 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'ใช้ซิปไลน์ไปฝั่ง A Gate → A Dish 2-3 คน เพื่อกระโดดลง A Drop พร้อมทีม A Main',
      'Smoke ปิดปากทาง A Link (CT) และช่อง A Rope/Sands เพื่อตัดทางรีเทคของฝั่งรับ',
    ],
  },
  {
    id: 'fracture-attack-b',
    mapId: 'fracture',
    side: 'attack',
    name: 'บีบไซท์ B (B Main + B Arcade)',
    roundType: 'full',
    smokes: [
      { x: 30.0, y: 46.0, label: 'B Link (CT)' },
      { x: 29.5, y: 56.5, label: 'B Canteen' },
      { x: 15.5, y: 45.0, label: 'B Tower' },
    ],
    routes: [
      ['Atk Spawn', 'B Tree', 'B Main', 'B Tunnel', { x: 18.5, y: 59.5 }, 'B Site'],
      ['Atk Bridge', 'B Bench', 'B Arcade', 'B Tower', 'B Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 12.5, y: 51.5 }, label: 'สแกน B Site' },
      { kind: 'spike', pos: { x: 14.0, y: 52.5 }, label: 'วาง Spike ไซท์ B' },
    ],
    notes: [
      '2 คนข้ามซิปไลน์มายึด B Bench → B Arcade เพื่อกดดันจาก B Tower',
      '3 คนดัน B Main → B Tunnel พร้อม Smoke ปิดช่อง B Link, Canteen และขอบ B Tower',
    ],
  },
  {
    id: 'fracture-attack-pistol',
    mapId: 'fracture',
    side: 'attack',
    name: '5-Man A Drop Fast Rush (Pistol)',
    roundType: 'pistol',
    smokes: [
      { x: 71.0, y: 50.0, label: 'A Link (CT)' },
      { x: 74.5, y: 58.5, label: 'A Rope' },
    ],
    routes: [
      ['Atk Bridge', 'A Gate', 'A Dish', 'A Drop', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 78.0, y: 43.0 }, label: 'แฟลชก่อนลง Drop' },
      { kind: 'spike', pos: { x: 82.0, y: 52.0 }, label: 'วาง Spike เร็ว' },
    ],
    notes: [
      'ข้ามซิปไลน์ทั้ง 5 คนมายึด Dish แล้วลง A Drop พร้อมกันในรอบปืนพก',
    ],
  },
  {
    id: 'fracture-defense-aggro',
    mapId: 'fracture',
    side: 'defense',
    name: 'ดันชิงพื้นที่ฝั่ง B Arcade / A Main',
    roundType: 'full',
    smokes: [
      { x: 18.5, y: 59.5, label: 'B Main / Tunnel' },
      { x: 73.0, y: 35.0, label: 'A Dish' },
    ],
    routes: [
      ['B Tower', 'B Arcade', 'B Bench'],
      ['Def Spawn', 'A Link', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 24.5, y: 35.5 }, label: 'แฟลชชิง Arcade' },
      { kind: 'wall', pos: { x: 78.5, y: 44.5 }, label: 'สกัด A Drop' },
    ],
    notes: [
      'Fracture ฝั่งรับต้องกล้าดันชิงพื้นที่ 1 ฝั่งต้นรอบเพื่อลดมุมโดนโอบ 2 ทาง',
    ],
  },
  {
    id: 'fracture-defense-apush',
    mapId: 'fracture',
    side: 'defense',
    name: 'ดันยึด A Hall + Crossfire B',
    roundType: 'bonus',
    smokes: [
      { x: 76.0, y: 71.5, label: 'A Door / Hall' },
      { x: 25.0, y: 34.5, label: 'B Arcade' },
    ],
    routes: [
      ['A Site', 'A Main', 'A Door', 'A Hall'],
      ['Def Spawn', 'B Canteen', 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 72.0, y: 70.0 }, label: 'แฟลชชิง A Hall' },
    ],
    notes: [
      'ส่ง 2 คนดันยึด A Hall/Door เพื่อตัดทาง A Main แล้วดึงคนซ้อนเข้า Def Spawn คุม B',
    ],
  },

  // ==================== ABYSS ====================
  {
    id: 'abyss-attack-a',
    mapId: 'abyss',
    side: 'attack',
    name: 'A Main + A Vent Split ผ่าน Mid',
    roundType: 'full',
    smokes: [
      { x: 37.5, y: 14.5, label: 'A Security (CT)' },
      { x: 48.5, y: 22.0, label: 'A Tower' },
      { x: 43.5, y: 31.0, label: 'A Vent / Bridge' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', { x: 58.0, y: 17.5 }, 'A Site'],
      ['Mid Bend', 'Mid Bottom', 'Mid Catwalk', 'A Vent', 'A Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 47.0, y: 15.0 }, label: 'เช็ค A Tower / Site' },
      { kind: 'spike', pos: { x: 49.5, y: 15.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'Smoke ปิดปากทาง A Security (CT), ขอบ A Tower และช่อง A Vent เพื่อตัดทางหมุนฝั่งรับ',
      '2 คนเจาะ Mid Catwalk → A Vent เพื่อบีบไซท์ A จากด้านใน',
    ],
  },
  {
    id: 'abyss-attack-b',
    mapId: 'abyss',
    side: 'attack',
    name: 'B Main + Mid Catwalk Execute',
    roundType: 'full',
    smokes: [
      { x: 32.5, y: 83.5, label: 'B Tower' },
      { x: 32.5, y: 74.0, label: 'B Link (CT)' },
      { x: 43.0, y: 52.0, label: 'Mid Library' },
    ],
    routes: [
      ['Atk Spawn', 'B Lobby', 'B Nest', 'B Main', { x: 55.5, y: 86.0 }, 'B Site'],
      ['Mid Bottom', 'Mid Library', 'B Link', { x: 32.5, y: 74.0 }, 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 55.5, y: 86.0 }, label: 'แฟลชออก B Main' },
      { kind: 'spike', pos: { x: 43.5, y: 86.5 }, label: 'วาง Spike ใกล้ Danger' },
    ],
    notes: [
      'Smoke ปิดขอบ B Tower, ปากทาง B Link และ Mid Library ระวังขอบเหวที่ B Danger',
    ],
  },
  {
    id: 'abyss-attack-pistol',
    mapId: 'abyss',
    side: 'attack',
    name: 'Fast A Main 5 คน (Pistol/Eco)',
    roundType: 'pistol',
    smokes: [
      { x: 48.5, y: 22.0, label: 'A Tower' },
      { x: 37.5, y: 14.5, label: 'A Security (CT)' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', { x: 58.0, y: 17.5 }, 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 58.0, y: 17.5 }, label: 'แฟลชออก A Main' },
      { kind: 'spike', pos: { x: 49.0, y: 15.0 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'โถมเข้า A Main ไวพร้อมแฟลชและ Smoke ปิด A Tower + Security เพื่อตัดมุมสูง',
    ],
  },
  {
    id: 'abyss-defense-mid',
    mapId: 'abyss',
    side: 'defense',
    name: 'คุม Mid Library + High Ground Tower',
    roundType: 'full',
    smokes: [
      { x: 58.0, y: 17.5, label: 'A Main' },
      { x: 55.5, y: 86.0, label: 'B Main' },
      { x: 51.0, y: 50.0, label: 'Mid Bottom' },
    ],
    routes: [
      ['Def Spawn', 'A Security', 'A Tower'],
      ['Def Spawn', 'Mid Top', 'Mid Library'],
      ['B Link', 'B Tower'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 46.5, y: 35.5 }, label: 'กันคนย่อง Vent' },
    ],
    notes: [
      'คุม Mid Library และวางสกิลดัก A Vent พร้อม Smoke ปิดปากทาง A Main และ B Main',
    ],
  },
  {
    id: 'abyss-defense-retake',
    mapId: 'abyss',
    side: 'defense',
    name: 'Retake A (Tower + Secret) + ดัน B Nest',
    roundType: 'retake',
    smokes: [
      { x: 58.0, y: 17.5, label: 'A Main' },
      { x: 65.5, y: 86.0, label: 'B Nest / Main' },
    ],
    routes: [
      ['Def Spawn', 'A Security', { x: 37.5, y: 14.5 }, 'A Site'],
      ['A Tower', 'A Site'],
      ['B Site', 'B Main', 'B Nest'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 37.5, y: 14.5 }, label: 'แฟลชรีเทค A' },
    ],
    notes: [
      'ดันเช็คข่าว B Nest ต้นรอบแล้วดึงคนมาช่วยรีเทค A จากมุมสูง Tower และ Secret พร้อมกัน',
    ],
  },

  // ==================== CORRODE ====================
  {
    id: 'corrode-attack-a',
    mapId: 'corrode',
    side: 'attack',
    name: 'A Main + Mid Window Split',
    roundType: 'full',
    smokes: [
      { x: 31.5, y: 24.5, label: 'A Crane (CT)' },
      { x: 38.5, y: 16.5, label: 'A Elbow' },
      { x: 39.5, y: 49.0, label: 'Mid Top / Stairs' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', 'A Pocket', 'A Site'],
      ['Mid Bottom', 'Mid Window', 'A Link', { x: 45.0, y: 34.0 }, 'A Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 39.0, y: 24.5 }, label: 'สแกน A Crane/Site' },
      { kind: 'spike', pos: { x: 40.5, y: 26.0 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'Smoke ปิดปากทาง A Crane, ช่อง A Elbow และ Mid Top/Stairs เพื่อปิดทางยิงซ้อน',
      '2 คนยึด Mid Window → A Link บีบเข้าด้านข้างไซท์ A พร้อมกัน',
    ],
  },
  {
    id: 'corrode-attack-b',
    mapId: 'corrode',
    side: 'attack',
    name: 'B Main + Mid Stairs Execute',
    roundType: 'full',
    smokes: [
      { x: 33.5, y: 72.5, label: 'B Tower' },
      { x: 28.5, y: 75.5, label: 'B Arch / Elbow' },
      { x: 40.5, y: 62.5, label: 'B Link' },
    ],
    routes: [
      ['Atk Spawn', 'B Lobby', 'B Main', { x: 53.0, y: 69.5 }, 'B Site'],
      ['Mid Bottom', 'Mid Stairs', 'B Link', { x: 40.5, y: 62.5 }, 'B Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 53.0, y: 69.5 }, label: 'แฟลชออก B Main' },
      { kind: 'spike', pos: { x: 44.5, y: 69.5 }, label: 'วาง Spike ไซท์ B' },
    ],
    notes: [
      'Smoke ปิดขอบ B Tower, ช่อง B Arch และ B Link เพื่อตัดตัวป้องกันมุมสูงและทางหมุน',
    ],
  },
  {
    id: 'corrode-attack-pistol',
    mapId: 'corrode',
    side: 'attack',
    name: 'A Pocket Fast Hit (Pistol/Eco)',
    roundType: 'pistol',
    smokes: [
      { x: 31.5, y: 24.5, label: 'A Crane (CT)' },
      { x: 38.5, y: 16.5, label: 'A Elbow' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', 'A Pocket', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 46.5, y: 15.0 }, label: 'แฟลชเข้า Pocket' },
      { kind: 'spike', pos: { x: 40.5, y: 25.5 }, label: 'วาง Spike เร็ว' },
    ],
    notes: [
      'เร่งสปีดเข้า A Pocket 5 คนเพื่อปิดมุมยิงกว้างของปืนยาวฝั่งรับ',
    ],
  },
  {
    id: 'corrode-defense-std',
    mapId: 'corrode',
    side: 'defense',
    name: 'คุม Mid Top/Window + ตั้งรับ 2-1-2',
    roundType: 'full',
    smokes: [
      { x: 55.0, y: 11.5, label: 'A Main' },
      { x: 53.0, y: 69.5, label: 'B Main' },
      { x: 49.0, y: 49.0, label: 'Mid Bottom' },
    ],
    routes: [
      ['Def Spawn', 'A Crane', 'A Site'],
      ['Def Spawn', 'Mid Window', 'Mid Top'],
      ['B Arch', 'B Tower', 'B Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 53.5, y: 69.5 }, label: 'สกัดปาก B Main' },
      { kind: 'recon', pos: { x: 50.0, y: 49.0 }, label: 'สแกน Mid ต้นรอบ' },
    ],
    notes: [
      'คุม Mid Top และ Mid Window เพื่อสกัดการ Split ผ่าน A Link / B Link พร้อม Smoke ปิด A Main / B Main',
    ],
  },
  {
    id: 'corrode-defense-retake',
    mapId: 'corrode',
    side: 'defense',
    name: 'Retake A (Crane + Link) + ดัน B Main',
    roundType: 'retake',
    smokes: [
      { x: 55.0, y: 11.5, label: 'A Main' },
      { x: 63.0, y: 66.5, label: 'B Lobby' },
    ],
    routes: [
      ['Def Spawn', 'A Crane', { x: 31.5, y: 24.5 }, 'A Site'],
      ['Mid Window', 'A Link', { x: 45.0, y: 34.0 }, 'A Site'],
      ['B Site', 'B Main'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 38.5, y: 16.5 }, label: 'แฟลชรีเทค A' },
    ],
    notes: [
      'ดันเช็คข่าว B Main แล้วรวมทีมรีเทคไซท์ A จาก A Crane และ A Link พร้อมกัน',
    ],
  },

  // ==================== SUMMIT ====================
  {
    id: 'summit-attack-a',
    mapId: 'summit',
    side: 'attack',
    name: 'A Split (A Main + A Link)',
    roundType: 'full',
    smokes: [
      { x: 81.5, y: 31.5, label: 'A Art (CT)' },
      { x: 92.5, y: 31.0, label: 'A Cave' },
      { x: 70.5, y: 38.0, label: 'A Link' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', 'A Garden', 'A Site'],
      ['Mid Top', 'Mid Bend', 'A Link', { x: 70.5, y: 38.0 }, 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 83.5, y: 40.5 }, label: 'แฟลชเข้า A Garden' },
      { kind: 'spike', pos: { x: 90.0, y: 40.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'Smoke ปิดช่องทางเดิน A Art, A Cave และ A Link เพื่อตัดมุมซ้อนจากฐานฝั่งรับ',
      '3 คนดัน A Main → A Garden คู่กับ 2 คนที่เจาะ Mid Bend → A Link',
    ],
  },
  {
    id: 'summit-attack-b',
    mapId: 'summit',
    side: 'attack',
    name: 'B Main + B Trophy/Drop Crunch',
    roundType: 'full',
    smokes: [
      { x: 16.0, y: 26.5, label: 'B Tower' },
      { x: 23.5, y: 23.0, label: 'B Gym / Trophy' },
      { x: 27.5, y: 39.5, label: 'B Link' },
    ],
    routes: [
      ['Atk Spawn', 'B Lobby', 'B Main', { x: 16.5, y: 42.5 }, 'B Site'],
      ['Mid Top', 'Mid Fountain', 'B Link', 'B Trophy', 'B Drop', 'B Site'],
    ],
    utilities: [
      { kind: 'recon', pos: { x: 15.0, y: 32.5 }, label: 'สแกนไซท์ B' },
      { kind: 'spike', pos: { x: 14.5, y: 35.0 }, label: 'วาง Spike ไซท์ B' },
    ],
    notes: [
      'Smoke ปิดขอบ B Tower, B Gym และ B Link แล้วส่งทีมยึด Mid Fountain → B Trophy เพื่อลง B Drop',
    ],
  },
  {
    id: 'summit-attack-pistol',
    mapId: 'summit',
    side: 'attack',
    name: 'A Garden Fast Rush (Pistol/Eco)',
    roundType: 'pistol',
    smokes: [
      { x: 81.5, y: 31.5, label: 'A Art (CT)' },
      { x: 92.5, y: 31.0, label: 'A Cave' },
    ],
    routes: [
      ['Atk Spawn', 'A Lobby', 'A Main', 'A Garden', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 83.5, y: 40.5 }, label: 'แฟลชเปิด Garden' },
      { kind: 'spike', pos: { x: 90.0, y: 40.5 }, label: 'วาง Spike ไซท์ A' },
    ],
    notes: [
      'เร่งบุกผ่าน A Garden 5 คนในรอบปืนพกก่อนฝั่งรับหมุนจาก B ทัน',
    ],
  },
  {
    id: 'summit-defense-std',
    mapId: 'summit',
    side: 'defense',
    name: 'คุม Mid Fountain + B Trophy',
    roundType: 'full',
    smokes: [
      { x: 74.5, y: 50.0, label: 'A Main' },
      { x: 16.5, y: 42.5, label: 'B Main' },
      { x: 51.0, y: 48.0, label: 'Mid Fountain' },
    ],
    routes: [
      ['Def Spawn', 'A Art', 'A Site'],
      ['Def Spawn', 'Mid Window', 'Mid Bottom'],
      ['B Gym', 'B Tower', 'B Site'],
    ],
    utilities: [
      { kind: 'wall', pos: { x: 8.5, y: 26.5 }, label: 'คุมทางลง B Drop' },
      { kind: 'recon', pos: { x: 51.0, y: 54.0 }, label: 'เช็ค Mid ต้นรอบ' },
    ],
    notes: [
      'คุม Mid Window / Bottom เพื่ออ่านเกมว่าอีกฝั่งจะเจาะ A Link หรือ B Link',
      'วางสกิลสกัดที่ B Drop และ Smoke ปิดปากทาง A Main / B Main เพื่อถ่วงเวลา',
    ],
  },
  {
    id: 'summit-defense-bpush',
    mapId: 'summit',
    side: 'defense',
    name: 'ดันชิง B Main + Retake A Art',
    roundType: 'retake',
    smokes: [
      { x: 22.5, y: 52.5, label: 'B Lobby' },
      { x: 83.5, y: 40.5, label: 'A Garden' },
    ],
    routes: [
      ['B Site', 'B Main', 'B Lobby'],
      ['Def Spawn', 'A Cave', 'A Art', 'A Site'],
    ],
    utilities: [
      { kind: 'flash', pos: { x: 17.5, y: 46.5 }, label: 'แฟลชชิง B Main' },
    ],
    notes: [
      'ดันยึด B Main ต้นรอบเพื่อเก็บข้อมูล — หากบุก A ให้รวมทีมรีเทคจาก A Cave และ A Art',
    ],
  },

  // ==================== TDM MAPS ====================
  {
    id: 'district-attack-mid',
    mapId: 'district',
    side: 'attack',
    name: 'คุม Mid & ซอยข้าง (TDM Split)',
    roundType: 'full',
    smokes: [{ x: 50, y: 48, label: 'Mid Choke' }],
    routes: [
      [{ x: 25, y: 74 }, { x: 24, y: 50 }, { x: 36, y: 42 }],
      [{ x: 50, y: 74 }, { x: 50, y: 50 }],
      [{ x: 75, y: 74 }, { x: 75, y: 50 }, { x: 64, y: 42 }],
    ],
    utilities: [{ kind: 'flash', pos: { x: 50, y: 53 }, label: 'แฟลชชิงเลนกลาง' }],
    notes: [
      'คุมจุดเกิดอาวุธเลนซ้าย-ขวาและส่ง 2 คนยึดตรงกลางเพื่อสร้าง Crossfire',
    ],
  },
  {
    id: 'district-defense-hold',
    mapId: 'district',
    side: 'defense',
    name: 'ตั้งโซนดักซอย + คุม Orb',
    roundType: 'full',
    smokes: [{ x: 50, y: 52, label: 'Mid Choke' }],
    routes: [
      [{ x: 28, y: 30 }, { x: 26, y: 48 }],
      [{ x: 50, y: 28 }, { x: 50, y: 46 }],
      [{ x: 72, y: 30 }, { x: 74, y: 48 }],
    ],
    utilities: [{ kind: 'recon', pos: { x: 50, y: 49 }, label: 'เช็คเลนกลาง' }],
    notes: [
      'คุมพื้นที่ Orb ฝั่งตัวเองแล้วดึงมุมยิงคู่กับเพื่อน อย่าดันลึกเกินจุดเกิดศัตรู',
    ],
  },
  {
    id: 'kasbah-attack-mid',
    mapId: 'kasbah',
    side: 'attack',
    name: 'คุมระเบียงสูง + ลานกลาง',
    roundType: 'full',
    smokes: [{ x: 50, y: 44, label: 'Plaza High' }],
    routes: [
      [{ x: 24, y: 76 }, { x: 24, y: 50 }],
      [{ x: 50, y: 78 }, { x: 50, y: 50 }],
      [{ x: 76, y: 76 }, { x: 76, y: 50 }],
    ],
    utilities: [{ kind: 'flash', pos: { x: 50, y: 52 }, label: 'แฟลชลานกลาง' }],
    notes: [
      'ยึดระเบียงข้างเพื่อคุมมุมสูงเหนือลานกลาง Kasbah และเก็บอาวุธกลาง',
    ],
  },
  {
    id: 'kasbah-defense-hold',
    mapId: 'kasbah',
    side: 'defense',
    name: 'Crossfire ซ้าย-ขวา คุมป้อม',
    roundType: 'full',
    smokes: [{ x: 50, y: 56, label: 'Plaza Entry' }],
    routes: [
      [{ x: 26, y: 24 }, { x: 28, y: 48 }],
      [{ x: 74, y: 24 }, { x: 72, y: 48 }],
    ],
    utilities: [{ kind: 'molly', pos: { x: 50, y: 50 }, label: 'กันคนกลางลาน' }],
    notes: [
      'คุมสองปีกซ้ายขวาเพื่อช่วยกันยิงตัดศัตรูที่วิ่งผ่านลานเปิดตรงกลาง',
    ],
  },
  {
    id: 'drift-attack-mid',
    mapId: 'drift',
    side: 'attack',
    name: 'คุมเลนยาวกลาง + สไลด์อ้อมข้าง',
    roundType: 'full',
    smokes: [{ x: 50, y: 46, label: 'Mid Lane' }],
    routes: [
      [{ x: 22, y: 76 }, { x: 22, y: 48 }],
      [{ x: 50, y: 78 }, { x: 50, y: 50 }],
      [{ x: 78, y: 76 }, { x: 78, y: 48 }],
    ],
    utilities: [{ kind: 'wall', pos: { x: 50, y: 48 }, label: 'บังสายตาเลนกลาง' }],
    notes: [
      'ใช้ Smoke/Wall ตัดสายตาเลนกลางแล้วโอบออกทางซอยข้างเพื่อยิงข้าง',
    ],
  },
  {
    id: 'drift-defense-hold',
    mapId: 'drift',
    side: 'defense',
    name: 'ตั้งรับระยะไกล + ดักปีกข้าง',
    roundType: 'full',
    smokes: [{ x: 50, y: 54, label: 'Mid Choke' }],
    routes: [
      [{ x: 50, y: 22 }, { x: 50, y: 44 }],
      [{ x: 24, y: 26 }, { x: 24, y: 48 }],
      [{ x: 76, y: 26 }, { x: 76, y: 48 }],
    ],
    utilities: [{ kind: 'recon', pos: { x: 50, y: 50 }, label: 'สแกนเลนกลาง' }],
    notes: [
      'วาง 1 คนถือปืนระยะไกลกลางแผนที่ และอีก 4 คนคุมปีกข้างทั้งสองฝั่ง',
    ],
  },
  {
    id: 'glitch-attack-mid',
    mapId: 'glitch',
    side: 'attack',
    name: 'เจาะเลนกลาง 2 โซน + อ้อมข้าง',
    roundType: 'full',
    smokes: [{ x: 50, y: 42, label: 'Mid Glitch' }],
    routes: [
      [{ x: 25, y: 74 }, { x: 25, y: 48 }],
      [{ x: 50, y: 76 }, { x: 50, y: 50 }],
      [{ x: 75, y: 74 }, { x: 75, y: 48 }],
    ],
    utilities: [{ kind: 'flash', pos: { x: 50, y: 50 }, label: 'แฟลชเลนกลาง' }],
    notes: [
      'คุมทางเชื่อมระหว่างโซน Sunset กับ Haven ใน Glitch เพื่อดึงจังหวะเกมเร็ว',
    ],
  },
  {
    id: 'glitch-defense-hold',
    mapId: 'glitch',
    side: 'defense',
    name: 'คุมโซนบน + ดักมุมแคบข้าง',
    roundType: 'full',
    smokes: [{ x: 50, y: 56, label: 'Mid Entry' }],
    routes: [
      [{ x: 28, y: 24 }, { x: 28, y: 46 }],
      [{ x: 72, y: 24 }, { x: 72, y: 46 }],
    ],
    utilities: [{ kind: 'molly', pos: { x: 50, y: 50 }, label: 'ถ่วงกลางแผนที่' }],
    notes: [
      'ใช้สกิลหน่วงพื้นที่กลางและคุมมุมยกระดับเพื่อแลกคิลได้เปรียบ',
    ],
  },
  {
    id: 'piazza-attack-mid',
    mapId: 'piazza',
    side: 'attack',
    name: 'คุมจัตุรัสกลาง + ปีกซ้าย-ขวา',
    roundType: 'full',
    smokes: [{ x: 50, y: 43, label: 'Mid Piazza' }],
    routes: [
      [{ x: 26, y: 68 }, { x: 28, y: 48 }],
      [{ x: 50, y: 69 }, { x: 50, y: 50 }],
      [{ x: 74, y: 68 }, { x: 72, y: 48 }],
    ],
    utilities: [{ kind: 'flash', pos: { x: 50, y: 52 }, label: 'แฟลชจัตุรัส' }],
    notes: [
      'คุมขอบจัตุรัส Piazza และใช้ Smoke ตัดระยะสายตาก่อนเดินเก็บอาวุธ',
    ],
  },
  {
    id: 'piazza-defense-hold',
    mapId: 'piazza',
    side: 'defense',
    name: 'Crossfire รอบจัตุรัสกลาง',
    roundType: 'full',
    smokes: [{ x: 50, y: 57, label: 'Square Entry' }],
    routes: [
      [{ x: 26, y: 32 }, { x: 26, y: 48 }],
      [{ x: 74, y: 32 }, { x: 74, y: 48 }],
    ],
    utilities: [{ kind: 'recon', pos: { x: 50, y: 50 }, label: 'สแกนจัตุรัส' }],
    notes: [
      'จับคู่ยิงไขว้ซ้าย-ขวาคุมจัตุรัสกลางเพื่อเก็บรอบเร็ว',
    ],
  },
];

export function resolvePoint(
  map: ValorantMap,
  point: string | { x: number; y: number }
): { x: number; y: number; label?: string } | null {
  if (typeof point !== 'string') return point;
  const found = map.callouts.find((c) => c.key.toLowerCase() === point.toLowerCase());
  if (found) return { x: found.x, y: found.y, label: found.key };
  return null;
}

export const CURRENT_COORD_VERSION = 2;

export function buildPlayFromPreset(seed: PresetPlanSeed, map: ValorantMap): StrategyPlay {
  const elements: BoardElements = {
    strokes: [],
    markers: [],
  };

  seed.routes.forEach((routePts, idx) => {
    const resolved = routePts
      .map((p) => resolvePoint(map, p))
      .filter((p): p is { x: number; y: number } => p !== null);
    if (resolved.length >= 2) {
      elements.strokes.push({
        id: `${seed.id}-route-${idx}`,
        kind: 'route',
        points: resolved,
        color: seed.side === 'defense' ? '#22D3EE' : '#34D399',
        dashed: true,
      });
    }
  });

  seed.smokes.forEach((sm, idx) => {
    const pt = resolvePoint(map, sm);
    if (pt) {
      elements.markers.push({
        id: `${seed.id}-smoke-${idx}`,
        kind: 'smoke',
        x: pt.x,
        y: pt.y,
        label: typeof sm === 'string' ? sm : sm.label ?? `${idx + 1}`,
      });
    }
  });

  (seed.utilities ?? []).forEach((util, idx) => {
    const pt = resolvePoint(map, util.pos);
    if (pt) {
      elements.markers.push({
        id: `${seed.id}-util-${idx}`,
        kind: util.kind,
        x: pt.x,
        y: pt.y,
        label: util.label,
      });
    }
  });

  return {
    id: seed.id,
    mapId: seed.mapId,
    side: seed.side,
    name: seed.name,
    roundType: seed.roundType,
    isPreset: true,
    elements,
    steps: seed.notes.map((text, idx) => ({
      id: `${seed.id}-step-${idx}`,
      text,
      done: false,
    })),
    assignments: {},
    notes: '',
    updatedAt: 0,
    coordVersion: CURRENT_COORD_VERSION,
  };
}
