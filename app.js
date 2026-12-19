'use strict';
const qs=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const less=matchMedia('(prefers-reduced-motion: reduce)');
const buttons=all('.topic'), scenes=all('#conversation article'), slider=qs('.switcher'), screenEl=qs('.screen');
let index=0, frame=0, began=0, active=false;
const canvas=qs('.sound canvas'), ctx=canvas.getContext('2d');
const gradient=ctx.createLinearGradient(0,0,840,180);
for(const [x,c] of [[0,'#ff401d'],[.27,'#ff631f'],[.52,'#ffbb6d'],[.7,'#ff8040'],[1,'#ed3d16']])gradient.addColorStop(x,c);
function draw(t){
  ctx.clearRect(0,0,840,460);ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=gradient;
  for(let j=0;j<=60;j++){
    const d=j/60-.5;ctx.beginPath();
    for(let x=0;x<=842;x+=3){
      const u=x/840,phase=t*1.6+index*1.3;
      const amp=Math.sin(Math.PI*u)**1.35;
      const w= Math.sin(9.8*u+phase+d*3.1)*89+Math.cos(u*14-phase*.72+d*5)*47+Math.sin(d*3.2)*56;
      const y=230+amp*w*(.93+.1*Math.sin(t*3));
      ctx.lineTo(x,y)
    }
    ctx.lineWidth=j%5===0?2.3:1.55;ctx.globalAlpha=.22+.4*(1-2*Math.abs(d));ctx.stroke();
  }
}
let lastWave=-100;
function tick(t){let p=(t-began)/1000;if(t-lastWave>32){draw(p);lastWave=t}if(p<3.6 && active)frame=requestAnimationFrame(tick)}
function slide(){const b=buttons[index];slider.style.setProperty('--pos',b.offsetLeft+'px');slider.style.setProperty('--size',b.offsetWidth+'px')}
function select(i){
  const dir=i<index?-1:1;index=i;slide();
  scenes.forEach((s,j)=>{s.hidden=i!==j;buttons[j].setAttribute('aria-pressed',i===j)});
  cancelAnimationFrame(frame);began=performance.now();draw(0);
  if(less.matches)return;
  frame=requestAnimationFrame(tick);
  const items=scenes[i].children;
  for(let j=0;j<2;j++){
    items[j].getAnimations().forEach(a=>a.cancel());
    items[j].animate([{opacity:0,transform:'translate('+dir*9+'px,12px)'},{opacity:1,transform:'none'}],{duration:480,delay:j?780:10,fill:'backwards',easing:'cubic-bezier(.15,.78,.2,1)'});
  }
}
buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>select(i));
  button.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:2))%3;buttons[n].focus();select(n)}});
});
new ResizeObserver(slide).observe(slider);document.fonts.ready.then(slide);
qs('.replay').addEventListener('click',()=>select(index));
let first=true;
new IntersectionObserver(entries=>{
  active=entries[0].isIntersecting;
  if(active&&first){first=false;select(index)}
  if(!active)cancelAnimationFrame(frame)
},{threshold:.32}).observe(screenEl);
qs('.show').addEventListener('click',()=>{first=true;if(active){first=false;select(index)}});
draw(0);
for(const b of all('[data-open]')){
  b.setAttribute('aria-haspopup','dialog');
  b.addEventListener('click',()=>{qs('dialog[open]')?.close();document.getElementById(b.dataset.open).showModal()});
}
for(const modal of all('dialog')){
  modal.querySelector('.close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('a'))modal.close()});
}

// Three interwoven silk ribbons. Only the cross-section changes each frame.
function initHalo(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { draw() {} };

  const count = 288, tau = Math.PI * 2;
  const field = Array.from({length: 11}, () => new Float32Array(count));
  const [x, y, a, b, c, d, e, f, g, h, j] = field;
  for (let i = 0; i < count; i++) {
    x[i] = Math.cos(tau * i / count);
    y[i] = Math.sin(tau * i / count);
  }

  const glow = ctx.createRadialGradient(0, 0, 184, 0, 0, 492);
  for (const [stop, alpha] of [[0,0],[.28,.032],[.45,.12],[.57,.14],[.75,.046],[1,0]]) {
    glow.addColorStop(stop, 'rgba(255,83,10,' + alpha + ')');
  }
  function dye(colors, slant) {
    const light = ctx.createLinearGradient(-340, -slant, 340, slant);
    colors.forEach((color, i) => light.addColorStop(i / (colors.length - 1), color));
    return light;
  }
  const gold = dye(['#ff6616','#ffd69c','#ff843b','#ae390c','#fa4811','#ffbc65','#fa6621'], 233);
  const copper = dye(['#be2f08','#f65a11','#ffad61','#f84612','#ff7420','#ffba64'], -300);

  function weave(base, spread, bow, strands, tint, opacity) {
    ctx.strokeStyle = tint;
    for (let n = 0; n <= strands; n++) {
      const u = 2 * n / strands - 1;
      const s = .65 * u + .35 * Math.sin(u * Math.PI / 2);
      const k = 1 - s * s;
      const edge = n === 0 || n === strands;
      ctx.globalAlpha = opacity * (edge ? 1 : .55 + .17 * Math.cos(n * 2.4) + .11 * s);
      ctx.lineWidth = edge ? 1.75 : 1.24;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const r = base[i] + s * spread[i] + k * bow[i];
        ctx.lineTo(x[i] * r, y[i] * r);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  function draw(t = 0, expansion = .55) {
    const size = Math.min(canvas.width, canvas.height);
    const radius = 310 + 75 * Math.max(0, Math.min(1, expansion));
    for (let i = 0; i < count; i++) {
      const theta = tau * i / count;
      const wave = Math.sin(3 * theta + .38 * t + .7);
      const ripple = Math.cos(5 * theta - .34 * t + .15);
      const fold = Math.sin(2 * theta - .26 * t + .85);
      const sweep = Math.cos(2 * theta - .26 * t + .85);
      const drift = Math.sin(4 * theta + .23 * t + 2.1);
      a[i] = radius + 24 * wave + 12 * ripple;
      b[i] = 48 * fold + 11 * drift;
      c[i] = 19 * sweep - 9 * ripple;
      d[i] = radius - 25 * wave + 13 * drift;
      e[i] = 39 * sweep + 12 * ripple;
      f[i] = 17 * fold + 9 * wave;
      g[i] = radius + 24 * Math.sin(theta + .32 * t - .8) - 25 * ripple;
      h[i] = 27 * drift - 12 * wave;
      j[i] = 12 * sweep;
    }
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(size / 1000, size / 1000);
    ctx.save();
    const scale = radius / 350;
    ctx.scale(scale, scale);
    ctx.fillStyle = glow;
    ctx.fillRect(-500, -500, 1000, 1000);
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter';
    weave(g, h, j, 15, gold, .32);
    weave(d, e, f, 34, copper, .52);
    weave(a, b, c, 49, gold, .74);
    ctx.restore();
  }
  return { draw };
}

/* Navigation stays out of the way until a visitor scrolls up. */
{
  const header=qs('.mast');
  let edge=scrollY, prev=scrollY;
  function showNavigation(){
    const y=Math.max(scrollY,0);
    if(y<110){
      header.classList.remove('floating','up');
    }else if(y>180){
      header.classList.add('floating');
      if(y-edge>20)header.classList.remove('up');
      if(edge-y>30)header.classList.add('up');
    }
    if(y>prev && edge>prev || y<prev && edge<prev)edge=prev;
    prev=y;
  }
  showNavigation();
  window.addEventListener('scroll',showNavigation,{passive:true});
  for(const a of all('a[href^="#"]')){
    a.addEventListener('click',()=>header.classList.remove('up'));
  }
  header.addEventListener('focusin',()=>header.classList.add('up'));
}

/* Native touch scrolling also works with the arrow controls. */
{
  const rail=qs('.tour'), slides=all('.feature');
  const prev=qs('.pager .previous'), next=qs('.pager .next');
  let position=0;
  function slideCenter(child){
    const r=child.getBoundingClientRect();
    return r.x+r.width/2;
  }
  function update(){
    const mid=slideCenter(rail);
    const diff=slides.map(s=>Math.abs(slideCenter(s)-mid));
    position=diff.indexOf(Math.min(...diff));
    prev.disabled=position===0;
    next.disabled=position===slides.length-1;
    qs('.pager .count').textContent=(position+1)+' / '+slides.length;
  }
  function move(delta){
    const s=slides[position+delta];
    if(!s)return;
    const dest=s.getBoundingClientRect().left-slides[0].getBoundingClientRect().left;
    rail.scrollTo({left:dest,behavior:less.matches?'instant':'smooth'});
  }
  prev.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  rail.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(rail);
  for(const slide of slides){
    slide.addEventListener('click',e=>{
      if(!e.target.closest('button') && !window.getSelection().toString())slide.querySelector('.more').click();
    });
  }
}

/* Three 10-second cycles. No microphone, storage or network calls. */
{
  const halo=initHalo(qs('#halo'));
  const run=qs('#run'), reset=qs('#reset'), time=qs('#clock'), phase=qs('#phase');
  const duration=30000;
  let elapsed=0, origin=0, raf=0, last=-1000, running=false;
  function write(el,value){if(el.textContent!==value)el.textContent=value}
  function render(){
    const s=elapsed/1000;
    const cycle=s%10;
    const ratio=cycle<4 ? cycle/4 : 1-(cycle-4)/6;
    write(phase, elapsed>=duration?'Complete':running?(cycle<4?'Breathe in':'Breathe out'):elapsed?'Paused':'Ready?');
    write(time,'0:'+String(Math.ceil((duration-elapsed)/1000)).padStart(2,'0'));
    if(!less.matches){
      halo.draw(s,(elapsed===0||elapsed===duration) ? .55 : (1-Math.cos(Math.PI*ratio))/2);
    }
  }
  function state(){
    run.dataset.mode=running?'run':elapsed>=duration?'done':'idle';
    write(run.querySelector('span'), running?'Pause':elapsed>=duration?'Replay':elapsed?'Resume':'Try breathing · 30 sec');
    qs('.after-breath').hidden=elapsed!==duration;
    reset.hidden=elapsed===0&&!running || elapsed===duration;
    render();
  }
  function animate(now){
    if(!running)return;
    elapsed=Math.max(0,Math.min(now-origin,duration));
    if(elapsed>=duration){running=false;state();return}
    if(now-last>32){last=now;render()}
    raf=requestAnimationFrame(animate);
  }
  function pause(){
    cancelAnimationFrame(raf);
    running=false;
    state();
  }
  run.addEventListener('click',()=>{
    if(running){pause();return}
    if(elapsed>=duration)elapsed=0;
    origin=performance.now()-elapsed;
    running=true;state();
    raf=requestAnimationFrame(animate);
  });
  reset.addEventListener('click',()=>{elapsed=0;pause();run.focus({preventScroll:true})});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&running)pause();
  }).observe(qs('#breathe'));
  less.addEventListener('change',()=>{if(less.matches)halo.draw(0,.55)});
  halo.draw(0,.55);
}

/* Check-in examples only. */
{
  const days=all('.day'), notes=all('.entry');
  days.forEach((day,i)=>{
    day.addEventListener('click',()=>{
      days.forEach((d,j)=>{ d.setAttribute('aria-pressed',j===i);notes[j].hidden=j!==i });
    });
    day.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const other=days[(i+(e.key==='ArrowRight'?1:-1)+days.length)%days.length];
      other.focus();other.click();
    });
  });
}
{
  const stories=all('.voices figure');
  let current=0;
  function changeStory(step){
    current=(current+step+stories.length)%stories.length;
    stories.forEach((s,i)=>s.hidden=i!==current);
    qs('.quotes-nav .count').textContent=(current+1)+' / '+stories.length;
  }
  qs('.quotes-nav .previous').addEventListener('click',()=>changeStory(-1));
  qs('.quotes-nav .next').addEventListener('click',()=>changeStory(1));
}
