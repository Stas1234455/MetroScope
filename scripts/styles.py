"""Проверка: все модули blocks/ подключены в style.css ровно один раз.
Запуск из корня проекта: python scripts/styles.py"""
import re
from pathlib import Path
linked = re.findall(r'@import url\("([^"]+)"\)', Path('style.css').read_text(encoding='utf-8'))
files = sorted(p.as_posix() for p in Path('blocks').rglob('*.css'))
assert sorted(linked) == files, set(files) ^ set(linked)
print('Подключено модулей:', len(linked))
