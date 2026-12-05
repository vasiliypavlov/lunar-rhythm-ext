import {
  BUILTIN_DICTIONARIES,
  detectDefaultLang,
  getBuiltinDictionary,
  deepMergeDictionary
} from './dictionary_default.js';
import {
  PHASE_COLORS,
  ZODIAC_META,
  ASPECTS,
  PLANET_ORB,
  SOLAR_DAILY_PHASE_DEFS,
  SOLAR_WHEEL_POINTS,
  formatHM,
  fromJulianDay,
  getCalendarDayLunarSummary,
  getBodySkyPosition,
  getHorizonDayDetails,
  getLunarDayAt,
  getLunationIntervals,
  getMoonPhaseInfo,
  getObserverCoords,
  getPlanetLongitudes,
  getSunPosition,
  getTimeSlot,
  getZodiacSign,
  buildLayeredAspectGraph,
  buildIlluminationGradient,
  computePersonalState,
  computePersonalSolarState,
  computeRawDiagnosticData,
  findAllLunarDaysQuick,
  findNextDateForLunarDay,
  findNextDateForSolarLon,
  findNextLunarDayInterval,
  resolveTimeInLunarInterval,
  findNextTriggerForLunarReminder,
  findNextTriggerForSolarDaily,
  findNextTriggerForLightAlt,
  findDayCrossingMinuteForLightAlt,
  getLunarDayPhaseDescriptor,
  getSolarCycleInfo,
  getSolarDayTrend,
  getSolarDailyPhaseSlot,
  getAllSolarDailySlots,
  getSolarYearPhaseInfo,
  getSolarYearSectorMetrics,
  norm360,
  parseBirthDateString,
  parseObserverCoord,
  resolveCheckpointSolarTimeStr,
  sampleLightTargetAtMinute,
  setObserverCoords,
  signedAngleDiff,
  toJulianDay
} from './astro_engine.js';
import {
  GARDENER_DICT_RU,
  GARDENER_ALARMS_ICS,
  getAiPromptTemplateText
} from './dict_gardener.js';

// =========================================================================
// Chrome Storage / Runtime Bridge (with standalone browser preview fallback)
// =========================================================================
const HAS_CHROME_EXT =
  typeof chrome !== 'undefined' &&
  Boolean(chrome.storage && chrome.storage.local);

const FALLBACK_STORAGE_KEY = 'lunar_rhythm_ext_state_v1';

const ACTIVE_ALARM_BADGE_COLOR = '#E65100';

const DEFAULT_PERSISTED_STATE = {
  birthDate: null,
  birthTime: null,
  observerLat: null,
  observerLon: null,
  builtinLang: null,
  dictionaryMode: 'default',
  customDictionary: null,
  dictionaries: null,
  activeTodayDictId: 'primary',
  timelineView: 'line',
  remindersSortMode: 'date',
  reminders: [],
  notifications: {
    morningEnabled: true,
    dayEnabled: true,
    eveningEnabled: true,
    morningAutoSolar: true,
    dayAutoSolar: true,
    eveningAutoSolar: true,
    alarmPushEnabled: true,
    alarmLoudEnabled: false,
    morning: '08:30',
    day: '13:30',
    evening: '20:30'
  },
  selectedVoiceURI: '',
  theme: 'dark',
  fontSize: 'normal',
  showPhaseColors: true,
  heroMode: 'moon',
  pendingAutoplay: null,
  activeAlarm: null,
  ringingAlarm: null
};

const extBridge = {
  async loadState() {
    if (HAS_CHROME_EXT) {
      const data = await chrome.storage.local.get(Object.keys(DEFAULT_PERSISTED_STATE));
      return mergePersistedDefaults(data);
    }
    try {
      const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return mergePersistedDefaults(parsed);
    } catch {
      return structuredClone(DEFAULT_PERSISTED_STATE);
    }
  },
  async saveState(patch) {
    if (HAS_CHROME_EXT) {
      await chrome.storage.local.set(patch);
      try {
        chrome.runtime.sendMessage({ type: 'SYNC_NOW' });
      } catch {
        // Service worker may wake asynchronously
      }
      return;
    }
    const current = await extBridge.loadState();
    const next = { ...current, ...patch };
    localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(next));
  }
};

function normalizeDictionaries(data) {
  if (Array.isArray(data && data.dictionaries)) {
    let seenPrimary = false;
    return data.dictionaries
      .filter(entry => entry && entry.data && typeof entry.data === 'object')
      .map((entry, idx) => {
        const enabled = entry.enabled !== false;
        let role = entry.role === 'primary' ? 'primary' : 'addon';
        if (role === 'primary') {
          if (enabled && !seenPrimary) {
            seenPrimary = true;
          } else if (seenPrimary) {
            role = 'addon';
          }
        }
        const scope =
          entry.scope === 'general' || (entry.scope !== 'personal' && entry.data?.meta?.scope === 'general')
            ? 'general'
            : 'personal';
        return {
          id: String(entry.id || `dict_${idx + 1}`),
          enabled,
          role,
          scope,
          data: entry.data
        };
      });
  }
  if (data && data.customDictionary && typeof data.customDictionary === 'object') {
    const scope = data.customDictionary?.meta?.scope === 'general' ? 'general' : 'personal';
    return [
      {
        id: 'custom_migrated',
        enabled: true,
        role: data.dictionaryMode === 'custom' ? 'primary' : 'addon',
        scope,
        data: data.customDictionary
      }
    ];
  }
  return [];
}

function mergePersistedDefaults(data) {
  const rawNotifs = (data && data.notifications) || {};
  const legacyCheckpoints =
    typeof rawNotifs.checkpointsEnabled === 'boolean'
      ? rawNotifs.checkpointsEnabled
      : typeof rawNotifs.enabled === 'boolean'
      ? rawNotifs.enabled
      : true;

  const morningEnabled =
    typeof rawNotifs.morningEnabled === 'boolean'
      ? rawNotifs.morningEnabled
      : legacyCheckpoints;
  const dayEnabled =
    typeof rawNotifs.dayEnabled === 'boolean'
      ? rawNotifs.dayEnabled
      : legacyCheckpoints;
  const eveningEnabled =
    typeof rawNotifs.eveningEnabled === 'boolean'
      ? rawNotifs.eveningEnabled
      : legacyCheckpoints;
  const alarmPushEnabled =
    typeof rawNotifs.alarmPushEnabled === 'boolean'
      ? rawNotifs.alarmPushEnabled
      : DEFAULT_PERSISTED_STATE.notifications.alarmPushEnabled;
  const alarmLoudEnabled =
    typeof rawNotifs.alarmLoudEnabled === 'boolean'
      ? rawNotifs.alarmLoudEnabled
      : DEFAULT_PERSISTED_STATE.notifications.alarmLoudEnabled;
  const morningAutoSolar = rawNotifs.morningAutoSolar !== false;
  const dayAutoSolar = rawNotifs.dayAutoSolar !== false;
  const eveningAutoSolar = rawNotifs.eveningAutoSolar !== false;

  const builtinLang = BUILTIN_DICTIONARIES[data && data.builtinLang]
    ? data.builtinLang
    : detectDefaultLang();

  const rawLat = parseObserverCoord(data && data.observerLat);
  const rawLon = parseObserverCoord(data && data.observerLon);
  const hasValidCoords =
    rawLat !== null &&
    rawLon !== null &&
    rawLat >= -90 &&
    rawLat <= 90 &&
    rawLon >= -180 &&
    rawLon <= 180;

  const theme = data && data.theme === 'light' ? 'light' : 'dark';
  const fontSize =
    data && (data.fontSize === 'large' || data.fontSize === 'xlarge')
      ? data.fontSize
      : 'normal';
  const heroMode = data && data.heroMode === 'solar' ? 'solar' : 'moon';
  const showPhaseColors = data && typeof data.showPhaseColors === 'boolean' ? data.showPhaseColors : true;
  const timelineView = data && data.timelineView === 'grid' ? 'grid' : 'line';
  const remindersSortMode =
    data && (data.remindersSortMode === 'phase' || data.remindersSortMode === 'color')
      ? data.remindersSortMode
      : 'date';
  const dictionaries = normalizeDictionaries(data);
  const activeTodayDictId =
    data && typeof data.activeTodayDictId === 'string' && data.activeTodayDictId
      ? data.activeTodayDictId
      : 'primary';

  return {
    ...DEFAULT_PERSISTED_STATE,
    ...(data || {}),
    observerLat: hasValidCoords ? Number(rawLat.toFixed(4)) : null,
    observerLon: hasValidCoords ? Number(rawLon.toFixed(4)) : null,
    builtinLang,
    dictionaries,
    activeTodayDictId,
    timelineView,
    remindersSortMode,
    theme,
    fontSize,
    showPhaseColors,
    heroMode,
    notifications: {
      ...DEFAULT_PERSISTED_STATE.notifications,
      ...rawNotifs,
      morningEnabled,
      dayEnabled,
      eveningEnabled,
      morningAutoSolar,
      dayAutoSolar,
      eveningAutoSolar,
      alarmPushEnabled,
      alarmLoudEnabled
    },
    reminders: Array.isArray(data && data.reminders) ? data.reminders : [],
    activeAlarm: (data && data.activeAlarm) || null,
    ringingAlarm: (data && data.ringingAlarm) || null
  };
}

function applyAppearanceSettings() {
  const theme = appState.theme === 'light' ? 'light' : 'dark';
  const fontSize =
    appState.fontSize === 'large' || appState.fontSize === 'xlarge'
      ? appState.fontSize
      : 'normal';
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.fontSize = fontSize;
}

function shadeHexColor(hex, factor) {
  const clean = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex || '#3f3f3f';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const adjust = (c) => {
    const next = factor < 0 ? c * (1 + factor) : c + (255 - c) * factor;
    return Math.max(0, Math.min(255, Math.round(next)));
  };
  const toHex = (c) => adjust(c).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function blendHexColor(hexA, hexB, t) {
  const cleanA = String(hexA || '').replace('#', '').trim();
  const cleanB = String(hexB || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleanA) || !/^[0-9a-fA-F]{6}$/.test(cleanB)) return hexA || '#3f3f3f';
  const k = Math.max(0, Math.min(1, Number(t) || 0));
  const lerpCh = (i) => {
    const a = parseInt(cleanA.slice(i, i + 2), 16);
    const b = parseInt(cleanB.slice(i, i + 2), 16);
    return Math.round(a + (b - a) * k).toString(16).padStart(2, '0');
  };
  return `#${lerpCh(0)}${lerpCh(2)}${lerpCh(4)}`;
}

// =========================================================================
// Application Runtime State
// =========================================================================
let appState = structuredClone(DEFAULT_PERSISTED_STATE);
let selectedDate = startOfDay(new Date());
let calendarGridYear = selectedDate.getFullYear();
let calendarGridMonth = selectedDate.getMonth();
let activeTab = 'today';
let remindersFilterTab = 'lunar';
let reminderFormMode = 'lunar';
let solarSubMode = 'solar_daily';
let solarYearTimeManuallyEdited = false;
let solarYearDateManuallyEdited = false;
let solarYearManualIso = null;
let editingReminderId = null;
let confirmSaveEmptyReminder = false;
let reminderSelectedColor = 'none';
let lunarSliderInterval = null;
let lunarSliderMinutes = 540;
let dayNoteTargetDate = null;
let cachedVoices = [];
let copyPromptResetTimer = null;
let copyRawResetTimer = null;

// Persistent LRU cache for fixed 21:00 daily lunar + personal summaries
const DAY_CACHE_STORAGE_KEY = 'lunar_rhythm_day_cache_v2';
const LEGACY_DAY_CACHE_STORAGE_KEY = 'lunar_rhythm_day_cache_v1';
const DAY_CACHE_MAX_ENTRIES = 120;
let daySummaryCache = new Map();
let dayCacheSaveTimer = null;
let lunarOptionsDirty = true;
let lunarOptionsBuiltForLang = null;

async function loadDaySummaryCache() {
  try {
    let raw = null;
    if (HAS_CHROME_EXT) {
      await chrome.storage.local.remove([LEGACY_DAY_CACHE_STORAGE_KEY]).catch(() => {});
      const res = await chrome.storage.local.get([DAY_CACHE_STORAGE_KEY]);
      raw = res && res[DAY_CACHE_STORAGE_KEY];
    } else {
      localStorage.removeItem(LEGACY_DAY_CACHE_STORAGE_KEY);
      const str = localStorage.getItem(DAY_CACHE_STORAGE_KEY);
      raw = str ? JSON.parse(str) : null;
    }
    if (raw && Array.isArray(raw.entries)) {
      daySummaryCache = new Map(
        raw.entries
          .filter(pair => Array.isArray(pair) && typeof pair[0] === 'string' && pair[1])
          .slice(-DAY_CACHE_MAX_ENTRIES)
      );
    }
  } catch {
    daySummaryCache = new Map();
  }
}

function scheduleDayCacheSave() {
  if (dayCacheSaveTimer) return;
  dayCacheSaveTimer = setTimeout(async () => {
    dayCacheSaveTimer = null;
    try {
      const entries = Array.from(daySummaryCache.entries()).slice(-DAY_CACHE_MAX_ENTRIES);
      const payload = { entries };
      if (HAS_CHROME_EXT) {
        await chrome.storage.local.set({ [DAY_CACHE_STORAGE_KEY]: payload });
      } else {
        localStorage.setItem(DAY_CACHE_STORAGE_KEY, JSON.stringify(payload));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, 150);
}

function getTimelineCacheKey(dateObj, effBirthDate) {
  const obs = getObserverCoords();
  const latStr = Number(obs.latDeg || 0).toFixed(3);
  const lonStr = Number(obs.lonDeg || 0).toFixed(3);
  const bDate = effBirthDate || '';
  const bTime = effBirthDate ? (appState.birthTime || '') : '';
  return `v3|${latStr}|${lonStr}|${bDate}|${bTime}|${toISODate(dateObj)}`;
}

function getCachedTimelineDayData(cellDate, effBirthDate) {
  const key = getTimelineCacheKey(cellDate, effBirthDate);
  if (daySummaryCache.has(key)) {
    const cached = daySummaryCache.get(key);
    daySummaryCache.delete(key);
    daySummaryCache.set(key, cached);
    return cached;
  }
  const d21 = new Date(cellDate.getFullYear(), cellDate.getMonth(), cellDate.getDate(), 21, 0, 0, 0);
  const summary = getCalendarDayLunarSummary(d21, d21);
  const personal = effBirthDate
    ? computePersonalState(effBirthDate, d21, d21, appState.birthTime)
    : null;
  const entry = { summary, personal };
  daySummaryCache.set(key, entry);
  while (daySummaryCache.size > DAY_CACHE_MAX_ENTRIES) {
    const oldestKey = daySummaryCache.keys().next().value;
    if (oldestKey === undefined) break;
    daySummaryCache.delete(oldestKey);
  }
  scheduleDayCacheSave();
  return entry;
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const SHORT_MONTHS_BY_LANG = {
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  fr: ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc']
};

function resolveShortMonthLang(lang) {
  const raw = lang || getActiveDictionary()?.meta?.lang || appState?.builtinLang || 'ru';
  const base = String(raw).split('-')[0].toLowerCase();
  return SHORT_MONTHS_BY_LANG[base] ? base : 'ru';
}

function getShortMonth3(monthIndex, lang) {
  const table = SHORT_MONTHS_BY_LANG[resolveShortMonthLang(lang)];
  return table[((monthIndex % 12) + 12) % 12] || '';
}

function formatHMMinutes(totalMinutes) {
  const m = ((Math.round(Number(totalMinutes) || 0) % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

function pad2(n) {
  return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
}

function formatHMInput(d = new Date()) {
  const dt = d instanceof Date ? d : new Date(d);
  return `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
}

function parseHHMMMinutes(hhmmStr, fallbackMinutes = 0) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmmStr || '').trim());
  if (!m) return fallbackMinutes;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return fallbackMinutes;
  return hh * 60 + mm;
}

function resolveTodayCheckpointSlotIndex(now, state) {
  const dt = now instanceof Date ? now : new Date(now || Date.now());
  const defaultMap = { morning: '08:30', day: '13:30', evening: '20:30' };
  const notifs = state?.notifications || {};
  const getSlotMinutes = (slot, fallbackMins) => {
    const manual = notifs[slot] || defaultMap[slot];
    const autoSolar = notifs[`${slot}AutoSolar`] !== false;
    const effStr = autoSolar ? resolveCheckpointSolarTimeStr(slot, dt, manual) : manual;
    return parseHHMMMinutes(effStr, fallbackMins);
  };
  const morningMin = getSlotMinutes('morning', 480);
  const dayMin = Math.max(morningMin + 1, getSlotMinutes('day', 780));
  const eveningMin = Math.max(dayMin + 1, getSlotMinutes('evening', 1140));
  const nowMin = dt.getHours() * 60 + dt.getMinutes();
  if (nowMin < morningMin) return -1;
  if (nowMin < dayMin) return 0;
  if (nowMin < eveningMin) return 1;
  return 2;
}

function formatDDMM(d, lang) {
  const dt = d instanceof Date ? d : new Date(d);
  return `${dt.getDate()} ${getShortMonth3(dt.getMonth(), lang)}`;
}

function formatDDMMYYYY(d, lang) {
  const dt = d instanceof Date ? d : new Date(d);
  return `${formatDDMM(dt, lang)} ${dt.getFullYear()}`;
}

function isSameCalendarDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatHumanDate(d, lang = 'ru-RU') {
  return d.toLocaleDateString(lang || 'ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatShortDate(d, lang = 'ru-RU') {
  return formatDDMM(d, lang);
}

function toEnglishOrdinal(n) {
  const num = Number(n);
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  switch (num % 10) {
    case 1: return `${num}st`;
    case 2: return `${num}nd`;
    case 3: return `${num}rd`;
    default: return `${num}th`;
  }
}

function getActiveBaseDictionary() {
  return getBuiltinDictionary(appState.builtinLang);
}

function getPrimaryDictionaryInfo() {
  const baseDict = getActiveBaseDictionary();
  const primaryEntry = (appState.dictionaries || []).find(e => e.enabled && e.role === 'primary');
  if (primaryEntry && primaryEntry.data) {
    return {
      id: 'primary',
      entry: primaryEntry,
      dict: deepMergeDictionary(baseDict, primaryEntry.data),
      scope: primaryEntry.scope === 'general' ? 'general' : 'personal',
      isAddon: false
    };
  }
  if (!Array.isArray(appState.dictionaries) && appState.dictionaryMode === 'custom' && appState.customDictionary) {
    return {
      id: 'primary',
      entry: null,
      dict: deepMergeDictionary(baseDict, appState.customDictionary),
      scope: appState.customDictionary?.meta?.scope === 'general' ? 'general' : 'personal',
      isAddon: false
    };
  }
  return {
    id: 'primary',
    entry: null,
    dict: baseDict,
    scope: baseDict.meta?.scope === 'general' ? 'general' : 'personal',
    isAddon: false
  };
}

function getActiveDictionary() {
  return getPrimaryDictionaryInfo().dict;
}

function getEnabledAddonDictionaries() {
  return (appState.dictionaries || []).filter(e => e && e.enabled && e.role !== 'primary' && e.data);
}

function getTodayContextDictionary() {
  const activeId = appState.activeTodayDictId || 'primary';
  if (activeId !== 'primary') {
    const addon = getEnabledAddonDictionaries().find(e => e.id === activeId);
    if (addon) {
      const baseDict = getActiveBaseDictionary();
      return {
        id: addon.id,
        entry: addon,
        dict: deepMergeDictionary(baseDict, addon.data),
        scope: addon.scope === 'general' ? 'general' : 'personal',
        isAddon: true
      };
    }
  }
  return getPrimaryDictionaryInfo();
}

function getEffectiveBirthDate(scope) {
  return scope === 'general' ? null : appState.birthDate;
}

function getLocalizedZodiacSign(dict, canonicalSign) {
  return dict.zodiac_names?.[canonicalSign] || canonicalSign;
}

// =========================================================================
// Procedural Moon Canvas Renderer
// =========================================================================
function renderMoonCanvas(canvas, phaseInfo, options = {}) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) * 0.43;

  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;

  // Lit side color: #EAB32E -> (234, 179, 46)
  const litR = 234;
  const litG = 179;
  const litB = 46;
  const showDarkDisc = Boolean(options.showDarkDisc);

  const elongRad = (phaseInfo.elong * Math.PI) / 180;
  // At elong = 90 (waxing), sx = +1 (right side lit); elong = 270 (waning), sx = -1 (left side lit)
  const sx = Math.sin(elongRad);
  const sz = -Math.cos(elongRad);

  // Soft terminator width (~10% of sphere diameter 2.0 => 0.22 in dot space)
  const softWidth = 0.22;
  const halfSoft = softWidth * 0.5;
  const aaWidth = 1.4 / R;

  for (let py = 0; py < h; py++) {
    const ny = (py - cy) / R;
    const ny2 = ny * ny;
    for (let px = 0; px < w; px++) {
      const nx = (px - cx) / R;
      const r2 = nx * nx + ny2;
      const r = Math.sqrt(r2);

      if (r > 1 + aaWidth) continue;

      const edgeAlpha = r <= 1 - aaWidth ? 1 : Math.max(0, Math.min(1, (1 + aaWidth - r) / (2 * aaWidth)));
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
      const dot = nx * sx + nz * sz;

      // Smoothstep across terminator
      const t = Math.max(0, Math.min(1, (dot + halfSoft) / softWidth));
      const litMask = t * t * (3 - 2 * t);

      if (showDarkDisc) {
        const darkR = 35;
        const darkG = 41;
        const darkB = 56;
        const idx = (py * w + px) * 4;
        data[idx] = Math.round(darkR + (litR - darkR) * litMask);
        data[idx + 1] = Math.round(darkG + (litG - darkG) * litMask);
        data[idx + 2] = Math.round(darkB + (litB - darkB) * litMask);
        data[idx + 3] = Math.round(edgeAlpha * (232 + 23 * litMask));
        continue;
      }

      // New moon faint 10% rim contour when illumination is near zero
      let rimAlpha = 0;
      if (phaseInfo.illumination < 0.08) {
        const rimStrength = (0.08 - phaseInfo.illumination) / 0.08;
        const rimBand = Math.max(0.03, 1.4 / R);
        const distFromEdge = Math.abs(r - (1 - rimBand * 0.5));
        if (distFromEdge < rimBand) {
          rimAlpha = 0.10 * rimStrength * (1 - distFromEdge / rimBand);
        }
      }

      const finalAlpha = Math.max(litMask * edgeAlpha, rimAlpha * edgeAlpha);
      if (finalAlpha <= 0.002) continue;

      const idx = (py * w + px) * 4;
      // Blend pure #EAB32E for lit surface, soft white for new-moon contour
      const useRim = rimAlpha > litMask;
      data[idx] = useRim ? 255 : litR;
      data[idx + 1] = useRim ? 255 : litG;
      data[idx + 2] = useRim ? 255 : litB;
      data[idx + 3] = Math.round(finalAlpha * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

function renderSunCanvas(canvas, sunSky, dayHours) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);
  const discR = minDim * 0.265;
  const haloR = minDim * 0.495;
  const isSubdued = dayHours <= 0.02 || (sunSky && sunSky.altDeg < -6);

  // Broad centered solar corona tapering smoothly inside canvas bounds
  const halo = ctx.createRadialGradient(cx, cy, discR * 0.88, cx, cy, haloR);
  if (isSubdued) {
    halo.addColorStop(0, 'rgba(255, 200, 95, 0.62)');
    halo.addColorStop(0.28, 'rgba(240, 165, 58, 0.34)');
    halo.addColorStop(0.65, 'rgba(214, 126, 38, 0.12)');
    halo.addColorStop(1, 'rgba(214, 126, 38, 0)');
  } else {
    halo.addColorStop(0, 'rgba(255, 232, 128, 0.90)');
    halo.addColorStop(0.22, 'rgba(255, 204, 68, 0.54)');
    halo.addColorStop(0.55, 'rgba(245, 168, 36, 0.22)');
    halo.addColorStop(0.82, 'rgba(234, 148, 28, 0.07)');
    halo.addColorStop(1, 'rgba(234, 148, 28, 0)');
  }
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Centered flat luminous solar disc with soft limb bloom (no 3D sphere shading)
  const discGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, discR * 1.06);
  if (isSubdued) {
    discGrad.addColorStop(0, '#fff3d6');
    discGrad.addColorStop(0.76, '#ffe4a8');
    discGrad.addColorStop(0.92, '#ffd078');
    discGrad.addColorStop(1, 'rgba(255, 200, 95, 0)');
  } else {
    discGrad.addColorStop(0, '#fffef7');
    discGrad.addColorStop(0.76, '#fffbe6');
    discGrad.addColorStop(0.91, '#ffefaa');
    discGrad.addColorStop(1, 'rgba(255, 224, 112, 0)');
  }

  ctx.save();
  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, discR * 1.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createMiniMoonCanvas(phaseInfo) {
  const canvas = document.createElement('canvas');
  canvas.className = 'tl-moon-canvas';
  canvas.width = 48;
  canvas.height = 48;
  canvas.setAttribute('aria-hidden', 'true');
  renderMoonCanvas(canvas, phaseInfo, { showDarkDisc: appState.theme === 'light' });
  return canvas;
}

// =========================================================================
// Web Audio API Chime & Speech Synthesis
// =========================================================================
function playNavigationChime() {
  return new Promise((resolve) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        resolve();
        return;
      }
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const freqs = [523.25, 659.25]; // C5 + E5 soft two-tone chime (0.4s)
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
      master.gain.exponentialRampToValueAtTime(0.0008, now + 0.40);
      master.connect(ctx.destination);

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        osc.connect(master);
        osc.start(now + idx * 0.07);
        osc.stop(now + 0.42);
      });

      setTimeout(() => {
        ctx.close().catch(() => {});
        resolve();
      }, 420);
    } catch {
      resolve();
    }
  });
}

function getVoicesList() {
  if (!('speechSynthesis' in window)) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}

function resolveSpeechVoice(langCode, preferredURI) {
  const voices = getVoicesList();
  if (!voices.length) return null;

  const targetLang = (langCode || 'ru-RU').toLowerCase();
  const baseLang = targetLang.split('-')[0];

  if (preferredURI) {
    const chosen = voices.find(v => v.voiceURI === preferredURI);
    if (chosen) {
      // Respect user manual voice choice, or ensure compatibility if language switched
      if (!langCode || chosen.lang.toLowerCase().startsWith(baseLang)) {
        return chosen;
      }
    }
  }

  return (
    voices.find(v => v.lang.toLowerCase() === targetLang) ||
    voices.find(v => v.lang.toLowerCase().startsWith(baseLang)) ||
    voices[0]
  );
}

let speechPlaybackToken = 0;
let isSpeechPlaying = false;

function syncSpeakButtonState(playing) {
  isSpeechPlaying = Boolean(playing);
  const speakBtn = document.getElementById('btn-speak-briefing');
  if (!speakBtn) return;
  speakBtn.classList.toggle('is-speaking', isSpeechPlaying);
  speakBtn.setAttribute('aria-pressed', isSpeechPlaying ? 'true' : 'false');
  const dict = getActiveDictionary();
  const labels = getUILabels(dict);
  const labelText = isSpeechPlaying
    ? (labels.btn_stop_speech || 'Остановить озвучку')
    : (labels.btn_speak_briefing || 'Озвучить сводку');
  speakBtn.title = labelText;
  speakBtn.setAttribute('aria-label', labelText);
}

function stopActiveSpeech() {
  speechPlaybackToken++;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  syncSpeakButtonState(false);
}

let alarmRingTimer = null;
let alarmRingAudioCtx = null;

function playAlarmRingBurst() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!alarmRingAudioCtx || alarmRingAudioCtx.state === 'closed') {
      alarmRingAudioCtx = new AudioCtx();
    }
    if (alarmRingAudioCtx.state === 'suspended') {
      void alarmRingAudioCtx.resume().catch(() => {});
    }
    const now = alarmRingAudioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 659.25];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.14;
      const osc = alarmRingAudioCtx.createOscillator();
      const gain = alarmRingAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
      osc.connect(gain);
      gain.connect(alarmRingAudioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.14);
    });
  } catch {
    // Ignore autoplay-blocked audio errors before user interaction
  }
}

function startWebAlarmRing() {
  if (alarmRingTimer) return;
  playAlarmRingBurst();
  alarmRingTimer = setInterval(playAlarmRingBurst, 1800);
}

function stopWebAlarmRing() {
  if (alarmRingTimer) {
    clearInterval(alarmRingTimer);
    alarmRingTimer = null;
  }
  if (alarmRingAudioCtx && alarmRingAudioCtx.state !== 'closed') {
    alarmRingAudioCtx.close().catch(() => {});
    alarmRingAudioCtx = null;
  }
}

function isSolarReminderMode(remOrInfo) {
  if (!remOrInfo) return false;
  const effMode = remOrInfo.originalMode || remOrInfo.mode;
  const effBody = remOrInfo.originalLightBody || remOrInfo.lightBody;
  if (effMode === 'solar_daily' || effMode === 'solar_year') return true;
  if (effMode === 'light_alt') return effBody !== 'moon';
  return false;
}

const ICON_POWER_SVG = `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>`;
const ICON_SPEAK_SVG = `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`;

const RU_MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];

function formatSpeechDateWithWeekday(dateObj, dict = getActiveDictionary()) {
  const dt = dateObj instanceof Date ? dateObj : new Date(dateObj || Date.now());
  const lang = dict?.meta?.lang || 'ru-RU';
  const baseLang = String(lang).split('-')[0].toLowerCase();
  const weekday = dt.toLocaleDateString(lang, { weekday: 'long' });
  if (baseLang === 'ru') {
    const dayOrd = `${dt.getDate()}-е`;
    const monthGen = RU_MONTHS_GENITIVE[dt.getMonth()] || dt.toLocaleDateString('ru-RU', { month: 'long' });
    return `${dayOrd} ${monthGen} ${dt.getFullYear()} года, ${weekday.toLowerCase()}`;
  }
  const fullDate = dt.toLocaleDateString(lang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  return baseLang === 'en' ? `${weekday}, ${fullDate}` : `${weekday.toLowerCase()}, ${fullDate}`;
}

function getReminderSpeechPrefix(remOrInfo, dict = getActiveDictionary()) {
  const labels = getUILabels(dict);
  const now = new Date();
  const lang = dict?.meta?.lang || 'ru-RU';
  const baseLang = String(lang).split('-')[0].toLowerCase();
  const effMode = remOrInfo?.originalMode || remOrInfo?.mode || 'lunar';

  let targetDate = null;
  if (remOrInfo?.speechTargetDate instanceof Date && !Number.isNaN(remOrInfo.speechTargetDate.getTime())) {
    targetDate = remOrInfo.speechTargetDate;
  } else if (typeof remOrInfo?.nextTriggerAt === 'number' && Number.isFinite(remOrInfo.nextTriggerAt)) {
    targetDate = new Date(remOrInfo.nextTriggerAt);
  } else if (remOrInfo?.dateISO) {
    targetDate = parseBirthDateString(remOrInfo.dateISO);
  }
  if (!targetDate || Number.isNaN(targetDate.getTime())) {
    targetDate = now;
  }

  const isTargetToday = isSameCalendarDay(targetDate, now);

  if (effMode === 'date' || isSolarReminderMode(remOrInfo)) {
    if (isTargetToday) {
      return labels.reminder_prefix_solar_tts || labels.reminder_prefix_tts || '';
    }
    const dateWithWeekday = formatSpeechDateWithWeekday(targetDate, dict);
    return (labels.reminder_prefix_date_tts || 'Напоминание на {date}.').replace('{date}', dateWithWeekday);
  }

  const nowSummary = getCalendarDayLunarSummary(now, now);
  const remDay = Number(remOrInfo?.lunarDay) || nowSummary.activeLunarDay;
  const isCurrentLunarDay =
    remDay === nowSummary.activeLunarDay &&
    (isTargetToday || Math.abs(targetDate.getTime() - now.getTime()) < 36 * 3600000);

  if (isCurrentLunarDay) {
    return labels.reminder_prefix_tts || '';
  }

  const dayOrd =
    baseLang === 'ru'
      ? getRuOrdinalNumeric(remDay)
      : baseLang === 'en'
      ? toEnglishOrdinal(remDay)
      : String(remDay);
  const dateWithWeekday = formatSpeechDateWithWeekday(targetDate, dict);
  const lunarPhrase = `${dayOrd} ${labels.lunar_day_full || 'лунные сутки'}, ${dateWithWeekday}`;
  return (labels.reminder_prefix_lunar_other_tts || 'Напоминание на {lunar}.').replace('{lunar}', lunarPhrase);
}

function getReminderSpeakArgs(rawText, remOrInfo, dict = getActiveDictionary()) {
  const prefix = getReminderSpeechPrefix(remOrInfo, dict);
  const clean = String(rawText || '').trim();
  if (!clean || clean === prefix) {
    return { text: '', prefix };
  }
  return { text: clean, prefix };
}

function getRuPluralWord(numVal, one, few, many) {
  const s = String(numVal).replace(',', '.');
  if (s.includes('.')) return few;
  const absN = Math.abs(Math.trunc(Number(s)));
  if (!Number.isFinite(absN)) return many;
  const mod100 = absN % 100;
  if (mod100 >= 11 && mod100 <= 14) return many;
  const mod10 = absN % 10;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

function sanitizeTextForSpeech(rawText, lang = 'ru-RU') {
  let out = String(rawText || '');
  if (!out.trim()) return '';

  const baseLang = String(lang || 'ru').toLowerCase().split(/[-_]/)[0];
  const langMap = {
    ru: {
      waning: 'убывающая',
      waxing: 'растущая',
      newMoon: 'новолуние',
      fullMoon: 'полнолуние',
      firstQuarter: 'первая четверть',
      lastQuarter: 'последняя четверть',
      minus: 'минус',
      day: ['день', 'дня', 'дней'],
      hour: ['час', 'часа', 'часов'],
      minute: ['минута', 'минуты', 'минут'],
      second: ['секунда', 'секунды', 'секунд'],
      degree: ['градус', 'градуса', 'градусов']
    },
    en: {
      waning: 'waning',
      waxing: 'waxing',
      newMoon: 'new moon',
      fullMoon: 'full moon',
      firstQuarter: 'first quarter',
      lastQuarter: 'last quarter',
      minus: 'minus',
      day: ['day', 'days'],
      hour: ['hour', 'hours'],
      minute: ['minute', 'minutes'],
      second: ['second', 'seconds'],
      degree: ['degree', 'degrees']
    },
    es: {
      waning: 'menguante',
      waxing: 'creciente',
      newMoon: 'luna nueva',
      fullMoon: 'luna llena',
      firstQuarter: 'cuarto creciente',
      lastQuarter: 'cuarto menguante',
      minus: 'menos',
      day: ['día', 'días'],
      hour: ['hora', 'horas'],
      minute: ['minuto', 'minutos'],
      second: ['segundo', 'segundos'],
      degree: ['grado', 'grados']
    },
    de: {
      waning: 'abnehmend',
      waxing: 'zunehmend',
      newMoon: 'Neumond',
      fullMoon: 'Vollmond',
      firstQuarter: 'erstes Viertel',
      lastQuarter: 'letztes Viertel',
      minus: 'minus',
      day: ['Tag', 'Tage'],
      hour: ['Stunde', 'Stunden'],
      minute: ['Minute', 'Minuten'],
      second: ['Sekunde', 'Sekunden'],
      degree: ['Grad', 'Grad']
    },
    fr: {
      waning: 'décroissante',
      waxing: 'croissante',
      newMoon: 'nouvelle lune',
      fullMoon: 'pleine lune',
      firstQuarter: 'premier quartier',
      lastQuarter: 'dernier quartier',
      minus: 'moins',
      day: ['jour', 'jours'],
      hour: ['heure', 'heures'],
      minute: ['minute', 'minutes'],
      second: ['seconde', 'secondes'],
      degree: ['degré', 'degrés']
    }
  };
  const t = langMap[baseLang] || langMap.en;
  const pickUnit = (numVal, forms) => {
    if (baseLang === 'ru') return getRuPluralWord(numVal, forms[0], forms[1], forms[2]);
    const n = Math.abs(Number(String(numVal).replace(',', '.')));
    return n === 1 ? forms[0] : forms[1];
  };

  out = out.replace(/[☾☀☉📅🔔✕✓◐◑◔◕⏰🔊]/g, ' ');
  out = out.replace(/[○◯]\s*(новолуние|new moon|luna nueva|neumond|nouvelle lune)(?=\s|$|[.,;:!?()])/gi, '$1');
  out = out.replace(/[●⚫]\s*(полнолуние|full moon|luna llena|vollmond|pleine lune)(?=\s|$|[.,;:!?()])/gi, '$1');
  out = out.replace(/[○◯]/g, ` ${t.newMoon} `);
  out = out.replace(/[●⚫]/g, ', ');
  out = out.replace(/▼/g, ` ${t.waning} `);
  out = out.replace(/▲/g, ` ${t.waxing} `);
  out = out.replace(/¼/g, ` ${t.firstQuarter} `);
  out = out.replace(/¾/g, ` ${t.lastQuarter} `);
  out = out.replace(/\s*[·•→↔]+\s*/g, ', ');
  out = out.replace(/\u2212\s*(?=\d)/g, `${t.minus} `);
  out = out.replace(/(^|[\s(])-\s*(?=\d+(?:[.,]\d+)?\s*°)/g, `$1${t.minus} `);
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*°/g, (_, numStr) => `${numStr} ${pickUnit(numStr, t.degree)}`);

  if (baseLang === 'ru') {
    out = out.replace(/(\d+\s*-(?:й|я|е|го|му|м))\s*дн\.?(?=\s|$|[.,;:!?()])/gi, '$1 день');
    out = out.replace(/(\d+(?:[.,]\d+)?)\s*дн\.?(?=\s|$|[.,;:!?()])/gi, (_, numStr) => `${numStr} ${pickUnit(numStr, t.day)}`);
    out = out.replace(/(^|\s)дн\.(?=\s|$|[.,;:!?()])/gi, `$1${t.day[2]}`);
    out = out.replace(/(\d+(?:[.,]\d+)?)\s*ч\.?(?=\s|$|[.,;:!?()])/gi, (_, numStr) => `${numStr} ${pickUnit(numStr, t.hour)}`);
    out = out.replace(/(\d+(?:[.,]\d+)?)\s*мин\.?(?=\s|$|[.,;:!?()])/gi, (_, numStr) => `${numStr} ${pickUnit(numStr, t.minute)}`);
    out = out.replace(/(^|\s)мин\.(?=\s|$|[.,;:!?()])/gi, `$1${t.minute[2]}`);
    out = out.replace(/(\d+(?:[.,]\d+)?)\s*сек\.?(?=\s|$|[.,;:!?()])/gi, (_, numStr) => `${numStr} ${pickUnit(numStr, t.second)}`);
  } else {
    out = out.replace(/(\d+(?:[.,]\d+)?)\s*(?:min|Min)\.(?=\s|$|[.,;:!?()])/g, (_, numStr) => `${numStr} ${pickUnit(numStr, t.minute)}`);
    out = out.replace(/(\d+(?:[.,]\d+)?)\s*(?:sec|Sek)\.(?=\s|$|[.,;:!?()])/g, (_, numStr) => `${numStr} ${pickUnit(numStr, t.second)}`);
  }

  return out
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,;:\-·•]+/, '')
    .trim();
}

async function speakText(text, customPrefix = '') {
  if (!('speechSynthesis' in window)) return;

  const dict = getActiveDictionary();
  const lang = dict.meta?.lang || 'ru-RU';
  let fullText = [customPrefix, text].filter(Boolean).join(' ').trim();
  if (!fullText) return;

  const token = ++speechPlaybackToken;
  window.speechSynthesis.cancel();
  syncSpeakButtonState(true);

  if (lang.toLowerCase().startsWith('ru')) {
    fullText = fullText.replace(/(^|[^\d])([1-9]|[12]\d|30)\s+лунные\s+сутки(?=\s|$|[.,;:!?()])/gi, (_, lead, numStr) => {
      const n = Number(numStr);
      return RU_ORDINAL_PLURAL_1_TO_30[n]
        ? `${lead}${RU_ORDINAL_PLURAL_1_TO_30[n]} лунные сутки`
        : `${lead}${numStr} лунные сутки`;
    });
  }
  fullText = sanitizeTextForSpeech(fullText, lang);
  if (!fullText) {
    syncSpeakButtonState(false);
    return;
  }

  await playNavigationChime();
  if (token !== speechPlaybackToken) return;

  const utterance = new SpeechSynthesisUtterance(fullText);
  utterance.lang = lang;
  const voice = resolveSpeechVoice(lang, appState.selectedVoiceURI);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || lang;
  }
  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  const finishSpeech = () => {
    if (token === speechPlaybackToken) syncSpeakButtonState(false);
  };
  utterance.onend = finishSpeech;
  utterance.onerror = finishSpeech;

  window.speechSynthesis.speak(utterance);
}

const RU_ORDINAL_PLURAL_1_TO_30 = {
  1: 'первые',
  2: 'вторые',
  3: 'третьи',
  4: 'четвёртые',
  5: 'пятые',
  6: 'шестые',
  7: 'седьмые',
  8: 'восьмые',
  9: 'девятые',
  10: 'десятые',
  11: 'одиннадцатые',
  12: 'двенадцатые',
  13: 'тринадцатые',
  14: 'четырнадцатые',
  15: 'пятнадцатые',
  16: 'шестнадцатые',
  17: 'семнадцатые',
  18: 'восемнадцатые',
  19: 'девятнадцатые',
  20: 'двадцатые',
  21: 'двадцать первые',
  22: 'двадцать вторые',
  23: 'двадцать третьи',
  24: 'двадцать четвёртые',
  25: 'двадцать пятые',
  26: 'двадцать шестые',
  27: 'двадцать седьмые',
  28: 'двадцать восьмые',
  29: 'двадцать девятые',
  30: 'тридцатые'
};

function formatLunarDayForSpeech(dayNumber, lang, lunarDayFullLabel) {
  const baseLang = (lang || 'en').toLowerCase().split(/[-_]/)[0];
  if (baseLang === 'ru' && RU_ORDINAL_PLURAL_1_TO_30[dayNumber]) {
    return `${RU_ORDINAL_PLURAL_1_TO_30[dayNumber]} ${lunarDayFullLabel}`;
  }
  if (baseLang === 'en') {
    return `${toEnglishOrdinal(dayNumber)} ${lunarDayFullLabel}`;
  }
  return `${dayNumber} ${lunarDayFullLabel}`;
}

function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function uncapitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function stripTrailingDot(str) {
  return String(str || '').replace(/[.!?\s]+$/g, '').trim();
}

function getFirstSentence(str) {
  const clean = String(str || '').trim();
  if (!clean) return '';
  const match = clean.match(/^[^.!?]+[.!?]?/);
  return match ? stripTrailingDot(match[0]) : stripTrailingDot(clean);
}

const PASSIVE_PHASES = new Set(['phase_minimum', 'phase_decline']);
const ACTIVE_ZODIAC_SIGNS = new Set(['Овен', 'Близнецы', 'Лев', 'Стрелец', 'Водолей']);
const ACTIVE_LUNAR_DAYS = new Set([3, 7, 8, 10, 11, 14, 17, 20, 21]);
const RESTRAINED_LUNAR_DAYS = new Set([9, 15, 19, 23, 25, 26, 29, 30]);

function getLunarDayPolarity(dayNum) {
  const n = Number(dayNum);
  if (ACTIVE_LUNAR_DAYS.has(n)) return 'active';
  if (RESTRAINED_LUNAR_DAYS.has(n)) return 'restrained';
  return 'neutral';
}

function getPersonalPacingPolarity(phaseKey) {
  return PASSIVE_PHASES.has(phaseKey) ? 'passive' : 'active';
}

function buildBackdropContrastSentence(baseLang, { isPersonal, phaseKey, activeLunarDay }) {
  if (!isPersonal) return '';
  const lunarPolarity = getLunarDayPolarity(activeLunarDay);
  if (lunarPolarity === 'neutral') return '';
  const personalPolarity = getPersonalPacingPolarity(phaseKey);

  if (personalPolarity === 'passive' && lunarPolarity === 'active') {
    const isMinimum = phaseKey === 'phase_minimum';
    switch (baseLang) {
      case 'ru': {
        const modeDesc = isMinimum ? 'отдых и восстановление сил' : 'спокойный ритм и экономия сил';
        return `Но нужно учитывать, что ваш личный режим сейчас — ${modeDesc}. Внешний импульс стоит направить на закрытие текущих дел и воздержаться от новых стартов.`;
      }
      case 'es': {
        const modeDesc = isMinimum ? 'descanso y recuperación de fuerzas' : 'ritmo tranquilo y ahorro de energía';
        return `Pero conviene tener en cuenta que tu modo personal es de ${modeDesc}. Dirige el impulso externo a cerrar tareas en curso y abstente de nuevos inicios.`;
      }
      case 'de': {
        const modeDesc = isMinimum ? 'Ruhe und Kräfteerholung' : 'ruhiges Tempo und Kräfteschonung';
        return `Berücksichtigen Sie jedoch, dass Ihr persönlicher Modus auf ${modeDesc} steht. Nutzen Sie den äußeren Impuls für den Abschluss laufender Aufgaben und verzichten Sie auf Neustarts.`;
      }
      case 'fr': {
        const modeDesc = isMinimum ? 'repos et récupération des forces' : 'rythme calme et économie d’énergie';
        return `Mais gardez à l’esprit que votre mode personnel est au ${modeDesc}. Orientez l’élan extérieur vers la clôture des dossiers en cours et abstenez-vous de nouveaux départs.`;
      }
      default: {
        const modeDesc = isMinimum ? 'rest and energy recovery' : 'steady pacing and conserving energy';
        return `Still, factor in that your personal mode is ${modeDesc}. Direct the outward momentum into finishing ongoing work and refrain from new launches.`;
      }
    }
  }

  if (personalPolarity === 'active' && lunarPolarity === 'restrained') {
    switch (baseLang) {
      case 'ru': return 'Личного ресурса достаточно, но внешний календарный фон предупреждает о лишних рисках — действуйте расчётливо, перепроверяйте условия и не форсируйте события.';
      case 'es': return 'Tu energía personal es alta, pero el contexto del calendario advierte fricción extra — actúa con cálculo, revisa las condiciones y evita forzar resultados.';
      case 'de': return 'Ihre persönliche Energie ist hoch, doch der Kalender-Hintergrund mahnt zur Vorsicht — handeln Sie überlegt, prüfen Sie Details nach und erzwingen Sie nichts.';
      case 'fr': return 'Votre énergie personnelle est élevée, mais le contexte du calendrier invite à la prudence — agissez avec méthode, vérifiez les détails et ne forcez rien.';
      default: return 'Your personal energy is high, yet the calendar backdrop signals extra friction — act deliberately, double-check terms, and avoid forcing outcomes.';
    }
  }

  if (personalPolarity === 'passive' && lunarPolarity === 'restrained') {
    switch (baseLang) {
      case 'ru': return 'И личный темп, и внешний фон единодушны: день лучше провести в спокойном темпе, без перегрузок и спорных решений.';
      case 'es': return 'Tanto tu ritmo personal como el entorno coinciden: conviene llevar el día con calma, sin sobrecargas ni decisiones arriesgadas.';
      case 'de': return 'Sowohl Ihr persönliches Tempo als auch das äußere Umfeld raten zu Zurückhaltung — ohne Überlastung und riskante Schritte.';
      case 'fr': return 'Votre rythme personnel et le contexte ambiant convergent : gardez une journée douce, sans surcharge ni décision risquée.';
      default: return 'Both your personal pacing and the external backdrop agree: keep the day gentle, without overload or risky decisions.';
    }
  }

  switch (baseLang) {
    case 'ru': return 'И ваш ресурс, и внешняя среда поддерживают движение вперёд — удобное окно для ответственных шагов.';
    case 'es': return 'Tanto tu recurso como el entorno respaldan el avance — una ventana bien alineada para pasos firmes.';
    case 'de': return 'Sowohl Ihre Ressource als auch der Kalender-Hintergrund stützen Fortschritte — ein stimmiges Zeitfenster für klare Schritte.';
    case 'fr': return 'Votre ressource et le contexte ambiant soutiennent tous deux l’élan — un créneau bien aligné pour avancer.';
    default: return 'Both your personal capacity and the external backdrop support forward motion — a well-aligned window for decisive steps.';
  }
}

function formatCalendarBackdropText(baseLang, { isPersonal, phaseKey, activeLunarDay, backdropLead, lunarNoteSentence, contrastSentence }) {
  const lunarPolarity = getLunarDayPolarity(activeLunarDay);
  const personalPolarity = isPersonal ? getPersonalPacingPolarity(phaseKey) : 'neutral';

  if (isPersonal && personalPolarity === 'passive' && lunarPolarity === 'active' && lunarNoteSentence) {
    const cleanQuote = stripTrailingDot(lunarNoteSentence);
    switch (baseLang) {
      case 'ru':
        return `${backdropLead} Для внешней деловой среды это: «${cleanQuote}». ${contrastSentence}`;
      case 'es':
        return `${backdropLead} Para el entorno laboral externo es: «${cleanQuote}». ${contrastSentence}`;
      case 'de':
        return `${backdropLead} Für das äußere Arbeitsumfeld gilt: „${cleanQuote}“. ${contrastSentence}`;
      case 'fr':
        return `${backdropLead} Pour l’environnement extérieur, c’est : « ${cleanQuote} ». ${contrastSentence}`;
      default:
        return `${backdropLead} For the external business environment, this marks: "${cleanQuote}." ${contrastSentence}`;
    }
  }

  return [backdropLead, lunarNoteSentence, contrastSentence].filter(Boolean).join(' ');
}

function resolveSunMoonAngleKey(elong) {
  const e = norm360(Number(elong) || 0);
  if (e <= 22.5 || e >= 337.5) return 'conjunction';
  if (e >= 157.5 && e <= 202.5) return 'opposition';
  if ((e >= 67.5 && e <= 112.5) || (e >= 247.5 && e <= 292.5)) return 'tension';
  return 'harmony';
}

function formatSunMoonHeaderLine(baseLang, dict, { sunCanonical, moonCanonical, angleKey }) {
  const sunName = getLocalizedZodiacSign(dict, sunCanonical);
  const moonName = getLocalizedZodiacSign(dict, moonCanonical);
  const sameSign = sunCanonical === moonCanonical;
  switch (baseLang) {
    case 'ru': {
      const sunPrep = getRuInZodiacPhrase(sunCanonical, sunName);
      const moonPrep = getRuInZodiacPhrase(moonCanonical, moonName);
      if (angleKey === 'conjunction') {
        return sameSign
          ? `Солнце и Луна сходятся ${sunPrep}, соединяя импульсы в одной точке`
          : `Солнце ${sunPrep} и Луна ${moonPrep} сходятся в одном фокусе`;
      }
      if (angleKey === 'tension') {
        return `Солнце ${sunPrep} и Луна ${moonPrep} задают рабочий контраст и требуют настройки`;
      }
      if (angleKey === 'opposition') {
        return `Солнце ${sunPrep} и Луна ${moonPrep} встают друг напротив друга, удерживая баланс`;
      }
      return `Солнце ${sunPrep} и Луна ${moonPrep} создают внутреннюю гармонию`;
    }
    case 'es': {
      if (angleKey === 'conjunction') {
        return sameSign
          ? `El Sol y la Luna coinciden en ${sunName}`
          : `El Sol en ${sunName} y la Luna en ${moonName} confluyen en un mismo foco`;
      }
      if (angleKey === 'tension') {
        return `El Sol en ${sunName} y la Luna en ${moonName} marcan una tensión activa para ajustar el paso`;
      }
      if (angleKey === 'opposition') {
        return `El Sol en ${sunName} y la Luna en ${moonName} se sitúan frente a frente y piden equilibrio`;
      }
      return `El Sol en ${sunName} y la Luna en ${moonName} crean una armonía serena`;
    }
    case 'de': {
      if (angleKey === 'conjunction') {
        return sameSign
          ? `Sonne und Mond treffen sich in ${sunName}`
          : `Sonne in ${sunName} und Mond in ${moonName} bündeln sich in einem Punkt`;
      }
      if (angleKey === 'tension') {
        return `Sonne in ${sunName} und Mond in ${moonName} erzeugen eine produktive Spannung zur Feinabstimmung`;
      }
      if (angleKey === 'opposition') {
        return `Sonne in ${sunName} und Mond in ${moonName} stehen einander gegenüber und verlangen Balance`;
      }
      return `Sonne in ${sunName} und Mond in ${moonName} schaffen eine stimmige innere Harmonie`;
    }
    case 'fr': {
      if (angleKey === 'conjunction') {
        return sameSign
          ? `Le Soleil et la Lune se rejoignent en ${sunName}`
          : `Le Soleil en ${sunName} et la Lune en ${moonName} convergent vers un même point`;
      }
      if (angleKey === 'tension') {
        return `Le Soleil en ${sunName} et la Lune en ${moonName} instaurent une tension constructive propice aux ajustements`;
      }
      if (angleKey === 'opposition') {
        return `Le Soleil en ${sunName} et la Lune en ${moonName} se font face et appellent à l’équilibre`;
      }
      return `Le Soleil en ${sunName} et la Lune en ${moonName} créent une harmonie intérieure fluide`;
    }
    default: {
      if (angleKey === 'conjunction') {
        return sameSign
          ? `Sun and Moon meet in ${sunName}, aligning energy in one focus`
          : `Sun in ${sunName} and Moon in ${moonName} converge in a shared focus`;
      }
      if (angleKey === 'tension') {
        return `Sun in ${sunName} and Moon in ${moonName} form a constructive tension that rewards calibration`;
      }
      if (angleKey === 'opposition') {
        return `Sun in ${sunName} and Moon in ${moonName} stand opposite each other, calling for balanced perspective`;
      }
      return `Sun in ${sunName} and Moon in ${moonName} create steady inner harmony`;
    }
  }
}

function buildSkyBackdropData(baseLang, ctx) {
  const {
    dict,
    labels,
    sunLon,
    moonCanonical,
    elong,
    ingressInfo,
    isPersonal,
    phaseKey,
    hasWarning
  } = ctx;

  if (!dict || dict.meta?.id === 'gardener_ru') return null;
  const fallbackDict = getBuiltinDictionary(baseLang);
  const sky = dict.sky_backdrop || fallbackDict?.sky_backdrop;
  if (!sky) return null;

  const sunCanonical = getZodiacSign(Number(sunLon) || 0);
  const sunEl = ZODIAC_META[sunCanonical]?.elementKey || 'fire';
  const moonEl = ZODIAC_META[moonCanonical]?.elementKey || 'fire';
  const pairKey = `${sunEl}_${moonEl}`;
  const angleKey = resolveSunMoonAngleKey(elong);
  const angleObj = sky.angles?.[angleKey] || {};

  const sunRole = sky.sun_roles?.[sunCanonical] || '';
  const moonRole = sky.moon_roles?.[moonCanonical] || '';
  const leadLine =
    sunRole && moonRole && sky.lead_tpl
      ? sky.lead_tpl.replace('{sunRole}', sunRole).replace('{moonRole}', moonRole)
      : '';

  const elementLine = sky.element_pairs?.[pairKey] || '';
  const angleNote = angleObj.note || '';

  let ingressShiftLine = '';
  if (ingressInfo && ingressInfo.toCanonical && ingressInfo.toCanonical !== moonCanonical && sky.ingress_shift_tpl) {
    const nextEl = ZODIAC_META[ingressInfo.toCanonical]?.elementKey || 'fire';
    const nextPair = sky.element_pairs?.[`${sunEl}_${nextEl}`] || '';
    const nextSignName = ingressInfo.toSignName || getLocalizedZodiacSign(dict, ingressInfo.toCanonical);
    const nextSignLabel =
      baseLang === 'ru' ? getRuIntoZodiacPhrase(ingressInfo.toCanonical, nextSignName) : nextSignName;
    if (nextPair) {
      ingressShiftLine = sky.ingress_shift_tpl
        .replace('{time}', ingressInfo.timeStr)
        .replace('{nextSign}', nextSignLabel)
        .replace('{nextPair}', nextPair);
    }
  }

  const isSkyActive = sunEl === 'fire' || moonEl === 'fire' || moonEl === 'air';
  const isSkyTense = angleKey === 'tension' || angleKey === 'opposition';
  let bridgeLine = '';
  if (isPersonal && phaseKey) {
    if (phaseKey === 'phase_minimum' && (isSkyActive || isSkyTense)) {
      bridgeLine = sky.personal_bridges?.minimum_active || '';
    } else if (phaseKey === 'phase_decline' && (isSkyActive || isSkyTense)) {
      bridgeLine = sky.personal_bridges?.decline_active || '';
    } else if (hasWarning && isSkyTense) {
      bridgeLine = sky.personal_bridges?.warning_tension || '';
    }
  }

  const metaLine = formatSunMoonHeaderLine(baseLang, dict, {
    sunCanonical,
    moonCanonical,
    angleKey,
    angleLabel: angleObj.label || ''
  });
  const bodyText = [leadLine, elementLine, angleNote, ingressShiftLine, bridgeLine].filter(Boolean).join(' ');
  const speechLine = [
    metaLine ? `${metaLine}.` : '',
    elementLine,
    bridgeLine
  ].filter(Boolean).join(' ');

  return {
    label: labels?.label_sky_backdrop || fallbackDict?.ui_labels?.label_sky_backdrop || '',
    metaLine,
    bodyText,
    speechLine,
    pairKey,
    angleKey,
    sunCanonical,
    moonCanonical
  };
}

function buildLunarBackdropSpeechLine(baseLang, { lunarDaySpeech, lunarDayNote, phaseKey, activeLunarDay, bgAdvice, contrastSentence }) {
  const lunarPolarity = getLunarDayPolarity(activeLunarDay);
  const personalPolarity = getPersonalPacingPolarity(phaseKey);
  const isConflict = personalPolarity === 'passive' && lunarPolarity === 'active';

  if (isConflict) {
    const firstDesc = uncapitalizeFirst(getFirstSentence(lunarDayNote));
    const isMinimum = phaseKey === 'phase_minimum';
    let mainLine = '';
    switch (baseLang) {
      case 'ru': {
        const modeDesc = isMinimum ? 'отдых и восстановление сил' : 'спокойный ритм и экономия сил';
        mainLine = `На внешнем календарном фоне сейчас ${lunarDaySpeech}${firstDesc ? ` — для общей среды это ${firstDesc}` : ''}, но нужно учитывать, что ваш личный режим сейчас — ${modeDesc}. Внешний импульс стоит направить на закрытие текущих дел и воздержаться от новых стартов.`;
        if (bgAdvice) mainLine += ` На длинной дистанции сегодня ощущается точный пик: ${uncapitalizeFirst(bgAdvice)}.`;
        return { isConflict: true, line: mainLine };
      }
      case 'es': {
        const modeDesc = isMinimum ? 'descanso y recuperación de fuerzas' : 'ritmo tranquilo y ahorro de energía';
        mainLine = `En el contexto externo del calendario transcurre el ${lunarDaySpeech}${firstDesc ? ` — para el entorno general es ${firstDesc}` : ''}, pero conviene tener en cuenta que tu modo personal es de ${modeDesc}. Dirige el impulso externo a cerrar tareas en curso y abstente de nuevos inicios.`;
        if (bgAdvice) mainLine += ` Además hay un pico exacto de fondo: ${uncapitalizeFirst(bgAdvice)}.`;
        return { isConflict: true, line: mainLine };
      }
      case 'de': {
        const modeDesc = isMinimum ? 'Ruhe und Kräfteerholung' : 'ruhiges Tempo und Kräfteschonung';
        mainLine = `Im äußeren Kalender-Hintergrund läuft der ${lunarDaySpeech}${firstDesc ? ` — für das allgemeine Umfeld gilt: ${firstDesc}` : ''}, doch berücksichtigen Sie, dass Ihr persönlicher Modus auf ${modeDesc} steht. Nutzen Sie den äußeren Impuls für laufende Abschlüsse und verzichten Sie auf Neustarts.`;
        if (bgAdvice) mainLine += ` Zugleich gibt es einen exakten Hintergrund-Höhepunkt: ${bgAdvice}.`;
        return { isConflict: true, line: mainLine };
      }
      case 'fr': {
        const modeDesc = isMinimum ? 'repos et récupération des forces' : 'rythme calme et économie d’énergie';
        mainLine = `Dans le contexte extérieur du calendrier, c’est le ${lunarDaySpeech}${firstDesc ? ` — pour l’ambiance générale, c’est ${firstDesc}` : ''}, mais gardez à l’esprit que votre mode personnel est au ${modeDesc}. Orientez l’élan extérieur vers la clôture des dossiers en cours et abstenez-vous de nouveaux départs.`;
        if (bgAdvice) mainLine += ` Un pic exact de fond s’y ajoute : ${uncapitalizeFirst(bgAdvice)}.`;
        return { isConflict: true, line: mainLine };
      }
      default: {
        const modeDesc = isMinimum ? 'rest and energy recovery' : 'steady pacing and conserving energy';
        mainLine = `In the external calendar backdrop, today is the ${lunarDaySpeech}${firstDesc ? ` — for the general environment that means ${firstDesc}` : ''}, yet factor in that your personal mode is ${modeDesc}. Channel outward momentum into closing ongoing items and refrain from new launches.`;
        if (bgAdvice) mainLine += ` Alongside an exact background peak: ${uncapitalizeFirst(bgAdvice)}.`;
        return { isConflict: true, line: mainLine };
      }
    }
  }

  let line = '';
  if (bgAdvice) {
    switch (baseLang) {
      case 'ru': line = `${stripTrailingDot(lunarDayNote)}, а на длинной дистанции сегодня ощущается точный пик: ${uncapitalizeFirst(bgAdvice)}.`; break;
      case 'es': line = `${stripTrailingDot(lunarDayNote)}, con un pico exacto de fondo: ${uncapitalizeFirst(bgAdvice)}.`; break;
      case 'de': line = `${stripTrailingDot(lunarDayNote)}, begleitet von einem exakten Hintergrund-Höhepunkt: ${bgAdvice}.`; break;
      case 'fr': line = `${stripTrailingDot(lunarDayNote)}, avec un pic exact de fond : ${uncapitalizeFirst(bgAdvice)}.`; break;
      default: line = `${stripTrailingDot(lunarDayNote)}, alongside an exact background peak: ${uncapitalizeFirst(bgAdvice)}.`; break;
    }
  } else if (lunarDayNote) {
    line = lunarDayNote;
  }

  return {
    isConflict: false,
    line: [line, contrastSentence].filter(Boolean).join(' ')
  };
}

function formatLunarDayBackdropLead(baseLang, ctx) {
  const {
    activeLunarDay,
    lunarDayFullLabel,
    firstDay,
    secondDay,
    activeIndex,
    transitionTimeStr,
    moonLoc
  } = ctx;

  const hasTransition = firstDay !== secondDay && transitionTimeStr;
  const isAlreadySwitched = hasTransition && activeIndex === 1;
  const isBeforeSwitch = hasTransition && activeIndex === 0;

  switch (baseLang) {
    case 'ru': {
      const dayStr = `${getRuOrdinalNumeric(activeLunarDay)} ${lunarDayFullLabel}`;
      if (isAlreadySwitched) {
        return `С ${transitionTimeStr} идут ${dayStr}, ${moonLoc}.`;
      }
      if (isBeforeSwitch) {
        return `До ${transitionTimeStr} идут ${dayStr} (далее ${getRuOrdinalNumeric(secondDay)}), ${moonLoc}.`;
      }
      return `Идут ${dayStr}, ${moonLoc}.`;
    }
    case 'es': {
      const dayStr = `${activeLunarDay}.º ${lunarDayFullLabel}`;
      if (isAlreadySwitched) {
        return `Desde las ${transitionTimeStr} transcurre el ${dayStr}, ${moonLoc}.`;
      }
      if (isBeforeSwitch) {
        return `Hasta las ${transitionTimeStr} transcurre el ${dayStr} (después el ${secondDay}.º), ${moonLoc}.`;
      }
      return `Transcurre el ${dayStr}, ${moonLoc}.`;
    }
    case 'de': {
      const dayStr = `${activeLunarDay}. ${lunarDayFullLabel}`;
      if (isAlreadySwitched) {
        return `Seit ${transitionTimeStr} läuft der ${dayStr}, ${moonLoc}.`;
      }
      if (isBeforeSwitch) {
        return `Bis ${transitionTimeStr} läuft der ${dayStr} (danach der ${secondDay}.), ${moonLoc}.`;
      }
      return `Es läuft der ${dayStr}, ${moonLoc}.`;
    }
    case 'fr': {
      const dayStr = `${activeLunarDay}e ${lunarDayFullLabel}`;
      if (isAlreadySwitched) {
        return `Depuis ${transitionTimeStr}, nous sommes au ${dayStr}, ${moonLoc}.`;
      }
      if (isBeforeSwitch) {
        return `Jusqu'à ${transitionTimeStr}, nous sommes au ${dayStr} (puis le ${secondDay}e), ${moonLoc}.`;
      }
      return `Nous sommes au ${dayStr}, ${moonLoc}.`;
    }
    default: {
      const dayStr = `${toEnglishOrdinal(activeLunarDay)} ${lunarDayFullLabel}`;
      if (isAlreadySwitched) {
        return `Since ${transitionTimeStr}, it is the ${dayStr}, ${moonLoc}.`;
      }
      if (isBeforeSwitch) {
        return `Until ${transitionTimeStr}, it is the ${dayStr} (then the ${toEnglishOrdinal(secondDay)}), ${moonLoc}.`;
      }
      return `It is the ${dayStr}, ${moonLoc}.`;
    }
  }
}

function formatWeeklyBackgroundLead(baseLang, labels, bgDetail, edgeDetail) {
  const needsCautionBridge =
    bgDetail?.valence === 'warning' &&
    edgeDetail?.valence &&
    edgeDetail.valence !== 'warning';

  if (needsCautionBridge) {
    switch (baseLang) {
      case 'ru':
        return bgDetail.isExact
          ? `При этом учитывайте фон недели (${labels.card_exact_peak_badge})`
          : 'При этом учитывайте фон недели';
      case 'es':
        return bgDetail.isExact
          ? `Ten en cuenta también el contexto semanal (${labels.card_exact_peak_badge})`
          : 'Ten en cuenta también el contexto semanal';
      case 'de':
        return bgDetail.isExact
          ? `Beachten Sie dabei den Wochenhintergrund (${labels.card_exact_peak_badge})`
          : 'Beachten Sie dabei den Wochenhintergrund';
      case 'fr':
        return bgDetail.isExact
          ? `Tenez toutefois compte du fond de semaine (${labels.card_exact_peak_badge})`
          : 'Tenez toutefois compte du fond de semaine';
      default:
        return bgDetail.isExact
          ? `Meanwhile, factor in the weekly backdrop (${labels.card_exact_peak_badge})`
          : 'Meanwhile, factor in the weekly backdrop';
    }
  }

  return bgDetail.isExact
    ? `${labels.card_weekly_bg} (${labels.card_exact_peak_badge})`
    : labels.card_weekly_bg;
}

function buildEveningWrapLine(baseLang, { isPersonal, phaseKey, activeLunarDay, lunarDayFullLabel }) {
  const isCalmClosing = !isPersonal || PASSIVE_PHASES.has(phaseKey) || getLunarDayPolarity(activeLunarDay) === 'restrained';
  switch (baseLang) {
    case 'ru': {
      const dayLabel = `${getRuOrdinalNumeric(activeLunarDay)} ${lunarDayFullLabel}`;
      return isCalmClosing
        ? `Спокойно завершите ${dayLabel}: закройте открытые бытовые или рабочие мелочи и перейдите к восстановлению без вечерних переговоров и новых стартов.`
        : `Подведите спокойный итог (${dayLabel}): зафиксируйте сделанное за день и плавно закройте рабочий контур перед сном.`;
    }
    case 'es': {
      const dayLabel = `${activeLunarDay}.º ${lunarDayFullLabel}`;
      return isCalmClosing
        ? `Cierra con calma el ${dayLabel}: concluye pequeños pendientes y pasa al descanso sin negociaciones tardías ni nuevos inicios.`
        : `Haz un cierre tranquilo (${dayLabel}): registra lo avanzado hoy y desconecta gradualmente del ritmo laboral antes de dormir.`;
    }
    case 'de': {
      const dayLabel = `${activeLunarDay}. ${lunarDayFullLabel}`;
      return isCalmClosing
        ? `Schließen Sie den ${dayLabel} ruhig ab: erledigen Sie kleine offene Punkte und wechseln Sie ohne späte Verhandlungen oder Neustarts in die Erholung.`
        : `Ziehen Sie ein ruhiges Tagesfazit (${dayLabel}): halten Sie Ergebnisse fest und beenden Sie den Arbeitsmodus rechtzeitig vor dem Schlaf.`;
    }
    case 'fr': {
      const dayLabel = `${activeLunarDay}e ${lunarDayFullLabel}`;
      return isCalmClosing
        ? `Terminez calmement le ${dayLabel} : bouclez les derniers détails et passez au repos sans négociations tardives ni nouveaux lancements.`
        : `Faites un bilan apaisé (${dayLabel}) : notez l'essentiel accompli aujourd'hui et quittez le mode actif avant le sommeil.`;
    }
    default: {
      const dayLabel = `${toEnglishOrdinal(activeLunarDay)} ${lunarDayFullLabel}`;
      return isCalmClosing
        ? `Wind down the ${dayLabel} gently: close small open items and shift into recovery without late negotiations or new launches.`
        : `Wrap up the ${dayLabel} calmly: capture today's progress and step cleanly out of work mode before sleep.`;
    }
  }
}

function isActiveSignalEdge(edge) {
  if (!edge) return false;
  return (
    edge.transit === 'Mars' ||
    edge.natal === 'Mars' ||
    edge.actorKey === 'actor_mars' ||
    edge.aspectKey === 'edge_conjunction' ||
    edge.aspectKey === 'edge_sextile'
  );
}

function buildHarmonyBridge(personal, sign, dailyFocusEdge, dict = getActiveDictionary()) {
  if (!personal || !PASSIVE_PHASES.has(personal.phaseKey)) return '';
  const hasActiveSign = ACTIVE_ZODIAC_SIGNS.has(sign);
  const hasActiveAspect = isActiveSignalEdge(dailyFocusEdge);
  if (!hasActiveSign && !hasActiveAspect) return '';

  const labels = getUILabels(dict);
  if (personal.phaseKey === 'phase_minimum') {
    return labels.harmony_bridge_minimum;
  }
  return labels.harmony_bridge_decline;
}

function pickDeterministicVariant(pool, seedStr) {
  if (typeof pool === 'string') return pool;
  if (!Array.isArray(pool) || pool.length === 0) return '';
  let hash = 2166136261;
  const s = String(seedStr || '');
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return pool[(hash >>> 0) % pool.length];
}

function getRotatedLifestyleTip(dict, phaseKey, timeSlot, activeLunarDay, dayInPhase = 1, dateSeed = '') {
  const raw = dict.lifestyle_tips?.[phaseKey]?.[timeSlot];
  if (Array.isArray(raw) && raw.length > 0) {
    if (dateSeed) {
      return pickDeterministicVariant(raw, `${dateSeed}|${phaseKey}|${timeSlot}|tip`);
    }
    return raw[(Number(activeLunarDay) + Number(dayInPhase)) % raw.length];
  }
  return typeof raw === 'string' ? raw : '';
}

function getPhaseVariantLine(dict, phaseKey, dateSeed) {
  const pool = dict.phase_variants?.[phaseKey];
  if (Array.isArray(pool) && pool.length > 0) {
    return pickDeterministicVariant(pool, `${dateSeed}|${phaseKey}|pv`);
  }
  return dict.phases?.[phaseKey]?.tts_summary || '';
}

function getRoleToneOrHint(dict, roleKey, phaseKey) {
  const tone = dict.role_tone?.[roleKey]?.[phaseKey];
  if (tone) return tone;
  return dict.roles?.[roleKey]?.hint || '';
}

function getWindowFocusCue(dict, slot, dateSeed) {
  const pool = dict.window_focus?.[slot];
  if (Array.isArray(pool) && pool.length > 0) {
    return pickDeterministicVariant(pool, `${dateSeed}|${slot}|wf`);
  }
  return '';
}

function getDayTheme(dict, canonicalSign) {
  return dict.day_themes?.[canonicalSign] || null;
}

function getEdgeScenarioAdvice(dict, edge) {
  if (!edge) return '';
  const matrixText = dict.actor_maneuver_matrix?.[edge.actorKey]?.[edge.aspectKey];
  if (matrixText) return matrixText;
  return dict.maneuvers?.[edge.aspectKey]?.advice || '';
}

function resolveLanguageNameEn(bcp47Lang) {
  const raw = (bcp47Lang || 'ru-RU').trim();
  const baseCode = raw.split('-')[0] || 'ru';
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      const display = new Intl.DisplayNames(['en'], { type: 'language' });
      return display.of(baseCode) || display.of(raw) || 'Russian';
    }
  } catch {
    // Fallback below if DisplayNames cannot resolve custom code
  }
  return baseCode === 'ru' ? 'Russian' : raw;
}

function formatMoonLocPhrase(baseLang, canonicalSign, signName, ingressInfo, withTimeAdverb = false, includeToday = true) {
  const ruInPhrase = getRuInZodiacPhrase(canonicalSign, signName);
  if (ingressInfo) {
    const t = ingressInfo.timeStr;
    const fromRu = getRuInZodiacPhrase(ingressInfo.fromCanonical, ingressInfo.fromSignName);
    const toRu = getRuInZodiacPhrase(ingressInfo.toCanonical, ingressInfo.toSignName);
    switch (baseLang) {
      case 'ru': {
        const prefix = withTimeAdverb ? (includeToday ? 'сегодня ' : 'в этот день ') : '';
        return `${prefix}Луна до ${t} ${fromRu}, далее ${toRu}`;
      }
      case 'es': {
        const prefix = withTimeAdverb && includeToday ? 'hoy ' : '';
        return `${prefix}la Luna está en ${ingressInfo.fromSignName} hasta las ${t} y después en ${ingressInfo.toSignName}`;
      }
      case 'de': {
        const prefix = withTimeAdverb && includeToday ? 'heute steht ' : '';
        const verb = withTimeAdverb && includeToday ? '' : ' steht';
        return `${prefix}der Mond${verb} bis ${t} in ${ingressInfo.fromSignName}, danach in ${ingressInfo.toSignName}`;
      }
      case 'fr': {
        const prefix = withTimeAdverb && includeToday ? "aujourd'hui " : '';
        return `${prefix}la Lune est en ${ingressInfo.fromSignName} jusqu'à ${t}, puis en ${ingressInfo.toSignName}`;
      }
      default: {
        const prefix = withTimeAdverb && includeToday ? 'today ' : '';
        return `${prefix}the Moon is in ${ingressInfo.fromSignName} until ${t}, then in ${ingressInfo.toSignName}`;
      }
    }
  }

  switch (baseLang) {
    case 'ru': {
      const prefix = withTimeAdverb ? (includeToday ? 'сегодня ' : 'в этот день ') : '';
      return `${prefix}Луна ${ruInPhrase}`;
    }
    case 'es': {
      const prefix = withTimeAdverb && includeToday ? 'hoy ' : '';
      return `${prefix}la Luna está en ${signName}`;
    }
    case 'de': {
      const prefix = withTimeAdverb && includeToday ? 'heute steht ' : '';
      const verb = withTimeAdverb && includeToday ? '' : ' steht';
      return `${prefix}der Mond${verb} im Zeichen ${signName}`;
    }
    case 'fr': {
      const prefix = withTimeAdverb && includeToday ? "aujourd'hui " : '';
      return `${prefix}la Lune est en ${signName}`;
    }
    default: {
      const prefix = withTimeAdverb && includeToday ? 'today ' : '';
      return `${prefix}the Moon is in ${signName}`;
    }
  }
}

function formatSpeechByLang(baseLang, parts) {
  const {
    lunarDaySpeech,
    trendLabel,
    canonicalSign,
    signName,
    ingressInfo,
    lunarDayNote,
    contrastSentence,
    phaseKey,
    activeLunarDay,
    zodiacHint,
    illuminationPct,
    firstDay,
    secondDay,
    activeIndex,
    transitionTimeStr,
    phaseTitle,
    dayInPhase,
    phaseVariantLine,
    dayThemeFocus,
    roleTone,
    bridgeText,
    edgeInfo,
    bgAdvice,
    tip,
    skySpeechLine
  } = parts;

  const speechSignLead = (langCode) => {
    if (!ingressInfo) {
      switch (langCode) {
        case 'ru': return getRuInZodiacPhrase(canonicalSign, signName);
        case 'es': return `en ${signName}`;
        case 'de': return `in ${signName}`;
        case 'fr': return `en ${signName}`;
        default: return `in ${signName}`;
      }
    }
    const t = ingressInfo.timeStr;
    const fromRu = getRuInZodiacPhrase(ingressInfo.fromCanonical, ingressInfo.fromSignName);
    const toRu = getRuInZodiacPhrase(ingressInfo.toCanonical, ingressInfo.toSignName);
    switch (langCode) {
      case 'ru': return `Луна до ${t} ${fromRu}, далее ${toRu}`;
      case 'es': return `con la Luna en ${ingressInfo.fromSignName} hasta las ${t} y luego en ${ingressInfo.toSignName}`;
      case 'de': return `der Mond steht bis ${t} in ${ingressInfo.fromSignName}, danach in ${ingressInfo.toSignName}`;
      case 'fr': return `la Lune est en ${ingressInfo.fromSignName} jusqu'à ${t}, puis en ${ingressInfo.toSignName}`;
      default: return `the Moon is in ${ingressInfo.fromSignName} until ${t}, then in ${ingressInfo.toSignName}`;
    }
  };

  const formatTransitionSpeech = (langCode) => {
    if (!transitionTimeStr) return '';
    const alreadySwitched = firstDay !== secondDay && activeIndex === 1;
    switch (langCode) {
      case 'ru':
        return alreadySwitched
          ? `Текущие ${lunarDaySpeech} начались в ${transitionTimeStr}.`
          : `Смена лунных суток наступит в ${transitionTimeStr}.`;
      case 'es':
        return alreadySwitched
          ? `El ${lunarDaySpeech} actual comenzó a las ${transitionTimeStr}.`
          : `El cambio de día lunar será a las ${transitionTimeStr}.`;
      case 'de':
        return alreadySwitched
          ? `Der aktuelle ${lunarDaySpeech} begann um ${transitionTimeStr}.`
          : `Der nächste Mondtag beginnt um ${transitionTimeStr}.`;
      case 'fr':
        return alreadySwitched
          ? `Le ${lunarDaySpeech} actuel a commencé à ${transitionTimeStr}.`
          : `Le prochain jour lunaire commence à ${transitionTimeStr}.`;
      default:
        return alreadySwitched
          ? `The current ${lunarDaySpeech} began at ${transitionTimeStr}.`
          : `The next lunar day begins at ${transitionTimeStr}.`;
    }
  };

  if (!phaseTitle) {
    const signPhrase = speechSignLead(baseLang);
    const sep = ingressInfo ? ': ' : ' ';
    const transSentence = formatTransitionSpeech(baseLang);
    switch (baseLang) {
      case 'ru':
        return [
          `На календаре ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${sep}${signPhrase}.`,
          dayThemeFocus,
          lunarDayNote,
          `Обстановка дня располагает к тому, что ${zodiacHint}, а освещённость Луны составляет ${illuminationPct} процентов.`,
          skySpeechLine,
          transSentence
        ];
      case 'es':
        return [
          `Hoy es ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${ingressInfo ? ', ' : ' '}${signPhrase}.`,
          dayThemeFocus,
          lunarDayNote,
          `La jornada favorece ${zodiacHint}, con una iluminación lunar del ${illuminationPct} por ciento.`,
          skySpeechLine,
          transSentence
        ];
      case 'de':
        return [
          `Heute ist der ${lunarDaySpeech}, ${trendLabel}${ingressInfo ? '; ' : ' '}${signPhrase}.`,
          dayThemeFocus,
          lunarDayNote,
          `Die Tagesstimmung unterstützt ${zodiacHint}, bei ${illuminationPct} Prozent Mondbeleuchtung.`,
          skySpeechLine,
          transSentence
        ];
      case 'fr':
        return [
          `Aujourd'hui, c'est le ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${ingressInfo ? ' ; ' : ' '}${signPhrase}.`,
          dayThemeFocus,
          lunarDayNote,
          `L'ambiance du jour favorise ${zodiacHint}, avec une illumination lunaire de ${illuminationPct} pour cent.`,
          skySpeechLine,
          transSentence
        ];
      default:
        return [
          `Today is the ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${ingressInfo ? '; ' : ' '}${signPhrase}.`,
          dayThemeFocus,
          lunarDayNote,
          `The day favors ${zodiacHint}, with lunar illumination at ${illuminationPct} percent.`,
          skySpeechLine,
          transSentence
        ];
    }
  }

  const sentences = [];
  const signPhrase = speechSignLead(baseLang);
  const sep = ingressInfo ? (baseLang === 'ru' ? ': ' : baseLang === 'es' ? ', ' : '; ') : ' ';
  const lunarSpeechBlock = buildLunarBackdropSpeechLine(baseLang, {
    lunarDaySpeech,
    lunarDayNote,
    phaseKey,
    activeLunarDay,
    bgAdvice,
    contrastSentence
  });
  const includeBridge = Boolean(bridgeText && !lunarSpeechBlock.isConflict);

  switch (baseLang) {
    case 'ru':
      sentences.push(`На календаре ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${sep}${signPhrase}.`);
      sentences.push(phaseVariantLine || `Идёт ${dayInPhase}-й день этапа «${phaseTitle}».`);
      if (roleTone) sentences.push(roleTone);
      if (dayThemeFocus) sentences.push(dayThemeFocus);
      if (includeBridge) sentences.push(bridgeText);
      if (edgeInfo) {
        const dynMap = {
          exact: 'Пик этой тенденции приходится на сегодня.',
          applying: 'Эта тенденция постепенно усиливается.',
          separating: 'Пик уже пройден, ситуация стабилизируется.'
        };
        sentences.push(`На первый план выходят ${uncapitalizeFirst(edgeInfo.actorTitle)}. ${ensureSentence(edgeInfo.advice)} ${dynMap[edgeInfo.dynamicKey]}`);
      } else if (!includeBridge) {
        sentences.push(`Влияние знака ${getRuZodiacGenitive(canonicalSign, signName)} делает этот день удобным там, где важно ${zodiacHint}.`);
      }
      if (lunarSpeechBlock.line) sentences.push(lunarSpeechBlock.line);
      if (skySpeechLine) sentences.push(skySpeechLine);
      if (tip) sentences.push(tip);
      return sentences;

    case 'es':
      sentences.push(`Hoy es ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${sep}${signPhrase}.`);
      sentences.push(phaseVariantLine || `Es el día ${dayInPhase} de la fase «${phaseTitle}».`);
      if (roleTone) sentences.push(roleTone);
      if (dayThemeFocus) sentences.push(dayThemeFocus);
      if (includeBridge) sentences.push(bridgeText);
      if (edgeInfo) {
        const dynMap = {
          exact: 'El punto máximo cae hoy mismo.',
          applying: 'Esta tendencia va tomando fuerza.',
          separating: 'El pico ya pasó y la tensión disminuye.'
        };
        sentences.push(`En primer plano destacan ${edgeInfo.actorTitle.toLowerCase()}. ${ensureSentence(edgeInfo.advice)} ${dynMap[edgeInfo.dynamicKey]}`);
      } else if (!includeBridge) {
        sentences.push(`La Luna en ${signName} favorece especialmente ${zodiacHint}.`);
      }
      if (lunarSpeechBlock.line) sentences.push(lunarSpeechBlock.line);
      if (skySpeechLine) sentences.push(skySpeechLine);
      if (tip) sentences.push(tip);
      return sentences;

    case 'de':
      sentences.push(`Heute ist der ${lunarDaySpeech}, ${trendLabel}${sep}${signPhrase}.`);
      sentences.push(phaseVariantLine || `Es ist Tag ${dayInPhase} der Phase «${phaseTitle}».`);
      if (roleTone) sentences.push(roleTone);
      if (dayThemeFocus) sentences.push(dayThemeFocus);
      if (includeBridge) sentences.push(bridgeText);
      if (edgeInfo) {
        const dynMap = {
          exact: 'Der Höhepunkt liegt genau heute.',
          applying: 'Dieser Einfluss nimmt allmählich zu.',
          separating: 'Der Höhepunkt ist überschritten und die Lage beruhigt sich.'
        };
        sentences.push(`Im Vordergrund stehen ${edgeInfo.actorTitle}. ${ensureSentence(edgeInfo.advice)} ${dynMap[edgeInfo.dynamicKey]}`);
      } else if (!includeBridge) {
        sentences.push(`Der Mond im Zeichen ${signName} unterstützt besonders ${zodiacHint}.`);
      }
      if (lunarSpeechBlock.line) sentences.push(lunarSpeechBlock.line);
      if (skySpeechLine) sentences.push(skySpeechLine);
      if (tip) sentences.push(tip);
      return sentences;

    case 'fr':
      sentences.push(`Aujourd'hui, c'est le ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${sep}${signPhrase}.`);
      sentences.push(phaseVariantLine || `Nous sommes au jour ${dayInPhase} de la phase « ${phaseTitle} ».`);
      if (roleTone) sentences.push(roleTone);
      if (dayThemeFocus) sentences.push(dayThemeFocus);
      if (includeBridge) sentences.push(bridgeText);
      if (edgeInfo) {
        const dynMap = {
          exact: 'Le pic tombe aujourd\'hui même.',
          applying: 'Cette tendance monte progressivement.',
          separating: 'Le pic est passé et la tension retombe.'
        };
        sentences.push(`Au premier plan figurent ${edgeInfo.actorTitle.toLowerCase()}. ${ensureSentence(edgeInfo.advice)} ${dynMap[edgeInfo.dynamicKey]}`);
      } else if (!includeBridge) {
        sentences.push(`La Lune en ${signName} favorise particulièrement ${zodiacHint}.`);
      }
      if (lunarSpeechBlock.line) sentences.push(lunarSpeechBlock.line);
      if (skySpeechLine) sentences.push(skySpeechLine);
      if (tip) sentences.push(tip);
      return sentences;

    default:
      sentences.push(`Today is the ${lunarDaySpeech}, ${uncapitalizeFirst(trendLabel)}${sep}${signPhrase}.`);
      sentences.push(phaseVariantLine || `You are on day ${dayInPhase} of the "${phaseTitle}" phase.`);
      if (roleTone) sentences.push(roleTone);
      if (dayThemeFocus) sentences.push(dayThemeFocus);
      if (includeBridge) sentences.push(bridgeText);
      if (edgeInfo) {
        const dynMap = {
          exact: 'Peak intensity lands today.',
          applying: 'This trend is steadily building.',
          separating: 'The peak has passed and tension is easing.'
        };
        sentences.push(`At the forefront are ${edgeInfo.actorTitle.toLowerCase()}. ${ensureSentence(edgeInfo.advice)} ${dynMap[edgeInfo.dynamicKey]}`);
      } else if (!includeBridge) {
        sentences.push(`Moon in ${signName} especially supports ${zodiacHint}.`);
      }
      if (lunarSpeechBlock.line) sentences.push(lunarSpeechBlock.line);
      if (skySpeechLine) sentences.push(skySpeechLine);
      if (tip) sentences.push(tip);
      return sentences;
  }
}

function buildBriefingSpeechText() {
  const todayCtx = getTodayContextDictionary();
  const dict = todayCtx.dict;
  const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
  const labels = getUILabels(dict);
  const lang = dict.meta?.lang || 'ru-RU';
  const baseLang = lang.toLowerCase().split(/[-_]/)[0];
  const now = new Date();
  const isToday = isSameCalendarDay(selectedDate, now);
  const refMoment = isToday
    ? now
    : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 21, 0, 0, 0);

  const summary = getCalendarDayLunarSummary(selectedDate, refMoment);
  const lunarDaySpeech = formatLunarDayForSpeech(
    summary.activeLunarDay,
    lang,
    labels.lunar_day_full
  );
  const lunarDayNote = dict.lunar_days?.[String(summary.activeLunarDay)] || '';
  const trendLabel = dict.moon_trends?.[summary.phaseInfo.trend] || '';
  const sign = summary.phaseInfo.zodiacSign;
  const signName = getLocalizedZodiacSign(dict, sign);
  const zodiacHint = dict.zodiac_hints?.[sign] || '';
  const dateSeed = toISODate(selectedDate);
  const dayTheme = getDayTheme(dict, sign);
  const dayThemeFocus = dayTheme?.focus || '';
  const ingressInfo = summary.signIngress
    ? {
        fromCanonical: summary.signIngress.fromSign,
        toCanonical: summary.signIngress.toSign,
        fromSignName: getLocalizedZodiacSign(dict, summary.signIngress.fromSign),
        toSignName: getLocalizedZodiacSign(dict, summary.signIngress.toSign),
        timeStr: summary.signIngress.timeStr
      }
    : null;

  if (!effBirthDate) {
    const skyGuest = buildSkyBackdropData(baseLang, {
      dict,
      labels,
      sunLon: summary.phaseInfo.sunLon,
      moonCanonical: sign,
      elong: summary.phaseInfo.elong,
      ingressInfo,
      isPersonal: false,
      phaseKey: null,
      hasWarning: false
    });
    const sentences = formatSpeechByLang(baseLang, {
      lunarDaySpeech,
      trendLabel,
      canonicalSign: sign,
      signName,
      ingressInfo,
      lunarDayNote,
      contrastSentence: '',
      zodiacHint,
      dayThemeFocus,
      illuminationPct: summary.phaseInfo.illuminationPct,
      firstDay: summary.firstDay,
      secondDay: summary.secondDay,
      activeIndex: summary.activeIndex,
      transitionTimeStr: summary.transitionTimeStr,
      skySpeechLine: skyGuest?.speechLine || ''
    });
    return sentences.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  }

  const personal = computePersonalState(effBirthDate, selectedDate, refMoment, appState.birthTime);
  if (!personal) return '';

  const phase = dict.phases[personal.phaseKey];
  const tip = getRotatedLifestyleTip(
    dict,
    personal.phaseKey,
    personal.timeSlot,
    summary.activeLunarDay,
    personal.phaseStage.dayInPhase,
    dateSeed
  );
  const phaseVariantLine = getPhaseVariantLine(dict, personal.phaseKey, dateSeed);
  const roleTone = getRoleToneOrHint(dict, personal.roleKey, personal.phaseKey);
  const bridgeText = buildHarmonyBridge(personal, sign, personal.dailyFocusEdge, dict);
  const contrastSentence = buildBackdropContrastSentence(baseLang, {
    isPersonal: true,
    phaseKey: personal.phaseKey,
    activeLunarDay: summary.activeLunarDay
  });

  let edgeInfo = null;
  if (personal.dailyFocusEdge) {
    const edge = personal.dailyFocusEdge;
    const actor = dict.actors[edge.actorKey] || dict.actors.actor_moon;
    edgeInfo = {
      actorTitle: actor.title,
      advice: stripTrailingDot(getEdgeScenarioAdvice(dict, edge)),
      dynamicKey: edge.dynamicKey
    };
  }

  const bgAdvice =
    personal.isBackgroundExactPeak && personal.backgroundEdge
      ? stripTrailingDot(getEdgeScenarioAdvice(dict, personal.backgroundEdge))
      : '';

  const hasSpeechWarning = Boolean(
    personal.dailyFocusEdge &&
    dict.maneuvers?.[personal.dailyFocusEdge.aspectKey]?.valence === 'warning'
  );
  const skyPersonal = buildSkyBackdropData(baseLang, {
    dict,
    labels,
    sunLon: summary.phaseInfo.sunLon,
    moonCanonical: sign,
    elong: summary.phaseInfo.elong,
    ingressInfo,
    isPersonal: true,
    phaseKey: personal.phaseKey,
    hasWarning: hasSpeechWarning
  });

  const sentences = formatSpeechByLang(baseLang, {
    lunarDaySpeech,
    trendLabel,
    canonicalSign: sign,
    signName,
    ingressInfo,
    lunarDayNote,
    contrastSentence,
    phaseKey: personal.phaseKey,
    activeLunarDay: summary.activeLunarDay,
    zodiacHint,
    phaseTitle: phase.title,
    dayInPhase: personal.phaseStage.dayInPhase,
    phaseVariantLine,
    dayThemeFocus,
    roleTone,
    bridgeText,
    edgeInfo,
    bgAdvice,
    tip,
    skySpeechLine: skyPersonal?.speechLine || ''
  });

  return sentences.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

/* =========================================================================
   Промпт для внешней ИИ-модели — «максимум математики, минимум рамок».

   Принципы:
   * Максимум фактов, минимум решений. Всё, что движок умеет считать, передаётся
     целиком; всё, что движок уже решил (фаза, роль, главный аспект), остаётся
     его решением — модель получает его как рамку и не оспаривает.
   * Рамка ≠ лексикон. Рамка (указание «что делать») в промпт не попадает;
     лексикон (подпись «что это») попадает обязательно — иначе модель выдумывает
     смысл незнакомых категорий.
   * Предмет прогноза — лунные сутки, а не календарный день. Календарный день —
     маска, через которую пользователь видит часть лунных суток: хвост активных
     суток плюс начало следующих, которые переходят на следующий календарный день.
   ========================================================================= */

// Окна календарного дня, по которым раскладывается оставшаяся часть суток.
const PROMPT_DAY_WINDOWS = [
  { key: 'morning', hour: 9 },
  { key: 'day', hour: 14 },
  { key: 'evening', hour: 20 },
  { key: 'night', hour: 23 }
];

// Планеты для суточной скорости (транзит → транзит включает и Солнце).
const PROMPT_SKY_PLANETS = [
  'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'
];
const PROMPT_SKY_ASPECT_BODIES = ['Sun', ...PROMPT_SKY_PLANETS];

// Резервные заголовки на случай, если в словаре нет ui_labels.ai_forecast_title.
const FALLBACK_FORECAST_TITLES = {
  'ru-RU': 'Астрологический прогноз на день',
  'ru': 'Астрологический прогноз на день',
  'en-US': 'Daily Astrological Forecast',
  'en': 'Daily Astrological Forecast',
  'es-ES': 'Pronóstico astrológico del día',
  'es': 'Pronóstico astrológico del día',
  'de-DE': 'Astrologische Tagesprognose',
  'de': 'Astrologische Tagesprognose',
  'fr-FR': 'Prévision astrologique du jour',
  'fr': 'Prévision astrologique du jour'
};

// Дескриптор авторской строки словаря: только «что это за категория».
// Вторая часть строки — директива («что делать») — в промпт не попадает.
function getCategoryDescriptor(text) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  const match = clean.match(/^[^.!?]+[.!?]?/);
  return (match ? match[0] : clean).replace(/[.!?\s]+$/g, '').trim();
}

// Для строк вида «описание — директива» (aspect_dynamics): берём часть до тире.
function getClauseDescriptor(text) {
  return String(text || '').split(/\s+[—–]\s+/)[0].trim();
}

function getPromptDayRelation(targetDate, now = new Date()) {
  const targetStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (targetStart < todayStart) return 'past';
  if (targetStart > todayStart) return 'future';
  return 'today';
}

// Границы лунных суток вокруг опорного момента — с датами, а не только часами.
function getLunarDayBoundaries(targetDate, refMoment) {
  const dayStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0, 0);
  const dayEnd = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59, 999);
  const jd0 = toJulianDay(dayStart);
  const jd1 = toJulianDay(dayEnd);
  const lun1 = getLunationIntervals(jd0);
  const lun2 = jd1 >= lun1.nmNext ? getLunationIntervals(jd1) : null;
  const all = lun2 ? [...lun1.intervals, ...lun2.intervals] : lun1.intervals;
  const refJD = toJulianDay(refMoment);
  const active = all.find((iv) => refJD >= iv.startJD && refJD < iv.endJD) || all[0];
  const idx = all.indexOf(active);
  const prev = idx > 0 && active.startJD > jd0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx + 1 < all.length ? all[idx + 1] : null;
  return {
    activeDay: active.day,
    activeStart: fromJulianDay(active.startJD),
    activeEnd: fromJulianDay(active.endJD),
    activeStartsSameDay: active.startJD >= jd0 && active.startJD <= jd1,
    activeEndsSameDay: active.endJD >= jd0 && active.endJD <= jd1,
    prevDay: prev ? prev.day : null,
    prevStart: prev ? fromJulianDay(prev.startJD) : null,
    prevEnd: prev ? fromJulianDay(prev.endJD) : null,
    nextDay: next ? next.day : null,
    nextStart: next ? fromJulianDay(next.startJD) : null,
    nextStartsSameDay: Boolean(next && next.startJD >= jd0 && next.startJD <= jd1)
  };
}

// Окна календарного дня: положение Луны, «уже прошло» и номер лунных суток.
function getPromptDayWindows(targetDate, refMoment, now = new Date()) {
  const dayRelation = getPromptDayRelation(targetDate, now);
  return PROMPT_DAY_WINDOWS.map((slot) => {
    const at = new Date(
      targetDate.getFullYear(),
      targetDate.getMonth(),
      targetDate.getDate(),
      slot.hour,
      0,
      0,
      0
    );
    const info = getMoonPhaseInfo(at);
    const passed =
      dayRelation === 'past'
        ? true
        : dayRelation === 'future'
          ? false
          : slot.hour < refMoment.getHours();
    const lunar = getLunarDayAt(at);
    return {
      key: slot.key,
      hour: slot.hour,
      moonLon: Number(info.moonLon.toFixed(2)),
      sign: info.zodiacSign,
      passed,
      lunarDay: lunar.day
    };
  });
}

// Знаковая суточная скорость планеты: отрицательная — ретроградное движение.
function getSignedDailySpeed(planetName, refMoment) {
  const prev = getPlanetLongitudes(new Date(refMoment.getTime() - 12 * 3600000), [planetName])[planetName];
  const next = getPlanetLongitudes(new Date(refMoment.getTime() + 12 * 3600000), [planetName])[planetName];
  return signedAngleDiff(next, prev);
}

function getAngularSeparation(angleA, angleB) {
  let diff = Math.abs(angleA - angleB) % 360;
  if (diff > 180) diff = 360 - diff;
  return diff;
}

// Орбит пары — минимум из орбит её тел.
function getPairOrbLimit(nameA, nameB) {
  const limitFor = (name) => {
    if (name === 'Sun' || name === 'Moon') return 2.0;
    return PLANET_ORB[name] ?? 1.0;
  };
  return Math.min(limitFor(nameA), limitFor(nameB));
}

// «Слой неба»: аспекты между транзитными планетами (включая Солнце).
function computeSkyAspects(refMoment) {
  const lons = getPlanetLongitudes(refMoment, PROMPT_SKY_ASPECT_BODIES);
  const found = [];
  for (let i = 0; i < PROMPT_SKY_ASPECT_BODIES.length; i++) {
    for (let j = i + 1; j < PROMPT_SKY_ASPECT_BODIES.length; j++) {
      const from = PROMPT_SKY_ASPECT_BODIES[i];
      const to = PROMPT_SKY_ASPECT_BODIES[j];
      const limit = getPairOrbLimit(from, to);
      for (const asp of ASPECTS) {
        const orb = Math.abs(getAngularSeparation(lons[from], lons[to]) - asp.angle);
        if (orb <= limit) found.push({ from, to, aspectKey: asp.key, angle: asp.angle, orb });
      }
    }
  }
  return found.sort((x, y) => x.orb - y.orb);
}

// Аспекты внутри натальной карты.
function computeNatalAspects(natalPlanets) {
  if (!natalPlanets) return [];
  const names = Object.keys(natalPlanets);
  const found = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const from = names[i];
      const to = names[j];
      const limit = getPairOrbLimit(from, to);
      for (const asp of ASPECTS) {
        const orb = Math.abs(
          getAngularSeparation(natalPlanets[from].longitude, natalPlanets[to].longitude) - asp.angle
        );
        if (orb <= limit) found.push({ from, to, aspectKey: asp.key, angle: asp.angle, orb });
      }
    }
  }
  return found.sort((x, y) => x.orb - y.orb);
}

// Слой «вчера / позавчера» — тот же движок, что считает карточку.
function getPromptHistoryLayer(birthDateStr, birthTimeStr, targetDate, refMoment) {
  if (!birthDateStr) return null;
  try {
    const birthObj = parseBirthDateString(birthDateStr, birthTimeStr);
    if (!birthObj) return null;
    return buildLayeredAspectGraph(birthObj, targetDate, refMoment);
  } catch {
    return null;
  }
}

/**
 * Блок астрономических данных: всё, что движок посчитал, без авторских выводов.
 */
function buildAstronomyDataBlock(raw, summary, dict, ctx) {
  const lines = [];
  const lunar = raw.lunar || {};
  const phaseInfo = summary.phaseInfo || {};
  const signName = (canonical) => getLocalizedZodiacSign(dict, canonical);
  const deg = (value) => `${Number(value).toFixed(2)}°`;
  const trendLabel = dict.moon_phase_names?.[lunar.detailedTrend] || lunar.detailedTrend;
  const ddmm = (d) =>
    `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
  const bounds = ctx.boundaries;

  lines.push(
    `- Date: ${ctx.isoDate} (${ctx.dayRelation}) | reference moment (local): ${ctx.currentTimeStr} | time slot: ${ctx.activeTimeSlot}`
  );
  lines.push('');
  lines.push('LUNAR GEOMETRY');
  lines.push(
    `- Moon age: ${Number(phaseInfo.moonAge).toFixed(2)} days since the last exact new moon`
  );
  lines.push(
    `- Sun-Moon elongation: ${deg(phaseInfo.elong)} (angular distance between the directions to the Sun and to the Moon)`
  );
  lines.push(
    `- Illuminated fraction of the disc: ${Number(phaseInfo.illuminationExact).toFixed(1)} %`
  );
  lines.push(
    `- Current lunar phase: ${trendLabel} (${lunar.detailedTrend}), ${phaseInfo.isWaxing ? 'waxing' : 'waning'}`
  );
  lines.push(`- Moon ecliptic longitude: ${deg(phaseInfo.moonLon)} -> sign ${signName(phaseInfo.zodiacSign)}`);
  lines.push(
    `- Sun ecliptic longitude: ${deg(phaseInfo.sunLon)} -> sign ${signName(getZodiacSign(phaseInfo.sunLon))}`
  );
  if (summary.signIngress) {
    lines.push(
      `- Moon sign ingress during the day: ${signName(summary.signIngress.fromSign)} -> ${signName(summary.signIngress.toSign)} at ${summary.signIngress.timeStr}`
    );
  }
  lines.push(
    `- First moonrise / first moonset inside the calendar day: ${summary.moonriseStr} / ${summary.moonsetStr}`
  );
  if (raw.observer) {
    const tzTag = raw.observer.timeZone ? `, ${raw.observer.timeZone}` : '';
    lines.push(
      `- Observer coordinates for horizon calculations: ${Number(raw.observer.latitude).toFixed(2)}°, ${Number(raw.observer.longitude).toFixed(2)}° (${raw.observer.source}${tzTag})`
    );
  }
  lines.push('');

  lines.push('THE DAY IN FOUR WINDOWS (the Moon moves through the day; each window belongs to a lunar day)');
  for (const win of ctx.windows) {
    const passed = win.passed ? ' — already passed' : '';
    lines.push(
      `- ${win.key} (${String(win.hour).padStart(2, '0')}:00): Moon in ${signName(win.sign)} (${deg(win.moonLon)}), lunar day ${win.lunarDay}${passed}`
    );
  }
  lines.push('');

  lines.push(
    'LUNAR DAYS AND THE DYNAMICS VECTOR (a lunar day runs from one moonrise to the next and usually spans two calendar days)'
  );
  const activeNote = getCategoryDescriptor(dict.lunar_days?.[String(bounds.activeDay)] || '');
  const activeEdge = raw.personal?.dailyFocusEdge;
  lines.push(
    `- ${toEnglishOrdinal(bounds.activeDay)} (active at the reference moment): "${activeNote}" | window ${ddmm(bounds.activeStart)} ${formatHM(bounds.activeStart)} -> ${ddmm(bounds.activeEnd)} ${formatHM(bounds.activeEnd)}`
  );
  let dynamics =
    `    dynamics: the Moon is ${phaseInfo.isWaxing ? 'waxing' : 'waning'} at ${Number(phaseInfo.illuminationExact).toFixed(1)} % illumination (${lunar.detailedTrend}), Moon age ${Number(phaseInfo.moonAge).toFixed(2)} d`;
  if (activeEdge) {
    const peakPart =
      typeof activeEdge.peakHour === 'number'
        ? `, the aspect becomes exact around ${String(activeEdge.peakHour).padStart(2, '0')}:00`
        : '';
    dynamics += `, and the day leans on ${activeEdge.transit} -> natal ${activeEdge.natal}: ${activeEdge.aspectKey} (${activeEdge.dynamicKey}${peakPart})`;
  }
  lines.push(dynamics);
  if (bounds.prevDay !== null) {
    const prevNote = getCategoryDescriptor(dict.lunar_days?.[String(bounds.prevDay)] || '');
    lines.push(
      `- ${toEnglishOrdinal(bounds.prevDay)} (earlier portion of the same calendar day, ended ${ddmm(bounds.prevEnd)} at ${formatHM(bounds.prevEnd)}): "${prevNote}"`
    );
  }
  if (bounds.nextStart) {
    const nextNote = getCategoryDescriptor(dict.lunar_days?.[String(bounds.nextDay)] || '');
    const sameDayTag = bounds.nextStartsSameDay ? 'later inside the same calendar day' : 'on the next calendar day';
    lines.push(
      `- ${toEnglishOrdinal(bounds.nextDay)} (begins ${ddmm(bounds.nextStart)} at ${formatHM(bounds.nextStart)}, ${sameDayTag}): "${nextNote}"`
    );
  }
  lines.push('');

  lines.push('PLANETARY POSITIONS AT THE REFERENCE MOMENT (geocentric ecliptic longitude)');
  const transitParts = Object.entries(raw.transitPlanets || {}).map(
    ([name, p]) => `${name} ${deg(p.longitude)} (${signName(p.sign)})`
  );
  lines.push(`- Sun ${deg(phaseInfo.sunLon)} (${signName(getZodiacSign(phaseInfo.sunLon))})`);
  lines.push(`- ${transitParts.join(' · ')}`);
  lines.push('');
  lines.push('DAILY MOTION (signed longitude change over 24 h; negative = retrograde)');
  for (const planet of PROMPT_SKY_PLANETS) {
    const speed = getSignedDailySpeed(planet, ctx.refMoment);
    lines.push(
      `- ${planet}: ${Math.abs(speed).toFixed(3)}°/day, ${speed < 0 ? 'retrograde' : 'direct'}`
    );
  }
  lines.push('');

  if (raw.natalPlanets) {
    lines.push('NATAL POSITIONS (from the birth data supplied by the user)');
    const natalParts = Object.entries(raw.natalPlanets).map(
      ([name, p]) => `${name} ${deg(p.longitude)} (${signName(p.sign)})`
    );
    lines.push(`- ${natalParts.join(' · ')}`);
    lines.push('');
  }

  lines.push(
    'ACTIVE ASPECTS (transit body -> natal body; orb = current deviation from the exact angle)'
  );
  const aspects = raw.allAspectsWithinOrb || [];
  if (aspects.length) {
    for (const a of aspects) {
      lines.push(
        `- ${a.transit} -> natal ${a.natal}: ${a.aspectKey} (exact angle ${a.angle}°, orb ${Number(a.diff).toFixed(2)}°, ${a.dynamicKey}, ${a.layer} layer)`
      );
    }
  } else {
    lines.push('- none within orb');
  }
  lines.push('');

  lines.push("SKY ASPECTS (transit body -> transit body; the mutual geometry of today's sky)");
  const skyAspects = computeSkyAspects(ctx.refMoment);
  if (skyAspects.length) {
    for (const a of skyAspects) {
      lines.push(
        `- ${a.from} -> ${a.to}: ${a.aspectKey} (exact angle ${a.angle}°, orb ${a.orb.toFixed(2)}°)`
      );
    }
  } else {
    lines.push('- none within the per-planet orb');
  }
  lines.push('');

  lines.push('NATAL ASPECTS (natal body -> natal body; the standing structure of the birth chart)');
  const natalAspects = computeNatalAspects(raw.natalPlanets);
  if (natalAspects.length) {
    for (const a of natalAspects) {
      lines.push(
        `- ${a.from} -> ${a.to}: ${a.aspectKey} (exact angle ${a.angle}°, orb ${a.orb.toFixed(2)}°)`
      );
    }
  } else {
    lines.push('- none within the per-planet orb');
  }
  lines.push('');

  lines.push(
    'LUNAR ASPECTS AND THEIR PEAK TIMES (Moon aspects reaching exact peak inside this calendar day)'
  );
  const moonEdges = (raw.personal?.prioritizedFastEdges || []).filter((e) => e.transit === 'Moon');
  if (moonEdges.length) {
    for (const e of moonEdges) {
      const peak =
        typeof e.peakHour === 'number' ? `, peak around ${String(e.peakHour).padStart(2, '0')}:00` : '';
      lines.push(
        `- ${e.transit} -> natal ${e.natal}: ${e.aspectKey} (exact angle ${e.angle}°, orb at peak ${Number(e.diff).toFixed(2)}°, ${e.dynamicKey}${peak})`
      );
    }
  } else {
    lines.push('- none completing an exact peak inside this calendar day');
  }
  lines.push('');

  if (ctx.history) {
    lines.push('YESTERDAY AND THE DAY BEFORE (the engine compares today with the previous two days)');
    const formatEdges = (edges) =>
      (edges || [])
        .slice(0, 3)
        .map(
          (e) =>
            `${e.transit} -> natal ${e.natal}: ${e.aspectKey} (${e.dynamicKey}${
              typeof e.peakHour === 'number' ? `, peak ${String(e.peakHour).padStart(2, '0')}:00` : ''
            })`
        )
        .join(' · ');
    const yesterday = new Date(
      ctx.targetDate.getFullYear(),
      ctx.targetDate.getMonth(),
      ctx.targetDate.getDate() - 1
    );
    const dayBefore = new Date(
      ctx.targetDate.getFullYear(),
      ctx.targetDate.getMonth(),
      ctx.targetDate.getDate() - 2
    );
    lines.push(
      `- Yesterday (${ddmm(yesterday)}): ${formatEdges(ctx.history.prev1Edges) || 'none'}`
    );
    lines.push(
      `- The day before (${ddmm(dayBefore)}): ${formatEdges(ctx.history.prev2Raw?.combined) || 'none'}`
    );
    lines.push(
      '- The engine lowers the priority of a focus that repeats the previous day, so a change of focus between yesterday and today is itself a signal.'
    );
  }

  return lines;
}

/**
 * Метрики персонального 29,5-дневного цикла: числа и ключи классификации,
 * без авторских формулировок словаря на сегодняшний день.
 */
function buildPersonalRhythmBlock(raw) {
  const lines = [];
  const personal = raw.personal;

  if (!personal) {
    lines.push(
      '- no birth data supplied: the personal 29.53-day cycle, the birth rhythm profile and the natal aspects cannot be computed'
    );
    return lines;
  }

  lines.push(
    `- Birth data used: ${raw.input?.birthDate || '—'}${
      raw.input?.birthTime ? `, ${raw.input.birthTime}` : ''
    }`
  );
  lines.push(
    `- Moon age at birth: ${Number(personal.birthMoonAge).toFixed(2)} days — the zero point of the 29.53-day cycle`
  );
  lines.push(
    `- Current position in the personal cycle: ${Number(personal.personalPhase).toFixed(2)} days since that zero point (cycle length 29.53 days)`
  );
  lines.push(`- Profile: ${personal.profileKey}`);
  lines.push(`- Age class: ${personal.ageClassKey}`);
  lines.push(`- Time slot of the reference moment: ${personal.timeSlot}`);
  lines.push(
    '- The engine assigns the operational role and the primary aspect; its internal weights are not part of the input and the ranking is not open for revision.'
  );

  return lines;
}

/**
 * Глоссарий таксономии активного словаря — только подписи категорий.
 *
 * Дескриптор (что это за категория) нужен модели обязательно: без него она
 * выдумывает смысл незнакомых ключей. Директива (что делать) — это рамка
 * карточки, и она сюда не попадает.
 */
function buildInterpretiveGlossary(dict) {
  const lines = [];

  lines.push('PHASES (personal 29.53-day cycle)');
  for (const [key, phase] of Object.entries(dict.phases || {})) {
    const parts = [phase.badge || phase.title || key, phase.tempo, phase.action].filter(Boolean);
    lines.push(`- ${key}: ${parts.join('; ')}`);
  }
  lines.push('');

  lines.push('ROLES (operational modes)');
  for (const [key, role] of Object.entries(dict.roles || {})) {
    lines.push(`- ${key}: ${role.title || key}${role.hint ? ` — ${role.hint}` : ''}`);
  }
  lines.push('');

  lines.push('ACTORS (life areas a planet acts through)');
  for (const [key, actor] of Object.entries(dict.actors || {})) {
    lines.push(`- ${key}: ${actor.title || key}${actor.domain ? ` — ${actor.domain}` : ''}`);
  }
  lines.push('');

  lines.push('ASPECT TYPES');
  for (const [key, maneuver] of Object.entries(dict.maneuvers || {})) {
    const angle = ASPECTS.find((a) => a.key === key)?.angle;
    const valence = maneuver.valence ? ` [${maneuver.valence}]` : '';
    lines.push(`- ${key}${angle !== undefined ? `: ${angle}°` : ''} — ${maneuver.title || key}${valence}`);
  }
  lines.push('');

  lines.push('ASPECT DYNAMICS');
  for (const [key, text] of Object.entries(dict.aspect_dynamics || {})) {
    lines.push(`- ${key}: ${getClauseDescriptor(text)}`);
  }
  lines.push('');

  lines.push('SIGNS');
  for (const [canonical, localized] of Object.entries(dict.zodiac_names || {})) {
    const hint = dict.zodiac_hints?.[canonical];
    if (hint) lines.push(`- ${localized}: ${hint}`);
  }
  lines.push('');

  lines.push('PROFILES');
  for (const [key, profile] of Object.entries(dict.profiles || {})) {
    lines.push(`- ${key}: ${profile.title || key}${profile.short_desc ? ` — ${profile.short_desc}` : ''}`);
  }
  lines.push('');

  lines.push('AGE CLASSES');
  for (const [key, ageClass] of Object.entries(dict.age_classes || {})) {
    lines.push(
      `- ${key}: ${ageClass.title || key}${
        ageClass.modifier_hint ? ` — ${getCategoryDescriptor(ageClass.modifier_hint)}` : ''
      }`
    );
  }
  lines.push('');

  return lines;
}

/**
 * Собирает промпт для внешней ИИ-модели.
 *
 * Принцип: максимум нашей математики, минимум рамок. Приложение отдаёт всё, что
 * посчитало, и словарь категорий; готовый прогноз карточки сюда не попадает —
 * иначе промпт превращался бы в задание «перепиши карточку».
 */
function buildExternalAIPrompt() {
  const todayCtx = getTodayContextDictionary();
  const dict = todayCtx.dict;
  const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
  const lang = dict.meta?.lang || 'ru-RU';
  const baseLang = lang.toLowerCase().split(/[-_]/)[0];
  const targetLangName = resolveLanguageNameEn(lang);
  const now = new Date();
  const isToday = isSameCalendarDay(selectedDate, now);
  const refMoment = isToday
    ? now
    : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 21, 0, 0, 0);

  const summary = getCalendarDayLunarSummary(selectedDate, refMoment);
  const raw = computeRawDiagnosticData(
    effBirthDate,
    effBirthDate ? appState.birthTime : null,
    selectedDate,
    refMoment
  );

  const boundaries = getLunarDayBoundaries(selectedDate, refMoment);
  const ddmm = (d) =>
    `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
  const dayRelation = getPromptDayRelation(selectedDate, now);

  const ctx = {
    dict,
    lang,
    targetLangName,
    dayRelation,
    isoDate: toISODate(selectedDate),
    humanDate: formatHumanDate(selectedDate, lang),
    currentTimeStr: formatHM(refMoment),
    activeTimeSlot: raw.personal?.timeSlot || getTimeSlot(refMoment),
    targetDate: selectedDate,
    refMoment,
    boundaries,
    windows: getPromptDayWindows(selectedDate, refMoment, now),
    history: getPromptHistoryLayer(
      effBirthDate,
      effBirthDate ? appState.birthTime : null,
      selectedDate,
      refMoment
    ),
    title:
      dict.ui_labels?.ai_forecast_title ||
      FALLBACK_FORECAST_TITLES[lang] ||
      FALLBACK_FORECAST_TITLES[baseLang] ||
      FALLBACK_FORECAST_TITLES['en-US']
  };

  const hasBirthData = Boolean(raw.personal);
  const activeOrdinal = toEnglishOrdinal(ctx.boundaries.activeDay);
  let activeDayPhrase =
    `the ${activeOrdinal} lunar day runs from ${ddmm(ctx.boundaries.activeStart)} at ${formatHM(
      ctx.boundaries.activeStart
    )} to ${ddmm(ctx.boundaries.activeEnd)} at ${formatHM(ctx.boundaries.activeEnd)}`;
  if (ctx.boundaries.prevDay !== null) {
    activeDayPhrase +=
      `, having replaced the ${toEnglishOrdinal(ctx.boundaries.prevDay)} lunar day earlier on ${ctx.humanDate} at ${formatHM(
        ctx.boundaries.activeStart
      )}` +
      (ctx.boundaries.nextStartsSameDay
        ? ` before the ${toEnglishOrdinal(ctx.boundaries.nextDay)} begins at ${formatHM(ctx.boundaries.nextStart)}`
        : ' and continuing into the next calendar day');
  } else if (ctx.boundaries.nextStartsSameDay) {
    activeDayPhrase += `, so the visible slice of ${ctx.humanDate} is the tail of that lunar day followed by the beginning of the ${toEnglishOrdinal(
      ctx.boundaries.nextDay
    )} at ${formatHM(ctx.boundaries.nextStart)}, which continues into the next calendar day`;
  } else {
    activeDayPhrase += `, spanning all of ${ctx.humanDate}`;
  }

  const timeHorizonLine =
    dayRelation === 'today'
      ? `The reference moment is ${ctx.currentTimeStr} (current local time). The day is divided below into morning / day / evening / night, and the windows that have already passed are marked as such.`
      : dayRelation === 'future'
        ? `${ctx.humanDate} is a future calendar date (reference snapshot at ${ctx.currentTimeStr}). All four intraday windows (morning / day / evening / night) are still ahead.`
        : `${ctx.humanDate} is a past calendar date (reference snapshot at ${ctx.currentTimeStr}). All four intraday windows (morning / day / evening / night) have already passed.`;

  const lines = [
    `You are an astrologer-analyst. Write the daily horoscope for ${ctx.humanDate}`,
    '',
    'Everything you are given is below: the sky data for that day, the personal-cycle metrics, the app engine own read of the day,',
    'and the vocabulary the app uses for its categories. There is no ready-made forecast and nothing else is available to you —',
    'the reading does not exist until you write it. The structure, the length and the emphasis are entirely yours.',
    'Write for a person who knows nothing about astrology and is busy: explain every term in plain language, and turn the numbers into prose rather than printing them.',
    `The whole answer must be written in ${targetLangName}.`,
    `The answer opens with the title «${ctx.title}» — that is the heading of the whole forecast, so the sky is not opened as a separate section with a heading of its own.`,
    '',
    '### THE SUBJECT IS THE LUNAR DAY, NOT THE CALENDAR DAY',
    'A lunar day runs from one moonrise to the next and usually spans two calendar days; the calendar day is only the mask',
    `through which the user sees it. Here ${activeDayPhrase}.`,
    'Describe the lunar day as a whole, and give the actionable guidance for the part of it that is still ahead.',
    timeHorizonLine,
    ...(hasBirthData
      ? []
      : [
          'No birth date was supplied, so the personal 29.5-day cycle cannot be read for this day: work from the sky alone, say plainly that the personal cycle is unavailable, and do not invent one.'
        ]),
    '',
    '### RULES',
    '1. GROUND TRUTH. The positions, angles, orbs, timings and classifications below come from the app own ephemeris engine. Never recompute, correct or second-guess them.',
    "2. THE FRAME IS THE ENGINE DECISION, NOT A SUGGESTION. The phase, the stage, the profile, the age class, the operational role and the primary aspect listed under THE ENGINE'S READING OF TODAY are the app own verdict for this day. Interpret them, never overturn them and never tell the user that the app chose otherwise.",
    '3. NO FATALISM, NO HEALTH CLAIMS. Never claim that the sky determines fate, and never make medical, psychological or hormonal claims.',
    '',
    '### ASTRONOMICAL DATA (ground truth)',
    ...buildAstronomyDataBlock(raw, summary, dict, ctx),
    '',
    '### PERSONAL CYCLE (same engine + the birth data of the user)',
    ...buildPersonalRhythmBlock(raw),
    '',
    "### THE ENGINE'S READING OF TODAY (the frame — interpret, do not overturn)"
  ];

  if (hasBirthData) {
    const personal = raw.personal;
    const phase = dict.phases?.[personal.phaseKey];
    const profile = dict.profiles?.[personal.profileKey];
    const ageClass = dict.age_classes?.[personal.ageClassKey];
    const role = dict.roles?.[personal.roleKey];
    const focus = personal.dailyFocusEdge;

    lines.push(
      `- Personal phase: ${personal.phaseKey}${phase ? ` — ${phase.badge}; tempo ${phase.tempo}; action ${phase.action}` : ''}`
    );
    lines.push(
      `- Stage inside the phase: ${personal.phaseStage?.key} (day ${personal.phaseStage?.dayInPhase} of ${personal.phaseStage?.totalDays})`
    );
    if (profile) {
      lines.push(`- Profile: ${personal.profileKey} — ${profile.title} (${profile.short_desc})`);
    }
    if (ageClass) {
      lines.push(
        `- Age class: ${personal.ageClassKey} — ${ageClass.title} (${getCategoryDescriptor(ageClass.modifier_hint)})`
      );
    }
    if (role) {
      lines.push(`- Operational role: ${personal.roleKey} — ${role.title} (${role.hint})`);
    }
    if (focus) {
      const peak =
        typeof focus.peakHour === 'number'
          ? `, peak around ${String(focus.peakHour).padStart(2, '0')}:00`
          : '';
      lines.push(
        `- Primary aspect of the day: ${focus.transit} -> natal ${focus.natal}: ${focus.aspectKey} (exact angle ${focus.angle}°, orb ${Number(focus.diff).toFixed(2)}°, ${focus.dynamicKey}${peak})`
      );
    }
    if (personal.backgroundEdge) {
      const background = personal.backgroundEdge;
      lines.push(
        `- Weekly background aspect: ${background.transit} -> natal ${background.natal}: ${background.aspectKey} (exact angle ${background.angle}°, orb ${Number(background.diff).toFixed(2)}°, ${background.dynamicKey})`
      );
    } else {
      lines.push('- Weekly background aspect: none');
    }
  } else {
    lines.push('- no engine reading: without the birth data the engine classifies nothing');
  }

  lines.push('');
  lines.push('### TAXONOMY (labels only: what the categories are called and what they mean — not instructions)');
  lines.push(...buildInterpretiveGlossary(dict));

  return lines.join('\n');
}

// =========================================================================
// Rendering: Hero, Today, Timeline, Reminders, Settings
// =========================================================================
function getUILabels(dict = getActiveDictionary()) {
  const baseLabels = getActiveBaseDictionary().ui_labels || {};
  return {
    ...baseLabels,
    ...(dict.ui_labels || {})
  };
}

function renderAlarmRingOverlay(dict = getActiveDictionary()) {
  const overlay = document.getElementById('alarm-ring-overlay');
  if (!overlay) return;
  const labels = getUILabels(dict);
  const alarm = appState?.ringingAlarm || null;
  if (!alarm) {
    overlay.classList.add('hidden');
    stopWebAlarmRing();
    return;
  }
  const titleEl = document.getElementById('alarm-ring-title');
  const textEl = document.getElementById('alarm-ring-text');
  if (titleEl) {
    titleEl.textContent = alarm.title || alarm.labelTag || labels.alarm_ring_title || 'Будильник';
  }
  if (textEl) {
    const cleanText = String(alarm.text || '').trim();
    textEl.textContent = cleanText;
    textEl.classList.toggle('hidden', !cleanText);
  }
  overlay.classList.remove('hidden');
  startWebAlarmRing();
}

function renderUI() {
  const dict = getActiveDictionary();
  updateStaticUILabels(dict);
  renderHeroAndToday(dict);
  renderTimelineStrip(dict);
  renderRemindersList(dict);
  renderSettingsPanel(dict);
  renderAlarmRingOverlay(dict);
  notifyPreviewHost();
}

function getShortZodiacSign(dict, canonicalSign) {
  if (dict.zodiac_short?.[canonicalSign]) {
    return dict.zodiac_short[canonicalSign];
  }
  const full = getLocalizedZodiacSign(dict, canonicalSign);
  return full ? full.slice(0, 3) : '';
}

function getShortWeekday(dateObj, lang = 'ru-RU') {
  const dt = dateObj instanceof Date ? dateObj : new Date(dateObj);
  const raw = dt.toLocaleDateString(lang || 'ru-RU', { weekday: 'short' }).replace(/\.$/, '');
  const base = String(lang || 'ru-RU').split('-')[0].toLowerCase();
  if (base === 'ru' || base === 'es' || base === 'fr') {
    return raw.toLowerCase();
  }
  return capitalizeFirst(raw);
}

function formatLunarSliderReadout(dateObj, dict = getActiveDictionary()) {
  const dt = dateObj instanceof Date ? dateObj : new Date(dateObj);
  const lang = dict.meta?.lang || 'ru-RU';
  const weekday = getShortWeekday(dt, lang);
  return `${formatHM(dt)} · ${formatDDMMYYYY(dt)} · ${weekday}`;
}

function updateDateContextButton(primaryDict = getActiveDictionary()) {
  const btn = document.getElementById('selected-date-label');
  if (!btn) return;
  const todayCtx = getTodayContextDictionary();
  const dict = todayCtx.dict || primaryDict;
  const labels = getUILabels(dict);
  const lang = dict.meta?.lang || 'ru-RU';
  const now = new Date();
  const isToday = isSameCalendarDay(selectedDate, now);
  const isOtherMonthInGrid =
    appState.timelineView === 'grid' &&
    (calendarGridYear !== now.getFullYear() || calendarGridMonth !== now.getMonth());
  const canReturn = !isToday || isOtherMonthInGrid;
  const refMoment = isToday
    ? now
    : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 21, 0, 0, 0);
  const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
  const personal = effBirthDate
    ? computePersonalState(effBirthDate, selectedDate, refMoment, appState.birthTime)
    : null;
  const humanDate = formatHumanDate(selectedDate, lang);
  const baseText = personal
    ? `${dict.phases[personal.phaseKey]?.badge || ''} · ${humanDate}`
    : (isToday ? `${labels.label_today} · ${humanDate}` : humanDate);

  btn.textContent = baseText;
  btn.disabled = !canReturn;
  btn.classList.toggle('is-returnable', canReturn);
  const backTitle = labels.btn_back_today_title || labels.btn_back_today || labels.label_today;
  btn.title = canReturn ? backTitle : '';
  btn.setAttribute('aria-label', canReturn ? `${backTitle}: ${baseText}` : baseText);
}

function populateLunarDaySelectOptions(dict = getActiveDictionary()) {
  const lunarSelect = document.getElementById('input-lunar-day');
  if (!lunarSelect) return;
  const lang = dict.meta?.lang || 'ru-RU';
  const prevVal = lunarSelect.value || '1';
  const now = new Date();
  const quickList = findAllLunarDaysQuick(now);
  lunarSelect.innerHTML = '';
  for (let i = 0; i < quickList.length; i++) {
    const found = quickList[i];
    const d = found.day || i + 1;
    const desc = getLunarDayPhaseDescriptor(d, now, found.lunation);
    const weekday = getShortWeekday(found.startDate, lang);
    const phasePart = desc.quarterMarker
      ? desc.phaseGlyph
      : `${desc.phaseGlyph} ${pad2(desc.phaseDayNum)}`;
    const datePart = `${pad2(found.startDate.getDate())} ${getShortMonth3(found.startDate.getMonth(), lang)}`;
    const opt = document.createElement('option');
    opt.value = String(d);
    opt.textContent = `${pad2(d)} · ${phasePart} · ${datePart} · ${weekday}`;
    lunarSelect.appendChild(opt);
  }
  lunarSelect.value = prevVal;
  lunarOptionsDirty = false;
  lunarOptionsBuiltForLang = lang;
}

function ensureLunarDayOptionsPopulated(dict = getActiveDictionary()) {
  const lunarSelect = document.getElementById('input-lunar-day');
  if (!lunarSelect) return;
  const lang = dict.meta?.lang || 'ru-RU';
  if (lunarOptionsDirty || lunarOptionsBuiltForLang !== lang || !lunarSelect.options.length) {
    populateLunarDaySelectOptions(dict);
  }
}

function syncSaveReminderButtonLabel(dict = getActiveDictionary()) {
  const btn = document.getElementById('btn-save-reminder');
  if (!btn) return;
  const labels = getUILabels(dict);
  if (confirmSaveEmptyReminder) {
    btn.textContent = labels.btn_save_without_note || 'Сохранить без заметки';
    btn.classList.add('is-confirm-empty');
  } else {
    btn.textContent = labels.btn_save || 'Сохранить';
    btn.classList.remove('is-confirm-empty');
  }
}

function updateStaticUILabels(dict) {
  const labels = getUILabels(dict);
  const lang = dict.meta?.lang || 'ru-RU';
  const baseLang = lang.split('-')[0] || 'ru';

  document.documentElement.lang = baseLang;
  document.title = `${labels.app_title} — ${labels.app_subtitle}`;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key && labels[key]) {
      el.textContent = labels[key];
    }
  });

  syncSaveReminderButtonLabel(dict);
  syncLunarTimeSliderLabel(Number(document.getElementById('input-lunar-day')?.value) || 1, dict);

  document.getElementById('hero-age-unit').textContent = labels.moon_age_unit;
  const celestialToggle = document.getElementById('hero-celestial-toggle');
  if (celestialToggle) {
    celestialToggle.setAttribute('aria-label', labels.hero_moon_aria);
    celestialToggle.title = labels.hero_toggle_to_solar_title || labels.hero_moon_aria;
  }
  document.getElementById('hero-illumination').title = labels.hero_illumination_title;

  const copyBtn = document.getElementById('btn-copy-ai-prompt');
  copyBtn.title = labels.btn_copy_prompt_title;
  copyBtn.setAttribute('aria-label', labels.btn_copy_prompt_aria);
  document.getElementById('hero-prompt-label').textContent = labels.prompt_copied_toast;

  syncSpeakButtonState(isSpeechPlaying);

  document.getElementById('btn-toggle-reminder-form').textContent = `+ ${labels.btn_add_reminder}`;

  document.getElementById('day-note-input').placeholder = labels.day_note_placeholder;
  document.getElementById('input-reminder-text').placeholder = labels.placeholder_reminder_text;
  document.getElementById('btn-close-day-note').setAttribute('aria-label', labels.btn_close);
  document.getElementById('timeline-section').setAttribute('aria-label', labels.timeline_aria);
  document.getElementById('lunar-timeline-strip').setAttribute('aria-label', labels.timeline_aria);
  document.getElementById('day-note-panel').setAttribute('aria-label', labels.day_note_title);
  document.getElementById('tab-today').setAttribute('aria-label', labels.nav_today);
  document.getElementById('tab-reminders').setAttribute('aria-label', labels.nav_reminders);
  document.getElementById('tab-settings').setAttribute('aria-label', labels.nav_settings);
  document.getElementById('select-builtin-lang').setAttribute('aria-label', labels.label_builtin_lang);
  const calInputEl = document.getElementById('input-calendar-date');
  if (calInputEl) {
    calInputEl.setAttribute('aria-label', labels.label_calendar_date);
    calInputEl.placeholder = labels.placeholder_birth_date || 'dd.mm.yyyy';
  }
  const calPickerBtn = document.getElementById('btn-calendar-date-picker');
  if (calPickerBtn) {
    calPickerBtn.title = labels.btn_pick_date || labels.label_calendar_date;
    calPickerBtn.setAttribute('aria-label', labels.btn_pick_date || labels.label_calendar_date);
  }
  const solarYearDateEl = document.getElementById('input-solar-year-date');
  if (solarYearDateEl) {
    solarYearDateEl.setAttribute('aria-label', labels.label_calendar_date);
    solarYearDateEl.placeholder = labels.placeholder_birth_date || 'dd.mm.yyyy';
  }
  const solarYearPickerBtn = document.getElementById('btn-solar-year-date-picker');
  if (solarYearPickerBtn) {
    solarYearPickerBtn.title = labels.btn_pick_date || labels.label_calendar_date;
    solarYearPickerBtn.setAttribute('aria-label', labels.btn_pick_date || labels.label_calendar_date);
  }
  const birthInputEl = document.getElementById('input-birth-date');
  birthInputEl.setAttribute('aria-label', labels.label_birth_date);
  birthInputEl.placeholder = labels.placeholder_birth_date || 'dd.mm.yyyy';
  const birthPickerBtn = document.getElementById('btn-birth-date-picker');
  if (birthPickerBtn) {
    birthPickerBtn.title = labels.btn_pick_date || labels.label_birth_date;
    birthPickerBtn.setAttribute('aria-label', labels.btn_pick_date || labels.label_birth_date);
  }
  const birthTimeEl = document.getElementById('input-birth-time');
  birthTimeEl.setAttribute('aria-label', labels.label_birth_time);
  birthTimeEl.title = labels.title_birth_time;
  const latInputEl = document.getElementById('input-observer-lat');
  if (latInputEl) {
    latInputEl.setAttribute('aria-label', labels.label_observer_lat || 'Latitude');
    latInputEl.placeholder = labels.placeholder_observer_lat || labels.label_observer_lat || 'Latitude';
  }
  const lonInputEl = document.getElementById('input-observer-lon');
  if (lonInputEl) {
    lonInputEl.setAttribute('aria-label', labels.label_observer_lon || 'Longitude');
    lonInputEl.placeholder = labels.placeholder_observer_lon || labels.label_observer_lon || 'Longitude';
  }
  const copyRawBtn = document.getElementById('btn-copy-raw-data');
  if (!copyRawBtn.classList.contains('is-copied')) {
    copyRawBtn.textContent = labels.btn_copy_raw_data;
  }
  document.getElementById('input-time-morning').setAttribute('aria-label', labels.slot_morning);
  document.getElementById('input-time-day').setAttribute('aria-label', labels.slot_day);
  document.getElementById('input-time-evening').setAttribute('aria-label', labels.slot_evening);

  document.querySelectorAll('#reminder-color-row .color-swatch-btn').forEach(btn => {
    const c = btn.dataset.color || 'none';
    const cLabel = labels[`color_${c}`] || c;
    btn.title = cLabel;
    btn.setAttribute('aria-label', cLabel);
  });

  lunarOptionsDirty = true;
  if (activeTab === 'reminders') {
    ensureLunarDayOptionsPopulated(dict);
  }
  const reminderFormEl = document.getElementById('reminder-form');
  if (reminderFormEl && !reminderFormEl.classList.contains('hidden')) {
    if (reminderFormMode === 'lunar') {
      ensureLunarDayOptionsPopulated(dict);
      updateLunarTimeSlider(Number(document.getElementById('input-lunar-day')?.value) || 1, lunarSliderMinutes);
    } else if (reminderFormMode === 'solar') {
      renderSolarDailyUI();
      renderSolarYearUI();
    } else if (reminderFormMode === 'light_alt') {
      const editRem = editingReminderId ? appState.reminders.find(r => r.id === editingReminderId) : null;
      const lightMetaEl = document.getElementById('light-edit-meta');
      if (editRem && lightMetaEl) {
        lightMetaEl.textContent = getReminderMetaText(editRem, labels, dict);
      }
    } else {
      updateCalendarDateCalcPreview();
    }
  }
}

const RU_ZODIAC_GENITIVE = {
  'Овен': 'Овна',
  'Телец': 'Тельца',
  'Близнецы': 'Близнецов',
  'Рак': 'Рака',
  'Лев': 'Льва',
  'Дева': 'Девы',
  'Весы': 'Весов',
  'Скорпион': 'Скорпиона',
  'Стрелец': 'Стрельца',
  'Козерог': 'Козерога',
  'Водолей': 'Водолея',
  'Рыбы': 'Рыб'
};

const RU_ZODIAC_IN = {
  'Овен': 'в Овне',
  'Телец': 'в Тельце',
  'Близнецы': 'в Близнецах',
  'Рак': 'в Раке',
  'Лев': 'во Льве',
  'Дева': 'в Деве',
  'Весы': 'в Весах',
  'Скорпион': 'в Скорпионе',
  'Стрелец': 'в Стрельце',
  'Козерог': 'в Козероге',
  'Водолей': 'в Водолее',
  'Рыбы': 'в Рыбах'
};

const RU_ZODIAC_INTO = {
  'Овен': 'в Овен',
  'Телец': 'в Телец',
  'Близнецы': 'в Близнецы',
  'Рак': 'в Рак',
  'Лев': 'во Лев',
  'Дева': 'в Деву',
  'Весы': 'в Весы',
  'Скорпион': 'в Скорпион',
  'Стрелец': 'в Стрелец',
  'Козерог': 'в Козерог',
  'Водолей': 'в Водолей',
  'Рыбы': 'в Рыбы'
};

function getRuZodiacGenitive(canonicalSign, signName) {
  if (signName === canonicalSign && RU_ZODIAC_GENITIVE[canonicalSign]) {
    return RU_ZODIAC_GENITIVE[canonicalSign];
  }
  return signName;
}

function getRuInZodiacPhrase(canonicalSign, signName) {
  if (signName === canonicalSign && RU_ZODIAC_IN[canonicalSign]) {
    return RU_ZODIAC_IN[canonicalSign];
  }
  return `в ${signName}`;
}

function getRuIntoZodiacPhrase(canonicalSign, signName) {
  if (signName === canonicalSign && RU_ZODIAC_INTO[canonicalSign]) {
    return RU_ZODIAC_INTO[canonicalSign];
  }
  return `в ${signName}`;
}

function getRuOrdinalNumeric(dayNum) {
  const n = Number(dayNum);
  return n === 3 || n === 23 ? `${n}-и` : `${n}-е`;
}

function getRuAccusativePhrase(text) {
  if (!text) return '';
  if (text === 'Высокая динамика') return 'высокую динамику';
  return uncapitalizeFirst(text);
}

function mapGuestPhaseKey(detailedTrend) {
  switch (detailedTrend) {
    case 'new':
    case 'waning_crescent':
      return 'phase_minimum';
    case 'waxing_crescent':
    case 'first_quarter':
      return 'phase_rise';
    case 'waxing_gibbous':
    case 'full':
      return 'phase_peak';
    case 'waning_gibbous':
    case 'last_quarter':
    default:
      return 'phase_decline';
  }
}

function resolveDayStatus(personal, summary, dict, labels) {
  if (personal) {
    const isPassive = PASSIVE_PHASES.has(personal.phaseKey);
    const top = personal.dailyFocusEdge;
    const valence = top ? (dict.maneuvers?.[top.aspectKey]?.valence || 'neutral') : 'neutral';

    if (personal.phaseKey === 'phase_minimum' || (personal.phaseKey === 'phase_decline' && valence === 'warning')) {
      return { key: 'refrain', label: labels.day_status_refrain };
    }
    if (isPassive || valence === 'warning') {
      return { key: 'caution', label: labels.day_status_caution };
    }
    return { key: 'favorable', label: labels.day_status_favorable };
  }

  const trend = summary.phaseInfo.detailedTrend;
  if (trend === 'new' || trend === 'waning_crescent') {
    return { key: 'refrain', label: labels.day_status_refrain };
  }
  if (trend === 'first_quarter' || trend === 'last_quarter') {
    return { key: 'caution', label: labels.day_status_caution };
  }
  return { key: 'favorable', label: labels.day_status_favorable };
}

function buildTodayIntroText(baseLang, ctx) {
  const {
    labels,
    isToday,
    isPersonal,
    statusKey,
    hasWarning,
    phaseKey,
    phaseTitle,
    dayInPhase,
    totalDays,
    profileTitle,
    ageTitle,
    roleTitle,
    dayThemeFocus,
    activeLunarDay,
    firstDay,
    secondDay,
    activeIndex,
    transitionTimeStr,
    lunarDayFullLabel,
    lunarDayNote,
    canonicalSign,
    signName,
    ingressInfo,
    zodiacHint,
    detailedTrendLabel,
    illuminationStr,
    dict,
    sunLon,
    elong
  } = ctx;

  const themeNote = dayThemeFocus ? ` ${dayThemeFocus}` : '';
  const moonLoc = formatMoonLocPhrase(baseLang, canonicalSign, signName, ingressInfo, true, isToday);
  const backdropLead = formatLunarDayBackdropLead(baseLang, {
    activeLunarDay,
    lunarDayFullLabel,
    firstDay,
    secondDay,
    activeIndex,
    transitionTimeStr,
    moonLoc
  });
  const lunarNoteSentence = ensureSentence(lunarDayNote);
  const contrastSentence = buildBackdropContrastSentence(baseLang, {
    isPersonal,
    phaseKey,
    activeLunarDay
  });
  const backdropLabel = labels?.label_calendar_backdrop || '';
  const resourceLabel = labels?.label_personal_resource || '';
  const backdropText = formatCalendarBackdropText(baseLang, {
    isPersonal,
    phaseKey,
    activeLunarDay,
    backdropLead,
    lunarNoteSentence,
    contrastSentence
  });
  const skyBackdrop = buildSkyBackdropData(baseLang, {
    dict,
    labels,
    sunLon,
    moonCanonical: canonicalSign,
    elong,
    ingressInfo,
    isPersonal,
    phaseKey,
    hasWarning
  });

  if (!isPersonal) {
    let mainText = '';
    switch (baseLang) {
      case 'ru': {
        const lead = `Фаза Луны — ${uncapitalizeFirst(detailedTrendLabel)} (${illuminationStr}%), ${moonLoc}.${themeNote}`;
        if (statusKey === 'refrain') {
          mainText = `${lead} Лучше воздержаться от новых стартов, крупных обязательств и поспешных решений — время подходит для спокойного завершения дел и восстановления.`;
        } else if (statusKey === 'caution') {
          mainText = `${lead} Стоит избегать перегрузок и суеты — благоприятно для выверенных дел (${zodiacHint}).`;
        } else {
          mainText = `${lead} Благоприятно для задач, где помогают ${zodiacHint}.`;
        }
        break;
      }
      case 'es': {
        const lead = `Fase lunar: ${uncapitalizeFirst(detailedTrendLabel)} (${illuminationStr}%), ${moonLoc}.${themeNote}`;
        if (statusKey === 'refrain') {
          mainText = `${lead} Mejor abstenerse de nuevos comienzos, grandes compromisos y decisiones apresuradas — momento propicio para cerrar pendientes y descansar.`;
        } else if (statusKey === 'caution') {
          mainText = `${lead} Conviene evitar sobrecargas y prisas — favorable para pasos medidos (${zodiacHint}).`;
        } else {
          mainText = `${lead} Favorable para tareas donde ayuda ${zodiacHint}.`;
        }
        break;
      }
      case 'de': {
        const lead = `Mondphase: ${detailedTrendLabel} (${illuminationStr}%), ${moonLoc}.${themeNote}`;
        if (statusKey === 'refrain') {
          mainText = `${lead} Besser zurückhalten bei Neustarts, großen Verpflichtungen und vorschnellen Entscheidungen — ruhige Zeit für Abschlüsse und Erholung.`;
        } else if (statusKey === 'caution') {
          mainText = `${lead} Vermeiden Sie Überlastung und Hektik — geeignet für überlegte Schritte (${zodiacHint}).`;
        } else {
          mainText = `${lead} Günstig für Vorhaben mit Fokus auf ${zodiacHint}.`;
        }
        break;
      }
      case 'fr': {
        const lead = `Phase lunaire : ${uncapitalizeFirst(detailedTrendLabel)} (${illuminationStr}%), ${moonLoc}.${themeNote}`;
        if (statusKey === 'refrain') {
          mainText = `${lead} Mieux vaut s'abstenir de nouveaux départs, de gros engagements et de décisions hâtives — temps calme propice au bouclage et au repos.`;
        } else if (statusKey === 'caution') {
          mainText = `${lead} Évitez la surcharge et la précipitation — utile pour avancer avec mesure (${zodiacHint}).`;
        } else {
          mainText = `${lead} Favorable aux démarches soutenues par ${zodiacHint}.`;
        }
        break;
      }
      default: {
        const lead = `Moon phase: ${uncapitalizeFirst(detailedTrendLabel)} (${illuminationStr}%), ${moonLoc}.${themeNote}`;
        if (statusKey === 'refrain') {
          mainText = `${lead} Best to refrain from new launches, major commitments, and hasty decisions — a quiet window for wrapping up open items and recovery.`;
        } else if (statusKey === 'caution') {
          mainText = `${lead} Avoid overloading your schedule or rushing — workable for measured steps (${zodiacHint}).`;
        } else {
          mainText = `${lead} Favorable for tasks supported by ${zodiacHint}.`;
        }
        break;
      }
    }

    return {
      mainLabel: '',
      mainText,
      backdropLabel,
      backdropText,
      skyBackdrop
    };
  }

  let mainText = '';
  switch (baseLang) {
    case 'ru': {
      const roleBit = roleTitle ? `, формат дня — ${uncapitalizeFirst(roleTitle)}` : '';
      const courseSentence = `Основной курс дня — ${uncapitalizeFirst(phaseTitle)} (день ${dayInPhase} из ${totalDays}${roleBit}): опирайтесь на ${uncapitalizeFirst(profileTitle)} и ${getRuAccusativePhrase(ageTitle)}.`;
      let guidanceSentence = '';

      if (phaseKey === 'phase_minimum') {
        guidanceSentence = 'Лучше воздержаться от новых стартов, крупных обязательств и импульсивных решений.';
      } else if (phaseKey === 'phase_decline') {
        guidanceSentence = hasWarning
          ? 'Лучше воздержаться от споров, спешки и запуска новых проектов — сосредоточьтесь на завершении текущих дел.'
          : 'Лучше воздержаться от запуска новых проектов, лишних обещаний и резкой смены планов — сделайте упор на завершение текущих дел.';
      } else if (phaseKey === 'phase_rise') {
        guidanceSentence = hasWarning
          ? 'Стоит воздержаться от распыления и непроверенных обещаний — сделайте упор на пошаговое планирование и проверку деталей.'
          : 'Благоприятно сделать упор на пошаговое планирование, сбор данных и спокойную подготовку к запуску.';
      } else {
        guidanceSentence = hasWarning
          ? 'Стоит воздержаться от резкости и поспешных конфликтов — направьте ресурс на ключевые переговоры и сложные задачи.'
          : 'Благоприятно направить высокий ресурс на ключевые переговоры, запуск важных проектов и ответственные решения.';
      }

      mainText = `${courseSentence} ${guidanceSentence}`;
      break;
    }
    case 'es': {
      const roleBit = roleTitle ? `, formato de hoy: ${roleTitle.toLowerCase()}` : '';
      const courseSentence = `El rumbo principal de hoy es ${phaseTitle.toLowerCase()} (día ${dayInPhase} de ${totalDays}${roleBit}): apóyate en ${profileTitle.toLowerCase()} y ${ageTitle.toLowerCase()}.`;
      let guidanceSentence = '';

      if (phaseKey === 'phase_minimum') {
        guidanceSentence = 'Mejor abstenerse de nuevos comienzos, grandes compromisos y decisiones impulsivas.';
      } else if (phaseKey === 'phase_decline') {
        guidanceSentence = hasWarning
          ? 'Mejor abstenerse de discusiones, prisas y nuevos proyectos — concéntrate en cerrar las tareas en curso.'
          : 'Mejor abstenerse de lanzar nuevos proyectos, promesas innecesarias y cambios bruscos — prioriza cerrar lo iniciado.';
      } else if (phaseKey === 'phase_rise') {
        guidanceSentence = hasWarning
          ? 'Conviene abstenerse de dispersarse o prometer sin verificar — enfócate en planificar paso a paso y revisar detalles.'
          : 'Favorable para enfocarse en planificar paso a paso, reunir datos y preparar lanzamientos con calma.';
      } else {
        guidanceSentence = hasWarning
          ? 'Conviene evitar la brusquedad y conflictos apresurados — dirige tu recurso a negociaciones clave y tareas exigentes.'
          : 'Favorable para dirigir tu energía alta a negociaciones clave, lanzamientos importantes y decisiones firmes.';
      }

      mainText = `${courseSentence} ${guidanceSentence}`;
      break;
    }
    case 'de': {
      const roleBit = roleTitle ? `, Tagesmodus: ${roleTitle}` : '';
      const courseSentence = `Der heutige Hauptkurs ist ${phaseTitle} (Tag ${dayInPhase} von ${totalDays}${roleBit}): stützen Sie sich auf ${profileTitle} und ${ageTitle}.`;
      let guidanceSentence = '';

      if (phaseKey === 'phase_minimum') {
        guidanceSentence = 'Besser zurückhalten bei Neustarts, großen Verpflichtungen und impulsiven Entscheidungen.';
      } else if (phaseKey === 'phase_decline') {
        guidanceSentence = hasWarning
          ? 'Besser zurückhalten bei Debatten, Hektik und neuen Projekten — konzentrieren Sie sich auf den Abschluss laufender Aufgaben.'
          : 'Besser zurückhalten bei neuen Projektstarts, unnötigen Zusagen und abrupten Wechseln — setzen Sie auf den Abschluss laufender Aufgaben.';
      } else if (phaseKey === 'phase_rise') {
        guidanceSentence = hasWarning
          ? 'Vermeiden Sie Verzettelung und ungeprüfte Zusagen — setzen Sie auf schrittweise Planung und Detailprüfung.'
          : 'Günstig für den Fokus auf schrittweise Planung, Datensammlung und ruhige Startvorbereitung.';
      } else {
        guidanceSentence = hasWarning
          ? 'Vermeiden Sie Schärfe und vorschnelle Konflikte — lenken Sie Ihre Energie auf Schlüsselgespräche und komplexe Aufgaben.'
          : 'Günstig, um hohe Energie in Schlüsselgespräche, wichtige Projektstarts und klare Entscheidungen zu lenken.';
      }

      mainText = `${courseSentence} ${guidanceSentence}`;
      break;
    }
    case 'fr': {
      const roleBit = roleTitle ? `, format du jour : ${roleTitle.toLowerCase()}` : '';
      const courseSentence = `Le cap principal du jour est ${phaseTitle.toLowerCase()} (jour ${dayInPhase} sur ${totalDays}${roleBit}) : appuyez-vous sur ${profileTitle.toLowerCase()} et ${ageTitle.toLowerCase()}.`;
      let guidanceSentence = '';

      if (phaseKey === 'phase_minimum') {
        guidanceSentence = "Mieux vaut s'abstenir de nouveaux départs, de gros engagements et de décisions impulsives.";
      } else if (phaseKey === 'phase_decline') {
        guidanceSentence = hasWarning
          ? "Mieux vaut s'abstenir de débats, de précipitation et de nouveaux projets — concentrez-vous sur la clôture des dossiers en cours."
          : "Mieux vaut s'abstenir de lancer de nouveaux projets, de promesses superflues et de virages brusques — misez sur la clôture des dossiers en cours.";
      } else if (phaseKey === 'phase_rise') {
        guidanceSentence = hasWarning
          ? "Mieux vaut éviter la dispersion et les promesses non vérifiées — misez sur la planification par étapes et la vérification des détails."
          : "Favorable pour miser sur la planification par étapes, la collecte d'informations et une préparation posée.";
      } else {
        guidanceSentence = hasWarning
          ? "Évitez la brusquerie et les conflits précipités — canalisez votre énergie vers les négociations clés et les tâches exigeantes."
          : 'Favorable pour orienter votre pleine énergie vers les négociations clés, les lancements majeurs et les décisions nettes.';
      }

      mainText = `${courseSentence} ${guidanceSentence}`;
      break;
    }
    default: {
      const roleBit = roleTitle ? `, daily mode: ${roleTitle.toLowerCase()}` : '';
      const courseSentence = `Today's core course is ${phaseTitle.toLowerCase()} (day ${dayInPhase} of ${totalDays}${roleBit}): lean on ${profileTitle.toLowerCase()} and ${ageTitle.toLowerCase()}.`;
      let guidanceSentence = '';

      if (phaseKey === 'phase_minimum') {
        guidanceSentence = 'Best to refrain from new launches, major commitments, and impulsive decisions.';
      } else if (phaseKey === 'phase_decline') {
        guidanceSentence = hasWarning
          ? 'Best to refrain from disputes, rushing, and new projects — focus on finishing ongoing tasks.'
          : 'Best to refrain from launching new projects, extra commitments, and abrupt changes — focus on finishing ongoing work.';
      } else if (phaseKey === 'phase_rise') {
        guidanceSentence = hasWarning
          ? 'Avoid scattering focus or making unverified promises — lean into step-by-step planning and checking details.'
          : 'Favorable to focus on step-by-step planning, gathering data, and calm launch preparation.';
      } else {
        guidanceSentence = hasWarning
          ? 'Avoid harshness and hasty conflicts — channel high resources into key negotiations and demanding tasks.'
          : 'Favorable to channel high resources into key negotiations, major project launches, and decisive action.';
      }

      mainText = `${courseSentence} ${guidanceSentence}`;
      break;
    }
  }

  return {
    mainLabel: resourceLabel,
    mainText,
    backdropLabel,
    backdropText,
    skyBackdrop
  };
}

function formatUntilTimeSuffix(baseLang, timeStr) {
  if (!timeStr) return '';
  switch (baseLang) {
    case 'ru': return ` (до ${timeStr})`;
    case 'es': return ` (hasta las ${timeStr})`;
    case 'de': return ` (bis ${timeStr})`;
    case 'fr': return ` (jusqu'à ${timeStr})`;
    default: return ` (until ${timeStr})`;
  }
}

function formatDayIngressFocus(baseLang, canonicalSign, signName, hintText, timeStr) {
  const ruInto = getRuIntoZodiacPhrase(canonicalSign, signName);
  switch (baseLang) {
    case 'ru': return `С ${timeStr} Луна переходит ${ruInto}: ${hintText}.`;
    case 'es': return `Desde las ${timeStr}, la Luna pasa a ${signName}: ${hintText}.`;
    case 'de': return `Ab ${timeStr} wechselt der Mond nach ${signName}: ${hintText}.`;
    case 'fr': return `À partir de ${timeStr}, la Lune passe en ${signName} : ${hintText}.`;
    default: return `From ${timeStr}, the Moon enters ${signName}: ${hintText}.`;
  }
}

function formatSignShiftNote(baseLang, canonicalSign, signName, slot, ingressTimeStr = '') {
  const ruInto = getRuIntoZodiacPhrase(canonicalSign, signName);
  const ruSign = getRuZodiacGenitive(canonicalSign, signName);
  if (ingressTimeStr) {
    switch (baseLang) {
      case 'ru': return `С ${ingressTimeStr} Луна переходит ${ruInto}.`;
      case 'es': return `Desde las ${ingressTimeStr}, la Luna pasa a ${signName}.`;
      case 'de': return `Ab ${ingressTimeStr} wechselt der Mond nach ${signName}.`;
      case 'fr': return `À partir de ${ingressTimeStr}, la Lune passe en ${signName}.`;
      default: return `From ${ingressTimeStr}, the Moon enters ${signName}.`;
    }
  }
  switch (baseLang) {
    case 'ru':
      return slot === 'evening'
        ? `К вечеру фон смещается в сторону знака ${ruSign}.`
        : `В середине дня фокус смещается в сторону знака ${ruSign}.`;
    case 'es':
      return slot === 'evening'
        ? `Hacia la noche el tono cambia hacia ${signName}.`
        : `Al mediodía el enfoque cambia hacia ${signName}.`;
    case 'de':
      return slot === 'evening'
        ? `Am Abend wechselt die Stimmung ins Zeichen ${signName}.`
        : `Mittags verlagert sich der Fokus ins Zeichen ${signName}.`;
    case 'fr':
      return slot === 'evening'
        ? `En soirée, l'ambiance bascule vers ${signName}.`
        : `En milieu de journée, le focus passe en ${signName}.`;
    default:
      return slot === 'evening'
        ? `By evening, the lunar tone shifts toward ${signName}.`
        : `By midday, the lunar focus shifts toward ${signName}.`;
  }
}

function ensureSentence(str) {
  const s = String(str || '').trim();
  if (!s) return '';
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

function buildSlotCardsData(baseLang, ctx) {
  const {
    labels,
    isPersonal,
    phaseKey,
    phaseVariantLine,
    phaseDayNote,
    roleTone,
    bridgeText,
    edgeDetail,
    bgDetail,
    canonicalSign,
    signName,
    zodiacHint,
    dayZodiacHint,
    ingressInfo,
    morningCanonicalSign,
    dayCanonicalSign,
    eveningCanonicalSign,
    morningSignName,
    daySignName,
    eveningSignName,
    signShiftedDay,
    signShiftedEvening,
    windowCues,
    detailedTrendLabel,
    activeLunarDay,
    lunarDayFullLabel,
    firstDay,
    secondDay,
    transitionTimeStr,
    tips
  } = ctx;

  const bridgePrefix = bridgeText ? `${bridgeText} ` : '';
  const ingressTime = ingressInfo?.timeStr || '';

  // 1. Morning text (uses L0 phaseVariant/phaseDayNote + harmonized L1 roleTone + L2 morning focus cue + morning lifestyle tip)
  let morningText = '';
  const morningCue = ensureSentence(windowCues?.morning);
  if (isPersonal) {
    morningText = [phaseVariantLine || phaseDayNote, roleTone, morningCue, tips.morning].filter(Boolean).join(' ');
  } else {
    const mSign = morningSignName || signName;
    const mCanonical = morningCanonicalSign || canonicalSign;
    const untilSuffix = signShiftedDay && ingressTime ? formatUntilTimeSuffix(baseLang, ingressTime) : '';
    const guestMorningByLang = {
      ru: `Утренний ориентир задаёт ${uncapitalizeFirst(detailedTrendLabel)} ${getRuInZodiacPhrase(mCanonical, mSign)}${untilSuffix}.`,
      es: `La mañana queda marcada por ${uncapitalizeFirst(detailedTrendLabel)} en ${mSign}${untilSuffix}.`,
      de: `Den Morgen prägt die Phase ${detailedTrendLabel} in ${mSign}${untilSuffix}.`,
      fr: `La matinée est guidée par ${uncapitalizeFirst(detailedTrendLabel)} en ${mSign}${untilSuffix}.`,
      en: `The morning tone is set by ${uncapitalizeFirst(detailedTrendLabel)} in ${mSign}${untilSuffix}.`
    };
    morningText = [guestMorningByLang[baseLang] || guestMorningByLang.en, morningCue, tips.morning].filter(Boolean).join(' ');
  }

  // 2. Day text (primary fast/baseline edge + bridged weekly background + intraday day shift note + L2 day focus cue + day tip)
  let dayTactics = '';
  let dayShiftNote = '';
  if (isPersonal && edgeDetail) {
    const aspectLine = `${edgeDetail.actorTitle} — ${uncapitalizeFirst(edgeDetail.maneuverTitle)}. ${edgeDetail.scenarioAdvice} ${edgeDetail.dynamicText}`.trim();
    let bgLine = '';
    if (bgDetail) {
      const bgLead = formatWeeklyBackgroundLead(baseLang, labels, bgDetail, edgeDetail);
      const bgSentence = `${bgDetail.actorTitle} — ${uncapitalizeFirst(bgDetail.maneuverTitle)}: ${uncapitalizeFirst(bgDetail.advice)}`;
      bgLine = `${bgLead}: ${bgSentence}`;
    }
    dayTactics = `${bridgePrefix}${aspectLine}${bgLine ? ` ${bgLine}` : ''}`.trim();
    dayShiftNote = signShiftedDay
      ? formatSignShiftNote(baseLang, dayCanonicalSign || canonicalSign, daySignName, 'day', ingressTime)
      : '';
  } else {
    const dCanonical = dayCanonicalSign || canonicalSign;
    const dSignName = daySignName || signName;
    const dHint = dayZodiacHint || zodiacHint;
    if (signShiftedDay && ingressTime) {
      dayTactics = `${bridgePrefix}${formatDayIngressFocus(baseLang, dCanonical, dSignName, dHint, ingressTime)}`.trim();
    } else {
      const dRuGen = getRuZodiacGenitive(dCanonical, dSignName);
      const signFocusByLang = {
        ru: `Фокус знака ${dRuGen}: ${dHint}.`,
        es: `Enfoque lunar en ${dSignName}: ${dHint}.`,
        de: `Fokus im Zeichen ${dSignName}: ${dHint}.`,
        fr: `Focus de la Lune en ${dSignName} : ${dHint}.`,
        en: `Moon focus in ${dSignName}: ${dHint}.`
      };
      dayTactics = `${bridgePrefix}${signFocusByLang[baseLang] || signFocusByLang.en}`.trim();
      dayShiftNote = signShiftedDay
        ? formatSignShiftNote(baseLang, dCanonical, dSignName, 'day', ingressTime)
        : '';
    }
  }
  const dayCue = ensureSentence(windowCues?.day);
  const dayText = [dayTactics, dayShiftNote, dayCue, tips.day].filter(Boolean).join(' ');

  // 3. Evening text (strictly evening closing guidance, evening sign/lunar transition only if >= 18:00, L2 evening cue, evening tip)
  const transitionHour = transitionTimeStr ? Number(String(transitionTimeStr).split(':')[0]) : NaN;
  const isEveningTransition = firstDay !== secondDay && Number.isFinite(transitionHour) && transitionHour >= 18;
  const transitionNoteByLang = {
    ru: `Смена лунных суток — вечером в ${transitionTimeStr}.`,
    es: `El cambio de día lunar será esta tarde a las ${transitionTimeStr}.`,
    de: `Der Wechsel des Mondtags erfolgt abends um ${transitionTimeStr}.`,
    fr: `Le changement de jour lunaire aura lieu ce soir à ${transitionTimeStr}.`,
    en: `Lunar day transitions this evening at ${transitionTimeStr}.`
  };
  const wrapLine = buildEveningWrapLine(baseLang, {
    isPersonal,
    phaseKey,
    activeLunarDay,
    lunarDayFullLabel
  });
  const transLine = isEveningTransition ? (transitionNoteByLang[baseLang] || transitionNoteByLang.en) : '';
  const eveningShiftNote = signShiftedEvening
    ? formatSignShiftNote(baseLang, eveningCanonicalSign || canonicalSign, eveningSignName, 'evening', ingressTime)
    : '';
  const eveningCue = ensureSentence(windowCues?.evening);
  const eveningText = [wrapLine, eveningShiftNote, transLine, eveningCue, tips.evening].filter(Boolean).join(' ');

  return [
    { slot: 'morning', title: labels.slot_morning_title, text: morningText },
    { slot: 'day', title: labels.slot_day_title, text: dayText },
    { slot: 'evening', title: labels.slot_evening_title, text: eveningText }
  ];
}

function sumHorizonSegmentsHours(segments) {
  if (!Array.isArray(segments) || !segments.length) return 0;
  return segments.reduce((acc, seg) => {
    if (!Array.isArray(seg) || seg.length < 2) return acc;
    return acc + Math.max(0, Number(seg[1]) - Number(seg[0]));
  }, 0);
}

function formatDurationHMM(totalMinutes) {
  const clamped = Math.max(0, Math.min(1440, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

const SPEEDOMETER_ORDER = ['phase_minimum', 'phase_rise', 'phase_peak', 'phase_decline'];
const SPEEDOMETER_WORD_KEYS = {
  phase_minimum: 'speedometer_minimum',
  phase_rise: 'speedometer_rise',
  phase_peak: 'speedometer_peak',
  phase_decline: 'speedometer_decline'
};

function getLunarPersonalPhaseProgress(personal) {
  if (!personal) return 0.5;
  const pp = Number(personal.personalPhase) || 0;
  if (personal.phaseKey === 'phase_peak') {
    const elapsed = pp >= 25.8 ? pp - 25.8 : pp + (29.530588853 - 25.8);
    return Math.max(0, Math.min(1, elapsed / (29.530588853 - 25.8 + 3.7)));
  }
  if (personal.phaseKey === 'phase_decline') {
    return Math.max(0, Math.min(1, (pp - 3.7) / 7.4));
  }
  if (personal.phaseKey === 'phase_minimum') {
    return Math.max(0, Math.min(1, (pp - 11.1) / 7.4));
  }
  return Math.max(0, Math.min(1, (pp - 18.5) / 7.3));
}

function renderPersonalSpeedometer(el, phaseKey, progressInPhase, labels, tooltip, roleShortTitle = '') {
  const segIdx = Math.max(0, SPEEDOMETER_ORDER.indexOf(phaseKey));
  const prog = Math.max(0, Math.min(1, Number.isFinite(progressInPhase) ? progressInPhase : 0.5));
  const cx = 17;
  const cy = 17.5;
  const rArc = 12.5;
  const rNeedle = 10.5;
  const segs = SPEEDOMETER_ORDER.map((k, i) => {
    const a1 = Math.PI - (i * Math.PI) / 4 - 0.05;
    const a2 = Math.PI - ((i + 1) * Math.PI) / 4 + 0.05;
    const x1 = (cx + rArc * Math.cos(a1)).toFixed(2);
    const y1 = (cy - rArc * Math.sin(a1)).toFixed(2);
    const x2 = (cx + rArc * Math.cos(a2)).toFixed(2);
    const y2 = (cy - rArc * Math.sin(a2)).toFixed(2);
    const isActive = i === segIdx;
    return `<path d="M ${x1} ${y1} A ${rArc} ${rArc} 0 0 1 ${x2} ${y2}" fill="none" stroke="currentColor" stroke-width="${isActive ? '3.4' : '2.8'}" stroke-linecap="butt" opacity="${isActive ? '0.96' : '0.32'}"/>`;
  }).join('');
  const theta = Math.PI - (segIdx + prog) * (Math.PI / 4);
  const nx = (cx + rNeedle * Math.cos(theta)).toFixed(2);
  const ny = (cy - rNeedle * Math.sin(theta)).toFixed(2);
  const wordKey = SPEEDOMETER_WORD_KEYS[phaseKey] || 'speedometer_rise';
  const phaseWord = labels[wordKey] || '';
  const wordSpan = document.createElement('span');
  wordSpan.className = 'hero-personal-phase-word';
  wordSpan.textContent = [phaseWord, roleShortTitle].filter(Boolean).join(' · ');
  el.innerHTML = '';
  el.insertAdjacentHTML(
    'beforeend',
    `<svg class="hero-speedometer-svg" viewBox="0 0 34 20" aria-hidden="true">${segs}<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="1.9" fill="currentColor"/></svg>`
  );
  el.appendChild(wordSpan);
  el.title = tooltip;
  el.setAttribute('aria-label', tooltip);
  el.classList.remove('hidden');
}

function formatZodiacMetaLine(dict, canonicalSign) {
  const meta = ZODIAC_META[canonicalSign];
  if (!meta) return '';
  const elem = dict.zodiac_elements?.[meta.elementKey] || '';
  const planet = dict.zodiac_planets?.[meta.planetKey] || '';
  return [elem, planet].filter(Boolean).map(p => `· ${p}`).join(' ');
}

function getNextSunEventSuffix(sunHorizon, nowMins, labels) {
  const parseHM = (str) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || '').trim());
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  const riseM = parseHM(sunHorizon?.sunriseStr);
  const setM = parseHM(sunHorizon?.sunsetStr);
  const riseWord = capitalizeFirst(labels.horizon_rise_short || 'восход');
  const setWord = capitalizeFirst(labels.horizon_set_short || 'заход');
  if (riseM !== null && nowMins <= riseM) return ` ${riseWord}`;
  if (setM !== null && nowMins <= setM) return ` ${setWord}`;
  return '';
}

function formatLunarHeroTrendTooltip(dict, summary, detailedTrendLabel) {
  const baseLang = String(dict?.meta?.lang || 'ru-RU').split(/[-_]/)[0] || 'ru';
  const info = summary?.phaseInfo || {};
  const pDay = Number(info.phaseDayNum) || 0;
  const lunarDay = Number(summary?.activeLunarDay) || 1;
  const trend = info.trend;
  const detailed = info.detailedTrend;

  if (baseLang === 'ru') {
    const lunarPart = `${lunarDay}-е лунные сутки`;
    if (detailed === 'new_moon') return `Новолуние · ${lunarPart}`;
    if (detailed === 'full_moon') return `Полнолуние · ${lunarPart}`;
    const verb = trend === 'waning' ? 'Убывает' : 'Растёт';
    if (detailed === 'first_quarter' || detailed === 'last_quarter') {
      return pDay > 0
        ? `${detailedTrendLabel} · ${verb.toLowerCase()} ${pDay}-й день (${lunarPart})`
        : `${detailedTrendLabel} · ${lunarPart}`;
    }
    return pDay > 0 ? `${verb} · ${pDay}-й день (${lunarPart})` : `${verb} · ${lunarPart}`;
  }
  if (baseLang === 'es') {
    const lunarPart = `día lunar ${lunarDay}`;
    if (detailed === 'new_moon' || detailed === 'full_moon') return `${detailedTrendLabel} · ${lunarPart}`;
    const verb = trend === 'waning' ? 'Mengua' : 'Crece';
    return pDay > 0 ? `${verb} · día ${pDay} (${lunarPart})` : `${detailedTrendLabel} · ${lunarPart}`;
  }
  if (baseLang === 'de') {
    const lunarPart = `${lunarDay}. Mondtag`;
    if (detailed === 'new_moon' || detailed === 'full_moon') return `${detailedTrendLabel} · ${lunarPart}`;
    const verb = trend === 'waning' ? 'Abnehmend' : 'Zunehmend';
    return pDay > 0 ? `${verb} · Tag ${pDay} (${lunarPart})` : `${detailedTrendLabel} · ${lunarPart}`;
  }
  if (baseLang === 'fr') {
    const lunarPart = `${lunarDay}ᵉ jour lunaire`;
    if (detailed === 'new_moon' || detailed === 'full_moon') return `${detailedTrendLabel} · ${lunarPart}`;
    const verb = trend === 'waning' ? 'Décroissante' : 'Croissante';
    return pDay > 0 ? `${verb} · jour ${pDay} (${lunarPart})` : `${detailedTrendLabel} · ${lunarPart}`;
  }
  const lunarPart = `Lunar day ${lunarDay}`;
  if (detailed === 'new_moon' || detailed === 'full_moon') return `${detailedTrendLabel} · ${lunarPart}`;
  const verb = trend === 'waning' ? 'Waning' : 'Waxing';
  return pDay > 0 ? `${verb} · day ${pDay} (${lunarPart})` : `${detailedTrendLabel} · ${lunarPart}`;
}

function renderHeroLightBar({ isSolarMode, isToday, now, sunHorizon, dict, labels }) {
  const barEl = document.getElementById('hero-light-gradient');
  const cursorEl = document.getElementById('hero-light-cursor');
  const cursorLabelEl = document.getElementById('hero-light-cursor-label');
  const markersEl = document.getElementById('hero-light-markers');
  if (!barEl || !cursorEl || !cursorLabelEl || !markersEl) return;

  const body = isSolarMode ? 'sun' : 'moon';
  const gradInfo = buildIlluminationGradient(selectedDate, body);
  barEl.style.background = gradInfo.gradientCss;
  const barTitle = labels.light_bar_title || 'Освещённость 24 ч';
  barEl.title = barTitle;
  barEl.setAttribute('aria-label', barTitle);

  if (isToday) {
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const pct = Math.max(0, Math.min(100, (nowMins / 1440) * 100));
    cursorEl.style.left = `${pct.toFixed(2)}%`;
    cursorEl.classList.remove('hidden');
    const eventSuffix = isSolarMode ? getNextSunEventSuffix(sunHorizon, nowMins, labels) : '';
    cursorLabelEl.textContent = `${formatHM(now)}${eventSuffix}`;
    cursorLabelEl.style.left = `${Math.max(10, Math.min(88, pct)).toFixed(2)}%`;
    cursorLabelEl.classList.remove('hidden');
  } else {
    cursorEl.classList.add('hidden');
    cursorLabelEl.classList.add('hidden');
  }

  markersEl.innerHTML = '';
  const selectedIso = toISODate(selectedDate);
  const bodyAlarms = appState.reminders.filter(
    r => r && r.mode === 'light_alt' && (r.lightBody || 'sun') === body
  );
  bodyAlarms.forEach(rem => {
    let mins = null;
    if (
      rem.sourceDateISO === selectedIso &&
      typeof rem.barMinuteOfDay === 'number' &&
      Number.isFinite(rem.barMinuteOfDay)
    ) {
      mins = rem.barMinuteOfDay;
    } else if (rem.nextTriggerAt && isSameCalendarDay(new Date(rem.nextTriggerAt), selectedDate)) {
      const trigDt = new Date(rem.nextTriggerAt);
      mins = trigDt.getHours() * 60 + trigDt.getMinutes();
    } else if (rem.trackAltitude !== false && Number.isFinite(Number(rem.targetAltDeg))) {
      const dayCross = findDayCrossingMinuteForLightAlt(
        selectedDate,
        rem.lightBody === 'moon' ? 'moon' : 'sun',
        Number(rem.targetAltDeg),
        rem.lightBranch === 'up' ? 'up' : 'down'
      );
      if (dayCross.found) {
        mins = dayCross.minuteOfDay;
      }
    }
    if (mins === null) {
      mins =
        typeof rem.barMinuteOfDay === 'number' && Number.isFinite(rem.barMinuteOfDay)
          ? rem.barMinuteOfDay
          : typeof rem.timeMinutes === 'number' && Number.isFinite(rem.timeMinutes)
          ? rem.timeMinutes
          : 720;
    }
    const pct = Math.max(2, Math.min(98, (mins / 1440) * 100));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hero-light-marker${rem.enabled === false ? ' is-disabled' : ''}`;
    btn.style.left = `${pct.toFixed(2)}%`;
    if (rem.enabled === false) {
      btn.style.opacity = '0.45';
    }
    const metaText = getReminderMetaText(rem, labels, dict);
    btn.title = `${metaText} — ${labels.btn_delete || 'Удалить'}`;
    btn.setAttribute('aria-label', btn.title);
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (editingReminderId === rem.id) {
        editingReminderId = null;
        const formEl = document.getElementById('reminder-form');
        if (formEl) formEl.classList.add('hidden');
      }
      appState.reminders = appState.reminders.filter(item => item.id !== rem.id);
      await extBridge.saveState({ reminders: appState.reminders });
      renderUI();
    });
    markersEl.appendChild(btn);
  });
}

function renderDictTabsBar(primaryDict) {
  const bar = document.getElementById('dict-tabs-bar');
  if (!bar) return;
  const addons = getEnabledAddonDictionaries();
  if (!addons.length) {
    bar.innerHTML = '';
    bar.classList.add('hidden');
    return;
  }

  const todayCtx = getTodayContextDictionary();
  const labels = getUILabels(primaryDict);
  const primaryInfo = getPrimaryDictionaryInfo();
  bar.innerHTML = '';

  const mkTab = (id, titleText, isActive) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dict-tab-btn${isActive ? ' active' : ''}`;
    btn.dataset.dictTab = id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(isActive));
    btn.textContent = titleText;
    return btn;
  };

  bar.appendChild(
    mkTab('primary', primaryInfo.dict.meta?.name || labels.app_title, todayCtx.id === 'primary')
  );
  addons.forEach(addon => {
    bar.appendChild(
      mkTab(addon.id, addon.data?.meta?.name || addon.id, todayCtx.id === addon.id)
    );
  });
  bar.classList.remove('hidden');
}

function renderHeroAndToday(primaryDict) {
  renderDictTabsBar(primaryDict);
  const todayCtx = getTodayContextDictionary();
  const dict = todayCtx.dict;
  const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
  const labels = getUILabels(dict);
  const lang = dict.meta?.lang || 'ru-RU';
  const baseLang = lang.toLowerCase().split(/[-_]/)[0];
  const now = new Date();
  const todayStart = startOfDay(now);
  const selectedStart = startOfDay(selectedDate);
  const isToday = selectedStart.getTime() === todayStart.getTime();
  const isPastDate = selectedStart.getTime() < todayStart.getTime();
  const refMoment = isToday
    ? now
    : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 21, 0, 0, 0);
  const bgMoment = isToday
    ? now
    : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), now.getHours(), now.getMinutes(), 0, 0);

  let summary;
  let personal;
  if (isToday) {
    summary = getCalendarDayLunarSummary(selectedDate, refMoment);
    personal = effBirthDate
      ? computePersonalState(effBirthDate, selectedDate, refMoment, appState.birthTime)
      : null;
  } else {
    const cachedDay = getCachedTimelineDayData(selectedDate, effBirthDate);
    summary = cachedDay.summary;
    personal = cachedDay.personal;
  }

  const isSolarMode = appState.heroMode === 'solar';
  const personalSolar = isSolarMode && effBirthDate
    ? computePersonalSolarState(effBirthDate, refMoment, appState.birthTime)
    : null;

  // Hero container background + time-of-day radial vignette
  const heroCard = document.getElementById('hero-card');
  const sunSkyForBg = getBodySkyPosition(toJulianDay(bgMoment), 'sun');
  const altDeg = sunSkyForBg.altDeg;
  let bgHex;
  let centerHex;
  let midHex;
  let edgeHex;
  if (appState.showPhaseColors === false) {
    const jdNow = toJulianDay(bgMoment);
    const altNext = getBodySkyPosition(jdNow + 1 / 144, 'sun').altDeg;
    const isMorning = altNext >= altDeg;
    if (altDeg <= -18) {
      bgHex = '#0c1630';
      centerHex = '#162752';
      midHex = '#0e1a38';
      edgeHex = '#050a17';
    } else if (altDeg <= -8) {
      const t = (altDeg + 18) / 10;
      bgHex = blendHexColor('#0c1630', '#18366b', t);
      centerHex = shadeHexColor(bgHex, 0.16);
      midHex = bgHex;
      edgeHex = shadeHexColor(bgHex, -0.34);
    } else if (altDeg <= -2) {
      const t = (altDeg + 8) / 6;
      const horizonWarm = isMorning ? '#8a4838' : '#963e2c';
      bgHex = blendHexColor('#18366b', '#23528f', t);
      centerHex = shadeHexColor(bgHex, 0.12);
      edgeHex = blendHexColor('#102347', horizonWarm, t * 0.85);
      midHex = blendHexColor(bgHex, edgeHex, 0.28);
    } else if (altDeg <= 5) {
      const t = (altDeg + 2) / 7;
      bgHex = isMorning
        ? blendHexColor('#a6441d', '#9e6914', t)
        : blendHexColor('#ad401b', '#a36514', t);
      const upperSky = blendHexColor('#23528f', '#2567a6', t);
      centerHex = shadeHexColor(bgHex, 0.14);
      midHex = blendHexColor(bgHex, upperSky, 0.28);
      edgeHex = blendHexColor(shadeHexColor(bgHex, -0.24), upperSky, 0.42);
    } else if (altDeg <= 14) {
      const t = (altDeg - 5) / 9;
      bgHex = blendHexColor('#9e6914', '#226cb5', t);
      centerHex = shadeHexColor(bgHex, 0.14);
      midHex = bgHex;
      edgeHex = shadeHexColor(bgHex, -0.26);
    } else {
      const highT = Math.min(1, (altDeg - 14) / 26);
      bgHex = blendHexColor('#226cb5', '#1d75c9', highT);
      centerHex = shadeHexColor(bgHex, 0.16);
      midHex = bgHex;
      edgeHex = shadeHexColor(bgHex, -0.26);
    }
  } else {
    bgHex = isSolarMode
      ? (personalSolar ? personalSolar.headerColor : PHASE_COLORS.neutral)
      : (personal ? personal.headerColor : PHASE_COLORS.neutral);
    const altT = Math.max(0, Math.min(1, (14 - altDeg) / 29));
    const nightFactor = altT * altT * (3 - 2 * altT);
    const twilightFactor = Math.max(0, 1 - Math.abs(altDeg - 1) / 11);
    centerHex = shadeHexColor(bgHex, 0.14 - 0.08 * nightFactor);
    midHex = shadeHexColor(bgHex, -0.02 - 0.06 * nightFactor);
    edgeHex = shadeHexColor(bgHex, -(0.22 + 0.44 * nightFactor));
    if (twilightFactor > 0.01) {
      edgeHex = blendHexColor(edgeHex, '#3a1f32', 0.22 * twilightFactor);
    }
    if (nightFactor > 0.01) {
      edgeHex = blendHexColor(edgeHex, '#0c1224', 0.28 * nightFactor);
    }
  }
  heroCard.style.backgroundColor = bgHex;
  heroCard.style.backgroundImage = `radial-gradient(ellipse 88% 98% at 42% 46%, ${centerHex} 0%, ${midHex} 50%, ${edgeHex} 100%)`;
  heroCard.classList.toggle('is-solar-mode', isSolarMode);
  heroCard.classList.toggle('has-active-alarm', Boolean(appState.activeAlarm));
  document.documentElement.style.setProperty('--hero-bg', bgHex);

  // Active alarm bell indicator
  const alarmBtn = document.getElementById('btn-active-alarm');
  if (appState.activeAlarm) {
    alarmBtn.classList.remove('hidden');
    alarmBtn.title = `${labels.hero_alarm_title}: ${appState.activeAlarm.text || labels.day_note_title}`;
    alarmBtn.setAttribute('aria-label', labels.hero_alarm_aria);
  } else {
    alarmBtn.classList.add('hidden');
    alarmBtn.title = labels.hero_alarm_title;
    alarmBtn.setAttribute('aria-label', labels.hero_alarm_aria);
  }

  const sign = summary.phaseInfo.zodiacSign;
  const signName = getLocalizedZodiacSign(dict, sign);
  const trendLabel = dict.moon_trends?.[summary.phaseInfo.trend] || '';
  const detailedTrendLabel =
    dict.moon_phase_names?.[summary.phaseInfo.detailedTrend] ||
    trendLabel ||
    labels.hero_trend_title;

  const moonCanvasEl = document.getElementById('moon-canvas');
  const celestialToggleEl = document.getElementById('hero-celestial-toggle');
  const illumEl = document.getElementById('hero-illumination');
  const trendEl = document.getElementById('hero-trend');
  const heroDayEl = document.getElementById('hero-day');
  const heroSupTopEl = document.getElementById('hero-sup-top');
  const heroZodiacMetaEl = document.getElementById('hero-zodiac-meta');
  const heroAgeUnitEl = document.getElementById('hero-age-unit');
  const slotFirstEl = document.getElementById('hero-lunar-slot-first');
  const slotSecondEl = document.getElementById('hero-lunar-slot-second');
  const bottomSlashEl = document.getElementById('hero-bottom-slash');
  const firstNumEl = document.getElementById('hero-lunar-first');
  const secondNumEl = document.getElementById('hero-lunar-second');
  const firstTimeEl = document.getElementById('hero-lunar-first-time');
  const secondTimeEl = document.getElementById('hero-lunar-second-time');
  const riseWrapEl = document.getElementById('hero-rise-wrap');
  const transitWrapEl = document.getElementById('hero-transit-wrap');
  const setWrapEl = document.getElementById('hero-set-wrap');
  const polarStatusEl = document.getElementById('hero-polar-status');
  const transitLabelEl = document.getElementById('hero-transit-label');
  const sunTransitEl = document.getElementById('hero-sun-transit');
  const riseValEl = document.getElementById('hero-moonrise');
  const setValEl = document.getElementById('hero-moonset');
  const riseLabelEl = document.getElementById('hero-rise-label');
  const setLabelEl = document.getElementById('hero-set-label');

  let sunHorizonForBar = null;

  if (isSolarMode) {
    const sunHorizon = getHorizonDayDetails(refMoment);
    sunHorizonForBar = sunHorizon;
    const solarTrend = getSolarDayTrend(refMoment);
    const solarCycle = solarTrend.solarCycle;
    const dayHours = solarTrend.dayHours;
    const dayMins = Math.round(dayHours * 60);
    const nightMins = Math.max(0, 1440 - dayMins);
    const isPolarDay = solarTrend.isPolarDay;
    const isPolarNight = solarTrend.isPolarNight;

    renderSunCanvas(moonCanvasEl, sunSkyForBg, dayHours);
    if (celestialToggleEl) {
      celestialToggleEl.title = labels.hero_sun_aria || labels.hero_toggle_to_solar_title;
      celestialToggleEl.setAttribute('aria-label', labels.hero_sun_aria || labels.hero_moon_aria);
    }

    const daySharePct = (dayHours / 24) * 100;
    const deltaMin = solarTrend.deltaMinRounded;
    const minUnit = baseLang === 'ru' ? 'мин' : 'm';
    let solarTrendLabel = '';
    if (isPolarDay) {
      solarTrendLabel = labels.solar_trend_solstice_max || '';
    } else if (isPolarNight) {
      solarTrendLabel = labels.solar_trend_solstice_min || '';
    } else if (solarTrend.trendDir === 'growing') {
      const signVal = deltaMin > 0 ? `+${deltaMin}` : '+<1';
      solarTrendLabel = `${labels.solar_trend_growing || ''} (${signVal} ${minUnit})`.trim();
    } else {
      const signVal = deltaMin < 0 ? `${deltaMin}` : '-<1';
      solarTrendLabel = `${labels.solar_trend_shrinking || ''} (${signVal} ${minUnit})`.trim();
    }

    const eventName = solarCycle.eventType ? (labels[`solar_${solarCycle.eventType}`] || '') : '';
    const solarTooltip = [
      eventName ? `${eventName} (${solarCycle.solarPhaseDay} ${labels.solar_days_since_event || 'дн.'})` : '',
      solarTrendLabel
    ].filter(Boolean).join(' · ');

    trendEl.textContent = solarTrend.badgeText;
    trendEl.title = solarTooltip;
    trendEl.setAttribute('aria-label', solarTooltip);
    illumEl.textContent = `${daySharePct.toFixed(1)} %`;
    illumEl.title = `${labels.hero_solar_share_title || labels.hero_illumination_title} (${sunSkyForBg.altDeg.toFixed(1)}°)`;

    const sunZodiacCanonical = getZodiacSign(getSunPosition(toJulianDay(refMoment)).lon);
    heroDayEl.textContent = dayHours.toFixed(1);
    heroSupTopEl.textContent = getLocalizedZodiacSign(dict, sunZodiacCanonical);
    if (heroZodiacMetaEl) {
      heroZodiacMetaEl.textContent = formatZodiacMetaLine(dict, sunZodiacCanonical);
    }
    heroAgeUnitEl.textContent = labels.solar_day_unit || 'ч.';

    if (isPolarDay || isPolarNight) {
      bottomSlashEl.classList.add('hidden');
      slotSecondEl.classList.add('hidden');
      firstNumEl.textContent = isPolarDay ? '24:00' : '0:00';
      firstTimeEl.textContent = isPolarDay
        ? (labels.solar_day_short || 'день')
        : (labels.solar_polar_night_short || 'полярная ночь');
      slotFirstEl.classList.add('is-active');
      slotSecondEl.classList.remove('is-active');

      riseWrapEl.classList.add('hidden');
      transitWrapEl.classList.add('hidden');
      setWrapEl.classList.add('hidden');
      polarStatusEl.classList.remove('hidden');
      const polarTitle = isPolarDay
        ? (labels.solar_polar_day_label || 'Полярный день')
        : capitalizeFirst(labels.solar_polar_night_short || 'полярная ночь');
      polarStatusEl.textContent = `${polarTitle} · ${labels.horizon_culm_short || labels.solar_transit_label || 'юг'} ${sunHorizon.sunTransitStr || '--:--'}`;
    } else {
      bottomSlashEl.classList.add('hidden');
      slotSecondEl.classList.remove('hidden');
      firstNumEl.textContent = formatDurationHMM(dayMins);
      firstTimeEl.textContent = labels.solar_day_short || 'день';
      secondNumEl.textContent = formatDurationHMM(nightMins);
      secondTimeEl.textContent = labels.solar_night_short || 'ночь';

      const isSunUpNow = sunSkyForBg.altDeg > 0;
      slotFirstEl.classList.toggle('is-active', !isToday || isSunUpNow);
      slotSecondEl.classList.toggle('is-active', !isToday || !isSunUpNow);

      riseWrapEl.classList.remove('hidden');
      transitWrapEl.classList.remove('hidden');
      setWrapEl.classList.remove('hidden');
      polarStatusEl.classList.add('hidden');
      riseValEl.classList.remove('is-muted-note');
      setValEl.classList.remove('is-muted-note');
      if (riseLabelEl) riseLabelEl.classList.remove('hidden');
      if (setLabelEl) setLabelEl.classList.remove('hidden');
      riseValEl.textContent = sunHorizon.sunriseStr || '--:--';
      transitLabelEl.textContent = labels.horizon_culm_short || labels.solar_transit_label || 'юг';
      sunTransitEl.textContent = sunHorizon.sunTransitStr || '--:--';
      setValEl.textContent = sunHorizon.sunsetStr || '--:--';
    }
  } else {
    // Lunar Hero Mode
    renderMoonCanvas(moonCanvasEl, summary.phaseInfo);
    if (celestialToggleEl) {
      celestialToggleEl.title = labels.hero_toggle_to_solar_title || labels.hero_moon_aria;
      celestialToggleEl.setAttribute('aria-label', labels.hero_moon_aria);
    }

    illumEl.textContent = `${summary.phaseInfo.illuminationExact.toFixed(1)} %`;
    illumEl.title = labels.hero_illumination_title;

    heroDayEl.textContent = summary.phaseInfo.moonAge.toFixed(1);
    heroSupTopEl.textContent = signName;
    if (heroZodiacMetaEl) {
      heroZodiacMetaEl.textContent = formatZodiacMetaLine(dict, sign);
    }
    heroAgeUnitEl.textContent = labels.moon_age_unit;

    bottomSlashEl.classList.add('hidden');
    slotSecondEl.classList.remove('hidden');
    firstNumEl.textContent = String(summary.firstDay);
    secondNumEl.textContent = String(summary.secondDay);
    firstTimeEl.textContent = summary.firstDayStartTimeStr;
    secondTimeEl.textContent = summary.secondDayStartTimeStr;
    slotFirstEl.classList.toggle('is-active', summary.activeIndex === 0);
    slotSecondEl.classList.toggle('is-active', summary.activeIndex === 1);

    riseWrapEl.classList.remove('hidden');
    transitWrapEl.classList.remove('hidden');
    setWrapEl.classList.remove('hidden');
    polarStatusEl.classList.add('hidden');
    const hasMoonrise = Boolean(summary.moonriseStr && summary.moonriseStr !== '--:--');
    const hasMoonset = Boolean(summary.moonsetStr && summary.moonsetStr !== '--:--');
    if (hasMoonrise) {
      riseValEl.textContent = summary.moonriseStr;
      riseValEl.classList.remove('is-muted-note');
      if (riseLabelEl) riseLabelEl.classList.remove('hidden');
    } else {
      riseValEl.textContent = labels.hero_no_moonrise || 'без восхода';
      riseValEl.classList.add('is-muted-note');
      if (riseLabelEl) riseLabelEl.classList.add('hidden');
    }
    transitLabelEl.textContent = labels.horizon_culm_short || labels.solar_transit_label || 'юг';
    sunTransitEl.textContent = summary.moonTransitStr || '--:--';
    if (hasMoonset) {
      setValEl.textContent = summary.moonsetStr;
      setValEl.classList.remove('is-muted-note');
      if (setLabelEl) setLabelEl.classList.remove('hidden');
    } else {
      setValEl.textContent = labels.hero_no_moonset || 'без захода';
      setValEl.classList.add('is-muted-note');
      if (setLabelEl) setLabelEl.classList.add('hidden');
    }

    const lunarTrendTooltip = formatLunarHeroTrendTooltip(dict, summary, detailedTrendLabel);
    trendEl.textContent = `${summary.phaseInfo.phaseDayNum} ${summary.phaseInfo.trendGlyph}`;
    trendEl.title = lunarTrendTooltip;
    trendEl.setAttribute('aria-label', lunarTrendTooltip);
  }

  renderHeroLightBar({
    isSolarMode,
    isToday,
    now,
    sunHorizon: sunHorizonForBar,
    dict,
    labels
  });

  // Top-left personal rhythm speedometer (lunar phase in Moon mode, Personal Solar Return in Sun mode)
  const personalTrendEl = document.getElementById('hero-personal-trend');
  if (personalTrendEl) {
    const roleObj = personal?.roleKey ? dict.roles?.[personal.roleKey] : null;
    const roleShortTitle = roleObj?.short_title || roleObj?.title || '';
    const roleFullTitle = roleObj?.title || '';
    if (isSolarMode) {
      if (personalSolar) {
        const srTitleMap = {
          phase_rise: labels.solar_personal_rise_full || dict.phases?.phase_rise?.title || '',
          phase_peak: labels.solar_personal_peak_full || dict.phases?.phase_peak?.title || '',
          phase_decline: labels.solar_personal_decline_full || dict.phases?.phase_decline?.title || '',
          phase_minimum: labels.solar_personal_min_full || dict.phases?.phase_minimum?.title || ''
        };
        const srTitle = srTitleMap[personalSolar.phaseKey] || '';
        const srSub = roleFullTitle || labels.hero_solar_personal_trend_title || labels.hero_personal_trend_title || '';
        const srTooltip = `${srTitle} (${Math.round(personalSolar.deltaDeg)}°) · ${srSub}`;
        renderPersonalSpeedometer(
          personalTrendEl,
          personalSolar.phaseKey,
          personalSolar.progressInPhase,
          labels,
          srTooltip,
          roleShortTitle
        );
      } else {
        personalTrendEl.textContent = '';
        personalTrendEl.classList.add('hidden');
      }
    } else if (personal) {
      const pTitle = dict.phases?.[personal.phaseKey]?.title || '';
      const pSub = roleFullTitle || labels.hero_personal_trend_title || labels.hero_trend_title;
      const pTooltip = [pTitle, pSub].filter(Boolean).join(' · ');
      renderPersonalSpeedometer(
        personalTrendEl,
        personal.phaseKey,
        getLunarPersonalPhaseProgress(personal),
        labels,
        pTooltip,
        roleShortTitle
      );
    } else {
      personalTrendEl.textContent = '';
      personalTrendEl.classList.add('hidden');
    }
  }

  // Context bar above timeline: "↩ <Phase badge> · <Date>" when away from today/current month
  updateDateContextButton(dict);

  const zodiacHint = dict.zodiac_hints?.[sign] || '';
  const lunarDayNote = dict.lunar_days?.[String(summary.activeLunarDay)] || '';
  const dayStatus = resolveDayStatus(personal, summary, dict, labels);

  const phaseKeyForTips = personal
    ? personal.phaseKey
    : mapGuestPhaseKey(summary.phaseInfo.detailedTrend);
  const dayInPhaseForTips = personal ? personal.phaseStage.dayInPhase : 1;

  const dateSeed = toISODate(selectedDate);
  const dayTheme = getDayTheme(dict, sign);
  const dayThemeFocus = dayTheme?.focus || '';
  const tips = {
    morning: getRotatedLifestyleTip(dict, phaseKeyForTips, 'morning', summary.activeLunarDay, dayInPhaseForTips, dateSeed),
    day: getRotatedLifestyleTip(dict, phaseKeyForTips, 'day', summary.activeLunarDay, dayInPhaseForTips, dateSeed),
    evening: getRotatedLifestyleTip(dict, phaseKeyForTips, 'evening', summary.activeLunarDay, dayInPhaseForTips, dateSeed)
  };
  const windowCues = {
    morning: getWindowFocusCue(dict, 'morning', dateSeed),
    day: getWindowFocusCue(dict, 'day', dateSeed),
    evening: getWindowFocusCue(dict, 'evening', dateSeed)
  };

  let phaseTitle = '';
  let profileTitle = '';
  let ageTitle = '';
  let roleTitle = '';
  let phaseDayNote = '';
  let phaseVariantLine = '';
  let roleTone = '';
  let bridgeText = '';
  let edgeDetail = null;
  let bgDetail = null;

  if (personal) {
    const phaseObj = dict.phases[personal.phaseKey];
    const profileObj = dict.profiles[personal.profileKey];
    const roleObj = dict.roles[personal.roleKey];
    const ageObj = dict.age_classes[personal.ageClassKey];
    phaseTitle = phaseObj?.title || '';
    profileTitle = profileObj?.title || '';
    ageTitle = ageObj?.title || '';
    roleTitle = roleObj?.title || '';
    phaseDayNote =
      dict.phase_day_notes?.[personal.phaseKey]?.[personal.phaseStage.key] ||
      personal.phaseStage.hint;
    phaseVariantLine = getPhaseVariantLine(dict, personal.phaseKey, dateSeed);
    roleTone = getRoleToneOrHint(dict, personal.roleKey, personal.phaseKey);
    bridgeText = buildHarmonyBridge(personal, sign, personal.dailyFocusEdge, dict);

    if (personal.dailyFocusEdge) {
      const top = personal.dailyFocusEdge;
      const actor = dict.actors[top.actorKey] || dict.actors.actor_moon;
      const maneuver = dict.maneuvers[top.aspectKey];
      edgeDetail = {
        actorTitle: actor.title,
        maneuverTitle: maneuver?.title || '',
        valence: maneuver?.valence || 'neutral',
        scenarioAdvice: getEdgeScenarioAdvice(dict, top),
        dynamicText: dict.aspect_dynamics?.[top.dynamicKey] || ''
      };
    }

    if (personal.backgroundEdge) {
      const bg = personal.backgroundEdge;
      const bgActor = dict.actors[bg.actorKey] || dict.actors.actor_outer;
      const bgManeuver = dict.maneuvers[bg.aspectKey];
      bgDetail = {
        actorTitle: bgActor.title,
        maneuverTitle: bgManeuver?.title || '',
        valence: bgManeuver?.valence || 'neutral',
        advice: getEdgeScenarioAdvice(dict, bg),
        isExact: personal.isBackgroundExactPeak
      };
    }
  }

  const hasWarning = Boolean(
    personal?.dailyFocusEdge &&
    dict.maneuvers?.[personal.dailyFocusEdge.aspectKey]?.valence === 'warning'
  );

  const ingressInfo = summary.signIngress
    ? {
        fromCanonical: summary.signIngress.fromSign,
        toCanonical: summary.signIngress.toSign,
        fromSignName: getLocalizedZodiacSign(dict, summary.signIngress.fromSign),
        toSignName: getLocalizedZodiacSign(dict, summary.signIngress.toSign),
        timeStr: summary.signIngress.timeStr
      }
    : null;

  const introBlocks = buildTodayIntroText(baseLang, {
    labels,
    isToday,
    isPersonal: Boolean(personal),
    statusKey: dayStatus.key,
    hasWarning,
    phaseKey: personal?.phaseKey,
    phaseTitle,
    dayInPhase: personal?.phaseStage?.dayInPhase || 1,
    totalDays: personal?.phaseStage?.totalDays || 8,
    profileTitle,
    ageTitle,
    roleTitle,
    dayThemeFocus,
    activeLunarDay: summary.activeLunarDay,
    firstDay: summary.firstDay,
    secondDay: summary.secondDay,
    activeIndex: summary.activeIndex,
    transitionTimeStr: summary.transitionTimeStr,
    lunarDayFullLabel: labels.lunar_day_full,
    lunarDayNote,
    canonicalSign: sign,
    signName,
    ingressInfo,
    zodiacHint,
    detailedTrendLabel,
    illuminationStr: summary.phaseInfo.illuminationExact.toFixed(1),
    dict,
    sunLon: summary.phaseInfo.sunLon,
    elong: summary.phaseInfo.elong
  });

  // Today cards container: 1 unified summary intro block + 3 Morning/Day/Evening cards
  const cardsEl = document.getElementById('today-cards');
  cardsEl.innerHTML = '';

  const summaryCard = document.createElement('article');
  summaryCard.className = 'surface-card today-summary-card';
  const summaryHeading = personal ? labels.today_course_heading : labels.today_guest_heading;

  const titleEl = document.createElement('div');
  titleEl.className = 'card-title';
  titleEl.textContent = summaryHeading;
  summaryCard.appendChild(titleEl);

  const mainPara = document.createElement('p');
  mainPara.className = 'today-summary-text';
  if (introBlocks.mainLabel) {
    const lbl = document.createElement('strong');
    lbl.className = 'today-inline-label';
    lbl.textContent = `${introBlocks.mainLabel}: `;
    mainPara.appendChild(lbl);
  }
  mainPara.appendChild(document.createTextNode(introBlocks.mainText));
  summaryCard.appendChild(mainPara);

  if (introBlocks.backdropText) {
    const backdropPara = document.createElement('p');
    backdropPara.className = 'today-summary-text today-backdrop-text';
    if (introBlocks.backdropLabel) {
      const bLbl = document.createElement('strong');
      bLbl.className = 'today-inline-label';
      bLbl.textContent = `${introBlocks.backdropLabel}: `;
      backdropPara.appendChild(bLbl);
    }
    backdropPara.appendChild(document.createTextNode(introBlocks.backdropText));
    summaryCard.appendChild(backdropPara);
  }
  if (introBlocks.skyBackdrop && (introBlocks.skyBackdrop.metaLine || introBlocks.skyBackdrop.bodyText)) {
    const skyPara = document.createElement('p');
    skyPara.className = 'today-summary-text today-backdrop-text today-sky-backdrop';
    if (introBlocks.skyBackdrop.label) {
      const sLbl = document.createElement('strong');
      sLbl.className = 'today-inline-label';
      sLbl.textContent = `${introBlocks.skyBackdrop.label}: `;
      skyPara.appendChild(sLbl);
    }
    if (introBlocks.skyBackdrop.metaLine) {
      const sMeta = document.createElement('span');
      sMeta.className = 'today-sky-meta';
      sMeta.textContent = `${ensureSentence(introBlocks.skyBackdrop.metaLine)} `;
      skyPara.appendChild(sMeta);
    }
    if (introBlocks.skyBackdrop.bodyText) {
      skyPara.appendChild(document.createTextNode(introBlocks.skyBackdrop.bodyText));
    }
    summaryCard.appendChild(skyPara);
  }
  cardsEl.appendChild(summaryCard);

  const wMorningSign = summary.windows?.morning?.zodiacSign || sign;
  const wDaySign = summary.windows?.day?.zodiacSign || sign;
  const wEveningSign = summary.windows?.evening?.zodiacSign || sign;
  const morningSignName = getLocalizedZodiacSign(dict, wMorningSign);
  const daySignName = getLocalizedZodiacSign(dict, wDaySign);
  const eveningSignName = getLocalizedZodiacSign(dict, wEveningSign);
  const dayZodiacHint = dict.zodiac_hints?.[wDaySign] || zodiacHint;

  const slotCards = buildSlotCardsData(baseLang, {
    labels,
    isPersonal: Boolean(personal),
    phaseKey: personal?.phaseKey,
    phaseVariantLine,
    phaseDayNote,
    roleTone,
    bridgeText,
    edgeDetail,
    bgDetail,
    canonicalSign: sign,
    signName,
    zodiacHint,
    dayZodiacHint,
    ingressInfo,
    morningCanonicalSign: wMorningSign,
    dayCanonicalSign: wDaySign,
    eveningCanonicalSign: wEveningSign,
    morningSignName,
    daySignName,
    eveningSignName,
    signShiftedDay: wDaySign !== wMorningSign,
    signShiftedEvening: wEveningSign !== wDaySign,
    windowCues,
    detailedTrendLabel,
    activeLunarDay: summary.activeLunarDay,
    lunarDayFullLabel: labels.lunar_day_full,
    firstDay: summary.firstDay,
    secondDay: summary.secondDay,
    transitionTimeStr: summary.transitionTimeStr,
    tips
  });

  const activeSlotIdx = resolveTodayCheckpointSlotIndex(now, appState);

  slotCards.forEach((item, idx) => {
    const slotCard = document.createElement('article');
    let stateClass = '';
    if (isToday) {
      if (idx === activeSlotIdx) stateClass = ' is-active';
      else if (idx < activeSlotIdx) stateClass = ' is-past';
    } else if (isPastDate) {
      stateClass = ' is-past';
    }
    slotCard.className = `surface-card slot-card${stateClass}`;
    slotCard.innerHTML = `
      <div class="slot-card-title"></div>
      <p class="card-desc"></p>
    `;
    slotCard.querySelector('.slot-card-title').textContent = item.title;
    slotCard.querySelector('.card-desc').textContent = item.text;
    cardsEl.appendChild(slotCard);
  });
}

function getRemindersForDate(dateObj, activeLunarDay) {
  const iso = toISODate(dateObj);
  return appState.reminders.filter(r => {
    if (!r.enabled) return false;
    if (r.mode === 'date' && r.dateISO === iso) return true;
    if (r.mode === 'lunar') {
      if (r.repeatMonthly && r.lunarDay === activeLunarDay) return true;
      if (r.nextTriggerAt && toISODate(new Date(r.nextTriggerAt)) === iso) return true;
    }
    if (r.mode === 'solar_daily' || r.mode === 'solar_year' || r.mode === 'light_alt') {
      if (r.nextTriggerAt && toISODate(new Date(r.nextTriggerAt)) === iso) return true;
    }
    return false;
  });
}

function renderTimelineStrip(primaryDict) {
  const todayCtx = getTodayContextDictionary();
  const dict = todayCtx.dict;
  const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
  const labels = getUILabels(primaryDict || dict);
  const lang = dict.meta?.lang || 'ru-RU';

  const viewMode = appState.timelineView === 'grid' ? 'grid' : 'line';
  const sectionEl = document.getElementById('timeline-section');
  const strip = document.getElementById('lunar-timeline-strip');
  const gridWrap = document.getElementById('calendar-grid-wrap');
  const gridMonthBar = document.getElementById('grid-month-bar');

  if (sectionEl) sectionEl.classList.toggle('is-grid-mode', viewMode === 'grid');
  if (gridMonthBar) gridMonthBar.classList.toggle('hidden', viewMode !== 'grid');

  document.querySelectorAll('#timeline-view-toggle .tl-view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tlView === viewMode);
  });

  updateDateContextButton(primaryDict || dict);

  if (viewMode === 'grid') {
    strip.classList.add('hidden');
    gridWrap.classList.remove('hidden');
    renderCalendarMonthGrid(dict, labels, lang, effBirthDate);
    return;
  }

  gridWrap.classList.add('hidden');
  strip.classList.remove('hidden');
  strip.innerHTML = '';

  const today = startOfDay(new Date());
  const fragment = document.createDocumentFragment();
  let selectedCellEl = null;

  for (let offset = -30; offset <= 30; offset++) {
    const cellDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 21, 0, 0, 0);
    const isTodayCell = offset === 0;
    const isSelectedCell = isSameCalendarDay(cellDate, selectedDate);

    const { summary, personal } = getCachedTimelineDayData(cellDate, effBirthDate);
    const matchingReminders = getRemindersForDate(cellDate, summary.activeLunarDay);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'timeline-cell';
    if (isTodayCell) btn.classList.add('is-today');
    if (isSelectedCell) {
      btn.classList.add('is-selected');
      selectedCellEl = btn;
    }
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(isSelectedCell));

    if (matchingReminders.length) {
      const dot = document.createElement('span');
      dot.className = 'tl-reminder-dot';
      dot.title = labels.timeline_has_reminder;
      btn.appendChild(dot);
    }

    const dateSpan = document.createElement('span');
    dateSpan.className = 'tl-date tabular-nums';
    dateSpan.textContent = formatShortDate(cellDate, lang);
    btn.appendChild(dateSpan);

    btn.appendChild(createMiniMoonCanvas(summary.phaseInfo));

    const lunarSpan = document.createElement('span');
    lunarSpan.className = 'tl-lunar-day tabular-nums';
    lunarSpan.textContent = String(summary.activeLunarDay);
    btn.appendChild(lunarSpan);

    if (personal && appState.showPhaseColors !== false) {
      const bar = document.createElement('span');
      bar.className = 'tl-phase-bar';
      bar.style.background = personal.timelineColor || personal.headerColor;
      btn.appendChild(bar);
    }

    btn.addEventListener('click', () => {
      selectedDate = startOfDay(cellDate);
      calendarGridYear = selectedDate.getFullYear();
      calendarGridMonth = selectedDate.getMonth();
      renderHeroAndToday(getActiveDictionary());
      renderTimelineStrip(getActiveDictionary());
      openDayNotePanel(cellDate, summary, personal);
    });

    fragment.appendChild(btn);
  }

  strip.appendChild(fragment);

  if (selectedCellEl) {
    requestAnimationFrame(() => {
      selectedCellEl.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
    });
  }
}

function getFirstDayOfWeek(lang) {
  const tag = String(lang || 'ru-RU').trim().replace(/_/g, '-');
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Locale === 'function') {
      const loc = new Intl.Locale(tag);
      const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
      if (info && Number.isInteger(info.firstDay) && info.firstDay >= 1 && info.firstDay <= 7) {
        return info.firstDay % 7; // 0 = Sun, 1 = Mon, ..., 6 = Sat
      }
    }
  } catch {
    // Fallback below for runtimes without Intl.Locale weekInfo or non-standard tags
  }
  const lower = tag.toLowerCase();
  const [base, region] = lower.split('-');
  if (region && ['gb', 'ie', 'au', 'nz', 'es', 'pt'].includes(region)) return 1;
  if (region && ['us', 'ca', 'mx', 'br', 'jp', 'il', 'ph', 'tw', 'kr'].includes(region)) return 0;
  if (region && ['sa', 'eg', 'ae', 'qa', 'kw', 'bh', 'om', 'jo'].includes(region)) return 6;
  if (['en', 'ja', 'ko', 'zh', 'he', 'th', 'id'].includes(base)) return 0;
  return 1;
}

function renderCalendarMonthGrid(dict, labels, lang, effBirthDate) {
  const monthLabelEl = document.getElementById('grid-month-label');
  const weekdaysEl = document.getElementById('calendar-weekdays');
  const gridEl = document.getElementById('calendar-grid');
  if (!monthLabelEl || !weekdaysEl || !gridEl) return;

  const firstOfMonth = new Date(calendarGridYear, calendarGridMonth, 1, 12, 0, 0, 0);
  const isLargeFont = appState.fontSize === 'large' || appState.fontSize === 'xlarge';
  if (isLargeFont) {
    const shortMonth = firstOfMonth
      .toLocaleDateString(lang || 'ru-RU', { month: 'short' })
      .replace(/\./g, '')
      .trim()
      .slice(0, 3);
    monthLabelEl.textContent = `${shortMonth} ${firstOfMonth.getFullYear()}`;
  } else {
    const rawMonthLabel = firstOfMonth.toLocaleDateString(lang || 'ru-RU', {
      month: 'long',
      year: 'numeric'
    });
    monthLabelEl.textContent = rawMonthLabel.replace(/\s+г\.?$/i, '').trim();
  }

  const firstDow = getFirstDayOfWeek(lang);

  weekdaysEl.innerHTML = '';
  for (let i = 0; i < 7; i++) {
    // 2023-12-31 was Sunday (getDay() === 0)
    const wdDate = new Date(2023, 11, 31 + ((firstDow + i) % 7), 12, 0, 0, 0);
    const wd = document.createElement('span');
    wd.className = 'calendar-weekday';
    wd.textContent = wdDate.toLocaleDateString(lang || 'ru-RU', { weekday: 'short' }).replace(/\.$/, '');
    weekdaysEl.appendChild(wd);
  }

  gridEl.innerHTML = '';
  const today = startOfDay(new Date());
  const firstOffset = (firstOfMonth.getDay() - firstDow + 7) % 7;
  const daysInMonth = new Date(calendarGridYear, calendarGridMonth + 1, 0).getDate();
  const totalCells = Math.ceil((firstOffset + daysInMonth) / 7) * 7;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < totalCells; i++) {
    const dayNum = 1 - firstOffset + i;
    const cellDate = new Date(calendarGridYear, calendarGridMonth, dayNum, 21, 0, 0, 0);
    const isOutside = cellDate.getMonth() !== calendarGridMonth;
    const isTodayCell = isSameCalendarDay(cellDate, today);
    const isSelectedCell = isSameCalendarDay(cellDate, selectedDate);

    const { summary, personal } = getCachedTimelineDayData(cellDate, effBirthDate);
    const matchingReminders = getRemindersForDate(cellDate, summary.activeLunarDay);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'calendar-cell';
    if (isOutside) btn.classList.add('is-outside');
    if (isTodayCell) btn.classList.add('is-today');
    if (isSelectedCell) btn.classList.add('is-selected');
    btn.setAttribute('role', 'gridcell');
    btn.setAttribute('aria-selected', String(isSelectedCell));

    if (matchingReminders.length) {
      const dot = document.createElement('span');
      dot.className = 'tl-reminder-dot';
      dot.title = labels.timeline_has_reminder;
      btn.appendChild(dot);
    }

    const dateSpan = document.createElement('span');
    dateSpan.className = 'tl-date tabular-nums';
    dateSpan.textContent = String(cellDate.getDate());
    btn.appendChild(dateSpan);

    btn.appendChild(createMiniMoonCanvas(summary.phaseInfo));

    const lunarSpan = document.createElement('span');
    lunarSpan.className = 'tl-lunar-day tabular-nums';
    lunarSpan.textContent = String(summary.activeLunarDay);
    btn.appendChild(lunarSpan);

    if (personal && appState.showPhaseColors !== false) {
      const bar = document.createElement('span');
      bar.className = 'tl-phase-bar';
      bar.style.background = personal.timelineColor || personal.headerColor;
      btn.appendChild(bar);
    }

    btn.addEventListener('click', () => {
      selectedDate = startOfDay(cellDate);
      calendarGridYear = selectedDate.getFullYear();
      calendarGridMonth = selectedDate.getMonth();
      renderHeroAndToday(getActiveDictionary());
      renderTimelineStrip(getActiveDictionary());
      openDayNotePanel(cellDate, summary, personal);
    });

    fragment.appendChild(btn);
  }

  gridEl.appendChild(fragment);
}

function openDayNotePanel(dateObj, summary, personal) {
  dayNoteTargetDate = startOfDay(dateObj);
  const todayCtx = getTodayContextDictionary();
  const dict = todayCtx.dict;
  const labels = getUILabels(dict);
  const lang = dict.meta?.lang || 'ru-RU';
  const panel = document.getElementById('day-note-panel');
  panel.classList.remove('hidden');

  document.getElementById('day-note-title').textContent = formatHumanDate(dateObj, lang);
  const phaseLabel = personal
    ? ` · ${dict.phases[personal.phaseKey]?.title || ''}`
    : '';
  const signName = getLocalizedZodiacSign(dict, summary.phaseInfo.zodiacSign);
  document.getElementById('day-note-meta').textContent =
    `${summary.activeLunarDay} ${labels.lunar_day_full} · ${signName}${phaseLabel}`;

  const existingWrap = document.getElementById('day-note-existing');
  const existing = getRemindersForDate(dateObj, summary.activeLunarDay);
  existingWrap.innerHTML = '';

  existing.forEach(rem => {
    const row = document.createElement('div');
    row.className = 'day-note-item';
    const textSpan = document.createElement('span');
    const cleanText = String(rem.text || '').trim();
    const displayText = cleanText || getReminderMetaText(rem, labels, dict);
    textSpan.textContent = displayText;
    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'icon-btn-tiny';
    speakBtn.innerHTML = ICON_SPEAK_SVG;
    speakBtn.title = labels.btn_speak;
    speakBtn.setAttribute('aria-label', labels.btn_speak);
    speakBtn.addEventListener('click', () => {
      const args = getReminderSpeakArgs(displayText, { ...rem, speechTargetDate: dateObj }, dict);
      speakText(args.text, args.prefix);
    });
    row.append(textSpan, speakBtn);
    existingWrap.appendChild(row);
  });

  document.getElementById('day-note-input').value = '';
}

const SOLAR_DAILY_SWATCH_COLORS = {
  astro_night: '#0b1024',
  astro_twilight: '#22316c',
  nautical_twilight: '#2d5189',
  blue_hour_morning: '#2c6aa0',
  sunrise: '#eab258',
  golden_hour_morning: '#f8eb9c',
  solar_noon: '#ffd016',
  golden_hour_evening: '#f28724',
  sunset: '#e75731',
  blue_hour_evening: '#203b75'
};

function setReminderFormMode(mode) {
  reminderFormMode =
    mode === 'solar'
      ? 'solar'
      : mode === 'date'
      ? 'date'
      : mode === 'light_alt'
      ? 'light_alt'
      : 'lunar';
  const lunarPanel = document.getElementById('mode-panel-lunar');
  const solarPanel = document.getElementById('mode-panel-solar');
  const datePanel = document.getElementById('mode-panel-date');
  const lightPanel = document.getElementById('mode-panel-light');
  if (lunarPanel) lunarPanel.classList.toggle('hidden', reminderFormMode !== 'lunar');
  if (solarPanel) solarPanel.classList.toggle('hidden', reminderFormMode !== 'solar');
  if (datePanel) datePanel.classList.toggle('hidden', reminderFormMode !== 'date');
  if (lightPanel) lightPanel.classList.toggle('hidden', reminderFormMode !== 'light_alt');
  if (reminderFormMode === 'lunar') {
    const curDict = getActiveDictionary();
    ensureLunarDayOptionsPopulated(curDict);
    syncLunarTimeSliderLabel(Number(document.getElementById('input-lunar-day')?.value) || 1, curDict);
  } else if (reminderFormMode === 'solar') {
    renderSolarDailyUI();
    renderSolarYearUI();
  }
}

function setSolarSubMode(subMode) {
  solarSubMode = subMode === 'solar_year' ? 'solar_year' : 'solar_daily';
  document.querySelectorAll('#solar-submode-tabs .seg-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.solarMode === solarSubMode);
  });
  document.getElementById('solar-panel-daily').classList.toggle('hidden', solarSubMode !== 'solar_daily');
  document.getElementById('solar-panel-year').classList.toggle('hidden', solarSubMode !== 'solar_year');
  if (solarSubMode === 'solar_daily') {
    renderSolarDailyUI();
  } else {
    renderSolarYearUI();
  }
}

function renderSolarDailyUI() {
  const sliderEl = document.getElementById('input-solar-daily-slider');
  const degEl = document.getElementById('solar-daily-range-deg');
  const ticksEl = document.getElementById('solar-daily-ticks');
  const dateReadoutEl = document.getElementById('solar-daily-date-readout');
  const previewEl = document.getElementById('solar-daily-preview');
  if (!sliderEl || !ticksEl || !previewEl) return;

  const dict = getActiveDictionary();
  const labels = getUILabels(dict);
  const lang = dict.meta?.lang || 'ru-RU';
  const idx = Math.max(0, Math.min(SOLAR_DAILY_PHASE_DEFS.length - 1, Number(sliderEl.value) || 0));
  const def = SOLAR_DAILY_PHASE_DEFS[idx] || SOLAR_DAILY_PHASE_DEFS[4];
  const now = new Date();
  const todaySlots = getAllSolarDailySlots(now);
  const activeSlot = todaySlots[idx] || getSolarDailyPhaseSlot(def.key, now);
  const nextSlot = findNextTriggerForSolarDaily(def.key, now);

  const rawDeg = activeSlot?.rangeDeg || def.rangeDeg || '';
  const degText = rawDeg.replace(/^max\b/i, labels.solar_noon_alt_prefix || 'max');
  if (degEl) {
    if (activeSlot && activeSlot.available) {
      degEl.textContent = activeSlot.isPoint
        ? formatHM(activeSlot.startDate)
        : `${formatHM(activeSlot.startDate)}–${formatHM(activeSlot.endDate)}`;
    } else {
      degEl.textContent = '—';
    }
  }

  ticksEl.innerHTML = '';
  SOLAR_DAILY_PHASE_DEFS.forEach((item, i) => {
    const slotItem = todaySlots[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `solar-daily-tick${i === idx ? ' active' : ''}${slotItem && !slotItem.available ? ' is-unavailable' : ''}`;
    const titleStr = stripLeadingOrderNumber(labels[`solar_slot_${item.key}_title`] || item.key);
    btn.title = titleStr;
    btn.setAttribute('aria-label', titleStr);
    btn.style.background = SOLAR_DAILY_SWATCH_COLORS[item.key] || '#1e293b';
    const isBrightSwatch =
      item.key === 'sunrise' ||
      item.key === 'golden_hour_morning' ||
      item.key === 'solar_noon' ||
      item.key === 'golden_hour_evening';
    btn.style.color = isBrightSwatch ? '#111827' : '#f8fafc';
    btn.innerHTML = `<span class="tabular-nums">${item.order}</span>`;
    btn.addEventListener('click', () => {
      sliderEl.value = String(i);
      renderSolarDailyUI();
    });
    ticksEl.appendChild(btn);
  });

  if (dateReadoutEl) {
    if (nextSlot && nextSlot.available && nextSlot.triggerDate) {
      const signalDate = formatDDMM(nextSlot.triggerDate, lang);
      const signalWeekday = getShortWeekday(nextSlot.triggerDate, lang);
      const signalTime = formatHM(nextSlot.triggerDate);
      dateReadoutEl.textContent = `${signalDate} · ${signalWeekday} · ${signalTime}`;
      dateReadoutEl.classList.remove('hidden');
    } else {
      dateReadoutEl.textContent = '';
      dateReadoutEl.classList.add('hidden');
    }
  }

  const title = stripLeadingOrderNumber(labels[`solar_slot_${def.key}_title`] || def.key);
  const desc = labels[`solar_slot_${def.key}_desc`] || '';
  previewEl.innerHTML = '';

  const head = document.createElement('div');
  head.className = 'solar-preview-head';
  const titleSpan = document.createElement('span');
  titleSpan.textContent = title;
  const degSpan = document.createElement('span');
  degSpan.className = 'muted-meta tabular-nums';
  degSpan.textContent = degText;
  head.append(titleSpan, degSpan);
  previewEl.appendChild(head);

  if (!activeSlot || !activeSlot.available) {
    const warnEl = document.createElement('div');
    warnEl.className = 'solar-preview-warning';
    warnEl.textContent = activeSlot?.reason === 'polar_night'
      ? (labels.solar_slot_unavailable_polar_night || 'Полярная зима: Солнце не поднимается до этой высоты.')
      : (labels.solar_slot_unavailable_white_night || 'Белые ночи: на вашей широте в эти сутки эта фаза не наступает.');
    previewEl.appendChild(warnEl);
    if (nextSlot && nextSlot.available) {
      const nextEl = document.createElement('div');
      nextEl.className = 'solar-preview-interval tabular-nums';
      const nextRange = nextSlot.isPoint
        ? formatHM(nextSlot.startDate)
        : `${formatHM(nextSlot.startDate)}–${formatHM(nextSlot.endDate)}`;
      nextEl.textContent = `${labels.solar_slot_next_available || 'Ближайший день'}: ${formatDDMMYYYY(nextSlot.triggerDate, lang)} (${nextRange})`;
      previewEl.appendChild(nextEl);
    }
  }

  if (desc) {
    const descEl = document.createElement('div');
    descEl.textContent = desc;
    previewEl.appendChild(descEl);
  }
}

function renderSolarYearUI() {
  const sliderEl = document.getElementById('input-solar-lon-slider');
  const badgeEl = document.getElementById('solar-lon-value-badge');
  const personalTrackEl = document.getElementById('solar-personal-track');
  const todayMarkerEl = document.getElementById('solar-today-marker');
  const wheelTicksEl = document.getElementById('solar-wheel-ticks');
  const previewEl = document.getElementById('solar-year-preview');
  const timeInputEl = document.getElementById('input-solar-year-time');
  const dateInputEl = document.getElementById('input-solar-year-date');
  const datePickerEl = document.getElementById('input-solar-year-date-picker');
  if (!sliderEl || !personalTrackEl || !wheelTicksEl || !previewEl) return;

  const dict = getActiveDictionary();
  const labels = getUILabels(dict);
  const rawLon = Math.max(0, Math.min(360, Number(sliderEl.value) || 0));
  const lonDeg = norm360(rawLon);
  const now = new Date();
  const todaySunLon = norm360(getSunPosition(toJulianDay(now)).lon);
  const timeVal = (timeInputEl && timeInputEl.value) || '09:00';
  const [hh, mm] = timeVal.split(':').map(Number);
  const mins = (Number.isFinite(hh) ? hh : 9) * 60 + (Number.isFinite(mm) ? mm : 0);

  if (badgeEl) {
    const signName = getLocalizedZodiacSign(dict, getZodiacSign(lonDeg));
    badgeEl.textContent = `${Math.round(lonDeg)}° · ${signName}`;
  }

  if (todayMarkerEl) {
    todayMarkerEl.style.left = `${(todaySunLon / 360) * 100}%`;
    todayMarkerEl.title = `${labels.label_today || 'Сегодня'}: ${todaySunLon.toFixed(1)}°`;
  }

  const todayCtx = getTodayContextDictionary();
  const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
  const personalSolar = effBirthDate
    ? computePersonalSolarState(effBirthDate, now, appState.birthTime)
    : null;

  personalTrackEl.innerHTML = '';
  if (!personalSolar) {
    const hint = document.createElement('div');
    hint.className = 'muted-meta';
    hint.textContent = labels.solar_year_need_birth || 'Задайте дату рождения в Настройках, чтобы видеть риски Соляра.';
    personalTrackEl.appendChild(hint);
  } else {
    const srTicks = [
      { offset: 0, phaseKey: 'phase_rise', shortLabel: labels.solar_personal_rise_short || 'Разг', fullLabel: labels.solar_personal_rise_full || 'Личный Разгон' },
      { offset: 90, phaseKey: 'phase_peak', shortLabel: labels.solar_personal_peak_short || 'Пик', fullLabel: labels.solar_personal_peak_full || 'Личный Пик' },
      { offset: 180, phaseKey: 'phase_decline', shortLabel: labels.solar_personal_decline_short || 'Спад', fullLabel: labels.solar_personal_decline_full || 'Личный Спад' },
      { offset: 270, phaseKey: 'phase_minimum', shortLabel: labels.solar_personal_min_short || 'Мин', fullLabel: labels.solar_personal_min_full || 'Личный Минимум' }
    ];

    const ticksRow = document.createElement('div');
    ticksRow.className = 'solar-personal-ticks-row';
    srTicks.forEach(t => {
      const tickLon = norm360(personalSolar.birthSunLon + t.offset);
      const pct = (tickLon / 360) * 100;
      const btn = document.createElement('button');
      btn.type = 'button';
      const isClose = Math.abs((((lonDeg - tickLon + 540) % 360) - 180)) <= 6;
      btn.className = `solar-personal-tick${pct < 12 ? ' edge-left' : (pct > 88 ? ' edge-right' : '')}${isClose ? ' is-active' : ''}`;
      btn.style.left = `${pct}%`;
      btn.textContent = t.shortLabel;
      btn.title = `${t.fullLabel} (${Math.round(tickLon)}°)`;
      btn.addEventListener('click', () => {
        sliderEl.value = String(Math.round(tickLon));
        solarYearTimeManuallyEdited = false;
        solarYearDateManuallyEdited = false;
        solarYearManualIso = null;
        renderSolarYearUI();
      });
      ticksRow.appendChild(btn);
    });
    personalTrackEl.appendChild(ticksRow);

    const bar = document.createElement('div');
    bar.className = 'solar-personal-bar';
    srTicks.forEach(t => {
      const segStart = norm360(personalSolar.birthSunLon + t.offset);
      const segLen = 90;
      const color = PHASE_COLORS[t.phaseKey] || PHASE_COLORS.neutral;
      if (segStart + segLen <= 360) {
        const seg = document.createElement('span');
        seg.className = 'solar-personal-seg';
        seg.style.left = `${(segStart / 360) * 100}%`;
        seg.style.width = `${(segLen / 360) * 100}%`;
        seg.style.background = color;
        bar.appendChild(seg);
      } else {
        const firstPart = 360 - segStart;
        const secondPart = segLen - firstPart;
        const seg1 = document.createElement('span');
        seg1.className = 'solar-personal-seg';
        seg1.style.left = `${(segStart / 360) * 100}%`;
        seg1.style.width = `${(firstPart / 360) * 100}%`;
        seg1.style.background = color;
        bar.appendChild(seg1);
        const seg2 = document.createElement('span');
        seg2.className = 'solar-personal-seg';
        seg2.style.left = '0%';
        seg2.style.width = `${(secondPart / 360) * 100}%`;
        seg2.style.background = color;
        bar.appendChild(seg2);
      }
    });
    personalTrackEl.appendChild(bar);
  }

  wheelTicksEl.innerHTML = '';
  SOLAR_WHEEL_POINTS.forEach(pt => {
    const pct = (pt.deg / 360) * 100;
    const isNear = Math.abs((((lonDeg - pt.deg + 540) % 360) - 180)) <= 6;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `solar-wheel-tick${pct <= 5 ? ' edge-left' : (pct >= 93 ? ' edge-right' : '')}${isNear ? ' active' : ''}`;
    btn.style.left = `${pct}%`;
    const ptLabel = labels[`solar_wheel_${pt.key}`] || pt.key;
    btn.title = `${ptLabel} (${pt.deg}°)`;
    btn.innerHTML = `<span>${pt.glyph}</span><span class="tabular-nums">${pt.deg}°</span>`;
    btn.addEventListener('click', () => {
      sliderEl.value = String(pt.deg);
      solarYearTimeManuallyEdited = false;
      solarYearDateManuallyEdited = false;
      solarYearManualIso = null;
      renderSolarYearUI();
    });
    wheelTicksEl.appendChild(btn);
  });

  const yInfo = getSolarYearPhaseInfo(lonDeg, personalSolar ? personalSolar.birthSunLon : null);
  let nextOcc;
  const parsedManualDate = solarYearDateManuallyEdited && solarYearManualIso
    ? parseBirthDateString(solarYearManualIso)
    : null;
  if (parsedManualDate) {
    const manualMoment = new Date(
      parsedManualDate.getFullYear(),
      parsedManualDate.getMonth(),
      parsedManualDate.getDate(),
      Math.floor(mins / 60),
      mins % 60,
      0,
      0
    );
    nextOcc = { exactDate: manualMoment, triggerDate: manualMoment };
  } else if (!solarYearTimeManuallyEdited && timeInputEl) {
    let candidate = findNextDateForSolarLon(lonDeg, now, 1439);
    if (candidate.exactDate && candidate.exactDate.getTime() <= now.getTime() + 5000) {
      const tomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
      candidate = findNextDateForSolarLon(lonDeg, tomorrowStart, 1439);
    }
    const ex = candidate.exactDate || candidate.triggerDate;
    const exHH = String(ex.getHours()).padStart(2, '0');
    const exMM = String(ex.getMinutes()).padStart(2, '0');
    timeInputEl.value = `${exHH}:${exMM}`;
    nextOcc = { ...candidate, triggerDate: ex };
  } else {
    nextOcc = findNextDateForSolarLon(lonDeg, now, mins);
  }
  const exactMoment = nextOcc.exactDate || nextOcc.triggerDate;
  const exactIso = toISODate(exactMoment);
  if (dateInputEl && document.activeElement !== dateInputEl) {
    dateInputEl.value = formatIsoToDisplayDateCompact(exactIso);
  }
  if (datePickerEl) {
    datePickerEl.value = exactIso;
  }
  const seasonMap = {
    phase_rise: labels.solar_season_rise || 'Разгон / Весенний рост',
    phase_peak: labels.solar_season_peak || 'Пик / Летняя кульминация',
    phase_decline: labels.solar_season_decline || 'Спад / Осенний сбор',
    phase_minimum: labels.solar_season_minimum || 'Минимум / Зимний покой'
  };
  const srLineMap = {
    phase_rise: labels.solar_personal_phase_rise_line || 'Разгон (+{deg}°) / Инициатива',
    phase_peak: labels.solar_personal_phase_peak_line || 'Пик (+{deg}°) / Реализация',
    phase_decline: labels.solar_personal_phase_decline_line || 'Спад (+{deg}°) / Оптимизация',
    phase_minimum: labels.solar_personal_phase_min_line || 'Минимум (+{deg}°) / Восстановление'
  };
  const wheelPt = yInfo.nearestWheel || yInfo.sectorWheel;
  const wheelTitle = wheelPt ? (labels[`solar_wheel_${wheelPt.key}`] || '') : '';
  const lang = dict.meta?.lang || 'ru-RU';
  const baseLang = lang.split('-')[0].toLowerCase();
  const weekday = getShortWeekday(exactMoment, lang);
  const solarTrend = getSolarDayTrend(exactMoment);
  const sectorMetrics = getSolarYearSectorMetrics(
    exactMoment,
    lonDeg,
    personalSolar ? personalSolar.birthSunLon : null
  );
  const eqDayStr = (labels.solar_equinox_day_tpl || 'День {day}-й').replace(
    '{day}',
    String(sectorMetrics.equinoxDay)
  );
  const dayUnit = baseLang === 'ru'
    ? 'часа'
    : baseLang === 'en'
    ? 'hours'
    : (labels.solar_day_unit || 'h');
  const dayLenPart = `${solarTrend.dirGlyph} ${solarTrend.dayHours.toFixed(1)} ${dayUnit}`;
  const sectorTpl = labels.solar_sector_day_tpl || 'день {day} из {total}';
  const dateReadoutText = `${formatDDMMYYYY(exactMoment, lang)} · ${weekday} · ${formatHM(exactMoment)}`;
  const dateReadoutEl = document.getElementById('solar-year-date-readout');
  if (dateReadoutEl) {
    dateReadoutEl.textContent = dateReadoutText;
  }

  previewEl.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'solar-preview-head';
  const headLeft = document.createElement('span');
  headLeft.className = 'tabular-nums';
  headLeft.textContent = `${eqDayStr} · ${dayLenPart}`;
  head.append(headLeft);
  if (!dateReadoutEl) {
    const headRight = document.createElement('span');
    headRight.className = 'solar-preview-interval tabular-nums';
    headRight.textContent = dateReadoutText;
    head.append(headRight);
  }
  previewEl.appendChild(head);

  const seasonBlock = document.createElement('div');
  seasonBlock.className = 'solar-season-block';
  if (wheelTitle) {
    const wheelLine = document.createElement('div');
    wheelLine.className = 'solar-wheel-title';
    wheelLine.textContent = wheelTitle;
    seasonBlock.appendChild(wheelLine);
  }
  const seasonRow = document.createElement('div');
  seasonRow.className = 'solar-preview-subrow';
  const seasonLine = document.createElement('span');
  seasonLine.className = 'solar-season-subtitle muted-meta';
  seasonLine.textContent = seasonMap[yInfo.quadrantKey];
  const seasonCountEl = document.createElement('span');
  seasonCountEl.className = 'solar-preview-daycount tabular-nums';
  seasonCountEl.textContent = sectorTpl
    .replace('{day}', String(sectorMetrics.seasonProgress.day))
    .replace('{total}', String(sectorMetrics.seasonProgress.totalDays));
  seasonRow.append(seasonLine, seasonCountEl);
  seasonBlock.appendChild(seasonRow);
  previewEl.appendChild(seasonBlock);

  if (yInfo.personal && sectorMetrics.personalProgress) {
    const srBlock = document.createElement('div');
    srBlock.className = 'solar-sr-block';
    const srTitleEl = document.createElement('div');
    srTitleEl.className = 'solar-wheel-title';
    srTitleEl.textContent = `${labels.hero_solar_personal_trend_title || 'Личный солнечный ритм (Соляр)'}:`;
    const srRow = document.createElement('div');
    srRow.className = 'solar-preview-subrow';
    const srValueEl = document.createElement('span');
    srValueEl.className = 'muted-meta';
    srValueEl.textContent = (srLineMap[yInfo.personal.phaseKey] || '').replace(
      '{deg}',
      String(Math.round(yInfo.personal.deltaDeg))
    );
    const srCountEl = document.createElement('span');
    srCountEl.className = 'solar-preview-daycount tabular-nums';
    srCountEl.textContent = sectorTpl
      .replace('{day}', String(sectorMetrics.personalProgress.day))
      .replace('{total}', String(sectorMetrics.personalProgress.totalDays));
    srRow.append(srValueEl, srCountEl);
    srBlock.append(srTitleEl, srRow);
    previewEl.appendChild(srBlock);
  }
}

function getReminderPhaseGroupKey(rem, desc) {
  if (rem && rem.mode === 'date') {
    return 'date';
  }
  if (rem && rem.mode === 'solar_daily') {
    const slot = rem.solarSlot;
    if (slot === 'sunrise' || slot === 'golden_hour_morning') return 'solar_morning';
    if (slot === 'solar_noon') return 'solar_noon';
    if (slot === 'golden_hour_evening' || slot === 'sunset') return 'solar_evening';
    return 'solar_night';
  }
  if (rem && rem.mode === 'light_alt' && rem.lightBody !== 'moon') {
    const alt = Number(rem.targetAltDeg);
    if (Number.isFinite(alt) && alt < -0.85) return 'solar_night';
    return rem.lightBranch === 'up' ? 'solar_morning' : 'solar_evening';
  }
  if (rem && rem.mode === 'solar_year') {
    const qKey = getSolarYearPhaseInfo(Number(rem.solarLon) || 0).quadrantKey;
    if (qKey === 'phase_peak') return 'solar_year_peak';
    if (qKey === 'phase_decline') return 'solar_year_decline';
    if (qKey === 'phase_minimum') return 'solar_year_minimum';
    return 'solar_year_rise';
  }
  if (!desc) return 'waxing';
  if (desc.phaseGlyph === '○') return 'new';
  if (desc.phaseGlyph === '●') return 'full';
  if (String(desc.phaseGlyph || '').startsWith('▼')) return 'waning';
  return 'waxing';
}

function openReminderFormForEdit(rem) {
  const formEl = document.getElementById('reminder-form');
  if (!formEl) return;
  editingReminderId = rem.id;
  confirmSaveEmptyReminder = false;
  const dict = getActiveDictionary();
  const labels = getUILabels(dict);
  syncSaveReminderButtonLabel(dict);
  ensureLunarDayOptionsPopulated(dict);

  const refDate = rem.nextTriggerAt ? new Date(rem.nextTriggerAt) : new Date();
  const timeMins =
    typeof rem.timeMinutes === 'number' && Number.isFinite(rem.timeMinutes)
      ? rem.timeMinutes
      : (rem.nextTriggerAt ? refDate.getHours() * 60 + refDate.getMinutes() : 540);
  lunarSliderMinutes = timeMins;

  if (rem.mode === 'light_alt') {
    setReminderFormMode('light_alt');
    const lightMetaEl = document.getElementById('light-edit-meta');
    if (lightMetaEl) {
      lightMetaEl.textContent = getReminderMetaText(rem, labels, dict);
    }
  } else if (rem.mode === 'solar_daily') {
    setReminderFormMode('solar');
    setSolarSubMode('solar_daily');
    const slotIdx = SOLAR_DAILY_PHASE_DEFS.findIndex(d => d.key === rem.solarSlot);
    const slider = document.getElementById('input-solar-daily-slider');
    if (slider) slider.value = String(slotIdx >= 0 ? slotIdx : (Number(rem.solarSlotIndex) || 4));
    const repEl = document.getElementById('input-solar-daily-repeat');
    if (repEl) repEl.checked = Boolean(rem.repeatDaily);
    renderSolarDailyUI();
  } else if (rem.mode === 'solar_year') {
    setReminderFormMode('solar');
    setSolarSubMode('solar_year');
    const lonSlider = document.getElementById('input-solar-lon-slider');
    if (lonSlider) lonSlider.value = String(Math.round(norm360(Number(rem.solarLon) || 0)));
    const yrTimeEl = document.getElementById('input-solar-year-time');
    if (yrTimeEl) {
      const hh = String(Math.floor(timeMins / 60)).padStart(2, '0');
      const mm = String(timeMins % 60).padStart(2, '0');
      yrTimeEl.value = `${hh}:${mm}`;
    }
    const yrDateEl = document.getElementById('input-solar-year-date');
    const yrPickerEl = document.getElementById('input-solar-year-date-picker');
    const yrIso = rem.dateISO || toISODate(refDate);
    if (yrDateEl) yrDateEl.value = formatIsoToDisplayDateCompact(yrIso);
    if (yrPickerEl) yrPickerEl.value = yrIso;
    const repYrEl = document.getElementById('input-solar-year-repeat');
    if (repYrEl) repYrEl.checked = Boolean(rem.repeatYearly);
    solarYearTimeManuallyEdited = true;
    solarYearDateManuallyEdited = Boolean(rem.dateISO || rem.nextTriggerAt);
    solarYearManualIso = yrIso;
    renderSolarYearUI();
  } else {
    setReminderFormMode(rem.mode === 'date' ? 'date' : 'lunar');
    const lunarSelect = document.getElementById('input-lunar-day');
    lunarSelect.value = String(rem.lunarDay || 1);
    document.getElementById('input-repeat-monthly').checked = Boolean(rem.repeatMonthly);

    const calInput = document.getElementById('input-calendar-date');
    const calPicker = document.getElementById('input-calendar-date-picker');
    const calTimeEl = document.getElementById('input-calendar-time');
    const iso = rem.dateISO || toISODate(refDate);
    calInput.value = formatIsoToDisplayDate(iso);
    if (calPicker) calPicker.value = iso;
    if (calTimeEl) {
      const hh = String(Math.floor(timeMins / 60)).padStart(2, '0');
      const mm = String(timeMins % 60).padStart(2, '0');
      calTimeEl.value = `${hh}:${mm}`;
    }
    updateLunarTimeSlider(Number(lunarSelect.value) || 1, timeMins);
    updateCalendarDateCalcPreview();
  }

  reminderSelectedColor = rem.color || 'none';
  document.querySelectorAll('#reminder-color-row .color-swatch-btn').forEach(btn => {
    btn.classList.toggle('active', (btn.dataset.color || 'none') === reminderSelectedColor);
  });

  document.getElementById('input-reminder-text').value = rem.text || '';
  formEl.classList.remove('hidden');
  formEl.scrollIntoView({ behavior: 'auto', block: 'nearest' });
}

function stripLeadingOrderNumber(str) {
  return String(str || '').replace(/^\s*\d+\.\s*/, '').trim();
}

function formatLunarDayAndPhaseParts(dayNum, refDate, labels, dict) {
  const lang = dict?.meta?.lang || 'ru-RU';
  const baseLang = lang.split('-')[0].toLowerCase();
  const safeDay = Number(dayNum) || 1;
  const desc = getLunarDayPhaseDescriptor(safeDay, refDate);
  const dayOrd =
    baseLang === 'ru'
      ? getRuOrdinalNumeric(safeDay)
      : baseLang === 'en'
      ? toEnglishOrdinal(safeDay)
      : String(safeDay);
  const lunarPrefix = `${dayOrd} ${labels.lunar_day_full || 'лунные сутки'}`;
  let phasePart = '';
  if (safeDay === 1 || desc.phaseGlyph === '○') {
    phasePart = `○ ${labels.lunar_day_new_moon || 'новолуние'}`;
  } else if (desc.phaseGlyph === '●') {
    phasePart = `● ${labels.lunar_day_full_moon || 'полнолуние'}`;
  } else if (desc.phaseGlyph.includes('¼') || desc.phaseGlyph.includes('¾')) {
    phasePart = desc.phaseGlyph;
  } else {
    const pOrd =
      baseLang === 'ru'
        ? `${desc.phaseDayNum}-й`
        : baseLang === 'en'
        ? toEnglishOrdinal(desc.phaseDayNum)
        : String(desc.phaseDayNum);
    phasePart = `${desc.phaseGlyph} ${pOrd} ${labels.phase_day_short_unit || 'дн.'}`;
  }
  return { lunarPrefix, phasePart };
}

function getReminderHeaderParts(rem, labels, dict) {
  const lang = dict?.meta?.lang || 'ru-RU';
  const refDate = rem.nextTriggerAt
    ? new Date(rem.nextTriggerAt)
    : (rem.dateISO ? (parseBirthDateString(rem.dateISO) || new Date()) : new Date());
  const dateStr = formatDDMMYYYY(refDate, lang);
  const weekday = getShortWeekday(refDate, lang);
  const timeStr = rem.nextTriggerAt
    ? formatHM(refDate)
    : (typeof rem.timeMinutes === 'number'
        ? formatHMMinutes(rem.timeMinutes)
        : '9:00');

  if (rem.mode === 'light_alt') {
    const icon = rem.lightBody === 'moon' ? '☾' : '☀';
    const altVal = Number(rem.targetAltDeg) || 0;
    const altStr = `${altVal >= 0 ? '+' : '−'}${Math.abs(altVal).toFixed(1)}°`;
    const dirWord = rem.lightBranch === 'up' ? (labels.light_dir_up || 'подъём') : (labels.light_dir_down || 'спад');
    const tpl = rem.lightBody === 'moon'
      ? (labels.light_alarm_moon_meta || 'Свет Луны · {alt} ({dir})')
      : (labels.light_alarm_sun_meta || 'Свет Солнца · {alt} ({dir})');
    const baseMeta = tpl.replace('{alt}', altStr).replace('{dir}', dirWord);
    const repTag = rem.repeatDaily !== false ? ` · ${labels.badge_repeat_daily || 'Каждый день'}` : '';
    return {
      primaryLine: `${icon} · ${dateStr} · ${weekday} · ${timeStr}${repTag}`,
      secondaryLine: baseMeta
    };
  }
  if (rem.mode === 'solar_daily') {
    const slotTitle = stripLeadingOrderNumber(labels[`solar_slot_${rem.solarSlot}_title`] || rem.solarSlot || '☉');
    const repTag = rem.repeatDaily ? ` · ${labels.badge_repeat_daily || 'Каждый день'}` : '';
    return {
      primaryLine: `☀ · ${dateStr} · ${weekday} · ${timeStr}${repTag}`,
      secondaryLine: slotTitle
    };
  }
  if (rem.mode === 'solar_year') {
    const lon = Math.round(norm360(Number(rem.solarLon) || 0));
    const signName = getLocalizedZodiacSign(dict, getZodiacSign(lon));
    const repTag = rem.repeatYearly ? ` · ${labels.badge_repeat_yearly || 'Каждый год'}` : '';
    return {
      primaryLine: `☀ · ${dateStr} · ${weekday} · ${timeStr}${repTag}`,
      secondaryLine: `${lon}° · ${signName}`
    };
  }
  const { lunarPrefix, phasePart } = formatLunarDayAndPhaseParts(
    Number(rem.lunarDay) || 1,
    refDate,
    labels,
    dict
  );
  const lunarDesc = `${lunarPrefix} · ${phasePart}`;
  if (rem.mode === 'lunar') {
    const rawMonthly = labels.label_every_month || 'каждый месяц';
    const capMonthly = rawMonthly.charAt(0).toUpperCase() + rawMonthly.slice(1);
    const repTag = rem.repeatMonthly ? ` · ${capMonthly}` : '';
    return {
      primaryLine: `☾ · ${dateStr} · ${weekday} · ${timeStr}${repTag}`,
      secondaryLine: lunarDesc
    };
  }
  return {
    primaryLine: `📅 · ${dateStr} · ${weekday} · ${timeStr}`,
    secondaryLine: lunarDesc
  };
}

function getReminderMetaText(rem, labels, dict) {
  const parts = getReminderHeaderParts(rem, labels, dict);
  return parts.secondaryLine ? `${parts.primaryLine} · ${parts.secondaryLine}` : parts.primaryLine;
}

function renderReminderCard(rem, labels, container, dict = getActiveDictionary()) {
  const item = document.createElement('article');
  const colorKey = rem.color || 'none';
  item.className = `reminder-item${rem.enabled ? '' : ' is-disabled'}`;
  item.setAttribute('data-color', colorKey);

  const headerParts = getReminderHeaderParts(rem, labels, dict);
  const isRecurring =
    rem.mode === 'lunar' || rem.mode === 'solar_daily' || rem.mode === 'solar_year' || rem.mode === 'light_alt';
  const isRepeatActive =
    (rem.mode === 'lunar' && rem.repeatMonthly) ||
    (rem.mode === 'solar_daily' && rem.repeatDaily) ||
    (rem.mode === 'light_alt' && rem.repeatDaily !== false) ||
    (rem.mode === 'solar_year' && rem.repeatYearly);

  item.innerHTML = `
    <div class="reminder-head">
      <span class="reminder-meta-primary tabular-nums"></span>
      <span class="reminder-meta-secondary"></span>
    </div>
    <p class="reminder-text"></p>
    <div class="reminder-actions-row">
      <div class="reminder-actions-left">
        <button type="button" class="icon-btn-tiny danger" data-act="delete">✕</button>
      </div>
      <div class="reminder-actions-right">
        <button type="button" class="icon-btn-tiny${rem.enabled ? ' is-active' : ''}" data-act="toggle">${ICON_POWER_SVG}</button>
        <button type="button" class="icon-btn-tiny${isRepeatActive ? ' is-active' : ''}" data-act="repeat"${isRecurring ? '' : ' disabled'}>↻</button>
        <button type="button" class="icon-btn-tiny" data-act="edit">✎</button>
        <button type="button" class="icon-btn-tiny" data-act="speak">${ICON_SPEAK_SVG}</button>
      </div>
    </div>
  `;

  item.querySelector('.reminder-meta-primary').textContent = headerParts.primaryLine;
  item.querySelector('.reminder-meta-secondary').textContent = headerParts.secondaryLine;
  const textEl = item.querySelector('.reminder-text');
  const cleanText = String(rem.text || '').trim();
  if (cleanText) {
    textEl.textContent = cleanText;
    textEl.classList.remove('hidden');
  } else {
    textEl.textContent = '';
    textEl.classList.add('hidden');
  }

  const delBtn = item.querySelector('[data-act="delete"]');
  delBtn.title = labels.btn_delete;
  delBtn.setAttribute('aria-label', labels.btn_delete);

  const toggleBtn = item.querySelector('[data-act="toggle"]');
  const toggleTitle = rem.enabled ? labels.btn_toggle_off : labels.btn_toggle_on;
  toggleBtn.title = toggleTitle;
  toggleBtn.setAttribute('aria-label', toggleTitle);

  const repeatBtn = item.querySelector('[data-act="repeat"]');
  const repeatTitle =
    rem.mode === 'solar_daily' || rem.mode === 'light_alt'
      ? (labels.label_solar_repeat_daily || labels.btn_repeat_toggle)
      : rem.mode === 'solar_year'
      ? (labels.label_solar_repeat_yearly || labels.btn_repeat_toggle)
      : labels.btn_repeat_toggle;
  repeatBtn.title = repeatTitle;
  repeatBtn.setAttribute('aria-label', repeatTitle);

  const editBtn = item.querySelector('[data-act="edit"]');
  editBtn.title = labels.btn_edit;
  editBtn.setAttribute('aria-label', labels.btn_edit);

  const speakBtn = item.querySelector('[data-act="speak"]');
  speakBtn.title = labels.btn_speak;
  speakBtn.setAttribute('aria-label', labels.btn_speak);

  speakBtn.addEventListener('click', () => {
    const spoken = cleanText || headerParts.secondaryLine || headerParts.primaryLine;
    const args = getReminderSpeakArgs(spoken, rem, dict);
    speakText(args.text, args.prefix);
  });

  editBtn.addEventListener('click', () => {
    openReminderFormForEdit(rem);
  });

  repeatBtn.addEventListener('click', async () => {
    if (!isRecurring) return;
    const updated = appState.reminders.map(r => {
      if (r.id !== rem.id) return r;
      if (r.mode === 'solar_daily') return { ...r, repeatDaily: !r.repeatDaily };
      if (r.mode === 'light_alt') return { ...r, repeatDaily: r.repeatDaily === false };
      if (r.mode === 'solar_year') return { ...r, repeatYearly: !r.repeatYearly };
      return { ...r, repeatMonthly: !r.repeatMonthly };
    });
    appState.reminders = updated;
    await extBridge.saveState({ reminders: updated });
    renderUI();
  });

  toggleBtn.addEventListener('click', async () => {
    const now = new Date();
    const updated = appState.reminders.map(r => {
      if (r.id !== rem.id) return r;
      const nextEnabled = !r.enabled;
      if (nextEnabled && (!r.nextTriggerAt || r.nextTriggerAt <= now.getTime())) {
        if (r.mode === 'lunar') {
          const res = findNextTriggerForLunarReminder(
            r.lunarDay,
            typeof r.timeMinutes === 'number' ? r.timeMinutes : null,
            now
          );
          return {
            ...r,
            enabled: true,
            dateISO: toISODate(res.triggerDate),
            nextTriggerAt: res.triggerDate.getTime()
          };
        }
        if (r.mode === 'light_alt') {
          const res = findNextTriggerForLightAlt(
            r.lightBody || 'sun',
            Number(r.targetAltDeg) || 0,
            r.lightBranch || 'down',
            typeof r.timeMinutes === 'number' ? r.timeMinutes : 720,
            now,
            r.trackAltitude !== false
          );
          const trig = res.triggerDate;
          return {
            ...r,
            enabled: true,
            dateISO: toISODate(trig),
            timeMinutes: trig.getHours() * 60 + trig.getMinutes(),
            nextTriggerAt: trig.getTime()
          };
        }
        if (r.mode === 'solar_daily') {
          const slot = findNextTriggerForSolarDaily(r.solarSlot, now);
          return {
            ...r,
            enabled: true,
            dateISO: toISODate(slot.triggerDate),
            timeMinutes: slot.triggerDate.getHours() * 60 + slot.triggerDate.getMinutes(),
            nextTriggerAt: slot.triggerDate.getTime()
          };
        }
        if (r.mode === 'solar_year') {
          const mins = typeof r.timeMinutes === 'number' ? r.timeMinutes : 540;
          const res = findNextDateForSolarLon(r.solarLon || 0, now, mins);
          return {
            ...r,
            enabled: true,
            dateISO: toISODate(res.triggerDate),
            nextTriggerAt: res.triggerDate.getTime()
          };
        }
        if (r.mode === 'date') {
          const mins = typeof r.timeMinutes === 'number' ? r.timeMinutes : 540;
          const hh = Math.floor(mins / 60);
          const mm = mins % 60;
          let target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
          if (target.getTime() <= now.getTime()) {
            if (target.getTime() > now.getTime() - 60000) {
              target = new Date(now.getTime() + 3000);
            } else {
              target.setDate(target.getDate() + 1);
            }
          }
          const summary = getCalendarDayLunarSummary(target, target);
          return {
            ...r,
            enabled: true,
            lunarDay: summary.activeLunarDay,
            dateISO: toISODate(target),
            nextTriggerAt: target.getTime()
          };
        }
      }
      return { ...r, enabled: nextEnabled };
    });
    appState.reminders = updated;
    await extBridge.saveState({ reminders: updated });
    renderUI();
  });

  delBtn.addEventListener('click', async () => {
    if (editingReminderId === rem.id) {
      editingReminderId = null;
      confirmSaveEmptyReminder = false;
      syncSaveReminderButtonLabel();
      const formEl = document.getElementById('reminder-form');
      if (formEl) formEl.classList.add('hidden');
    }
    const updated = appState.reminders.filter(r => r.id !== rem.id);
    appState.reminders = updated;
    await extBridge.saveState({ reminders: updated });
    renderUI();
  });

  container.appendChild(item);
}

function renderRemindersList(dict) {
  const labels = getUILabels(dict);
  const sortBar = document.getElementById('reminders-sort-bar');
  const container = document.getElementById('reminders-list');
  container.innerHTML = '';

  const filterTab = remindersFilterTab === 'solar' || remindersFilterTab === 'date' ? remindersFilterTab : 'lunar';
  document.querySelectorAll('#reminders-filter-tabs .seg-btn').forEach(btn => {
    const isAct = btn.dataset.filterTab === filterTab;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });

  const filteredReminders = appState.reminders.filter(rem => {
    if (!rem) return false;
    const isLunarLight = rem.mode === 'light_alt' && rem.lightBody === 'moon';
    const isSolarLight = rem.mode === 'light_alt' && rem.lightBody !== 'moon';
    if (filterTab === 'lunar') return rem.mode === 'lunar' || isLunarLight;
    if (filterTab === 'solar') return rem.mode === 'solar_daily' || rem.mode === 'solar_year' || isSolarLight;
    return true;
  });

  const sortMode =
    appState.remindersSortMode === 'phase' || appState.remindersSortMode === 'color'
      ? appState.remindersSortMode
      : 'date';

  if (sortBar) {
    sortBar.classList.toggle('hidden', filteredReminders.length < 2);
    sortBar.querySelectorAll('.seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sort === sortMode);
    });
  }

  if (!filteredReminders.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    const emptyKey =
      filterTab === 'lunar'
        ? 'reminders_empty_lunar'
        : filterTab === 'solar'
        ? 'reminders_empty_solar'
        : 'reminders_empty_date';
    empty.textContent = labels[emptyKey] || labels.reminders_empty;
    container.appendChild(empty);
    return;
  }

  const now = new Date();
  const enriched = filteredReminders.map(rem => {
    const refDate = rem.nextTriggerAt ? new Date(rem.nextTriggerAt) : now;
    const desc = getLunarDayPhaseDescriptor(rem.lunarDay || 1, refDate);
    return {
      rem,
      sortTime: Number(rem.nextTriggerAt) || Number.MAX_SAFE_INTEGER,
      phaseGroup: getReminderPhaseGroupKey(rem, desc),
      colorGroup: rem.color || 'none'
    };
  });

  if (sortMode === 'phase') {
    const groups = [
      { key: 'new', title: labels.phase_group_new || 'Новолуние' },
      { key: 'waxing', title: labels.phase_group_waxing || 'Растущая Луна' },
      { key: 'full', title: labels.phase_group_full || 'Полнолуние' },
      { key: 'waning', title: labels.phase_group_waning || 'Убывающая Луна' },
      { key: 'solar_morning', title: labels.phase_group_solar_morning || 'Утро · Восход' },
      { key: 'solar_noon', title: labels.phase_group_solar_noon || 'Полдень · Кульминация' },
      { key: 'solar_evening', title: labels.phase_group_solar_evening || 'Вечер · Закат' },
      { key: 'solar_night', title: labels.phase_group_solar_night || 'Ночь и сумерки' },
      { key: 'solar_year_rise', title: labels.phase_group_solar_year_rise || 'Разгон (0°–90°)' },
      { key: 'solar_year_peak', title: labels.phase_group_solar_year_peak || 'Пик (90°–180°)' },
      { key: 'solar_year_decline', title: labels.phase_group_solar_year_decline || 'Спад (180°–270°)' },
      { key: 'solar_year_minimum', title: labels.phase_group_solar_year_minimum || 'Минимум (270°–360°)' },
      { key: 'date', title: labels.phase_group_date || 'Календарная дата' }
    ];
    groups.forEach(g => {
      const items = enriched
        .filter(e => e.phaseGroup === g.key)
        .sort((a, b) => a.sortTime - b.sortTime);
      if (!items.length) return;
      const header = document.createElement('div');
      header.className = 'reminder-group-title';
      header.textContent = g.title;
      container.appendChild(header);
      items.forEach(e => renderReminderCard(e.rem, labels, container, dict));
    });
    return;
  }

  if (sortMode === 'color') {
    const groups = [
      { key: 'gold', title: labels.color_gold || 'Золотой' },
      { key: 'green', title: labels.color_green || 'Зелёный' },
      { key: 'blue', title: labels.color_blue || 'Синий' },
      { key: 'rose', title: labels.color_rose || 'Розовый' },
      { key: 'purple', title: labels.color_purple || 'Фиолетовый' },
      { key: 'none', title: labels.color_none || 'Без метки' }
    ];
    groups.forEach(g => {
      const items = enriched
        .filter(e => e.colorGroup === g.key)
        .sort((a, b) => a.sortTime - b.sortTime);
      if (!items.length) return;
      const header = document.createElement('div');
      header.className = 'reminder-group-title';
      header.textContent = g.title;
      container.appendChild(header);
      items.forEach(e => renderReminderCard(e.rem, labels, container, dict));
    });
    return;
  }

  const dateLang = (dict && dict.meta && dict.meta.lang) || appState.language || 'ru-RU';
  const sortedByDate = enriched.slice().sort((a, b) => a.sortTime - b.sortTime);
  const dateBuckets = [];
  const dateBucketMap = new Map();
  sortedByDate.forEach(e => {
    const trigMs = Number(e.rem.nextTriggerAt);
    let dt = Number.isFinite(trigMs) && trigMs > 0 ? new Date(trigMs) : null;
    if (!dt && e.rem.dateISO) {
      dt = parseBirthDateString(e.rem.dateISO);
    }
    let bucketKey = 'undated';
    let bucketTitle = labels.date_group_undated || 'Без даты';
    if (dt instanceof Date && !Number.isNaN(dt.getTime())) {
      bucketKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const rawTitle = dt
        .toLocaleDateString(dateLang, { month: 'long', year: 'numeric' })
        .replace(/\s+г\.?$/i, '')
        .trim();
      bucketTitle = rawTitle ? rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1) : bucketKey;
    }
    let bucket = dateBucketMap.get(bucketKey);
    if (!bucket) {
      bucket = { key: bucketKey, title: bucketTitle, items: [] };
      dateBucketMap.set(bucketKey, bucket);
      dateBuckets.push(bucket);
    }
    bucket.items.push(e);
  });

  dateBuckets.forEach(bucket => {
    const header = document.createElement('div');
    header.className = 'reminder-group-title';
    header.textContent = bucket.title;
    container.appendChild(header);
    bucket.items.forEach(e => renderReminderCard(e.rem, labels, container, dict));
  });
}

function formatIsoToDisplayDate(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr.trim());
  if (!m) return '';
  return `${m[3]}.${m[2]}.${m[1]}`;
}

function formatIsoToDisplayDateCompact(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr.trim());
  if (!m) return '';
  return `${Number(m[3])}.${m[2]}.${m[1]}`;
}

function parseDisplayOrIsoDate(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const s = raw.trim();
  let y, m, d;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  const dmyMatch = /^(\d{1,2})[.\/:-](\d{1,2})[.\/:-](\d{4})$/.exec(s);
  if (isoMatch) {
    y = Number(isoMatch[1]);
    m = Number(isoMatch[2]);
    d = Number(isoMatch[3]);
  } else if (dmyMatch) {
    d = Number(dmyMatch[1]);
    m = Number(dmyMatch[2]);
    y = Number(dmyMatch[3]);
  } else {
    return null;
  }
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function maskBirthDateDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4, 8)}`;
}

function updateObserverCoordsStatus(dict = getActiveDictionary(), isIncomplete = false) {
  const box = document.getElementById('location-status-box');
  if (!box) return;
  const labels = getUILabels(dict);
  if (isIncomplete) {
    box.classList.add('is-warning');
    box.textContent = labels.location_status_incomplete || 'Enter both latitude (-90..90) and longitude (-180..180).';
    return;
  }
  box.classList.remove('is-warning');
  const obs = getObserverCoords();
  const coordsStr = `(${obs.latDeg.toFixed(2)}°, ${obs.lonDeg.toFixed(2)}°)`;
  if (obs.source === 'manual') {
    box.textContent = `${labels.location_status_manual || 'Active: Manual'} ${coordsStr}`;
  } else {
    const tzLabel = obs.timeZone ? ` · ${obs.timeZone}` : '';
    box.textContent = `${labels.location_status_auto || 'Active: Auto'}${tzLabel} ${coordsStr}`;
  }
}

function updateObserverCoordsUI(dict = getActiveDictionary()) {
  const latInput = document.getElementById('input-observer-lat');
  const lonInput = document.getElementById('input-observer-lon');
  const activeEl = typeof document.activeElement !== 'undefined' ? document.activeElement : null;
  if (latInput && activeEl !== latInput) {
    latInput.value = appState.observerLat !== null ? String(appState.observerLat) : '';
  }
  if (lonInput && activeEl !== lonInput) {
    lonInput.value = appState.observerLon !== null ? String(appState.observerLon) : '';
  }
  const latRaw = latInput ? latInput.value.trim() : '';
  const lonRaw = lonInput ? lonInput.value.trim() : '';
  const hasAnyTyped = Boolean(latRaw || lonRaw);
  const latNum = parseObserverCoord(latRaw);
  const lonNum = parseObserverCoord(lonRaw);
  const typedValidPair =
    latNum !== null &&
    lonNum !== null &&
    latNum >= -90 &&
    latNum <= 90 &&
    lonNum >= -180 &&
    lonNum <= 180;
  updateObserverCoordsStatus(dict, hasAnyTyped && !typedValidPair);
}

function renderDictLibrary(dict) {
  const container = document.getElementById('dict-library-list');
  if (!container) return;
  const labels = getUILabels(dict);
  const baseDict = getActiveBaseDictionary();
  const primaryInfo = getPrimaryDictionaryInfo();
  const hasCustomPrimary = Boolean(primaryInfo.entry);
  container.innerHTML = '';

  // Base built-in dictionary row
  const baseRow = document.createElement('div');
  baseRow.className = `dict-lib-item${!hasCustomPrimary ? ' is-primary' : ''}`;
  baseRow.innerHTML = `
    <div class="dict-lib-head">
      <div>
        <div class="dict-lib-title"></div>
        <div class="dict-lib-meta"></div>
      </div>
    </div>
    <div class="dict-lib-controls">
      <button type="button" class="icon-btn-tiny${!hasCustomPrimary ? ' is-active' : ''}" data-act="make-builtin-primary"></button>
    </div>
  `;
  baseRow.querySelector('.dict-lib-title').textContent = baseDict.meta?.name || labels.app_title;
  baseRow.querySelector('.dict-lib-meta').textContent =
    `${baseDict.meta?.lang || 'ru-RU'} · ${labels.dict_scope_personal}`;
  const builtinRoleBtn = baseRow.querySelector('[data-act="make-builtin-primary"]');
  builtinRoleBtn.textContent = labels.dict_role_primary;
  builtinRoleBtn.addEventListener('click', async () => {
    if (!hasCustomPrimary) return;
    const nextList = (appState.dictionaries || []).map(entry =>
      entry.role === 'primary' ? { ...entry, role: 'addon' } : entry
    );
    appState.dictionaries = nextList;
    appState.dictionaryMode = 'default';
    await extBridge.saveState({
      dictionaries: nextList,
      dictionaryMode: 'default',
      customDictionary: null
    });
    renderUI();
  });
  container.appendChild(baseRow);

  const list = appState.dictionaries || [];
  if (!list.length) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'dict-lib-empty';
    emptyEl.textContent = labels.dict_library_empty;
    container.appendChild(emptyEl);
    return;
  }

  list.forEach(entry => {
    const isPrimary = entry.enabled && entry.role === 'primary';
    const item = document.createElement('div');
    item.className = `dict-lib-item${isPrimary ? ' is-primary' : ''}${entry.enabled ? '' : ' is-disabled'}`;
    item.innerHTML = `
      <div class="dict-lib-head">
        <div>
          <div class="dict-lib-title"></div>
          <div class="dict-lib-meta"></div>
        </div>
      </div>
      <div class="dict-lib-controls">
        <button type="button" class="icon-btn-tiny${entry.enabled ? ' is-active' : ''}" data-act="toggle-enable"></button>
        <button type="button" class="icon-btn-tiny${isPrimary ? ' is-active' : ''}" data-act="toggle-role"></button>
        <button type="button" class="icon-btn-tiny" data-act="toggle-scope"></button>
        <button type="button" class="icon-btn-tiny danger" data-act="remove-dict"></button>
      </div>
    `;
    const metaDesc = entry.data?.meta?.description ? ` · ${entry.data.meta.description}` : '';
    item.querySelector('.dict-lib-title').textContent = entry.data?.meta?.name || entry.id;
    item.querySelector('.dict-lib-meta').textContent = `${entry.data?.meta?.lang || ''}${metaDesc}`;

    const enableBtn = item.querySelector('[data-act="toggle-enable"]');
    enableBtn.textContent = entry.enabled ? labels.dict_enabled_on : labels.dict_enabled_off;
    enableBtn.addEventListener('click', async () => {
      const nextList = appState.dictionaries.map(d => {
        if (d.id !== entry.id) return d;
        const nextEnabled = !d.enabled;
        return {
          ...d,
          enabled: nextEnabled,
          role: nextEnabled ? d.role : 'addon'
        };
      });
      if (entry.enabled && appState.activeTodayDictId === entry.id) {
        appState.activeTodayDictId = 'primary';
      }
      appState.dictionaries = nextList;
      await extBridge.saveState({
        dictionaries: nextList,
        activeTodayDictId: appState.activeTodayDictId
      });
      renderUI();
    });

    const roleBtn = item.querySelector('[data-act="toggle-role"]');
    roleBtn.textContent = isPrimary ? labels.dict_role_primary : labels.dict_role_addon;
    roleBtn.addEventListener('click', async () => {
      let nextList;
      if (isPrimary) {
        nextList = appState.dictionaries.map(d =>
          d.id === entry.id ? { ...d, role: 'addon' } : d
        );
      } else {
        nextList = appState.dictionaries.map(d => {
          if (d.id === entry.id) return { ...d, enabled: true, role: 'primary' };
          return d.role === 'primary' ? { ...d, role: 'addon' } : d;
        });
        if (appState.activeTodayDictId === entry.id) {
          appState.activeTodayDictId = 'primary';
        }
      }
      appState.dictionaries = nextList;
      await extBridge.saveState({
        dictionaries: nextList,
        activeTodayDictId: appState.activeTodayDictId,
        dictionaryMode: nextList.some(d => d.enabled && d.role === 'primary') ? 'custom' : 'default'
      });
      renderUI();
    });

    const scopeBtn = item.querySelector('[data-act="toggle-scope"]');
    scopeBtn.textContent =
      entry.scope === 'general' ? labels.dict_scope_general : labels.dict_scope_personal;
    scopeBtn.addEventListener('click', async () => {
      const nextList = appState.dictionaries.map(d =>
        d.id === entry.id
          ? { ...d, scope: d.scope === 'general' ? 'personal' : 'general' }
          : d
      );
      appState.dictionaries = nextList;
      await extBridge.saveState({ dictionaries: nextList });
      renderUI();
    });

    const removeBtn = item.querySelector('[data-act="remove-dict"]');
    removeBtn.textContent = labels.btn_remove_dict;
    removeBtn.addEventListener('click', async () => {
      const nextList = appState.dictionaries.filter(d => d.id !== entry.id);
      appState.dictionaries = nextList;
      if (appState.activeTodayDictId === entry.id) {
        appState.activeTodayDictId = 'primary';
      }
      await extBridge.saveState({
        dictionaries: nextList,
        activeTodayDictId: appState.activeTodayDictId,
        dictionaryMode: nextList.some(d => d.enabled && d.role === 'primary') ? 'custom' : 'default'
      });
      renderUI();
    });

    container.appendChild(item);
  });
}

function syncCheckpointTimeUI(dict = getActiveDictionary()) {
  const labels = getUILabels(dict);
  const now = new Date();
  const defaultMap = { morning: '08:30', day: '13:30', evening: '20:30' };
  const solarHintMap = {
    morning: labels.label_checkpoint_auto_solar_sunrise || '',
    day: labels.label_checkpoint_auto_solar_noon || '',
    evening: labels.label_checkpoint_auto_solar_sunset || ''
  };
  ['morning', 'day', 'evening'].forEach(slot => {
    const timeEl = document.getElementById(`input-time-${slot}`);
    const autoEl = document.getElementById(`input-${slot}-auto-solar`);
    if (!timeEl) return;
    const autoSolar = autoEl ? autoEl.checked : appState.notifications[`${slot}AutoSolar`] !== false;
    const manualVal = appState.notifications[slot] || defaultMap[slot];
    if (autoSolar) {
      timeEl.value = resolveCheckpointSolarTimeStr(slot, now, manualVal);
      timeEl.disabled = true;
      if (solarHintMap[slot]) timeEl.title = solarHintMap[slot];
    } else {
      timeEl.value = manualVal;
      timeEl.disabled = false;
      timeEl.removeAttribute('title');
    }
  });
}

function renderSettingsPanel(dict) {
  const labels = getUILabels(dict);
  const birthInput = document.getElementById('input-birth-date');
  const birthPicker = document.getElementById('input-birth-date-picker');
  const displayBirth = formatIsoToDisplayDate(appState.birthDate);
  if (typeof document.activeElement === 'undefined' || document.activeElement !== birthInput || !displayBirth) {
    birthInput.value = displayBirth;
  }
  if (birthPicker) {
    birthPicker.value = appState.birthDate || '';
  }
  document.getElementById('input-birth-time').value = appState.birthTime || '';

  const profileBox = document.getElementById('profile-summary-box');
  if (appState.birthDate) {
    const personal = computePersonalState(appState.birthDate, new Date(), new Date(), appState.birthTime);
    const prof = dict.profiles[personal.profileKey];
    const age = dict.age_classes[personal.ageClassKey];
    profileBox.classList.remove('hidden');
    profileBox.innerHTML = `
      <strong>${prof.title}</strong> · ${age.title}<br/>
      <span>${prof.short_desc} (${labels.label_birth_lunar_age}: ${personal.birthMoonAge.toFixed(1)} ${labels.moon_age_unit})</span>
    `;
  } else {
    profileBox.classList.add('hidden');
    profileBox.innerHTML = '';
  }

  updateObserverCoordsUI(dict);

  document.getElementById('input-morning-enabled').checked = Boolean(
    appState.notifications.morningEnabled
  );
  document.getElementById('input-day-enabled').checked = Boolean(
    appState.notifications.dayEnabled
  );
  document.getElementById('input-evening-enabled').checked = Boolean(
    appState.notifications.eveningEnabled
  );
  document.getElementById('input-alarm-push-enabled').checked = Boolean(
    appState.notifications.alarmPushEnabled
  );
  const alarmLoudEl = document.getElementById('input-alarm-loud-enabled');
  if (alarmLoudEl) {
    alarmLoudEl.checked = Boolean(appState.notifications.alarmLoudEnabled);
  }
  ['morning', 'day', 'evening'].forEach(slot => {
    const autoEl = document.getElementById(`input-${slot}-auto-solar`);
    if (autoEl) {
      autoEl.checked = appState.notifications[`${slot}AutoSolar`] !== false;
    }
  });
  syncCheckpointTimeUI(dict);

  // Built-in language & Multi-Dictionary Library
  document.getElementById('select-builtin-lang').value = appState.builtinLang || detectDefaultLang();
  renderDictLibrary(dict);

  // Appearance: Theme & Font Size
  const isLightTheme = appState.theme === 'light';
  const btnThemeDark = document.getElementById('theme-btn-dark');
  const btnThemeLight = document.getElementById('theme-btn-light');
  if (btnThemeDark) btnThemeDark.classList.toggle('active', !isLightTheme);
  if (btnThemeLight) btnThemeLight.classList.toggle('active', isLightTheme);

  const fontSize =
    appState.fontSize === 'large' || appState.fontSize === 'xlarge'
      ? appState.fontSize
      : 'normal';
  const btnFontNormal = document.getElementById('font-btn-normal');
  const btnFontLarge = document.getElementById('font-btn-large');
  const btnFontXlarge = document.getElementById('font-btn-xlarge');
  if (btnFontNormal) btnFontNormal.classList.toggle('active', fontSize === 'normal');
  if (btnFontLarge) btnFontLarge.classList.toggle('active', fontSize === 'large');
  if (btnFontXlarge) btnFontXlarge.classList.toggle('active', fontSize === 'xlarge');

  const showColors = appState.showPhaseColors !== false;
  const btnColorsOn = document.getElementById('phase-colors-btn-on');
  const btnColorsOff = document.getElementById('phase-colors-btn-off');
  if (btnColorsOn) btnColorsOn.classList.toggle('active', showColors);
  if (btnColorsOff) btnColorsOff.classList.toggle('active', !showColors);

  populateVoiceSelector();
}

function populateVoiceSelector() {
  const select = document.getElementById('select-voice');
  const voices = getVoicesList();
  const dict = getActiveDictionary();
  const labels = getUILabels(dict);
  const langPrefix = (dict.meta?.lang || 'ru-RU').split('-')[0].toLowerCase();

  select.innerHTML = '';

  const autoOpt = document.createElement('option');
  autoOpt.value = '';
  autoOpt.textContent = `${labels.label_voice_auto} (${dict.meta?.lang || 'ru-RU'})`;
  select.appendChild(autoOpt);

  const sorted = [...voices].sort((a, b) => {
    const aMatch = a.lang.toLowerCase().startsWith(langPrefix) ? 0 : 1;
    const bMatch = b.lang.toLowerCase().startsWith(langPrefix) ? 0 : 1;
    if (aMatch !== bMatch) return aMatch - bMatch;
    return a.name.localeCompare(b.name);
  });

  sorted.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.voiceURI;
    opt.textContent = `${v.name} (${v.lang})`;
    select.appendChild(opt);
  });

  select.value = appState.selectedVoiceURI || '';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// =========================================================================
// Reminder Calculators & Form Helpers
// =========================================================================
function syncLunarTimeSliderLabel(dayNum = null, dict = getActiveDictionary()) {
  const labelEl = document.getElementById('label-lunar-time-slider');
  if (!labelEl) return;
  const selectEl = document.getElementById('input-lunar-day');
  const safeDay = Math.max(1, Math.min(30, Number(dayNum || selectEl?.value) || 1));
  const labels = getUILabels(dict);
  const lang = dict?.meta?.lang || 'ru-RU';
  const baseLang = lang.split('-')[0].toLowerCase();
  const dayOrd =
    baseLang === 'ru'
      ? `${safeDay}-х`
      : baseLang === 'en'
      ? toEnglishOrdinal(safeDay)
      : baseLang === 'fr'
      ? (safeDay === 1 ? '1er' : `${safeDay}e`)
      : String(safeDay);
  const tpl = labels.label_lunar_time_slider_day;
  labelEl.textContent = tpl
    ? tpl.replace('{day}', dayOrd)
    : (labels.label_lunar_time_slider || 'Время внутри лунных суток');
}

function updateLunarTimeSlider(dayNum = null, preferredMinutes = null) {
  const selectEl = document.getElementById('input-lunar-day');
  const sliderEl = document.getElementById('input-lunar-time-slider');
  const boundsEl = document.getElementById('lunar-range-bounds');
  const readoutEl = document.getElementById('lunar-time-slider-value');
  if (!selectEl || !sliderEl || !boundsEl || !readoutEl) return;

  const targetDay = dayNum || Number(selectEl.value) || 1;
  const dict = getActiveDictionary();
  syncLunarTimeSliderLabel(targetDay, dict);
  const found = findNextLunarDayInterval(targetDay, new Date());
  lunarSliderInterval = found;

  const startMs = found.startDate.getTime();
  const endMs = found.endDate.getTime();
  const spanMins = Math.max(5, Math.floor((endMs - startMs) / 60000));
  const maxStep = Math.max(0, Math.floor(spanMins / 5));

  sliderEl.min = '0';
  sliderEl.max = String(maxStep);
  sliderEl.step = '1';

  const targetDate = resolveTimeInLunarInterval(
    found.startDate,
    found.endDate,
    preferredMinutes !== null ? preferredMinutes : lunarSliderMinutes
  );
  const stepVal = Math.max(0, Math.min(maxStep, Math.round((targetDate.getTime() - startMs) / 300000)));
  sliderEl.value = String(stepVal);

  lunarSliderMinutes = targetDate.getHours() * 60 + targetDate.getMinutes();
  boundsEl.textContent = isSameCalendarDay(found.startDate, found.endDate)
    ? `${formatDDMM(found.startDate)} · ${formatHM(found.startDate)}–${formatHM(found.endDate)}`
    : `${formatDDMM(found.startDate)} · ${formatHM(found.startDate)} — ${formatDDMM(found.endDate)} · ${formatHM(found.endDate)}`;
  const zodiacEl = document.getElementById('lunar-range-zodiac');
  if (zodiacEl) {
    const startSign = getLocalizedZodiacSign(dict, getMoonPhaseInfo(found.startDate).zodiacSign);
    const endSign = getLocalizedZodiacSign(dict, getMoonPhaseInfo(found.endDate).zodiacSign);
    zodiacEl.textContent = startSign === endSign ? startSign : `${startSign} → ${endSign}`;
  }
  readoutEl.textContent = formatLunarSliderReadout(targetDate, dict);
}

function handleLunarSliderInput() {
  const sliderEl = document.getElementById('input-lunar-time-slider');
  const readoutEl = document.getElementById('lunar-time-slider-value');
  if (!sliderEl || !readoutEl || !lunarSliderInterval) return;

  const startMs = lunarSliderInterval.startDate.getTime();
  const endMs = lunarSliderInterval.endDate.getTime();
  const stepIdx = Number(sliderEl.value) || 0;
  const clampedMs = Math.min(Math.max(startMs + 60000, startMs + stepIdx * 300000), endMs - 60000);
  const dt = new Date(clampedMs);
  lunarSliderMinutes = dt.getHours() * 60 + dt.getMinutes();
  readoutEl.textContent = formatLunarSliderReadout(dt, getActiveDictionary());
}

function updateCalendarDateCalcPreview() {
  const dict = getActiveDictionary();
  const labels = getUILabels(dict);
  const val = document.getElementById('input-calendar-date').value;
  const box = document.getElementById('date-calc-preview');
  const isoDate = parseDisplayOrIsoDate(val);
  const parsed = isoDate ? parseBirthDateString(isoDate) : null;
  if (!parsed) {
    box.textContent = labels.label_select_date_preview;
    return;
  }
  const timeVal = document.getElementById('input-calendar-time')?.value || '09:00';
  const [hh, mm] = timeVal.split(':').map(Number);
  const targetAt = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), hh || 0, mm || 0, 0, 0);
  const summary = getCalendarDayLunarSummary(parsed, targetAt);
  const primaryInfo = getPrimaryDictionaryInfo();
  const effBirthDate = getEffectiveBirthDate(primaryInfo.scope);
  const personal = effBirthDate
    ? computePersonalState(effBirthDate, parsed, targetAt, appState.birthTime)
    : null;
  const signName = getLocalizedZodiacSign(dict, summary.phaseInfo.zodiacSign);
  const { lunarPrefix, phasePart } = formatLunarDayAndPhaseParts(
    summary.activeLunarDay,
    targetAt,
    labels,
    dict
  );
  box.innerHTML = '';
  const primaryLineEl = document.createElement('div');
  primaryLineEl.className = 'calc-preview-line';
  primaryLineEl.textContent = lunarPrefix;
  box.appendChild(primaryLineEl);
  const detailsLineEl = document.createElement('div');
  detailsLineEl.className = 'calc-preview-line';
  detailsLineEl.textContent = `${phasePart} · ${signName} · ${summary.phaseInfo.illuminationExact.toFixed(1)}%`;
  box.appendChild(detailsLineEl);
  if (personal) {
    const phaseTitle = dict.phases[personal.phaseKey]?.title || '';
    const secondaryLineEl = document.createElement('div');
    secondaryLineEl.className = 'calc-preview-line is-secondary';
    secondaryLineEl.textContent = `${labels.label_phase_prefix}: ${phaseTitle}`;
    box.appendChild(secondaryLineEl);
  }
}

function formatIcsUtc(date) {
  const d = date instanceof Date ? date : new Date(date);
  const pad = n => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

function escapeIcsText(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function unescapeIcsText(str) {
  return String(str ?? '')
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

function foldIcsLine(line) {
  const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  const chunks = [];
  let current = '';
  let currentBytes = 0;
  for (const ch of String(line)) {
    const chBytes = encoder ? encoder.encode(ch).length : (ch.charCodeAt(0) > 127 ? 2 : 1);
    if (current && currentBytes + chBytes > 72) {
      chunks.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current) chunks.push(current);
  return chunks.join('\r\n');
}

function parseIcsDateValue(raw) {
  const val = String(raw || '').trim();
  const dtMatch = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/.exec(val);
  if (dtMatch) {
    const y = Number(dtMatch[1]);
    const m = Number(dtMatch[2]) - 1;
    const d = Number(dtMatch[3]);
    const hh = Number(dtMatch[4]);
    const mm = Number(dtMatch[5]);
    const ss = Number(dtMatch[6]);
    const dt = dtMatch[7] === 'Z'
      ? new Date(Date.UTC(y, m, d, hh, mm, ss))
      : new Date(y, m, d, hh, mm, ss);
    return Number.isNaN(dt.getTime()) ? null : { date: dt, hasTime: true };
  }
  const dMatch = /^(\d{4})(\d{2})(\d{2})$/.exec(val);
  if (dMatch) {
    const y = Number(dMatch[1]);
    const m = Number(dMatch[2]) - 1;
    const d = Number(dMatch[3]);
    const dt = new Date(y, m, d, 9, 0, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : { date: dt, hasTime: false };
  }
  return null;
}

function reminderDedupeKey(rem) {
  const textKey = String(rem?.text || '').trim().toLowerCase();
  const minsKey = typeof rem?.timeMinutes === 'number' ? rem.timeMinutes : '';
  if (rem?.mode === 'lunar') {
    return `lunar|${Number(rem.lunarDay) || 1}|${rem.repeatMonthly ? 1 : 0}|${minsKey}|${textKey}`;
  }
  if (rem?.mode === 'solar_daily') {
    return `solar_daily|${String(rem.solarSlot || 'sunrise')}|${rem.repeatDaily ? 1 : 0}|${textKey}`;
  }
  if (rem?.mode === 'light_alt') {
    return `light_alt|${rem.lightBody === 'moon' ? 'moon' : 'sun'}|${Number(rem.targetAltDeg || 0).toFixed(1)}|${rem.lightBranch === 'up' ? 'up' : 'down'}|${rem.trackAltitude !== false ? 1 : 0}|${minsKey}|${textKey}`;
  }
  if (rem?.mode === 'solar_year') {
    return `solar_year|${Math.round(norm360(Number(rem.solarLon) || 0))}|${rem.repeatYearly ? 1 : 0}|${minsKey}|${textKey}`;
  }
  return `date|${String(rem?.dateISO || '')}|${minsKey}|${textKey}`;
}

function buildRemindersIcs(reminders, dict) {
  const labels = getUILabels(dict);
  const now = new Date();
  const stamp = formatIcsUtc(now);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lunar Rhythm Navigator//Lunar Alarm//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(labels.reminders_heading || 'Lunar Alarm')}`
  ];

  reminders.forEach((rem, rIdx) => {
    if (!rem) return;
    const text = String(rem.text || '').trim();
    const isEmptyText = !text;
    const mode =
      rem.mode === 'date' || rem.mode === 'solar_daily' || rem.mode === 'solar_year' || rem.mode === 'light_alt'
        ? rem.mode
        : 'lunar';
    const repeatFlag =
      (mode === 'lunar' && Boolean(rem.repeatMonthly)) ||
      (mode === 'solar_daily' && Boolean(rem.repeatDaily)) ||
      (mode === 'light_alt' && rem.repeatDaily !== false) ||
      (mode === 'solar_year' && Boolean(rem.repeatYearly));
    const enabled = rem.enabled !== false;
    const groupId = String(rem.id || `rem_${Date.now()}_${rIdx}`);
    const timeMinutes =
      typeof rem.timeMinutes === 'number' && Number.isFinite(rem.timeMinutes)
        ? rem.timeMinutes
        : (rem.nextTriggerAt
            ? new Date(rem.nextTriggerAt).getHours() * 60 + new Date(rem.nextTriggerAt).getMinutes()
            : 540);
    const color = rem.color || 'none';
    let lunarDay = Number(rem.lunarDay) || 1;

    const occurrences = [];
    if (mode === 'lunar') {
      const count = repeatFlag ? 12 : 1;
      let cursor = new Date(now.getTime());
      for (let i = 0; i < count; i++) {
        let occ;
        if (!repeatFlag && rem.nextTriggerAt && rem.nextTriggerAt > now.getTime()) {
          occ = new Date(rem.nextTriggerAt);
        } else {
          occ = findNextTriggerForLunarReminder(lunarDay, timeMinutes, cursor).triggerDate;
        }
        occurrences.push(occ);
        cursor = new Date(occ.getTime() + 5 * 86400000);
      }
    } else if (mode === 'solar_daily') {
      const count = repeatFlag ? 7 : 1;
      let cursor = new Date(now.getTime());
      for (let i = 0; i < count; i++) {
        const occ = (!repeatFlag && rem.nextTriggerAt && rem.nextTriggerAt > now.getTime())
          ? new Date(rem.nextTriggerAt)
          : findNextTriggerForSolarDaily(rem.solarSlot || 'sunrise', cursor).triggerDate;
        occurrences.push(occ);
        cursor = new Date(occ.getTime() + 18 * 3600000);
      }
    } else if (mode === 'light_alt') {
      const count = repeatFlag ? 7 : 1;
      let cursor = new Date(now.getTime());
      for (let i = 0; i < count; i++) {
        const occ = (!repeatFlag && rem.nextTriggerAt && rem.nextTriggerAt > now.getTime())
          ? new Date(rem.nextTriggerAt)
          : findNextTriggerForLightAlt(
              rem.lightBody === 'moon' ? 'moon' : 'sun',
              Number(rem.targetAltDeg) || 0,
              rem.lightBranch === 'up' ? 'up' : 'down',
              timeMinutes,
              cursor,
              rem.trackAltitude !== false
            ).triggerDate;
        occurrences.push(occ);
        cursor = new Date(occ.getTime() + 18 * 3600000);
      }
    } else if (mode === 'solar_year') {
      const lon = norm360(Number(rem.solarLon) || 0);
      const count = repeatFlag ? 2 : 1;
      let cursor = new Date(now.getTime());
      for (let i = 0; i < count; i++) {
        const occ = (!repeatFlag && rem.nextTriggerAt && rem.nextTriggerAt > now.getTime())
          ? new Date(rem.nextTriggerAt)
          : findNextDateForSolarLon(lon, cursor, timeMinutes).triggerDate;
        occurrences.push(occ);
        cursor = new Date(occ.getTime() + 60 * 86400000);
      }
    } else {
      const parsed = rem.dateISO ? parseBirthDateString(rem.dateISO) : null;
      const hh = Math.floor(timeMinutes / 60);
      const mm = timeMinutes % 60;
      const targetAt = parsed
        ? new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), hh, mm, 0, 0)
        : (rem.nextTriggerAt ? new Date(rem.nextTriggerAt) : new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0));
      if (!Number(rem.lunarDay)) {
        lunarDay = getCalendarDayLunarSummary(targetAt, targetAt).activeLunarDay;
      }
      occurrences.push(targetAt);
    }

    let desc = '';
    if (mode === 'lunar') {
      desc = `${lunarDay} ${labels.lunar_day_full}${repeatFlag ? ` (${labels.label_every_month})` : ''} · Lunar Rhythm Navigator`;
    } else if (mode === 'solar_daily') {
      const slotTitle = stripLeadingOrderNumber(labels[`solar_slot_${rem.solarSlot}_title`] || rem.solarSlot);
      desc = `☀ ${slotTitle}${repeatFlag ? ` (${labels.badge_repeat_daily})` : ''} · Lunar Rhythm Navigator`;
    } else if (mode === 'light_alt') {
      const altVal = Number(rem.targetAltDeg) || 0;
      const altStr = `${altVal >= 0 ? '+' : '-'}${Math.abs(altVal).toFixed(1)}°`;
      const bodyWord = rem.lightBody === 'moon' ? (labels.tab_mode_moon || 'Луна') : (labels.tab_mode_sun || 'Солнце');
      desc = `📷 ${bodyWord} ${altStr}${repeatFlag ? ` (${labels.badge_repeat_daily})` : ''} · Lunar Rhythm Navigator`;
    } else if (mode === 'solar_year') {
      const lon = Math.round(norm360(Number(rem.solarLon) || 0));
      desc = `☉ ${lon}°${repeatFlag ? ` (${labels.badge_repeat_yearly})` : ''} · Lunar Rhythm Navigator`;
    } else {
      desc = `${rem.dateISO || toISODate(occurrences[0])} (${lunarDay} ${labels.lunar_day_short}) · Lunar Rhythm Navigator`;
    }

    const icsSummary = isEmptyText ? (getReminderMetaText(rem, labels, dict) || labels.reminders_heading || 'Lunar Alarm') : text;
    occurrences.forEach((occ, idx) => {
      const endDt = new Date(occ.getTime() + 3600000);
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${groupId}-${idx}@lunar-rhythm.local`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART:${formatIcsUtc(occ)}`);
      lines.push(`DTEND:${formatIcsUtc(endDt)}`);
      lines.push(`SUMMARY:${escapeIcsText(icsSummary)}`);
      lines.push(`DESCRIPTION:${escapeIcsText(desc)}`);
      lines.push('CATEGORIES:LUNAR-RHYTHM');
      lines.push(`X-LUNAR-RHYTHM-ID:${escapeIcsText(groupId)}`);
      lines.push(`X-LUNAR-MODE:${mode}`);
      lines.push(`X-LUNAR-DAY:${lunarDay}`);
      lines.push(`X-LUNAR-REPEAT:${repeatFlag ? '1' : '0'}`);
      lines.push(`X-LUNAR-ENABLED:${enabled ? '1' : '0'}`);
      lines.push(`X-LUNAR-TIME:${timeMinutes}`);
      if (isEmptyText) {
        lines.push('X-LUNAR-EMPTY-TEXT:1');
      }
      if (mode === 'solar_daily' && rem.solarSlot) {
        lines.push(`X-SOLAR-SLOT:${escapeIcsText(rem.solarSlot)}`);
      }
      if (mode === 'light_alt') {
        lines.push(`X-LIGHT-BODY:${rem.lightBody === 'moon' ? 'moon' : 'sun'}`);
        lines.push(`X-LIGHT-ALT:${Number.isFinite(Number(rem.targetAltDeg)) ? Number(rem.targetAltDeg).toFixed(2) : '0.00'}`);
        lines.push(`X-LIGHT-BRANCH:${rem.lightBranch === 'up' ? 'up' : 'down'}`);
        lines.push(`X-LIGHT-TRACK:${rem.trackAltitude !== false ? '1' : '0'}`);
      }
      if (mode === 'solar_year') {
        lines.push(`X-SOLAR-LON:${Math.round(norm360(Number(rem.solarLon) || 0))}`);
      }
      if (color && color !== 'none') {
        lines.push(`X-LUNAR-COLOR:${escapeIcsText(color)}`);
      }
      if (mode === 'date' && rem.dateISO) {
        lines.push(`X-LUNAR-DATE:${rem.dateISO}`);
      }
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeIcsText(icsSummary)}`);
      lines.push('TRIGGER:-PT0M');
      lines.push('END:VALARM');
      lines.push('END:VEVENT');
    });
  });

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

function parseRemindersImportText(rawText) {
  const cleaned = String(rawText || '').replace(/^\uFEFF/, '');
  const trimmed = cleaned.trim();
  if (!trimmed) {
    throw new Error('Empty file');
  }

  // 1. iCalendar (.ics)
  if (/BEGIN:VCALENDAR/i.test(trimmed) || /BEGIN:VEVENT/i.test(trimmed)) {
    const unfolded = cleaned.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
    const rawLines = unfolded.split(/\r?\n/);
    const imported = [];
    const seenGroups = new Set();
    let inEvent = false;
    let inAlarm = false;
    let props = null;
    const now = new Date();

    for (const rawLine of rawLines) {
      const line = rawLine.trim();
      if (!line) continue;
      const upper = line.toUpperCase();
      if (upper === 'BEGIN:VEVENT') {
        inEvent = true;
        inAlarm = false;
        props = {};
        continue;
      }
      if (upper === 'END:VEVENT') {
        if (inEvent && props) {
          const isExplicitEmpty = props['X-LUNAR-EMPTY-TEXT'] === '1';
          const text = isExplicitEmpty ? '' : String(props['SUMMARY'] || props['DESCRIPTION'] || '').trim();
          let xMode = String(props['X-LUNAR-MODE'] || '').trim().toLowerCase();
          if (text || isExplicitEmpty || xMode) {
            const xDay = Number(props['X-LUNAR-DAY']);
            const xRepeat = props['X-LUNAR-REPEAT'] === '1' || String(props['X-LUNAR-REPEAT'] || '').toLowerCase() === 'true';
            const xEnabled = props['X-LUNAR-ENABLED'] === '0' || String(props['X-LUNAR-ENABLED'] || '').toLowerCase() === 'false' ? false : true;
            const xGroupId = String(props['X-LUNAR-RHYTHM-ID'] || '').trim();
            const xColor = String(props['X-LUNAR-COLOR'] || 'none').trim().toLowerCase() || 'none';
            const allowedColors = new Set(['none', 'gold', 'green', 'blue', 'rose', 'purple']);
            const color = allowedColors.has(xColor) ? xColor : 'none';
            const dtParsed = parseIcsDateValue(props['DTSTART']);
            const rawXTime = Number(props['X-LUNAR-TIME']);
            const parsedTimeMins = Number.isFinite(rawXTime)
              ? ((Math.round(rawXTime) % 1440) + 1440) % 1440
              : (dtParsed && dtParsed.hasTime ? dtParsed.date.getHours() * 60 + dtParsed.date.getMinutes() : 540);

            if (!xMode && Number.isInteger(xDay) && xDay >= 1 && xDay <= 30 && !dtParsed && !props['X-LUNAR-DATE']) {
              xMode = 'lunar';
            }

            if (xMode === 'lunar' && Number.isInteger(xDay) && xDay >= 1 && xDay <= 30) {
              const groupKey = xGroupId || `lunar|${xDay}|${xRepeat ? 1 : 0}|${parsedTimeMins}|${text.toLowerCase()}`;
              if (!seenGroups.has(groupKey)) {
                seenGroups.add(groupKey);
                const nextDate = findNextTriggerForLunarReminder(xDay, parsedTimeMins, now).triggerDate;
                imported.push({
                  id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  mode: 'lunar',
                  lunarDay: xDay,
                  dateISO: toISODate(nextDate),
                  timeMinutes: parsedTimeMins,
                  color,
                  text,
                  repeatMonthly: xRepeat,
                  enabled: xEnabled,
                  nextTriggerAt: nextDate.getTime()
                });
              }
            } else if (xMode === 'solar_daily') {
              const rawSlot = String(props['X-SOLAR-SLOT'] || '').trim();
              const slotDef = SOLAR_DAILY_PHASE_DEFS.find(d => d.key === rawSlot) || SOLAR_DAILY_PHASE_DEFS[4];
              const groupKey = xGroupId || `solar_daily|${slotDef.key}|${xRepeat ? 1 : 0}|${text.toLowerCase()}`;
              if (!seenGroups.has(groupKey)) {
                seenGroups.add(groupKey);
                const slot = findNextTriggerForSolarDaily(slotDef.key, now);
                const summary = getCalendarDayLunarSummary(slot.triggerDate, slot.triggerDate);
                imported.push({
                  id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  mode: 'solar_daily',
                  solarSlot: slotDef.key,
                  solarSlotIndex: slotDef.order - 1,
                  lunarDay: summary.activeLunarDay,
                  dateISO: toISODate(slot.triggerDate),
                  timeMinutes: slot.triggerDate.getHours() * 60 + slot.triggerDate.getMinutes(),
                  color,
                  text,
                  repeatDaily: xRepeat,
                  enabled: xEnabled,
                  nextTriggerAt: slot.triggerDate.getTime()
                });
              }
            } else if (xMode === 'light_alt') {
              const body = String(props['X-LIGHT-BODY'] || '').trim().toLowerCase() === 'moon' ? 'moon' : 'sun';
              const rawAlt = Number(props['X-LIGHT-ALT']);
              const targetAltDeg = Number.isFinite(rawAlt) ? rawAlt : 0;
              const branch = String(props['X-LIGHT-BRANCH'] || '').trim().toLowerCase() === 'up' ? 'up' : 'down';
              const trackAltitude = props['X-LIGHT-TRACK'] !== '0';
              const groupKey = xGroupId || `light_alt|${body}|${targetAltDeg.toFixed(1)}|${branch}|${trackAltitude ? 1 : 0}|${parsedTimeMins}|${text.toLowerCase()}`;
              if (!seenGroups.has(groupKey)) {
                seenGroups.add(groupKey);
                const res = findNextTriggerForLightAlt(body, targetAltDeg, branch, parsedTimeMins, now, trackAltitude);
                const trig = res.triggerDate;
                const summary = getCalendarDayLunarSummary(trig, trig);
                imported.push({
                  id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  mode: 'light_alt',
                  lightBody: body,
                  targetAltDeg: Number(targetAltDeg.toFixed(2)),
                  lightBranch: branch,
                  trackAltitude,
                  lunarDay: summary.activeLunarDay,
                  dateISO: toISODate(trig),
                  timeMinutes: trig.getHours() * 60 + trig.getMinutes(),
                  color,
                  text,
                  repeatDaily: props['X-LUNAR-REPEAT'] !== '0',
                  enabled: xEnabled,
                  nextTriggerAt: trig.getTime()
                });
              }
            } else if (xMode === 'solar_year') {
              const rawLon = Number(props['X-SOLAR-LON']);
              const lon = norm360(Number.isFinite(rawLon) ? rawLon : 0);
              const groupKey = xGroupId || `solar_year|${Math.round(lon)}|${xRepeat ? 1 : 0}|${parsedTimeMins}|${text.toLowerCase()}`;
              if (!seenGroups.has(groupKey)) {
                seenGroups.add(groupKey);
                const occ = findNextDateForSolarLon(lon, now, parsedTimeMins);
                const summary = getCalendarDayLunarSummary(occ.triggerDate, occ.triggerDate);
                imported.push({
                  id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  mode: 'solar_year',
                  solarLon: lon,
                  lunarDay: summary.activeLunarDay,
                  dateISO: toISODate(occ.triggerDate),
                  timeMinutes: parsedTimeMins,
                  color,
                  text,
                  repeatYearly: xRepeat,
                  enabled: xEnabled,
                  nextTriggerAt: occ.triggerDate.getTime()
                });
              }
            } else {
              const dateISO = parseDisplayOrIsoDate(props['X-LUNAR-DATE'] || '') || (dtParsed ? toISODate(dtParsed.date) : null);
              if (dateISO) {
                const parsedDate = parseBirthDateString(dateISO) || (dtParsed ? dtParsed.date : now);
                const hh = Math.floor(parsedTimeMins / 60);
                const mm = parsedTimeMins % 60;
                const targetAt = dtParsed && dtParsed.hasTime && !props['X-LUNAR-DATE']
                  ? dtParsed.date
                  : new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate(), hh, mm, 0, 0);
                const lunarDay =
                  Number.isInteger(xDay) && xDay >= 1 && xDay <= 30
                    ? xDay
                    : getCalendarDayLunarSummary(parsedDate, targetAt).activeLunarDay;
                const groupKey = xGroupId || `date|${dateISO}|${parsedTimeMins}|${text.toLowerCase()}`;
                if (!seenGroups.has(groupKey)) {
                  seenGroups.add(groupKey);
                  imported.push({
                    id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    mode: 'date',
                    lunarDay,
                    dateISO,
                    timeMinutes: targetAt.getHours() * 60 + targetAt.getMinutes(),
                    color,
                    text,
                    repeatMonthly: false,
                    enabled: xEnabled,
                    nextTriggerAt: targetAt.getTime()
                  });
                }
              }
            }
          }
        }
        inEvent = false;
        inAlarm = false;
        props = null;
        continue;
      }
      if (!inEvent) continue;
      if (upper === 'BEGIN:VALARM') {
        inAlarm = true;
        continue;
      }
      if (upper === 'END:VALARM') {
        inAlarm = false;
        continue;
      }
      if (inAlarm) continue;

      const colonIdx = line.indexOf(':');
      if (colonIdx <= 0) continue;
      const keyPart = line.slice(0, colonIdx);
      const valPart = line.slice(colonIdx + 1);
      const propName = keyPart.split(';')[0].trim().toUpperCase();
      if (!(propName in props)) {
        props[propName] = unescapeIcsText(valPart);
      }
    }
    return imported;
  }

  // 2. JSON fallback (array of reminders or { reminders: [...] })
  const parsed = JSON.parse(trimmed);
  const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.reminders) ? parsed.reminders : null);
  if (!list) {
    throw new Error('Unsupported format');
  }
  const now = new Date();
  const allowedColors = new Set(['none', 'gold', 'green', 'blue', 'rose', 'purple']);
  const imported = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const text = String(item.text || '').trim();
    const hasStructuredTrigger = Boolean(item.mode || item.lunarDay || item.dateISO || item.solarSlot || item.solarLon !== undefined);
    if (!text && !hasStructuredTrigger) continue;
    const mode =
      item.mode === 'date' || item.mode === 'solar_daily' || item.mode === 'solar_year' || item.mode === 'light_alt'
        ? item.mode
        : 'lunar';
    const enabled = item.enabled !== false;
    const timeMinutes =
      typeof item.timeMinutes === 'number' && Number.isFinite(item.timeMinutes)
        ? ((Math.round(item.timeMinutes) % 1440) + 1440) % 1440
        : 540;
    const color = allowedColors.has(item.color) ? item.color : 'none';
    if (mode === 'lunar') {
      const lunarDay = Number(item.lunarDay);
      if (!Number.isInteger(lunarDay) || lunarDay < 1 || lunarDay > 30) continue;
      const nextDate = findNextTriggerForLunarReminder(lunarDay, timeMinutes, now).triggerDate;
      imported.push({
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'lunar',
        lunarDay,
        dateISO: toISODate(nextDate),
        timeMinutes,
        color,
        text,
        repeatMonthly: Boolean(item.repeatMonthly),
        enabled,
        nextTriggerAt: nextDate.getTime()
      });
    } else if (mode === 'solar_daily') {
      const slotDef = SOLAR_DAILY_PHASE_DEFS.find(d => d.key === item.solarSlot) || SOLAR_DAILY_PHASE_DEFS[4];
      const slot = findNextTriggerForSolarDaily(slotDef.key, now);
      const summary = getCalendarDayLunarSummary(slot.triggerDate, slot.triggerDate);
      imported.push({
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'solar_daily',
        solarSlot: slotDef.key,
        solarSlotIndex: slotDef.order - 1,
        lunarDay: summary.activeLunarDay,
        dateISO: toISODate(slot.triggerDate),
        timeMinutes: slot.triggerDate.getHours() * 60 + slot.triggerDate.getMinutes(),
        color,
        text,
        repeatDaily: item.repeatDaily !== false,
        enabled,
        nextTriggerAt: slot.triggerDate.getTime()
      });
    } else if (mode === 'light_alt') {
      const body = item.lightBody === 'moon' ? 'moon' : 'sun';
      const targetAltDeg = Number.isFinite(Number(item.targetAltDeg)) ? Number(item.targetAltDeg) : 0;
      const branch = item.lightBranch === 'up' ? 'up' : 'down';
      const trackAltitude = item.trackAltitude !== false;
      const res = findNextTriggerForLightAlt(body, targetAltDeg, branch, timeMinutes, now, trackAltitude);
      const trig = res.triggerDate;
      const summary = getCalendarDayLunarSummary(trig, trig);
      imported.push({
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'light_alt',
        lightBody: body,
        targetAltDeg: Number(targetAltDeg.toFixed(2)),
        lightBranch: branch,
        trackAltitude,
        lunarDay: summary.activeLunarDay,
        dateISO: toISODate(trig),
        timeMinutes: trig.getHours() * 60 + trig.getMinutes(),
        color,
        text,
        repeatDaily: item.repeatDaily !== false,
        enabled,
        nextTriggerAt: trig.getTime()
      });
    } else if (mode === 'solar_year') {
      const lon = norm360(Number(item.solarLon) || 0);
      const occ = findNextDateForSolarLon(lon, now, timeMinutes);
      const summary = getCalendarDayLunarSummary(occ.triggerDate, occ.triggerDate);
      imported.push({
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'solar_year',
        solarLon: lon,
        lunarDay: summary.activeLunarDay,
        dateISO: toISODate(occ.triggerDate),
        timeMinutes,
        color,
        text,
        repeatYearly: item.repeatYearly !== false,
        enabled,
        nextTriggerAt: occ.triggerDate.getTime()
      });
    } else {
      const dateISO = parseDisplayOrIsoDate(item.dateISO || '');
      if (!dateISO) continue;
      const parsedDate = parseBirthDateString(dateISO) || now;
      const hh = Math.floor(timeMinutes / 60);
      const mm = timeMinutes % 60;
      const targetAt = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate(), hh, mm, 0, 0);
      const rawDay = Number(item.lunarDay);
      const lunarDay =
        Number.isInteger(rawDay) && rawDay >= 1 && rawDay <= 30
          ? rawDay
          : getCalendarDayLunarSummary(parsedDate, targetAt).activeLunarDay;
      imported.push({
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'date',
        lunarDay,
        dateISO,
        timeMinutes,
        color,
        text,
        repeatMonthly: false,
        enabled,
        nextTriggerAt: targetAt.getTime()
      });
    }
  }
  return imported;
}

// =========================================================================
// Notify Preview Host (when embedded in AI Studio web workbench)
// =========================================================================
function notifyPreviewHost() {
  if (HAS_CHROME_EXT || window.parent === window) return;
  const now = new Date();
  const todayCtx = getTodayContextDictionary();
  const dict = todayCtx.dict;
  const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
  const summary = getCalendarDayLunarSummary(now, now);
  const personal = effBirthDate
    ? computePersonalState(effBirthDate, now, now, appState.birthTime)
    : null;
  const hasAlarm = Boolean(appState.activeAlarm);
  window.parent.postMessage(
    {
      type: 'LUNAR_EXT_STATE',
      badgeText: hasAlarm ? '🔔' : String(summary.activeLunarDay),
      badgeColor: hasAlarm
        ? ACTIVE_ALARM_BADGE_COLOR
        : (personal && appState.showPhaseColors !== false)
        ? personal.headerColor
        : PHASE_COLORS.neutral,
      mode: personal ? 'B' : 'A',
      zodiac: getLocalizedZodiacSign(dict, summary.phaseInfo.zodiacSign),
      elong: summary.phaseInfo.elong
    },
    '*'
  );
}

// =========================================================================
// Event Wiring & Initialization
// =========================================================================
function bindEvents() {
  // Bottom Navigation Tabs
  const applyActiveTab = (tabName) => {
    const allowed = ['today', 'reminders', 'settings'];
    const target = allowed.includes(tabName) ? tabName : 'today';
    activeTab = target;
    const appEl = document.getElementById('app');
    const heroEl = document.getElementById('hero-card');
    const hideHeader = target === 'reminders' || target === 'settings';
    if (appEl) appEl.classList.toggle('is-header-hidden', hideHeader);
    if (heroEl) heroEl.classList.toggle('hidden', hideHeader);
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset?.tab === target));
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${target}`);
    });
    if (target === 'reminders') {
      ensureLunarDayOptionsPopulated(getActiveDictionary());
    }
  };
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      applyActiveTab(btn.dataset.tab);
    });
  });
  const initialHash = String(window.location?.hash || '').replace(/^#/, '');
  if (initialHash === 'settings' || initialHash === 'reminders' || initialHash === 'today') {
    applyActiveTab(initialHash);
  }

  // Dictionary Addon Tabs above timeline
  const dictTabsBar = document.getElementById('dict-tabs-bar');
  if (dictTabsBar) {
    dictTabsBar.addEventListener('click', async (e) => {
      const btn = e.target.closest('.dict-tab-btn');
      if (!btn) return;
      const nextId = btn.dataset.dictTab || 'primary';
      if (appState.activeTodayDictId === nextId) return;
      appState.activeTodayDictId = nextId;
      await extBridge.saveState({ activeTodayDictId: nextId });
      renderHeroAndToday(getActiveDictionary());
      renderTimelineStrip(getActiveDictionary());
    });
  }

  // Timeline View Toggle (line vs grid) and Grid Month navigation
  document.querySelectorAll('#timeline-view-toggle .tl-view-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const nextView = btn.dataset.tlView === 'grid' ? 'grid' : 'line';
      if (appState.timelineView === nextView) return;
      appState.timelineView = nextView;
      if (nextView === 'grid') {
        calendarGridYear = selectedDate.getFullYear();
        calendarGridMonth = selectedDate.getMonth();
      }
      await extBridge.saveState({ timelineView: nextView });
      renderTimelineStrip(getActiveDictionary());
    });
  });

  const gridPrevBtn = document.getElementById('btn-grid-prev');
  const gridNextBtn = document.getElementById('btn-grid-next');
  const shiftCalendarGridMonth = (delta) => {
    calendarGridMonth += delta;
    while (calendarGridMonth < 0) {
      calendarGridMonth += 12;
      calendarGridYear -= 1;
    }
    while (calendarGridMonth > 11) {
      calendarGridMonth -= 12;
      calendarGridYear += 1;
    }
    renderTimelineStrip(getActiveDictionary());
    const gridEl = document.getElementById('calendar-grid');
    if (gridEl) {
      gridEl.classList.remove('is-swipe-next', 'is-swipe-prev');
      void gridEl.offsetWidth;
      gridEl.classList.add(delta >= 0 ? 'is-swipe-next' : 'is-swipe-prev');
    }
  };
  if (gridPrevBtn) {
    gridPrevBtn.addEventListener('click', () => {
      shiftCalendarGridMonth(-1);
    });
  }
  if (gridNextBtn) {
    gridNextBtn.addEventListener('click', () => {
      shiftCalendarGridMonth(1);
    });
  }

  const gridWrapEl = document.getElementById('calendar-grid-wrap');
  if (gridWrapEl) {
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swipeActive = false;
    let swipeHorizontal = false;
    let suppressGridClickUntil = 0;

    gridWrapEl.addEventListener(
      'click',
      (e) => {
        if (Date.now() < suppressGridClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    gridWrapEl.addEventListener(
      'touchstart',
      (e) => {
        if (appState.timelineView !== 'grid' || e.touches.length !== 1) {
          swipeActive = false;
          return;
        }
        const touch = e.touches[0];
        swipeStartX = touch.clientX;
        swipeStartY = touch.clientY;
        swipeActive = true;
        swipeHorizontal = false;
      },
      { passive: true }
    );

    gridWrapEl.addEventListener(
      'touchmove',
      (e) => {
        if (!swipeActive || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const dx = touch.clientX - swipeStartX;
        const dy = touch.clientY - swipeStartY;
        if (!swipeHorizontal) {
          if (Math.abs(dy) > 16 && Math.abs(dy) >= Math.abs(dx)) {
            swipeActive = false;
            return;
          }
          if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
            swipeHorizontal = true;
          }
        }
        if (swipeHorizontal) {
          const gridEl = document.getElementById('calendar-grid');
          if (gridEl) {
            const dragPx = Math.max(-36, Math.min(36, dx * 0.28));
            gridEl.style.transition = 'none';
            gridEl.style.transform = `translateX(${dragPx}px)`;
          }
        }
      },
      { passive: true }
    );

    const resetSwipeDrag = () => {
      const gridEl = document.getElementById('calendar-grid');
      if (gridEl) {
        gridEl.style.transition = '';
        gridEl.style.transform = '';
      }
    };

    gridWrapEl.addEventListener(
      'touchend',
      (e) => {
        if (!swipeActive) {
          resetSwipeDrag();
          return;
        }
        const touch = e.changedTouches && e.changedTouches[0];
        const dx = touch ? touch.clientX - swipeStartX : 0;
        const dy = touch ? touch.clientY - swipeStartY : 0;
        const wasHorizontal = swipeHorizontal;
        swipeActive = false;
        swipeHorizontal = false;
        resetSwipeDrag();

        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          suppressGridClickUntil = Date.now() + 280;
          shiftCalendarGridMonth(dx < 0 ? 1 : -1);
        } else if (wasHorizontal && Math.abs(dx) > 14) {
          suppressGridClickUntil = Date.now() + 220;
        }
      },
      { passive: true }
    );

    gridWrapEl.addEventListener(
      'touchcancel',
      () => {
        swipeActive = false;
        swipeHorizontal = false;
        resetSwipeDrag();
      },
      { passive: true }
    );
  }

  // Return to Today via context date button or grid month label
  const resetToToday = () => {
    selectedDate = startOfDay(new Date());
    calendarGridYear = selectedDate.getFullYear();
    calendarGridMonth = selectedDate.getMonth();
    document.getElementById('day-note-panel').classList.add('hidden');
    renderUI();
  };
  const gridMonthLabelBtn = document.getElementById('grid-month-label');
  if (gridMonthLabelBtn) {
    gridMonthLabelBtn.addEventListener('click', () => {
      resetToToday();
    });
  }
  const dateContextBtn = document.getElementById('selected-date-label');
  if (dateContextBtn) {
    dateContextBtn.addEventListener('click', () => {
      if (!dateContextBtn.classList.contains('is-returnable')) return;
      resetToToday();
    });
  }

  // Active Alarm Bell (top-left of hero): dismiss alarm, restore badge, and speak reminder
  document.getElementById('btn-active-alarm').addEventListener('click', async () => {
    if (!appState.activeAlarm) return;
    const dict = getActiveDictionary();
    const alarmInfo = appState.activeAlarm;
    stopWebAlarmRing();
    appState.activeAlarm = null;
    appState.ringingAlarm = null;
    await extBridge.saveState({ activeAlarm: null, ringingAlarm: null });
    renderUI();
    const args = getReminderSpeakArgs(alarmInfo.text || '', alarmInfo, dict);
    await speakText(args.text, args.prefix);
  });

  // Loud Alarm Ring Overlay buttons: Speak / Snooze / Dismiss
  const ringSpeakBtn = document.getElementById('btn-alarm-ring-speak');
  if (ringSpeakBtn) {
    ringSpeakBtn.addEventListener('click', async () => {
      const alarmInfo = appState.ringingAlarm || appState.activeAlarm;
      stopWebAlarmRing();
      appState.ringingAlarm = null;
      appState.activeAlarm = null;
      await extBridge.saveState({ ringingAlarm: null, activeAlarm: null });
      renderUI();
      if (alarmInfo) {
        const args = getReminderSpeakArgs(alarmInfo.text || '', alarmInfo, getActiveDictionary());
        await speakText(args.text, args.prefix);
      }
    });
  }
  const ringSnoozeBtn = document.getElementById('btn-alarm-ring-snooze');
  if (ringSnoozeBtn) {
    ringSnoozeBtn.addEventListener('click', async () => {
      const alarmInfo = appState.ringingAlarm || appState.activeAlarm;
      stopWebAlarmRing();
      const snoozeAt = new Date(Date.now() + 10 * 60 * 1000);
      const cleanReminders = (appState.reminders || []).filter(r => !r.isSnooze);
      if (alarmInfo) {
        const summary = getCalendarDayLunarSummary(snoozeAt, snoozeAt);
        const snoozeRem = {
          id: `snooze_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          mode: 'date',
          originalMode: alarmInfo.mode || 'lunar',
          originalLightBody: alarmInfo.lightBody || null,
          isSnooze: true,
          lunarDay: alarmInfo.lunarDay || summary.activeLunarDay,
          dateISO: toISODate(snoozeAt),
          timeMinutes: snoozeAt.getHours() * 60 + snoozeAt.getMinutes(),
          color: 'gold',
          text: alarmInfo.text || '',
          repeatMonthly: false,
          enabled: true,
          nextTriggerAt: snoozeAt.getTime()
        };
        appState.reminders = [snoozeRem, ...cleanReminders];
      }
      appState.ringingAlarm = null;
      appState.activeAlarm = null;
      await extBridge.saveState({
        reminders: appState.reminders,
        ringingAlarm: null,
        activeAlarm: null
      });
      renderUI();
      window.close();
    });
  }
  const ringDismissBtn = document.getElementById('btn-alarm-ring-dismiss');
  if (ringDismissBtn) {
    ringDismissBtn.addEventListener('click', async () => {
      stopWebAlarmRing();
      appState.ringingAlarm = null;
      appState.activeAlarm = null;
      await extBridge.saveState({ ringingAlarm: null, activeAlarm: null });
      renderUI();
      window.close();
    });
  }

  // Hero Celestial Toggle (tap Moon/Sun to persist moon <-> solar mode)
  const heroToggleBtn = document.getElementById('hero-celestial-toggle');
  if (heroToggleBtn) {
    heroToggleBtn.addEventListener('click', async () => {
      const nextMode = appState.heroMode === 'solar' ? 'moon' : 'solar';
      appState.heroMode = nextMode;
      await extBridge.saveState({ heroMode: nextMode });
      renderHeroAndToday(getActiveDictionary());
    });
  }

  // Hero 24h Illumination Bar (tap empty spot to add cyclic light-altitude alarm)
  const heroLightGradientEl = document.getElementById('hero-light-gradient');
  if (heroLightGradientEl) {
    const createLightAlarmAtClientX = async (clientX) => {
      const rect = heroLightGradientEl.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const minuteOfDay = Math.max(0, Math.min(1439, Math.round(ratio * 1440)));
      const isSolarMode = appState.heroMode === 'solar';
      const body = isSolarMode ? 'sun' : 'moon';
      const sample = sampleLightTargetAtMinute(selectedDate, minuteOfDay, body);
      const now = new Date();
      const trig = findNextTriggerForLightAlt(
        body,
        sample.altDeg,
        sample.branch,
        minuteOfDay,
        now,
        sample.isTrackableAlt
      );
      const trigDate = trig.triggerDate;
      const dict = getActiveDictionary();
      const labels = getUILabels(dict);
      const bodyLabel = body === 'moon' ? (labels.tab_mode_moon || 'Луна') : (labels.tab_mode_sun || 'Солнце');
      const timeStr = formatHMMinutes(minuteOfDay);
      const text = (labels.light_alarm_default_title || 'Фото-свет ({body}) · {time}')
        .replace('{body}', bodyLabel)
        .replace('{time}', timeStr);
      const summary = getCalendarDayLunarSummary(trigDate, trigDate);
      const newRem = {
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'light_alt',
        lightBody: body,
        targetAltDeg: sample.altDeg,
        lightBranch: sample.branch,
        trackAltitude: sample.isTrackableAlt,
        lunarDay: summary.activeLunarDay,
        dateISO: toISODate(trigDate),
        sourceDateISO: toISODate(selectedDate),
        barMinuteOfDay: minuteOfDay,
        timeMinutes: trigDate.getHours() * 60 + trigDate.getMinutes(),
        color: body === 'moon' ? 'blue' : 'gold',
        text,
        repeatDaily: true,
        enabled: true,
        nextTriggerAt: trigDate.getTime()
      };
      appState.reminders = [newRem, ...appState.reminders];
      await extBridge.saveState({ reminders: appState.reminders });
      renderUI();
    };

    heroLightGradientEl.addEventListener('click', (e) => {
      if (e.target.closest('.hero-light-marker')) return;
      createLightAlarmAtClientX(e.clientX);
    });
    heroLightGradientEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const rect = heroLightGradientEl.getBoundingClientRect();
        const now = new Date();
        const nowRatio = (now.getHours() * 60 + now.getMinutes()) / 1440;
        createLightAlarmAtClientX(rect.left + rect.width * nowRatio);
      }
    });
  }

  // Copy External AI Prompt (compact 28x28 icon expanding into 2s confirmation pill)
  const copyPromptBtn = document.getElementById('btn-copy-ai-prompt');
  const copyPromptLabel = document.getElementById('hero-prompt-label');
  copyPromptBtn.addEventListener('click', async () => {
    const labels = getUILabels();
    const promptText = buildExternalAIPrompt();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(promptText);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = promptText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }

    if (copyPromptResetTimer) clearTimeout(copyPromptResetTimer);
    copyPromptLabel.textContent = labels.prompt_copied_toast;
    copyPromptBtn.classList.add('is-copied');
    copyPromptResetTimer = setTimeout(() => {
      copyPromptBtn.classList.remove('is-copied');
      copyPromptResetTimer = null;
    }, 2000);
  });

  // Speak Briefing / Stop (binary toggle)
  document.getElementById('btn-speak-briefing').addEventListener('click', () => {
    if (isSpeechPlaying) {
      stopActiveSpeech();
      return;
    }
    speakText(buildBriefingSpeechText());
  });

  // Day Note Drawer
  document.getElementById('btn-close-day-note').addEventListener('click', () => {
    document.getElementById('day-note-panel').classList.add('hidden');
  });
  document.getElementById('btn-save-day-note').addEventListener('click', async () => {
    const input = document.getElementById('day-note-input');
    const text = input.value.trim();
    if (!text || !dayNoteTargetDate) return;

    const now = new Date();
    const isTodayNote = isSameCalendarDay(dayNoteTargetDate, now);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const noteMins = isTodayNote && nowMins >= 540 ? Math.min(23 * 60 + 59, nowMins + 1) : 540;
    const midday = new Date(
      dayNoteTargetDate.getFullYear(),
      dayNoteTargetDate.getMonth(),
      dayNoteTargetDate.getDate(),
      Math.floor(noteMins / 60),
      noteMins % 60,
      0,
      0
    );
    const summary = getCalendarDayLunarSummary(dayNoteTargetDate, midday);
    const newRem = {
      id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      mode: 'date',
      lunarDay: summary.activeLunarDay,
      dateISO: toISODate(dayNoteTargetDate),
      timeMinutes: noteMins,
      color: 'none',
      text,
      repeatMonthly: false,
      enabled: true,
      nextTriggerAt: midday.getTime()
    };

    appState.reminders = [newRem, ...appState.reminders];
    await extBridge.saveState({ reminders: appState.reminders });
    input.value = '';
    const todayCtx = getTodayContextDictionary();
    const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
    const personal = effBirthDate
      ? computePersonalState(effBirthDate, dayNoteTargetDate, midday, appState.birthTime)
      : null;
    renderUI();
    openDayNotePanel(dayNoteTargetDate, summary, personal);
  });

  // Reminders Tab: Form toggle, Import/Export (.ics) & Mode switch
  const formEl = document.getElementById('reminder-form');
  const remindersStatusEl = document.getElementById('reminders-status-msg');
  let remindersStatusTimer = null;
  const showRemindersStatus = (text, isError = false) => {
    if (!remindersStatusEl) return;
    if (remindersStatusTimer) {
      clearTimeout(remindersStatusTimer);
      remindersStatusTimer = null;
    }
    remindersStatusEl.textContent = text;
    remindersStatusEl.classList.remove('hidden');
    remindersStatusEl.classList.toggle('error', Boolean(isError));
    remindersStatusTimer = setTimeout(() => {
      remindersStatusEl.classList.add('hidden');
      remindersStatusTimer = null;
    }, 3500);
  };

  const resetReminderFormToNew = () => {
    editingReminderId = null;
    confirmSaveEmptyReminder = false;
    syncSaveReminderButtonLabel();
    const defaultMode =
      remindersFilterTab === 'solar' ? 'solar' : remindersFilterTab === 'date' ? 'date' : 'lunar';
    setReminderFormMode(defaultMode);
    setSolarSubMode('solar_daily');
    lunarSliderMinutes = 540;
    reminderSelectedColor = 'none';
    document.querySelectorAll('#reminder-color-row .color-swatch-btn').forEach(btn => {
      btn.classList.toggle('active', (btn.dataset.color || 'none') === 'none');
    });
    const freshTodayIso = toISODate(new Date());
    const calDateResetEl = document.getElementById('input-calendar-date');
    const calPickerResetEl = document.getElementById('input-calendar-date-picker');
    if (calDateResetEl) calDateResetEl.value = formatIsoToDisplayDate(freshTodayIso);
    if (calPickerResetEl) calPickerResetEl.value = freshTodayIso;
    const calTimeEl = document.getElementById('input-calendar-time');
    if (calTimeEl) calTimeEl.value = formatHMInput(new Date(Date.now() + 60000));
    document.getElementById('input-repeat-monthly').checked = false;
    const solarDailySlider = document.getElementById('input-solar-daily-slider');
    if (solarDailySlider) solarDailySlider.value = '4';
    const solarDailyRepeat = document.getElementById('input-solar-daily-repeat');
    if (solarDailyRepeat) solarDailyRepeat.checked = true;
    const solarLonSlider = document.getElementById('input-solar-lon-slider');
    if (solarLonSlider) {
      const todaySunLon = Math.round(norm360(getSunPosition(toJulianDay(new Date())).lon));
      solarLonSlider.value = String(todaySunLon);
    }
    const solarYearTimeEl = document.getElementById('input-solar-year-time');
    if (solarYearTimeEl) solarYearTimeEl.value = '09:00';
    solarYearTimeManuallyEdited = false;
    solarYearDateManuallyEdited = false;
    solarYearManualIso = null;
    const solarYearRepeat = document.getElementById('input-solar-year-repeat');
    if (solarYearRepeat) solarYearRepeat.checked = true;
    document.getElementById('input-reminder-text').value = '';
  };

  document.getElementById('btn-toggle-reminder-form').addEventListener('click', () => {
    const wasHidden = formEl.classList.contains('hidden');
    if (wasHidden || editingReminderId) {
      resetReminderFormToNew();
      ensureLunarDayOptionsPopulated(getActiveDictionary());
      formEl.classList.remove('hidden');
      if (reminderFormMode === 'lunar') {
        updateLunarTimeSlider(Number(document.getElementById('input-lunar-day').value) || 1, 540);
      } else if (reminderFormMode === 'solar') {
        renderSolarDailyUI();
        renderSolarYearUI();
      } else {
        updateCalendarDateCalcPreview();
      }
    } else {
      confirmSaveEmptyReminder = false;
      syncSaveReminderButtonLabel();
      formEl.classList.add('hidden');
    }
  });
  document.getElementById('btn-cancel-reminder').addEventListener('click', () => {
    editingReminderId = null;
    confirmSaveEmptyReminder = false;
    syncSaveReminderButtonLabel();
    formEl.classList.add('hidden');
  });
  const reminderTextInputEl = document.getElementById('input-reminder-text');
  if (reminderTextInputEl) {
    reminderTextInputEl.addEventListener('input', () => {
      if (confirmSaveEmptyReminder) {
        confirmSaveEmptyReminder = false;
        syncSaveReminderButtonLabel();
      }
    });
  }

  const exportRemindersBtn = document.getElementById('btn-export-reminders');
  if (exportRemindersBtn) {
    exportRemindersBtn.addEventListener('click', () => {
      const dict = getActiveDictionary();
      const labels = getUILabels(dict);
      if (!appState.reminders.length) {
        showRemindersStatus(labels.msg_reminders_export_empty, true);
        return;
      }
      const icsContent = buildRemindersIcs(appState.reminders, dict);
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const filename = `lunar-rhythm-reminders-${toISODate(new Date())}.ics`;
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showRemindersStatus(`${labels.msg_reminders_exported}:\n${filename} (${appState.reminders.length})`, false);
    });
  }

  const importRemindersInput = document.getElementById('input-import-reminders');
  if (importRemindersInput) {
    importRemindersInput.addEventListener('change', async (e) => {
      const labels = getUILabels();
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsedList = parseRemindersImportText(text);
        if (!parsedList.length) {
          showRemindersStatus(labels.msg_reminders_import_empty, true);
          return;
        }
        const existingKeys = new Set(appState.reminders.map(reminderDedupeKey));
        const added = [];
        let skipped = 0;
        for (const rem of parsedList) {
          const key = reminderDedupeKey(rem);
          if (existingKeys.has(key)) {
            skipped += 1;
            continue;
          }
          existingKeys.add(key);
          added.push(rem);
        }
        if (!added.length) {
          showRemindersStatus(labels.msg_reminders_none_added, false);
          return;
        }
        appState.reminders = [...added, ...appState.reminders];
        await extBridge.saveState({ reminders: appState.reminders });
        renderUI();
        const skipPart = skipped > 0 ? ` (${labels.msg_reminders_skipped_dups}: ${skipped})` : '';
        showRemindersStatus(`${labels.msg_reminders_imported}: ${added.length}${skipPart}`, false);
      } catch (err) {
        showRemindersStatus(`${labels.msg_reminders_import_error}: ${err.message}`, true);
      } finally {
        e.target.value = '';
      }
    });
  }

  document.querySelectorAll('#reminders-filter-tabs .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.filterTab;
      remindersFilterTab = nextTab === 'solar' || nextTab === 'date' ? nextTab : 'lunar';
      if (formEl && !formEl.classList.contains('hidden') && !editingReminderId) {
        const nextFormMode =
          remindersFilterTab === 'solar' ? 'solar' : remindersFilterTab === 'date' ? 'date' : 'lunar';
        setReminderFormMode(nextFormMode);
        if (nextFormMode === 'lunar') {
          updateLunarTimeSlider(Number(document.getElementById('input-lunar-day').value) || 1, lunarSliderMinutes);
        } else if (nextFormMode === 'date') {
          updateCalendarDateCalcPreview();
        }
      }
      renderRemindersList(getActiveDictionary());
    });
  });

  document.querySelectorAll('#solar-submode-tabs .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setSolarSubMode(btn.dataset.solarMode);
    });
  });

  const solarDailySliderEl = document.getElementById('input-solar-daily-slider');
  if (solarDailySliderEl) {
    solarDailySliderEl.addEventListener('input', renderSolarDailyUI);
    solarDailySliderEl.addEventListener('change', renderSolarDailyUI);
  }
  const solarLonSliderEl = document.getElementById('input-solar-lon-slider');
  if (solarLonSliderEl) {
    const onLonChange = () => {
      solarYearTimeManuallyEdited = false;
      solarYearDateManuallyEdited = false;
      solarYearManualIso = null;
      renderSolarYearUI();
    };
    solarLonSliderEl.addEventListener('input', onLonChange);
    solarLonSliderEl.addEventListener('change', onLonChange);
  }
  const solarYearTimeInputEl = document.getElementById('input-solar-year-time');
  const solarYearDateInputEl = document.getElementById('input-solar-year-date');
  const solarYearDatePickerEl = document.getElementById('input-solar-year-date-picker');
  const syncSolarLonFromManualDate = (iso) => {
    const baseDt = parseBirthDateString(iso);
    if (!baseDt) return;
    const timeVal = (solarYearTimeInputEl && solarYearTimeInputEl.value) || '09:00';
    const [hh, mm] = timeVal.split(':').map(Number);
    const targetMoment = new Date(
      baseDt.getFullYear(),
      baseDt.getMonth(),
      baseDt.getDate(),
      Number.isFinite(hh) ? hh : 9,
      Number.isFinite(mm) ? mm : 0,
      0,
      0
    );
    const sunLon = norm360(getSunPosition(toJulianDay(targetMoment)).lon);
    if (solarLonSliderEl) solarLonSliderEl.value = String(Math.round(sunLon));
    solarYearDateManuallyEdited = true;
    solarYearManualIso = iso;
    if (solarYearDatePickerEl) solarYearDatePickerEl.value = iso;
    renderSolarYearUI();
  };
  if (solarYearTimeInputEl) {
    const onYearTimeChange = () => {
      solarYearTimeManuallyEdited = true;
      if (solarYearDateManuallyEdited && solarYearManualIso) {
        syncSolarLonFromManualDate(solarYearManualIso);
      } else {
        renderSolarYearUI();
      }
    };
    solarYearTimeInputEl.addEventListener('change', onYearTimeChange);
    solarYearTimeInputEl.addEventListener('input', onYearTimeChange);
  }
  if (solarYearDateInputEl) {
    solarYearDateInputEl.addEventListener('input', (e) => {
      const cleaned = String(e.target.value || '').replace(/[^0-9./:-]/g, '').slice(0, 10);
      if (e.target.value !== cleaned) e.target.value = cleaned;
      const trimmed = cleaned.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed) || /^\d{1,2}[./:-]\d{1,2}[./:-]\d{4}$/.test(trimmed)) {
        const parsedIso = parseDisplayOrIsoDate(trimmed);
        if (parsedIso) {
          syncSolarLonFromManualDate(parsedIso);
        }
      }
    });
    const commitSolarYearDate = (e) => {
      const trimmed = String(e.target.value || '').trim();
      if (!trimmed) {
        solarYearDateManuallyEdited = false;
        solarYearManualIso = null;
        renderSolarYearUI();
        return;
      }
      const parsedIso = parseDisplayOrIsoDate(trimmed);
      if (parsedIso) {
        e.target.value = formatIsoToDisplayDateCompact(parsedIso);
        syncSolarLonFromManualDate(parsedIso);
      }
    };
    solarYearDateInputEl.addEventListener('blur', commitSolarYearDate);
    solarYearDateInputEl.addEventListener('change', commitSolarYearDate);
  }
  if (solarYearDatePickerEl) {
    solarYearDatePickerEl.addEventListener('change', (e) => {
      const iso = e.target.value;
      if (!iso) return;
      if (solarYearDateInputEl) solarYearDateInputEl.value = formatIsoToDisplayDateCompact(iso);
      syncSolarLonFromManualDate(iso);
    });
  }

  // Sort/group mode buttons
  document.querySelectorAll('#reminders-sort-bar .seg-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const mode = btn.dataset.sort;
      const nextSort = mode === 'phase' || mode === 'color' ? mode : 'date';
      if (appState.remindersSortMode === nextSort) return;
      appState.remindersSortMode = nextSort;
      await extBridge.saveState({ remindersSortMode: nextSort });
      renderRemindersList(getActiveDictionary());
    });
  });

  // Color label swatch buttons
  document.querySelectorAll('#reminder-color-row .color-swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      reminderSelectedColor = btn.dataset.color || 'none';
      document.querySelectorAll('#reminder-color-row .color-swatch-btn').forEach(b =>
        b.classList.toggle('active', b === btn)
      );
    });
  });

  // 1..30 lunar days dropdown (populated lazily) + linear slider
  const lunarSelect = document.getElementById('input-lunar-day');
  lunarSelect.addEventListener('change', () => {
    updateLunarTimeSlider(Number(lunarSelect.value) || 1);
  });
  const lunarSliderEl = document.getElementById('input-lunar-time-slider');
  if (lunarSliderEl) {
    lunarSliderEl.addEventListener('input', handleLunarSliderInput);
    lunarSliderEl.addEventListener('change', handleLunarSliderInput);
  }

  const todayIso = toISODate(new Date());
  const calInput = document.getElementById('input-calendar-date');
  const calPicker = document.getElementById('input-calendar-date-picker');
  const calTimeInput = document.getElementById('input-calendar-time');
  calInput.value = formatIsoToDisplayDate(todayIso);
  if (calPicker) calPicker.value = todayIso;
  if (calTimeInput) {
    calTimeInput.value = formatHMInput(new Date());
    calTimeInput.addEventListener('change', updateCalendarDateCalcPreview);
  }

  calInput.addEventListener('input', (e) => {
    const rawVal = e.target.value;
    const directIso = /^\d{4}-\d{2}-\d{2}$/.test(rawVal.trim()) ? parseDisplayOrIsoDate(rawVal) : null;
    if (directIso) {
      e.target.value = formatIsoToDisplayDate(directIso);
      if (calPicker) calPicker.value = directIso;
      updateCalendarDateCalcPreview();
      return;
    }

    if (/[./-]/.test(rawVal)) {
      const cleaned = rawVal.replace(/[^\d./-]/g, '').slice(0, 10);
      if (e.target.value !== cleaned) e.target.value = cleaned;
      const parsedIso = parseDisplayOrIsoDate(cleaned);
      if (calPicker) calPicker.value = parsedIso || '';
      updateCalendarDateCalcPreview();
      return;
    }

    const digits = rawVal.replace(/\D/g, '').slice(0, 8);
    const formatted = maskBirthDateDigits(digits);
    if (e.target.value !== formatted) {
      e.target.value = formatted;
    }

    if (digits.length === 0) {
      if (calPicker) calPicker.value = '';
      updateCalendarDateCalcPreview();
      return;
    }

    if (digits.length === 8) {
      const parsedIso = parseDisplayOrIsoDate(formatted);
      if (calPicker) calPicker.value = parsedIso || '';
    }
    updateCalendarDateCalcPreview();
  });

  const handleCalDateCommit = (e) => {
    const trimmed = e.target.value.trim();
    if (!trimmed) {
      if (calPicker) calPicker.value = '';
      updateCalendarDateCalcPreview();
      return;
    }
    const parsedIso = parseDisplayOrIsoDate(trimmed);
    if (parsedIso) {
      e.target.value = formatIsoToDisplayDate(parsedIso);
      if (calPicker) calPicker.value = parsedIso;
    }
    updateCalendarDateCalcPreview();
  };
  calInput.addEventListener('blur', handleCalDateCommit);
  calInput.addEventListener('change', handleCalDateCommit);

  if (calPicker) {
    calPicker.addEventListener('change', (e) => {
      const iso = e.target.value || toISODate(new Date());
      calInput.value = formatIsoToDisplayDate(iso);
      updateCalendarDateCalcPreview();
    });
  }

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const textInputEl = document.getElementById('input-reminder-text');
    const text = (textInputEl?.value || '').trim();
    if (!text && !confirmSaveEmptyReminder) {
      confirmSaveEmptyReminder = true;
      syncSaveReminderButtonLabel();
      if (textInputEl) textInputEl.focus();
      return;
    }
    confirmSaveEmptyReminder = false;
    syncSaveReminderButtonLabel();

    const existingRem = editingReminderId
      ? appState.reminders.find(r => r.id === editingReminderId)
      : null;

    const nowMs = Date.now();
    const wasExpiredOrMissing =
      !existingRem || !existingRem.nextTriggerAt || existingRem.nextTriggerAt <= nowMs;

    let savedRem;
    if (reminderFormMode === 'lunar') {
      const lunarDay = Number(lunarSelect.value) || 1;
      const repeatMonthly = document.getElementById('input-repeat-monthly').checked;
      const sliderInterval = lunarSliderInterval || findNextLunarDayInterval(lunarDay, new Date());
      const sliderTrigger = resolveTimeInLunarInterval(
        sliderInterval.startDate,
        sliderInterval.endDate,
        lunarSliderMinutes
      );
      const nextDate = sliderTrigger.getTime() > nowMs
        ? sliderTrigger
        : findNextTriggerForLunarReminder(lunarDay, lunarSliderMinutes, new Date()).triggerDate;
      const schedChanged =
        !existingRem ||
        existingRem.mode !== 'lunar' ||
        existingRem.lunarDay !== lunarDay ||
        existingRem.timeMinutes !== lunarSliderMinutes;
      const isFuture = nextDate.getTime() > nowMs;
      savedRem = {
        id: existingRem ? existingRem.id : `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'lunar',
        lunarDay,
        dateISO: toISODate(nextDate),
        timeMinutes: lunarSliderMinutes,
        color: reminderSelectedColor || 'none',
        text,
        repeatMonthly,
        enabled: isFuture && (existingRem ? (existingRem.enabled || schedChanged || wasExpiredOrMissing) : true),
        nextTriggerAt: nextDate.getTime()
      };
    } else if (reminderFormMode === 'solar') {
      const now = new Date();
      if (solarSubMode === 'solar_daily') {
        const idx = Math.max(0, Math.min(SOLAR_DAILY_PHASE_DEFS.length - 1, Number(document.getElementById('input-solar-daily-slider')?.value) || 0));
        const def = SOLAR_DAILY_PHASE_DEFS[idx] || SOLAR_DAILY_PHASE_DEFS[4];
        const repeatDaily = Boolean(document.getElementById('input-solar-daily-repeat')?.checked);
        const slot = findNextTriggerForSolarDaily(def.key, now);
        const nextDate = slot.triggerDate;
        const summary = getCalendarDayLunarSummary(nextDate, nextDate);
        const schedChanged =
          !existingRem || existingRem.mode !== 'solar_daily' || existingRem.solarSlot !== def.key;
        const isFuture = nextDate.getTime() > nowMs;
        savedRem = {
          id: existingRem ? existingRem.id : `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          mode: 'solar_daily',
          solarSlot: def.key,
          solarSlotIndex: idx,
          lunarDay: summary.activeLunarDay,
          dateISO: toISODate(nextDate),
          timeMinutes: nextDate.getHours() * 60 + nextDate.getMinutes(),
          color: reminderSelectedColor || 'none',
          text,
          repeatDaily,
          enabled: isFuture && (existingRem ? (existingRem.enabled || schedChanged || wasExpiredOrMissing) : true),
          nextTriggerAt: nextDate.getTime()
        };
      } else {
        const lonDeg = norm360(Number(document.getElementById('input-solar-lon-slider')?.value) || 0);
        const roundedLon = Math.round(lonDeg);
        const repeatYearly = Boolean(document.getElementById('input-solar-year-repeat')?.checked);
        const timeVal = document.getElementById('input-solar-year-time')?.value || '09:00';
        const [hh, mm] = timeVal.split(':').map(Number);
        const timeMinutes = (Number.isFinite(hh) ? hh : 9) * 60 + (Number.isFinite(mm) ? mm : 0);
        const rawYearDate = document.getElementById('input-solar-year-date')?.value?.trim() || '';
        const parsedManualIso = solarYearDateManuallyEdited ? parseDisplayOrIsoDate(rawYearDate) : null;
        let nextDate;
        if (parsedManualIso) {
          const baseDt = parseBirthDateString(parsedManualIso) || new Date();
          nextDate = new Date(
            baseDt.getFullYear(),
            baseDt.getMonth(),
            baseDt.getDate(),
            Math.floor(timeMinutes / 60),
            timeMinutes % 60,
            0,
            0
          );
          if (nextDate.getTime() <= nowMs && nextDate.getTime() > nowMs - 60000) {
            nextDate = new Date(nowMs + 3000);
          }
        } else {
          nextDate = findNextDateForSolarLon(lonDeg, now, timeMinutes).triggerDate;
        }
        const summary = getCalendarDayLunarSummary(nextDate, nextDate);
        const nextIso = toISODate(nextDate);
        const schedChanged =
          !existingRem ||
          existingRem.mode !== 'solar_year' ||
          Math.round(norm360(Number(existingRem.solarLon) || 0)) !== roundedLon ||
          existingRem.dateISO !== nextIso ||
          existingRem.timeMinutes !== timeMinutes;
        const isFuture = nextDate.getTime() > nowMs;
        savedRem = {
          id: existingRem ? existingRem.id : `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          mode: 'solar_year',
          solarLon: roundedLon,
          lunarDay: summary.activeLunarDay,
          dateISO: nextIso,
          timeMinutes,
          color: reminderSelectedColor || 'none',
          text,
          repeatYearly,
          enabled: isFuture && (existingRem ? (existingRem.enabled || schedChanged || wasExpiredOrMissing) : true),
          nextTriggerAt: nextDate.getTime()
        };
      }
    } else if (reminderFormMode === 'light_alt' && existingRem) {
      savedRem = {
        ...existingRem,
        color: reminderSelectedColor || 'none',
        text
      };
    } else {
      const rawDate = calInput.value.trim();
      const parsedIso = rawDate ? parseDisplayOrIsoDate(rawDate) : toISODate(new Date());
      if (!parsedIso) {
        updateCalendarDateCalcPreview();
        calInput.focus();
        return;
      }
      const timeVal = (calTimeInput && calTimeInput.value) || '09:00';
      const [hh, mm] = timeVal.split(':').map(Number);
      const timeMinutes = (hh || 0) * 60 + (mm || 0);
      const dateStr = parsedIso;
      const parsed = parseBirthDateString(dateStr) || new Date();
      let targetAt = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), hh || 0, mm || 0, 0, 0);
      if (targetAt.getTime() <= nowMs && targetAt.getTime() > nowMs - 60000) {
        targetAt = new Date(nowMs + 3000);
      }
      const summary = getCalendarDayLunarSummary(parsed, targetAt);
      const schedChanged =
        !existingRem ||
        existingRem.mode !== 'date' ||
        existingRem.dateISO !== dateStr ||
        existingRem.timeMinutes !== timeMinutes;
      const isFuture = targetAt.getTime() > nowMs;
      savedRem = {
        id: existingRem ? existingRem.id : `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        mode: 'date',
        lunarDay: summary.activeLunarDay,
        dateISO: dateStr,
        timeMinutes,
        color: reminderSelectedColor || 'none',
        text,
        repeatMonthly: false,
        enabled: isFuture && (existingRem ? (existingRem.enabled || schedChanged || wasExpiredOrMissing) : true),
        nextTriggerAt: targetAt.getTime()
      };
    }

    if (existingRem) {
      appState.reminders = appState.reminders.map(r => (r.id === existingRem.id ? savedRem : r));
    } else {
      appState.reminders = [savedRem, ...appState.reminders];
    }
    editingReminderId = null;
    await extBridge.saveState({ reminders: appState.reminders });
    document.getElementById('input-reminder-text').value = '';
    formEl.classList.add('hidden');
    if (remindersStatusTimer) {
      clearTimeout(remindersStatusTimer);
      remindersStatusTimer = null;
    }
    if (remindersStatusEl) remindersStatusEl.classList.add('hidden');
    renderUI();
  });

  // Settings Tab: Birth date (language-aware mask + native picker sync) & optional birth time
  const birthInputEl = document.getElementById('input-birth-date');
  const birthPickerEl = document.getElementById('input-birth-date-picker');

  birthInputEl.addEventListener('input', async (e) => {
    const rawVal = e.target.value;
    const directIso = /^\d{4}-\d{2}-\d{2}$/.test(rawVal.trim()) ? parseDisplayOrIsoDate(rawVal) : null;
    if (directIso) {
      e.target.value = formatIsoToDisplayDate(directIso);
      if (appState.birthDate !== directIso) {
        appState.birthDate = directIso;
        await extBridge.saveState({ birthDate: directIso });
        renderUI();
      }
      return;
    }

    const digits = rawVal.replace(/\D/g, '').slice(0, 8);
    const formatted = maskBirthDateDigits(digits);
    if (e.target.value !== formatted) {
      e.target.value = formatted;
    }

    if (digits.length === 0) {
      if (appState.birthDate !== null) {
        appState.birthDate = null;
        await extBridge.saveState({ birthDate: null });
        renderUI();
      }
      return;
    }

    if (digits.length === 8) {
      const parsedIso = parseDisplayOrIsoDate(formatted);
      if (parsedIso && appState.birthDate !== parsedIso) {
        appState.birthDate = parsedIso;
        await extBridge.saveState({ birthDate: parsedIso });
        renderUI();
      }
    }
  });

  birthInputEl.addEventListener('blur', async (e) => {
    const trimmed = e.target.value.trim();
    if (!trimmed) {
      if (appState.birthDate !== null) {
        appState.birthDate = null;
        await extBridge.saveState({ birthDate: null });
        renderUI();
      }
      return;
    }
    const parsedIso = parseDisplayOrIsoDate(trimmed);
    if (parsedIso) {
      e.target.value = formatIsoToDisplayDate(parsedIso);
      if (appState.birthDate !== parsedIso) {
        appState.birthDate = parsedIso;
        await extBridge.saveState({ birthDate: parsedIso });
        renderUI();
      }
    } else {
      e.target.value = formatIsoToDisplayDate(appState.birthDate);
    }
  });

  if (birthPickerEl) {
    birthPickerEl.addEventListener('change', async (e) => {
      const iso = e.target.value || null;
      appState.birthDate = iso;
      birthInputEl.value = formatIsoToDisplayDate(iso);
      await extBridge.saveState({ birthDate: appState.birthDate });
      renderUI();
    });
  }

  document.getElementById('input-birth-time').addEventListener('change', async (e) => {
    appState.birthTime = e.target.value || null;
    await extBridge.saveState({ birthTime: appState.birthTime });
    renderUI();
  });

  document.getElementById('btn-clear-birth').addEventListener('click', async () => {
    appState.birthDate = null;
    appState.birthTime = null;
    await extBridge.saveState({ birthDate: null, birthTime: null });
    renderUI();
  });

  // Settings Tab: Manual Observer Latitude & Longitude override (auto IANA when empty)
  const latInputEl = document.getElementById('input-observer-lat');
  const lonInputEl = document.getElementById('input-observer-lon');
  const handleObserverCoordsEdit = async (commitCleanup = false) => {
    const latRaw = latInputEl.value.trim();
    const lonRaw = lonInputEl.value.trim();

    if (!latRaw && !lonRaw) {
      if (appState.observerLat !== null || appState.observerLon !== null) {
        appState.observerLat = null;
        appState.observerLon = null;
        setObserverCoords(null, null);
        await extBridge.saveState({ observerLat: null, observerLon: null });
        renderUI();
      } else {
        updateObserverCoordsStatus(getActiveDictionary(), false);
      }
      return;
    }

    const latNum = parseObserverCoord(latRaw);
    const lonNum = parseObserverCoord(lonRaw);
    const isValidPair =
      latNum !== null &&
      lonNum !== null &&
      latNum >= -90 &&
      latNum <= 90 &&
      lonNum >= -180 &&
      lonNum <= 180;

    if (isValidPair) {
      const nextLat = Number(latNum.toFixed(4));
      const nextLon = Number(lonNum.toFixed(4));
      if (commitCleanup) {
        latInputEl.value = String(nextLat);
        lonInputEl.value = String(nextLon);
      }
      if (appState.observerLat !== nextLat || appState.observerLon !== nextLon) {
        appState.observerLat = nextLat;
        appState.observerLon = nextLon;
        setObserverCoords(nextLat, nextLon);
        await extBridge.saveState({ observerLat: nextLat, observerLon: nextLon });
        renderUI();
      } else {
        updateObserverCoordsStatus(getActiveDictionary(), false);
      }
      return;
    }

    if (commitCleanup && appState.observerLat !== null && appState.observerLon !== null) {
      latInputEl.value = String(appState.observerLat);
      lonInputEl.value = String(appState.observerLon);
      updateObserverCoordsStatus(getActiveDictionary(), false);
      return;
    }

    updateObserverCoordsStatus(getActiveDictionary(), true);
  };

  if (latInputEl && lonInputEl) {
    latInputEl.addEventListener('input', () => { handleObserverCoordsEdit(false); });
    lonInputEl.addEventListener('input', () => { handleObserverCoordsEdit(false); });
    latInputEl.addEventListener('blur', () => { handleObserverCoordsEdit(true); });
    lonInputEl.addEventListener('blur', () => { handleObserverCoordsEdit(true); });
  }

  const clearCoordsBtn = document.getElementById('btn-clear-coords');
  if (clearCoordsBtn) {
    clearCoordsBtn.addEventListener('click', async () => {
      if (latInputEl) latInputEl.value = '';
      if (lonInputEl) lonInputEl.value = '';
      appState.observerLat = null;
      appState.observerLon = null;
      setObserverCoords(null, null);
      await extBridge.saveState({ observerLat: null, observerLon: null });
      renderUI();
    });
  }

  // Notifications (3 independent checkpoint toggles + per-slot "By Sun" mode + alarm push notifications)
  const saveNotifs = async () => {
    const prev = appState.notifications || {};
    const morningAutoSolar = document.getElementById('input-morning-auto-solar')?.checked ?? (prev.morningAutoSolar !== false);
    const dayAutoSolar = document.getElementById('input-day-auto-solar')?.checked ?? (prev.dayAutoSolar !== false);
    const eveningAutoSolar = document.getElementById('input-evening-auto-solar')?.checked ?? (prev.eveningAutoSolar !== false);
    appState.notifications = {
      ...prev,
      morningEnabled: document.getElementById('input-morning-enabled').checked,
      dayEnabled: document.getElementById('input-day-enabled').checked,
      eveningEnabled: document.getElementById('input-evening-enabled').checked,
      morningAutoSolar,
      dayAutoSolar,
      eveningAutoSolar,
      alarmPushEnabled: document.getElementById('input-alarm-push-enabled').checked,
      alarmLoudEnabled: Boolean(document.getElementById('input-alarm-loud-enabled')?.checked),
      morning: morningAutoSolar
        ? (prev.morning || '08:30')
        : (document.getElementById('input-time-morning').value || prev.morning || '08:30'),
      day: dayAutoSolar
        ? (prev.day || '13:30')
        : (document.getElementById('input-time-day').value || prev.day || '13:30'),
      evening: eveningAutoSolar
        ? (prev.evening || '20:30')
        : (document.getElementById('input-time-evening').value || prev.evening || '20:30')
    };
    syncCheckpointTimeUI(getActiveDictionary());
    await extBridge.saveState({ notifications: appState.notifications });
  };
  document.getElementById('input-morning-enabled').addEventListener('change', saveNotifs);
  document.getElementById('input-day-enabled').addEventListener('change', saveNotifs);
  document.getElementById('input-evening-enabled').addEventListener('change', saveNotifs);
  document.getElementById('input-morning-auto-solar')?.addEventListener('change', saveNotifs);
  document.getElementById('input-day-auto-solar')?.addEventListener('change', saveNotifs);
  document.getElementById('input-evening-auto-solar')?.addEventListener('change', saveNotifs);
  document.getElementById('input-alarm-push-enabled').addEventListener('change', saveNotifs);
  document.getElementById('input-alarm-loud-enabled')?.addEventListener('change', saveNotifs);
  document.getElementById('input-time-morning').addEventListener('change', saveNotifs);
  document.getElementById('input-time-day').addEventListener('change', saveNotifs);
  document.getElementById('input-time-evening').addEventListener('change', saveNotifs);

  // Voice
  document.getElementById('select-voice').addEventListener('change', async (e) => {
    appState.selectedVoiceURI = e.target.value || '';
    await extBridge.saveState({ selectedVoiceURI: appState.selectedVoiceURI });
  });
  document.getElementById('btn-test-voice').addEventListener('click', () => {
    const dict = getActiveDictionary();
    const sample = dict.phases?.phase_peak?.tts_summary || dict.meta?.tts_prefix || 'Проверка голоса.';
    speakText(sample);
  });

  // Built-in language & Multi-Dictionary Library
  document.getElementById('select-builtin-lang').addEventListener('change', async (e) => {
    const nextLang = BUILTIN_DICTIONARIES[e.target.value] ? e.target.value : detectDefaultLang();
    appState.builtinLang = nextLang;
    appState.selectedVoiceURI = '';
    await extBridge.saveState({ builtinLang: nextLang, selectedVoiceURI: '' });
    renderUI();
  });

  function downloadBlobFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function buildExportBundleFiles() {
    const baseDict = getActiveBaseDictionary();
    const langCode = appState.builtinLang || detectDefaultLang();
    return [
      {
        name: `dictionary_template_${langCode}.json`,
        mime: 'application/json;charset=utf-8',
        content: JSON.stringify(baseDict, null, 2)
      },
      {
        name: 'ai_prompt_template.txt',
        mime: 'text/plain;charset=utf-8',
        content: getAiPromptTemplateText(langCode)
      },
      {
        name: 'gardener_ru.json',
        mime: 'application/json;charset=utf-8',
        content: JSON.stringify(GARDENER_DICT_RU, null, 2)
      },
      {
        name: 'gardener_alarms.ics',
        mime: 'text/calendar;charset=utf-8',
        content: GARDENER_ALARMS_ICS
      }
    ];
  }

  const exportBundleBtn = document.getElementById('btn-export-bundle');
  if (exportBundleBtn) {
    exportBundleBtn.addEventListener('click', async () => {
      const labels = getUILabels();
      const status = document.getElementById('dict-status-msg');
      const files = buildExportBundleFiles();

      if (typeof window.showDirectoryPicker === 'function') {
        try {
          const rootHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
          let targetHandle = rootHandle;
          try {
            targetHandle = await rootHandle.getDirectoryHandle('LunarRhythmPack', { create: true });
          } catch {
            targetHandle = rootHandle;
          }
          for (const f of files) {
            const fileHandle = await targetHandle.getFileHandle(f.name, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(f.content);
            await writable.close();
          }
          if (status) {
            status.classList.remove('hidden', 'error');
            const dirSuffix = targetHandle !== rootHandle ? `${rootHandle.name}/LunarRhythmPack` : rootHandle.name;
            status.textContent = `${labels.msg_bundle_exported_dir || 'Комплект сохранён в папку'}: ${dirSuffix}`;
          }
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') {
            if (status) {
              status.classList.remove('hidden', 'error');
              status.textContent = labels.msg_bundle_aborted || 'Выгрузка комплекта отменена.';
            }
            return;
          }
          // Fall back to browser file downloads if directory picker is unsupported or blocked
        }
      }

      files.forEach((f, idx) => {
        setTimeout(() => downloadBlobFile(f.name, f.content, f.mime), idx * 140);
      });
      if (status) {
        status.classList.remove('hidden', 'error');
        status.textContent = labels.msg_bundle_exported_files || 'Комплект выгружен (4 файла)';
      }
    });
  }

  document.getElementById('input-upload-dict').addEventListener('change', async (e) => {
    const labels = getUILabels();
    const file = e.target.files?.[0];
    const status = document.getElementById('dict-status-msg');
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validKeys = [
        'meta', 'profiles', 'phases', 'phase_day_notes', 'roles', 'age_classes',
        'actors', 'moon_trends', 'moon_phase_names', 'zodiac_names', 'zodiac_hints', 'lunar_days',
        'aspect_dynamics', 'maneuvers', 'actor_maneuver_matrix', 'lifestyle_tips',
        'day_themes', 'phase_variants', 'role_tone', 'window_focus', 'ui_labels', 'help'
      ];
      const hasKnownSection =
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        validKeys.some(k => k in parsed);

      if (!hasKnownSection) {
        throw new Error('JSON does not contain valid dictionary sections.');
      }

      const merged = deepMergeDictionary(getActiveBaseDictionary(), parsed);
      const nextLabels = getUILabels(merged);
      const scope = parsed?.meta?.scope === 'general' ? 'general' : 'personal';
      const entry = {
        id: `dict_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        enabled: true,
        role: 'addon',
        scope,
        data: merged
      };
      const nextList = [...(appState.dictionaries || []), entry];
      appState.dictionaries = nextList;
      appState.activeTodayDictId = entry.id;
      await extBridge.saveState({
        dictionaries: nextList,
        activeTodayDictId: entry.id
      });

      status.classList.remove('hidden', 'error');
      status.textContent = `${nextLabels.msg_dict_loaded}: ${merged.meta?.name || file.name}`;
      renderUI();
    } catch (err) {
      status.classList.remove('hidden');
      status.classList.add('error');
      status.textContent = `${labels.msg_dict_error}: ${err.message}`;
    } finally {
      e.target.value = '';
    }
  });

  // Copy Raw Data (JSON) button in Settings
  const copyRawBtn = document.getElementById('btn-copy-raw-data');
  copyRawBtn.addEventListener('click', async () => {
    const labels = getUILabels();
    const todayCtx = getTodayContextDictionary();
    const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
    const now = new Date();
    const isToday = isSameCalendarDay(selectedDate, now);
    const refMoment = isToday
      ? now
      : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 21, 0, 0, 0);

    const rawPayload = computeRawDiagnosticData(
      effBirthDate,
      effBirthDate ? appState.birthTime : null,
      selectedDate,
      refMoment
    );
    const jsonText = JSON.stringify(rawPayload, null, 2);

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(jsonText);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = jsonText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }

    if (copyRawResetTimer) clearTimeout(copyRawResetTimer);
    copyRawBtn.textContent = labels.raw_data_copied_toast;
    copyRawBtn.classList.add('is-copied');
    copyRawResetTimer = setTimeout(() => {
      copyRawBtn.classList.remove('is-copied');
      copyRawBtn.textContent = getUILabels().btn_copy_raw_data;
      copyRawResetTimer = null;
    }, 2000);
  });

  // Appearance: Theme & Font Size controls
  document.querySelectorAll('[data-theme]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const nextTheme = btn.dataset.theme === 'light' ? 'light' : 'dark';
      if (appState.theme === nextTheme) return;
      appState.theme = nextTheme;
      applyAppearanceSettings();
      await extBridge.saveState({ theme: nextTheme });
      renderUI();
    });
  });

  document.querySelectorAll('[data-font]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.font;
      const nextFont = val === 'large' || val === 'xlarge' ? val : 'normal';
      if (appState.fontSize === nextFont) return;
      appState.fontSize = nextFont;
      applyAppearanceSettings();
      await extBridge.saveState({ fontSize: nextFont });
      renderUI();
    });
  });

  document.querySelectorAll('[data-phase-colors]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const nextShow = btn.dataset.phaseColors !== 'off';
      if ((appState.showPhaseColors !== false) === nextShow) return;
      appState.showPhaseColors = nextShow;
      await extBridge.saveState({ showPhaseColors: nextShow });
      renderUI();
    });
  });

  // Open standalone interactive Help page (help.html)
  const openHelpBtn = document.getElementById('btn-open-help');
  if (openHelpBtn) {
    openHelpBtn.addEventListener('click', () => {
      const params = new URLSearchParams();
      if (Number.isFinite(appState.observerLat) && Number.isFinite(appState.observerLon)) {
        params.set('lat', String(appState.observerLat));
        params.set('lon', String(appState.observerLon));
      }
      if (appState.birthDate) {
        params.set('birth', appState.birthDate);
      }
      if (appState.birthTime) {
        params.set('birthTime', appState.birthTime);
      }
      params.set('lang', appState.builtinLang || detectDefaultLang());
      const todayCtx = getTodayContextDictionary();
      if (getPrimaryDictionaryInfo().entry || todayCtx.isAddon) {
        params.set('dict', 'custom');
      }
      params.set('dictId', todayCtx.id);
      const effBirthDate = getEffectiveBirthDate(todayCtx.scope);
      if (effBirthDate && todayCtx.scope !== 'general') {
        const nowHelp = new Date();
        const helpRef = startOfDay(selectedDate).getTime() === startOfDay(nowHelp).getTime()
          ? nowHelp
          : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 21, 0, 0, 0);
        const helpPersonal = computePersonalState(effBirthDate, selectedDate, helpRef, appState.birthTime);
        if (helpPersonal?.roleKey) {
          params.set('role', helpPersonal.roleKey);
        }
      }
      params.set('theme', appState.theme === 'light' ? 'light' : 'dark');
      params.set('font', appState.fontSize || 'normal');
      params.set('back', 'popup.html#settings');
      window.location.href = `help.html?${params.toString()}`;
    });
  }

  // Copy donation wallet address (ready when support block in Settings is enabled)
  document.querySelectorAll('[data-copy-wallet]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const addr = btn.getAttribute('data-copy-wallet') || '';
      if (!addr) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(addr);
        } else {
          throw new Error('Clipboard API unavailable');
        }
      } catch {
        const ta = document.createElement('textarea');
        ta.value = addr;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const labels = getUILabels();
      btn.textContent = labels.support_copied_toast || 'Скопировано ✓';
      btn.classList.add('is-copied');
      if (btn._copyResetTimer) clearTimeout(btn._copyResetTimer);
      btn._copyResetTimer = setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = getUILabels().btn_copy_backup || 'Копировать';
        btn._copyResetTimer = null;
      }, 1800);
    });
  });
}

let isHandlingPendingAutoplay = false;

async function handlePendingAutoplay() {
  if (isHandlingPendingAutoplay) return;
  const params = new URLSearchParams(window.location.search);
  const urlAutoplay = params.get('autoplay') === '1';
  const pending = appState.pendingAutoplay;

  if (!urlAutoplay && !pending) return;

  isHandlingPendingAutoplay = true;
  try {
    if (pending) {
      await extBridge.saveState({ pendingAutoplay: null });
      appState.pendingAutoplay = null;
    }

    const dict = getActiveDictionary();
    if (pending && pending.type === 'reminder' && (pending.text || pending.mode)) {
      if (appState.activeAlarm || appState.ringingAlarm) {
        stopWebAlarmRing();
        appState.activeAlarm = null;
        appState.ringingAlarm = null;
        await extBridge.saveState({ activeAlarm: null, ringingAlarm: null });
        renderUI();
      }
      const args = getReminderSpeakArgs(pending.text || '', pending, dict);
      await speakText(args.text, args.prefix);
    } else {
      await speakText(buildBriefingSpeechText());
    }
  } finally {
    isHandlingPendingAutoplay = false;
  }
}

async function init() {
  if (HAS_CHROME_EXT) {
    const raw = await chrome.storage.local.get(['builtinLang']);
    if (!raw.builtinLang || !BUILTIN_DICTIONARIES[raw.builtinLang]) {
      await chrome.storage.local.set({ builtinLang: detectDefaultLang() });
    }
  }
  appState = await extBridge.loadState();
  await loadDaySummaryCache();
  applyAppearanceSettings();
  setObserverCoords(appState.observerLat, appState.observerLon);
  bindEvents();

  if (HAS_CHROME_EXT && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener(async (changes, area) => {
      if (area !== 'local') return;
      if (
        changes.activeAlarm ||
        changes.ringingAlarm ||
        changes.pendingAutoplay ||
        changes.reminders ||
        changes.birthDate ||
        changes.birthTime ||
        changes.observerLat ||
        changes.observerLon ||
        changes.builtinLang ||
        changes.dictionaries ||
        changes.activeTodayDictId ||
        changes.timelineView ||
        changes.remindersSortMode ||
        changes.theme ||
        changes.fontSize ||
        changes.heroMode
      ) {
        appState = await extBridge.loadState();
        applyAppearanceSettings();
        setObserverCoords(appState.observerLat, appState.observerLon);
        renderUI();
        if (changes.pendingAutoplay && changes.pendingAutoplay.newValue) {
          await handlePendingAutoplay();
        }
      }
    });
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      populateVoiceSelector();
    };
  }

  renderUI();
  if (HAS_CHROME_EXT) {
    try {
      chrome.runtime.sendMessage({ type: 'SYNC_NOW' });
    } catch {
      // Ignore transient SW wake errors
    }
  }
  await handlePendingAutoplay();
}

init();
