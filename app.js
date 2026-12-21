(() => {
  'use strict';
  const days = [["Mon","Monday","Low",2,"Stayed up rehearsing tomorrow’s talk.","5h 30m"],["Tue","Tuesday","Okay",3,"My meeting went better than I expected.","6h 45m"],["Wed","Wednesday","Good",4,"Took the long way home with a friend.","7h 25m"],["Thu","Thursday","Low",2,"Read work messages in bed again.","5h 45m"],["Fri","Friday","Good",4,"Put my phone away and cooked dinner.","8h 10m"],["Sat","Saturday","Great",5,"No alarm. Coffee outside.","8h 45m"],["Sun","Sunday","Okay",3,"A little restless about the week ahead.","7h 15m"]];
  const scenes = [["Work","I keep replaying what I said in the meeting.","Which part keeps coming back to you?","I paused for so long. Everyone must think I was lost.","If a teammate took a moment to think, what would you make of it?"],["Saying no","I agreed to help again. I really wanted to say no.","What felt hardest about saying no?","I didn’t want my friend to feel let down.","Could you offer something smaller that would work for both of you?"],["Relationships","We had the same fight again.","What do you wish they’d heard this time?","I wanted them to listen before trying to fix it.","How would it feel to start with that next time?"]];
  const root = document.getElementById("top");
  const one = q => root.querySelector(q);
  const all = q => Array.from(root.querySelectorAll(q));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');
  const menu = one('#menu');
  const nav = one('#links');
  function openMenu(open) {
    nav.classList.toggle('show', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('show');
    openMenu(open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) openMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('header')) openMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('show')) {
      openMenu(false);
      menu.focus();
    }
  });
  function animateChange(element) {
    element.classList.remove('swapped');
    void element.offsetWidth;
    element.classList.add('swapped');
  }
  function select(buttons, index) {
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === index)));
  }
  function choices(attr, callback) {
    const buttons = all('[data-' + attr + ']');
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => {
        select(buttons,index);
        callback(index);
      });
    });
  }
  choices('day', i => {
    const [,day,mood,,note,sleep] = days[i];
    one('#mood').textContent = day + ' · ' + mood + ' · ' + sleep + ' sleep';
    one('#note').textContent = note;
    animateChange(one('.entry'));
  });
  choices('scene', i => {
    const [,question, response] = scenes[i];
    one('#chat .message').lastChild.textContent = question;
    one('#chat .reply').lastChild.textContent = response;
    animateChange(one('#chat'));
  });
  choices('shot', i => {
    const image = one('#screen');
    image.alt = ['SoulWi home screen with the Daily Check-in option','SoulWi conversation topics','Stress management exercises in SoulWi'][i];
    image.src = ['check-in.webp','topics.webp','stress.webp'][i];
  });
  const breath = one('#breathe');
  const begin = one('#begin');
  const phase = one('#phase');
  let tick = null;
  let previous = null;
  function reset(completed = false) {
    clearTimeout(tick);
    tick = null;
    breath.classList.remove('running');
    phase.textContent = completed ? 'Three breaths complete.' : 'Three breaths · 30 seconds';
    begin.textContent = completed ? 'Try again' : 'Start exercise';
  }
  function guide(start) {
    const elapsed = Math.max(0, performance.now() - start);
    if (elapsed >= 30000) return reset(true);
    const cycle = elapsed % 10000;
    const inhale = cycle < 4000;
    phase.textContent = (inhale ? 'Breathe in' : 'Breathe out') + ' · ' + (1 + Math.floor(elapsed / 10000)) + ' of 3';
    tick = setTimeout(() => guide(start), Math.ceil((inhale ? 4000 : 10000) - cycle));
  }
  begin.addEventListener('click', () => {
    if (tick !== null) return reset();
    breath.classList.add('running');
    begin.textContent = 'Stop exercise';
    guide(performance.now());
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && tick !== null) reset();
  });
  all('[data-open]').forEach(button => button.addEventListener('click', () => {
    const modal = document.getElementById(button.dataset.open);
    previous = button.closest('#links') && mobile.matches ? menu : button;
    openMenu(false);
    if (modal.showModal) modal.showModal();
    else {
      modal.setAttribute('open','');
      modal.querySelector('[data-close]').focus();
    }
    modal.scrollTop = 0;
  }));
  all('dialog').forEach(modal => {
    const cleanup = () => {
      if (modal === breath) reset();
      if (previous) previous.focus({preventScroll:true});
    };
    const close = () => {
      if (modal.close) modal.close();
      else {
        modal.removeAttribute('open');
        cleanup();
      }
    };
    modal.querySelector('[data-close]').addEventListener('click',close);
    modal.addEventListener('click', event => {
      if (event.target === modal) close();
    });
    modal.addEventListener('close',cleanup);
  });
  const rail = one('.quotes');
  const reviews = all('.quotes figure');
  const controls = document.createElement('div');
  controls.className = 'quote-pages';
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','Select a review');
  const dots = reviews.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label','Review ' + (index + 1));
    button.addEventListener('click', () => {
      rail.scrollTo({left: item.offsetLeft - reviews[0].offsetLeft, behavior: motion.matches ? 'auto' : 'smooth'});
    });
    controls.append(button);
    return button;
  });
  rail.after(controls);
  function activeReview() {
    const max = rail.scrollWidth - rail.clientWidth;
    const stride = reviews[1].offsetLeft - reviews[0].offsetLeft;
    const index = max <= 1 ? 0 : rail.scrollLeft >= max - 3 ? reviews.length-1 : Math.max(0,Math.round(rail.scrollLeft / stride));
    select(dots,index);
  }
  activeReview();
  rail.addEventListener('scroll', activeReview, {passive:true});
  const moment = one('.moment');
  const lines = all('.moment span');
  const floating = one('.floating');
  const hero = one('.intro');
  const lastCTA = one('.finish');
  const mark = one('.closing-mark');
  let queued = false;
  function renderScroll() {
    queued = false;
    const height = innerHeight;
    const bottom = lastCTA.getBoundingClientRect().top;
    const show = mobile.matches && hero.getBoundingClientRect().bottom < height * .48 && bottom > height - 90;
    if (floating.hidden === show) floating.hidden = !show;
    if (!motion.matches && bottom < height - 60) mark.classList.add('in-view');
    if (!moment.classList.contains('play')) return;
    const rect = moment.getBoundingClientRect();
    const progress = (.58 * height - rect.top) / Math.max(1,rect.height - .65 * height);
    lines.forEach((line,i) => line.classList.toggle('lit', progress >= i*.245));
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(renderScroll);
  }
  function size() {
    moment.classList.toggle('play', !motion.matches && innerHeight > 570 && innerHeight < 1800 && one('.moment p').offsetHeight < innerHeight*.76);
    if (!mobile.matches) openMenu(false);
    activeReview();
    queue();
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',size,{passive:true});
  if (motion.addEventListener) motion.addEventListener('change',size);
  size();
})();
