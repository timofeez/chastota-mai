"""Собирает автономный HTML с демозвуками для открытия без сервера."""
import base64
import wave
from array import array
import json
from pathlib import Path

here = Path(__file__).resolve().parent
clips = {}
peaks = []
for point in ('relay', 'keys', 'stairs', 'door', 'paper'):
    for mode in ('campus', 'loop'):
        name = f'{point}-{mode}'
        wav = (here.parents[1] / 'assets/audio' / f'{name}.wav').read_bytes()
        if mode == 'campus':
            with wave.open(str(here.parents[1] / 'assets/audio' / f'{name}.wav')) as source:
                samples = array('h', source.readframes(source.getnframes()))
            frames = len(samples) // 96
            peak = max(map(abs, samples))
            peaks.append([round(95 * (max(map(abs, samples[i*frames:(i+1)*frames])) / peak)**0.4)
                          for i in range(96)])
        clips[name] = 'data:audio/wav;base64,' + base64.b64encode(wav).decode()

html = (here / 'index.html').read_text(encoding='utf-8')
scheme = base64.b64encode((here / 'campus.gif').read_bytes()).decode()
html = html.replace('src="campus.gif"', f'src="data:image/gif;base64,{scheme}"')
css = (here / 'style.css').read_text(encoding='utf-8')
js = (here / 'app.js').read_text(encoding='utf-8')
js = js.replace('const peaks = [];', 'const peaks = ' + json.dumps(peaks) + ';')
js = js.replace('const data = {};', 'const data = ' + json.dumps(clips) + ';')
html = html.replace('<link rel="stylesheet" href="style.css">', f'<style>{css}</style>')
html = html.replace('<script src="app.js"></script>', f'<script>{js}</script>')
(here.parent.parent/'prototypes/Частота МАИ — дизайн.html').write_text(html, encoding='utf-8')
