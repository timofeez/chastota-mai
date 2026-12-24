const $ = id => document.getElementById(id);
const places = [
  {file:'relay', name:'Щелчок реле', room:'Корпус 1 · Учебная лаборатория'},
  {file:'keys', name:'Стук клавиш', room:'Корпус 7 · Компьютерный класс'},
  {file:'stairs', name:'Шаги на лестнице', room:'ГУК · Лестница'},
  {file:'door', name:'Дверь в коридоре', room:'ГАК · Коридор'},
  {file:'paper', name:'Шорох бумаги', room:'ДКиТ · Зона занятий'}
];
const data = {}; // В автономной сборке сюда встраиваются WAV.
const peaks = [];
let entry = 0;
const buffers = {};
let ctx, version = 0, sources = [], started = 0, offset = 0, current = '';
let music = false, selected = 0;
const active = new Set();
const levels = [];
const trackGain = i => active.has(i) ? Math.min(1, 1.8 / active.size) : 0;
const visibleControls = new Set();
function updatePlayer() {
  const control = current === 'archive' ? 'audition' : current === 'preview' ? 'preview' : current === 'mix' ? 'pause' : 'listen';
  $('player').hidden = !current || visibleControls.has(control);
}
const observer = new IntersectionObserver(entries=>{
  for (const entry of entries) {
    if (entry.isIntersecting) visibleControls.add(entry.target.id);
    else visibleControls.delete(entry.target.id);
  }
  updatePlayer();
}, {rootMargin:'-74px 0px 0px'});
for (const id of ['preview','pause','listen','audition']) observer.observe($(id));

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
    const field = kind === 'campus' || kind === 'archive';
    const files = field ? [places[kind==='archive'?entry:selected].file+'-campus'] :
      (kind === 'preview' ? places.slice(0, 2) : places).map(p=>p.file+'-loop');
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
        level.gain.value = trackGain(levels.length);
        s.connect(level).connect(ctx.destination);
        levels.push(level);
      } else s.connect(ctx.destination);
      sources.push(s);
      s.start(started,loop ? offset : 0);
      if (kind === 'preview') s.stop(started+10);
    }
    if (!loop) sources[0].onended = () => {if (ticket === version) stop()};
    if (field) {
      const progress = () => {
        if (version !== ticket) return;
        const t = Math.max(0,ctx.currentTime-started);
        if(kind==='campus') $('time').textContent = '0:0'+Math.floor(t)+' / 0:03';
        const bars = $(kind==='archive'?'trace':'bars').children;
        [...bars].forEach((el,i)=>el.classList.toggle('past',i/bars.length<t/3));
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
  const startTitle = $('start').querySelector('.start-title');
  if (startTitle) startTitle.textContent = current === 'mix' ? 'Открыть микшер' : 'Услышать МАИ';
  $('campus').setAttribute('aria-pressed',!music);
  $('music').setAttribute('aria-pressed',music);
  $('detail').hidden = music;
  $('mix').hidden = !music;
  $('hint').textContent = music ? 'Включай несколько точек сразу. Ещё одно нажатие на точку уберёт её из микса.' :
    'Выбери точку и нажми «Слушать». Чтобы соединить звуки, перейди в режим «Музыка».';
  document.querySelectorAll('[data-point]').forEach(el=>{
    const i = Number(el.dataset.point);
    const pressed = el.hasAttribute('data-quick')
      ? current === 'mix' && active.has(i)
      : (music ? active.has(i) : selected === i);
    el.setAttribute('aria-pressed',pressed);
    el.classList.toggle('on',pressed && current === 'mix');
    if(el.classList.contains('pin')) el.setAttribute('aria-label','0'+(i+1)+' '+places[i].room);
  });
  const point = places[selected];
  $('number').textContent = 'Точка 0'+(selected+1);
  $('title').textContent = point.name;
  $('place').textContent = point.room;
  $('storyLink').hidden = selected >= 2;

  $('listen').textContent = current==='campus' ? '■ Стоп' : '▶ Слушать';
  $('time').textContent = '0:00 / 0:03';
  for (const [id,i] of [['bars',selected],['trace',entry]]) {
    $(id).innerHTML = (peaks[i] || []).map(h=>'<span style="height:'+Math.max(5,h)+'%"></span>').join('');
  }
  $('story0').hidden = entry !== 0;
  $('story1').hidden = entry !== 1;
  $('logId').textContent = '0'+(entry+1)+' / '+places[entry].name;
  $('audition').textContent = current==='archive'?'■':'▶';
  $('audition').setAttribute('aria-label',current==='archive'?'Остановить запись':'Слушать запись');
  document.querySelectorAll('.entry').forEach((el,i)=>el.setAttribute('aria-pressed',entry===i));
  $('count').textContent = !count ? 'Выбери точки' : current === 'mix' ?
    ((count===1?'Звучит ':'Звучат ') + count + ' из ' + places.length) : 'Микс на паузе';
  $('pause').disabled = $('reset').disabled = !count;
  $('pause').textContent = current==='mix' ? 'Пауза' : count ? 'Продолжить' : 'Пауза';
  $('preview').querySelector('span').textContent = current==='preview' ? 'Остановить пример' : 'Послушать пример';
  updatePlayer();
  $('player').querySelector('span').textContent = current==='mix' ? 'Микс · '+count+' из '+places.length :
    current==='archive' ? places[entry].name : current==='campus' ? point.name : 'Демомикс';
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
$('start').onclick=()=>{if(current !== 'mix') mode(false)};
$('back').onclick=()=>{selected=entry;mode(false)};
$('fullMap').onclick=()=>$('original').showModal();
$('storyLink').onclick=()=>{entry=selected;stop()};
document.querySelectorAll('.entry').forEach((el,i)=>{
  el.onclick=()=>{entry=i;stop()};
});
$('audition').onclick=()=>current==='archive'?stop():play('archive');
$('compose').onclick=()=>mode(true);
$('preview').onclick=()=>current==='preview'?stop():play('preview');
$('listen').onclick=()=>current==='campus'?stop():play('campus');
$('pause').onclick=()=>current==='mix'?stop():play('mix');
$('reset').onclick=reset;
$('player').querySelector('button').onclick=()=>current==='mix'?reset():stop();
document.querySelectorAll('[data-point]').forEach(el=>{
  el.onclick=()=>{
    if (el.hasAttribute('data-quick') && current !== 'mix') {
      music = true;
      active.clear();
      offset = 0;
    }
    selected=Number(el.dataset.point);
    if (!music) return stop();
    if (active.has(selected)) active.delete(selected);
    else active.add(selected);
    if (!active.size) return reset();
    if (current !== 'mix') return play('mix');
    levels.forEach((level,i)=>level.gain.setTargetAtTime(trackGain(i),ctx.currentTime,0.004));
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

// Сетка сигнала на первом экране.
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
  mesh+='<path d="'+path+'" stroke="#174bcc" stroke-width="1.15" fill="none"/>';
}
$('wave').innerHTML=mesh;

render();
