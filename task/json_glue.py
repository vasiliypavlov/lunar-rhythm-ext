import json
import os
import re

SOURCE_FILES = [
    "01-aries.txt",
    "02-taurus.txt",
    "03-gemini.txt",
    "04-cancer.txt",
    "05-leo.txt",
    "06-virgo.txt",
    "07-libra.txt",
    "08-scorpio.txt",
    "09-sagittarius.txt",
    "10-capricorn.txt",
    "11-aquarius.txt",
    "12-pisces.txt"
]

OUTPUT_FILE = "astrology_rules.json"

ZODIAC_ORDER = [
    "aries", "taurus", "gemini", "cancer",
    "leo", "virgo", "libra", "scorpio",
    "sagittarius", "capricorn", "aquarius", "pisces"
]

REQUIRED_FIELDS = ["headline", "morning", "day", "evening", "tts_brief"]

BASE_TEMPLATE = {
    "meta": {
        "version": "1.0",
        "lang": "ru-RU",
        "zodiac_order": ZODIAC_ORDER
    },
    "signs": {
        "aries": {"name": "Овен", "element": "fire", "symbol": "♈"},
        "taurus": {"name": "Телец", "element": "earth", "symbol": "♉"},
        "gemini": {"name": "Близнецы", "element": "air", "symbol": "♊"},
        "cancer": {"name": "Рак", "element": "water", "symbol": "♋"},
        "leo": {"name": "Лев", "element": "fire", "symbol": "♌"},
        "virgo": {"name": "Дева", "element": "earth", "symbol": "♍"},
        "libra": {"name": "Весы", "element": "air", "symbol": "♎"},
        "scorpio": {"name": "Скорпион", "element": "water", "symbol": "♏"},
        "sagittarius": {"name": "Стрелец", "element": "fire", "symbol": "♐"},
        "capricorn": {"name": "Козерог", "element": "earth", "symbol": "♑"},
        "aquarius": {"name": "Водолей", "element": "air", "symbol": "♒"},
        "pisces": {"name": "Рыбы", "element": "water", "symbol": "♓"}
    },
    "combinations": {}
}

def extract_json_object(text):
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    # Вырезаем содержимое от первой '{' до последней '}' на случай вступлений от ИИ
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start:end + 1]
    return text.strip()

def main():
    merged_combinations = {}
    errors = []

    print("🔍 Чтение и проверка 12 файлов...\n")

    for filename in SOURCE_FILES:
        if not os.path.exists(filename):
            errors.append(f"❌ Файл не найден: {filename}")
            continue

        try:
            with open(filename, "r", encoding="utf-8") as f:
                raw_content = extract_json_object(f.read())
                data = json.loads(raw_content)
        except json.JSONDecodeError as e:
            errors.append(f"❌ Ошибка синтаксиса JSON в файле {filename}: {e}")
            continue

        chunk = data["combinations"] if "combinations" in data and isinstance(data["combinations"], dict) else data

        count = 0
        for key, value in chunk.items():
            if key in ("meta", "signs"):
                continue
            if key in merged_combinations:
                print(f"⚠️ Дубликат ключа '{key}' в файле {filename} (перезаписан)")
            merged_combinations[key] = value
            count += 1

        status = "✅" if count == 12 else "⚠️"
        print(f"{status} {filename}: загружено {count} комбинаций")

    print("\n🧪 Валидация структуры и полноты матрицы (144 пары)...")

    expected_keys = [f"{sun}_{moon}" for sun in ZODIAC_ORDER for moon in ZODIAC_ORDER]
    missing_keys = [k for k in expected_keys if k not in merged_combinations]
    extra_keys = [k for k in merged_combinations if k not in expected_keys]

    if missing_keys:
        errors.append(f"❌ Отсутствуют ключи ({len(missing_keys)} шт.): {', '.join(missing_keys)}")
    if extra_keys:
        errors.append(f"❌ Найдены лишние/ошибочные ключи ({len(extra_keys)} шт.): {', '.join(extra_keys)}")

    for key, obj in merged_combinations.items():
        if not isinstance(obj, dict):
            errors.append(f"❌ Значение по ключу '{key}' не является объектом")
            continue
        for field in REQUIRED_FIELDS:
            if field not in obj or not isinstance(obj[field], str) or not obj[field].strip():
                errors.append(f"❌ В ключе '{key}' отсутствует или пустое поле '{field}'")

    if errors:
        print("\n🚨 ОБНАРУЖЕНЫ ОШИБКИ:")
        for err in errors:
            print("  ", err)
        print("\nСборка остановлена. Исправьте указанные проблемы и запустите скрипт снова.")
        return

    BASE_TEMPLATE["combinations"] = {k: merged_combinations[k] for k in expected_keys}

    with open(OUTPUT_FILE, "w", encoding="utf-8") as out:
        json.dump(BASE_TEMPLATE, out, ensure_ascii=False, indent=2)

    size_kb = os.path.getsize(OUTPUT_FILE) / 1024
    print(f"\n🎉 Готово! Все {len(expected_keys)} комбинаций успешно проверены и объединены.")
    print(f"📦 Результат сохранён в: {OUTPUT_FILE} ({size_kb:.1f} КБ)")

if __name__ == "__main__":
    main()
