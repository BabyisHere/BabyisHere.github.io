// Interactive extras. Each block stands alone and quietly skips if its markup is missing.
// Uses main.js globals: $, $$, reduce, UAE, BIRTH, bday, ORBIT.
const PLAY = (() => {
  const store = { // per-browser memory only; private windows and blocked storage just forget
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const DAY = 864e5;
  // first 27 Oct that falls on a Friday, counting from the birthday still to come (or today's, until UAE midnight)
  const nextFridayBirthday = now => {
    let y = new Date(now + UAE).getUTCFullYear();
    if (now >= bday(y) + DAY) y++;
    while (new Date(Date.UTC(y, 9, 27)).getUTCDay() !== 5) y++;
    return y;
  };
  const dayGap = t => Math.round((t - BIRTH - UAE) / DAY); // t = visitor's birthday at UTC midnight; >0 means I'm older
  const refresh = () => window.ScrollTrigger?.refresh(); // layout changed: pinned sections must re-measure
  return { anim: !!window.gsap && !reduce, store, DAY, refresh, nextFridayBirthday, dayGap,
    WEEK: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
})();

// self-checks for the date maths (see the console)
console.assert(PLAY.dayGap(Date.UTC(1995, 5, 15)) === -1961 && PLAY.dayGap(Date.UTC(2000, 9, 27)) === 0 && PLAY.dayGap(Date.UTC(2000, 9, 28)) === 1, 'dayGap');
console.assert(PLAY.nextFridayBirthday(Date.UTC(2026, 10, 27)) === 2028 && PLAY.nextFridayBirthday(Date.UTC(2028, 9, 27, 19, 59)) === 2028
  && PLAY.nextFridayBirthday(Date.UTC(2028, 9, 27, 20, 0)) === 2034, 'nextFridayBirthday: rolls over at UAE midnight');
console.assert(age(Date.UTC(2026, 9, 26, 19, 59)).years === 25 && age(Date.UTC(2026, 9, 26, 20, 0)).years === 26, 'age: birthday starts at UAE midnight');

/* ---------- birthday release notes + "older or younger than me?" + calendar file ---------- */
(() => {
  const { anim, DAY, WEEK, refresh, nextFridayBirthday, dayGap } = PLAY, notes = $('[data-notes]'), btn = $('[data-notes-open]');
  if (!notes || !btn) return;
  const toggle = () => {
    const show = notes.hidden;
    notes.hidden = !show; btn.setAttribute('aria-expanded', show);
    btn.textContent = show ? 'Close the release notes' : 'Read the release notes';
    refresh();
    if (show && anim) gsap.from(notes, { clipPath: 'inset(0 0 100% 0)', y: -14, duration: .7, ease: 'power3.out', clearProps: 'clipPath,transform' });
  };
  btn.addEventListener('click', toggle);
  $('.seal')?.addEventListener('click', toggle);

  const days = (Date.now() - BIRTH) / DAY;
  $('[data-mars]').textContent = (days / ORBIT.mars).toFixed(1);
  $('[data-jupiter]').textContent = (days / ORBIT.jupiter).toFixed(1);
  $('[data-next-friday]').textContent = `27 Oct ${nextFridayBirthday(Date.now())}`;

  const form = $('[data-compare]'), out = $('[data-compare-out]');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(form.elements.dob.value); if (!m) return;
    const t = Date.UTC(+m[1], m[2] - 1, +m[3]), gap = dayGap(t), wd = WEEK[new Date(t).getUTCDay()];
    const n = Math.abs(gap).toLocaleString('en-GB');
    out.textContent = gap === 0 ? `Same birthday as me. A Friday baby too. Excellent taste.`
      : gap > 0 ? `I'm ${n} days older than you. You were born on a ${wd}. I'll allow it.`
      : `You're ${n} days older than me. Respect. ${wd === 'Friday' ? 'A Friday too. Good start.' : `Still, I got a Friday. You got a ${wd}.`}`;
    if (anim) gsap.from(out, { y: 8, autoAlpha: 0, duration: .4, ease: 'power2.out' });
  });

  $('[data-ics]').addEventListener('click', () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MBJ//Birthday//EN', 'BEGIN:VEVENT', 'UID:mbj-birthday@babyishere.github.io', `DTSTAMP:${stamp}`,
      'DTSTART;VALUE=DATE:20001027', 'RRULE:FREQ=YEARLY', "SUMMARY:MBJ's birthday", 'DESCRIPTION:Wish him a happy birthday. He will be expecting it.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'mbj-birthday.ics';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
})();

/* ---------- ballot: cast a vote, the stamp lands again ---------- */
(() => {
  const { anim } = PLAY, vote = $('[data-vote]'); if (!vote) return;
  vote.addEventListener('click', () => {
    const on = vote.getAttribute('aria-pressed') !== 'true';
    vote.setAttribute('aria-pressed', on);
    $('[data-vote-msg]').textContent = on ? 'Vote counted. Still disqualified. Worth it.' : 'Vote withdrawn. Bold.';
    if (on && anim) gsap.fromTo('[data-stamp]', { scale: 2.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .45, ease: 'back.out(1.4)' });
  });
})();

/* ---------- passport: tap a country to stamp it ---------- */
(() => {
  const { anim, store } = PLAY, count = $('[data-stamp-count]'); if (!count) return;
  const chips = $$('.chipgroup').filter(g => /^(Worked|Visited)$/.test(g.querySelector('p')?.textContent.trim())).flatMap(g => $$('button', g));
  const raw = store.get('mbj-stamps', []);
  const stamped = new Set((Array.isArray(raw) ? raw : []).filter(id => chips.some(b => b.dataset.id === id)));
  const render = () => {
    chips.forEach(b => { const on = stamped.has(b.dataset.id); b.classList.toggle('stamped', on); b.setAttribute('aria-pressed', on); });
    const n = stamped.size, all = chips.length;
    count.textContent = n === all ? `All ${all} stamped. You've been everywhere I have. Respect.` : `Tap a country to stamp it · ${n} of my ${all} stamped`;
  };
  chips.forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    stamped.has(id) ? stamped.delete(id) : stamped.add(id);
    store.set('mbj-stamps', [...stamped]); render();
    if (stamped.has(id) && anim) gsap.fromTo(b, { scale: 1.25 }, { scale: 1, duration: .4, ease: 'back.out(3)' });
  }));
  render();
})();

/* ---------- high scores: enter your initials ---------- */
(() => {
  const { anim, store, refresh } = PLAY, form = $('[data-initials]'), body = $('.board tbody'); if (!form || !body) return;
  const place = body.rows.length + 1;
  const addRow = ini => {
    body.querySelector('tr.you')?.remove();
    const tr = body.insertRow(); tr.className = 'you';
    ['0', 'Visited my website. Respectable.', ini].forEach(t => { tr.insertCell().textContent = t; });
    refresh();
    if (anim) gsap.from(tr, { x: -24, autoAlpha: 0, duration: .5, ease: 'power3.out' });
  };
  const saved = store.get('mbj-initials', '');
  if (/^[A-Z]{1,3}$/.test(saved)) addRow(saved);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = form.elements.ini.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); if (!v) return;
    store.set('mbj-initials', v); addRow(v);
    $('[data-initials-msg]').textContent = `${v}, you're on the board. Place ${place}, right below me. Naturally.`;
  });
})();

/* ---------- contact: your time beside mine ---------- */
(() => {
  const box = $('[data-yours]'); if (!box) return;
  const upd = () => {
    $('[data-your-time]').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const gap = UAE / 36e5 + new Date().getTimezoneOffset() / 60, h = Math.abs(gap);
    $('[data-your-gap]').textContent = gap === 0 ? 'Same as mine. Neighbours.' : `${h} hour${h === 1 ? '' : 's'} ${gap > 0 ? 'behind' : 'ahead of'} me`;
    const t = $('[data-tonight]'), hr = new Date().getHours();
    if (t) t.textContent = hr >= 18 || hr < 4 ? 'Evening where you are. Need tonight\u2019s perfume?'
      : hr < 12 ? 'Morning where you are. Need today\u2019s perfume?' : 'Afternoon where you are. Plan tonight\u2019s perfume now.';
  };
  upd(); box.hidden = false; setInterval(upd, 1e3);
})();

/* ---------- ledger: live clocks for the markets I work (UTC+3 and UTC+2, no daylight saving) ---------- */
(() => {
  const links = $$('[data-tz]'); if (!links.length) return;
  const upd = () => links.forEach(a => {
    $('[data-t]', a).textContent = new Date(Date.now() + a.dataset.tz * 36e5).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  });
  upd(); setInterval(upd, 15e3);
})();

/* ---------- off the clock: cards jump to their proof ---------- */
(() => {
  const btns = $$('[data-go]'); if (!btns.length) return;
  const n = $('[data-shelf-count]'); if (n && typeof SHELF === 'object') n.textContent = SHELF.length;
  const goTo = (el, then) => {
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setTimeout(then, reduce ? 0 : 700);
  };
  const act = {
    pick: () => goTo($('#shelf .stage-pod') || $('#shelf'), () => $('[data-pick]')?.click()),
    cr7: () => {
      const i = typeof SHELF === 'object' ? SHELF.findIndex(b => b[1] === 'CR7 Legacy') : -1;
      goTo($('#shelf .stage-pod') || $('#shelf'), () => $(`#shelf .b[data-i="${i}"]`)?.click());
    },
    jacket: () => {
      const snap = $('.snap img[src*="roll-02"]')?.closest('.snap'); if (!snap) return;
      goTo(snap, () => {
        snap.classList.add('is-called'); setTimeout(() => snap.classList.remove('is-called'), 2400);
        if (PLAY.anim) gsap.fromTo(snap, { scale: 1 }, { scale: 1.12, yoyo: true, repeat: 1, duration: .35, ease: 'power2.out' });
      });
    },
  };
  btns.forEach(b => b.addEventListener('click', () => act[b.dataset.go]?.()));
})();

/* ---------- secrets: counts the hidden things a visitor finds (this browser only) ---------- */
(() => {
  const { store, anim } = PLAY, btn = $('[data-secrets]'), panel = $('[data-secrets-panel]'); if (!btn || !panel) return;
  const keys = $$('[data-sec]', panel).map(li => li.dataset.sec);
  const raw = store.get('mbj-secrets', []);
  const found = new Set((Array.isArray(raw) ? raw : []).filter(k => keys.includes(k)));
  const toast = $('[data-sec-toast]'); let tt;
  const render = () => {
    $('[data-sec-n]').textContent = found.size;
    $$('[data-sec]', panel).forEach(li => li.classList.toggle('found', found.has(li.dataset.sec)));
    $('[data-sec-done]').hidden = found.size < keys.length;
  };
  const hit = k => {
    if (found.has(k) || !keys.includes(k)) return;
    found.add(k); store.set('mbj-secrets', [...found]); render();
    toast.textContent = found.size === keys.length ? 'Mission passed. All ' + keys.length + ' found.' : 'Secret found · ' + found.size + ' of ' + keys.length;
    toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200);
    if (anim) gsap.fromTo(btn.parentElement, { scale: 1.25 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
  };
  const open = show => { panel.hidden = !show; btn.setAttribute('aria-expanded', show); };
  btn.addEventListener('click', e => { e.stopPropagation(); open(panel.hidden); });
  document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });

  // what counts as found
  const CLICKS = [['[data-notes-open], .seal', 'notes'], ['[data-unit]', 'unit'], ['[data-vote]', 'vote'], ['[data-pick], [data-go="pick"]', 'pick'], ['[data-spray], [data-stage-btl]', 'spray'], ['[data-dart]', 'dart']];
  document.addEventListener('click', e => {
    CLICKS.forEach(([sel, k]) => { if (e.target.closest(sel)) hit(k); });
    const chip = e.target.closest('.chipgroup button');
    if (chip && /^(Worked|Visited)$/.test(chip.closest('.chipgroup').querySelector('p')?.textContent.trim())) hit('stamp');
  });
  document.addEventListener('submit', e => {
    if (e.target.matches('[data-compare]') && e.target.elements.dob.value) hit('compare');
    if (e.target.matches('[data-initials]') && /[a-z]/i.test(e.target.elements.ini.value)) hit('initials');
  });
  document.addEventListener('pointerdown', e => { if (e.target.closest('.snap')) hit('throw'); });
  render();
})();

/* ---------- nerf: fire a foam dart, it sticks to a heading in view; tap it to pull it out ---------- */
(() => {
  const btn = $('[data-dart]'); if (!btn) return;
  const darts = [];
  const pull = d => {
    darts.splice(darts.indexOf(d), 1);
    if (PLAY.anim) gsap.to(d, { y: -24, autoAlpha: 0, duration: .3, ease: 'power2.in', onComplete: () => d.remove() }); else d.remove();
  };
  // a random point on the visible text of a heading in view, so the darts spread out. Prefers other headings;
  // on a phone the card carousel often shows only the Nerf card, so then the dart lands in its own title.
  const target = () => {
    const b = btn.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, own = btn.closest('.bc'), hits = [], mine = [];
    $$('h1, h2, h3').forEach(el => {
      const range = document.createRange(); range.selectNodeContents(el);
      [...range.getClientRects()].forEach(r => {
        const l = Math.max(r.left, 8), rt = Math.min(r.right, innerWidth - 8); // the part actually on screen
        if (rt - l < 60 || r.top < 60 || r.bottom > innerHeight - 20) return;
        const hit = { el, l, rt, r };
        if (own?.contains(el)) mine.push(hit);
        else if (Math.hypot((l + rt) / 2 - bx, r.top + r.height / 2 - by) > 90) hits.push(hit);
      });
    });
    const pool = hits.length ? hits : mine; if (!pool.length) return null;
    const { el, l, rt, r } = pool[Math.floor(Math.random() * pool.length)];
    return { el, x: l + 20 + Math.random() * Math.max(0, rt - l - 40), y: r.top + r.height * (.3 + Math.random() * .3) };
  };
  const stick = (d, el, x, y, angle) => {
    el.classList.add('dart-host');
    const hr = el.getBoundingClientRect();
    d.classList.remove('is-flying');
    gsap.set(d, { clearProps: 'x,y', left: x - hr.left - 58, top: y - hr.top - 6, rotation: angle });
    el.append(d);
    if (PLAY.anim) gsap.fromTo(d, { rotation: angle - 14 }, { rotation: angle, duration: 1.1, ease: 'elastic.out(1, .25)' });
  };
  btn.addEventListener('click', () => {
    const t = target(); if (!t) return;
    const d = document.createElement('button');
    d.type = 'button'; d.className = 'dart'; d.setAttribute('aria-label', 'Pull the dart out'); d.innerHTML = '<i></i>';
    d.addEventListener('click', e => { e.stopPropagation(); pull(d); });
    darts.push(d); if (darts.length > 8) pull(darts[0]);
    const b = btn.getBoundingClientRect(), sx = b.left + b.width / 2, sy = b.top;
    const angle = Math.atan2(t.y - sy, t.x - sx) * 180 / Math.PI;
    if (!PLAY.anim || !window.MotionPathPlugin) return stick(d, t.el, t.x, t.y, angle);
    d.classList.add('is-flying'); document.body.append(d);
    // flying: the tip (right end) follows an arc from the button to the target
    gsap.set(d, { left: sx - 58, top: sy - 6, x: 0, y: 0 });
    const dx = t.x - sx, dy = t.y - sy;
    gsap.to(d, { duration: .55, ease: 'power1.in', motionPath: { path: [{ x: 0, y: 0 }, { x: dx / 2, y: Math.min(dy, 0) / 2 - 110 }, { x: dx, y: dy }], curviness: 1.2, autoRotate: true },
      onComplete: () => stick(d, t.el, t.x, t.y, gsap.getProperty(d, 'rotation')) });
  });
})();
