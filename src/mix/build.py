from pathlib import Path
import base64

base = Path(__file__).resolve().parent
root = base.parent
html = (root.parent/'prototypes/Частота МАИ — дизайн.html').read_text(encoding='utf8')
style = (root/'mono/mono.css').read_text(encoding='utf8').split('#gallery')[0]
style += (base/'mix.css').read_text(encoding='utf8')
for name, index in [('IBM Plex Mono',2), ('Unbounded',5)]:
    font = base64.b64encode((root.parent/f'assets/fonts/{index}.ttf').read_bytes()).decode()
    style += f"@font-face{{font-family:'{name}';src:url(data:font/ttf;base64,{font})}}"
html = html.replace('</head>',f'<style>{style}</style></head>').replace('<body id="top">','<body id="top" data-look="1">')
html = html.replace('#174bcc','#171717')
html = html.replace('ctx ??= new AudioContext();','''if (!ctx) {
      ctx = new AudioContext();
      meter = ctx.createAnalyser();
      meter.fftSize=512;
      meter.connect(ctx.destination);
    }''').replace('level).connect(ctx.destination)','level).connect(meter)').replace('else s.connect(ctx.destination)','else s.connect(meter)')
html = html.replace('if (!loop) sources[0]', 'animate();\n    if (!loop) sources[0]')
html = html.replace('<h2>Механический бит</h2>','<h2>Механический бит</h2><svg id="beat" viewBox="0 0 700 126" aria-hidden="true"></svg>')
html = html.replace('</body>', '<script>'+ (base/'mix.js').read_text(encoding='utf8')+'</script></body>')
assert 'animate();' in html
(root.parent/'prototypes/Гибрид — Частота МАИ.html').write_text(html,encoding='utf8')
