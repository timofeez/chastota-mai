let meter, frame, power=0;
const bins=new Uint8Array(256);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function animate(){
  cancelAnimationFrame(frame);
  meter.getByteFrequencyData(bins);
  power=current&&!reduced.matches?Math.max(power*.89,Math.max(...bins)/255):0;
  const wave=$('wave');
  if(!power || wave.getBoundingClientRect().bottom>0){
    Array.from(wave.children).forEach((line,i)=>{
      const scale=1+power*.18*Math.sin(i*.14-ctx.currentTime*5);
      line.setAttribute('transform','translate(0 162) scale(1 '+scale+') translate(0 -162)');
    });
  }
  if(current&&!reduced.matches) frame=requestAnimationFrame(animate);
}
let stripes='';
for(let i=0;i<165;i++){
  const t=i/164, x=3+t*694;
  const y=63+25*Math.sin(t*11);
  const height=5+32*Math.pow(Math.sin(t*12),2);
  stripes+='<path d="M'+x+' '+(y-height)+'v'+2*height+'" stroke="white" stroke-width="'+(2+1.6*Math.cos(36*t))+'"/>';
}
$('beat').innerHTML=stripes;
