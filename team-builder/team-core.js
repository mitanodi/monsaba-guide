import { groupedRoles } from '../my-monsaba/roster-core.js';
import '../family-display.js';

export const TEAM_KEY = 'monsabaTeamBuilds:v1';
export const DRAFT_KEY = 'monsabaFormationDraft:v2';
export const MODE_DRAFTS_KEY = 'monsabaFormationModeDrafts:v1';
export const HANDOFF_KEY = 'monsabaBoardTeamHandoff:v1';
export const TEAM_VERSION = 5;
export const SHARE_VERSION = 6;
export const FREE_SLOT_KIND = 'free-slot';
export const TEAM_ROWS = 6;
export const TEAM_COLUMNS = 6;
export const TEAM_SLOTS = TEAM_ROWS * TEAM_COLUMNS;
export const STANDARD_TEAM_ROWS = 5;
export const STANDARD_TEAM_COLUMNS = 5;
export const STANDARD_TEAM_SLOTS = STANDARD_TEAM_ROWS * STANDARD_TEAM_COLUMNS;
export const DOJO_TEAM_ROWS = 4;
export const DOJO_TEAM_COLUMNS = 3;
export const DOJO_TEAM_SLOTS = DOJO_TEAM_ROWS * DOJO_TEAM_COLUMNS;
export const LEGACY_TEAM_SLOTS = 15;
export const MAX_SAVED_TEAMS = 10;
export const PLAYER_IDS = Object.freeze([1, 2]);
const SINGLE_PLAYER_IDS = Object.freeze([1]);
export const BASE_PLAYER_LIMIT = 10;
export const MAX_PLAYER_LIMIT = 15;
export const BASE_LEVEL_LIMIT = 7;
export const MAX_LEVEL_LIMIT = 8;
export const TEAM_MODES = Object.freeze(['free', 'normal', 'zombie', 'dojo', 'boss']);
export const MODE_LABELS = Object.freeze({ free: '自由編成', normal: '通常', zombie: 'ゾンビラッシュ', dojo: 'バッジ道場', boss: 'ボスラリー' });
const MODE_EXPORT_LABELS = Object.freeze({
  ja: { free: '自由編成', normal: '通常編成', zombie: 'ゾンビラッシュ編成', dojo: 'バッジ道場編成', boss: 'ボスラリー編成' },
  en: {
    free: 'Free formation',
    normal: 'Normal formation',
    zombie: 'Zombie Rush formation',
    dojo: 'Badge Dojo formation',
    boss: 'Boss Rally formation'
  },
  'zh-CN': { free: '自由阵容', normal: '普通阵容', zombie: 'Zombie Rush阵容', dojo: '徽章道场阵容', boss: '首领集结阵容' }
});
export const BOSS_RALLY_OPTIONS = Object.freeze(['tire', 'drunk', 'president', 'monster-fish', 'rockstar']);
export const DOJO_OPTIONS = Object.freeze(['fire', 'grass', 'water', 'thunder', 'rock']);
const CONTEXT_LABELS = Object.freeze({
  ja: {
    tire: 'タイヤゾンビ',
    drunk: '酔っぱらいゾンビ',
    president: '社長ゾンビ',
    'monster-fish': '怪魚ゾンビ',
    rockstar: 'ロックスターゾンビ',
    fire: '炎道場',
    grass: '草道場',
    water: '水道場',
    thunder: '雷道場',
    rock: '岩道場'
  },
  en: {
    tire: 'Tire Zombie',
    drunk: 'Drunk Zombie',
    president: 'President Zombie',
    'monster-fish': 'Monster Fish Zombie',
    rockstar: 'Rockstar Zombie',
    fire: 'Fire Dojo',
    grass: 'Grass Dojo',
    water: 'Water Dojo',
    thunder: 'Thunder Dojo',
    rock: 'Rock Dojo'
  },
  'zh-CN': {
    tire: '轮胎僵尸',
    drunk: '醉汉僵尸',
    president: '社长僵尸',
    'monster-fish': '怪鱼僵尸',
    rockstar: '摇滚明星僵尸',
    fire: '火道场',
    grass: '草道场',
    water: '水道场',
    thunder: '雷道场',
    rock: '岩道场'
  }
});
export function formationExportTitle(teamOrMode, locale = 'ja') {
  const labels = MODE_EXPORT_LABELS[locale] || MODE_EXPORT_LABELS.ja;
  if (typeof teamOrMode === 'string')
    return labels[teamOrMode] || labels.free;
  const team = teamOrMode || {};
  if (String(team.name || '').trim())
    return String(team.name).trim();
  return team.mode === 'free' ? '' : (labels[team.mode] || labels.free);
}
export function formationContextLabel(team, locale = 'ja') {
  const labels = CONTEXT_LABELS[locale] || CONTEXT_LABELS.ja;
  const context = team?.context || {};
  const automatic = team?.mode === 'boss' ? labels[context.bossId] : team?.mode === 'dojo' ? labels[context.dojoAttribute] : team?.mode === 'normal' && context.normalStage ? `${locale === 'en' ? 'Stage' : locale === 'zh-CN' ? '关卡' : 'ステージ'} ${context.normalStage}` : '';
  const dojoStage = team?.mode === 'dojo' && context.dojoFloor ? ` ${context.dojoFloor}${context.dojoStage ? `-${context.dojoStage}` : ''}` : '';
  return [(automatic || '') + dojoStage, context.note].filter(Boolean).join('｜');
}
export const MODE_PLAYER_LIMITS = Object.freeze({ free: 15, normal: 15, zombie: 10, dojo: 5, boss: 15 });
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const blankPlayerSettings = () => ({
  1: { slotLimitPlusOne: false, levelCapPlusOne: false },
  2: { slotLimitPlusOne: false, levelCapPlusOne: false }
});
const blankPlayerChips = () => ({ 1: [], 2: [] });
// Published English names in the S5 Pioneer preview: https://monsaba.com/wiki/update-0541
export const ZOMBIE_PROTOCOLS = Object.freeze({
  standard: 'Standard Protocols', 'might-of-many': 'Might of Many', 'pack-light': 'Pack Light',
  'aggressive-therapy': 'Aggressive Therapy', 'shield-powered': 'Shield-Powered', 'boss-focus': 'Boss Focus',
  'top-contender': 'Top Contender', 'water-ban': 'Water Ban', 'fire-ban': 'Fire Ban',
  'grass-ban': 'Grass Ban', 'rock-ban': 'Rock Ban', 'lightning-ban': 'Lightning Ban'
});
// Pioneer measurements (2026-12-09), not validated live Japanese values.
// https://monsaba.com/wiki/update-0541
const PROTOCOL_EFFECT_JA = Object.freeze({
  standard: '特別な補正なし',
  'might-of-many': '編成候補20体・自軍の攻撃／防御／HP +15%',
  'pack-light': '編成候補10体・自軍の攻撃／防御／HP −5%',
  'aggressive-therapy': '与回復 −18% ／ 与ダメージ +18%',
  'shield-powered': 'シールドなし：与ダメージ −6% ／ あり：+24%',
  'boss-focus': '通常ゾンビへのダメージ −8% ／ ボスへのダメージ +24%（2人の効果は重複しない）',
  'top-contender': '編成1枠目：エナジー消費 +10%、出現率上昇、攻撃／防御／HP +30%',
  'water-ban': '水属性は配置不可 ／ その他の属性の与ダメージ +18%',
  'fire-ban': '火属性は配置不可 ／ その他の属性の与ダメージ +18%',
  'grass-ban': '草属性は配置不可 ／ その他の属性の与ダメージ +18%',
  'rock-ban': '岩属性は配置不可 ／ その他の属性の与ダメージ +18%',
  'lightning-ban': '雷属性は配置不可 ／ その他の属性の与ダメージ +18%'
});
const PROTOCOL_EFFECT_EN = Object.freeze({
  standard: 'No special modifier',
  'might-of-many': '20 lineup candidates; allied ATK/DEF/HP +15%',
  'pack-light': '10 lineup candidates; allied ATK/DEF/HP −5%',
  'aggressive-therapy': 'Healing dealt −18%; damage dealt +18%',
  'shield-powered': 'Damage dealt without shield −6%; with shield +24%',
  'boss-focus': 'Normal zombie damage −8%; boss damage +24%; does not stack across two players',
  'top-contender': 'First lineup slot: energy cost +10%, more frequent selection, ATK/DEF/HP +30%',
  'water-ban': 'No water placements; other elements deal +18% damage',
  'fire-ban': 'No fire placements; other elements deal +18% damage',
  'grass-ban': 'No grass placements; other elements deal +18% damage',
  'rock-ban': 'No rock placements; other elements deal +18% damage',
  'lightning-ban': 'No lightning placements; other elements deal +18% damage'
});
const PROTOCOL_EFFECT_ZH = Object.freeze({
  standard: '无额外效果',
  'might-of-many': '20个候选塔塔；攻击／防御／生命 +15%',
  'pack-light': '10个候选塔塔；攻击／防御／生命 −5%',
  'aggressive-therapy': '输出治疗 −18%；伤害 +18%',
  'shield-powered': '无护盾伤害 −6%；有护盾伤害 +24%',
  'boss-focus': '普通僵尸伤害 −8%；首领伤害 +24%；双人效果不叠加',
  'top-contender': '编队首位：能量消耗 +10%，更容易出现，攻击／防御／生命 +30%',
  'water-ban': '禁止部署水属性；其他属性伤害 +18%',
  'fire-ban': '禁止部署火属性；其他属性伤害 +18%',
  'grass-ban': '禁止部署草属性；其他属性伤害 +18%',
  'rock-ban': '禁止部署岩属性；其他属性伤害 +18%',
  'lightning-ban': '禁止部署雷属性；其他属性伤害 +18%'
});
export const protocolEffect = (id, locale = 'ja') => (locale === 'en' ? PROTOCOL_EFFECT_EN : locale === 'zh-CN' ? PROTOCOL_EFFECT_ZH : PROTOCOL_EFFECT_JA)[id] || '';
export const protocolLabel = (locale) => locale === 'ja' ? 'プロトコル' : locale === 'zh-CN' ? '协议' : 'Protocol';
const validProtocol = (id) => typeof id === 'string' && Object.hasOwn(ZOMBIE_PROTOCOLS, id);
const sanitizeProtocols = (value) => Object.fromEntries(PLAYER_IDS.map((id) => [id, validProtocol(value?.[id]) ? value[id] : null]));

export function emptyTeam() {
  return {
    version: TEAM_VERSION,
    name: '',
    mode: 'zombie',
    context: { bossId: null, dojoAttribute: null, normalStage: '', note: '' },
    showLevels: true,
    slots: Array(TEAM_SLOTS).fill(null),
    playerSettings: blankPlayerSettings(),
    chips: blankPlayerChips(),
    protocols: sanitizeProtocols(),
    challenge: { difficulty: null, seasonId: null, highestRound: null, cleared: null, tags: [] },
    createdAt: null,
    updatedAt: null
  };
}

function sanitizeContext(value) {
  const source = isRecord(value) ? value : {};
  const text = (item, max) => String(item || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  return {
    bossId: BOSS_RALLY_OPTIONS.includes(source.bossId) ? source.bossId : null,
    dojoAttribute: DOJO_OPTIONS.includes(source.dojoAttribute) ? source.dojoAttribute : null,
    normalStage: text(source.normalStage, 24),
    note: text(source.note, 40),
    ...(Number.isInteger(Number(source.dojoFloor)) && Number(source.dojoFloor) > 0 && Number(source.dojoFloor) <= 9999 ? { dojoFloor: Number(source.dojoFloor) } : {}),
    ...(Number.isInteger(Number(source.dojoStage)) && Number(source.dojoStage) > 0 && Number(source.dojoStage) <= 9999 ? { dojoStage: Number(source.dojoStage) } : {})
  };
}

function migratedSlots(value) {
  const source = Array.isArray(value?.slots) ? value.slots : Array.isArray(value?.cells) ? value.cells : [];
  if (source.length !== LEGACY_TEAM_SLOTS)
    return Array.from({ length: TEAM_SLOTS }, (_, index) => source[index] || null);
  const slots = Array(TEAM_SLOTS).fill(null);
  source.forEach((slot, index) => {

    slots[Math.floor(index / 5) * TEAM_COLUMNS + (index % 5)] = slot;

  });
  return slots;
}

function sanitizePlayerSettings(value) {
  const source = isRecord(value) ? value : {};
  return Object.fromEntries(PLAYER_IDS.map((playerId) => {
    const setting = isRecord(source[playerId]) ? source[playerId] : {};
    return [playerId, {
      slotLimitPlusOne: setting.slotLimitPlusOne === true,
      levelCapPlusOne: setting.levelCapPlusOne === true
    }];
  }));
}

function sanitizeChallenge(value) {
  const source = isRecord(value) ? value : {};
  const difficulty = [1, 2, 3, 4].includes(Number(source.difficulty)) ? Number(source.difficulty) : null;
  const seasonId = typeof source.seasonId === 'string' ? source.seasonId.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 48) || null : null;
  const highestRound = source.highestRound !== null && source.highestRound !== undefined && source.highestRound !== '' && Number.isInteger(Number(source.highestRound)) && Number(source.highestRound) >= 0 ? Math.min(Number(source.highestRound), 9999) : null;
  const cleared = typeof source.cleared === 'boolean' ? source.cleared : null;
  const tags = Array.isArray(source.tags) ? [...new Set(source.tags.map((tag) => String(tag).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24)).filter(Boolean))].slice(0, 8) : [];
  return { difficulty, seasonId, highestRound, cleared, tags };
}

function sanitizePlayerChips(value) {
  const source = isRecord(value) ? value : {};
  return Object.fromEntries(PLAYER_IDS.map((playerId) => [playerId, [...new Set((Array.isArray(source[playerId]) ? source[playerId] : []).filter((id) => typeof id === 'string' && /^[a-z0-9-]{1,64}$/.test(id)))].slice(0, 3)]));
}

export function playerLimit(team, playerId) {
  const mode = TEAM_MODES.includes(team?.mode) ? team.mode : 'zombie';
  if (mode !== 'zombie' && Number(playerId) !== 1)
    return 0;
  const zombieUnlock = mode === 'zombie' && team?.playerSettings?.[playerId]?.slotLimitPlusOne === true ? 1 : 0;
  return MODE_PLAYER_LIMITS[mode] + zombieUnlock;
}
export function activePlayerIds(team) {

  return team?.mode === 'zombie' ? PLAYER_IDS : SINGLE_PLAYER_IDS;

}
export function boardRows(team) {

  return team?.mode === 'zombie' ? TEAM_ROWS : team?.mode === 'dojo' ? DOJO_TEAM_ROWS : STANDARD_TEAM_ROWS;

}
export function boardColumns(team) {

  return team?.mode === 'zombie' ? TEAM_COLUMNS : team?.mode === 'dojo' ? DOJO_TEAM_COLUMNS : STANDARD_TEAM_COLUMNS;

}
export function boardSlotCount(team) {

  return boardRows(team) * boardColumns(team);

}
export function levelLimit(team, playerId) {

  return BASE_LEVEL_LIMIT + (team?.playerSettings?.[playerId]?.levelCapPlusOne === true ? 1 : 0);

}
export function playerCount(team, playerId, excludeIndex = -1) {

  return (team?.slots || []).reduce((count, slot, index) => count + (index !== excludeIndex && slot?.playerId === playerId ? 1 : 0), 0);

}
export function freeSlotCount(team, playerId) {

  return (team?.slots || []).filter((slot) => slot?.kind === FREE_SLOT_KIND && (playerId === undefined || slot.playerId === Number(playerId))).length;

}
export function tataCount(team, playerId) {

  return playerCount(team, playerId) - freeSlotCount(team, playerId);

}
export function freeSlot(playerId = 1) {

  return { kind: FREE_SLOT_KIND, playerId: Number(playerId) };

}

export function sanitizeTeam(value, families) {
  const familyMap = new Map((families || []).map((family) => [family.id, family]));
  const source = migratedSlots(value);
  const mode = TEAM_MODES.includes(value?.mode) ? value.mode : 'zombie';
  const playerSettings = mode === 'zombie' ? sanitizePlayerSettings(value?.playerSettings) : blankPlayerSettings();
  const strictCurrent = Number(value?.version) >= 3;
  const counts = { 1: 0, 2: 0 };
  const usedFamilies = { 1: new Set(), 2: new Set() };
  let slots = Array.from({ length: TEAM_SLOTS }, (_, index) => {
    const raw = source[index];
    if (!isRecord(raw))
      return null;
    const playerId = PLAYER_IDS.includes(Number(raw.playerId)) ? Number(raw.playerId) : 1;
    if (!activePlayerIds({ mode }).includes(playerId))
      return null;
    if (raw.kind === FREE_SLOT_KIND) {
      if (strictCurrent && !PLAYER_IDS.includes(Number(raw.playerId)))
        return null;
      if (counts[playerId] >= playerLimit({ mode, playerSettings }, playerId))
        return null;
      counts[playerId] += 1;
      return freeSlot(playerId);
    }
    if (!familyMap.has(raw.familyId))
      return null;
    const stages = new Set(familyMap.get(raw.familyId).evolutions.map((item) => Number(item.stage)));
    const stage = Number(raw.stage);
    if (!Number.isInteger(stage) || !stages.has(stage))
      return null;
    if (strictCurrent && !PLAYER_IDS.includes(Number(raw.playerId)))
      return null;
    const rawLevel = Number(raw.level ?? 1);
    if (strictCurrent && (!Number.isInteger(rawLevel) || rawLevel < 1 || rawLevel > levelLimit({ playerSettings }, playerId)))
      return null;
    const level = Number.isInteger(rawLevel) && rawLevel >= 1 ? Math.min(rawLevel, levelLimit({ playerSettings }, playerId)) : 1;
    if (usedFamilies[playerId].has(raw.familyId))
      return null;
    if (counts[playerId] >= playerLimit({ mode, playerSettings }, playerId))
      return null;
    usedFamilies[playerId].add(raw.familyId);
    counts[playerId] += 1;
    return { familyId: raw.familyId, stage, playerId, level };
  });
  if (mode !== 'zombie') {
    const visibleSlotCount = boardSlotCount({ mode });
    const visible = slots.slice(0, visibleSlotCount);
    const overflow = slots.slice(visibleSlotCount).filter(Boolean);
    for (const member of overflow) {
      const emptyIndex = visible.indexOf(null);
      if (emptyIndex < 0)
        break;
      visible[emptyIndex] = member;
    }
    slots = [...visible, ...Array(TEAM_SLOTS - visibleSlotCount).fill(null)];
  }
  const name = String(value?.name || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
  const validDate = (item) => typeof item === 'string' && Number.isFinite(Date.parse(item)) ? item : null;
  return {
    version: TEAM_VERSION,
    name,
    mode,
    context: sanitizeContext(value?.context),
    showLevels: value?.showLevels !== false,
    slots,
    playerSettings,
    chips: mode === 'zombie' ? sanitizePlayerChips(value?.chips) : blankPlayerChips(),
    protocols: sanitizeProtocols(mode === 'zombie' ? value?.protocols : null),
    challenge: sanitizeChallenge(value?.challenge),
    createdAt: validDate(value?.createdAt),
    updatedAt: validDate(value?.updatedAt)
  };
}

export function cloneTeam(team, families) {

  return sanitizeTeam(JSON.parse(JSON.stringify(team)), families);

}
export function loadModeDrafts(storage, families) {
  try {
    const source = JSON.parse(storage?.getItem(MODE_DRAFTS_KEY) || '{}');
    return Object.fromEntries(TEAM_MODES.filter((mode) => isRecord(source?.[mode]) && source[mode].mode === mode).map((mode) => [mode, sanitizeTeam(source[mode], families)]));
  } catch {

    return {};

  }
}
export function saveModeDrafts(storage, drafts, families) {
  if (!storage?.setItem)
    throw new Error('Storage unavailable');
  const clean = Object.fromEntries(TEAM_MODES.filter((mode) => drafts[mode]).map((mode) => [mode, sanitizeTeam({ ...drafts[mode], mode }, families)]));
  storage.setItem(MODE_DRAFTS_KEY, JSON.stringify(clean));
  return clean;
}
export function switchModeDraft(team, mode, drafts, families) {
  if (!TEAM_MODES.includes(mode))
    throw new Error('Invalid formation mode');
  const source = cloneTeam(team, families);
  const next = drafts[mode] ? cloneTeam(drafts[mode], families) : sanitizeTeam({ ...source, mode, createdAt: null, updatedAt: null }, families);
  return { team: next, drafts: { ...drafts, [source.mode]: source, [mode]: next } };
}
export function loadTeams(storage, families) {

  try {

    const parsed = JSON.parse(storage?.getItem(TEAM_KEY) || '[]');

    return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVED_TEAMS).map((item) => sanitizeTeam(item, families)) : [];

  } catch {

    return [];

  }

}
export function loadDraft(storage, families) {

  try {

    const raw = storage?.getItem(DRAFT_KEY);

    return raw ? sanitizeTeam(JSON.parse(raw), families) : null;

  } catch {

    return null;

  }

}
export function saveDraft(storage, team, families) {

  if (!storage?.setItem)
    return null;

  const clean = sanitizeTeam(team, families);

  storage.setItem(DRAFT_KEY, JSON.stringify(clean));

  return clean;

}
export function saveTeamList(storage, teams, families) {

  if (!storage?.setItem)
    throw new Error('このブラウザでは保存機能を利用できません。');

  const clean = teams.slice(0, MAX_SAVED_TEAMS).map((item) => sanitizeTeam(item, families));

  storage.setItem(TEAM_KEY, JSON.stringify(clean));

  return clean;

}

export function upsertTeam(storage, teams, team, families, now = new Date()) {
  const clean = sanitizeTeam(team, families);

  const timestamp = now.toISOString();

  clean.createdAt ||= timestamp;

  clean.updatedAt = timestamp;
  const match = teams.findIndex((item) => item.createdAt && item.createdAt === clean.createdAt);
  const next = match >= 0 ? teams.map((item, index) => index === match ? clean : item) : [clean, ...teams];
  if (match < 0 && next.length > MAX_SAVED_TEAMS)
    throw new Error('保存できる編成は最大10件です。');
  saveTeamList(storage, next, families);

  return { team: clean, teams: next };
}

export function placementIssue(team, index, member, families) {
  if (!Number.isInteger(index) || index < 0 || index >= boardSlotCount(team))
    return 'invalid-slot';
  const playerId = Number(member?.playerId);

  if (!activePlayerIds(team).includes(playerId))
    return 'invalid-player';
  const current = team?.slots?.[index];
  if (member?.kind === FREE_SLOT_KIND)
    return current?.playerId !== playerId && playerCount(team, playerId) >= playerLimit(team, playerId) ? 'player-full' : null;
  const family = (families || []).find((item) => item.id === member?.familyId);
  if (!family)
    return 'invalid-family';
  if (!family.evolutions.some((item) => Number(item.stage) === Number(member.stage)))
    return 'invalid-stage';
  const level = Number(member.level);

  if (!Number.isInteger(level) || level < 1 || level > levelLimit(team, playerId))
    return 'invalid-level';
  if ((team?.slots || []).some((slot, slotIndex) => slotIndex !== index && slot?.playerId === playerId && slot.familyId === member.familyId))
    return 'duplicate-family';
  if (current?.playerId !== playerId && playerCount(team, playerId) >= playerLimit(team, playerId))
    return 'player-full';
  return null;
}

export function placeMember(team, index, member, families) {
  const next = cloneTeam(team, families);

  if (placementIssue(next, index, member, families))
    return next;
  next.slots[index] = member.kind === FREE_SLOT_KIND ? freeSlot(member.playerId) : {
    familyId: member.familyId,
    stage: Number(member.stage),
    playerId: Number(member.playerId),
    level: Number(member.level)
  };

  return next;
}
export function randomPlacementIndex(team, member, families, random = Math.random) {
  const candidates = Array.from({ length: boardSlotCount(team) }, (_, index) => index)
    .filter((index) => !team?.slots?.[index] && !placementIssue(team, index, member, families));
  if (!candidates.length)
    return -1;
  const value = Number(random());
  const offset = Number.isFinite(value) ? Math.min(candidates.length - 1, Math.max(0, Math.floor(value * candidates.length))) : 0;
  return candidates[offset];
}
export function copyMemberToPlayer(team, sourceIndex, targetPlayerId, families) {
  const next = cloneTeam(team, families);

  const source = next.slots[sourceIndex];

  const playerId = Number(targetPlayerId);
  if (!source || !activePlayerIds(next).includes(playerId) || source.playerId === playerId)
    return { ok: false, reason: 'invalid-copy', team: next };
  const targetIndex = next.slots.findIndex((slot) => slot === null);
  if (targetIndex < 0)
    return { ok: false, reason: 'board-full', team: next };
  const member = { ...source, playerId };

  const issue = placementIssue(next, targetIndex, member, families);
  if (issue)
    return { ok: false, reason: issue, team: next };
  return {
    ok: true,
    reason: null,
    slotIndex: targetIndex,
    team: placeMember(next, targetIndex, member, families)
  };
}
export function togglePlayerChip(team, playerId, chipId, families, validChipIds) {
  const next = cloneTeam(team, families);

  const id = Number(playerId);

  const allowed = validChipIds instanceof Set ? validChipIds : new Set(validChipIds || []);
  if (next.mode !== 'zombie' || !PLAYER_IDS.includes(id) || !allowed.has(chipId))
    return { ok: false, reason: 'invalid-chip', team: next };
  const selected = next.chips[id];

  const existing = selected.indexOf(chipId);
  if (existing >= 0) {

    selected.splice(existing, 1);

    return { ok: true, reason: null, selected: false, team: next };

  }
  if (selected.length >= 3)
    return { ok: false, reason: 'chip-full', team: next };
  selected.push(chipId);

  return { ok: true, reason: null, selected: true, team: next };
}
export function removeMember(team, index, families) {

  const next = cloneTeam(team, families);

  if (Number.isInteger(index) && index >= 0 && index < boardSlotCount(next))
    next.slots[index] = null;

  return next;

}
export function moveMember(team, from, to, families) {

  const next = cloneTeam(team, families);

  if (![from, to].every((index) => Number.isInteger(index) && index >= 0 && index < boardSlotCount(next)) || from === to)
    return next;

  [next.slots[from], next.slots[to]] = [next.slots[to], next.slots[from]];

  return next;

}

export function setPlayerUnlock(team, playerId, setting, enabled, families, options = {}) {
  const next = cloneTeam(team, families);
  if (!PLAYER_IDS.includes(Number(playerId)) || !['slotLimitPlusOne', 'levelCapPlusOne'].includes(setting))
    return { ok: false, reason: 'invalid-setting', team: next };
  const id = Number(playerId);
  if (!enabled && setting === 'slotLimitPlusOne' && playerCount(next, id) > MODE_PLAYER_LIMITS[next.mode])
    return { ok: false, reason: 'player-over-limit', team: next };
  const levelEight = next.slots.some((slot) => slot?.playerId === id && slot.level === MAX_LEVEL_LIMIT);
  if (!enabled && setting === 'levelCapPlusOne' && levelEight && options.downgrade !== true)
    return { ok: false, reason: 'level-eight-present', team: next };
  next.playerSettings[id][setting] = enabled === true;
  if (!enabled && setting === 'levelCapPlusOne' && levelEight)
    next.slots = next.slots.map((slot) => slot?.playerId === id && slot.level === MAX_LEVEL_LIMIT ? { ...slot, level: BASE_LEVEL_LIMIT } : slot);
  return { ok: true, reason: null, team: next };
}

const toBase64Url = (text) => {

  const bytes = new TextEncoder().encode(text);

  let binary = '';

  for (const byte of bytes)
    binary += String.fromCharCode(byte);

  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '');

};
const fromBase64Url = (value) => {

  const normalized = value.replaceAll('-', '+').replaceAll('_', '/');

  const binary = atob(normalized + '='.repeat((4 - normalized.length % 4) % 4));

  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));

};

export function encodeTeam(team, families, chips = []) {
  const clean = sanitizeTeam(team, families);
  const familyIndexes = new Map((families || []).map((family, index) => [family.id, index]));
  const unlocks = (clean.playerSettings[1].slotLimitPlusOne ? 1 : 0) | (clean.playerSettings[1].levelCapPlusOne ? 2 : 0) | (clean.playerSettings[2].slotLimitPlusOne ? 4 : 0) | (clean.playerSettings[2].levelCapPlusOne ? 8 : 0);
  const slots = clean.slots.flatMap((slot, index) => slot ? [slot.kind === FREE_SLOT_KIND ? [index, -1, 0, slot.playerId, 0] : [index, familyIndexes.get(slot.familyId), slot.stage, slot.playerId, slot.level]] : []);
  const challenge = clean.challenge;

  const hasChallenge = challenge.difficulty !== null || challenge.seasonId !== null || challenge.highestRound !== null || challenge.cleared !== null || challenge.tags.length > 0;
  const chipIndexes = new Map(chips.map((chip, index) => [chip.id, index]));

  const playerChips = PLAYER_IDS.map((id) => clean.chips[id].flatMap((chipId) => chipIndexes.has(chipId) ? [chipIndexes.get(chipId)] : []));
  const compact = { v: SHARE_VERSION, m: TEAM_MODES.indexOf(clean.mode), u: unlocks, s: slots };
  if (clean.context.bossId || clean.context.dojoAttribute || clean.context.normalStage || clean.context.note || clean.context.dojoFloor || clean.context.dojoStage)
    compact.c = [clean.context.bossId, clean.context.dojoAttribute, clean.context.normalStage, clean.context.note];
  if (clean.context.dojoFloor || clean.context.dojoStage)
    compact.c.push(clean.context.dojoFloor || null, clean.context.dojoStage || null);
  if (!clean.showLevels)
    compact.l = 0;
  if (playerChips.some((items) => items.length))
    compact.p = playerChips;
  if (PLAYER_IDS.some((id) => clean.protocols[id]))
    compact.z = PLAYER_IDS.map((id) => clean.protocols[id]);
  if (hasChallenge)
    compact.x = [challenge.difficulty, challenge.seasonId, challenge.highestRound, challenge.cleared, challenge.tags];
  return toBase64Url(JSON.stringify(compact));
}

function decodeLegacySlots(values) {

  let occupied = 0;

  return values.map((slot) => {

    if (!Array.isArray(slot))
      return null;

    occupied += 1;

    return { familyId: slot[0], stage: slot[1], playerId: occupied <= BASE_PLAYER_LIMIT ? 1 : 2, level: 1 };

  });

}
function assertValidV3(parsed, families) {
  if (!Array.isArray(parsed.s) || parsed.s.length !== TEAM_SLOTS || !Array.isArray(parsed.u) || parsed.u.length !== 2)
    throw new Error();
  if (!parsed.u.every((settings) => Array.isArray(settings) && settings.length === 2 && settings.every((value) => value === 0 || value === 1)))
    throw new Error();
  if (!TEAM_MODES.includes(parsed.m))
    throw new Error();
  const familyMap = new Map((families || []).map((family) => [family.id, family]));
  const playerSettings = { 1: { slotLimitPlusOne: !!parsed.u[0][0] }, 2: { slotLimitPlusOne: !!parsed.u[1][0] } };
  const limits = {
    1: playerLimit({ mode: parsed.m, playerSettings }, 1),
    2: playerLimit({ mode: parsed.m, playerSettings }, 2)
  };

  const levelCaps = { 1: BASE_LEVEL_LIMIT + parsed.u[0][1], 2: BASE_LEVEL_LIMIT + parsed.u[1][1] };

  const counts = { 1: 0, 2: 0 };

  const usedFamilies = { 1: new Set(), 2: new Set() };
  for (const slot of parsed.s) {
    if (slot === null)
      continue;
    if (!Array.isArray(slot) || slot.length !== 4 || !familyMap.has(slot[0]))
      throw new Error();
    const family = familyMap.get(slot[0]);

    const stage = Number(slot[1]);

    const playerId = Number(slot[2]);

    const level = Number(slot[3]);
    if (!family.evolutions.some((item) => Number(item.stage) === stage) || !activePlayerIds({ mode: parsed.m }).includes(playerId) || !Number.isInteger(level) || level < 1 || level > levelCaps[playerId])
      throw new Error();
    if (usedFamilies[playerId].has(slot[0]))
      throw new Error();
    usedFamilies[playerId].add(slot[0]);
    counts[playerId] += 1;
  }
  if (PLAYER_IDS.some((id) => counts[id] > limits[id]))
    throw new Error();
}

function decodeV4(parsed, families, chips) {
  if (!Number.isInteger(parsed.m) || parsed.m < 0 || parsed.m >= TEAM_MODES.length || !Number.isInteger(parsed.u) || parsed.u < 0 || parsed.u > 15 || !Array.isArray(parsed.s) || parsed.s.length > MAX_PLAYER_LIMIT * PLAYER_IDS.length || ![undefined, 0, 1].includes(parsed.l))
    throw new Error();
  const slots = Array(TEAM_SLOTS).fill(null);

  const usedSlots = new Set();
  for (const item of parsed.s) {
    if (!Array.isArray(item) || item.length !== 5 || !item.every(Number.isInteger))
      throw new Error();
    const [index, familyIndex, stage, playerId, level] = item;
    const family = families?.[familyIndex];
    if (index < 0 || index >= TEAM_SLOTS || usedSlots.has(index) || (familyIndex !== -1 && !family) || (familyIndex === -1 && parsed.v < 6))
      throw new Error();
    usedSlots.add(index);

    slots[index] = familyIndex === -1 ? freeSlot(playerId) : { familyId: family.id, stage, playerId, level };
  }
  const playerSettings = {
    1: { slotLimitPlusOne: !!(parsed.u & 1), levelCapPlusOne: !!(parsed.u & 2) },
    2: { slotLimitPlusOne: !!(parsed.u & 4), levelCapPlusOne: !!(parsed.u & 8) }
  };
  if (parsed.p !== undefined && (!Array.isArray(parsed.p) || parsed.p.length !== 2 || !parsed.p.every((items) => Array.isArray(items) && items.length <= 3 && items.every((index) => Number.isInteger(index) && chips?.[index]?.id))))
    throw new Error();
  const playerChips = Object.fromEntries(PLAYER_IDS.map((id, index) => [id, [...new Set((parsed.p?.[index] || []).map((chipIndex) => chips[chipIndex].id))]]));
  if (PLAYER_IDS.some((id) => playerChips[id].length !== (parsed.p?.[id - 1] || []).length))
    throw new Error();
  const challenge = Array.isArray(parsed.x) ? {
    difficulty: parsed.x[0],
    seasonId: parsed.x[1],
    highestRound: parsed.x[2],
    cleared: parsed.x[3],
    tags: parsed.x[4]
  } : undefined;
  const context = Array.isArray(parsed.c) ? { bossId: parsed.c[0], dojoAttribute: parsed.c[1], normalStage: parsed.c[2], note: parsed.c[3], dojoFloor: parsed.c[4], dojoStage: parsed.c[5] } : undefined;
  const raw = {
    version: TEAM_VERSION,
    mode: TEAM_MODES[parsed.m],
    context,
    showLevels: parsed.l !== 0,
    slots,
    playerSettings,
    chips: playerChips,
    protocols: Array.isArray(parsed.z) ? Object.fromEntries(PLAYER_IDS.map((id, index) => [id, parsed.z[index]])) : undefined,
    challenge
  };
  const clean = sanitizeTeam(raw, families);
  for (let index = 0; index < TEAM_SLOTS; index += 1)
    if (Boolean(slots[index]) !== Boolean(clean.slots[index]) || (slots[index] && JSON.stringify(slots[index]) !== JSON.stringify(clean.slots[index])))
      throw new Error();
  return clean;
}

export function decodeTeam(value, families, chips = []) {
  if (typeof value !== 'string' || !value || value.length > 8192)
    throw new Error('共有データを読み込めませんでした。');
  try {
    const parsed = JSON.parse(fromBase64Url(value));

    if (!isRecord(parsed))
      throw new Error();
    const legacyV1 = parsed.v === 1 && Array.isArray(parsed.s) && parsed.s.length === LEGACY_TEAM_SLOTS;
    const legacyV2 = parsed.v === 2 && parsed.r === TEAM_ROWS && parsed.c === TEAM_COLUMNS && Array.isArray(parsed.s) && parsed.s.length === TEAM_SLOTS;
    const current = [3, 4, TEAM_VERSION].includes(parsed.v) && parsed.r === TEAM_ROWS && parsed.c === TEAM_COLUMNS;
    const shortV4 = [4, 5, SHARE_VERSION].includes(parsed.v) && Number.isInteger(parsed.m);
    if (!legacyV1 && !legacyV2 && !current && !shortV4)
      throw new Error();
    if (shortV4)
      return decodeV4(parsed, families, chips);
    if (current) {
      assertValidV3(parsed, families);
      return sanitizeTeam({
        version: parsed.v,
        name: parsed.n,
        mode: parsed.m,
        context: parsed.context,
        slots: parsed.s.map((slot) => slot ? slot[0] === FREE_SLOT_KIND ? freeSlot(slot[1]) : { familyId: slot[0], stage: slot[1], playerId: slot[2], level: slot[3] } : null),
        playerSettings: {
          1: { slotLimitPlusOne: !!parsed.u[0][0], levelCapPlusOne: !!parsed.u[0][1] },
          2: { slotLimitPlusOne: !!parsed.u[1][0], levelCapPlusOne: !!parsed.u[1][1] }
        },
        challenge: parsed.x
      }, families);
    }
    return sanitizeTeam({ version: parsed.v, mode: parsed.m, slots: decodeLegacySlots(parsed.s) }, families);
  } catch {

    throw new Error('共有データを読み込めませんでした。');

  }
}

export function stageImageFor(family, stage, imageByFamily) {
  const familyImages = imageByFamily?.get?.(family?.id);
  const requested = familyImages?.forms?.find((image) => Number(image.stage) === Number(stage));
  if (requested?.status === 'verified' && requested.src)
    return requested;
  // New families with only a partial authorized image set must not portray a
  // different evolution as the selected form. Keep legacy fallback behavior.
  if (requested?.fallback === 'none') return null;
  const fallback = familyImages?.stage1;
  return fallback?.status === 'verified' && fallback.src ? fallback : null;
}

export function stage1ImageFor(family, imageByFamily) {

  return stageImageFor(family, 1, imageByFamily);

}

export const PICKER_POSITIONS = ['all', 'front', 'middle', 'rear'];
const PICKER_TIER_MODE = { free: 'overall', boss: 'overall', normal: 'normal', dojo: 'dojo' };
const TIER_ORDER = ['SSS', 'SS', 'S', 'A', 'B', 'C', 'D', 'HOLD'];

// Read each Tier board left to right, top to bottom (same order as /tata-tier/).
// Zombie Rush follows the chosen position board; 'all' reads each Tier across front, middle, then rear.
// Families on no board keep catalog order at the end.
export function pickerOrder(families, { tierData, positionData } = {}, mode = 'free', position = 'all') {
  let ids = [];
  if (mode === 'zombie')
    ids = (positionData?.entries || [])
      .filter((entry) => (position === 'all' || entry.position === position) && entry.familyId)
      .sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) || PICKER_POSITIONS.indexOf(a.position) - PICKER_POSITIONS.indexOf(b.position) || a.order - b.order)
      .map((entry) => entry.familyId);
  else {
    const key = PICKER_TIER_MODE[mode] || 'overall';
    const order = (item) => item.rankings[key]?.order ?? item.rankings.overall?.order ?? Infinity;
    ids = (tierData?.families || [])
      .filter((item) => item.rankings?.[key])
      .sort((a, b) => TIER_ORDER.indexOf(a.rankings[key].tier) - TIER_ORDER.indexOf(b.rankings[key].tier) || order(a) - order(b) || (a.rankings.overall?.order ?? Infinity) - (b.rankings.overall?.order ?? Infinity))
      .map((item) => item.familyId);
  }
  const rank = new Map();
  for (const id of ids)
    if (!rank.has(id))
      rank.set(id, rank.size);
  return families
    .map((family, index) => ({ family, index }))
    .sort((a, b) => (rank.get(a.family.id) ?? rank.size + a.index) - (rank.get(b.family.id) ?? rank.size + b.index))
    .map((item) => item.family);
}

// Kept for compatibility with existing imports. The Zombie Rush UI does not render automated ratings.
export function analyzeTeam(team, families, ratings) {
  const familyMap = new Map((families || []).map((family) => [family.id, family]));
  const members = team.slots.filter((slot) => slot && slot.kind !== FREE_SLOT_KIND).map((slot) => ({ ...slot, family: familyMap.get(slot.familyId), rating: ratings?.[slot.familyId] || {} })).filter((item) => item.family);
  const roles = Object.create(null);

  for (const member of members)
    for (const role of groupedRoles(member.rating.roles || []))
      roles[role] = (roles[role] || 0) + 1;
  const tierKey = { normal: 'normal', zombie: 'zombie', dojo: 'dojo' }[team.mode] || null;

  const tiers = Object.create(null);
  for (const member of members) {

    const tier = tierKey ? (member.rating[tierKey] || '保留') : '評価データ不足';

    tiers[tier] = (tiers[tier] || 0) + 1;

  }
  const duplicateCount = members.length - new Set(members.map((item) => `${item.playerId}:${item.familyId}`)).size;
  return { members, roles, tiers, duplicateCount, notes: [] };
}

export function teamText(team, families, locale = globalThis.document?.body?.dataset?.locale || 'ja', chips = []) {
  const familyMap = new Map((families || []).map((family) => [family.id, family]));

  const empty = locale === 'en' ? 'Empty' : locale === 'zh-CN' ? '空位' : '空き';
  const flex = locale === 'en' ? 'Flex slot' : locale === 'zh-CN' ? '自由位置' : '自由枠';
  const columns = boardColumns(team);
  const rows = Array.from({ length: boardRows(team) }, (_, row) => team.slots.slice(row * columns, row * columns + columns).map((slot) => {
    if (!slot)
      return empty;

    const player = team.mode === 'zombie' ? `P${slot.playerId} ` : '';

    if (slot.kind === FREE_SLOT_KIND)
      return `${player}${flex}`;

    const family = familyMap.get(slot.familyId);

    const evolution = family?.evolutions.find((item) => Number(item.stage) === slot.stage) || family?.evolutions[0];
    const level = team.mode === 'zombie' && team.showLevels ? ` Lv${slot.level}` : '';
    return evolution ? `${player}${globalThis.MONSABA_FAMILY.getTataDisplayName(evolution)} (T${slot.stage}${level})` : empty;
  }).join(' / '));
  const rowLines = rows.map((value, index) => locale === 'en' ? `Row ${index + 1}: ${value}` : locale === 'zh-CN' ? `第${index + 1}行：${value}` : `${index + 1}行目：${value}`).join('\n');
  const chipMap = new Map(chips.map((chip) => [chip.id, chip]));
  const summary = activePlayerIds(team).map((id) => {

    const names = team.mode === 'zombie' ? team.chips[id].map((chipId) => chipMap.get(chipId)?.name?.[locale] || chipMap.get(chipId)?.name?.ja).filter(Boolean) : [];

    const prefix = team.mode === 'zombie' ? `P${id} ` : '';

    const count = playerCount(team, id);

    const flexCount = freeSlotCount(team, id);

    const tata = count - flexCount;

    const breakdown = locale === 'en' ? `${tata} Tata + ${flexCount} flex` : locale === 'zh-CN' ? `${tata}只塔塔＋${flexCount}个自由位置` : `タタ${tata}体＋自由枠${flexCount}`;

    if (team.mode === 'zombie' && validProtocol(team.protocols?.[id])) names.unshift(`${protocolLabel(locale)}: ${ZOMBIE_PROTOCOLS[team.protocols[id]]}`);
    return `${prefix}${breakdown}/${playerLimit(team, id)}枠${names.length ? ` [${names.join(' / ')}]` : ''}`;

  }).join(' · ');
  const title = formationExportTitle(team, locale);

  const context = formationContextLabel(team, locale);
  return `${title ? `${title}\n` : ''}${context ? `${context}\n` : ''}${summary}\n${rowLines}\n\nmonster-survival.com`;
}
