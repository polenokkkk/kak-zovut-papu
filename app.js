(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const goal = g => window.ym && window.METRIKA && ym(window.METRIKA, 'reachGoal', g);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));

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
      show(res);
      dad.classList.remove('swing'); void dad.offsetWidth; dad.classList.add('swing');
      const back = $('.hang.back'); if (back) { back.classList.remove('swing'); void back.offsetWidth; back.classList.add('swing'); }
      $('.who', res).focus({ preventScroll: true });
      const f = $('#kid-dad'); if (f && !r.unsure) { f.value = r.dads[0]; f.dispatchEvent(new Event('input', { bubbles: true })); }
      goal('dad_found');
    });
    input.addEventListener('input', () => { hint.textContent = ''; input.removeAttribute('aria-invalid'); });
    $('.again', dad).addEventListener('click', () => { show(form); input.value = ''; input.focus(); });
    $('.share', dad).addEventListener('click', async e => {
      const text = `Сайт по отчеству определил, что моего папу зовут ${$('.who', res).textContent}. Проверь своего:`;
      const url = location.origin + location.pathname, b = e.currentTarget;
      goal('share');
      try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (x) { if (x.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = 'Ссылка скопирована'; }
      catch { b.textContent = 'Скопируй адрес страницы'; }
      setTimeout(() => { b.textContent = 'Отправить другу'; }, 2200);
    });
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
