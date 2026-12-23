"""Собирает автономный HTML с демозвуками для открытия без сервера."""
import base64
import json
from pathlib import Path

here = Path(__file__).resolve().parent
clips = {}
for point in ('relay', 'keys'):
    for mode in ('campus', 'loop'):
        name = f'{point}-{mode}'
        wav = (here.parents[1] / 'assets/audio' / f'{name}.wav').read_bytes()
        clips[name] = 'data:audio/wav;base64,' + base64.b64encode(wav).decode()

html = (here / 'index.html').read_text(encoding='utf-8')
css = (here / 'style.css').read_text(encoding='utf-8')
js = (here / 'app.js').read_text(encoding='utf-8')
js = js.replace('const data = {};', 'const data = ' + json.dumps(clips) + ';')
html = html.replace('<link rel="stylesheet" href="style.css">', f'<style>{css}</style>')
html = html.replace('<script src="app.js"></script>', f'<script>{js}</script>')
(here.parent.parent/'prototypes/Частота МАИ.html').write_text(html, encoding='utf-8')
