from pathlib import Path
import re
from html import escape

base = Path(__file__).resolve().parent
root = base.parent
html = (root.parent/'prototypes/Гибрид — Частота МАИ.html').read_text(encoding='utf8')
comparison = (base/'compare.html').read_text(encoding='utf8').replace('OLD_PAGE', escape(html))
html = re.sub(r"@font-face\{font-family:'Unbounded';[^}]+\}", '', html)
html = html.replace('<a href="#meet" class="toMeet">Встречи в 19:30 ↗</a>', '')
html = html.replace('<strong>19:30–20:30 · Кампус МАИ</strong><p>Место сбора уточняется</p>',
                    '<strong>19:30–20:30</strong><p>Кампус МАИ · Место сбора уточняется</p>')
html = html.replace('<b>↗</b></button>', '<b aria-hidden="true">→</b></button>')
html = html.replace("pressed && current === 'mix'", "pressed && (current === 'mix' || current === 'campus')")
css = (base/'edition.css').read_text(encoding='utf8')
html = html.replace('</head>', '<style>'+css+'</style></head>')
assert 'class="toMeet"' not in html and '<strong>19:30–20:30</strong>' in html
(root.parent/'index.html').write_text(html,encoding='utf8')
(root.parent/'prototypes/Сравнение — Частота МАИ.html').write_text(comparison.replace('NEW_PAGE', escape(html)), encoding='utf8')
