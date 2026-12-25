import { familyMatches, loadRoster } from '../my-monsaba/roster-core.js';
import { languageSwitchHash } from './locale-handoff.js';
import { chapterContext, openChapterDraft, openDojoDraft } from './chapter-context.js';
import { TIER_DRAFT_KEY, readPersonalTiers, personalTierOptions, validOrder, loadOrder, saveOrder, personalTierOrder } from './personal-tier-order.js';
import {
  HANDOFF_KEY, MODE_LABELS, PLAYER_IDS, BASE_LEVEL_LIMIT, MAX_LEVEL_LIMIT,
  boardRows, boardColumns, boardSlotCount,
  emptyTeam, cloneTeam, sanitizeTeam, loadTeams, loadDraft, saveDraft, saveTeamList, upsertTeam, loadModeDrafts, saveModeDrafts, switchModeDraft,
  placementIssue, placeMember, randomPlacementIndex, copyMemberToPlayer, togglePlayerChip, removeMember, moveMember, setPlayerUnlock, playerCount, playerLimit, activePlayerIds,
  levelLimit, encodeTeam, decodeTeam, teamText, stageImageFor, formationExportTitle, formationContextLabel, BOSS_RALLY_OPTIONS, DOJO_OPTIONS,
  FREE_SLOT_KIND, freeSlot, freeSlotCount, tataCount, PICKER_POSITIONS, pickerOrder, ZOMBIE_PROTOCOLS, protocolLabel, protocolEffect
} from './team-core.js';

const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const { getFamilyDisplayLabel, getTataDisplayName, getJapaneseSecondaryLabel, getFamilySearchAliases } = MONSABA_FAMILY;
const locale = document.body.dataset.locale || 'ja';
const chipImagePending = locale === 'en' ? 'Image reuse permission pending' : locale === 'zh-CN' ? '图片使用条件待确认' : '画像の利用条件を確認中';
const localePrefix = locale === 'en' ? '/en' : locale === 'zh-CN' ? '/zh-cn' : '';
const COPY = {
  ja: {
    empty: '空き',
    placeholder: '画像確認中',
    selectFirst: 'Player・Lvと、一覧のタタ・進化段階を選んでください。',
    selectFirstBasic: '一覧からタタ・進化段階を選んでください。',
    selectCell: '選択中：P{player} {name} T{stage} Lv{level}。配置するマスを押してください。',
    selectCellBasic: '選択中：{name} T{stage}。配置するマスを押してください。',
    placed: '空いているマスへランダム配置しました。',
    moved: '配置を移動しました。',
    movePrompt: '移動先を選んでください。配置済みの場合は所属を保ったまま入れ替えます。',
    removed: '削除しました。',
    cleared: '盤面をクリアしました。',
    boardFull: '盤面に空きマスがありません。',
    restored: '前回の編成を復元しました。',
    shared: '短い共有URLをコピーしました。編成内容はAnalyticsへ送信しません。',
    shareFallback: 'コピーできませんでした。下のURLを選択してコピーしてください。',
    saved: 'この端末に編成を保存しました。',
    imageSaved: '編成の共有画像を保存しました。',
    noResults: '条件に一致するタタがありません。',
    unnamed: '名前なし編成',
    open: '開く',
    remove: '削除',
    change: 'タタを変更',
    changePrompt: '一覧から変更後のタタとTierを選んでください。',
    move: '移動・入替',
    detail: '詳細を見る',
    row: '行',
    column: '列',
    board: 'ゾンビラッシュ編成盤',
    clearConfirm: '配置済みのタタをすべて削除しますか？',
    newConfirm: '現在の未保存状態を空にして、新しい編成を始めますか？',
    confirmDelete: 'この保存編成を削除しますか？',
    selected: '選択中',
    attribute: '属性',
    saveLimit: '保存できる編成は最大10件です。',
    boardMemo: 'ゾンビラッシュ編成',
    imageError: '共有画像を作成できませんでした。',
    handoffError: '質問掲示板へ編成を引き渡せませんでした。',
    textCopied: '編成テキストをコピーしました。',
    slotUnlock: '配置上限+1',
    levelUnlock: 'Lv上限+1',
    count: '配置',
    playerFull: 'Player {player}はこのモードでは{limit}体まで配置できます。',
    playerFullUnlock: 'Player {player}は{limit}体まで配置できます。配置上限+1を取得している場合は設定をONにしてください。',
    invalidLevel: 'Player {player}はLv{limit}まで選択できます。Lv上限+1を取得している場合は設定をONにしてください。',
    levelOffConfirm: 'Lv8のタタが配置されています。Lv上限解放を解除するとLv7へ変更されます。',
    slotOffBlocked: '11体配置中は配置上限+1を解除できません。先に1体削除してください。',
    duplicateFamily: 'Player {player}には同じタタ系統を1体まで配置できます。',
    duplicateFamilyBasic: '同じタタ系統は1体まで配置できます。',
    quickRemove: 'P{player} {name}を削除',
    quickRemoveBasic: '{name}を削除',
    changed: '設定を変更しました。',
    player: 'Player',
    level: 'ゾンビラッシュ Lv',
    copyToPlayer: 'Player {player}にもコピー',
    copiedToPlayer: 'Player {player}にもコピーしました。',
    dragToBoard: '盤面へドラッグして配置',
    dropOccupied: '一覧のタタは空きマスへドロップしてください。',
    chips: 'チップ',
    chipNameFallback: '',
    chipsForPlayer: 'Player {player}のチップ',
    chipCount: '{count} / 3種類',
    chipSearch: 'チップを検索',
    chipSearchPlaceholder: 'チップ名・効果',
    chipFull: 'Player {player}のチップは3種類まで選べます。',
    chipSelected: 'チップを選択しました。',
    chipRemoved: 'チップを外しました。',
    chipRemove: '{name}を外す',
    noChips: '一致するチップがありません。',
    showLevels: 'タタLvを表示',
    flex: '自由枠',
    flexDescription: 'この枠は好きなタタに置き換えてOKです。',
    flexAdd: '＋ 自由枠',
    flexSelected: '自由枠を選択中。配置するマスを押してください。',
    changeToFlex: '自由枠に変更',
    flexCount: 'タタ{tata}体＋自由枠{flex}／{limit}枠'
  },
  en: {
    empty: 'Empty',
    placeholder: 'Image pending',
    selectFirst: 'Choose a player, level, Tata family, and tier.',
    selectFirstBasic: 'Choose a Tata family and tier.',
    selectCell: 'P{player} {name} T{stage} Lv{level} selected. Tap a cell.',
    selectCellBasic: '{name} T{stage} selected. Tap a cell.',
    placed: 'Placed in a random empty cell.',
    moved: 'Moved.',
    movePrompt: 'Choose a destination. Occupied cells swap while retaining ownership.',
    removed: 'Removed.',
    cleared: 'Board cleared.',
    boardFull: 'There are no empty cells on the board.',
    restored: 'Your previous formation was restored.',
    shared: 'Short share URL copied. Formation details are not sent to Analytics.',
    shareFallback: 'Copy failed. Select and copy the URL below.',
    saved: 'Formation saved on this device.',
    imageSaved: 'Formation image saved.',
    noResults: 'No Tata matches these filters.',
    unnamed: 'Unnamed formation',
    open: 'Open',
    remove: 'Delete',
    change: 'Change Tata',
    changePrompt: 'Choose the replacement Tata and tier from the list.',
    move: 'Move / swap',
    detail: 'View details',
    row: ' row ',
    column: ', column ',
    board: 'Zombie Rush formation board',
    clearConfirm: 'Remove every Tata from the board?',
    newConfirm: 'Clear the current draft and start a new formation?',
    confirmDelete: 'Delete this saved formation?',
    selected: 'Selected',
    attribute: 'attribute',
    saveLimit: 'You can save up to 10 formations.',
    boardMemo: 'Zombie Rush formation',
    imageError: 'Could not create the image.',
    handoffError: 'Could not send this formation to the board.',
    textCopied: 'Formation text copied.',
    slotUnlock: 'Placement limit +1',
    levelUnlock: 'Level cap +1',
    count: 'Placed',
    playerFull: 'Player {player} can place up to {limit} Tata in this mode.',
    playerFullUnlock: 'Player {player} can place up to {limit} Tata. Turn on Placement limit +1 if acquired.',
    invalidLevel: 'Player {player} can select up to Lv{limit}. Turn on Level cap +1 if acquired.',
    levelOffConfirm: 'Lv8 Tata are placed. Turning off the level cap unlock changes them to Lv7.',
    slotOffBlocked: 'Placement limit +1 cannot be turned off while 11 Tata are placed. Remove one first.',
    duplicateFamily: 'Player {player} can place only one Tata from the same family.',
    duplicateFamilyBasic: 'Only one Tata from the same family can be placed.',
    quickRemove: 'Remove P{player} {name}',
    quickRemoveBasic: 'Remove {name}',
    changed: 'Settings updated.',
    player: 'Player',
    level: 'Zombie Rush level',
    copyToPlayer: 'Copy to Player {player}',
    copiedToPlayer: 'Copied to Player {player}.',
    dragToBoard: 'Drag onto the board to place',
    dropOccupied: 'Drop a Tata from the list onto an empty cell.',
    chips: 'Chips',
    chipNameFallback: 'Confirmed official names are used; unconfirmed names keep complete Japanese labels.',
    chipsForPlayer: 'Player {player} chips',
    chipCount: '{count} / 3 types',
    chipSearch: 'Search chips',
    chipSearchPlaceholder: 'Chip name or effect',
    chipFull: 'Player {player} can select up to 3 chip types.',
    chipSelected: 'Chip selected.',
    chipRemoved: 'Chip removed.',
    chipRemove: 'Remove {name}',
    noChips: 'No chips match your search.',
    showLevels: 'Show Tata levels',
    flex: 'Flex slot',
    flexDescription: 'Replace this slot with any Tata you like.',
    flexAdd: '+ Flex slot',
    flexSelected: 'Flex slot selected. Tap a cell to place it.',
    changeToFlex: 'Change to flex slot',
    flexCount: '{tata} Tata + {flex} flex / {limit} slots'
  },
  'zh-CN': {
    empty: '空位',
    placeholder: '图片确认中',
    selectFirst: '请选择玩家、等级、塔塔系列和进化阶段。',
    selectFirstBasic: '请选择塔塔系列和进化阶段。',
    selectCell: '已选择P{player} {name} T{stage} Lv{level}，请点击格子。',
    selectCellBasic: '已选择{name} T{stage}，请点击格子。',
    placed: '已随机放入一个空位。',
    moved: '已移动。',
    movePrompt: '请选择目标格；已有塔塔时会交换位置并保留玩家归属。',
    removed: '已删除。',
    cleared: '已清空棋盘。',
    boardFull: '棋盘上没有空位。',
    restored: '已恢复上次阵容。',
    shared: '已复制短分享链接。阵容内容不会发送至Analytics。',
    shareFallback: '无法复制，请选择并复制下方链接。',
    saved: '阵容已保存在此设备。',
    imageSaved: '已保存阵容图片。',
    noResults: '没有符合条件的塔塔。',
    unnamed: '未命名阵容',
    open: '打开',
    remove: '删除',
    change: '更换塔塔',
    changePrompt: '请从列表选择替换后的塔塔和Tier。',
    move: '移动/交换',
    detail: '查看详情',
    row: '行',
    column: '列',
    board: 'Zombie Rush阵容棋盘',
    clearConfirm: '删除棋盘上的全部塔塔吗？',
    newConfirm: '清空当前草稿并创建新阵容吗？',
    confirmDelete: '删除这个已保存的阵容吗？',
    selected: '当前选择',
    attribute: '属性',
    saveLimit: '最多可保存10个阵容。',
    boardMemo: 'Zombie Rush阵容',
    imageError: '无法生成阵容图片。',
    handoffError: '无法将阵容发送到留言板。',
    textCopied: '阵容文本已复制。',
    slotUnlock: '上阵上限+1',
    levelUnlock: '等级上限+1',
    count: '已放置',
    playerFull: 'Player {player}在此模式下最多可放置{limit}只塔塔。',
    playerFullUnlock: 'Player {player}最多可放置{limit}只塔塔。如已获得上阵上限+1，请开启设置。',
    invalidLevel: 'Player {player}最多可选择Lv{limit}。如已获得等级上限+1，请开启设置。',
    levelOffConfirm: '当前有Lv8塔塔。关闭等级上限解锁后，它们会变为Lv7。',
    slotOffBlocked: '放置11只塔塔时不能关闭上阵上限+1，请先删除1只。',
    duplicateFamily: 'Player {player}的同一塔塔系列最多只能放置1只。',
    duplicateFamilyBasic: '同一塔塔系列最多只能放置1只。',
    quickRemove: '删除P{player} {name}',
    quickRemoveBasic: '删除{name}',
    changed: '设置已更新。',
    player: 'Player',
    level: 'Zombie Rush等级',
    copyToPlayer: '复制到Player {player}',
    copiedToPlayer: '已复制到Player {player}。',
    dragToBoard: '拖到棋盘上放置',
    dropOccupied: '请将列表中的塔塔拖到空位。',
    chips: '芯片',
    chipNameFallback: '芯片正式名待确认，完整显示日文原名。',
    chipsForPlayer: 'Player {player}的芯片',
    chipCount: '{count} / 3种',
    chipSearch: '搜索芯片',
    chipSearchPlaceholder: '芯片名称或效果',
    chipFull: 'Player {player}最多可选择3种芯片。',
    chipSelected: '已选择芯片。',
    chipRemoved: '已移除芯片。',
    chipRemove: '移除{name}',
    noChips: '没有符合条件的芯片。',
    showLevels: '显示塔塔等级',
    flex: '自由位置',
    flexDescription: '这个位置可以替换成任意塔塔。',
    flexAdd: '＋ 自由位置',
    flexSelected: '已选择自由位置，请点击格子放置。',
    changeToFlex: '改为自由位置',
    flexCount: '{tata}只塔塔＋{flex}个自由位置／{limit}格'
  }
}[locale];
const ATTRIBUTE_LABELS = {
  ja: { all: 'すべて', 火: '火', 草: '草', 水: '水', 岩: '岩', 雷: '雷' },
  en: { all: 'All', 火: 'Fire', 草: 'Grass', 水: 'Water', 岩: 'Rock', 雷: 'Thunder' },
  'zh-CN': { all: '全部', 火: '火', 草: '草', 水: '水', 岩: '岩', 雷: '雷' }
}[locale];

const PICKER_ORDER_LABELS = {
  ja: { label: 'ゾンビ役割別Tierの順に並べる', all: 'すべて', front: '前衛', middle: '中衛', rear: '後衛' },
  en: { label: 'Order by Zombie Rush Tier by position', all: 'All', front: 'Front', middle: 'Middle', rear: 'Rear' },
  'zh-CN': { label: '按僵尸突袭位置强度榜排序', all: '全部', front: '前卫', middle: '中卫', rear: '后卫' }
}[locale];

const PERSONAL_ORDER_COPY = {
  ja: { label: 'タタの表示順', site: '攻略DBのTier順', group: '自分のTier表', edit: 'Tier表を編集', hint: 'この端末のTier表を上から・左から参照します。未評価キャラは末尾に表示します。', empty: '自分のTier表はまだありません。Tierメーカーで作成できます。' },
  en: { label: 'Tata order', site: 'Guide Tier order', group: 'My Tier list', edit: 'Edit Tier list', hint: 'Uses the Tier list saved on this device, top to bottom and left to right. Unrated Tata appear last.', empty: 'No Tier list saved on this device yet. Create one in Tier Maker.' },
  'zh-CN': { label: '塔塔显示顺序', site: '攻略DB强度榜顺序', group: '我的强度榜', edit: '编辑强度榜', hint: '按此设备保存的强度榜从上到下、从左到右排列。未评价塔塔显示在末尾。', empty: '此设备尚未保存自定义强度榜，可在Tier制作器中创建。' }
}[locale];

let families = [];

// Optional Tier data for picker order; the catalog order is used when it is unavailable.
let tierOrderData = {};

let pickerPosition = PICKER_POSITIONS[0];
let personalTiers = null;
let personalOrderId = '';

let chips = [];

let chipById = new Map();

let validChipIds = new Set();

let imageByFamily = new Map();

let roster = { entries: {} };

let team = emptyTeam();

let savedTeams = [];
let selected = null;

let currentPlayer = 1;

let currentLevel = 1;

let movingFrom = null;

let editingIndex = null;

let replacingIndex = null;
let pendingCellIndex = null;

let attribute = 'all';

let chipQuery = '';

let dragPayload = null;

let pointerDrag = null;

let suppressClickUntil = 0;
let undoStack = [];

let redoStack = [];

let modeDrafts = {};

const HISTORY_LIMIT = 50;
const modeCopy = {
  ja: {
    switched: 'モードを切り替えました。元の編成は保持されています。モードを戻すと復元できます。',
    failed: '元の編成を端末に保存できないため、切り替えを中止しました。共有リンクで編成を控えてください。',
    hint: '編成はモード別に自動保存されます。切り替えるとそのモードの編成を復元します。初回は上限内のタタを引き継ぎ、元の編成も保持します。',
    empty: '保存した編成はまだありません。「この編成を保存」で追加できます。'
  },
  en: {
    switched: 'Mode switched. Your previous formation is kept; switch back to restore it.',
    failed: 'Could not save your current formation on this device, so the mode was not changed. Keep a share link as a backup.',
    hint: 'Each mode has its own autosaved formation. Switching restores it. On the first visit, eligible Tata are copied within the new limit; the original is kept.',
    empty: 'No saved formations yet. Use “Save this formation” to add one.'
  },
  'zh-CN': {
    switched: '已切换模式。原阵容已保留，切回原模式即可恢复。',
    failed: '无法在此设备保存当前阵容，因此已取消切换。请复制分享链接备份。',
    hint: '每种模式单独自动保存阵容，切换时恢复。首次切换会在新模式上限内复制可用塔塔，并保留原阵容。',
    empty: '还没有保存的阵容。点击“保存此阵容”即可添加。'
  }
}[locale];
const ONBOARDING_KEY = 'monsabaTeamBuilderOnboarding:v1';

let exportPreset = 'original';

const message = (template, values = {}) => Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, value), template);
const familyById = (id) => families.find((family) => family.id === id);
const stageImage = (family, stage) => stageImageFor(family, stage, imageByFamily);
const stage1Image = (family) => stageImage(family, 1);
const responsiveAttrs = (image) => image?.srcset ? ` srcset="${esc(image.srcset)}" sizes="72px"` : '';
const memberFor = (slot) => {

  const family = familyById(slot?.familyId);

  return family ? {
    family,
    evolution: family.evolutions.find((item) => Number(item.stage) === Number(slot.stage)) || family.evolutions[0]
  } : null;

};
const displayMode = (mode) => ({
  ja: MODE_LABELS,
  en: { free: 'Free', normal: 'Normal', zombie: 'Zombie Rush', dojo: 'Badge Dojo', boss: 'Boss Rally' },
  'zh-CN': { free: '自由阵容', normal: '普通', zombie: 'Zombie Rush', dojo: '徽章道场', boss: '首领集结' }
}[locale] || MODE_LABELS)[mode];
const boardLabel = () => {
  if (locale === 'ja')
    return team.mode === 'free' ? '自由編成盤' : `${displayMode(team.mode)}編成盤`;
  if (locale === 'zh-CN')
    return team.mode === 'free' ? '自由阵容棋盘' : `${displayMode(team.mode)}阵容棋盘`;
  return team.mode === 'free' ? 'Free formation board' : `${displayMode(team.mode)} formation board`;
};
const settingId = (player, setting) => `team-p${player}-${setting === 'slotLimitPlusOne' ? 'slot' : 'level'}-unlock`;
const levelsVisible = () => team.mode === 'zombie' && team.showLevels;
const chipName = (chip) => chip?.name?.[locale] || chip?.name?.ja || chip?.id || '';
const chipEffect = (chip) => chip?.effect?.[locale] || chip?.effect?.ja || '';

function setStatus(text, error = false, target = '#team-action-status') {

  const node = $(target);

  if (!node)
    return;

  node.textContent = text;

  node.classList.toggle('is-error', error);

}
function track(name) {

  window.MONSABA_TRACK?.event(name);

}
function persistDraft() {

  modeDrafts[team.mode] = cloneTeam(team, families);

  try {

    saveModeDrafts(localStorage, modeDrafts, families);

    saveDraft(localStorage, team, families);

    const entryQuery = new URLSearchParams(location.search);
    if (['normal', 'dojo'].includes(entryQuery.get('mode'))) {
      for (const key of ['mode', 'chapter', 'stage', 'attribute', 'floor']) entryQuery.delete(key);
      const search = entryQuery.toString();
      history.replaceState(null, '', `${location.pathname}${search ? `?${search}` : ''}${location.hash}`);
    }

  } catch { /* private storage */ }

}
function commit(next, status = '') {

  undoStack.push(cloneTeam(team, families));

  if (undoStack.length > HISTORY_LIMIT)
    undoStack.shift();

  redoStack = [];

  team = sanitizeTeam(next, families);

  persistDraft();

  renderAll();

  if (status)
    setStatus(status, false, '#team-message');

}
function undo() {

  if (!undoStack.length)
    return;

  redoStack.push(cloneTeam(team, families));

  team = undoStack.pop();

  persistDraft();

  renderAll();

}
function redo() {

  if (!redoStack.length)
    return;

  undoStack.push(cloneTeam(team, families));

  team = redoStack.pop();

  persistDraft();

  renderAll();

}

function cellLabel(slot, index) {
  const columns = boardColumns(team);

  const row = Math.floor(index / columns) + 1;

  const column = index % columns + 1;

  const member = memberFor(slot);
  const position = locale === 'en' ? `${COPY.row}${row}${COPY.column}${column}` : `${row}${COPY.row}${column}${COPY.column}`;
  const level = levelsVisible() ? ` Lv${slot?.level}` : '';
  const player = team.mode === 'zombie' ? `Player ${slot?.playerId} ` : '';
  return slot?.kind === FREE_SLOT_KIND ? `${position} ${player}${COPY.flex}` : member ? `${position} ${player}${getFamilyDisplayLabel(member.family)} T${slot.stage}${level}` : `${position} ${COPY.empty}`;
}

function renderBoard() {
  const board = $('#team-board');

  board.style.setProperty('--formation-columns', boardColumns(team));

  board.dataset.boardSize = `${boardRows(team)}x${boardColumns(team)}`;
  board.innerHTML = team.slots.slice(0, boardSlotCount(team)).map((slot, index) => {
    const member = memberFor(slot);

    const selectedMove = movingFrom === index ? ' is-move-source' : '';
    if (slot?.kind === FREE_SLOT_KIND) {

      const removeLabel = message(team.mode === 'zombie' ? COPY.quickRemove : COPY.quickRemoveBasic, { player: slot.playerId, name: COPY.flex });

      const playerBadge = team.mode === 'zombie' ? `<span class="formation-player-badge">P${slot.playerId}</span>` : '';

      return `<div class="formation-cell is-filled is-flex-slot is-player-${slot.playerId}${selectedMove}" data-drop-cell="${index}"><button class="formation-cell-main" type="button" draggable="true" data-cell="${index}" data-drag-cell="${index}" aria-label="${esc(cellLabel(slot, index))}"><span class="formation-flex-symbol" aria-hidden="true">?</span><b>${esc(COPY.flex)}</b>${playerBadge}</button><button class="formation-quick-remove" type="button" data-quick-remove="${index}" aria-label="${esc(removeLabel)}"><span aria-hidden="true">−</span></button></div>`;

    }
    if (!member)
      return `<button class="formation-cell is-empty${selectedMove}" type="button" data-cell="${index}" data-drop-cell="${index}" aria-label="${esc(cellLabel(slot, index))}"><span aria-hidden="true">＋</span></button>`;
    const image = stageImage(member.family, slot.stage);

    const imageHtml = image ? `<img loading="lazy" decoding="async" src="${esc(image.src)}"${responsiveAttrs(image)} width="${image.width}" height="${image.height}" alt="${esc(getTataDisplayName(member.evolution))}">` : `<span class="formation-image-placeholder">${esc(COPY.placeholder)}</span>`;
    const removeLabel = message(team.mode === 'zombie' ? COPY.quickRemove : COPY.quickRemoveBasic, { player: slot.playerId, name: getFamilyDisplayLabel(member.family) });
    const levelBadge = levelsVisible() ? `<span class="formation-level-badge">Lv${slot.level}</span>` : '';
    const playerBadge = team.mode === 'zombie' ? `<span class="formation-player-badge">P${slot.playerId}</span>` : '';
    return `<div class="formation-cell is-filled is-player-${slot.playerId}${selectedMove}" data-drop-cell="${index}"><button class="formation-cell-main" type="button" draggable="true" data-cell="${index}" data-drag-cell="${index}" aria-label="${esc(cellLabel(slot, index))}">${imageHtml}${playerBadge}${levelBadge}<span class="formation-stage-badge">T${slot.stage}</span></button><button class="formation-quick-remove" type="button" data-quick-remove="${index}" aria-label="${esc(removeLabel)}" title="${esc(removeLabel)}"><span aria-hidden="true">−</span></button></div>`;
  }).join('');
  $('#team-board').setAttribute('aria-label', boardLabel());

  $('#team-undo').disabled = !undoStack.length;

  $('#team-redo').disabled = !redoStack.length;
}

function renderProtocols() {
  let node = $('#team-zr-protocols');
  if (!node) {
    node = document.createElement('div');
    node.id = 'team-zr-protocols';
    node.className = 'tool-toolbar';
    $('#team-chip-settings').closest('details').before(node);
    node.addEventListener('change', (event) => {
      const id = Number(event.target.dataset.protocolPlayer);
      const value = event.target.value;
      if (team.mode !== 'zombie' || !PLAYER_IDS.includes(id) || (value && !Object.hasOwn(ZOMBIE_PROTOCOLS, value))) return;
      const next = cloneTeam(team, families);
      next.protocols[id] = value || null;
      commit(next);
      node.querySelector('[data-protocol-player="' + id + '"]')?.focus();
    });
  }
  node.hidden = team.mode !== 'zombie';
  node.style.display = node.hidden ? 'none' : '';
  if (node.hidden) return;
  const unset = locale === 'en' ? 'Not selected' : locale === 'zh-CN' ? '未选择' : '未選択';
  node.innerHTML = PLAYER_IDS.map((id) => {
    const options = Object.entries(ZOMBIE_PROTOCOLS).map(([key, name]) =>
      '<option value="' + key + '"' + (team.protocols[id] === key ? ' selected' : '') + '>' + esc(name) + '</option>').join('');
    const effect = protocolEffect(team.protocols[id], locale);
    const basis = locale === 'en' ? 'Pioneer preview — live values not independently checked' : locale === 'zh-CN' ? '先行版资料，正式服数值待核实' : '先行版の参考値（現行版との照合待ち）';
    return '<label class="grow is-player-' + id + '">P' + id + ' ' + protocolLabel(locale) + '<select data-protocol-player="' + id + '"><option value="">' + unset + '</option>' + options + '</select>' + (effect ? '<small class="section-note" data-protocol-effect="' + id + '">' + esc(effect) + '<br>' + esc(basis) + '</small>' : '') + '</label>';
  }).join('');
}

function renderPlayerSettings() {
  $('#team-player-settings').innerHTML = activePlayerIds(team).map((id) => {
    const slotSetting = team.mode === 'zombie' ? `<label for="${settingId(id, 'slotLimitPlusOne')}" title="${esc(locale === 'ja' ? 'ゲーム内で配置上限+1を取得済みの場合だけON' : COPY.slotUnlock)}"><input id="${settingId(id, 'slotLimitPlusOne')}" type="checkbox" data-player-unlock="${id}" data-setting="slotLimitPlusOne" ${team.playerSettings[id].slotLimitPlusOne ? 'checked' : ''}> ${esc(COPY.slotUnlock)}</label>` : '';
    const levelSetting = levelsVisible() ? `<label for="${settingId(id, 'levelCapPlusOne')}" title="${esc(locale === 'ja' ? 'ゲーム内でLv上限+1を取得済みの場合だけON' : COPY.levelUnlock)}"><input id="${settingId(id, 'levelCapPlusOne')}" type="checkbox" data-player-unlock="${id}" data-setting="levelCapPlusOne" ${team.playerSettings[id].levelCapPlusOne ? 'checked' : ''}> ${esc(COPY.levelUnlock)} <small>(Lv${levelLimit(team, id)})</small></label>` : '';
    const identity = team.mode === 'zombie' ? `<button type="button" data-current-player="${id}" aria-pressed="${currentPlayer === id}"><span class="formation-player-dot" aria-hidden="true"></span><b>Player ${id}</b></button>` : `<b>${esc(COPY.count)}</b>`;
    return `<section class="formation-player-card is-player-${id}"><div class="formation-player-head">${identity}<strong>${esc(message(COPY.flexCount, { tata: tataCount(team, id), flex: freeSlotCount(team, id), limit: playerLimit(team, id) }))}</strong></div>${slotSetting}${levelSetting}</section>`;
  }).join('');
}

function renderPlacementControls() {
  const max = levelLimit(team, currentPlayer);

  if (currentLevel > max)
    currentLevel = max;
  const levels = levelsVisible() ? `<fieldset><legend>${esc(COPY.level)}</legend><div class="formation-level-options">${Array.from({ length: max }, (_, index) => index + 1).map((level) => `<button type="button" data-current-level="${level}" aria-pressed="${currentLevel === level}">Lv${level}</button>`).join('')}</div></fieldset>` : '';
  const players = team.mode === 'zombie' ? `<fieldset><legend>${esc(COPY.player)}</legend><div class="formation-segmented">${PLAYER_IDS.map((id) => `<button type="button" class="is-player-${id}" data-current-player="${id}" aria-pressed="${currentPlayer === id}">P${id}</button>`).join('')}</div></fieldset>` : '';
  $('#team-placement-controls').innerHTML = `${players}${levels}`;
}

function renderSelection() {
  const node = $('#team-selection');
  if (!selected) {

    node.innerHTML = `<p>${esc(levelsVisible() ? COPY.selectFirst : COPY.selectFirstBasic)}</p>`;

    return;

  }
  if (selected.kind === FREE_SLOT_KIND) {

    node.innerHTML = `<span class="formation-flex-symbol" draggable="true" data-selected-drag data-drag-kind="${FREE_SLOT_KIND}" aria-label="${esc(COPY.dragToBoard)}">?</span><div><small>${esc(COPY.selected)}</small><b>${team.mode === 'zombie' ? `P${currentPlayer} · ` : ''}${esc(COPY.flex)}</b><span>${esc(COPY.flexDescription)}</span><small class="formation-selection-drag-hint">${esc(COPY.dragToBoard)}</small></div>`;

    setStatus(COPY.flexSelected, false, '#team-message');

    return;

  }
  const family = familyById(selected.familyId);

  const evolution = family?.evolutions.find((item) => Number(item.stage) === selected.stage);
  if (!family || !evolution) {

    selected = null;

    renderSelection();

    return;

  }
  const image = stageImage(family, selected.stage);
  const level = levelsVisible() ? ` · Lv${currentLevel}` : '';

  const player = team.mode === 'zombie' ? `P${currentPlayer} · ` : '';
  const dragLabel = `${COPY.dragToBoard}: ${getFamilyDisplayLabel(family)} T${selected.stage}`;
  node.innerHTML = `${image ? `<img src="${esc(image.src)}"${responsiveAttrs(image)} width="64" height="64" alt="${esc(getTataDisplayName(evolution))}" draggable="true" data-selected-drag data-drag-family="${esc(family.id)}" data-drag-stage="${selected.stage}" aria-label="${esc(dragLabel)}" title="${esc(dragLabel)}">` : `<span class="formation-image-placeholder">${esc(COPY.placeholder)}</span>`}<div><small>${esc(COPY.selected)}</small><b>${player}${esc(getFamilyDisplayLabel(family))} · T${selected.stage}${level}</b><span>${esc(getTataDisplayName(evolution))}</span><small class="formation-selection-drag-hint">${esc(COPY.dragToBoard)}</small></div>`;
  const selectionStatus = message(levelsVisible() ? COPY.selectCell : COPY.selectCellBasic, {
    player: currentPlayer,
    name: getFamilyDisplayLabel(family),
    stage: selected.stage,
    level: currentLevel
  });
  setStatus(selectionStatus, false, '#team-message');
}

function renderModeControls() {
  const zombie = team.mode === 'zombie';

  const wrapper = $('#team-show-levels-wrap');

  const toggle = $('#team-show-levels');

  const chipSection = $('#team-chip-settings');
  wrapper.hidden = !zombie;

  toggle.checked = team.showLevels;

  chipSection.hidden = !zombie;
  $('#team-board-title').textContent = boardLabel();
  $('#team-board-title').nextElementSibling.textContent = zombie ? (locale === 'ja' ? 'Playerと進化段階を選ぶと、空きマスへランダム配置します。ゾンビラッシュではLvとチップも設定できます。' : locale === 'zh-CN' ? '选择Player和进化阶段后，会随机放入一个空位。Zombie Rush中还可设置等级和芯片。' : 'Choose a Player and evolution tier to place it in a random empty cell. Zombie Rush also supports levels and chips.') : (locale === 'ja' ? 'タタと進化段階を選ぶと、空きマスへランダム配置します。' : locale === 'zh-CN' ? '选择塔塔系列和进化阶段后，会随机放入一个空位。' : 'Choose a Tata family and evolution tier to place it in a random empty cell.');
  $('#team-mode').querySelectorAll('option').forEach((option) => {
    const limit = playerLimit({ mode: option.value }, 1);
    const twoPlayer = option.value === 'zombie';
    option.textContent = locale === 'ja' ? `${displayMode(option.value)}（${twoPlayer ? '各Player ' : ''}${limit}体）` : locale === 'zh-CN' ? `${displayMode(option.value)}（${twoPlayer ? '每位Player ' : ''}${limit}只）` : `${displayMode(option.value)} (${limit}${twoPlayer ? ' per Player' : ''})`;
  });
}

function renderChipResults() {
  const node = $('#team-chip-results');

  if (!node)
    return;
  const query = chipQuery.trim().toLocaleLowerCase();

  const selectedIds = new Set(team.chips[currentPlayer]);
  const rows = chips.filter((chip) => !query || `${chipName(chip)} ${chip.name?.ja || ''} ${chip.id} ${chip.id.replaceAll('-', ' ')} ${chipEffect(chip)}`.toLocaleLowerCase().includes(query));
  node.innerHTML = rows.map((chip) => `<button type="button" translate="no" class="formation-chip-option${selectedIds.has(chip.id) ? ' is-selected' : ''}" ${chip.icon ? '' : 'data-icon-pending="true"'} data-chip-id="${esc(chip.id)}" aria-pressed="${selectedIds.has(chip.id)}" title="${esc(chipEffect(chip))}">${chip.icon ? `<img loading="lazy" decoding="async" src="${esc(chip.icon)}" width="48" height="48" alt="">` : ''}<span>${esc(chipName(chip))}${chip.iconStatus === 'pending' ? `<small> · ${esc(chipImagePending)}</small>` : ''}</span></button>`).join('') || `<p>${esc(COPY.noChips)}</p>`;
}

function renderChipSettings() {
  const node = $('#team-chip-settings');

  if (team.mode !== 'zombie') {

    node.hidden = true;

    node.innerHTML = '';

    return;

  }
  node.hidden = false;
  const players = PLAYER_IDS.map((id) => {
    const selectedChips = team.chips[id].map((chipId) => chipById.get(chipId)).filter(Boolean);
    const items = selectedChips.map((chip) => `<button type="button" translate="no" class="formation-chip-selected" ${chip.icon ? '' : 'data-icon-pending="true"'} data-chip-id="${esc(chip.id)}" data-chip-player="${id}" aria-label="${esc(message(COPY.chipRemove, { name: chipName(chip) }))}">${chip.icon ? `<img src="${esc(chip.icon)}" width="40" height="40" alt="">` : ''}<span>${esc(chipName(chip))}${chip.iconStatus === 'pending' ? `<small> · ${esc(chipImagePending)}</small>` : ''}</span><b aria-hidden="true">−</b></button>`).join('');
    return `<section class="formation-chip-player is-player-${id}${currentPlayer === id ? ' is-current' : ''}"><div class="formation-chip-player-head"><button type="button" data-current-player="${id}" aria-pressed="${currentPlayer === id}"><b>${esc(message(COPY.chipsForPlayer, { player: id }))}</b></button><span>${esc(message(COPY.chipCount, { count: selectedChips.length }))}</span></div><div class="formation-chip-selected-list">${items}</div></section>`;
  }).join('');
  node.innerHTML = `<div class="formation-chip-heading"><h3>${esc(COPY.chips)}</h3><p>${esc(message(COPY.chipCount, { count: team.chips[currentPlayer].length }))}</p></div><div class="formation-chip-player-grid">${players}</div><label class="formation-chip-search">${esc(COPY.chipSearch)}<input id="team-chip-search" type="search" autocomplete="off" value="${esc(chipQuery)}" placeholder="${esc(COPY.chipSearchPlaceholder)}"></label>${COPY.chipNameFallback ? `<p class="section-note" translate="no">${esc(COPY.chipNameFallback)}</p>` : ''}<div id="team-chip-results" class="formation-chip-options"></div>`;
  renderChipResults();
}

const detailCopy = {
  ja: {
    boss: '対象ボス',
    dojo: '道場属性',
    stage: '通常ステージ',
    note: '補足',
    optional: '任意',
    choose: '選択してください',
    stagePlaceholder: '例：3-10',
    notePlaceholder: '例：周回用・高火力重視',
    freeHint: '編成名を空欄にすると、保存画像にもタイトルを表示しません。'
  },
  en: {
    boss: 'Boss',
    dojo: 'Dojo attribute',
    stage: 'Normal stage',
    note: 'Notes',
    optional: 'Optional',
    choose: 'Select',
    stagePlaceholder: 'Example: 3-10',
    notePlaceholder: 'Example: Farming / high damage',
    freeHint: 'Leave Team Name blank to export an image without a title.'
  },
  'zh-CN': {
    boss: '目标首领',
    dojo: '道场属性',
    stage: '普通关卡',
    note: '补充说明',
    optional: '选填',
    choose: '请选择',
    stagePlaceholder: '例：3-10',
    notePlaceholder: '例：刷图用・高输出',
    freeHint: '阵容名称留空时，导出的图片也不会显示标题。'
  }
}[locale];
const bossLabels = {
  ja: {
    tire: 'タイヤゾンビ',
    drunk: '酔っぱらいゾンビ',
    president: '社長ゾンビ',
    'monster-fish': '怪魚ゾンビ',
    rockstar: 'ロックスターゾンビ'
  },
  en: {
    tire: 'Tire Zombie',
    drunk: 'Drunk Zombie',
    president: 'President Zombie',
    'monster-fish': 'Monster Fish Zombie',
    rockstar: 'Rockstar Zombie'
  },
  'zh-CN': { tire: '轮胎僵尸', drunk: '醉汉僵尸', president: '社长僵尸', 'monster-fish': '怪鱼僵尸', rockstar: '摇滚明星僵尸' }
}[locale];
const dojoLabels = {
  ja: { fire: '炎道場', grass: '草道場', water: '水道場', thunder: '雷道場', rock: '岩道場' },
  en: {
    fire: 'Fire Dojo',
    grass: 'Grass Dojo',
    water: 'Water Dojo',
    thunder: 'Thunder Dojo',
    rock: 'Rock Dojo'
  },
  'zh-CN': { fire: '火道场', grass: '草道场', water: '水道场', thunder: '雷道场', rock: '岩道场' }
}[locale];
function optionMarkup(values, labels, selected) {

  return `<option value="">${esc(detailCopy.choose)}</option>${values.map((value) => `<option value="${esc(value)}"${selected === value ? ' selected' : ''}>${esc(labels[value])}</option>`).join('')}`;

}
function renderModeDetails() {
  let node = $('#team-mode-details');
  if (!node) {

    node = document.createElement('div');

    node.id = 'team-mode-details';

    node.className = 'formation-mode-details';

    const advanced = document.querySelector('.astra-settings-details');

    if (advanced)
      advanced.append(node);
    else $('#team-mode').closest('.tool-toolbar').after(node);

  }
  const context = team.context;
  const primary = team.mode === 'boss' ? `<label>${esc(detailCopy.boss)} <span class="optional">${esc(detailCopy.optional)}</span><select data-team-context="bossId">${optionMarkup(BOSS_RALLY_OPTIONS, bossLabels, context.bossId)}</select></label>` : team.mode === 'dojo' ? `<label>${esc(detailCopy.dojo)} <span class="optional">${esc(detailCopy.optional)}</span><select data-team-context="dojoAttribute">${optionMarkup(DOJO_OPTIONS, dojoLabels, context.dojoAttribute)}</select></label>` : team.mode === 'normal' ? `<label>${esc(detailCopy.stage)} <span class="optional">${esc(detailCopy.optional)}</span><input data-team-context="normalStage" maxlength="24" value="${esc(context.normalStage)}" placeholder="${esc(detailCopy.stagePlaceholder)}"></label>` : '';
  const dojoFields = team.mode === 'dojo' ? `<label>${locale === 'en' ? 'Floor' : locale === 'zh-CN' ? '层数' : '階'}<input data-team-context="dojoFloor" type="number" min="1" max="9999" value="${context.dojoFloor || 1}"></label><label>${locale === 'en' ? 'Stage (optional)' : locale === 'zh-CN' ? '关卡（可选）' : 'ステージ（任意）'}<input data-team-context="dojoStage" type="number" min="1" max="9999" value="${context.dojoStage || ''}"></label>` : '';
  node.innerHTML = `${primary}${dojoFields}<label>${esc(detailCopy.note)} <span class="optional">${esc(detailCopy.optional)}</span><input data-team-context="note" maxlength="40" value="${esc(context.note)}" placeholder="${esc(detailCopy.notePlaceholder)}"></label>${team.mode === 'free' ? `<p>${esc(detailCopy.freeHint)}</p>` : ''}`;
}

function renderFilters() {

  $('#team-attribute-filters').innerHTML = Object.entries(ATTRIBUTE_LABELS).map(([key, label]) => `<button type="button" class="attribute-filter${attribute === key ? ' is-active' : ''}" data-attribute="${esc(key)}" aria-pressed="${attribute === key}">${esc(label)}</button>`).join('');

}
function renderPickerOrder() {
  let personalNode = $('#team-personal-order');
  if (!personalNode) {
    personalNode = document.createElement('div');
    personalNode.id = 'team-personal-order';
    personalNode.className = 'formation-personal-order';
    $('#team-attribute-filters').before(personalNode);
  }
  const options = personalTierOptions(personalTiers, locale);
  personalNode.innerHTML = `<label for="team-order-select">${esc(PERSONAL_ORDER_COPY.label)}</label><select id="team-order-select" aria-describedby="team-order-hint"><option value="">${esc(PERSONAL_ORDER_COPY.site)}</option>${options.length ? `<optgroup label="${esc(PERSONAL_ORDER_COPY.group)}">${options.map(option => `<option value="${esc(option.id)}" translate="no">${esc(option.name)}</option>`).join('')}</optgroup>` : ''}</select><p id="team-order-hint">${esc(options.length ? PERSONAL_ORDER_COPY.hint : PERSONAL_ORDER_COPY.empty)} <a href="${localePrefix}/tier-maker/" target="_blank" rel="noopener noreferrer">${esc(PERSONAL_ORDER_COPY.edit)}</a></p>`;
  $('#team-order-select').value = personalOrderId;
  let node = $('#team-picker-order');
  if (!node) {
    node = document.createElement('div');
    node.id = 'team-picker-order';
    node.className = 'attribute-filters formation-picker-order';
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', PICKER_ORDER_LABELS.label);
    $('#team-attribute-filters').before(node);
  }
  // Only Zombie Rush has several boards; other modes follow a single Tier board.
  node.hidden = Boolean(personalOrderId) || team.mode !== 'zombie' || !tierOrderData.positionData;
  if (node.hidden)
    return;
  // Same pill buttons as the attribute filters below, so both rows read as one control set.
  node.innerHTML = PICKER_POSITIONS.map((position) => `<button type="button" class="attribute-filter${pickerPosition === position ? ' is-active' : ''}" data-picker-position="${position}" aria-pressed="${pickerPosition === position}">${esc(PICKER_ORDER_LABELS[position])}</button>`).join('');
}
function renderPicker({ resetScroll = false } = {}) {
  const query = $('#team-picker-search').value;

  const ownedOnly = $('#team-owned-only').checked;
  renderPickerOrder();
  const siteOrder = pickerOrder(families, tierOrderData, team.mode, personalOrderId ? 'all' : pickerPosition);
  const rows = personalTierOrder(siteOrder, personalTiers, personalOrderId).filter((family) => (attribute === 'all' || family.attribute === attribute) && (!ownedOnly || (roster.entries[family.id]?.stage || 0) > 0) && familyMatches(family, query, getFamilySearchAliases(family)));
  const list = $('#team-picker-list');
  const flexEntry = `<article class="formation-flex-picker"><button type="button" data-pick-flex draggable="true" data-drag-kind="${FREE_SLOT_KIND}"><span class="formation-flex-symbol" aria-hidden="true">?</span><b>${esc(COPY.flexAdd)}</b><small class="visually-hidden">${esc(COPY.flexDescription)}</small></button></article>`;
  const tataEntries = rows.map((family) => {

    const image = stage1Image(family);

    const original = getJapaneseSecondaryLabel(family.evolutions[0], locale);

    const familyLabel = getFamilyDisplayLabel(family);

    return `<article class="formation-pick-card" data-family="${esc(family.id)}">${image ? `<img loading="lazy" decoding="async" src="${esc(image.src)}"${responsiveAttrs(image)} width="72" height="72" alt="${esc(familyLabel)}" draggable="false">` : `<span class="formation-image-placeholder">${esc(COPY.placeholder)}</span>`}<div class="formation-pick-info"><div><b>${esc(familyLabel)}</b>${original ? `<small class="dynamic-original-name">${esc(original)}</small>` : ''}<small>${esc(ATTRIBUTE_LABELS[family.attribute] || family.attribute)} ${esc(COPY.attribute)}</small></div><div class="formation-stage-options">${family.evolutions.map((item) => { const dragLabel = `${COPY.dragToBoard}: ${familyLabel} T${item.stage}`; return `<span class="formation-stage-choice"><button type="button" draggable="true" class="${selected?.familyId === family.id && selected.stage === Number(item.stage) ? 'is-selected' : ''}" data-pick-family="${esc(family.id)}" data-pick-stage="${item.stage}" data-drag-family="${esc(family.id)}" data-drag-stage="${item.stage}" aria-pressed="${selected?.familyId === family.id && selected.stage === Number(item.stage)}" aria-label="T${item.stage} ${esc(getTataDisplayName(item))}" title="T${item.stage} ${esc(getTataDisplayName(item))} · ${esc(COPY.dragToBoard)}"><span>T${item.stage}</span></button><button type="button" class="formation-drag-handle" draggable="true" data-drag-handle data-drag-family="${esc(family.id)}" data-drag-stage="${item.stage}" aria-label="${esc(dragLabel)}" title="${esc(dragLabel)}"><span aria-hidden="true">⠿</span></button></span>`; }).join('')}</div><a href="${localePrefix}/tata/${encodeURIComponent(family.id)}/">${esc(COPY.detail)}</a></div></article>`;

  }).join('');
  list.innerHTML = flexEntry + (tataEntries || `<p>${esc(COPY.noResults)}</p>`);
  if (resetScroll)
    list.scrollTop = 0;
}

function renderSaved() {

  $('#saved-team-list').innerHTML = savedTeams.map((item, index) => {

    const counts = activePlayerIds(item).map((id) => item.mode === 'zombie' ? `P${id} ${playerCount(item, id)}` : `${playerCount(item, id)}/${playerLimit(item, id)}`).join(' · ');

    return `<article class="saved-team"><div><b>${esc(item.name || COPY.unnamed)}</b><p>${esc(displayMode(item.mode))} / ${counts} / ${item.updatedAt ? new Date(item.updatedAt).toLocaleString(locale === 'zh-CN' ? 'zh-CN' : locale) : ''}</p></div><div class="tool-actions"><button type="button" class="ghost-button" data-load-team="${index}">${esc(COPY.open)}</button><button type="button" class="ghost-button" data-delete-team="${index}">${esc(COPY.remove)}</button></div></article>`;

  }).join('') || `<p>${esc(COPY.saveLimit)}</p>`;

}
function renderAll() {

  $('#team-name').value = team.name;

  $('#team-mode').value = team.mode;

  if (!activePlayerIds(team).includes(currentPlayer))
    currentPlayer = 1;

  renderModeControls();

  renderModeDetails();

  renderPlayerSettings();

  renderProtocols();

  renderPlacementControls();

  renderChipSettings();

  renderBoard();

  renderSelection();

  renderPicker();

  renderSaved();

  if (!savedTeams.length)
    $('#saved-team-list').textContent = modeCopy.empty;

  const publish = $('#team-community-publish');

  if (publish)
    publish.hidden = !['zombie', 'normal', 'dojo'].includes(team.mode);

  updateCommunityLink();

}

function updateCommunityLink() {
  const communityLink = document.querySelector('#team-save-title + .tool-actions a[href*="/team-builder/community/"]');
  if (communityLink) {
    const { chapter, stage } = chapterContext(team.context?.normalStage);
    communityLink.href = `${localePrefix}/team-builder/community/${team.mode === 'normal' ? `chapters/?chapter=${chapter || 1}${stage ? `&stage=${stage}` : ''}` : team.mode === 'dojo' ? `dojo/?attribute=${team.context.dojoAttribute || 'fire'}&floor=${team.context.dojoFloor || 1}${team.context.dojoStage ? `&stage=${team.context.dojoStage}` : ''}` : ''}`;
    communityLink.textContent = team.mode === 'dojo'
      ? (locale === 'en' ? 'Dojo formations' : locale === 'zh-CN' ? '道场阵容' : '道場の編成を見る') : team.mode === 'normal'
      ? (locale === 'en' ? 'Chapter formations' : locale === 'zh-CN' ? '章节阵容' : 'チャプター別の編成を見る')
      : (locale === 'en' ? 'Community builds' : locale === 'zh-CN' ? '社区阵容' : 'みんなの編成を見る');
  }

}

function editControls(slot, member) {
  const maxLevel = levelLimit(team, slot.playerId);

  const otherPlayer = slot.playerId === 1 ? 2 : 1;
  const levels = levelsVisible() ? `<fieldset><legend>${esc(COPY.level)}</legend><div class="formation-level-options">${Array.from({ length: maxLevel }, (_, index) => index + 1).map((level) => `<button type="button" data-edit-level="${level}" aria-pressed="${slot.level === level}">Lv${level}</button>`).join('')}</div></fieldset>` : '';
  const playerControls = team.mode === 'zombie' ? `<fieldset><legend>${esc(COPY.player)}</legend><div class="formation-segmented">${PLAYER_IDS.map((id) => `<button type="button" class="is-player-${id}" data-edit-player="${id}" aria-pressed="${slot.playerId === id}">P${id}</button>`).join('')}</div></fieldset>` : '';
  const copyAction = team.mode === 'zombie' ? `<button type="button" class="ghost-button" data-copy-player="${otherPlayer}">${esc(message(COPY.copyToPlayer, { player: otherPlayer }))}</button>` : '';
  const image = stageImage(member.family, slot.stage);
  return `<div class="formation-edit-summary">${image ? `<img src="${esc(image.src)}" width="80" height="80" alt="${esc(getTataDisplayName(member.evolution))}">` : `<span class="formation-image-placeholder">${esc(COPY.placeholder)}</span>`}<div><b>${esc(getFamilyDisplayLabel(member.family))}</b><span>${esc(getTataDisplayName(member.evolution))}</span></div></div>${playerControls}<fieldset><legend>Tier</legend><div class="formation-stage-options">${member.family.evolutions.map((item) => `<button type="button" class="${Number(item.stage) === slot.stage ? 'is-selected' : ''}" data-edit-stage="${item.stage}" aria-pressed="${Number(item.stage) === slot.stage}"><span>T${item.stage}</span>${esc(getTataDisplayName(item))}</button>`).join('')}</div></fieldset>${levels}<div class="tool-actions">${copyAction}<button type="button" class="ghost-button" data-edit-change>${esc(COPY.change)}</button><button type="button" class="ghost-button" data-edit-flex>${esc(COPY.changeToFlex)}</button><button type="button" class="ghost-button" data-edit-move>${esc(COPY.move)}</button><button type="button" class="ghost-button danger-button" data-edit-remove>${esc(COPY.remove)}</button><a class="ghost-button" href="${localePrefix}/tata/${encodeURIComponent(member.family.id)}/">${esc(COPY.detail)}</a></div>`;
}
function flexEditControls(slot) {

  const otherPlayer = slot.playerId === 1 ? 2 : 1;

  const playerControls = team.mode === 'zombie' ? `<fieldset><legend>${esc(COPY.player)}</legend><div class="formation-segmented">${PLAYER_IDS.map((id) => `<button type="button" class="is-player-${id}" data-edit-player="${id}" aria-pressed="${slot.playerId === id}">P${id}</button>`).join('')}</div></fieldset>` : '';

  const copyAction = team.mode === 'zombie' ? `<button type="button" class="ghost-button" data-copy-player="${otherPlayer}">${esc(message(COPY.copyToPlayer, { player: otherPlayer }))}</button>` : '';

  return `<div class="formation-edit-summary is-flex"><span class="formation-flex-symbol">?</span><div><b>${esc(COPY.flex)}</b><span>${esc(COPY.flexDescription)}</span></div></div>${playerControls}<div class="tool-actions">${copyAction}<button type="button" class="button" data-edit-change>${esc(COPY.change)}</button><button type="button" class="ghost-button" data-edit-move>${esc(COPY.move)}</button><button type="button" class="ghost-button danger-button" data-edit-remove>${esc(COPY.remove)}</button></div>`;

}
function openEditor(index) {

  const slot = team.slots[index];

  if (!slot)
    return;

  const member = memberFor(slot);

  if (!member && slot.kind !== FREE_SLOT_KIND)
    return;

  editingIndex = index;

  $('#team-edit-content').innerHTML = slot.kind === FREE_SLOT_KIND ? flexEditControls(slot) : editControls(slot, member);

  $('#team-edit-dialog').showModal();

}
function refreshEditor() {

  if (editingIndex === null || !team.slots[editingIndex])
    return;

  const slot = team.slots[editingIndex];

  $('#team-edit-content').innerHTML = slot.kind === FREE_SLOT_KIND ? flexEditControls(slot) : editControls(slot, memberFor(slot));

}
async function copyText(text) {

  try {

    await navigator.clipboard.writeText(text);

    return true;

  } catch {

    const area = document.createElement('textarea');

    area.value = text;

    area.style.position = 'fixed';

    area.style.opacity = '0';

    document.body.append(area);

    area.select();

    const ok = document.execCommand('copy');

    area.remove();

    return ok;

  }

}
function revealShareFallback(url) {

  const input = $('#team-share-fallback');

  input.hidden = false;

  input.value = url;

  input.focus();

  input.select();

}

function showOnboarding() {

  $('#team-onboarding')?.showModal();

}
function setupPhase4Controls() {
  const dialog = document.createElement('dialog');

  dialog.id = 'team-onboarding';

  dialog.className = 'formation-edit-dialog';

  dialog.setAttribute('aria-labelledby', 'team-onboarding-title');
  const heading = locale === 'en' ? 'Build a formation in 5 steps' : locale === 'zh-CN' ? '用5步创建阵容' : '5ステップで編成を作る';
  const steps = locale === 'en' ? [
    'Choose Player 1 or 2',
    'Choose a Tata',
    'Place it on the board',
    'Set level, tier, and chips',
    'Copy a URL, save an image, or publish'
  ] : locale === 'zh-CN' ? ['选择Player', '选择塔塔', '放到棋盘', '设置等级、Tier和芯片', '复制链接、保存图片或投稿'] : ['Playerを選ぶ', 'タタを選ぶ', '盤面へ置く', 'Lv・Tier・チップを設定', 'URL・画像・Communityで共有'];
  dialog.innerHTML = `<div class="section-head simple-head"><h2 id="team-onboarding-title">${esc(heading)}</h2><button type="button" class="ghost-button" data-onboarding-close aria-label="${locale === 'en' ? 'Close tutorial' : locale === 'zh-CN' ? '关闭教程' : 'チュートリアルを閉じる'}">×</button></div><ol class="number-list">${steps.map((step) => `<li>${esc(step)}</li>`).join('')}</ol><p><small>${locale === 'en' ? 'Keyboard: / focuses search, Delete removes the selected cell, Ctrl/⌘+Z undoes, Escape cancels.' : locale === 'zh-CN' ? '键盘：/聚焦搜索，Delete删除所选格，Ctrl/⌘+Z撤销，Escape取消。' : 'キーボード：/で検索、Deleteで選択中の配置を削除、Ctrl/⌘+Zで戻す、Escapeでキャンセル。'}</small></p><button type="button" class="button" data-onboarding-close>${locale === 'en' ? 'Start' : locale === 'zh-CN' ? '开始' : '始める'}</button>`;
  document.body.append(dialog);

  dialog.addEventListener('click', (event) => {

    if (event.target.closest('[data-onboarding-close]')) {

      localStorage.setItem(ONBOARDING_KEY, 'seen');

      dialog.close();

    }

  });
  const help = document.createElement('button');

  help.id = 'team-help';

  help.className = 'ghost-button';

  help.type = 'button';

  help.textContent = locale === 'en' ? 'Help' : locale === 'zh-CN' ? '帮助' : '使い方';

  help.addEventListener('click', showOnboarding);

  $('.formation-history')?.append(help);
  const actions = $('#team-save')?.parentElement;

  if (actions) {

    const label = document.createElement('label');

    label.textContent = locale === 'en' ? 'Image ratio ' : locale === 'zh-CN' ? '图片比例 ' : '画像比率 ';

    const select = document.createElement('select');

    select.id = 'team-export-preset';

    for (const [value, name] of [['original', locale === 'ja' ? '従来' : 'Original'], ['16-9', '16:9'], ['1-1', '1:1']]) {

      const option = document.createElement('option');

      option.value = value;

      option.textContent = name;

      select.append(option);

    }

    select.addEventListener('change', () => {

      exportPreset = select.value;

    });

    label.append(select);

    const discord = document.createElement('button');

    discord.id = 'team-discord';

    discord.className = 'ghost-button';

    discord.type = 'button';

    discord.textContent = 'Discord';

    discord.title = locale === 'ja' ? 'Discordへ貼り付けやすいMarkdown形式をコピー' : 'Copy Discord-ready Markdown';

    discord.addEventListener('click', async () => {

      const url = `${location.origin}${localePrefix}/team-builder/#build=${encodeTeam(team, families, chips)}`;

      await copyText(`**${team.name || COPY.boardMemo}**\n${teamText(team, families, locale, chips)}\n${url}`);

      setStatus(locale === 'ja' ? 'Discord向けテキストをコピーしました。' : locale === 'zh-CN' ? '已复制Discord分享文本。' : 'Discord-ready text copied.');

    });

    actions.append(label, discord);

  }
  for (const [selector, title] of [['#team-owned-only', 'My Monsaba'], ['#team-show-levels', 'Lv'], ['#team-chip-settings', 'Chip']])
    document.querySelector(selector)?.setAttribute('title', title);
  document.addEventListener('keydown', (event) => {

    const editing = event.target.matches('input,textarea,select,[contenteditable=true]');

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {

      event.preventDefault();

      event.shiftKey ? redo() : undo();

      return;

    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {

      event.preventDefault();

      redo();

      return;

    }

    if (!editing && event.key === '/') {

      event.preventDefault();

      $('#team-picker-search')?.focus();

      return;

    }

    if (!editing && event.key === 'Delete' && editingIndex !== null && team.slots[editingIndex]) {

      commit(removeMember(team, editingIndex, families), COPY.removed);

      $('#team-edit-dialog')?.close();

      return;

    }

    if (event.key === 'Escape') {

      movingFrom = null;

      replacingIndex = null;
      pendingCellIndex = null;

      selected = null;

      renderAll();

    }

  });
  if (!localStorage.getItem(ONBOARDING_KEY) && !document.body.dataset.astra)
    showOnboarding();
}

function wrapCanvasLabel(context, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const character of String(text)) {
    const next = line + character;
    if (line && context.measureText(next).width > maxWidth) {
      const space = next.lastIndexOf(' ');
      if (space > 0) {
        lines.push(next.slice(0, space).trim());
        line = next.slice(space + 1);
      } else {
        lines.push(line);
        line = character;
      }
    } else {
      line = next;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

async function exportImage() {
  const canvas = $('#team-share-canvas');

  const context = canvas.getContext('2d');

  const exportTitle = formationExportTitle(team, locale);
  const exportDetail = formationContextLabel(team, locale);
  const detailOffset = exportDetail ? 38 : 0;
  const isZombie = team.mode === 'zombie';
  const boardY = (isZombie ? 142 : 170) + detailOffset;
  const cell = 168;
  const gap = 10;
  const columns = boardColumns(team);
  const slotCount = boardSlotCount(team);
  const boardWidth = columns * cell + (columns - 1) * gap;
  const boardX = Math.round((canvas.width - boardWidth) / 2);
  const boardBottom = boardY + Math.ceil(slotCount / columns) * (cell + gap) - gap;
  const chipPanelY = boardBottom + 32;
  const chipPanelWidth = (boardWidth - 24) / 2;
  const chipCardWidth = (chipPanelWidth - 32) / 3;
  const chipIconSize = 112;
  context.font = '600 20px sans-serif';
  const chipPlayers = isZombie ? PLAYER_IDS.map((id) => team.chips[id].map((chipId) => {
    const chip = chipById.get(chipId);
    return { chip, lines: wrapCanvasLabel(context, chipName(chip), chipCardWidth - 8) };
  })) : [];
  const chipLabelRows = Math.max(1, ...chipPlayers.flat().map(({ lines }) => lines.length));
  const protocolOffset = isZombie && PLAYER_IDS.some((id) => team.protocols[id]) ? 34 : 0;
  const chipPanelHeight = 208 + chipLabelRows * 26 + protocolOffset;
  // Reset height on every export so a later non-ZR image keeps its original size.
  canvas.height = isZombie ? chipPanelY + chipPanelHeight + 80 : 1450;
  context.fillStyle = '#101522';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#f8fafc';

  context.font = '700 38px sans-serif';

  context.textAlign = 'left';

  if (exportTitle)
    context.fillText(exportTitle, 60, 62);
  if (exportDetail) {

    context.fillStyle = '#cbd5e1';

    context.font = '600 24px sans-serif';

    context.fillText(exportDetail, 60, exportTitle ? 100 : 62);

  }
  activePlayerIds(team).forEach((id, index) => {

    const x = 62 + index * 570;

    context.fillStyle = id === 1 ? '#4a91e8' : '#ef5f61';

    context.fillRect(x, 88 + detailOffset, 20, 20);

    context.fillStyle = '#f8fafc';

    context.font = '700 21px sans-serif';

    const settings = team.playerSettings[id];

    const total = playerCount(team, id);

    const limit = playerLimit(team, id);

    const prefix = team.mode === 'zombie' ? `P${id}  ` : '';

    context.fillText(`${prefix}${message(COPY.flexCount, { tata: total - freeSlotCount(team, id), flex: freeSlotCount(team, id), limit })}${team.mode === 'zombie' && settings.slotLimitPlusOne ? '  Slot+1' : ''}`, x + 32, 107 + detailOffset);

  });
  for (let index = 0; index < slotCount; index += 1) {
    const x = boardX + (index % columns) * (cell + gap);

    const y = boardY + Math.floor(index / columns) * (cell + gap);

    const slot = team.slots[index];

    const member = memberFor(slot);
    context.fillStyle = '#171a25';

    context.fillRect(x, y, cell, cell);

    context.strokeStyle = slot ? (slot.playerId === 1 ? '#4a91e8' : '#ef5f61') : '#30364b';

    context.lineWidth = slot ? 6 : 3;

    if (slot?.kind === FREE_SLOT_KIND)
      context.setLineDash([14, 9]);

    context.strokeRect(x, y, cell, cell);

    context.setLineDash([]);

    if (slot?.kind === FREE_SLOT_KIND) {
      context.fillStyle = '#dbeafe';
      context.font = '800 52px sans-serif';
      context.textAlign = 'center';
      context.fillText('?', x + cell / 2, y + cell / 2 - 5);
      context.font = '800 23px sans-serif';
      context.fillText(COPY.flex, x + cell / 2, y + cell / 2 + 35);
      if (team.mode === 'zombie') {
        context.fillStyle = slot.playerId === 1 ? '#4a91e8' : '#ef5f61';
        context.fillRect(x + 5, y + 5, 43, 34);
        context.fillStyle = '#fff';
        context.fillText(`P${slot.playerId}`, x + 26, y + 29);
      }
      continue;
    }

    if (!member)
      continue;
    const source = stageImage(member.family, slot.stage);

    if (source) {

      const image = new Image();

      image.src = source.src;

      try {

        await image.decode();

        context.drawImage(image, x + 7, y + 7, cell - 14, cell - 14);

      } catch { /* badges remain */ }

    }
    context.font = '700 22px sans-serif';

    context.textAlign = 'center';

    if (team.mode === 'zombie') {

      context.fillStyle = slot.playerId === 1 ? '#4a91e8' : '#ef5f61';

      context.fillRect(x + 5, y + 5, 43, 34);

      context.fillStyle = '#fff';

      context.fillText(`P${slot.playerId}`, x + 26, y + 29);

    }
    context.fillStyle = 'rgba(0,0,0,.84)';

    if (levelsVisible())
      context.fillRect(x + 5, y + cell - 42, 64, 37);

    context.fillRect(x + cell - 62, y + cell - 42, 57, 37);

    context.fillStyle = '#fff';

    if (levelsVisible())
      context.fillText(`Lv${slot.level}`, x + 37, y + cell - 15);

    context.fillText(`T${slot.stage}`, x + cell - 34, y + cell - 15);
  }
  if (isZombie) {
    const emptyLabel = { ja: '未選択', en: 'None selected', 'zh-CN': '未选择' }[locale];
    for (const [playerIndex, id] of PLAYER_IDS.entries()) {
      const x = boardX + playerIndex * (chipPanelWidth + 24);
      const color = id === 1 ? '#4a91e8' : '#ef5f61';
      context.fillStyle = '#171e2d';
      context.fillRect(x, chipPanelY, chipPanelWidth, chipPanelHeight);
      context.strokeStyle = color;
      context.lineWidth = 3;
      context.strokeRect(x, chipPanelY, chipPanelWidth, chipPanelHeight);
      context.fillStyle = color;
      context.fillRect(x + 18, chipPanelY + 18, 8, 28);
      context.textAlign = 'left';
      context.fillStyle = '#f8fafc';
      context.font = '700 28px sans-serif';
      context.fillText(`P${id}  ${COPY.chips}`, x + 38, chipPanelY + 42);
      if (protocolOffset && team.protocols[id]) {
        context.font = '600 22px sans-serif';
        context.fillText(`${protocolLabel(locale)}: ${ZOMBIE_PROTOCOLS[team.protocols[id]]}`, x + 18, chipPanelY + 75, chipPanelWidth - 36);
      }
      context.textAlign = 'center';
      context.font = '600 20px sans-serif';
      const selectedChips = chipPlayers[playerIndex];
      if (!selectedChips.length) {
        context.fillStyle = '#cbd5e1';
        context.fillText(emptyLabel, x + chipPanelWidth / 2, chipPanelY + 130 + protocolOffset);
      }
      for (const [chipIndex, { chip, lines }] of selectedChips.entries()) {
        const centerX = x + 16 + chipCardWidth * (chipIndex + 0.5);
        const iconY = chipPanelY + 64 + protocolOffset;
        if (chip?.icon) {
          const image = new Image();
          image.src = chip.icon;
          try {
            await image.decode();
            const scale = Math.min(chipIconSize / image.naturalWidth, chipIconSize / image.naturalHeight);
            const width = image.naturalWidth * scale;
            const height = image.naturalHeight * scale;
            context.drawImage(image, centerX - width / 2, iconY + (chipIconSize - height) / 2, width, height);
          } catch { /* keep the name visible when its icon is unavailable */ }
        }
        context.fillStyle = '#f8fafc';
        lines.forEach((line, row) => context.fillText(line, centerX, iconY + chipIconSize + 30 + row * 26));
      }
    }
  }
  context.textAlign = 'left';

  context.fillStyle = '#cbd5e1';

  context.font = '22px sans-serif';

  context.fillText('monster-survival.com', 60, canvas.height - 35);
  let output = canvas;

  if (exportPreset !== 'original') {

    const [width, height] = exportPreset === '16-9' ? [1600, 900] : [1200, 1200];

    output = document.createElement('canvas');

    output.width = width;

    output.height = height;

    const out = output.getContext('2d');

    out.fillStyle = '#101522';

    out.fillRect(0, 0, width, height);

    const scale = Math.min(width / canvas.width, height / canvas.height);

    const drawWidth = canvas.width * scale;

    const drawHeight = canvas.height * scale;

    out.drawImage(canvas, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);

  }
  const modeName = team.mode === 'zombie' ? 'zombie-rush' : team.mode;
  await saveCanvasImage(output, `monsaba-${modeName}-formation-${exportPreset}-${new Date().toISOString().slice(0, 10)}.png`);
}

async function saveCanvasImage(canvas, filename) {
  const blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('PNG conversion failed.')), 'image/png'));
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (mobile && typeof navigator.share === 'function' && typeof File === 'function') {
    const file = new File([blob], filename, { type: 'image/png' });
    if (!navigator.canShare || navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: team.name || COPY.boardMemo });
      return;
    }
  }
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.download = filename;

  link.href = url;

  link.hidden = true;

  document.body.append(link);

  link.click();

  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function reportIssue(issue, playerId) {
  if (issue === 'player-full')
    setStatus(message(team.mode === 'zombie' ? COPY.playerFullUnlock : COPY.playerFull, { player: playerId, limit: playerLimit(team, playerId) }), true, '#team-message');
  else if (issue === 'invalid-level')
    setStatus(message(COPY.invalidLevel, { player: playerId, limit: levelLimit(team, playerId) }), true, '#team-message');
  else if (issue === 'duplicate-family')
    setStatus(message(team.mode === 'zombie' ? COPY.duplicateFamily : COPY.duplicateFamilyBasic, { player: playerId }), true, '#team-message');
  else if (issue === 'chip-full')
    setStatus(message(COPY.chipFull, { player: playerId }), true, '#team-message');
  else if (issue === 'board-full')
    setStatus(COPY.boardFull, true, '#team-message');
}
function closePickerForPlacement() {
  if (!matchMedia('(max-width: 820px)').matches)
    return;
  document.dispatchEvent(new CustomEvent('monsaba:formation-picker', { detail: { open: false, revealBoard: true } }));
}
function clearDragState() {

  dragPayload = null;

  pointerDrag = null;

  document.querySelector('.formation-drag-ghost')?.remove();

  document.querySelector('.formation-picker')?.classList.remove('is-drag-compact');

  document.querySelectorAll('.is-dragging,.is-drop-target').forEach((node) => node.classList.remove('is-dragging', 'is-drop-target'));

}
function dropCell(event) {

  return event.target.closest('[data-drop-cell]');

}
function createDragGhost(payload, native = false) {
  document.querySelector('.formation-drag-ghost')?.remove();
  const ghost = document.createElement('div');

  ghost.className = `formation-drag-ghost${native ? ' is-native' : ''}`;

  ghost.setAttribute('aria-hidden', 'true');
  if (payload.kind === FREE_SLOT_KIND || (payload.type === 'board' && team.slots[payload.index]?.kind === FREE_SLOT_KIND)) {

    const symbol = document.createElement('span');

    symbol.className = 'formation-flex-symbol';

    symbol.textContent = '?';

    const copy = document.createElement('span');

    const name = document.createElement('strong');

    name.textContent = COPY.flex;

    copy.append(name);

    ghost.append(symbol, copy);

  }
  else if (payload.type === 'picker') {
    const family = familyById(payload.familyId);

    const image = family && stageImage(family, payload.stage);
    if (image) {

      const img = document.createElement('img');

      img.src = image.src;

      img.alt = '';

      ghost.append(img);

    }
    const copy = document.createElement('span');

    const name = document.createElement('strong');

    name.textContent = family ? getFamilyDisplayLabel(family) : payload.familyId;

    const stage = document.createElement('small');

    stage.textContent = `T${payload.stage}`;

    copy.append(name, stage);

    ghost.append(copy);
  } else {
    const member = memberFor(team.slots[payload.index]);

    const image = member && stageImage(member.family, team.slots[payload.index]?.stage);
    if (image) {

      const img = document.createElement('img');

      img.src = image.src;

      img.alt = '';

      ghost.append(img);

    }
    const copy = document.createElement('span');

    const name = document.createElement('strong');

    name.textContent = member ? getFamilyDisplayLabel(member.family) : COPY.board;

    const stage = document.createElement('small');

    stage.textContent = member ? `T${member.evolution.stage}` : '';

    copy.append(name, stage);

    ghost.append(copy);
  }
  document.body.append(ghost);

  return ghost;
}
function moveDragGhost(event) {

  const ghost = document.querySelector('.formation-drag-ghost:not(.is-native)');

  if (ghost) {

    ghost.style.left = `${event.clientX}px`;

    ghost.style.top = `${event.clientY}px`;

  }

}
function applyDrop(index, payload) {
  pendingCellIndex = null;
  if (payload.type === 'board') {
    if (payload.index !== index) {

      commit(moveMember(team, payload.index, index, families), COPY.moved);

      track('formation_place');

    }
    clearDragState();

    return;
  }
  if (team.slots[index] && team.slots[index].kind !== FREE_SLOT_KIND) {

    setStatus(COPY.dropOccupied, true, '#team-message');

    clearDragState();

    return;

  }
  const member = payload.kind === FREE_SLOT_KIND ? freeSlot(payload.playerId) : {
    familyId: payload.familyId,
    stage: payload.stage,
    playerId: payload.playerId,
    level: payload.level
  };

  const issue = placementIssue(team, index, member, families);
  if (issue)
    reportIssue(issue, member.playerId);
  else {

    commit(placeMember(team, index, member, families), COPY.placed);

    track('formation_place');

    closePickerForPlacement();

  }
  clearDragState();
}
function dropFormation(event) {

  const cell = dropCell(event);

  if (!cell || !dragPayload)
    return;

  event.preventDefault();

  applyDrop(Number(cell.dataset.dropCell), dragPayload);

}
function beginPointerDrag(event, payload, source, { preventDefault = false, activateImmediately = false } = {}) {

  if (event.button !== 0 || pointerDrag)
    return;

  if (preventDefault)
    event.preventDefault();

  try {

    source.setPointerCapture?.(event.pointerId);

  } catch { /* synthetic events and older browsers can omit capture */ }

  pointerDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    payload,
    source,
    active: activateImmediately
  };

  if (activateImmediately) {

    dragPayload = payload;

    source.classList.add('is-dragging');

    createDragGhost(payload);

    if (payload.type === 'picker')
      document.querySelector('.formation-picker')?.classList.add('is-drag-compact');

    moveDragGhost(event);
    if (payload.type === 'picker' && event.pointerType !== 'mouse')
      closePickerForPlacement();

  }

}
function bindPointerDrag() {
  document.addEventListener('pointermove', (event) => {
    if (!pointerDrag || pointerDrag.pointerId !== event.pointerId)
      return;
    if (!pointerDrag.active && Math.hypot(event.clientX - pointerDrag.startX, event.clientY - pointerDrag.startY) < 8)
      return;
    if (!pointerDrag.active) {

      pointerDrag.active = true;

      dragPayload = pointerDrag.payload;

      pointerDrag.source.classList.add('is-dragging');

      createDragGhost(dragPayload);

      if (dragPayload.type === 'picker')
        document.querySelector('.formation-picker')?.classList.add('is-drag-compact');

    }
    event.preventDefault();

    moveDragGhost(event);

    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-drop-cell]');
    document.querySelectorAll('.is-drop-target').forEach((node) => node.classList.remove('is-drop-target'));

    if (cell)
      cell.classList.add('is-drop-target');
  }, { passive: false });
  document.addEventListener('pointerup', (event) => {
    if (!pointerDrag || pointerDrag.pointerId !== event.pointerId)
      return;

    const active = pointerDrag.active;

    pointerDrag = null;
    if (!active)
      return;

    event.preventDefault();

    suppressClickUntil = Date.now() + 400;

    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-drop-cell]');
    if (cell && dragPayload)
      applyDrop(Number(cell.dataset.dropCell), dragPayload);
    else clearDragState();
  });
  // Native HTML dragstart clears pointerDrag; its following pointercancel must
  // not discard the native drag payload before the drop event.
  document.addEventListener('pointercancel', () => {

    if (pointerDrag)
      clearDragState();

  });
}
function placeOrMove(index) {
  if (movingFrom !== null) {

    const from = movingFrom;

    movingFrom = null;

    if (from !== index)
      commit(moveMember(team, from, index, families), COPY.moved);
    else renderAll();

    return;

  }
  if (team.slots[index]) {
    pendingCellIndex = null;
    openEditor(index);

    return;

  }
  if (!selected) {
    pendingCellIndex = index;
    document.dispatchEvent(new CustomEvent('monsaba:formation-picker', { detail: { open: true } }));
    $('#team-picker-search')?.focus({ preventScroll: true });
    setStatus(levelsVisible() ? COPY.selectFirst : COPY.selectFirstBasic, false, '#team-message');

    return;

  }
  const member = { ...selected, playerId: currentPlayer, level: currentLevel };

  const issue = placementIssue(team, index, member, families);

  if (issue) {

    reportIssue(issue, currentPlayer);

    return;

  }
  commit(placeMember(team, index, member, families), COPY.placed);

  track('formation_place');
}

function placeRandomly(pick) {
  const member = pick.kind === FREE_SLOT_KIND ? freeSlot(currentPlayer) : { ...pick, playerId: currentPlayer, level: currentLevel };
  const index = randomPlacementIndex(team, member, families);
  if (index < 0) {
    const emptyIndex = team.slots.slice(0, boardSlotCount(team)).findIndex((slot) => !slot);
    const issue = emptyIndex < 0 ? 'board-full' : placementIssue(team, emptyIndex, member, families);
    reportIssue(issue, currentPlayer);
    selected = pick;
    renderSelection();
    return;
  }
  selected = null;
  commit(placeMember(team, index, member, families), COPY.placed);
  track('formation_place');
  closePickerForPlacement();
}

function changeUnlock(target) {
  const playerId = Number(target.dataset.playerUnlock);

  const setting = target.dataset.setting;

  const enabled = target.checked;
  let result = setPlayerUnlock(team, playerId, setting, enabled, families);
  if (!result.ok && result.reason === 'level-eight-present') {
    if (confirm(COPY.levelOffConfirm))
      result = setPlayerUnlock(team, playerId, setting, false, families, { downgrade: true });
    else { target.checked = true; return;

    }
  }
  if (!result.ok) {

    target.checked = true;

    setStatus(COPY.slotOffBlocked, true, '#team-message');

    return;

  }
  if (!enabled && currentPlayer === playerId && currentLevel === MAX_LEVEL_LIMIT)
    currentLevel = BASE_LEVEL_LIMIT;
  commit(result.team, COPY.changed);
}

function bind() {
  $('#site-language')?.addEventListener('change', () => {
    const hash = languageSwitchHash(localStorage, team, families, chips);
    history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);
  }, { capture: true });
  $('#team-board').addEventListener('click', (event) => {
    if (Date.now() < suppressClickUntil) {

      event.preventDefault();

      return;

    }
    const remove = event.target.closest('[data-quick-remove]');
    if (remove) {

      const index = Number(remove.dataset.quickRemove);

      commit(removeMember(team, index, families), COPY.removed);

      track('formation_remove');

      return;

    }
    const cell = event.target.closest('[data-cell]');

    if (cell)
      placeOrMove(Number(cell.dataset.cell));
  });
  $('#team-board').addEventListener('pointerdown', (event) => {

    const source = event.target.closest('[data-drag-cell]');

    if (source)
      beginPointerDrag(event, { type: 'board', index: Number(source.dataset.dragCell) }, source);

  });
  $('#team-board').addEventListener('dragstart', (event) => {

    const source = event.target.closest('[data-drag-cell]');

    if (!source)
      return;

    pointerDrag = null;

    dragPayload = { type: 'board', index: Number(source.dataset.dragCell) };

    event.dataTransfer.effectAllowed = 'move';

    event.dataTransfer.setData('text/plain', 'monsaba-formation');

    source.closest('.formation-cell')?.classList.add('is-dragging');

    const ghost = createDragGhost(dragPayload, true);

    event.dataTransfer.setDragImage?.(ghost, 44, 44);

  });
  $('#team-board').addEventListener('dragover', (event) => {

    const cell = dropCell(event);

    if (!cell || !dragPayload)
      return;

    event.preventDefault();

    event.dataTransfer.dropEffect = dragPayload.type === 'board' ? 'move' : 'copy';

    document.querySelectorAll('.is-drop-target').forEach((node) => node.classList.remove('is-drop-target'));

    cell.classList.add('is-drop-target');

  });
  $('#team-board').addEventListener('dragleave', (event) => {

    const cell = dropCell(event);

    if (cell && !cell.contains(event.relatedTarget))
      cell.classList.remove('is-drop-target');

  });
  $('#team-board').addEventListener('drop', dropFormation);

  $('#team-board').addEventListener('dragend', clearDragState);
  $('#team-selection').addEventListener('pointerdown', (event) => {
    const source = event.target.closest('[data-selected-drag]');

    if (!source)
      return;
    beginPointerDrag(event, source.dataset.dragKind === FREE_SLOT_KIND ? { type: 'picker', kind: FREE_SLOT_KIND, playerId: currentPlayer } : {
      type: 'picker',
      familyId: source.dataset.dragFamily,
      stage: Number(source.dataset.dragStage),
      playerId: currentPlayer,
      level: currentLevel
    }, source, { preventDefault: true, activateImmediately: true });
  });
  $('#team-selection').addEventListener('dragstart', (event) => {
    const source = event.target.closest('[data-selected-drag]');

    if (!source)
      return;
    pointerDrag = null;

    dragPayload = source.dataset.dragKind === FREE_SLOT_KIND ? { type: 'picker', kind: FREE_SLOT_KIND, playerId: currentPlayer } : {
      type: 'picker',
      familyId: source.dataset.dragFamily,
      stage: Number(source.dataset.dragStage),
      playerId: currentPlayer,
      level: currentLevel
    };
    event.dataTransfer.effectAllowed = 'copy';

    event.dataTransfer.setData('text/plain', 'monsaba-selected-tata');

    source.classList.add('is-dragging');

    const ghost = createDragGhost(dragPayload, true);

    event.dataTransfer.setDragImage?.(ghost, 44, 44);
  });
  $('#team-selection').addEventListener('dragend', clearDragState);
  $('#team-player-settings').addEventListener('click', (event) => {

    const button = event.target.closest('[data-current-player]');

    if (button) {

      currentPlayer = Number(button.dataset.currentPlayer);

      currentLevel = Math.min(currentLevel, levelLimit(team, currentPlayer));

      renderAll();

    }

  });
  $('#team-player-settings').addEventListener('change', (event) => {

    if (event.target.matches('[data-player-unlock]'))
      changeUnlock(event.target);

  });
  $('#team-placement-controls').addEventListener('click', (event) => {

    const player = event.target.closest('[data-current-player]');

    const level = event.target.closest('[data-current-level]');

    if (player) {

      currentPlayer = Number(player.dataset.currentPlayer);

      currentLevel = Math.min(currentLevel, levelLimit(team, currentPlayer));

      renderAll();

    }

    if (level) {

      currentLevel = Number(level.dataset.currentLevel);

      renderPlacementControls();

      renderSelection();

    }

  });
  $('#team-picker-list').addEventListener('click', (event) => {
    if (Date.now() < suppressClickUntil) {

      event.preventDefault();

      return;

    }
    const flexButton = event.target.closest('[data-pick-flex]');

    const button = event.target.closest('[data-pick-family]');

    if (!button && !flexButton)
      return;

    const pick = flexButton ? freeSlot(currentPlayer) : { familyId: button.dataset.pickFamily, stage: Number(button.dataset.pickStage) };
    if (pendingCellIndex !== null && !team.slots[pendingCellIndex]) {
      const member = pick.kind === FREE_SLOT_KIND ? freeSlot(currentPlayer) : { ...pick, playerId: currentPlayer, level: currentLevel };
      const issue = placementIssue(team, pendingCellIndex, member, families);
      if (issue) { reportIssue(issue, currentPlayer); return; }
      const target = pendingCellIndex;
      pendingCellIndex = null;
      selected = null;
      commit(placeMember(team, target, member, families), COPY.placed);
      track('formation_place');
      closePickerForPlacement();
      return;
    }
    pendingCellIndex = null;
    if (replacingIndex !== null) {

      const previous = team.slots[replacingIndex];

      const replacement = pick.kind === FREE_SLOT_KIND ? freeSlot(previous.playerId) : {
        ...pick,
        playerId: previous.playerId,
        level: previous.level || Math.min(currentLevel, levelLimit(team, previous.playerId))
      };

      const issue = placementIssue(team, replacingIndex, replacement, families);

      if (!issue) {

        commit(placeMember(team, replacingIndex, replacement, families), COPY.placed);

        closePickerForPlacement();

      } else reportIssue(issue, replacement.playerId);

      replacingIndex = null;
      pendingCellIndex = null;

      selected = pick;

      return;

    }
    placeRandomly(pick);
  });
  $('#team-picker-list').addEventListener('pointerdown', (event) => {

    const handle = event.target.closest('[data-drag-handle]');

    const source = handle || (matchMedia('(hover: hover) and (pointer: fine)').matches ? event.target.closest('[data-pick-family],[data-pick-flex]') : null);

    if (source)
      beginPointerDrag(event, source.dataset.dragKind === FREE_SLOT_KIND ? { type: 'picker', kind: FREE_SLOT_KIND, playerId: currentPlayer } : {
        type: 'picker',
        familyId: source.dataset.dragFamily,
        stage: Number(source.dataset.dragStage),
        playerId: currentPlayer,
        level: currentLevel
      }, source, { preventDefault: Boolean(handle), activateImmediately: Boolean(handle) });

  });
  $('#team-picker-list').addEventListener('dragstart', (event) => {

    const source = event.target.closest('[data-drag-family],[data-drag-kind]');

    if (!source)
      return;

    pointerDrag = null;

    dragPayload = source.dataset.dragKind === FREE_SLOT_KIND ? { type: 'picker', kind: FREE_SLOT_KIND, playerId: currentPlayer } : {
      type: 'picker',
      familyId: source.dataset.dragFamily,
      stage: Number(source.dataset.dragStage),
      playerId: currentPlayer,
      level: currentLevel
    };

    event.dataTransfer.effectAllowed = 'copy';

    event.dataTransfer.setData('text/plain', 'monsaba-tata');

    source.classList.add('is-dragging');

    if (matchMedia('(max-width: 820px)').matches)
      document.querySelector('.formation-picker')?.classList.add('is-drag-compact');

    const ghost = createDragGhost(dragPayload, true);

    event.dataTransfer.setDragImage?.(ghost, 44, 44);

  });
  $('#team-picker-list').addEventListener('dragend', clearDragState);
  $('#team-picker-search').addEventListener('input', () => renderPicker({ resetScroll: true }));

  $('#team-owned-only').addEventListener('change', () => renderPicker({ resetScroll: true }));
  $('#team-show-levels').addEventListener('change', (event) => {

    const next = cloneTeam(team, families);

    next.showLevels = event.target.checked;

    commit(next, COPY.changed);

  });
  $('#team-chip-settings').addEventListener('input', (event) => {

    if (!event.target.matches('#team-chip-search'))
      return;

    chipQuery = event.target.value;

    renderChipResults();

  });
  $('#team-chip-settings').addEventListener('click', (event) => {
    const player = event.target.closest('[data-current-player]');

    if (player) {

      currentPlayer = Number(player.dataset.currentPlayer);

      renderAll();

      return;

    }
    const button = event.target.closest('[data-chip-id]');

    if (!button)
      return;

    const playerId = Number(button.dataset.chipPlayer || currentPlayer);

    const result = togglePlayerChip(team, playerId, button.dataset.chipId, families, validChipIds);
    if (!result.ok) {

      reportIssue(result.reason, playerId);

      return;

    }

    currentPlayer = playerId;

    commit(result.team, result.selected ? COPY.chipSelected : COPY.chipRemoved);
  });
  $('#team-attribute-filters').addEventListener('click', (event) => {

    const button = event.target.closest('[data-attribute]');

    if (!button)
      return;

    attribute = button.dataset.attribute;

    renderFilters();

    renderPicker({ resetScroll: true });

  });
  $('.formation-picker').addEventListener('click', (event) => {
    const button = event.target.closest('[data-picker-position]');
    if (!button)
      return;
    pickerPosition = button.dataset.pickerPosition;
    renderPicker({ resetScroll: true });
  });
  $('.formation-picker').addEventListener('change', (event) => {
    if (event.target.id !== 'team-order-select') return;
    personalOrderId = validOrder(event.target.value, personalTiers);
    saveOrder(localStorage, personalOrderId);
    renderPicker({ resetScroll: true });
    $('#team-order-select').focus();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== TIER_DRAFT_KEY && event.key !== null) return;
    personalTiers = readPersonalTiers(localStorage);
    personalOrderId = validOrder(personalOrderId, personalTiers);
    renderPicker({ resetScroll: true });
  });
  $('#team-edit-close').addEventListener('click', () => $('#team-edit-dialog').close());
  $('#team-edit-content').addEventListener('click', (event) => {
    if (editingIndex === null || !team.slots[editingIndex])
      return;

    const slot = team.slots[editingIndex];

    let candidate = null;
    const stage = event.target.closest('[data-edit-stage]');

    const level = event.target.closest('[data-edit-level]');

    const player = event.target.closest('[data-edit-player]');
    if (stage)
      candidate = { ...slot, stage: Number(stage.dataset.editStage) };

    if (level)
      candidate = { ...slot, level: Number(level.dataset.editLevel) };

    if (player)
      candidate = { ...slot, playerId: Number(player.dataset.editPlayer) };
    if (candidate) {

      const issue = placementIssue(team, editingIndex, candidate, families);

      if (issue) {

        reportIssue(issue, candidate.playerId);

        return;

      }

      commit(placeMember(team, editingIndex, candidate, families), COPY.changed);

      refreshEditor();

      return;

    }
    const copy = event.target.closest('[data-copy-player]');
    if (copy) {

      const targetPlayer = Number(copy.dataset.copyPlayer);

      const result = copyMemberToPlayer(team, editingIndex, targetPlayer, families);

      if (!result.ok) {

        reportIssue(result.reason, targetPlayer);

        return;

      }

      commit(result.team, message(COPY.copiedToPlayer, { player: targetPlayer }));

      track('formation_place');

      $('#team-edit-dialog').close();

      return;

    }
    if (event.target.closest('[data-edit-flex]')) {

      commit(placeMember(team, editingIndex, freeSlot(slot.playerId), families), COPY.changed);

      refreshEditor();

      return;

    }
    if (event.target.closest('[data-edit-remove]')) {

      commit(removeMember(team, editingIndex, families), COPY.removed);

      track('formation_remove');

      $('#team-edit-dialog').close();

    }
    if (event.target.closest('[data-edit-move]')) {

      movingFrom = editingIndex;

      $('#team-edit-dialog').close();

      renderBoard();

      setStatus(COPY.movePrompt, false, '#team-message');

    }
    if (event.target.closest('[data-edit-change]')) {

      replacingIndex = editingIndex;

      $('#team-edit-dialog').close();

      $('#team-picker-search').focus();

      setStatus(COPY.changePrompt, false, '#team-message');

    }
  });
  $('#team-edit-dialog').addEventListener('close', () => {

    editingIndex = null;

  });
  $('#team-undo').addEventListener('click', undo);

  $('#team-redo').addEventListener('click', redo);
  const clearBoard = () => {

    if (team.slots.some(Boolean) && !confirm(COPY.clearConfirm))
      return;

    const next = emptyTeam();

    next.mode = team.mode;

    next.name = team.name;

    next.context = { ...team.context };

    commit(next, COPY.cleared);

  };
  $('#team-clear').addEventListener('click', clearBoard);
  $('#team-clear-bottom').addEventListener('click', clearBoard);
  $('#team-new').addEventListener('click', () => {

    if ((team.slots.some(Boolean) || team.name) && !confirm(COPY.newConfirm))
      return;

    const next = emptyTeam();

    next.mode = team.mode;

    selected = null;

    movingFrom = null;

    replacingIndex = null;
      pendingCellIndex = null;

    currentPlayer = 1;

    currentLevel = 1;

    commit(next, COPY.cleared);

  });
  $('#team-mode').addEventListener('change', () => {
    const mode = $('#team-mode').value;
    if (mode === team.mode)
      return;
    const result = switchModeDraft(team, mode, modeDrafts, families);
    try {

      modeDrafts = saveModeDrafts(localStorage, result.drafts, families);

    }
    catch {

      $('#team-mode').value = team.mode;

      setStatus(modeCopy.failed, true, '#team-message');

      return;

    }
    selected = null;

    movingFrom = null;

    replacingIndex = null;
      pendingCellIndex = null;

    currentPlayer = 1;

    currentLevel = 1;
    commit(result.team, modeCopy.switched);
  });

  $('#team-name').addEventListener('input', () => {

    team.name = $('#team-name').value;

    persistDraft();

  });
  document.addEventListener('input', (event) => {

    const key = event.target.dataset?.teamContext;

    if (!key)
      return;

    team.context[key] = event.target.value;

    persistDraft();
    updateCommunityLink();

  });
  document.addEventListener('change', (event) => {

    const key = event.target.dataset?.teamContext;

    if (!key)
      return;

    team.context[key] = event.target.value || null;

    persistDraft();
    updateCommunityLink();

  });
  $('#team-save').addEventListener('click', () => {

    try {

      persistDraft();

      const result = upsertTeam(localStorage, savedTeams, team, families);

      team = result.team;

      savedTeams = result.teams;

      renderSaved();

      setStatus(COPY.saved);

      track('formation_save');

    } catch (error) {

      setStatus(error.message, true);

    }

  });
  $('#team-community-publish')?.addEventListener('click', () => {

    if (!['zombie', 'normal', 'dojo'].includes(team.mode))
      return;

    if (team.mode === 'zombie' && Object.values(team.protocols).some(Boolean)) {
      setStatus(locale === 'en' ? 'Use a share link for formations with protocols.' : locale === 'zh-CN' ? '带协议的阵容请使用分享链接。' : 'プロトコル付きの編成は共有リンクを使ってください。', true);
      return;
    }

    if (team.mode === 'dojo' && !DOJO_OPTIONS.includes(team.context.dojoAttribute)) {
      setStatus(locale === 'en' ? 'Choose a dojo attribute before publishing.' : locale === 'zh-CN' ? '发布前请选择道场属性。' : '投稿する道場の属性を選んでください。', true);
      document.querySelector('[data-team-context="dojoAttribute"]')?.focus();
      return;
    }

    try {

      localStorage.setItem('monsabaCommunityDraft:v1', encodeTeam(team, families, chips));

      track('formation_publish_start');

      const { chapter, stage } = chapterContext(team.context?.normalStage);
      location.href = team.mode === 'dojo'
        ? `${localePrefix}/team-builder/community/dojo/?publish=1&attribute=${team.context.dojoAttribute || 'fire'}&floor=${team.context.dojoFloor || 1}${team.context.dojoStage ? `&stage=${team.context.dojoStage}` : ''}` : team.mode === 'normal'
        ? `${localePrefix}/team-builder/community/chapters/?publish=1&chapter=${chapter || 1}${stage ? `&stage=${stage}` : ''}`
        : `${localePrefix}/team-builder/community/?publish=1`;

    } catch (error) {

      setStatus(error.message, true);

    }

  });
  $('#saved-team-list').addEventListener('click', (event) => {

    const load = event.target.closest('[data-load-team]');

    const remove = event.target.closest('[data-delete-team]');

    if (load) {

      undoStack.push(cloneTeam(team, families));

      team = sanitizeTeam(savedTeams[Number(load.dataset.loadTeam)], families);

      $('#team-name').value = team.name;

      $('#team-mode').value = team.mode;

      persistDraft();

      renderAll();

    }

    if (remove && confirm(COPY.confirmDelete)) {

      savedTeams.splice(Number(remove.dataset.deleteTeam), 1);

      saveTeamList(localStorage, savedTeams, families);

      renderSaved();

    }

  });
  $('#team-share').addEventListener('click', async () => {

    const encoded = encodeTeam(team, families, chips);

    const url = `${location.origin}${localePrefix}/team-builder/#build=${encoded}`;

    history.replaceState(null, '', `#build=${encoded}`);

    const copied = await copyText(url);

    if (!copied)
      revealShareFallback(url);

    setStatus(copied ? COPY.shared : COPY.shareFallback, !copied);

    track('formation_share');

  });
  $('#team-text').addEventListener('click', async () => {

    await copyText(teamText(team, families, locale, chips));

    setStatus(COPY.textCopied);

  });
  $('#team-image').addEventListener('click', async () => {

    try {

      await exportImage();

      setStatus(COPY.imageSaved);

      track('formation_export_image');

    } catch {

      setStatus(COPY.imageError, true);

    }

  });
  $('#team-board-consult').addEventListener('click', () => {

    try {

      sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({
        version: 1,
        content: teamText(team, families, locale, chips),
        createdAt: new Date().toISOString()
      }));

      location.href = `${localePrefix}/board/#question`;

    } catch {

      setStatus(COPY.handoffError, true);

    }

  });
  bindPointerDrag();
}

async function boot() {
  const [tatari, imageData, chipData] = await Promise.all(['/data/tatari.json', '/data/tata-images.json', '/data/zombie-rush/chips.json'].map(async (url) => {

    const response = await fetch(url);

    if (!response.ok)
      throw new Error('Data load failed.');

    return response.json();

  }));
  families = tatari.families || [];

  const [tierData, positionData] = await Promise.all(['/data/tata-tier.json', '/data/zombie-rush/position-tiers.json'].map((url) => fetch(url).then((response) => response.ok ? response.json() : null).catch(() => null)));
  tierOrderData = { tierData, positionData };
  personalTiers = readPersonalTiers(localStorage);
  personalOrderId = loadOrder(localStorage, personalTiers);

  chips = chipData.chips || [];

  chipById = new Map(chips.map((chip) => [chip.id, chip]));

  validChipIds = new Set(chipById.keys());

  imageByFamily = new Map((imageData.families || []).map((item) => [item.familyId, item]));

  roster = loadRoster(localStorage, families);

  savedTeams = loadTeams(localStorage, families);
  const shared = location.hash.match(/^#build=([A-Za-z0-9_-]+)$/)?.[1];

  if (shared) {

    try {

      team = decodeTeam(shared, families, chips);

      setStatus(COPY.shared);

    } catch (error) {

      setStatus(error.message, true);

    }

  } else {

    const draft = loadDraft(localStorage, families);

    if (draft) {

      team = draft;

      setStatus(COPY.restored, false, '#team-message');

    }

  }
  modeDrafts = loadModeDrafts(localStorage, families);
  const modeHint = document.createElement('p');

  modeHint.id = 'team-mode-hint';

  modeHint.className = 'field-hint';

  modeHint.textContent = modeCopy.hint;

  $('#team-mode').parentElement.after(modeHint);

  $('#team-mode').setAttribute('aria-describedby', modeHint.id);
  const query = new URLSearchParams(location.search);

  const chapterDraft = openChapterDraft(query, team, modeDrafts, families, Boolean(shared)) || openDojoDraft(query, team, modeDrafts, families, Boolean(shared));
  if (chapterDraft) {
    team = chapterDraft.team;
    modeDrafts = chapterDraft.drafts;
  }

  const beginnerFamily = query.get('family');

  if (query.get('from') === 'beginner' && familyById(beginnerFamily))
    selected = { familyId: beginnerFamily, stage: 1 };
  $('#team-name').value = team.name;

  $('#team-mode').value = team.mode;

  $('#team-owned-only').checked = query.get('roster') === '1';

  renderFilters();

  bind();

  renderAll();

  setupPhase4Controls();

  track('formation_open');
}

boot().catch((error) => setStatus(error.message, true));
