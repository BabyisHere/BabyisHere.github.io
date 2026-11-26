// Interactive extras. Each block stands alone and quietly skips if its markup is missing.
const PLAY = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const anim = !!window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { // per-browser memory only; private windows and blocked storage just forget
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  return { $, $$, anim, store, DAY: 864e5, BORN: Date.UTC(2000, 9, 27), WEEK: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
})();

/* ---------- birthday release notes + "older or younger than me?" + calendar file ---------- */
(() => {
  const { $, anim, DAY, BORN, WEEK } = PLAY, notes = $('[data-notes]'), btn = $('[data-notes-open]');
  if (!notes || !btn) return;
  const toggle = () => {
    const show = notes.hidden;
    notes.hidden = !show; btn.setAttribute('aria-expanded', show);
    btn.textContent = show ? 'Close the release notes' : 'Read the release notes';
    if (show && anim) gsap.from(notes, { clipPath: 'inset(0 0 100% 0)', y: -14, duration: .7, ease: 'power3.out', clearProps: 'clipPath,transform' });
  };
  btn.addEventListener('click', toggle);
  $('.seal')?.addEventListener('click', toggle);

  const days = (Date.now() - (BORN - 4 * 36e5)) / DAY; // UAE midnight, same start as the age clock
  $('[data-mars]').textContent = (days / 686.98).toFixed(1);
  $('[data-jupiter]').textContent = (days / 4332.59).toFixed(1);
  let y = new Date().getUTCFullYear();
  if (Date.now() >= Date.UTC(y, 9, 28) - 4 * 36e5) y++;
  while (new Date(Date.UTC(y, 9, 27)).getUTCDay() !== 5) y++;
  $('[data-next-friday]').textContent = `27 Oct ${y}`;

  const form = $('[data-compare]'), out = $('[data-compare-out]');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(form.elements.dob.value); if (!m) return;
    const t = Date.UTC(+m[1], m[2] - 1, +m[3]), gap = Math.round((t - BORN) / DAY), wd = WEEK[new Date(t).getUTCDay()];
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
  const { $, anim } = PLAY, vote = $('[data-vote]'); if (!vote) return;
  vote.addEventListener('click', () => {
    const on = vote.getAttribute('aria-pressed') !== 'true';
    vote.setAttribute('aria-pressed', on);
    $('[data-vote-msg]').textContent = on ? 'Vote counted. Still disqualified. Worth it.' : 'Vote withdrawn. Bold.';
    if (on && anim) gsap.fromTo('[data-stamp]', { scale: 2.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .45, ease: 'back.out(1.4)' });
  });
})();

/* ---------- passport: tap a country to stamp it ---------- */
(() => {
  const { $, $$, anim, store } = PLAY, count = $('[data-stamp-count]'); if (!count) return;
  const chips = $$('.chipgroup').filter(g => /^(Worked|Visited)$/.test(g.querySelector('p')?.textContent.trim())).flatMap(g => $$('button', g));
  const stamped = new Set(store.get('mbj-stamps', []).filter(id => chips.some(b => b.dataset.id === id)));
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
  const { $, anim, store } = PLAY, form = $('[data-initials]'), body = $('.board tbody'); if (!form || !body) return;
  const place = body.rows.length + 1;
  const addRow = ini => {
    body.querySelector('tr.you')?.remove();
    const tr = body.insertRow(); tr.className = 'you';
    ['0', 'Visited my website. Respectable.', ini].forEach(t => { tr.insertCell().textContent = t; });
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
  const { $ } = PLAY, box = $('[data-yours]'); if (!box) return;
  const upd = () => {
    $('[data-your-time]').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const gap = 4 + new Date().getTimezoneOffset() / 60, h = Math.abs(gap); // UAE is UTC+4 all year
    $('[data-your-gap]').textContent = gap === 0 ? 'Same as mine. Neighbours.' : `${h} hour${h === 1 ? '' : 's'} ${gap > 0 ? 'behind' : 'ahead of'} me`;
  };
  upd(); box.hidden = false; setInterval(upd, 30e3);
})();
