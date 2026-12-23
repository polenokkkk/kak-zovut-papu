// Языковое ядро: имя папы <-> отчество, проверка звучания, примеры из жизни.
// Работает и в браузере, и в сборке (build.mjs), поэтому без DOM и без import.
const Names = (() => {
  const VOWELS = 'аеёиоуыэюя';
  const isV = c => VOWELS.includes(c);
  const low = s => s.toLowerCase();
  const key = s => low(s).replace(/ё/g, 'е');
  const cap = s => s.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join('-');
  const syl = s => [...low(s)].filter(isV).length;

  // ---------- имя папы -> отчество ----------
  const SPECIAL = {
    'Лев': ['Львович', 'Львовна'], 'Павел': ['Павлович', 'Павловна'], 'Пётр': ['Петрович', 'Петровна'],
    'Яков': ['Яковлевич', 'Яковлевна'], 'Михаил': ['Михайлович', 'Михайловна'], 'Георгий': ['Георгиевич', 'Георгиевна'],
    'Клавдий': ['Клавдиевич', 'Клавдиевна'], 'Илья': ['Ильич', 'Ильинична'], 'Лука': ['Лукич', 'Лукинична'],
    'Фома': ['Фомич', 'Фоминична'], 'Кузьма': ['Кузьмич', 'Кузьминична'], 'Данила': ['Данилович', 'Даниловна'],
    'Гаврила': ['Гаврилович', 'Гавриловна'], 'Мустафа': ['Мустафович', 'Мустафовна'], 'Муса': ['Мусаевич', 'Мусаевна'],
    'Иса': ['Исаевич', 'Исаевна'], 'Эмиль': ['Эмильевич', 'Эмильевна'],
  };
  function patronymic(dad) {
    const n = cap(dad.trim());
    if (SPECIAL[n]) return SPECIAL[n];
    const end = (cut, m, f) => { const s = n.slice(0, n.length - cut); return [s + m, s + f]; };
    if (/[ая]$/.test(n)) return end(1, 'ич', 'ична');
    if (/ий$/.test(n)) {
      const [a, b] = low(n).slice(-4, -2);
      return a && b && !isV(a) && !isV(b) && a + b !== 'нт' ? end(1, 'евич', 'евна')   // Дмитриевич, но Иннокентьевич
        : end(2, 'ьевич', 'ьевна');
    }
    if (/[йь]$/.test(n)) return end(1, 'евич', 'евна');
    if (/о$/.test(n)) return end(1, 'ович', 'овна');
    if (/[жшчщц]$/.test(n)) return end(0, 'евич', 'евна');
    if (isV(low(n).slice(-1))) return null;
    return end(0, 'ович', 'овна');
  }

  // ---------- отчество -> имя папы ----------
  const DADS = ('Александр Алексей Анатолий Андрей Антон Аркадий Арсений Артём Артемий Артур Афанасий Богдан Борис Вадим Валентин Валерий ' +
    'Василий Виктор Виталий Влад Владимир Владислав Всеволод Вячеслав Гаврила Геннадий Георгий Герман Глеб Гордей Григорий Давид Данила ' +
    'Даниил Демид Демьян Денис Дмитрий Добрыня Евгений Егор Елисей Ефим Захар Иван Игнат Игнатий Игорь Илья Иннокентий Иосиф Кирилл ' +
    'Клим Константин Кузьма Лазарь Лев Леонид Лука Макар Максим Марат Марк Матвей Мирон Михаил Назар Никита Никифор Николай Олег Осип ' +
    'Павел Пётр Платон Прохор Рафаэль Ринат Родион Роман Ростислав Руслан Рустам Савва Савелий Святослав Семён Сергей Сила Спартак ' +
    'Станислав Степан Тарас Тимофей Тимур Тихон Трофим Фёдор Филипп Фока Фома Эдуард Эльдар Эмиль Эрик Юлий Юрий Яков Ян Ярослав ' +
    'Магомед Муса Иса Ахмед Рашид Рамиль Наиль Ильдар Артак Карен Гор Тигран Ашот Мустафа').split(' ');
  const REV = {};
  const put = (p, dad, extra) => { (REV[key(p)] ||= []).push({ dad, ...extra }); };
  for (const d of DADS) {
    const p = patronymic(d);
    p.forEach(x => put(x, d));
    // Равноправные варианты: Арсеньевич / Арсениевич, Ярославович / Ярославич
    if (/ьевич$/.test(p[0])) p.forEach(x => put(x.replace('ьев', 'иев'), d));
    if (/слав$/.test(d)) { put(d + 'ич', d); put(d + 'на', d); }
  }
  put('Эмилевич', 'Эмиль'); put('Эмилевна', 'Эмиль');
  put('Данилович', 'Данил'); put('Даниловна', 'Данил');
  // Как говорят, но не пишут
  Object.entries({ Саныч: 'Александр', Александрыч: 'Александр', Михалыч: 'Михаил', Палыч: 'Павел', Иваныч: 'Иван', Иванна: 'Иван',
    Сергеич: 'Сергей', Алексеич: 'Алексей', Николаич: 'Николай', Андреич: 'Андрей', Дмитрич: 'Дмитрий', Василич: 'Василий',
    Васильич: 'Василий', Петрович: null, Степаныч: 'Степан', Егорыч: 'Егор', Максимыч: 'Максим', Борисыч: 'Борис' })
    .forEach(([p, d]) => d && put(p, d, { talk: true }));
  Object.entries({ Никитович: 'Никита', Никитовна: 'Никита', Ильевич: 'Илья', Ильинишна: 'Илья', Саввович: 'Савва', Саввовна: 'Савва',
    Лукович: 'Лука', Луковна: 'Лука' }).forEach(([p, d]) => put(p, d, { wrong: true }));

  const LOOKS = /(ович|евич|овна|евна|ична|инична|[а-яё]{2}ич)$/;
  function guess(p) {                       // имени нет в словаре, снимаем суффикс по правилам
    const s = low(p);
    let m;
    if ((m = s.match(/^(.+)(ович|овна)$/))) return m[1];
    if ((m = s.match(/^(.+)[ьи](евич|евна)$/))) return m[1] + 'ий';
    if ((m = s.match(/^(.+)(евич|евна)$/))) return m[1] + (isV(m[1].slice(-1)) ? 'й' : /[жшчщц]$/.test(m[1]) ? '' : 'ь');
    if ((m = s.match(/^(.+)(инична|ична|ич)$/))) return m[1] + 'а';
    return null;
  }
  const isFemale = p => /на$/.test(low(p));

  function findDad(input) {
    const words = (input || '').trim().replace(/[^а-яёА-ЯЁ\s-]/g, '').split(/\s+/).filter(Boolean);
    if (!words.length) return { kind: 'empty' };
    const known = words.find(w => REV[key(w)]);
    if (known) {
      const hits = REV[key(known)];
      const dad = hits[0].dad, pair = patronymic(dad);
      return { kind: 'ok', input: cap(known), dads: [...new Set(hits.map(h => h.dad))], pair,
        right: pair[isFemale(known) ? 1 : 0], talk: !!hits[0].talk, wrong: !!hits[0].wrong };
    }
    const dadName = words.find(w => DADS.some(d => key(d) === key(w)));
    if (dadName) { const dad = DADS.find(d => key(d) === key(dadName)); return { kind: 'already', dad, pair: patronymic(dad) }; }
    const like = words.find(w => LOOKS.test(low(w)) && w.length > 5);
    if (like) { const g = guess(like); if (g && g.length > 1) return { kind: 'ok', input: cap(like), dads: [cap(g)], right: cap(like), unsure: true }; }
    return { kind: 'no', input: words.join(' ') };
  }

  // ---------- имена детей: имя и как зовут домой ----------
  const list = (s, g) => s.trim().split(/\s+/).map(x => { const [name, pet] = x.split(':'); return { name, pet, g }; });
  const KIDS = [
    ...list(`Александр:Саша Михаил:Миша Матвей:Мотя Марк:Марик Артём:Тёма Тимофей:Тима Лев:Лёва Иван:Ваня Максим:Макс Дмитрий:Дима
      Мирон:Мироша Роман:Рома Кирилл:Кирюша Даниил:Даня Алексей:Лёша Фёдор:Федя Егор:Егорка Степан:Стёпа Илья:Илюша Константин:Костя
      Арсений:Сеня Андрей:Андрюша Никита:Никитка Владимир:Вова Сергей:Серёжа Платон:Платоша Николай:Коля Георгий:Гоша Лука:Лукаша
      Семён:Сёма Григорий:Гриша Макар:Макарка Павел:Паша Савелий:Сава Пётр:Петя Глеб:Глебушка Денис:Дениска Захар:Захарка Елисей:Елисейка
      Тихон:Тиша Савва:Саввушка Ярослав:Ярик Руслан:Русик Всеволод:Сева Давид:Давидик Демид:Дёма Богдан:Богдаша Василий:Вася Вадим:Вадик
      Антон:Антоша Евгений:Женя Юрий:Юра Виктор:Витя Олег:Олежка Игорь:Игорёк Гордей:Гордюша Назар:Назарка Герман:Гера Игнат:Игнаша
      Станислав:Стас Владислав:Влад Вячеслав:Слава Святослав:Слава Тимур:Тимка Леонид:Лёня Борис:Боря Артур:Артурчик`, 'm'),
    ...list(`София:Соня Анна:Аня Мария:Маша Ева:Евочка Виктория:Вика Полина:Поля Варвара:Варя Алиса:Алиска Василиса:Вася Александра:Саша
      Елизавета:Лиза Арина:Ариша Ксения:Ксюша Екатерина:Катя Вероника:Ника Милана:Мила Дарья:Даша Анастасия:Настя Кира:Кирочка
      Таисия:Тася Ульяна:Уля Ольга:Оля Мирослава:Мира Вера:Верочка Агата:Агаша Маргарита:Рита Диана:Дианка Елена:Лена Алина:Аля
      Стефания:Стеша Юлия:Юля Евгения:Женя Марина:Маринка Валерия:Лера Злата:Златка Надежда:Надя Любовь:Люба Татьяна:Таня Серафима:Сима
      Яна:Яночка Нина:Ниночка Кристина:Кристинка Ирина:Ира Майя:Маечка Лидия:Лида Наталья:Наташа Эмилия:Миля Светлана:Света
      Ангелина:Геля Алёна:Алёнка Карина:Каринка Ярослава:Яся Ника:Никуша Людмила:Люда`, 'f'),
  ];
  const kid = n => KIDS.find(k => key(k.name) === key(n));
  const genderOf = n => kid(n)?.g || (/[ая]$/.test(low(n)) ? 'f' : 'm');

  // ---------- фамилия под пол ребёнка ----------
  function surnameFor(s, g) {
    const n = cap(s.trim());
    if (g === 'f') return /(ов|ев|ёв|ин|ын)$/.test(n) ? n + 'а' : n.replace(/(с|ц)кий$/, '$1кая');
    return n.replace(/(ов|ев|ёв)а$/, '$1').replace(/(с|ц)кая$/, '$1кий');
  }

  // ---------- проверка звучания ----------
  const DEAF = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
  const deaf = c => DEAF[c] || c;
  const SOFT = { я: 'а', ю: 'у', ё: 'о', е: 'э' };
  const hard = c => SOFT[c] || c;
  const lastSound = s => low(s).replace(/[ьъ]$/, '').slice(-1);
  const tail = s => { let i = 0; const x = [...low(s).replace(/[ьъ]/g, '')].reverse(); while (x[i] && !isV(x[i])) i++; return x.slice(0, i).reverse().join(''); };
  const head = s => { let i = 0; const x = low(s).replace(/[ьъ]/g, ''); while (x[i] && !isV(x[i])) i++; return x.slice(0, i); };
  const same3 = (a, b, n = 3) => key(a).slice(0, n) === key(b).slice(0, n);
  const glue = (a, b) => cap(a.replace(/ь$/, '').slice(0, -1) + low(b));
  const NICE = 'КОТ ДОМ МИР СОН ЛЕС НОС СЫР СОК ЛУК МАК КИТ ПАР ШАР ДАР ЗАЛ БАЛ ГОЛ ТОК ЗУБ ГОД ВЕК МЕЛ МЁД ЛЁД ТИР ПИР СЫН ОСА ЮЛА ИВА ЕДА АУЛ ЭХО КОД ХИТ ТАЗ БУК ДУБ КЕД ПОЛ БОР ЛИС'.split(' ');
  const OOPS = 'ВОР ГАД ЗУД ЖИР РАК ГРОБ БЕС ЛОХ ЗЛО ФУФ БАК ГНИ ВРИ'.split(' ');

  function check({ name, dad, patr, surname, g }) {
    const bad = [], note = [], good = [];
    const a = lastSound(name), b = low(patr)[0];
    const isDad = dad && key(name) === key(dad);

    if (isDad) note.push(`Полный тёзка папы. Дома придётся уточнять, кого из двоих зовут.`);
    const k = name.length < 4 ? 2 : 3;      // у коротких имён, вроде Евы, эхо слышно уже с двух букв
    if (!isDad && same3(name, patr, k)) bad.push(`Имя и отчество начинаются одинаково: «${cap(name.slice(0, k))}…» и ещё раз «${patr.slice(0, k)}…».`);

    if (!isV(a) && !isV(b) && deaf(a) === deaf(b)) bad.push(`${a === b ? `На стыке двойная «${a}»` : `«${a}» и «${b}» на стыке звучат одинаково`}. В быстрой речи выйдет «${glue(name, patr)}».`);
    else if (isV(a) && isV(b) && hard(a) === hard(b)) note.push(`Две одинаковые гласные на стыке сольются: «${glue(name, patr)}». Для русского уха это привычно.`);
    else {
      const pile = tail(name) + head(patr);
      // «Александр Сергеевич» все выговаривают, «Александр Дмитриевич» уже с усилием
      if (Math.min(tail(name).length, 2) + head(patr).length >= 4) bad.push(`${pile.length} ${plural(pile.length, 'согласная', 'согласные', 'согласных')} подряд на стыке: «${pile}». Язык споткнётся.`);
      else good.push(`Стык «${a}» и «${b}» проговаривается без запинки.`);
    }

    const n = syl(name) + syl(patr);
    if (n >= (g === 'f' ? 10 : 8)) bad.push(`До фамилии уже ${n} слогов. Звать полностью будут только в документах.`);
    else good.push(n <= 4 ? `Коротко: ${n} ${plural(n, 'слог', 'слога', 'слогов')} на имя и отчество.` : `${n} ${plural(n, 'слог', 'слога', 'слогов')} на имя и отчество, длина удобная.`);

    const echo = common(name, patr);
    if (echo.length > 1 && !bad.length && !isDad) good.push(`Имя перекликается с отчеством: общие звуки ${echo.map(x => `«${x}»`).join(', ')}.`);

    if (surname) {
      const c = lastSound(patr), d = low(surname)[0];
      if (deaf(c) === deaf(d) || (isV(c) && isV(d) && hard(c) === hard(d))) bad.push(`Отчество кончается на «${c}», фамилия начинается с «${d}». На слух они срастутся.`);
      if (same3(name, surname, 4) || (dad && same3(dad, surname, 4))) bad.push(`Фамилия повторяет имя: «${same3(name, surname, 4) ? name : dad}» и «${surname}».`);
      if (key(name).slice(-3) === key(surname).slice(-3)) bad.push(`Имя рифмуется с фамилией: «${name} ${surname}».`);
      const ini = (surname[0] + name[0] + patr[0]).toUpperCase();
      if (OOPS.includes(ini)) bad.push(`Инициалы в списке складываются в слово «${ini}».`);
      else if (NICE.includes(ini)) note.push(`Инициалы в списке складываются в слово «${ini}».`);
    }
    return { bad, note, good, level: Math.min(bad.length, 2) };
  }
  const common = (name, patr) => {
    const root = low(patr).replace(/(ович|евич|овна|евна|инична|ична|ич)$/, '');
    return [...new Set(low(name))].filter(c => !isV(c) && !'ьъй'.includes(c) && root.includes(c));
  };
  function plural(n, one, few, many) {
    const d = n % 10, h = n % 100;
    return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
  }

  // ---------- где это имя прозвучит ----------
  const LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
    р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: 'ie', ы: 'y', ь: '', э: 'e', ю: 'iu', я: 'ia' };
  const passport = s => [...low(s)].map(c => LAT[c] ?? c).join('').toUpperCase();
  function shout(pet) {                     // тянем ударный слог: «Тёёёма!»
    const x = [...pet], v = x.map((c, i) => isV(low(c)) ? i : -1).filter(i => i >= 0);
    const yo = x.findIndex(c => low(c) === 'ё');
    const i = yo >= 0 ? yo : /(о|е|у)(ч|ш)ка$/.test(pet) ? v[v.length - 3] : v[Math.max(0, v.length - 2)];
    const c = low(x[i]);
    x[i] = x[i] + c + c;
    return x.join('');
  }
  const TALK = { 'Александрович': 'Саныч', 'Михайлович': 'Михалыч', 'Павлович': 'Палыч', 'Львович': 'Львович' };
  function spoken(p) {
    if (TALK[p]) return TALK[p];
    if (/[гкх]ович$/.test(p)) return p.replace(/ович$/, 'ич');
    return p.replace(/ович$/, 'ыч').replace(/иевич$/, 'ич').replace(/евич$/, 'ич');
  }
  function life({ name, patr, surname, g }) {
    const pet = kid(name)?.pet || name;
    return [
      ['Во дворе', `«${shout(pet)}, домой!»`],
      ['В школе', `«${surname ? surname + ' ' : ''}${name}, к доске»`],
      ['На работе', `«${name} ${patr}, подпишите здесь»`],
      ['В гараже лет через сорок', `«${spoken(patr)}, подержи фонарик»`],
      ['В загранпаспорте', `${surname ? passport(surname) + ' ' : ''}${passport(name)}`],
    ];
  }

  // ---------- подбор имён к отчеству ----------
  function suggest(dad, g) {
    const patr = patronymic(dad)[g === 'f' ? 1 : 0], ideal = g === 'f' ? 7 : 6;
    const all = KIDS.filter(k => k.g === g && key(k.name) !== key(dad)).map((k, i) => {
      const c = check({ name: k.name, dad, patr, g });
      // Ближе к началу имена с удобной длиной и с общими согласными: они перекликаются с отчеством
      const echo = common(k.name, patr).length;
      return { name: k.name, patr, bad: c.bad, rank: Math.abs(syl(k.name) + syl(patr) - ideal) * 9 + i - Math.min(echo, 3) * 7 };
    });
    return { patr, easy: all.filter(x => !x.bad.length).sort((x, y) => x.rank - y.rank), hard: all.filter(x => x.bad.length) };
  }

  // Ширина букв Marck Script в сотых долях кегля: размер рукописных слов считается, а не угадывается
  const GLYPH = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя?-';
  const WIDE = [94,81,69,61,74,69,69,96,66,72,72,84,71,88,87,70,75,68,63,78,70,69,74,72,50,90,103,80,91,64,69,113,81,49,37,44,32,47,40,40,57,40,50,50,45,58,70,49,35,48,52,39,74,47,41,46,55,37,64,81,34,45,27,40,55,48,42,20];
  const em = w => [...w].reduce((s, c) => s + (WIDE[GLYPH.indexOf(c)] ?? 50), 6) / 100;

  return { em, patronymic, findDad, check, life, suggest, kid, KIDS, DADS, genderOf, surnameFor, spoken, passport, shout, plural, cap, key, syl, isFemale };
})();
if (typeof module !== 'undefined') module.exports = Names;
