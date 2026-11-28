// The Shelf: his perfume collection. One line per bottle: [house, name, ml, photo].
// ml '' = size not given. photo = file name in assets/img/perfume/ (cut-out .webp); '' = drawn bottle until a photo exists.
const SHELF = [
  ['Armani', 'Stronger With You', '100ml', 'armani-stronger-with-you'], ['Armani', 'Stronger With You Absolutely', '100ml', 'armani-stronger-with-you-absolutely'], ['Armani', 'Code', '125ml', 'armani-code'],
  ['Azzaro', 'The Most Wanted', '100ml', 'azzaro-the-most-wanted'], ['Azzaro', 'Chrome', '100ml', 'azzaro-chrome'],
  ['Montblanc', 'Explorer', '50ml', 'montblanc-explorer'], ['Montblanc', 'Explorer Ultra Blue', '100ml', 'montblanc-explorer-ultra-blue'],
  ['Hermès', "Terre d'Hermès", '100ml', 'hermes-terre-d-hermes'], ['Burberry', 'Hero Parfum', '100ml', 'burberry-hero'],
  ['Swiss Arabian', 'Shaghaf Oud Abyad', '100ml', 'swiss-arabian-shaghaf-oud-abyad'], ['Swiss Arabian', 'Incense 01', '', 'swiss-arabian-incense-01'], ['Swiss Arabian', 'Shaghaf Amber Infusion', '', 'swiss-arabian-shaghaf-amber-infusion'],
  ['Al Majed Oud', 'Rasmi Night', '100ml', 'al-majed-oud-rasmi-night'], ['Essential Parfums', 'Nice Bergamote', '100ml', 'essential-parfums-nice-bergamote'],
  ['Lattafa', 'Khamrah', '', 'lattafa-khamrah'], ['Lattafa', 'Hayaati Gold Elixir', '100ml', 'lattafa-hayati'], ['Lattafa', 'Musamam', '', 'lattafa-musamam'], ['Lattafa', 'Dynasty', '', 'lattafa-dynasty'], ['Lattafa', 'Qaed Al Fursan', '', 'lattafa-qaed-al-fursan'],
  ['French Avenue', 'Liquid Brun', '100ml', 'liquid-brun'], ['Le Labo', 'Santal 33', '50ml', 'le-labo-santal-33'], ['Lattafa', 'Oud for Glory', '100ml', 'oud-for-glory'], ['Rayhaan', 'Aquatica', '100ml', 'rayhaan-aquatica'],
  ['French Avenue', 'Aether', '100ml', 'french-avenue-aether'], ['French Avenue', 'Vulcan Feu', '', 'french-avenue-vulcan-feu'],
  ['Afnan', 'Turathi Electric', '100ml', 'afnan-turathi-electric'], ['Afnan', "Supremacy Collector's", '', 'afnan-supremacy-collectors'],
  ['Rasasi', 'Hawas Chrome', '100ml', 'hawas-chrome'], ['Parfums de Marly', 'Castley', '', 'parfums-de-marly-castley'], ['Khadlaj', 'Island', '', 'khadlaj-island'],
  ['Ahmed Al Maghribi', 'Summer Oud', '', 'ahmed-al-maghribi-summer-oud'], ['Ahmed Al Maghribi', 'Kaaf', '', 'ahmed-al-maghribi-kaaf'], ['Ahmed Al Maghribi', 'Thaqaf', '', 'ahmed-al-maghribi-thaqaf'],
  ['Amouage', 'Epic Man', '', 'amouage-epic-man'], ['Cristiano Ronaldo', 'CR7 Legacy', '', 'cr7-legacy'], ['Guy Laroche', 'Drakkar Noir', '', 'drakkar-noir'], ['Paco Rabanne', 'Invictus', '', 'paco-rabanne-invictus'],
  ['Hugo Boss', 'Hugo Man', '', 'hugo-boss-boss-man'], ['Hugo Boss', 'The Scent', '', 'hugo-boss-the-scent'], ['Dior', 'Sauvage', '', 'dior-sauvage'], ['Dior', 'Fahrenheit', '', 'dior-fahrenheit'],
  ['Calvin Klein', 'CK One', '', 'calvin-klein-ck-one'], ['Calvin Klein', 'Euphoria', '', 'calvin-klein-euphoria'], ['Gucci', 'Guilty Eau de Parfum', '', 'gucci-guilty'], ['Joop!', 'Wow!', '', 'joop-wow'],
  ["Penhaligon's", 'Halfeti', '', 'penhaligons-halfeti'], ['Gissah', 'Imperial Valley', '', 'gissah-imperial-valley'], ['Davidoff', 'Adventure', '', 'davidoff-adventure'],
];
console.assert(new Set(SHELF.map(b => b[0] + b[1])).size === SHELF.length, 'shelf: duplicate bottle');

(() => {
  const root = document.querySelector('[data-shelf]'); if (!root) return;
  const $ = s => root.querySelector(s);
  const anim = window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Drawn bottle (only for bottles with no photo yet): a generic flacon, varied by a hash of the name. Not any brand's design.
  const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const GLASS = ['#C8832A', '#1F4FA0', '#CFE0E6', '#E59AA0', '#2F7D5B', '#D9B45A', '#4AA3C8', '#A8322C', '#5B3F8C'];
  const drawn = key => { const h = hash(key), g = GLASS[h % GLASS.length];
    return `<svg viewBox="0 0 60 140" aria-hidden="true" focusable="false"><rect x="19" y="18" width="22" height="20" rx="2" fill="#CAA24B"/><rect x="26" y="37" width="8" height="8" fill="#9aa0a8"/><rect x="9" y="44" width="42" height="92" rx="7" fill="${g}" opacity=".85"/><rect x="13" y="50" width="3.5" height="78" rx="1.75" fill="#fff" opacity=".4"/><rect x="17" y="84" width="26" height="16" rx="1.5" fill="#F4EFE6" opacity=".88"/></svg>`; };
  const art = ([h, n, , p]) => p ? `<img src="assets/img/perfume/${p}.webp" alt="" loading="lazy" decoding="async">` : drawn(h + n);
  // Natural, uneven heights: 50ml bottles sit smaller, the rest vary a little by name so the shelf looks lived-in.
  const scale = ([, n, ml]) => ml === '50ml' ? .8 : ml === '125ml' ? 1 : [.86, .92, .97, 1][hash(n) % 4];

  const wall = $('[data-wall]'), chips = $('[data-chips]'), stageBtl = $('[data-stage-btl]');
  const label = ([h, n, ml]) => [h, n, ml].filter(Boolean).join(', ');
  $('[data-count]').textContent = SHELF.length;
  wall.innerHTML = SHELF.map((b, i) => `<button class="b" type="button" data-i="${i}" data-house="${b[0]}" style="--k:${scale(b)}" aria-label="${label(b)}">${art(b)}</button>`).join('');
  const slots = [...wall.children];

  // house chips dim every other house
  const counts = {}; SHELF.forEach(([h]) => counts[h] = (counts[h] || 0) + 1);
  const houses = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
  chips.innerHTML = [['All', SHELF.length], ...houses.map(h => [h, counts[h]])]
    .map(([h, c], i) => `<button type="button" data-h="${h}" aria-pressed="${i === 0}">${h}<i>${c}</i></button>`).join('');
  let filter = 'All';
  chips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.h;
    chips.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    slots.forEach(s => s.classList.toggle('dim', filter !== 'All' && s.dataset.house !== filter));
  });

  // taking a bottle down: it flies from its slot to the stage and the slot goes ghost
  let cur = -1;
  function show(i, fly = true) {
    const from = slots[i].firstElementChild;
    if (cur > -1) { slots[cur].classList.remove('out'); if (anim) gsap.from(slots[cur], { y: -30, duration: .6, ease: 'bounce.out', clearProps: 'transform' }); }
    cur = i;
    const [h, n, ml] = SHELF[i];
    stageBtl.innerHTML = art(SHELF[i]);
    $('[data-s-house]').textContent = h;
    $('[data-s-name]').textContent = n;
    const m = $('[data-s-ml]'); m.textContent = ml; m.hidden = !ml;
    $('[data-s-no]').textContent = `No. ${i + 1} of ${SHELF.length}`;
    slots[i].classList.add('out');
    const to = stageBtl.firstElementChild, a = from.getBoundingClientRect(), z = to.getBoundingClientRect();
    if (!anim || !fly || !a.height || !z.height) return;
    gsap.fromTo(to, { x: a.left - z.left, y: a.top - z.top, scale: a.height / z.height, rotation: -12, transformOrigin: '0 0' },
      { x: 0, y: 0, scale: 1, rotation: 0, duration: .8, ease: 'power3.inOut' });
    gsap.from(root.querySelectorAll('.stage-txt > p'), { y: 16, opacity: 0, stagger: .06, duration: .5, delay: .25, ease: 'expo.out' });
  }
  wall.addEventListener('click', e => { const b = e.target.closest('.b'); if (b && +b.dataset.i !== cur) show(+b.dataset.i); });

  // "Pick one for me": a light runs along the shelf, slows down and lands. Respects the house filter.
  const pickBtn = $('[data-pick]');
  pickBtn.addEventListener('click', async () => {
    const pool = slots.filter(s => !s.classList.contains('dim') && +s.dataset.i !== cur).map(s => +s.dataset.i);
    if (!pool.length) return;
    const win = pool[Math.floor(Math.random() * pool.length)];
    if (anim && pool.length > 1) {
      pickBtn.disabled = true;
      const steps = 14 + Math.floor(Math.random() * 6);
      for (let k = 0; k < steps; k++) {
        const j = k === steps - 1 ? win : pool[Math.floor(Math.random() * pool.length)];
        slots[j].classList.add('lit');
        await new Promise(r => setTimeout(r, 45 + k * k * 1.6));
        slots[j].classList.remove('lit');
      }
      pickBtn.disabled = false;
    }
    show(win);
  });

  // the stage bottle: drag it, fling it, it springs back; tap it (or Spray) for a puff of mist
  const sprayBtn = $('[data-spray]'), soundBtn = $('[data-sound]');

  // the hiss: white noise through a falling band-pass, made in the browser (no file to load or fail)
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, noise = null, voices = 0, lastHiss = 0, soundOn = true;
  try { soundOn = localStorage.getItem('mbj-sound') !== 'off'; } catch {}
  const setSound = on => {
    soundOn = on; soundBtn.setAttribute('aria-pressed', on); soundBtn.textContent = on ? 'Sound on' : 'Sound off';
    try { localStorage.setItem('mbj-sound', on ? 'on' : 'off'); } catch {}
  };
  function hiss() {
    const now = performance.now();
    if (!soundOn || !AC || voices >= 3 || now - lastHiss < 90) return; // rapid taps: at most 3 at once, 90ms apart
    lastHiss = now;
    try {
      ctx ||= new AC(); // created inside the tap, so iOS allows it
      if (ctx.state === 'suspended') ctx.resume();
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
        const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const t = ctx.currentTime, src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = noise; src.playbackRate.value = .9 + Math.random() * .2;
      hp.type = 'highpass'; hp.frequency.value = 2500;
      bp.type = 'bandpass'; bp.Q.value = .8; bp.frequency.setValueAtTime(7000, t); bp.frequency.exponentialRampToValueAtTime(4200, t + .4);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .45);
      src.connect(hp).connect(bp).connect(g).connect(ctx.destination);
      voices++; src.onended = () => { voices--; src.disconnect(); g.disconnect(); };
      src.start(t); src.stop(t + .5);
    } catch {}
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  soundBtn.hidden = !AC;
  soundBtn.addEventListener('click', () => setSound(!soundOn));
  setSound(soundOn);

  function spray() {
    if (cur < 0) return;
    hiss();
    if (!anim) return; // reduced motion: the sound only, no flying mist
    const box = $('.stage-pod'), r = stageBtl.getBoundingClientRect(), pr = box.getBoundingClientRect();
    const x = r.left - pr.left + r.width * .55, y = r.top - pr.top + r.height * .05;
    gsap.fromTo(stageBtl, { rotation: 0 }, { rotation: -6, yoyo: true, repeat: 1, duration: .08 });
    if (box.querySelectorAll('.mist').length > 60) return; // rapid taps: the mist stays a cloud, not a leak
    for (let k = 0; k < 28; k++) {
      const p = document.createElement('span'); p.className = 'mist'; box.append(p);
      gsap.set(p, { x, y, scale: .4 });
      gsap.to(p, { duration: 1.4 + Math.random(), physics2D: { velocity: 120 + Math.random() * 200, angle: -75 + Math.random() * 50, gravity: 40, friction: .06 },
        scale: 2.5 + Math.random() * 3, opacity: 0, ease: 'power1.in', onComplete: () => p.remove() });
    }
  }
  sprayBtn.hidden = !(anim && window.Physics2DPlugin) && !AC;
  sprayBtn.addEventListener('click', spray);
  if (anim && window.Draggable && window.Physics2DPlugin) {
    gsap.registerPlugin(Draggable, Physics2DPlugin);
    Draggable.create(stageBtl, {
      type: 'x,y', zIndexBoost: false, minimumMovement: 6,
      onDrag() { gsap.set(this.target, { rotation: gsap.utils.clamp(-40, 40, this.x * .25) }); },
      onRelease() { gsap.to(this.target, { x: 0, y: 0, rotation: 0, duration: 1.2, ease: 'elastic.out(1,.35)' }); },
      onClick: spray,
    });
  }

  // first view: one bottle already on the stage; the shelf stocks itself as it scrolls in
  show(Math.floor(Math.random() * SHELF.length), false);
  if (anim && window.ScrollTrigger) gsap.from(slots, { y: -90, opacity: 0, duration: .9, ease: 'bounce.out', clearProps: 'all', stagger: { each: .018, from: 'random' }, scrollTrigger: { trigger: wall, start: 'top 85%', once: true } });
})();
