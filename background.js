import {
  BUILTIN_DICTIONARIES,
  detectDefaultLang,
  getBuiltinDictionary,
  deepMergeDictionary
} from './dictionary_default.js';
import {
  PHASE_COLORS,
  getCalendarDayLunarSummary,
  getLunarDayPhaseDescriptor,
  getZodiacSign,
  norm360,
  computePersonalState,
  findNextTriggerForLunarReminder,
  findNextTriggerForSolarDaily,
  findNextDateForSolarLon,
  findNextTriggerForLightAlt,
  getTimeSlot,
  resolveCheckpointSolarTimeStr,
  setObserverCoords
} from './astro_engine.js';

const BADGE_ALARM = 'lunar_badge_refresh';
const CHECKPOINT_PREFIX = 'checkpoint_';
const REMINDER_PREFIX = 'reminder_';
const ACTIVE_ALARM_BADGE_COLOR = '#E65100';
let lastToolbarIconElongStep = null;

function buildMoonToolbarImageData(size, elongDeg) {
  const data = new Uint8ClampedArray(size * size * 4);
  const cx = size * 0.42;
  const cy = size * 0.42;
  const R = size * 0.37;

  const elongRad = ((((Number(elongDeg) || 0) % 360) + 360) % 360) * (Math.PI / 180);
  const sx = Math.sin(elongRad);
  const sz = -Math.cos(elongRad);

  const softWidth = 0.16;
  const halfSoft = softWidth * 0.5;
  const aaWidth = 1.15 / R;

  for (let py = 0; py < size; py++) {
    const ny = (py + 0.5 - cy) / R;
    const ny2 = ny * ny;
    for (let px = 0; px < size; px++) {
      const nx = (px + 0.5 - cx) / R;
      const r2 = nx * nx + ny2;
      const r = Math.sqrt(r2);
      if (r > 1 + aaWidth) continue;

      const edgeAlpha = r <= 1 - aaWidth
        ? 1
        : Math.max(0, Math.min(1, (1 + aaWidth - r) / (2 * aaWidth)));

      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
      const dot = nx * sx + nz * sz;
      const t = Math.max(0, Math.min(1, (dot + halfSoft) / softWidth));
      const lit = t * t * (3 - 2 * t);

      // Subtle cool rim on night side so New Moon and crescent edge stay crisp on dark toolbars
      const rim = r >= 0.84 ? Math.min(1, (r - 0.84) / 0.16) * 0.45 : 0;
      const nightR = 20 + rim * (92 - 20);
      const nightG = 25 + rim * (106 - 25);
      const nightB = 38 + rim * (142 - 38);

      const idx = (py * size + px) * 4;
      data[idx] = Math.round(nightR + lit * (234 - nightR));
      data[idx + 1] = Math.round(nightG + lit * (179 - nightG));
      data[idx + 2] = Math.round(nightB + lit * (46 - nightB));
      data[idx + 3] = Math.round(edgeAlpha * 255);
    }
  }

  return new ImageData(data, size, size);
}

async function syncToolbarMoonIcon(elongDeg) {
  if (!chrome?.action || typeof chrome.action.setIcon !== 'function') return;
  const norm = (((Number(elongDeg) || 0) % 360) + 360) % 360;
  const step = Math.round(norm / 2);
  if (step === lastToolbarIconElongStep) return;

  try {
    await chrome.action.setIcon({
      imageData: {
        16: buildMoonToolbarImageData(16, norm),
        32: buildMoonToolbarImageData(32, norm),
        48: buildMoonToolbarImageData(48, norm)
      }
    });
    lastToolbarIconElongStep = step;
  } catch {
    // Fallback silently to manifest default icons if setIcon fails
  }
}

const DEFAULT_SETTINGS = {
  birthDate: null,
  birthTime: null,
  observerLat: null,
  observerLon: null,
  builtinLang: null,
  dictionaryMode: 'default',
  customDictionary: null,
  dictionaries: null,
  activeTodayDictId: 'primary',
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
  showPhaseColors: true,
  pendingAutoplay: null,
  activeAlarm: null,
  ringingAlarm: null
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

async function getState() {
  const data = await chrome.storage.local.get(Object.keys(DEFAULT_SETTINGS));
  const rawNotifs = data.notifications || {};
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
  const morningAutoSolar =
    typeof rawNotifs.morningAutoSolar === 'boolean'
      ? rawNotifs.morningAutoSolar
      : DEFAULT_SETTINGS.notifications.morningAutoSolar;
  const dayAutoSolar =
    typeof rawNotifs.dayAutoSolar === 'boolean'
      ? rawNotifs.dayAutoSolar
      : DEFAULT_SETTINGS.notifications.dayAutoSolar;
  const eveningAutoSolar =
    typeof rawNotifs.eveningAutoSolar === 'boolean'
      ? rawNotifs.eveningAutoSolar
      : DEFAULT_SETTINGS.notifications.eveningAutoSolar;
  const alarmPushEnabled =
    typeof rawNotifs.alarmPushEnabled === 'boolean'
      ? rawNotifs.alarmPushEnabled
      : DEFAULT_SETTINGS.notifications.alarmPushEnabled;
  const alarmLoudEnabled =
    typeof rawNotifs.alarmLoudEnabled === 'boolean'
      ? rawNotifs.alarmLoudEnabled
      : DEFAULT_SETTINGS.notifications.alarmLoudEnabled;

  const builtinLang = BUILTIN_DICTIONARIES[data.builtinLang]
    ? data.builtinLang
    : detectDefaultLang();

  const dictionaries = normalizeDictionaries(data);

  const state = {
    ...DEFAULT_SETTINGS,
    ...data,
    builtinLang,
    dictionaries,
    notifications: {
      ...DEFAULT_SETTINGS.notifications,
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
    reminders: Array.isArray(data.reminders) ? data.reminders : [],
    activeAlarm: data.activeAlarm || null,
    ringingAlarm: data.ringingAlarm || null
  };
  setObserverCoords(state.observerLat, state.observerLon);
  return state;
}

function getPrimaryDictionaryInfo(state) {
  const baseDict = getBuiltinDictionary(state.builtinLang);
  const primaryEntry = (state.dictionaries || []).find(e => e.enabled && e.role === 'primary');
  if (primaryEntry && primaryEntry.data) {
    return {
      entry: primaryEntry,
      dict: deepMergeDictionary(baseDict, primaryEntry.data),
      scope: primaryEntry.scope === 'general' ? 'general' : 'personal'
    };
  }
  if (!Array.isArray(state.dictionaries) && state.dictionaryMode === 'custom' && state.customDictionary) {
    return {
      entry: null,
      dict: deepMergeDictionary(baseDict, state.customDictionary),
      scope: state.customDictionary?.meta?.scope === 'general' ? 'general' : 'personal'
    };
  }
  return {
    entry: null,
    dict: baseDict,
    scope: baseDict.meta?.scope === 'general' ? 'general' : 'personal'
  };
}

function getActiveDictionary(state) {
  return getPrimaryDictionaryInfo(state).dict;
}

function getLocalizedZodiacSign(dict, canonicalSign) {
  return dict.zodiac_names?.[canonicalSign] || canonicalSign;
}

function formatEnOrdinal(n) {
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

function formatUnifiedLunarNotificationTitle(dayNum, refDate, phaseBadge, labels, dict) {
  const lang = dict?.meta?.lang || 'ru-RU';
  const baseLang = String(lang).split('-')[0].toLowerCase();
  const d = Math.max(1, Math.min(30, Number(dayNum) || 1));
  const dt = refDate instanceof Date ? refDate : new Date(refDate || Date.now());
  const desc = getLunarDayPhaseDescriptor(d, dt);
  const dayOrd =
    baseLang === 'ru'
      ? (d === 3 || d === 23 ? `${d}-и` : `${d}-е`)
      : baseLang === 'en'
      ? formatEnOrdinal(d)
      : String(d);
  const dayPart = `${dayOrd} ${labels.lunar_day_short || 'л.д.'}`;
  let phasePart = '';
  if (d === 1 || desc.phaseGlyph === '○') {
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
        ? formatEnOrdinal(desc.phaseDayNum)
        : String(desc.phaseDayNum);
    phasePart = `${desc.phaseGlyph} ${pOrd} ${labels.phase_day_short_unit || 'дн.'}`;
  }
  return phaseBadge
    ? `☾ · ${phaseBadge} · ${dayPart} · ${phasePart}`
    : `☾ · ${dayPart} · ${phasePart}`;
}

function formatUnifiedReminderTitle(rem, labels, dict) {
  if (rem.mode === 'solar_daily') {
    const slotTitle = String(labels[`solar_slot_${rem.solarSlot}_title`] || rem.solarSlot || '☉')
      .replace(/^\s*\d+\.\s*/, '')
      .trim();
    return `☀ · ${slotTitle}`;
  }
  if (rem.mode === 'solar_year') {
    const lon = Math.round(norm360(Number(rem.solarLon) || 0));
    const signName = getLocalizedZodiacSign(dict, getZodiacSign(lon));
    return `☉ · ${lon}° · ${signName}`;
  }
  if (rem.mode === 'light_alt') {
    const alt = Number(rem.targetAltDeg ?? rem.lightTargetAltDeg) || 0;
    const altStr = `${alt >= 0 ? '+' : '−'}${Math.abs(alt).toFixed(1)}°`;
    const bodyIcon = rem.lightBody === 'moon' ? '☾' : '☀';
    return `${bodyIcon} · ${altStr}`;
  }
  const refDate = rem.nextTriggerAt ? new Date(rem.nextTriggerAt) : new Date();
  const dayNum = rem.lunarDay || getCalendarDayLunarSummary(refDate, refDate).activeLunarDay;
  return formatUnifiedLunarNotificationTitle(dayNum, refDate, null, labels, dict);
}

async function updateBadge() {
  const state = await getState();
  const { dict, scope } = getPrimaryDictionaryInfo(state);
  const baseDict = getBuiltinDictionary(state.builtinLang);
  const labels = { ...baseDict.ui_labels, ...(dict.ui_labels || {}) };

  const now = new Date();
  const summary = getCalendarDayLunarSummary(now, now);
  await syncToolbarMoonIcon(summary.phaseInfo.elong);

  if (state.activeAlarm) {
    await chrome.action.setBadgeText({ text: '🔔' });
    await chrome.action.setBadgeBackgroundColor({ color: ACTIVE_ALARM_BADGE_COLOR });
    if (chrome.action.setBadgeTextColor) {
      await chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
    }
    const alarmDesc = state.activeAlarm.text ? `: ${state.activeAlarm.text}` : '';
    await chrome.action.setTitle({ title: `${labels.app_title} — ${labels.hero_alarm_title}${alarmDesc}` });
    return;
  }

  const badgeText = String(summary.activeLunarDay);
  const signLabel = getLocalizedZodiacSign(dict, summary.phaseInfo.zodiacSign);

  let bgColor = PHASE_COLORS.neutral;
  let titlePrefix = `${summary.activeLunarDay} ${labels.lunar_day_short} · ${signLabel}`;

  if (state.birthDate && scope !== 'general') {
    const personal = computePersonalState(state.birthDate, now, now, state.birthTime);
    if (personal) {
      if (state.showPhaseColors !== false) {
        bgColor = personal.headerColor;
      }
      const phaseTitle = dict.phases[personal.phaseKey]?.badge || personal.phaseKey;
      titlePrefix = `${summary.activeLunarDay} ${labels.lunar_day_short} · ${phaseTitle}`;
    }
  }

  await chrome.action.setBadgeText({ text: badgeText });
  await chrome.action.setBadgeBackgroundColor({ color: bgColor });
  if (chrome.action.setBadgeTextColor) {
    await chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
  }
  await chrome.action.setTitle({ title: `${labels.app_title} — ${titlePrefix}` });
}

function computeNextCheckpointTime(hhmm) {
  const [hh, mm] = (hhmm || '08:30').split(':').map(Number);
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 8, mm || 30, 0, 0);
  if (target.getTime() <= now.getTime() + 5000) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

async function syncAlarms() {
  const state = await getState();
  await chrome.alarms.clearAll();

  // Periodic badge refresh every 15 minutes
  chrome.alarms.create(BADGE_ALARM, { periodInMinutes: 15 });

  // Daily checkpoint alarms (controlled independently per time slot, fixed or solar)
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 0, 0, 0);
  for (const slot of ['morning', 'day', 'evening']) {
    const slotEnabled = state.notifications[`${slot}Enabled`];
    const autoSolar = state.notifications[`${slot}AutoSolar`] !== false;
    const fallbackStr = state.notifications[slot] || DEFAULT_SETTINGS.notifications[slot];
    if (!slotEnabled) continue;

    if (autoSolar) {
      const todaySolar = resolveCheckpointSolarTimeStr(slot, now, fallbackStr);
      const [hh, mm] = todaySolar.split(':').map(Number);
      let target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 0, mm || 0, 0, 0);
      if (target.getTime() <= now.getTime() + 5000) {
        const nextSolar = resolveCheckpointSolarTimeStr(slot, tomorrow, fallbackStr);
        const [nh, nm] = nextSolar.split(':').map(Number);
        target = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), nh || 0, nm || 0, 0, 0);
      }
      chrome.alarms.create(`${CHECKPOINT_PREFIX}${slot}`, {
        when: target.getTime()
      });
    } else if (fallbackStr) {
      chrome.alarms.create(`${CHECKPOINT_PREFIX}${slot}`, {
        when: computeNextCheckpointTime(fallbackStr),
        periodInMinutes: 24 * 60
      });
    }
  }

  // Reminders (lunar, solar_daily, solar_year, date) ALWAYS schedule when enabled
  const nowMs = Date.now();
  let changed = false;
  const updatedReminders = state.reminders.map(rem => {
    if (!rem.enabled) return rem;

    let triggerAt = rem.nextTriggerAt;
    if (!triggerAt || triggerAt <= nowMs) {
      if (rem.mode === 'lunar' && rem.repeatMonthly) {
        const res = findNextTriggerForLunarReminder(
          rem.lunarDay,
          typeof rem.timeMinutes === 'number' ? rem.timeMinutes : null,
          new Date(nowMs + 60000)
        );
        triggerAt = res.triggerDate.getTime();
        changed = true;
      } else if (rem.mode === 'solar_daily' && rem.repeatDaily) {
        const slot = findNextTriggerForSolarDaily(rem.solarSlot, new Date(nowMs + 60000));
        triggerAt = slot.triggerDate.getTime();
        changed = true;
      } else if (rem.mode === 'solar_year' && rem.repeatYearly) {
        const res = findNextDateForSolarLon(
          rem.solarLon || 0,
          new Date(nowMs + 60000),
          typeof rem.timeMinutes === 'number' ? rem.timeMinutes : 540
        );
        triggerAt = res.triggerDate.getTime();
        changed = true;
      } else if (rem.mode === 'light_alt') {
        const res = findNextTriggerForLightAlt(
          rem.lightBody === 'moon' ? 'moon' : 'sun',
          Number(rem.targetAltDeg ?? rem.lightTargetAltDeg) || 0,
          rem.lightBranch === 'up' ? 'up' : 'down',
          typeof rem.timeMinutes === 'number' ? rem.timeMinutes : 720,
          new Date(nowMs + 60000),
          (rem.trackAltitude ?? rem.lightTrackAlt) !== false
        );
        triggerAt = res.triggerDate.getTime();
        changed = true;
      } else {
        return rem;
      }
    }

    if (triggerAt > nowMs) {
      chrome.alarms.create(`${REMINDER_PREFIX}${rem.id}`, { when: triggerAt });
    }
    return { ...rem, nextTriggerAt: triggerAt };
  });

  if (changed) {
    await chrome.storage.local.set({ reminders: updatedReminders });
  }
}

async function showCheckpointNotification(slot) {
  const state = await getState();
  const now = new Date();
  const activeSlot = slot || getTimeSlot(now);
  if (!state.notifications[`${activeSlot}Enabled`]) return;

  const { dict, scope } = getPrimaryDictionaryInfo(state);
  const baseDict = getBuiltinDictionary(state.builtinLang);
  const labels = { ...baseDict.ui_labels, ...(dict.ui_labels || {}) };
  const summary = getCalendarDayLunarSummary(now, now);
  const signLabel = getLocalizedZodiacSign(dict, summary.phaseInfo.zodiacSign);

  let title = formatUnifiedLunarNotificationTitle(summary.activeLunarDay, now, null, labels, dict);
  let message = `${signLabel} · ${summary.phaseInfo.illuminationExact.toFixed(1)}%`;

  if (state.birthDate && scope !== 'general') {
    const personal = computePersonalState(state.birthDate, now, now, state.birthTime);
    if (personal) {
      const phaseObj = dict.phases[personal.phaseKey];
      const rawTip = dict.lifestyle_tips[personal.phaseKey]?.[activeSlot];
      const dateSeed = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      let tip = '';
      if (Array.isArray(rawTip) && rawTip.length) {
        const seedStr = `${dateSeed}|${personal.phaseKey}|${activeSlot}|tip`;
        let h = 2166136261;
        for (let i = 0; i < seedStr.length; i++) {
          h ^= seedStr.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        tip = rawTip[(h >>> 0) % rawTip.length];
      } else if (typeof rawTip === 'string') {
        tip = rawTip;
      }
      const roleTone = dict.role_tone?.[personal.roleKey]?.[personal.phaseKey] || '';
      title = formatUnifiedLunarNotificationTitle(summary.activeLunarDay, now, phaseObj.badge, labels, dict);
      message = [phaseObj.title + '.', roleTone, tip].filter(Boolean).join(' ').trim();
    }
  }

  const notifId = `checkpoint:${activeSlot}:${Date.now()}`;
  await chrome.notifications.create(notifId, {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title,
    message,
    priority: 2
  });
}

function isSolarReminderMode(rem) {
  if (!rem) return false;
  if (rem.mode === 'solar_daily' || rem.mode === 'solar_year') return true;
  if (rem.mode === 'light_alt') return rem.lightBody !== 'moon';
  return false;
}

async function openLoudAlarmWindow() {
  try {
    if (chrome.action && typeof chrome.action.openPopup === 'function') {
      await chrome.action.openPopup();
      return;
    }
  } catch {
    // Fallback when Chrome is unfocused, minimized, or openPopup() is unavailable
  }

  const ringUrl = chrome.runtime.getURL('popup.html?ring=1');
  try {
    if (chrome.windows && typeof chrome.windows.create === 'function') {
      await chrome.windows.create({
        url: ringUrl,
        type: 'popup',
        width: 420,
        height: 640,
        focused: true
      });
      return;
    }
  } catch {
    // Fallback to opening tab
  }
  try {
    await chrome.tabs.create({ url: ringUrl, active: true });
  } catch {
    // Ignore window/tab open errors
  }
}

async function handleReminderAlarm(reminderId) {
  const state = await getState();
  const dict = getActiveDictionary(state);
  const baseDict = getBuiltinDictionary(state.builtinLang);
  const labels = { ...baseDict.ui_labels, ...(dict.ui_labels || {}) };
  const rem = state.reminders.find(r => r.id === reminderId);
  if (!rem || !rem.enabled) return;

  const isSolar = isSolarReminderMode(rem);
  const effMode = rem.originalMode || rem.mode || 'lunar';
  const fallbackPrefix =
    isSolar || effMode === 'date'
      ? (labels.reminder_prefix_solar_tts || labels.reminder_prefix_tts || '')
      : (labels.reminder_prefix_tts || '');

  const badgeSub = formatUnifiedReminderTitle(rem, labels, dict);

  const effectiveLightBody = rem.originalLightBody || rem.lightBody || null;
  const cleanUserText = String(rem.text || '').trim();

  // Always activate alarm state in storage regardless of alarmPushEnabled
  const activeAlarm = {
    id: rem.id,
    text: cleanUserText,
    hasUserText: Boolean(cleanUserText),
    mode: effMode,
    lightBody: effectiveLightBody,
    lunarDay: rem.lunarDay,
    labelTag: badgeSub,
    triggeredAt: Date.now()
  };

  const nowMs = Date.now();
  const updated = state.reminders
    .filter(item => !(item.id === rem.id && item.isSnooze))
    .map(item => {
      if (item.id !== rem.id) return item;
      if (item.mode === 'lunar' && item.repeatMonthly) {
        const res = findNextTriggerForLunarReminder(
          item.lunarDay,
          typeof item.timeMinutes === 'number' ? item.timeMinutes : null,
          new Date(nowMs + 3600000 * 6)
        );
        chrome.alarms.create(`${REMINDER_PREFIX}${item.id}`, { when: res.triggerDate.getTime() });
        return { ...item, nextTriggerAt: res.triggerDate.getTime() };
      }
      if (item.mode === 'solar_daily' && item.repeatDaily) {
        const slot = findNextTriggerForSolarDaily(item.solarSlot, new Date(nowMs + 3600000 * 6));
        chrome.alarms.create(`${REMINDER_PREFIX}${item.id}`, { when: slot.triggerDate.getTime() });
        return { ...item, nextTriggerAt: slot.triggerDate.getTime() };
      }
      if (item.mode === 'solar_year' && item.repeatYearly) {
        const res = findNextDateForSolarLon(
          item.solarLon || 0,
          new Date(nowMs + 3600000 * 6),
          typeof item.timeMinutes === 'number' ? item.timeMinutes : 540
        );
        chrome.alarms.create(`${REMINDER_PREFIX}${item.id}`, { when: res.triggerDate.getTime() });
        return { ...item, nextTriggerAt: res.triggerDate.getTime() };
      }
      if (item.mode === 'light_alt' && item.repeatDaily !== false) {
        const res = findNextTriggerForLightAlt(
          item.lightBody === 'moon' ? 'moon' : 'sun',
          Number(item.targetAltDeg ?? item.lightTargetAltDeg) || 0,
          item.lightBranch === 'up' ? 'up' : 'down',
          typeof item.timeMinutes === 'number' ? item.timeMinutes : 720,
          new Date(nowMs + 60000 * 20),
          (item.trackAltitude ?? item.lightTrackAlt) !== false
        );
        chrome.alarms.create(`${REMINDER_PREFIX}${item.id}`, { when: res.triggerDate.getTime() });
        return { ...item, nextTriggerAt: res.triggerDate.getTime() };
      }
      return { ...item, enabled: false };
    });

  const isLoud = Boolean(state.notifications.alarmLoudEnabled);
  const patch = {
    activeAlarm,
    reminders: updated
  };
  if (isLoud) {
    patch.ringingAlarm = {
      ...activeAlarm,
      title: badgeSub
    };
  }

  await chrome.storage.local.set(patch);
  await updateBadge();

  if (isLoud) {
    await openLoudAlarmWindow();
  }

  if (state.notifications.alarmPushEnabled) {
    const title = badgeSub;
    const message = cleanUserText || fallbackPrefix;
    const notifId = `reminder:${rem.id}:${Date.now()}`;

    await chrome.notifications.create(notifId, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title,
      message,
      priority: 2
    });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(['builtinLang']);
  if (!existing.builtinLang || !BUILTIN_DICTIONARIES[existing.builtinLang]) {
    await chrome.storage.local.set({ builtinLang: detectDefaultLang() });
  }
  await updateBadge();
  await syncAlarms();
});

chrome.runtime.onStartup.addListener(async () => {
  await updateBadge();
  await syncAlarms();
});

chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area !== 'local') return;
  if (
    changes.birthDate ||
    changes.birthTime ||
    changes.observerLat ||
    changes.observerLon ||
    changes.builtinLang ||
    changes.dictionaryMode ||
    changes.customDictionary ||
    changes.dictionaries ||
    changes.activeTodayDictId ||
    changes.activeAlarm
  ) {
    await updateBadge();
  }
  if (changes.reminders || changes.notifications || changes.observerLat || changes.observerLon) {
    await syncAlarms();
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === BADGE_ALARM) {
    await updateBadge();
    return;
  }
  if (alarm.name.startsWith(CHECKPOINT_PREFIX)) {
    const slot = alarm.name.slice(CHECKPOINT_PREFIX.length);
    await showCheckpointNotification(slot);
    const st = await getState();
    if (st.notifications[`${slot}Enabled`] && st.notifications[`${slot}AutoSolar`] !== false) {
      await syncAlarms();
    }
    await updateBadge();
    return;
  }
  if (alarm.name.startsWith(REMINDER_PREFIX)) {
    const remId = alarm.name.slice(REMINDER_PREFIX.length);
    await handleReminderAlarm(remId);
  }
});

chrome.notifications.onClicked.addListener(async (notificationId) => {
  const parts = notificationId.split(':');
  const kind = parts[0];
  let payload = { type: 'briefing', createdAt: Date.now() };

  const winPromise =
    chrome.windows && typeof chrome.windows.getLastFocused === 'function'
      ? chrome.windows.getLastFocused({ populate: false, windowTypes: ['normal'] }).catch(() => null)
      : Promise.resolve(null);

  if (kind === 'reminder') {
    const remId = parts[1];
    const [state] = await Promise.all([getState(), winPromise]);
    const rem = state.reminders.find(r => r.id === remId);
    payload = {
      type: 'reminder',
      reminderId: remId,
      mode: rem ? (rem.originalMode || rem.mode || 'lunar') : (state.activeAlarm?.mode || 'lunar'),
      lightBody: rem ? (rem.originalLightBody || rem.lightBody || null) : (state.activeAlarm?.lightBody || null),
      text: rem ? rem.text : (state.activeAlarm?.text || ''),
      createdAt: Date.now()
    };
  }

  let targetWin = await winPromise;
  if (!targetWin && chrome.windows && typeof chrome.windows.getAll === 'function') {
    const allWins = await chrome.windows.getAll({ windowTypes: ['normal'] }).catch(() => []);
    targetWin = allWins.find(w => w.state !== 'minimized') || allWins[0] || null;
  }

  if (chrome.notifications && typeof chrome.notifications.clear === 'function') {
    chrome.notifications.clear(notificationId).catch(() => {});
  }
  await chrome.storage.local.set({ pendingAutoplay: payload, ringingAlarm: null });

  if (chrome.action && typeof chrome.action.openPopup === 'function') {
    try {
      if (targetWin && Number.isFinite(targetWin.id)) {
        if (!targetWin.focused || targetWin.state === 'minimized') {
          const updateProps = { focused: true };
          if (targetWin.state === 'minimized') updateProps.state = 'normal';
          await chrome.windows.update(targetWin.id, updateProps).catch(() => {});
        }
        await chrome.action.openPopup({ windowId: targetWin.id });
        return;
      }
      await chrome.action.openPopup();
      return;
    } catch (_) {
      // Fallback to popup window or tab when openPopup() cannot attach
    }
  }

  const autoplayUrl = chrome.runtime.getURL('popup.html?autoplay=1');
  try {
    if (chrome.windows && typeof chrome.windows.create === 'function') {
      await chrome.windows.create({
        url: autoplayUrl,
        type: 'popup',
        width: 420,
        height: 640,
        focused: true
      });
      return;
    }
  } catch (_) {
    // Fallback to tab below
  }

  await chrome.tabs.create({ url: autoplayUrl });
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === 'SYNC_NOW') {
    Promise.all([updateBadge(), syncAlarms()])
      .then(() => sendResponse({ ok: true }))
      .catch(err => sendResponse({ ok: false, error: err?.message }));
    return true;
  }
  return false;
});
