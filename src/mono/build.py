"""Сборка четырёх вариантов поверх проверенной автономной версии."""
from pathlib import Path
import base64
import re

base = Path(__file__).resolve().parent
root = base.parent
fonts = root.parent/'assets/fonts'
def uri(path, mime):
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()

font_css = (fonts/'web.css').read_text()
for i, url in enumerate(re.findall(r'url\((.*?)\)',font_css)):
    font_css = font_css.replace(url,uri(fonts/f'{i}.ttf','font/ttf'))
html = (root.parent/'prototypes/Частота МАИ — дизайн.html').read_text(encoding='utf8')
style = (base/'mono.css').read_text(encoding='utf8')
html = html.replace('</head>',f'<style>{font_css}{style}</style></head>')
html = html.replace('<body id="top">','<body id="top" data-look="1">')
html = html.replace('<header>', '''<header>
<div class="looks" role="group" aria-label="Примерка стилей">
<button data-n="1">01 Сетка</button><button data-n="2">02 Сигнал</button><button data-n="3">03 Студия</button><button data-n="4">04 Издание</button>
<button id="compare">Сравнить ↗</button></div>''')
html = html.replace('rootMargin:\'-74px', 'rootMargin:\'-119px')
html = html.replace('<svg><use href="#logo"/></svg>', '<span class="mark"></span>')
html = html.replace('твой МАИ<em>?</em>', '<span>твой МАИ?</span>')
html = html.replace('#174bcc','#171717')
html = html.replace('FIG. 01 &nbsp; / &nbsp; Сигнал','<span id="fig"></span>')
html = html.replace('<div class="row"><button id="preview">','''<canvas id="scope" width="1200" height="730" aria-label="Визуализация звука"></canvas>
<svg id="deck" viewBox="0 0 640 382" aria-label="Катушечный магнитофон"></svg>
<figure><img alt="Иллюстрация записи звука рядом с обшивкой самолёта" src="COVER"><figcaption>01 / Полевые записи · Иллюстрация ИИ</figcaption></figure>
<div class="row"><button id="preview">''').replace('src="COVER"',f'src="{uri(root.parent/"assets/images/mono/cover.png","image/png")}"')
html=html.replace('ctx ??= new AudioContext();','''if (!ctx) {
      ctx = new AudioContext();
      meter = ctx.createAnalyser();
      meter.fftSize = 512;
      meter.connect(ctx.destination);
    }''').replace('level).connect(ctx.destination)','level).connect(meter)').replace('else s.connect(ctx.destination)','else s.connect(meter)')
html=html.replace('    if (!loop) sources[0]', '    animate();\n    if (!loop) sources[0]')
html=html.replace('</body>', '''<dialog id="gallery" aria-label="Сравнить варианты">
<div class="row"><strong>Частота МАИ / Четыре направления</strong><form method="dialog"><button aria-label="Закрыть сравнение">Закрыть ×</button></form></div>
<div class="choices"></div></dialog>
<script>'''+(base/'mono.js').read_text(encoding='utf8')+'</script></body>')
licenses='\n'.join(f.read_text(encoding='utf8') for f in sorted(fonts.glob('*.txt')))
html=html.replace('</body>','<!-- '+licenses+' --></body>')
for i in range(1,5):
    image=root.parent/f'assets/images/mono/hero{i}.png'
    if image.exists():
        html=html.replace(f'preview{i}.png',uri(image,'image/png'))
(root.parent/'prototypes/Монохром — Частота МАИ.html').write_text(html,encoding='utf8')
