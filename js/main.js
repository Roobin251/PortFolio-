// S. Roobin portfolio — shared script. Each feature checks that its elements exist, so one file serves every page.
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const EMAIL = 'roobinsivan120@gmail.com';
  const THEMES = [['gruvbox', 'gruvbox dark'], ['tokyo', 'tokyo night'], ['dracula', 'dracula'], ['solarized', 'solarized light']];

  // ---- Console greeting for the curious ----
  try {
    console.log('%c hello, fellow dev ', 'background:#b8bb26;color:#1d2021;padding:3px 8px;border-radius:4px;font-weight:bold',
      '\nPlain HTML, CSS and vanilla JS. Press Ctrl+K for the command menu.\nSource: https://github.com/Roobin251/PortFolio-');
  } catch (e) {}

  // ---- Toast ----
  const toastEl = document.getElementById('toast');
  let toastTimer;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  // ---- Theme (editor palettes, remembered between visits) ----
  const themeSel = document.getElementById('theme-select');
  const applyTheme = (name) => {
    root.dataset.theme = name;
    try { localStorage.setItem('theme', name); } catch (e) {}
    if (themeSel) themeSel.value = name;
  };
  if (themeSel) {
    themeSel.value = root.dataset.theme || 'gruvbox';
    themeSel.addEventListener('change', () => applyTheme(themeSel.value));
  }

  // ---- Mobile menu ----
  const menuBtn = document.getElementById('menu-toggle');
  const links = document.getElementById('nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!links.contains(e.target) && !menuBtn.contains(e.target)) {
        links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ---- Scroll reveal ----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ---- Hero terminal: types the commands, then idles on a blinking cursor ----
  const term = document.getElementById('hero-term');
  if (term && !reduceMotion) {
    const rows = [...term.querySelectorAll('.t-line')];
    const caret = document.createElement('span'); caret.className = 'caret';
    const plan = rows.map((row) => {
      const cmd = row.querySelector('.cmd');
      const item = { row, cmd, text: cmd ? cmd.textContent : '' };
      if (cmd) cmd.textContent = '';
      if (!row.classList.contains('idle')) row.classList.add('pending');
      const stale = row.querySelector('.caret'); if (stale) stale.remove();
      return item;
    });
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await sleep(500);
      for (const it of plan) {
        it.row.classList.remove('pending');
        if (it.row.classList.contains('idle')) { it.row.appendChild(caret); break; }
        if (it.cmd) {
          it.row.appendChild(caret);
          for (const ch of it.text) { it.cmd.textContent += ch; await sleep(55); }
          await sleep(350);
        } else { await sleep(300); }
      }
    })();
  }

  // ---- Counters ----
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const run = (el) => {
      const target = parseInt(el.dataset.count, 10), suffix = el.dataset.suffix || '';
      if (reduceMotion) { el.textContent = target + suffix; return; }
      const start = performance.now(), dur = 1200;
      const step = (now) => {
        const t = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  }

  // ---- Particle background (home hero only) ----
  const canvas = document.getElementById('particles-canvas');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d'), hero = canvas.parentElement;
    let w = 0, h = 0, pts = [];
    const mouse = { x: null, y: null };
    const color = () => getComputedStyle(root).getPropertyValue('--accent').trim() || '#b8bb26';
    const size = () => {
      w = canvas.width = hero.offsetWidth; h = canvas.height = hero.offsetHeight;
      pts = Array.from({ length: Math.min(60, Math.floor(w / 22)) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, r: Math.random() * 1.8 + 0.6 }));
    };
    size(); window.addEventListener('resize', size);
    hero.addEventListener('mousemove', (e) => { const b = hero.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; });
    hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = null; });
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      const col = color(); ctx.fillStyle = col; ctx.strokeStyle = col;
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        if (mouse.x !== null) { const dx = p.x - mouse.x, dy = p.y - mouse.y; if (Math.hypot(dx, dy) < 140) { p.x += dx * 0.02; p.y += dy * 0.02; } }
        ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 120) { ctx.globalAlpha = (1 - d / 120) * 0.25; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
      }
      requestAnimationFrame(frame);
    };
    frame();
  }

  // ---- Scroll progress bar + back-to-top ----
  const bar = document.getElementById('progress');
  const toTop = document.getElementById('to-top');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight, y = window.scrollY;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (toTop) toTop.hidden = y < 600;
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // ---- Projects: search, filter, details dialog ----
  const grid = document.getElementById('projects-grid');
  const cards = [...document.querySelectorAll('.project-card')];
  const modal = document.getElementById('project-modal');
  if (grid) {
    const search = document.getElementById('project-search');
    const filters = [...document.querySelectorAll('.filter')];
    const count = document.getElementById('result-count');
    const empty = document.getElementById('projects-empty');
    let kind = 'all';
    const apply = () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach((c) => {
        const hay = c.dataset.name + ' ' + c.dataset.tech.replace(/\|/g, ' ');
        const ok = (kind === 'all' || c.dataset.kind === kind) && (!q || hay.includes(q));
        c.hidden = !ok; if (ok) { shown++; c.classList.add('in'); }
      });
      count.textContent = 'Showing ' + shown + ' of ' + cards.length + ' projects';
      empty.hidden = shown !== 0;
      const url = new URL(window.location);
      q ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
      history.replaceState(null, '', url);
    };
    filters.forEach((b) => b.addEventListener('click', () => {
      kind = b.dataset.filter;
      filters.forEach((x) => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
      apply();
    }));
    search.addEventListener('input', apply);
    document.getElementById('reset-filters').addEventListener('click', () => { search.value = ''; filters[0].click(); search.focus(); });
    document.querySelectorAll('a.chip[data-tech]').forEach((chip) => chip.addEventListener('click', (e) => {
      e.preventDefault(); search.value = chip.dataset.tech; apply();
      window.scrollTo({ top: grid.offsetTop - 200, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    const initial = new URLSearchParams(window.location.search).get('q');
    if (initial) search.value = initial;
    apply();
  }
  if (modal && cards.length) {
    let opener = null;
    cards.forEach((card) => {
      const btn = card.querySelector('.js-details');
      if (!btn) return;
      btn.addEventListener('click', () => {
        opener = btn;
        const meta = card.querySelector('.project-meta').children;
        document.getElementById('modal-title').textContent = card.querySelector('h3').textContent;
        document.getElementById('modal-desc').textContent = card.querySelector('.project-body > p').textContent;
        const m = document.getElementById('modal-meta');
        m.innerHTML = '<span></span><span></span>';
        m.children[0].textContent = meta[0].textContent; m.children[1].textContent = meta[1].textContent;
        document.getElementById('modal-more').innerHTML = card.querySelector('.project-more').innerHTML;
        document.getElementById('modal-tech').innerHTML = [...card.querySelectorAll('.chips .chip')].map((c) => '<span class="chip">' + c.textContent + '</span>').join('');
        modal.showModal();
      });
    });
    const close = () => { modal.close(); if (opener) opener.focus(); };
    document.getElementById('modal-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  }

  // ---- Copy helper (buttons + command menu) ----
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  };
  document.querySelectorAll('.copy-btn').forEach((btn) => btn.addEventListener('click', async () => {
    const label = btn.querySelector('span');
    const ok = await copyText(btn.dataset.copy);
    label.textContent = ok ? 'Copied' : 'Press Ctrl+C'; btn.classList.toggle('done', ok);
    setTimeout(() => { label.textContent = 'Copy'; btn.classList.remove('done'); }, 2000);
  }));

  // ---- Command menu (Ctrl+K, Cmd+K or /) ----
  const pal = document.getElementById('palette');
  if (pal) {
    const input = document.getElementById('pal-input');
    const list = document.getElementById('pal-list');
    const go = (href) => () => { window.location.href = href; };
    const commands = [
      { label: 'Go to home', hint: 'index.html', run: go('index.html') },
      { label: 'Go to about', hint: 'about.html', run: go('about.html') },
      { label: 'Go to projects', hint: 'projects.html', run: go('projects.html') },
      { label: 'Go to experience', hint: 'experience.html', run: go('experience.html') },
      { label: 'Go to contact', hint: 'contact.html', run: go('contact.html') },
      { label: 'Download resume', hint: 'pdf', run: () => { const a = document.createElement('a'); a.href = 'assets/Roobin_S.pdf'; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); toast('Downloading Roobin_S.pdf'); } },
      { label: 'Copy email address', hint: 'clipboard', run: async () => toast((await copyText(EMAIL)) ? 'Copied ' + EMAIL : 'Could not copy. Email: ' + EMAIL) },
      { label: 'Open GitHub', hint: 'github.com', run: () => window.open('https://github.com/Roobin251', '_blank', 'noopener') },
      { label: 'Open LinkedIn', hint: 'linkedin.com', run: () => window.open('https://www.linkedin.com/in/roobin-s-b8ba2528a', '_blank', 'noopener') },
      { label: 'View site source', hint: 'github.com', run: () => window.open('https://github.com/Roobin251/PortFolio-', '_blank', 'noopener') },
      ...THEMES.map(([id, name]) => ({ label: 'Theme: ' + name, hint: 'theme', run: () => { applyTheme(id); toast('Theme set to ' + name); } }))
    ];
    const sudo = { label: 'sudo hire roobin', hint: 'enter', run: () => { toast('[sudo] password accepted. Opening contact page...'); setTimeout(go('contact.html'), 900); } };
    let shown = [], active = 0;

    const render = () => {
      const q = input.value.trim().toLowerCase();
      shown = q.startsWith('sudo') ? [sudo] : commands.filter((c) => q.split(/\s+/).every((w) => c.label.toLowerCase().includes(w)));
      active = Math.min(active, Math.max(shown.length - 1, 0));
      list.innerHTML = '';
      if (!shown.length) { list.innerHTML = '<li class="pal-empty" role="presentation">command not found: ' + q.replace(/[<>&]/g, '') + '</li>'; input.removeAttribute('aria-activedescendant'); return; }
      shown.forEach((c, i) => {
        const li = document.createElement('li');
        li.className = 'pal-item'; li.id = 'pal-' + i; li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === active));
        const a = document.createElement('span'); a.textContent = c.label;
        const b = document.createElement('small'); b.textContent = c.hint;
        li.append(a, b);
        li.addEventListener('click', () => choose(i));
        li.addEventListener('mousemove', () => { if (active !== i) { active = i; mark(); } });
        list.appendChild(li);
      });
      input.setAttribute('aria-activedescendant', 'pal-' + active);
    };
    const mark = () => {
      [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
      input.setAttribute('aria-activedescendant', 'pal-' + active);
      const el = list.children[active]; if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    };
    const choose = (i) => { const c = shown[i]; if (!c) return; pal.close(); c.run(); };
    const open = () => { if (pal.open) return; input.value = ''; active = 0; render(); pal.showModal(); input.focus(); };

    input.addEventListener('input', () => { active = 0; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(shown.length, 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(shown.length, 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    });
    pal.addEventListener('click', (e) => { if (e.target === pal) pal.close(); });
    const btn = document.getElementById('palette-btn');
    if (btn) btn.addEventListener('click', open);
    document.addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
      else if (e.key === '/' && !typing && !document.querySelector('dialog[open]')) { e.preventDefault(); open(); }
    });
  }

  // ---- Contact form: validates, sends by FormSubmit, falls back to the email app ----
  const form = document.querySelector('.contact-form');
  if (form) {
    const status = document.getElementById('form-status');
    const sendBtn = document.getElementById('send-btn');
    const fields = [...form.querySelectorAll('input[name=name], input[name=email], textarea')];
    const check = (f) => {
      const err = f.parentElement.querySelector('.field-error');
      let msg = '';
      if (f.validity.valueMissing) msg = 'This field is required.';
      else if (f.validity.typeMismatch) msg = 'Enter a valid email address.';
      else if (f.validity.tooShort) msg = 'Please write at least ' + f.minLength + ' characters.';
      err.textContent = msg; f.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    fields.forEach((f) => f.addEventListener('blur', () => check(f)));
    fields.forEach((f) => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
    const fallback = (d) => {
      const href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Portfolio message from ' + d.name)
        + '&body=' + encodeURIComponent(d.message + '\n\n— ' + d.name + ' (' + d.email + ')');
      status.className = 'form-status err';
      status.innerHTML = 'Could not send from the site. <a href="' + href + '">Send it from your email app instead</a>.';
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const results = fields.map(check);
      if (results.includes(false)) { fields[results.indexOf(false)].focus(); return; }
      const d = Object.fromEntries(new FormData(form));
      if (d._honey) return;
      sendBtn.disabled = true; sendBtn.textContent = 'Sending…';
      status.className = 'form-status'; status.textContent = '';
      try {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 12000);
        const res = await fetch('https://formsubmit.co/ajax/' + EMAIL, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name: d.name, email: d.email, message: d.message, _subject: 'Portfolio message from ' + d.name, _replyto: d.email, _captcha: 'false', _template: 'table' })
        });
        clearTimeout(t);
        const out = await res.json();
        if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || 'failed');
        status.className = 'form-status ok';
        status.textContent = 'Message sent. I will reply to ' + d.email + '.';
        form.reset(); fields.forEach((f) => f.setAttribute('aria-invalid', 'false'));
      } catch (err) { fallback(d); }
      finally { sendBtn.disabled = false; sendBtn.textContent = 'Send message'; }
    });
  }
});
