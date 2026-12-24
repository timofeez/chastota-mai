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
for name, anchor in (
    ('route', '<section class="wrap block" id="map">'),
    ('workshop', '<p>Возьми телефон и наушники. Можно прийти одному, без музыкальной подготовки.</p>'),
):
    fragment = (base/f'{name}.html').read_text(encoding='utf8').strip()
    assert anchor in html, f'Не найдено место для блока {name}'
    html = html.replace(anchor, fragment if name == 'workshop' else fragment + '\n' + anchor, 1)
html = html.replace('data-look="1">', 'data-look="1"><a class="skip-link" href="#content">К содержанию</a>')
html = html.replace('<a href="#about">О лаборатории</a>', '<a href="#lab">О лаборатории</a>')
html = html.replace('<main>', '<main id="content">')
html = html.replace('<title>', '<meta name="description" content="Студенческая лаборатория звука МАИ. Послушайте звуки кампуса, соберите микс и узнайте, как проходит первая встреча."><title>')
html = html.replace('Один день в МАИ. Две записи и истории, которые за ними стоят.',
                    'Две художественные зарисовки об одном дне в МАИ. В каждой можно послушать студийный демозвук и вернуться к его точке на карте.')
css = (base/'edition.css').read_text(encoding='utf8')
html = html.replace('</head>', '<style>'+css+'</style></head>')
html = html.replace('</body>', '<script>' + (base/'edition.js').read_text(encoding='utf8') + '</script></body>')
assert 'class="toMeet"' not in html and '<strong>19:30–20:30</strong>' in html
(root.parent/'index.html').write_text(html,encoding='utf8')
(root.parent/'prototypes/Сравнение — Частота МАИ.html').write_text(comparison.replace('NEW_PAGE', escape(html)), encoding='utf8')
