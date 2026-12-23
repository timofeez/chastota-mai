"""Автономная подборка. Запуск из любой директории через python src/styles/build.py."""
from pathlib import Path
from base64 import b64encode
from math import cos, sin, pi
import re

base = Path(__file__).resolve().parent
fonts = base.parents[1] / 'assets/fonts'
def encoded(file):
    return b64encode(file.read_bytes()).decode()

css = (fonts/'web.css').read_text()
for i, url in enumerate(re.findall(r'url\((.*?)\)',css)):
    css = css.replace(url, 'data:font/ttf;base64,'+encoded(fonts/f'{i}.ttf'))

# Эскизы знаков сохраняются отдельно, чтобы их можно было примерить в макете.
icons = [
    '<path fill="#124BD4" d="M1 15L63 3 55 15 1 22ZM1 26L50 20 42 32 1 33ZM1 37H38L27 50 1 44Z"/><circle fill="#FF602C" cx="52" cy="44" r="7"/>',
    '<g fill="none" stroke="#BCFE59" stroke-width="5.5" stroke-linecap="round"><path d="M10 7Q-4 28 10 49M20 14Q10 28 20 42M54 7Q68 28 54 49M44 14Q54 28 44 42M32 6V50"/></g>',
    '<path fill="#191915" d="M0 5H13V24H24V5H37V51H24V35H0Z"/><path fill="#DA3519" d="M42 5H63L52 36H42Z"/><circle fill="#DA3519" cx="48" cy="45" r="7"/>'
]
logos=[]
for i,icon in enumerate(icons):
    logo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 56">'+icon+'</svg>'
    (base/f'logo-{i+1}.svg').write_text(logo,encoding='utf8')
    logos.append(logo)

# Изометрическое сечение крыла. Соседние профили образуют звуковую волну.
a = '<defs><pattern id="cells" width="21" height="21" patternUnits="userSpaceOnUse"><path d="M21 0H0V21" fill="none" stroke="#A8C4F1" stroke-width=".8"/></pattern></defs><rect width="600" height="410" fill="url(#cells)"/>'
a += '<g stroke="#6184BC" stroke-dasharray="4 5"><path d="M15 310H585M140 26V384M460 26V384M18 98H585"/></g>'
for j in range(45):
    t=j/44
    x=54+201*t
    y=266-160*t
    w=290+12*cos(5*t)
    h=95+52*sin(2*pi*t+.3)
    a+=f'<path transform="translate({x:.2f} {y:.2f}) rotate(13)" d="M0 0C0 {-h:.2f} {w*.45:.1f} {-h:.2f} {w:.1f} 0Q{w*.51:.1f} -24 42 14Q0 24 0 0Z" fill="#124BD4" fill-opacity=".08" stroke="#124BD4" stroke-width="1.65"/>'
a += '<path d="M76 296L512 113" stroke="#FF602C" stroke-width="2"/><g fill="#FF602C"><circle cx="76" cy="296" r="6"/><circle cx="512" cy="113" r="6"/></g><path d="M77 298L77 348H164M512 112V49H443" stroke="#FF602C" fill="none"/><g font-family="IBM Plex Mono" font-size="13" fill="#0B2546"><text x="85" y="338">01 / РЕЛЕ</text><text x="389" y="40">02 / КЛАВИШИ</text></g>'

# Радиальная фигура Лиссажу и шкала частот.
b='<defs><radialGradient id="halo"><stop stop-color="#214238"/><stop offset="1" stop-color="#0B1118"/></radialGradient></defs><circle cx="300" cy="205" r="203" fill="url(#halo)"/>'
b+='<g transform="translate(300 205)" fill="none">'
for radius in (55,95,145,185):
    b+=f'<circle r="{radius}" stroke="#435158" stroke-dasharray="2 5"/>'
for j in range(120):
    b+=f'<path transform="rotate({3*j})" d="M0 -196v{12 if j%5==0 else 4}" stroke="#829596"/>'
for j in range(30):
    lines=[]
    phase=j*pi/30
    for k in range(301):
        t=k*pi/150
        r=124+32*sin(4*t+phase*1.6)+14*cos(7*t+phase)+6*sin(12*t)
        lines.append(f'{r*cos(t):.1f},{r*sin(t):.1f}')
    b+=f'<polyline points="{" ".join(lines)}" stroke="{"#BCFE59" if j<17 else "#70E3FF"}" opacity=".8" stroke-width=".88"/>'
b+='</g><path d="M0 205H600" stroke="#B9F758" opacity=".55" stroke-dasharray="3 5"/><g fill="#BCFE59"><circle cx="300" cy="205" r="8"/><circle cx="31" cy="205" r="4"/><circle cx="571" cy="205" r="4"/></g>'

# Плакат. Диск, диагональный след и силуэт самолёта.
c='<circle cx="339" cy="210" r="191" fill="#DA3519"/>'
for j in range(13):
    c+=f'<circle cx="339" cy="210" r="{68+j*9}" stroke="#F6ECD6" stroke-width="1.45" fill="none"/>'
c+='<circle cx="339" cy="210" r="51" fill="#191915"/><circle cx="339" cy="210" r="9" fill="#F6ECD6"/>'
c+='<g transform="rotate(-27 334 238)">'
for j in range(5):
    c+=f'<path d="M-22 {216+j*12} L306 {231+j*5} L306 {234+j*5} L-22 {225+j*12}Z" fill="#191915"/>'
c+='<path d="M221 224L187 171 209 171 268 221 357 218 272 72 309 72 461 217 551 219Q602 221 619 238Q603 255 551 257L461 259 309 404H272L357 258 268 255 209 305H187L221 251 192 238Z" stroke="#F6ECD6" stroke-width="3" fill="#191915"/><path stroke="#F6ECD6" stroke-width="4" d="M567 227L581 238 567 249"/></g>'
html=(base/'template.html').read_text(encoding='utf8')
for i,art in enumerate([a,b,c]):
    html=html.replace(f'LOGO{i}',logos[i]).replace(f'ART{i}',f'<svg viewBox="0 0 600 410" aria-hidden="true">{art}</svg>')
html=html.replace('/* FONTS */',css).replace('MP3DATA',encoded(base.parents[1]/'assets/audio/mai-mix.mp3'))
licenses='\n'.join(f.read_text(encoding='utf8') for f in sorted(fonts.glob('*.txt')))
html=html.replace('<!-- OFL -->','<!-- '+licenses+' -->')
(base.parent.parent/'prototypes/Стили — Частота МАИ.html').write_text(html,encoding='utf8')

# Отдельная примерка на рабочей копии сайта. Исходная сборка не меняется.
live = (base.parent.parent/'prototypes/Частота МАИ — дизайн.html').read_text(encoding='utf8')
live = live.replace('</head>', '<style>'+css+(base/'live.css').read_text(encoding='utf8')+'</style></head>')
live = live.replace('<header>', '''<header><div class="switch" role="group" aria-label="Варианты оформления">
<span>Сравнить стили</span>
<button>01 Крыло</button><button>02 Эфир</button><button>03 Афиша</button>
</div>''')
live = live.replace('<svg><use href="#logo"/></svg>', '<span class="mark"></span>')
live = re.sub(r'<svg id="wave".*?</svg>', '<svg id="heroArt" viewBox="0 0 600 410" aria-hidden="true"></svg>',live)
live = live.replace("rootMargin:'-74px","rootMargin:'-118px")
assert 'let mesh=' in live
live = live.split('let mesh=')[0]
live += '''render();
</script>''' + re.search(r'<template id="assets">.*?</template>',html,re.S)[0] + '''
<script>
const themes = document.getElementById('assets').content.children;
const buttons = [...document.querySelectorAll('.switch button')];
buttons.forEach((button,idx)=>button.onclick=()=>{
  const section = ['map','archive','meet'].map(id=>document.getElementById(id))
    .find(el=>el.getBoundingClientRect().top<=146&&el.getBoundingClientRect().bottom>146);
  const position = section?.getBoundingClientRect().top;
  document.body.dataset.style = idx+1;
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
  const [logo,art] = themes[idx].children;
  document.querySelectorAll('.mark').forEach(el=>el.replaceChildren(logo.cloneNode(true)));
  document.getElementById('heroArt').innerHTML=art.innerHTML;
  if(section) requestAnimationFrame(()=>window.scrollBy(0,section.getBoundingClientRect().top-position));
});
buttons[0].click();
</script></body></html>'''
live = live.replace('</body>', '<!-- '+licenses+' --></body>')
(base.parent.parent/'prototypes/Примерка — Частота МАИ.html').write_text(live,encoding='utf8')

