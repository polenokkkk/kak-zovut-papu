(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const goal = g => window.ym && window.METRIKA && ym(window.METRIKA, 'reachGoal', g);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));

  // ---------- картинка для отправки ----------
  const SWADDLE = '#cbe1ec', INK = '#1b2fa3', DEEP = '#131d5c', CLOTH = '#f2a24a';
  async function picture({ top, big, note, ask, dot }) {
    await Promise.all(['400 100px "Marck Script"', '800 60px "Sofia Sans"', '600 40px "Sofia Sans"'].map(f => document.fonts.load(f, 'Папа'))).catch(() => {});
    const S = 1080, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = S;
    const print = (t, y, size, weight, color) => {
      do { x.font = `${weight} ${size}px "Sofia Sans", Arial, sans-serif`; } while (x.measureText(t).width > 800 && --size > 20);
      x.fillStyle = color; x.fillText(t, S / 2, y);
    };
    x.fillStyle = SWADDLE; x.fillRect(0, 0, S, S);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    // завязка и бирка с пробитым отверстием
    const L = 90, T = 150, R = 990, B = 850, K = 60;
    x.beginPath(); x.moveTo(L + K, T); x.lineTo(R - K, T); x.lineTo(R, T + K); x.lineTo(R, B); x.lineTo(L, B); x.lineTo(L, T + K); x.closePath();
    x.save(); x.shadowColor = '#131d5c40'; x.shadowBlur = 40; x.shadowOffsetY = 22; x.fillStyle = CLOTH; x.fill(); x.restore();
    x.fillStyle = SWADDLE; x.beginPath(); x.arc(S / 2, T + 62, 24, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 16; x.lineCap = 'round';
    x.beginPath(); x.moveTo(S / 2, T + 62); x.bezierCurveTo(500, 120, 440, 60, 410, -20); x.moveTo(S / 2, T + 62); x.bezierCurveTo(580, 120, 640, 60, 670, -20); x.stroke();
    print(top, 320, 50, 600, DEEP);
    // рукописные строки: самый крупный кегль, при котором всё влезает
    let size = Math.min(300, 390 / big.length);
    x.font = `400 ${size}px "Marck Script", cursive`;
    size *= Math.min(1, 800 / Math.max(...big.map(t => x.measureText(t).width)));
    x.font = `400 ${size}px "Marck Script", cursive`; x.fillStyle = INK;
    const step = size * .98, start = 560 - step * (big.length - 1) / 2 + size * .26;
    big.forEach((t, i) => x.fillText(t, S / 2, start + i * step));
    print(note, 800, 44, 700, dot || DEEP);
    print(ask, 936, 56, 800, DEEP);
    print((location.host + location.pathname.replace(/[^/]*$/, '')).replace(/\/$/, ''), 1006, 34, 600, INK);
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('no blob')), 'image/png'));
  }
  let card, cardUrl = '';
  async function openCard(data, text, url) {
    const file = new File([await picture(data)], 'papa.png', { type: 'image/png' });
    if (!card) {
      card = el('dialog', null, 'card'); card.setAttribute('aria-label', 'Картинка для отправки');
      card.append(el('img'), el('button', 'Отправить', 'btn go'), el('a', 'Сохранить картинку', 'btn save'), el('button', 'Скопировать ссылку', 'btn quiet copy'), el('button', 'Закрыть', 'close'));
      card.addEventListener('click', e => { if (e.target === card) card.close(); });
      $('.close', card).onclick = () => card.close();
      document.body.append(card);
    }
    URL.revokeObjectURL(cardUrl); cardUrl = URL.createObjectURL(file);
    const go = $('.go', card), save = $('.save', card), copy = $('.copy', card);
    Object.assign($('img', card), { src: cardUrl, width: 1080, height: 1080, alt: [data.top, ...data.big, data.note].join(' ') });
    const files = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    go.hidden = !files; save.classList.toggle('quiet', files);
    save.href = cardUrl; save.download = 'papa.png';
    save.onclick = () => goal('card_saved');
    go.onclick = async () => { try { await navigator.share({ files: [file], text: `${text} ${url}` }); goal('card_sent'); } catch { /* человек закрыл окно отправки */ } };
    copy.textContent = 'Скопировать ссылку';
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(`${text} ${url}`); copy.textContent = 'Ссылка скопирована'; }
      catch { copy.textContent = 'Скопируй адрес страницы'; }
    };
    card.showModal();
  }

  // ---------- шутка: отчество -> папа ----------
  const dad = $('#dad');
  if (dad) {
    const form = $('form', dad), input = $('#patr'), hint = $('#patr-hint'), think = $('.think', dad), res = $('.found', dad);
    const show = part => { form.hidden = part !== form; think.hidden = part !== think; res.hidden = part !== res; };
    const cut = p => (p.toLowerCase().match(/(ович|евич|овна|евна|инична|ична|ич|ыч|на)$/) || [''])[0];

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const r = Names.findDad(input.value);
      if (r.kind !== 'ok') {
        hint.textContent = r.kind === 'empty' ? 'Впиши отчество, например Никитич.'
          : r.kind === 'already' ? `${r.dad} уже имя папы, так нечестно. Отчество будет ${r.pair[0]} или ${r.pair[1]}.`
          : `«${r.input}» на отчество не похоже. Нужно слово на «-вич», «-ич», «-вна» или «-ична».`;
        input.setAttribute('aria-invalid', 'true'); input.focus();
        return;
      }
      hint.textContent = ''; input.removeAttribute('aria-invalid');
      show(think);
      for (const t of ['Поднимаем архивы…', 'Опрашиваем бабушек…', `Отнимаем «-${cut(r.input)}»…`]) { think.textContent = t; await wait(620); }

      $('.who', res).textContent = r.dads[0];
      $('.who', res).style.setProperty('--em', Names.em(r.dads[0]));
      $('.how', res).textContent = r.unsure ? 'Имя редкое, для верности спроси у мамы.'
        : r.dads.length > 1 ? `Или ${r.dads.slice(1).join(', ')}: отчество у них одинаковое.`
        : r.wrong ? `Но по норме пишется «${r.right}».`
        : r.talk ? `А в паспорте ты ${r.right}.`
        : 'Точность сто процентов. Можно не переспрашивать.';
      const own = [...document.querySelectorAll('.dads a')].find(a => $('b', a).textContent === r.dads[0]), more = $('.more', res);
      more.hidden = !own;
      if (own) { more.firstChild.href = own.getAttribute('href'); more.firstChild.textContent = 'Какие имена подходят к этому отчеству'; }
      show(res);
      dad.classList.remove('swing'); void dad.offsetWidth; dad.classList.add('swing');
      const back = $('.hang.back'); if (back) { back.classList.remove('swing'); void back.offsetWidth; back.classList.add('swing'); }
      $('.who', res).focus({ preventScroll: true });
      const f = $('#kid-dad'); if (f && !r.unsure) { f.value = r.dads[0]; f.dispatchEvent(new Event('input', { bubbles: true })); }
      goal('dad_found');
    });
    input.addEventListener('input', () => { hint.textContent = ''; input.removeAttribute('aria-invalid'); });
    $('.again', dad).addEventListener('click', () => { show(form); input.value = ''; input.focus(); });
    $('.share', dad).addEventListener('click', () => {
      const who = $('.who', res).textContent;
      goal('share_friend');
      openCard({ top: 'Моего папу зовут', big: [who], note: 'Сайт угадал по отчеству', ask: 'А как зовут твоего?' },
        `Сайт по отчеству определил, что моего папу зовут ${who}. Проверь своего:`, location.origin + location.pathname);
    });
  }

  // ---------- отчество от имени ----------
  const mk = $('#mk');
  if (mk) {
    const made = $('.made'), make = () => {
      const n = Names.cap((mk.value.trim().split(/\s+/)[0] || '')), p = /^[А-ЯЁ][а-яё-]+$/.test(n) && Names.patronymic(n);
      made.style.setProperty('--em', p ? Math.max(...p.map(Names.em)) : 5);
      made.querySelectorAll('dd').forEach((d, i) => { d.textContent = p ? p[i] : '…'; });
    };
    mk.addEventListener('input', make);
    mk.form.addEventListener('submit', e => { e.preventDefault(); mk.blur(); });
    make();
  }

  // ---------- польза: имя + отчество + фамилия ----------
  const kid = $('#kid');
  if (!kid) return;
  const f = { name: $('#kid-name'), dad: $('#kid-dad'), sur: $('#kid-sur') };
  const out = $('#kid-out'), full = $('.full', out), verdict = $('.verdict', out), why = $('.why', out), life = $('.life', out);
  const TITLE = ['Звучит легко', 'Есть запинка', 'Запинок несколько'];
  let picked = false, say = '';

  function dadPair() {
    const raw = f.dad.value.trim();
    if (!raw) return null;
    const r = Names.findDad(raw);
    if (r.kind === 'already') return { dad: r.dad, pair: r.pair };
    if (r.kind === 'ok') return { dad: r.dads[0], pair: r.pair || Names.patronymic(r.dads[0]) };   // вписали отчество вместо имени
    const n = Names.cap(raw.split(/\s+/)[0]);
    const pair = /^[А-ЯЁ][а-яё-]+$/.test(n) && Names.patronymic(n);
    return pair ? { dad: n, pair } : null;
  }
  function draw() {
    const name = Names.cap((f.name.value.trim().split(/\s+/)[0] || '').replace(/[^а-яёА-ЯЁ-]/g, ''));
    const d = dadPair();
    if (!picked && name) $(`[name=g][value=${Names.genderOf(name)}]`).checked = true;
    const g = $('[name=g]:checked').value;
    out.classList.toggle('blank', !(name && d));
    if (!(name && d)) { full.textContent = name || 'Имя и папа'; verdict.lastElementChild.textContent = 'Впишите имя ребёнка и имя папы'; why.replaceChildren(); life.replaceChildren(); out.dataset.level = ''; say = ''; return; }
    const patr = d.pair[g === 'f' ? 1 : 0];
    const sur = f.sur.value.trim() ? Names.surnameFor(f.sur.value.replace(/[^а-яёА-ЯЁ-]/g, ''), g) : '';
    const data = { name, dad: d.dad, patr, surname: sur, g };
    const c = Names.check(data);
    say = [name, patr, sur].filter(Boolean).join(' ');
    full.style.setProperty('--em', Math.max(...[name, patr, sur].map(Names.em)));
    full.replaceChildren(...[name, patr, sur].filter(Boolean).flatMap(w => [el('span', w), ' ']));
    out.dataset.level = c.level;
    verdict.lastElementChild.textContent = TITLE[c.level];
    why.replaceChildren(...[...c.bad, ...c.note, ...c.good].map(t => el('li', t)));
    life.replaceChildren(...Names.life(data).flatMap(([k, v]) => [el('dt', k), el('dd', v)]));
  }
  $('.send', out).addEventListener('click', () => {
    if (!say) return;
    goal('share_family');
    openCard({ top: 'Как звучит имя', big: say.split(' '), note: verdict.lastElementChild.textContent, dot: out.dataset.level === '0' ? '#0b6b45' : '#6d260a', ask: 'А вы как назовёте?' },
      `${say}. Как вам? Проверить своё имя:`, location.origin + location.pathname);
  });
  let first = true;
  kid.addEventListener('input', e => { if (e.target.name === 'g') picked = true; if (e.target === f.name) picked = false; draw(); if (e.isTrusted && first) { first = false; goal('name_checked'); } });
  kid.addEventListener('submit', e => { e.preventDefault(); out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); });

  const talk = $('.listen', out);
  if (!('speechSynthesis' in window)) talk.hidden = true;
  else talk.addEventListener('click', () => {
    if (!say) return;
    const ru = speechSynthesis.getVoices().find(v => /^ru/i.test(v.lang));
    if (!ru && speechSynthesis.getVoices().length) { talk.textContent = 'На устройстве нет русского голоса'; return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(say); u.lang = 'ru-RU'; if (ru) u.voice = ru; u.rate = .92;
    speechSynthesis.speak(u);
    goal('listen');
  });

  document.querySelectorAll('[data-name]').forEach(a => a.addEventListener('click', () => {
    f.name.value = a.dataset.name; picked = false; draw(); goal('name_picked');
  }));
  draw();
})();
