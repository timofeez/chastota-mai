const $ = id => document.getElementById(id);
const places = [
  {file:'relay', name:'Щелчок реле', room:'Лаборатория электроники'},
  {file:'keys', name:'Стук клавиш', room:'Компьютерный класс'}
];
const data = {}; // В автономной сборке сюда встраиваются WAV.
const buffers = {};
let ctx, version = 0, sources = [], started = 0, offset = 0, current = '';
let music = false, selected = 0;
const active = new Set();
const levels = [];
const visibleControls = new Set();
function updatePlayer() {
  const control = current === 'preview' ? 'preview' : current === 'mix' ? 'pause' : 'listen';
  $('player').hidden = !current || visibleControls.has(control);
}
const observer = new IntersectionObserver(entries=>{
  for (const entry of entries) {
    if (entry.isIntersecting) visibleControls.add(entry.target.id);
    else visibleControls.delete(entry.target.id);
  }
  updatePlayer();
}, {rootMargin:'-74px 0px 0px'});
for (const id of ['preview','pause','listen']) observer.observe($(id));

async function loadClip(name) {
  if (!buffers[name]) {
    const url = data[name] || '../audio/' + name + '.wav';
    const response = await fetch(url);
    if (!response.ok) throw Error('audio');
    buffers[name] = await ctx.decodeAudioData(await response.arrayBuffer());
  }
  return buffers[name];
}

function stop() {
  version++;
  if (current === 'mix' && sources.length) {
    offset = (offset + Math.max(0,ctx.currentTime-started)) % 5;
  }
  current = '';
  for (const s of sources) {
    s.onended = null;
    s.stop();
    s.disconnect();
  }
  sources = [];
  levels.length = 0;
  $('error').hidden = true;
  render();
}

async function play(kind) {
  stop();
  const ticket = version;
  current = kind;
  render();
  try {
    ctx ??= new AudioContext();
    await ctx.resume();
    if (version !== ticket) return;
    const loop = kind === 'mix';
    const files = kind === 'campus' ? [places[selected].file+'-campus'] :
      places.map(p=>p.file+'-loop');
    const clips = await Promise.all(files.map(loadClip));
    if (version !== ticket) return;
    started = ctx.currentTime + 0.02;
    for (const clip of clips) {
      const s = ctx.createBufferSource();
      s.buffer = clip;
      s.loop = loop || kind === 'preview';
      // Обе петли идут по одним часам, меняется только громкость.
      if (loop) {
        const level = ctx.createGain();
        level.gain.value = active.has(levels.length) ? 1 : 0;
        s.connect(level).connect(ctx.destination);
        levels.push(level);
      } else s.connect(ctx.destination);
      sources.push(s);
      s.start(started,loop ? offset : 0);
      if (kind === 'preview') s.stop(started+10);
    }
    if (!loop) sources[0].onended = () => {if (ticket === version) stop()};
    if (kind === 'campus') {
      const progress = () => {
        if (version !== ticket) return;
        const t = Math.max(0,ctx.currentTime-started);
        $('time').textContent = '0:0'+Math.floor(t)+' / 0:03';
        [...$('bars').children].forEach((el,i)=>el.classList.toggle('past',i/60<t/3));
        requestAnimationFrame(progress);
      };
      progress();
    }
  } catch {
    if (ticket !== version) return;
    stop();
    $('error').hidden = false;
    $('error').querySelector('button').onclick = () => play(kind);
  }
}

function render() {
  const count = active.size;
  $('campus').setAttribute('aria-pressed',!music);
  $('music').setAttribute('aria-pressed',music);
  $('detail').hidden = music;
  $('mix').hidden = !music;
  $('hint').textContent = music ? 'Включай точки, чтобы собрать ритм. Нажми ещё раз, чтобы убрать звук.' :
    'Выбери место на карте и нажми «Слушать», чтобы услышать запись.';
  document.querySelectorAll('[data-point]').forEach(el=>{
    const i = Number(el.dataset.point);
    const pressed = music ? active.has(i) : selected === i;
    el.setAttribute('aria-pressed',pressed);
    el.classList.toggle('on',pressed && current === 'mix');
    if(el.classList.contains('pin')) el.setAttribute('aria-label','0'+(i+1)+' '+places[i].room);
  });
  const point = places[selected];
  $('number').textContent = 'Точка 0'+(selected+1);
  $('title').textContent = point.name;
  $('place').textContent = point.room;
  $('storyLink').hidden = selected !== 0;
  $('listen').textContent = current==='campus' ? '■ Стоп' : '▶ Слушать';
  $('time').textContent = '0:00 / 0:03';
  $('bars').innerHTML = Array.from({length:60},(_,i)=>{
    const height=selected ? 5+Math.abs(Math.sin(i*9)*Math.cos(i/6))*92 :
      5+85*Math.exp(-((i-12)**2)/14)+62*Math.exp(-((i-46)**2)/10)+42*Math.exp(-((i-51)**2)/5);
    return '<span style="height:'+height+'%"></span>';
  }).join('');
  $('count').textContent = !count ? 'Выбери точки' : current === 'mix' ?
    (count===1?'Звучит 1 из 2':'Звучат 2 из 2') : 'Микс на паузе';
  $('pause').disabled = $('reset').disabled = !count;
  $('pause').textContent = current==='mix' ? 'Пауза' : count ? 'Продолжить' : 'Пауза';
  $('preview').querySelector('span').textContent = current==='preview' ? 'Остановить микс' : 'Послушать микс';
  updatePlayer();
  $('player').querySelector('span').textContent = current==='mix' ? 'Микс · '+count+' из 2' :
    current==='campus' ? point.name : 'Демомикс';
}

function mode(next) {
  music = next;
  stop();
}
function reset() {
  active.clear();
  stop();
  offset=0;
}
$('campus').onclick=()=>{if(music) mode(false)};
$('music').onclick=()=>{if(!music) mode(true)};
$('start').onclick=()=>mode(false);
$('back').onclick=()=>{selected=0;mode(false)};
$('compose').onclick=()=>mode(true);
$('preview').onclick=()=>current==='preview'?stop():play('preview');
$('listen').onclick=()=>current==='campus'?stop():play('campus');
$('pause').onclick=()=>current==='mix'?stop():play('mix');
$('reset').onclick=reset;
$('player').querySelector('button').onclick=()=>current==='mix'?reset():stop();
document.querySelectorAll('[data-point]').forEach(el=>{
  el.onclick=()=>{
    selected=Number(el.dataset.point);
    if (!music) return stop();
    if (active.has(selected)) active.delete(selected);
    else active.add(selected);
    if (!active.size) return reset();
    if (current !== 'mix') return play('mix');
    levels.forEach((level,i)=>level.gain.setTargetAtTime(active.has(i)?1:0,ctx.currentTime,0.004));
    render();
  };
});
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('links').classList.toggle('open'));
document.addEventListener('click',e=>{
  if (!e.target.closest('#menu') && $('links').classList.contains('open')) $('menu').click();
});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && $('links').classList.contains('open')) $('menu').click();
});
$('join').onclick=()=>{
  stop();
  $('modalTitle').textContent='Подтвердить запись?';
  $('notice').textContent='Это демонстрация. Реальное место не бронируется.';
  $('confirm').textContent='Подтвердить';
  $('confirm').onclick=()=>{
    $('modalTitle').textContent='Демонстрация завершена';
    $('notice').textContent='Данные не отправлялись.';
    $('confirm').textContent='Готово';
    $('confirm').onclick=()=>$('dialog').close();
    $('modalTitle').tabIndex=-1;
    $('modalTitle').focus();
  };
  $('dialog').showModal();
};
$('dialog').querySelector('.close').onclick=()=>$('dialog').close();

// Линии условного сигнала и аксонометрия кампуса.
let mesh='';
for(let row=0;row<52;row++){
  let path='';
  const t=row/51;
  for(let x=0;x<=510;x+=3){
    const u=x/510;
    const v=(u-.5)*8;
    const amp=168*Math.exp(-v*v/3.5);
    const z=amp*(.48+.55*Math.sin(v*2.9-t*5.4))*Math.exp(-((t-.48)**2)*2.1);
    const y=137+126*t+Math.sin(v*2+t*7)*9-z;
    path+=(x?'L':'M')+(x+80-66*t).toFixed(1)+' '+y.toFixed(1);
  }
  mesh+='<path d="'+path+'" stroke="#191a19" stroke-width="1.15" fill="none"/>';
}
$('wave').innerHTML=mesh;
let plan='<g stroke="#c3c6c1" stroke-width="1">';
for(let x=-900;x<1500;x+=65) plan+='<path d="M'+x+' 0l850 440M'+x+' 0l-850 440"/>';
plan+='</g><path d="M-25 300L490 30M155 460L842 100M70 -20L870 396M-50 150L560 460" stroke="#fafaf8" stroke-width="29" fill="none"/>';
for(const [x,y,w,d,h] of [[58,90,120,54,30],[350,65,112,54,26],[648,65,85,54,32],[532,118,92,42,27],[247,156,147,72,48],[110,232,88,45,38],[727,236,107,48,30],[551,250,160,79,49],[267,326,110,61,23],[428,372,70,50,31],[738,392,125,65,33]]){
  plan+='<g transform="translate('+x+' '+y+') scale('+w/100+' '+d/50+')" stroke="#575b57" stroke-linejoin="round"><path fill="#c6cac6" d="M-85 0L15 50 85 15 85 '+(15+h)+'L15 '+(50+h)+' -85 '+h+'Z"/><path fill="#a5a9a4" d="M15 50L85 15v'+h+'l-70 35Z"/><path fill="#fafaf8" d="M-85 0L-15 -35 85 15 15 50Z"/><path fill="none" stroke="#adb0ad" d="M-68 0L-15 -26 68 15 15 41Z"/>';
  for(let j=8;j<h-3;j+=9)plan+='<path d="M-80 '+(j+2)+'l90 45m12 -1l58 -29" stroke-dasharray="4 3" stroke-width="4"/>';
  plan+='</g>';
}
$('buildings').innerHTML=plan;
render();
