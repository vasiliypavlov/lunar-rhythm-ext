#!/usr/bin/env node
/**
 * Подготовка Android-проекта после `npx cap add android`.
 * =========================================================================
 *
 * Выполняет то, что невозможно задать через capacitor.config.json:
 *
 *   1. Добавляет в AndroidManifest.xml необходимые разрешения:
 *        - SCHEDULE_EXACT_ALARM  — точные alarm'ы для чекпоинтов и будильников;
 *        - USE_EXACT_ALARM       — автовыдача на Android 13+ для приложений-будильников;
 *        - POST_NOTIFICATIONS    — показ уведомлений в шторке (Android 13+);
 *        - RECEIVE_BOOT_COMPLETED — восстановление будильников после перезагрузки;
 *        - FOREGROUND_SERVICE / FOREGROUND_SERVICE_MEDIA_PLAYBACK / USE_FULL_SCREEN_INTENT — громкий будильник;
 *        - VIBRATE / WAKE_LOCK    — вибрация и работа в Doze.
 *
 *   2. Кладёт иконку уведомления (ic_stat_lunar) в res/drawable.
 *   3. Копирует набор иконок под все плотности (mdpi..xxxhdpi) для legacy и Android 8+ adaptive.
 *   4. Синхронизирует versionName и versionCode в android/app/build.gradle из manifest/package.json.
 *   5. Генерирует и подключает простой нативный плагин громкого будильника (LunarAlarm).
 *
 * Скрипт идемпотентен: повторный запуск ничего не ломает.
 *
 * Запуск:  node scripts/prepare-android.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const ANDROID_DIR = path.join(ROOT, 'android');
const MANIFEST_PATH = path.join(
  ANDROID_DIR,
  'app/src/main/AndroidManifest.xml'
);

const REQUIRED_PERMISSIONS = [
  { name: 'android.permission.SCHEDULE_EXACT_ALARM' },
  { name: 'android.permission.USE_EXACT_ALARM' },
  { name: 'android.permission.POST_NOTIFICATIONS' },
  { name: 'android.permission.RECEIVE_BOOT_COMPLETED' },
  { name: 'android.permission.FOREGROUND_SERVICE' },
  { name: 'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK' },
  { name: 'android.permission.USE_FULL_SCREEN_INTENT' },
  { name: 'android.permission.VIBRATE' },
  { name: 'android.permission.WAKE_LOCK' },
  { name: 'android.permission.READ_EXTERNAL_STORAGE', maxSdkVersion: 32 },
  { name: 'android.permission.WRITE_EXTERNAL_STORAGE', maxSdkVersion: 32 }
];

const WWW_ICONS = path.join(ROOT, 'www/icons');
const ANDROID_DENSITY_ICONS = path.join(WWW_ICONS, 'android');
const NOTIFICATION_ICON = 'ic_stat_lunar';

const ADAPTIVE_ICON_XML = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;

const BACKGROUND_COLOR_XML = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0A0E1C</color>
</resources>
`;

function log(message) {
  process.stdout.write(`[prepare-android] ${message}\n`);
}

function fail(message) {
  process.stderr.write(`[prepare-android] ERROR: ${message}\n`);
  process.exitCode = 1;
}

/**
 * Определяет версию приложения из www/manifest.webmanifest или package.json.
 */
function resolveAppVersion() {
  const candidates = [
    path.join(ROOT, 'www/manifest.webmanifest'),
    path.join(ROOT, 'package.json')
  ];
  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const ver = String(parsed?.version || '').trim();
      if (/^\d+\.\d+\.\d+/.test(ver)) {
        const [maj, min, pat] = ver.split('.').map((n) => parseInt(n, 10) || 0);
        return {
          versionName: ver,
          versionCode: Math.max(2, maj * 10000 + min * 100 + pat)
        };
      }
    } catch {
      // Ignore malformed candidate and try next
    }
  }
  return { versionName: '1.3.0', versionCode: 10300 };
}

/**
 * Обновляет versionCode и versionName в android/app/build.gradle.
 */
function patchAppVersion() {
  const gradlePath = path.join(ANDROID_DIR, 'app/build.gradle');
  if (!fs.existsSync(gradlePath)) {
    log('Предупреждение: android/app/build.gradle не найден — пропуск обновления версии.');
    return;
  }
  const { versionName, versionCode } = resolveAppVersion();
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  log(`Версия APK обновлена: versionName "${versionName}", versionCode ${versionCode}.`);
}

/**
 * Добавляет недостающие uses-permission и компоненты громкого будильника в AndroidManifest.xml.
 */
function patchManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    fail(
      `AndroidManifest.xml не найден: ${MANIFEST_PATH}\n` +
        '               Сначала выполните: npx cap add android'
    );
    return;
  }

  let manifest = fs.readFileSync(MANIFEST_PATH, 'utf8');
  const added = [];
  for (const entry of REQUIRED_PERMISSIONS) {
    const permission = typeof entry === 'string' ? entry : entry.name;
    const maxSdk =
      typeof entry === 'object' && entry.maxSdkVersion
        ? ` android:maxSdkVersion="${entry.maxSdkVersion}"`
        : '';
    if (manifest.includes(`android:name="${permission}"`)) continue;
    const tag = `    <uses-permission android:name="${permission}"${maxSdk} />`;
    if (manifest.includes('</manifest>')) {
      manifest = manifest.replace('</manifest>', `${tag}\n</manifest>`);
      added.push(permission);
    }
  }

  const alarmComponents = [
    {
      marker: '.LunarAlarmActivity',
      xml:
        '        <activity\n' +
        '            android:name=".LunarAlarmActivity"\n' +
        '            android:exported="false"\n' +
        '            android:excludeFromRecents="true"\n' +
        '            android:taskAffinity=""\n' +
        '            android:launchMode="singleTop"\n' +
        '            android:showWhenLocked="true"\n' +
        '            android:turnScreenOn="true"\n' +
        '            android:theme="@android:style/Theme.DeviceDefault.NoActionBar" />'
    },
    {
      marker: '.LunarAlarmService',
      xml:
        '        <service\n' +
        '            android:name=".LunarAlarmService"\n' +
        '            android:exported="false"\n' +
        '            android:foregroundServiceType="mediaPlayback" />'
    },
    {
      marker: '.LunarAlarmReceiver',
      xml:
        '        <receiver\n' +
        '            android:name=".LunarAlarmReceiver"\n' +
        '            android:enabled="true"\n' +
        '            android:exported="true">\n' +
        '            <intent-filter>\n' +
        '                <action android:name="android.intent.action.BOOT_COMPLETED" />\n' +
        '            </intent-filter>\n' +
        '        </receiver>'
    }
  ];

  const addedComponents = [];
  for (const comp of alarmComponents) {
    if (manifest.includes(comp.marker)) continue;
    if (manifest.includes('</application>')) {
      manifest = manifest.replace('</application>', `${comp.xml}\n    </application>`);
      addedComponents.push(comp.marker);
    }
  }

  fs.writeFileSync(MANIFEST_PATH, manifest, 'utf8');
  log(
    added.length
      ? `Добавлены разрешения: ${added.join(', ')}`
      : 'Все необходимые разрешения уже присутствуют.'
  );
  if (addedComponents.length) {
    log(`Добавлены компоненты будильника: ${addedComponents.join(', ')}`);
  }
}

/**
 * Копирует иконку уведомления в res/drawable и обновляет иконки приложения под все плотности.
 */
function patchIcons() {
  const resDir = path.join(ANDROID_DIR, 'app/src/main/res');
  if (!fs.existsSync(resDir)) {
    fail(`Каталог ресурсов не найден: ${resDir}`);
    return;
  }

  // 1) Иконка уведомления (smallIcon в LocalNotifications).
  const drawableDir = path.join(resDir, 'drawable');
  fs.mkdirSync(drawableDir, { recursive: true });
  const notificationSource = path.join(WWW_ICONS, 'icon48.png');
  if (fs.existsSync(notificationSource)) {
    fs.copyFileSync(
      notificationSource,
      path.join(drawableDir, `${NOTIFICATION_ICON}.png`)
    );
    log(`Иконка уведомления: res/drawable/${NOTIFICATION_ICON}.png`);
  } else {
    log('Предупреждение: www/icons/icon48.png не найден — иконка уведомления пропущена.');
  }

  // 2) Удаляем устаревшие XML-foreground от шаблона Capacitor / прежней версии,
  //    чтобы Android 8+ использовал растровый @mipmap/ic_launcher_foreground.
  for (const staleRel of [
    'drawable/ic_launcher_foreground.xml',
    'drawable-v24/ic_launcher_foreground.xml'
  ]) {
    const stalePath = path.join(resDir, staleRel);
    if (fs.existsSync(stalePath)) {
      fs.rmSync(stalePath);
      log(`Удалён устаревший ${staleRel}.`);
    }
  }

  // 3) Плотности mipmap-mdpi .. mipmap-xxxhdpi (legacy + adaptive foreground PNG).
  const densities = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
  if (fs.existsSync(ANDROID_DENSITY_ICONS)) {
    for (const dir of densities) {
      const srcDir = path.join(ANDROID_DENSITY_ICONS, dir);
      if (!fs.existsSync(srcDir)) continue;
      const dstDir = path.join(resDir, dir);
      fs.mkdirSync(dstDir, { recursive: true });
      for (const fileName of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
        const srcFile = path.join(srcDir, fileName);
        if (fs.existsSync(srcFile)) {
          fs.copyFileSync(srcFile, path.join(dstDir, fileName));
        }
      }
    }
    log('Иконки приложения (mdpi–xxxhdpi, включая adaptive foreground) скопированы из www/icons/android.');
  } else {
    const legacy = [
      { dir: 'mipmap-mdpi', file: 'icon48.png' },
      { dir: 'mipmap-hdpi', file: 'icon128.png' },
      { dir: 'mipmap-xhdpi', file: 'icon128.png' },
      { dir: 'mipmap-xxhdpi', file: 'icon192.png' },
      { dir: 'mipmap-xxxhdpi', file: 'icon192.png' }
    ];
    for (const { dir, file } of legacy) {
      const targetDir = path.join(resDir, dir);
      const source = path.join(WWW_ICONS, file);
      if (!fs.existsSync(source)) continue;
      fs.mkdirSync(targetDir, { recursive: true });
      for (const name of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
        fs.copyFileSync(source, path.join(targetDir, name));
      }
    }
    log('Иконки приложения (fallback из www/icons) обновлены.');
  }

  // 4) Adaptive icon (Android 8+): @mipmap/ic_launcher_foreground + фон #0A0E1C.
  const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
  fs.mkdirSync(anydpiDir, { recursive: true });
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), ADAPTIVE_ICON_XML, 'utf8');
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), ADAPTIVE_ICON_XML, 'utf8');

  const valuesDir = path.join(resDir, 'values');
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'), BACKGROUND_COLOR_XML, 'utf8');
  log('Adaptive icon настроен: @mipmap/ic_launcher_foreground + фон #0A0E1C.');
}

/**
 * Проверяет, что название приложения в strings.xml соответствует capacitor.config.json.
 */
function patchAppName() {
  const stringsPath = path.join(
    ANDROID_DIR,
    'app/src/main/res/values/strings.xml'
  );
  if (!fs.existsSync(stringsPath)) return;
  let strings = fs.readFileSync(stringsPath, 'utf8');
  let changed = false;
  if (/<string name="app_name">My App<\/string>/.test(strings)) {
    strings = strings.replace(
      '<string name="app_name">My App</string>',
      '<string name="app_name">Ритм Дня</string>'
    );
    changed = true;
  }
  if (/<string name="title_activity_main">My App<\/string>/.test(strings)) {
    strings = strings.replace(
      '<string name="title_activity_main">My App</string>',
      '<string name="title_activity_main">Ритм Дня</string>'
    );
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(stringsPath, strings, 'utf8');
    log('Название приложения в strings.xml обновлено.');
  }
}

/**
 * Понижает minSdkVersion в android/variables.gradle до 26 (Android 8.0),
 * сохраняя высокий targetSdkVersion / compileSdkVersion.
 */
function patchGradleSdk() {
  const varsPath = path.join(ANDROID_DIR, 'variables.gradle');
  if (!fs.existsSync(varsPath)) {
    log('Предупреждение: variables.gradle не найден — пропуск настройки minSdkVersion.');
    return;
  }
  let content = fs.readFileSync(varsPath, 'utf8');
  if (/minSdkVersion\s*=\s*\d+/.test(content)) {
    content = content.replace(/minSdkVersion\s*=\s*\d+/, 'minSdkVersion = 26');
    fs.writeFileSync(varsPath, content, 'utf8');
    log('minSdkVersion установлен в 26 (Android 8.0+).');
  }
}

/**
 * Находит MainActivity.java внутри android/app/src/main/java.
 */
function findMainActivityPath() {
  const javaRoot = path.join(ANDROID_DIR, 'app/src/main/java');
  if (!fs.existsSync(javaRoot)) return null;
  const stack = [javaRoot];
  while (stack.length) {
    const dir = stack.pop();
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.isFile() && entry.name === 'MainActivity.java') {
        return fullPath;
      }
    }
  }
  return null;
}

function buildLunarAlarmReceiverJava(pkg) {
  return `package ${pkg};

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

public class LunarAlarmReceiver extends BroadcastReceiver {
    static final String PREFS_NAME = "lunar_alarm_prefs";
    static final String KEY_ALARMS = "scheduled_alarms_json";
    static final String KEY_LABELS = "labels_json";
    static final String KEY_PENDING = "pending_action_json";
    static final String ACTION_FIRE = "${pkg}.ACTION_LUNAR_ALARM_FIRE";
    static final int SNOOZE_ALARM_ID = 990001;

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            rescheduleFromPrefs(context);
            return;
        }
        if (ACTION_FIRE.equals(action)) {
            Intent svc = new Intent(context, LunarAlarmService.class);
            svc.setAction(LunarAlarmService.ACTION_START);
            svc.putExtra("alarmId", intent.getIntExtra("alarmId", 0));
            svc.putExtra("reminderId", intent.getStringExtra("reminderId"));
            svc.putExtra("title", intent.getStringExtra("title"));
            svc.putExtra("text", intent.getStringExtra("text"));
            svc.putExtra("mode", intent.getStringExtra("mode"));
            svc.putExtra("lightBody", intent.getStringExtra("lightBody"));
            svc.putExtra("lunarDay", intent.getIntExtra("lunarDay", 1));
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(svc);
            } else {
                context.startService(svc);
            }
        }
    }

    static void scheduleAll(Context context, JSONArray alarms, JSONObject labels) {
        cancelScheduledOnly(context);
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor ed = prefs.edit();
        ed.putString(KEY_ALARMS, alarms != null ? alarms.toString() : "[]");
        if (labels != null) {
            ed.putString(KEY_LABELS, labels.toString());
        }
        ed.apply();

        if (alarms == null) return;
        long now = System.currentTimeMillis();
        for (int i = 0; i < alarms.length(); i++) {
            JSONObject item = alarms.optJSONObject(i);
            if (item == null) continue;
            long triggerAt = item.optLong("triggerAt", 0L);
            if (triggerAt <= now) continue;
            int alarmId = item.optInt("alarmId", 210000 + i);
            scheduleOne(context, alarmId, triggerAt, item);
        }
    }

    static void cancelAll(Context context) {
        cancelScheduledOnly(context);
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am != null) {
            PendingIntent snoozePi = buildFireIntent(context, SNOOZE_ALARM_ID, null);
            am.cancel(snoozePi);
            snoozePi.cancel();
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_ALARMS, "[]")
            .apply();
    }

    static void cancelScheduledOnly(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_ALARMS, "[]");
        try {
            JSONArray list = new JSONArray(raw);
            for (int i = 0; i < list.length(); i++) {
                JSONObject item = list.optJSONObject(i);
                int alarmId = item != null ? item.optInt("alarmId", 210000 + i) : (210000 + i);
                PendingIntent pi = buildFireIntent(context, alarmId, null);
                am.cancel(pi);
                pi.cancel();
            }
        } catch (Throwable ignored) {
        }
    }

    static void rescheduleFromPrefs(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_ALARMS, "[]");
        try {
            JSONArray list = new JSONArray(raw);
            long now = System.currentTimeMillis();
            for (int i = 0; i < list.length(); i++) {
                JSONObject item = list.optJSONObject(i);
                if (item == null) continue;
                long triggerAt = item.optLong("triggerAt", 0L);
                if (triggerAt <= now) continue;
                int alarmId = item.optInt("alarmId", 210000 + i);
                scheduleOne(context, alarmId, triggerAt, item);
            }
        } catch (Throwable ignored) {
        }
    }

    static void scheduleSnooze(
        Context context,
        int minutes,
        String reminderId,
        String title,
        String text,
        String mode,
        String lightBody,
        int lunarDay
    ) {
        long triggerAt = System.currentTimeMillis() + Math.max(1, minutes) * 60_000L;
        JSONObject item = new JSONObject();
        try {
            item.put("alarmId", SNOOZE_ALARM_ID);
            item.put("triggerAt", triggerAt);
            item.put("reminderId", reminderId != null ? reminderId : "snooze_alarm");
            item.put("title", title != null ? title : "");
            item.put("text", text != null ? text : "");
            item.put("mode", mode != null ? mode : "lunar");
            item.put("lightBody", lightBody != null ? lightBody : "");
            item.put("lunarDay", lunarDay);
        } catch (Throwable ignored) {
        }
        scheduleOne(context, SNOOZE_ALARM_ID, triggerAt, item);
    }

    private static PendingIntent buildFireIntent(Context context, int alarmId, JSONObject item) {
        Intent i = new Intent(context, LunarAlarmReceiver.class);
        i.setAction(ACTION_FIRE);
        i.putExtra("alarmId", alarmId);
        if (item != null) {
            i.putExtra("reminderId", item.optString("reminderId", ""));
            i.putExtra("title", item.optString("title", ""));
            i.putExtra("text", item.optString("text", ""));
            i.putExtra("mode", item.optString("mode", "lunar"));
            i.putExtra("lightBody", item.optString("lightBody", ""));
            i.putExtra("lunarDay", item.optInt("lunarDay", 1));
        }
        return PendingIntent.getBroadcast(
            context,
            alarmId,
            i,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static void scheduleOne(Context context, int alarmId, long triggerAt, JSONObject item) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent firePi = buildFireIntent(context, alarmId, item);
        Intent showIntent = new Intent(context, MainActivity.class);
        PendingIntent showPi = PendingIntent.getActivity(
            context,
            0,
            showIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        try {
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(triggerAt, showPi), firePi);
        } catch (SecurityException se) {
            try {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, firePi);
            } catch (Throwable ignored) {
            }
        }
    }
}
`;
}

function buildLunarAlarmServiceJava(pkg) {
  return `package ${pkg};

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import org.json.JSONObject;

public class LunarAlarmService extends Service {
    static final String ACTION_START = "${pkg}.ALARM_START";
    static final String ACTION_STOP = "${pkg}.ALARM_STOP";
    static final String ACTION_SNOOZE = "${pkg}.ALARM_SNOOZE";
    static final String ACTION_CLOSED = "${pkg}.ALARM_CLOSED";
    static final String CHANNEL_ID = "lunar_loud_alarm";
    static final int NOTIF_ID = 8801;

    static volatile boolean isRinging = false;
    static volatile String currentReminderId = "";
    static volatile String currentTitle = "";
    static volatile String currentText = "";
    static volatile String currentMode = "lunar";
    static volatile String currentLightBody = "";
    static volatile int currentLunarDay = 1;

    private MediaPlayer mediaPlayer;
    private Vibrator vibrator;
    private final Handler autoStopHandler = new Handler(Looper.getMainLooper());
    private final Runnable autoStopRunnable = this::stopSelf;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_START;

        if (ACTION_STOP.equals(action)) {
            stopAndNotifyClosed();
            return START_NOT_STICKY;
        }

        if (ACTION_SNOOZE.equals(action)) {
            LunarAlarmReceiver.scheduleSnooze(
                this,
                10,
                currentReminderId,
                currentTitle,
                currentText,
                currentMode,
                currentLightBody,
                currentLunarDay
            );
            stopAndNotifyClosed();
            return START_NOT_STICKY;
        }

        if (intent != null) {
            currentReminderId = nonNull(intent.getStringExtra("reminderId"), "");
            currentTitle = nonNull(intent.getStringExtra("title"), "");
            currentText = nonNull(intent.getStringExtra("text"), "");
            currentMode = nonNull(intent.getStringExtra("mode"), "lunar");
            currentLightBody = nonNull(intent.getStringExtra("lightBody"), "");
            currentLunarDay = intent.getIntExtra("lunarDay", 1);
        }

        isRinging = true;
        ensureNotificationChannel();
        Notification notification = buildAlarmNotification();

        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, notification);
        }

        startSoundAndVibration();
        autoStopHandler.removeCallbacks(autoStopRunnable);
        autoStopHandler.postDelayed(autoStopRunnable, 180_000L);

        Intent fullIntent = buildAlarmActivityIntent(this);
        try {
            startActivity(fullIntent);
        } catch (Throwable ignored) {
        }

        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        autoStopHandler.removeCallbacks(autoStopRunnable);
        stopSoundAndVibration();
        isRinging = false;
        sendBroadcast(new Intent(ACTION_CLOSED).setPackage(getPackageName()));
        super.onDestroy();
    }

    private void stopAndNotifyClosed() {
        stopSoundAndVibration();
        isRinging = false;
        sendBroadcast(new Intent(ACTION_CLOSED).setPackage(getPackageName()));
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    static void stopNow(Context context) {
        if (context == null) return;
        isRinging = false;
        context.sendBroadcast(new Intent(ACTION_CLOSED).setPackage(context.getPackageName()));
        context.stopService(new Intent(context, LunarAlarmService.class));
    }

    static void savePendingSpeakAction(
        Context context,
        String reminderId,
        String title,
        String text,
        String mode,
        String lightBody,
        int lunarDay
    ) {
        if (context == null) return;
        try {
            JSONObject obj = new JSONObject();
            obj.put("hasAction", true);
            obj.put("action", "speak");
            obj.put("reminderId", reminderId != null ? reminderId : "");
            obj.put("title", title != null ? title : "");
            obj.put("text", text != null ? text : "");
            obj.put("mode", mode != null ? mode : "lunar");
            obj.put("lightBody", lightBody != null ? lightBody : "");
            obj.put("lunarDay", lunarDay);
            context.getSharedPreferences(LunarAlarmReceiver.PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putString(LunarAlarmReceiver.KEY_PENDING, obj.toString())
                .apply();
        } catch (Throwable ignored) {
        }
    }

    static JSONObject readLabels(Context context) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(
                LunarAlarmReceiver.PREFS_NAME,
                Context.MODE_PRIVATE
            );
            return new JSONObject(prefs.getString(LunarAlarmReceiver.KEY_LABELS, "{}"));
        } catch (Throwable ignored) {
            return new JSONObject();
        }
    }

    private void ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel existing = nm.getNotificationChannel(CHANNEL_ID);
        if (existing != null) return;
        NotificationChannel ch = new NotificationChannel(
            CHANNEL_ID,
            "Громкий будильник",
            NotificationManager.IMPORTANCE_HIGH
        );
        ch.setSound(null, null);
        ch.enableVibration(false);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }

    private Notification buildAlarmNotification() {
        JSONObject labels = readLabels(this);
        String kicker = labels.optString("kicker", "Будильник");
        String speakLabel = labels.optString("speak", "Озвучить");
        String snoozeLabel = labels.optString("snooze", "Отложить (10 мин)");
        String dismissLabel = labels.optString("dismiss", "Отключить");

        String notifTitle = currentTitle.isEmpty() ? kicker : currentTitle;
        String notifText = currentText;

        int smallIcon = getResources().getIdentifier("ic_stat_lunar", "drawable", getPackageName());
        if (smallIcon == 0) {
            smallIcon = android.R.drawable.ic_lock_idle_alarm;
        }

        PendingIntent fullPi = PendingIntent.getActivity(
            this,
            100,
            buildAlarmActivityIntent(this),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent speakIntent = new Intent(this, MainActivity.class);
        speakIntent.addFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK |
            Intent.FLAG_ACTIVITY_SINGLE_TOP |
            Intent.FLAG_ACTIVITY_CLEAR_TOP
        );
        speakIntent.putExtra("lunar_alarm_speak", true);
        speakIntent.putExtra("reminderId", currentReminderId);
        speakIntent.putExtra("title", currentTitle);
        speakIntent.putExtra("text", currentText);
        speakIntent.putExtra("mode", currentMode);
        speakIntent.putExtra("lightBody", currentLightBody);
        speakIntent.putExtra("lunarDay", currentLunarDay);
        PendingIntent speakPi = PendingIntent.getActivity(
            this,
            101,
            speakIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent snoozeIntent = new Intent(this, LunarAlarmService.class);
        snoozeIntent.setAction(ACTION_SNOOZE);
        PendingIntent snoozePi = PendingIntent.getService(
            this,
            102,
            snoozeIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent stopIntent = new Intent(this, LunarAlarmService.class);
        stopIntent.setAction(ACTION_STOP);
        PendingIntent stopPi = PendingIntent.getService(
            this,
            103,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        return new Notification.Builder(this, CHANNEL_ID)
            .setSmallIcon(smallIcon)
            .setContentTitle(notifTitle)
            .setContentText(notifText)
            .setCategory(Notification.CATEGORY_ALARM)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(fullPi)
            .setFullScreenIntent(fullPi, true)
            .addAction(new Notification.Action.Builder(null, speakLabel, speakPi).build())
            .addAction(new Notification.Action.Builder(null, snoozeLabel, snoozePi).build())
            .addAction(new Notification.Action.Builder(null, dismissLabel, stopPi).build())
            .build();
    }

    private static Intent buildAlarmActivityIntent(Context context) {
        Intent i = new Intent(context, LunarAlarmActivity.class);
        i.addFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK |
            Intent.FLAG_ACTIVITY_SINGLE_TOP |
            Intent.FLAG_ACTIVITY_NO_USER_ACTION
        );
        return i;
    }

    private void startSoundAndVibration() {
        stopSoundAndVibration();
        Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (uri == null) uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (uri == null) uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);

        if (uri != null) {
            try {
                mediaPlayer = new MediaPlayer();
                mediaPlayer.setAudioAttributes(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                );
                mediaPlayer.setDataSource(this, uri);
                mediaPlayer.setLooping(true);
                mediaPlayer.prepare();
                mediaPlayer.start();
            } catch (Throwable ignored) {
                stopMediaPlayerOnly();
            }
        }

        try {
            vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null && vibrator.hasVibrator()) {
                long[] pattern = new long[] { 0L, 600L, 400L };
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0));
                }
            }
        } catch (Throwable ignored) {
        }
    }

    private void stopMediaPlayerOnly() {
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) mediaPlayer.stop();
            } catch (Throwable ignored) {
            }
            try {
                mediaPlayer.release();
            } catch (Throwable ignored) {
            }
            mediaPlayer = null;
        }
    }

    private void stopSoundAndVibration() {
        stopMediaPlayerOnly();
        if (vibrator != null) {
            try {
                vibrator.cancel();
            } catch (Throwable ignored) {
            }
            vibrator = null;
        }
    }

    private static String nonNull(String value, String fallback) {
        return value != null ? value : fallback;
    }
}
`;
}

function buildLunarAlarmActivityJava(pkg) {
  return `package ${pkg};

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONObject;

public class LunarAlarmActivity extends Activity {
    private final BroadcastReceiver closeReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (!isFinishing()) finishAndRemoveTask();
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            );
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        JSONObject labels = LunarAlarmService.readLabels(this);
        String kickerText = labels.optString("kicker", "Будильник");
        String speakText = labels.optString("speak", "Озвучить");
        String snoozeText = labels.optString("snooze", "Отложить (10 мин)");
        String dismissText = labels.optString("dismiss", "Отключить");

        String titleText = LunarAlarmService.currentTitle;
        if (titleText == null || titleText.isEmpty()) titleText = kickerText;
        String bodyText = LunarAlarmService.currentText;
        if (bodyText == null) bodyText = "";

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#0F1115"));
        int pad = dp(24);
        root.setPadding(pad, pad, pad, pad);

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_HORIZONTAL);
        GradientDrawable cardBg = new GradientDrawable();
        cardBg.setColor(Color.parseColor("#161B26"));
        cardBg.setCornerRadius(dp(18));
        cardBg.setStroke(dp(1), Color.parseColor("#40EAB32E"));
        card.setBackground(cardBg);
        int cardPad = dp(24);
        card.setPadding(cardPad, cardPad, cardPad, cardPad);

        TextView kickerView = new TextView(this);
        kickerView.setText(kickerText.toUpperCase());
        kickerView.setTextColor(Color.parseColor("#EAB32E"));
        kickerView.setTextSize(13f);
        kickerView.setTypeface(null, Typeface.BOLD);
        kickerView.setGravity(Gravity.CENTER);
        card.addView(kickerView);

        TextView titleView = new TextView(this);
        titleView.setText(titleText);
        titleView.setTextColor(Color.parseColor("#F8FAFC"));
        titleView.setTextSize(22f);
        titleView.setTypeface(null, Typeface.BOLD);
        titleView.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        titleLp.topMargin = dp(10);
        card.addView(titleView, titleLp);

        if (!bodyText.isEmpty()) {
            TextView bodyView = new TextView(this);
            bodyView.setText(bodyText);
            bodyView.setTextColor(Color.parseColor("#CBD5E1"));
            bodyView.setTextSize(15f);
            bodyView.setGravity(Gravity.CENTER);
            LinearLayout.LayoutParams bodyLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            );
            bodyLp.topMargin = dp(12);
            card.addView(bodyView, bodyLp);
        }

        Button speakBtn = makeActionButton(
            speakText,
            Color.parseColor("#EAB32E"),
            Color.parseColor("#0F1115"),
            dp(20)
        );
        speakBtn.setOnClickListener(v -> onSpeakClicked());
        card.addView(speakBtn);

        Button snoozeBtn = makeActionButton(
            snoozeText,
            Color.parseColor("#232A3B"),
            Color.parseColor("#F8FAFC"),
            dp(10)
        );
        snoozeBtn.setOnClickListener(v -> onSnoozeClicked());
        card.addView(snoozeBtn);

        Button dismissBtn = makeActionButton(
            dismissText,
            Color.parseColor("#2A181D"),
            Color.parseColor("#FCA5A5"),
            dp(10)
        );
        dismissBtn.setOnClickListener(v -> onDismissClicked());
        card.addView(dismissBtn);

        LinearLayout.LayoutParams cardLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        root.addView(card, cardLp);
        setContentView(root);

        IntentFilter filter = new IntentFilter(LunarAlarmService.ACTION_CLOSED);
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(closeReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(closeReceiver, filter);
        }
    }

    @Override
    protected void onDestroy() {
        try {
            unregisterReceiver(closeReceiver);
        } catch (Throwable ignored) {
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        // Require explicit choice: Speak, Snooze, or Dismiss.
    }

    private void onSpeakClicked() {
        LunarAlarmService.savePendingSpeakAction(
            this,
            LunarAlarmService.currentReminderId,
            LunarAlarmService.currentTitle,
            LunarAlarmService.currentText,
            LunarAlarmService.currentMode,
            LunarAlarmService.currentLightBody,
            LunarAlarmService.currentLunarDay
        );
        LunarAlarmService.stopNow(this);
        Intent launch = new Intent(this, MainActivity.class);
        launch.addFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK |
            Intent.FLAG_ACTIVITY_SINGLE_TOP |
            Intent.FLAG_ACTIVITY_CLEAR_TOP
        );
        startActivity(launch);
        finishAndRemoveTask();
    }

    private void onSnoozeClicked() {
        LunarAlarmReceiver.scheduleSnooze(
            this,
            10,
            LunarAlarmService.currentReminderId,
            LunarAlarmService.currentTitle,
            LunarAlarmService.currentText,
            LunarAlarmService.currentMode,
            LunarAlarmService.currentLightBody,
            LunarAlarmService.currentLunarDay
        );
        LunarAlarmService.stopNow(this);
        finishAndRemoveTask();
    }

    private void onDismissClicked() {
        LunarAlarmService.stopNow(this);
        finishAndRemoveTask();
    }

    private Button makeActionButton(String label, int bgColor, int fgColor, int topMarginPx) {
        Button btn = new Button(this);
        btn.setText(label);
        btn.setAllCaps(false);
        btn.setTextColor(fgColor);
        btn.setTextSize(15f);
        btn.setTypeface(null, Typeface.BOLD);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(bgColor);
        bg.setCornerRadius(dp(12));
        btn.setBackground(bg);
        int vPad = dp(13);
        int hPad = dp(16);
        btn.setPadding(hPad, vPad, hPad, vPad);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        lp.topMargin = topMarginPx;
        btn.setLayoutParams(lp);
        return btn;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
`;
}

function buildLunarAlarmPluginJava(pkg) {
  return `package ${pkg};

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

@CapacitorPlugin(name = "LunarAlarm")
public class LunarAlarmPlugin extends Plugin {
    @Override
    public void load() {
        if (getActivity() != null) {
            handleLaunchIntent(getActivity().getIntent());
        }
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        handleLaunchIntent(intent);
    }

    private void handleLaunchIntent(Intent intent) {
        if (intent == null || !intent.getBooleanExtra("lunar_alarm_speak", false)) return;
        intent.removeExtra("lunar_alarm_speak");
        Context ctx = getContext();
        LunarAlarmService.stopNow(ctx);
        LunarAlarmService.savePendingSpeakAction(
            ctx,
            intent.getStringExtra("reminderId"),
            intent.getStringExtra("title"),
            intent.getStringExtra("text"),
            intent.getStringExtra("mode"),
            intent.getStringExtra("lightBody"),
            intent.getIntExtra("lunarDay", 1)
        );
    }

    @PluginMethod
    public void scheduleAlarms(PluginCall call) {
        JSArray alarms = call.getArray("alarms");
        JSObject labels = call.getObject("labels");
        LunarAlarmReceiver.scheduleAll(getContext(), alarms, labels);
        call.resolve();
    }

    @PluginMethod
    public void cancelAllAlarms(PluginCall call) {
        LunarAlarmReceiver.cancelAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void getRingingState(PluginCall call) {
        JSObject res = new JSObject();
        res.put("ringing", LunarAlarmService.isRinging);
        if (LunarAlarmService.isRinging) {
            JSObject alarm = new JSObject();
            alarm.put("reminderId", LunarAlarmService.currentReminderId);
            alarm.put("title", LunarAlarmService.currentTitle);
            alarm.put("text", LunarAlarmService.currentText);
            alarm.put("mode", LunarAlarmService.currentMode);
            alarm.put("lightBody", LunarAlarmService.currentLightBody);
            alarm.put("lunarDay", LunarAlarmService.currentLunarDay);
            res.put("alarm", alarm);
        } else {
            res.put("alarm", JSONObject.NULL);
        }
        call.resolve(res);
    }

    @PluginMethod
    public void consumePendingAction(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(
            LunarAlarmReceiver.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        String raw = prefs.getString(LunarAlarmReceiver.KEY_PENDING, "");
        if (raw == null || raw.isEmpty()) {
            JSObject empty = new JSObject();
            empty.put("hasAction", false);
            call.resolve(empty);
            return;
        }
        prefs.edit().remove(LunarAlarmReceiver.KEY_PENDING).apply();
        try {
            JSONObject obj = new JSONObject(raw);
            JSObject res = new JSObject();
            res.put("hasAction", obj.optBoolean("hasAction", true));
            res.put("action", obj.optString("action", "speak"));
            res.put("reminderId", obj.optString("reminderId", ""));
            res.put("title", obj.optString("title", ""));
            res.put("text", obj.optString("text", ""));
            res.put("mode", obj.optString("mode", "lunar"));
            res.put("lightBody", obj.optString("lightBody", ""));
            res.put("lunarDay", obj.optInt("lunarDay", 1));
            call.resolve(res);
        } catch (Throwable err) {
            JSObject empty = new JSObject();
            empty.put("hasAction", false);
            call.resolve(empty);
        }
    }

    @PluginMethod
    public void snoozeAlarm(PluginCall call) {
        int minutes = call.getInt("minutes", 10);
        LunarAlarmReceiver.scheduleSnooze(
            getContext(),
            minutes,
            LunarAlarmService.currentReminderId,
            LunarAlarmService.currentTitle,
            LunarAlarmService.currentText,
            LunarAlarmService.currentMode,
            LunarAlarmService.currentLightBody,
            LunarAlarmService.currentLunarDay
        );
        LunarAlarmService.stopNow(getContext());
        if (getActivity() != null) {
            getActivity().moveTaskToBack(true);
        }
        call.resolve();
    }

    @PluginMethod
    public void stopAlarm(PluginCall call) {
        LunarAlarmService.stopNow(getContext());
        call.resolve();
    }
}
`;
}

/**
 * Генерирует 4 простых нативных Java-класса громкого будильника и регистрирует LunarAlarmPlugin в MainActivity.
 */
function patchNativeAlarmPlugin() {
  const mainActivityPath = findMainActivityPath();
  if (!mainActivityPath) {
    log('Предупреждение: MainActivity.java не найден — пропуск установки нативного будильника.');
    return;
  }

  let mainActivity = fs.readFileSync(mainActivityPath, 'utf8');
  const pkgMatch = mainActivity.match(/package\s+([\w.]+)\s*;/);
  const pkg = pkgMatch ? pkgMatch[1] : 'com.vasiliypavlov.lunarrhythm';
  const javaDir = path.dirname(mainActivityPath);

  fs.writeFileSync(
    path.join(javaDir, 'LunarAlarmReceiver.java'),
    buildLunarAlarmReceiverJava(pkg),
    'utf8'
  );
  fs.writeFileSync(
    path.join(javaDir, 'LunarAlarmService.java'),
    buildLunarAlarmServiceJava(pkg),
    'utf8'
  );
  fs.writeFileSync(
    path.join(javaDir, 'LunarAlarmActivity.java'),
    buildLunarAlarmActivityJava(pkg),
    'utf8'
  );
  fs.writeFileSync(
    path.join(javaDir, 'LunarAlarmPlugin.java'),
    buildLunarAlarmPluginJava(pkg),
    'utf8'
  );

  if (!mainActivity.includes('LunarAlarmPlugin.class')) {
    if (!mainActivity.includes('import android.os.Bundle;')) {
      mainActivity = mainActivity.replace(
        /(package\s+[\w.]+\s*;)/,
        '$1\n\nimport android.os.Bundle;'
      );
    }
    if (mainActivity.includes('super.onCreate(')) {
      mainActivity = mainActivity.replace(
        /(\s*)(super\.onCreate\s*\()/,
        '$1registerPlugin(LunarAlarmPlugin.class);$1$2'
      );
    } else {
      mainActivity = mainActivity.replace(
        /public\s+class\s+MainActivity\s+extends\s+BridgeActivity\s*\{\s*\}/,
        `public class MainActivity extends BridgeActivity {\n    @Override\n    public void onCreate(Bundle savedInstanceState) {\n        registerPlugin(LunarAlarmPlugin.class);\n        super.onCreate(savedInstanceState);\n    }\n}`
      );
    }
    fs.writeFileSync(mainActivityPath, mainActivity, 'utf8');
    log('MainActivity.java обновлён (зарегистрирован LunarAlarmPlugin).');
  }

  log(`Нативные Java-классы будильника созданы в ${pkg}.`);
}

patchManifest();
patchAppVersion();
patchIcons();
patchAppName();
patchGradleSdk();
patchNativeAlarmPlugin();
log('Готово.');
