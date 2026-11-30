import json
import os
import sys
from collections import Counter

DEFAULT_FILE = "astrology_rules_ru_enriched.json"

ZODIAC_ORDER = [
    "aries", "taurus", "gemini", "cancer",
    "leo", "virgo", "libra", "scorpio",
    "sagittarius", "capricorn", "aquarius", "pisces"
]

REQUIRED_FIELDS = ["headline", "morning", "day", "evening", "tts_brief"]


def validate_json(filepath):
    if not os.path.exists(filepath):
        print(f"❌ Файл не найден: {filepath}")
        return False

    try:
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        print(f"❌ Критическая ошибка синтаксиса JSON (строка {e.lineno}, столбец {e.colno}):\n   {e.msg}")
        return False

    errors = []
    warnings = []

    if not isinstance(data, dict):
        print("❌ Корневой элемент JSON должен быть объектом { ... }.")
        return False

    # 1. Проверка верхнеуровневых секций
    if "meta" not in data or not isinstance(data["meta"], dict):
        warnings.append("Отсутствует секция 'meta'")

    if "signs" not in data or not isinstance(data["signs"], dict):
        warnings.append("Отсутствует секция 'signs'")
    else:
        missing_signs = [s for s in ZODIAC_ORDER if s not in data["signs"]]
        if missing_signs:
            errors.append(f"В секции 'signs' не хватает знаков: {', '.join(missing_signs)}")

    # Поддержка структуры с блоком "combinations" или плоского словаря
    combinations = data.get("combinations", data)
    if not isinstance(combinations, dict):
        print("❌ Секция 'combinations' должна быть объектом.")
        return False

    # 2. Проверка матрицы 12x12 = 144 пары
    expected_keys = [f"{sun}_{moon}" for sun in ZODIAC_ORDER for moon in ZODIAC_ORDER]
    actual_keys = [k for k in combinations.keys() if k not in ("meta", "signs")]

    missing_keys = [k for k in expected_keys if k not in combinations]
    extra_keys = [k for k in actual_keys if k not in expected_keys]

    if missing_keys:
        errors.append(f"Отсутствуют комбинации ({len(missing_keys)} шт.): {', '.join(missing_keys)}")
    if extra_keys:
        errors.append(f"Найдены лишние или неверные ключи ({len(extra_keys)} шт.): {', '.join(extra_keys)}")

    # 3. Проверка содержимого и качества текста
    all_texts = []
    semicolon_hits = []
    identical_starts = []
    length_warnings = []

    for key in expected_keys:
        if key not in combinations:
            continue

        item = combinations[key]
        if not isinstance(item, dict):
            errors.append(f"[{key}] Значение не является объектом")
            continue

        # Проверка обязательных полей
        for field in REQUIRED_FIELDS:
            val = item.get(field)
            if not isinstance(val, str) or not val.strip():
                errors.append(f"[{key}] Отсутствует или пустое поле '{field}'")
                continue

            text = val.strip()

            # Проверка на оставшиеся точки с запятой
            if ";" in text:
                semicolon_hits.append(f"{key}.{field}")

            # Проверка адекватности длины
            if field in ("morning", "day", "evening"):
                if len(text) < 80:
                    length_warnings.append(f"{key}.{field} слишком короткий ({len(text)} симв.)")
                elif len(text) > 350:
                    length_warnings.append(f"{key}.{field} слишком длинный ({len(text)} симв.)")
                all_texts.append((key, field, text))
            elif field == "tts_brief":
                if len(text) > 130:
                    length_warnings.append(f"{key}.tts_brief длинноват для диктора ({len(text)} симв.)")

        # Проверка на повторение первого предложения между утром, днем и вечером
        starts = []
        for slot in ("morning", "day", "evening"):
            val = item.get(slot, "")
            if isinstance(val, str) and "." in val:
                first_sentence = val.split(".")[0].strip()
                if len(first_sentence) > 15:
                    starts.append(first_sentence)
        if len(starts) != len(set(starts)):
            identical_starts.append(key)

    # Поиск полного копипаста абзацев между разными парами
    text_counts = Counter(t[2] for t in all_texts)
    duplicates = [txt for txt, cnt in text_counts.items() if cnt > 1]

    if semicolon_hits:
        warnings.append(f"Найдена точка с запятой ';' ({len(semicolon_hits)} мест): {', '.join(semicolon_hits[:10])}{'...' if len(semicolon_hits) > 10 else ''}")
    if identical_starts:
        warnings.append(f"Одинаковое первое предложение в Утро/День/Вечер ({len(identical_starts)} пар): {', '.join(identical_starts[:10])}")
    if duplicates:
        warnings.append(f"Обнаружены полностью одинаковые абзацы в разных парах ({len(duplicates)} шт.)")
    if length_warnings:
        warnings.append(f"Отклонения по длине текста ({len(length_warnings)} мест): {', '.join(length_warnings[:8])}{'...' if len(length_warnings) > 8 else ''}")

    # 4. Итоговый отчет
    print(f"📄 Файл: {filepath} ({os.path.getsize(filepath) / 1024:.1f} КБ)")
    print(f"🔢 Проверено комбинаций: {len(actual_keys)} из 144\n")

    if errors:
        print("🚨 КРИТИЧЕСКИЕ ОШИБКИ (нужно исправить):")
        for err in errors:
            print(f"  • {err}")
        print()

    if warnings:
        print("⚠️ ПРЕДУПРЕЖДЕНИЯ ПО СТИЛЮ И КАЧЕСТВУ:")
        for warn in warnings:
            print(f"  • {warn}")
        print()

    if not errors and not warnings:
        print("🎉 ИДЕАЛЬНО! Файл полностью валиден, все 144 пары на месте, стилистических дефектов не найдено.")
        return True
    elif not errors:
        print("✅ СТРУКТУРА ВАЛИДНА (ошибок JSON нет, но есть стилистические заметки выше).")
        return True
    else:
        print("❌ ВАЛИДАЦИЯ НЕ ПРОЙДЕНА.")
        return False


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_FILE
    validate_json(target)
