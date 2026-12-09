/* ORA site 2.2, shared by every page. Each part runs only where its elements exist.
   The solutions are data: a new solution is a new entry in SOLUTIONS.
   status 'Available' or 'In development'; art picks the drawing ('hub', or leave it out). */
var SOLUTIONS = [
  { id: 'oikos', name: 'OIKOS', by: 'by ORA', kind: 'Building intelligence', status: 'Available', art: 'hub',
    tagline: 'Your whole building, under one system.',
    summary: 'OIKOS is not an app. It runs and manages the whole building as one system, installed on site: energy, water, heating, lights, security and access. The screens are windows onto it, and the building keeps running when the internet is down.',
    lines: ['Runs the building', 'Manages its accounts', 'Secures its boundaries', 'Repairs its faults'],
    highlights: ['Ask OIKOS, by voice or text', 'Self-healing, under safeguards', 'A watch across systems', 'Recovery after an outage', 'The owner approves', 'A screen for each place'],
    pillars: [['Flexible', 'OIKOS models itself on each building and on the needs of each person in it. Nobody bends to suit OIKOS.'], ['Open', 'Works with the devices already installed, from many makers.'], ['Local', 'Lives in the building, on its own small computer, and keeps the data there.'], ['Self-healing with AI, under safeguards', 'Known faults are recovered automatically, and AI finds the cause of the rest and prepares the fix. Every AI repair is checked and approved before it is applied, so the building never changes its own rules unsupervised.', 'wide']],
    figures: [['252', 'Devices'], ['2,505', 'Entities'], ['180', 'Automations running']],
    figuresNote: 'Counted on the live reference building on 22 November 2026. The whole system runs on a ten-year-old dual-core PC, at about 17% of its processor.',
    capsLead: 'Among other things, OIKOS does the following. <b>It is flexible:</b> OIKOS models itself on your needs, rather than asking you to bend to suit it.',
    capabilities: [
      ['Ask OIKOS', 'A button on every screen to ask the building in plain words. OIKOS reads the building before every answer and acts only through a few safe actions, each confirmed.'],
      ['Voice', 'Ask by voice from a phone and OIKOS answers aloud. Speech is recognised and spoken on the building\'s own computer, not in the cloud.'],
      ['Safeguards', 'Sensitive actions, such as the alarm, are never done by voice or text alone. OIKOS asks, and only the owner\'s approval on the phone lets them through.'],
      ['A watch across systems', 'Each system has its own watch, and a supervision above them connects causes across systems, so three alarms with one cause arrive as one event.'],
      ['Recovery after an outage', 'When the internet comes back, OIKOS reconnects the cloud devices, replays the automations the outage made it miss, and sends one summary instead of a flood of alerts.'],
      ['Care desk', 'What OIKOS cannot do itself is handed to ORA\'s care desk as a ticket, followed on the phone and in the building\'s log.'],
      ['A screen for each place', 'The TV, the kitchen tablet, the phone, a wall view for the desk and the car\'s screen: one system, seen wherever it is needed.'],
      ['The day at a glance', 'A 24-hour clock face of the building: the supply each quarter hour, the solar harvest, the battery\'s charge, the boilers\' hours and movement.'],
      ['Energy', 'Grid, generator, solar and battery shown as one live flow, with every meter and bill kept in a ledger that a reading can never overwrite.'],
      ['Heating', 'Boilers and fuel tanks in usable litres, a forecast of when to switch tanks and reorder, the season\'s fuel and cost, and a fault checklist built from the building\'s own data.'],
      ['Water', 'The tank\'s volume modelled and checked against float sensors, with pumps and transfers counted in litres.'],
      ['Lights and comfort', 'Lights by rules: dusk to dawn, presence, evening lights with the grid, and a lived-in pattern when the owners are away.']],
    pace: { figures: [['127', 'Changes in 26 days'], ['16', 'In a single day']],
            text: 'OIKOS improves every day. In the 26 days to 21 November 2026, 127 changes were made, tested and recorded on the live reference building, as many as 16 in a single day.' },
    film: { id: 'nS1wqL8aRi8', poster: 'files/oikos_film_poster.jpg', length: '4:38' },
    flyer: { href: 'files/OIKOS_by_ORA_Flyer.pdf', name: 'OIKOS_by_ORA_Flyer.pdf' },
    note: 'Built on open-source software and Linux, and proven every day on a live reference building.',
    cta: 'Ask about OIKOS' }
];
{
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inArtifact = () => typeof window.claude !== 'undefined';
  const canEmbed = () => !inArtifact() && /^https?:$/.test(location.protocol);
  const base = document.documentElement.dataset.base || '';

  // ── 1. ORA Solutions: the feature card and the detail view, from SOLUTIONS
  const art = kind => kind === 'hub'
    ? '<svg class="art" viewBox="0 0 440 340" role="img" aria-label="Energy, water, climate, security and access connected to OIKOS, in the building">'
      + '<path class="roof" d="M40 150 L220 30 L400 150 V320 H40 Z"/><path class="lk" d="M220 200 L90 130 M220 200 L350 130 M220 200 L80 280 M220 200 L360 280 M220 200 L220 80"/>'
      + '<path class="fl" d="M90 130 L220 200"/><path class="fl" style="animation-delay:-.8s" d="M350 130 L220 200"/><path class="fl" style="animation-delay:-1.6s" d="M80 280 L220 200"/><path class="fl" style="animation-delay:-2.4s" d="M360 280 L220 200"/><path class="fl" style="animation-delay:-1.2s" d="M220 80 L220 200"/>'
      + '<circle class="nd" cx="90" cy="130" r="8"/><text x="90" y="112">ENERGY</text><circle class="nd" cx="350" cy="130" r="8"/><text x="350" y="112">WATER</text>'
      + '<circle class="nd" cx="220" cy="80" r="8"/><text x="220" y="62">CLIMATE</text><circle class="nd" cx="80" cy="280" r="8"/><text x="80" y="306">SECURITY</text>'
      + '<circle class="nd" cx="360" cy="280" r="8"/><text x="360" y="306">ACCESS</text><circle class="hubring" cx="220" cy="200" r="26"/><circle class="hub" cx="220" cy="200" r="26"/>'
      + '<text class="h" x="220" y="204">OIKOS</text><text x="220" y="334">LIVES IN THE BUILDING · RUNS WITHOUT THE INTERNET</text></svg>'
    : '<svg class="art" viewBox="0 0 440 340" role="img" aria-label="An ORA solution"><path class="roof" d="M40 150 L220 30 L400 150 V320 H40 Z"/><circle class="hub" cx="220" cy="200" r="26"/></svg>';
  const figures = list => '<div class="figs">' + list.map(f => '<div><b>' + esc(f[0]) + '</b><span class="mono">' + esc(f[1]) + '</span></div>').join('') + '</div>';
  const film = f => '<a class="film" href="https://youtu.be/' + f.id + '" target="_blank" rel="noopener" data-video="' + f.id + '" aria-label="Play the OIKOS film, ' + esc(f.length) + '">'
    + '<img src="' + base + f.poster + '" alt="" loading="lazy" decoding="async" width="1280" height="720"><span class="play"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg></i></span>'
    + '<span class="meta mono"><span>The film</span><span>' + esc(f.length) + '</span></span></a>';
  const title = s => esc(s.name) + (s.by ? ' <small>' + esc(s.by) + '</small>' : '');

  const card = s => '<article class="feature rv" aria-label="' + esc(s.name + ', ' + s.kind) + '">'
    + '<div class="thumb">' + art(s.art) + '</div><div class="body"><span class="mono stat">' + esc(s.status) + ' · ' + esc(s.kind) + '</span>'
    + '<div class="ttl">' + title(s) + '</div>'
    + (s.tagline ? '<p class="tagline">' + esc(s.tagline) + '</p>' : '')
    + '<p class="sum">' + esc(s.summary) + '</p>'
    + (s.highlights ? '<div class="hl">' + s.highlights.map(h => '<span>' + esc(h) + '</span>').join('') + '</div>' : '')
    + (s.figures ? figures(s.figures) : '')
    + '<div class="acts"><button type="button" class="btn" data-open="' + s.id + '">Details <span class="arr">→</span></button>'
    + (s.film ? '<a class="btn ghost" href="#film">Watch the film</a>' : '')
    + (s.flyer ? '<a class="btn ghost js-flyer" href="' + base + s.flyer.href + '" download="' + s.flyer.name + '">Flyer (PDF)</a>' : '') + '</div></div></article>';

  const detail = s => '<div class="dh mono"><span>ORA Solutions · ' + esc(s.kind) + '</span><button class="x" type="button" aria-label="Close" data-close>×</button></div>'
    + '<div class="db"><div class="side"><div class="sol-art">' + art(s.art) + '</div>'
    + (s.film ? film(s.film) : '')
    + (s.figures ? '<div class="figbox">' + figures(s.figures) + (s.figuresNote ? '<p>' + esc(s.figuresNote) + '</p>' : '') + '</div>' : '')
    + (s.pace ? '<div class="pace">' + figures(s.pace.figures) + '<p>' + esc(s.pace.text) + '</p></div>' : '')
    + '</div><div class="spec"><span class="mono stat">' + esc(s.status) + '</span><h3 class="ttl">' + title(s) + '</h3>'
    + (s.tagline ? '<p class="tagline">' + esc(s.tagline) + '</p>' : '')
    + '<p class="sum">' + esc(s.summary) + '</p>'
    + (s.lines ? '<div class="four">' + s.lines.map(l => '<span>' + esc(l) + '</span>').join('') + '</div>' : '')
    + (s.pillars ? '<div class="pillars">' + s.pillars.map(p => '<div' + (p[2] ? ' class="' + p[2] + '"' : '') + '><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + '</span></div>').join('') + '</div>' : '')
    + (s.note ? '<p class="sum" style="font-size:15px">' + esc(s.note) + '</p>' : '')
    + '<div class="acts"><a class="btn" href="#contact" data-close>' + esc(s.cta || 'Ask about ' + s.name) + ' <span class="arr">→</span></a>'
    + (s.flyer ? '<a class="btn ghost js-flyer" href="' + base + s.flyer.href + '" download="' + s.flyer.name + '">Download the flyer (PDF)</a>' : '') + '</div></div></div>'
    + (s.capabilities ? '<div class="caps-wrap"><span class="mono">What ' + esc(s.name) + ' does, among other things</span>' + (s.capsLead ? '<p class="caps-lead">' + s.capsLead + '</p>' : '')
      + '<div class="caps">' + s.capabilities.map((c, n) => '<div><i>' + String(n + 1).padStart(2, '0') + '</i><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></div>').join('') + '</div></div>' : '');

  if ($('#sols')) $('#sols').innerHTML = SOLUTIONS.map(card).join('')
    + '<div class="slot"><span class="mono">Further ORA Solutions</span><b>In development</b><span>New solutions will appear here as they are released.</span></div>';

  const dialog = $('#dlg');
  const openSolution = id => {
    const solution = SOLUTIONS.find(s => s.id === id);
    if (!solution || !dialog) return;
    dialog.innerHTML = detail(solution);
    dialog.setAttribute('aria-label', solution.name);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  document.addEventListener('click', event => {
    const opener = event.target.closest('[data-open]');
    if (opener) openSolution(opener.dataset.open);
    const closer = event.target.closest('[data-close]');
    if (closer) {
      closer.closest('dialog')?.close();
      const target = closer.matches('a[href^="#"]') && document.getElementById(closer.getAttribute('href').slice(1));
      if (target) { event.preventDefault(); requestAnimationFrame(() => target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })); }
    }
    if (event.target.matches('dialog.dlg')) event.target.close();
    const builderLink = event.target.closest('[data-builder]');
    if (builderLink) { event.preventDefault(); openBuilder(); }
  });
  const builder = $('#builder');
  function openBuilder() { if (!builder) return; builder.showModal(); builder.scrollTop = 0; }
  if (SOLUTIONS.some(s => s.id === location.hash.slice(1))) openSolution(location.hash.slice(1));
  if (location.hash === '#builder') openBuilder();
  addEventListener('hashchange', () => { if (location.hash === '#builder' && builder && !builder.open) openBuilder(); });

  // ── 2. the film: a poster with a play button. The player loads only when pressed, and only on a web host,
  //       because YouTube refuses a player that sends no referrer (error 153). Elsewhere the link opens YouTube.
  document.addEventListener('click', event => {
    const link = event.target.closest('a.film[data-video]');
    if (!link || !canEmbed()) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video + '?rel=0&modestbranding=1&autoplay=1';
    frame.title = 'OIKOS by ORA, the film';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    const box = document.createElement('div');
    box.className = 'film';
    box.append(frame);
    link.replaceWith(box);
  });

  // ── 3. the flyer: a plain download on a web host; inside a claude.ai artifact, through the viewer's save prompt
  let toastBox = null, toastTimer = 0;
  const toast = text => {
    if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toast'; toastBox.setAttribute('role', 'status'); document.body.append(toastBox); }
    toastBox.textContent = text; toastBox.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastBox.classList.remove('on'), 2600);
  };
  document.addEventListener('click', async event => {
    const link = event.target.closest('a.js-flyer');
    if (!link || !inArtifact()) return;
    event.preventDefault();
    try {
      const [downloads, blob] = await Promise.all([window.claude.use('downloads'), fetch(link.getAttribute('href')).then(r => { if (!r.ok) throw new Error('missing'); return r.blob(); })]);
      if (!downloads) { toast('Downloads are not available in this view.'); return; }
      await downloads.save({ filename: link.getAttribute('download') || 'OIKOS_by_ORA_Flyer.pdf', data: blob });
      toast('Flyer saved');
    } catch (error) {
      if (!error || error.code !== 'declined') toast('The flyer could not be saved here.');
    }
  });

  // ── 4. the header: border on scroll, the phone menu, the section in view
  const header = $('#top'), menu = $('.menu');
  addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });
  const setMenu = open => { header.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  $('#nav').addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
  const links = Object.fromEntries($$('nav.main a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting || !links[entry.target.id]) return;
    Object.values(links).forEach(a => a.classList.remove('on'));
    links[entry.target.id].classList.add('on');
  }), { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(links).forEach(id => { const section = document.getElementById(id); if (section) spy.observe(section); });

  // ── 5. the floor plan: a unit's card and its outline on the plan light up together
  const light = (unit, on) => $$('.fplan .hot').forEach(h => h.classList.toggle('on', on && h.dataset.unit === unit));
  $$('.ucard').forEach(c => {
    ['mouseenter', 'focus'].forEach(type => c.addEventListener(type, () => light(c.dataset.unit, true)));
    ['mouseleave', 'blur'].forEach(type => c.addEventListener(type, () => light(c.dataset.unit, false)));
  });

  // ── 6. motion: the hero lines, the reveals, and three drawings that play once when they come into view
  if (!reduce) {
    $$('.hero,.page-hero').forEach(el => el.classList.add('anim'));
    const scrollDriven = CSS.supports('animation-timeline: view()');
    if (!scrollDriven) {
      const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('pre'); reveal.unobserve(entry.target);
      }), { rootMargin: '0px 0px -8% 0px' });
      $$('.rv').forEach(el => { if (el.getBoundingClientRect().top > innerHeight * .92) { el.classList.add('pre'); reveal.observe(el); } });
    }
    const once = (el, add, remove) => {
      if (!el) return;
      if (remove) el.classList.add(remove);
      const watcher = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        if (remove) el.classList.remove(remove);
        if (add) el.classList.add(add);
        watcher.disconnect();
      }, { threshold: .35 });
      watcher.observe(el);
    };
    once($('#track'), '', 'pre');
    once($('#drive'), '', 'pre');
    once($('#mark'), 'anim', '');
  }

  // ── 7. copy the address
  const out = $('#copied'), address = $('#addr');
  if ($('#copy')) $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      out.textContent = 'Copied'; out.className = 'mono copied';
      setTimeout(() => { out.textContent = ''; }, 2200);
    } catch (error) {
      const range = document.createRange(); range.selectNodeContents(address);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      out.textContent = 'Selected, press copy'; out.className = 'mono';
    }
  });
}

// ── 8. plans: a marker or an "Enlarge the plan" button opens the picture at full size
{
  const zoom = document.getElementById('zoom');
  if (zoom) document.addEventListener('click', event => {
    const opener = event.target.closest('[data-zoom]');
    if (!opener) return;
    const picture = document.getElementById('zoom-picture');
    const base = document.documentElement.dataset.base || '';
    picture.src = base + opener.dataset.zoom;
    picture.alt = 'Plan: ' + opener.dataset.zoomTitle;
    document.getElementById('zoom-title').textContent = opener.dataset.zoomTitle;
    zoom.showModal();
    zoom.scrollTop = 0;
  });
}
