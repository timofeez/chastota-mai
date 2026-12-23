const looks = [
  ['Швейцарский минимализм','Arial Bold · Arial · Courier New','#FAFAF8 · #191A19',
   'Исходная волна, крупный заголовок и тихий фон. Знак из вертикальных штрихов напоминает индикатор уровня звука. Карта остаётся самой заметной частью страницы.',
   'В плакатах Мюллера-Брокманна стоит посмотреть, как повторение линий и интервалы между надписями передают ритм.',
   [['Musica Viva, 1957','https://www.moma.org/collection/works/4885'],['Concert poster, 1953','https://www.moma.org/collection/works/6239']]],
  ['Экспериментальная электроника','Unbounded · Golos Text · IBM Plex Mono','#080808 · #F7F7F7',
   'На чёрном фоне виден сигнал из точек. Включи микс — его громкость меняет форму фигуры. В знаке клуба повторяется изгиб сигнала. Подходит для демонстрации звукового эксперимента.',
   'У Рёдзи Икеды интересен перевод данных в графику, у Карстена Николаи — связь частоты и зрительного восприятия. В макете обошлись без вспышек.',
   [['Икеда · test pattern','https://www.ryojiikeda.com/project/testpattern/'],['Николаи · unidisplay (PDF)','https://web-assets-hangarbicocca.pirelli.com/wp-content/uploads/2012/06/HBNicolaiLibrino2.pdf#page=10']]],
  ['Аналоговая студия','Oswald · Golos Text · IBM Plex Mono','#EBEAE6 · #1D1C1A',
   'В знаке клуба две катушки соединены лентой. При воспроизведении они вращаются, а стрелки реагируют на уровень сигнала. Кнопки карты напоминают клавиши магнитофона.',
   'У Revox смотрим на индикаторы и механику катушек. У Braun — на порядок элементов и спокойные светлые поверхности.',
   [['Revox B77','https://revox.com/en-us/collections/tonbandmaschine/products/b77'],['Braun SK 4/10 · MoMA','https://www.moma.org/collection/works/2649']]],
  ['Музыкальное издание','Georgia / Times New Roman · Golos Text · IBM Plex Mono','#FFFFFF · #111111',
   'Заголовок с курсивом, контрастная обложка, знак в виде пластинки и буквица. Главная роль отведена людям и их историям. Иллюстрация создана с помощью ИИ для макета.',
   'В BORSHCH интересны музыкальный контекст и вёрстка разворотов. В The Gentlewoman — соотношение портрета героя и текста интервью.',
   [['BORSHCH','https://www.behance.net/gallery/68491853/BORSHCH'],['The Gentlewoman · Björk','https://thegentlewoman.co.uk/library/bjork']]]
];
const marks=[
 '<use href="#logo"/>',
 '<path d="M2 18Q7 -10 13 18T24 18T35 18Q40 46 44 18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="23" cy="5" r="3" fill="currentColor"/>',
 '<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="16" r="10"/><circle cx="34" cy="16" r="10"/><path d="M12 16h.1M34 16h.1M6 24l8 7h18l8-7" stroke-linecap="round"/></g>',
 '<circle cx="23" cy="18" r="17" fill="currentColor"/><circle cx="23" cy="18" r="7" fill="white"/><circle cx="23" cy="18" r="2"/><path d="M10 18A13 13 0 0 1 23 5M36 18A13 13 0 0 1 23 31" fill="none" stroke="white"/>'
];
const previews=['preview1.png','preview2.png','preview3.png','preview4.png'];
const choices = document.querySelectorAll('.looks [data-n]');
const gallery=$('gallery');
$('compare').onclick=()=>gallery.showModal();
looks.forEach(([name,type,palette,summary,idea,links],i)=>{
  const tile=document.createElement('article');
  tile.innerHTML='<button><img alt="" src="'+previews[i]+'" ><span>0'+(i+1)+' · '+name+' ↗</span></button>'+
    '<p class="type">'+type+'<br>'+palette+'</p><p>'+summary+'</p><p>'+idea+'</p><div class="references">'+links.map(([label,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+' ↗</a>').join('')+'</div>';
  tile.querySelector('button').onclick=()=>{gallery.close();choices[i].click()};
  gallery.querySelector('.choices').append(tile);
});

// Панель магнитофона.
let face='<defs><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".48" stop-color="#ccc"/><stop offset="1" stop-color="#f8f8f8"/></linearGradient><pattern id="grain" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0H3" stroke="#333" opacity=".14"/></pattern></defs>';
face+='<rect x="3" y="5" width="634" height="374" rx="10" fill="#222"/><rect x="10" y="9" width="620" height="359" rx="6" fill="url(#metal)"/><rect x="10" y="9" width="620" height="359" fill="url(#grain)"/><path d="M10 262H630" stroke="#111"/><path d="M124 170L177 254H474L543 162" fill="none" stroke="#222" stroke-width="4"/>';
for (const x of [151,489]) {
  face+='<g transform="translate('+x+' 135)"><circle r="117" fill="#161616"/><circle r="112" fill="#393939" stroke="#eee"/><g class="reel"><circle r="108" fill="url(#metal)"/>';
  for(let turn=0;turn<360;turn+=120){
    face+='<path d="M-19 -43Q-28 -52 -20 -86Q-15 -101 5 -96Q52 -92 76 -53Q84 -41 69 -32L43 -20Q32 -17 24 -28Q15 -40 -19 -43" transform="rotate('+turn+')" fill="#222" stroke="#aaa" stroke-width="3"/>';
  }
  face+='<circle r="99" fill="none" stroke="#111" stroke-width="1"/><circle r="32" fill="#222"/><circle r="19" fill="url(#metal)" stroke="#eee"/><circle r="10" fill="#111"/><path d="M-6 0H6" stroke="white" stroke-width="3"/></g></g>';
}
face+='<g fill="#191919" text-anchor="middle" font-family="IBM Plex Mono" font-size="12"><text x="320" y="73">МАИ</text><text x="320" y="94">19:30</text><rect x="294" y="119" width="52" height="27" rx="2"/><text id="digits" x="320" y="137" fill="white">0000</text><path d="M259 229L278 193H362L381 229V256H259Z"/><text x="320" y="238" fill="white">СТЕРЕО</text></g>';
for(const x of [40,188]){
 face+='<g transform="translate('+x+' 285)"><rect width="134" height="65" rx="5" fill="#151515"/><rect x="5" y="5" width="124" height="55" rx="2" fill="#f3f1e9"/>';
 for(let a=-47;a<=47;a+=4)face+='<path d="M67 10v'+(a%3===0?10:5)+'" stroke="black" transform="rotate('+a+' 67 72)"/>';
 face+='<text x="58" y="39" font-family="IBM Plex Mono" font-size="11">VU</text><path class="needle" d="M67 60V13" stroke="#111" stroke-width="2" transform="rotate(-39 67 60)"/></g>';
}
for(const x of [380,468,556]){
 face+='<g transform="translate('+x+' 318)"><circle r="34" stroke="#555" stroke-dasharray="1 4" stroke-width="5" fill="none"/><circle r="28" fill="#222"/><circle r="24" fill="#333" stroke="#666"/><path d="M-17 -17L-8 -8" stroke="#fff" stroke-width="3"/></g>';
}
$('deck').innerHTML=face;

// Плотность точек меняется вместе с уровнем сигнала.
const canvas=$('scope'),pen=canvas.getContext('2d');
pen.scale(2,2);
function plot(level,phase){
 pen.clearRect(0,0,600,365);
 pen.fillStyle='#eee';
 for(let j=0;j<68;j++){
  const t=j/67;
  for(let k=0;k<155;k++){
   const u=k/154, x=(u-.5)*6.28;
   const amp=(80+level*62)*Math.exp(-x*x*.31);
   const v=Math.sin(x*2.35+6*t+phase)*Math.cos(1.7*x-2*t);
   const y=184+142*(t-.5)+amp*(v+.38*Math.cos(4*x-5*t+phase));
   const size=1.1+1.05*(.5+.5*v);
   pen.globalAlpha=.35+.62*Math.sin(Math.PI*u);
   pen.fillRect(6+u*586,y,size,size);
  }
 }
 pen.globalAlpha=1;
}
let meter,frame,rotation=0;
const spectrum=new Uint8Array(256);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function animate(){
 cancelAnimationFrame(frame);
 const style=document.body.dataset.look;
 if(reduced.matches||!current||!meter||!['2','3'].includes(style))return;
 meter.getByteFrequencyData(spectrum);
 const level=Math.min(1,spectrum.reduce((n,x)=>n+x,0)/16000);
 if(style==='2')plot(level,ctx.currentTime*1.6);
 else{
   rotation=(rotation+1.7)%360;
   document.querySelectorAll('.reel').forEach(el=>el.setAttribute('transform','rotate('+rotation+')'));
   document.querySelectorAll('.needle').forEach((el,i)=>el.setAttribute('transform','rotate('+(-39+level*(i?71:82))+' 67 60)'));
   $('digits').textContent=String(Math.floor(100*Math.max(0,ctx.currentTime-started))).padStart(4,'0').slice(-4);
 }
 frame=requestAnimationFrame(animate);
}
choices.forEach((button,i)=>button.onclick=()=>{
 const section=['map','archive','meet'].map($).find(el=>el.getBoundingClientRect().top<=156&&el.getBoundingClientRect().bottom>156);
 const top=section?.getBoundingClientRect().top;
 document.body.dataset.look=i+1;
 choices.forEach(b=>b.setAttribute('aria-pressed',b===button));
 document.querySelectorAll('.mark').forEach(el=>el.innerHTML='<svg viewBox="0 0 46 36" aria-hidden="true">'+marks[i]+'</svg>');
 $('fig').textContent=['FIG. 01 / Сигнал','OSC. 01 / Спектр','Магнитофон / 01','Выпуск 01'][i];
 if(i===1)plot(0,0);
 animate();
 if(section)document.fonts.ready.then(()=>window.scrollBy(0,section.getBoundingClientRect().top-top));
});
choices[0].click();
