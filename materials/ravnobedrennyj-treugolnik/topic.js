// Тема «Равнобедренный треугольник», 7 класс. Часть темы для тренажёра и раздатки:
// CONFIG, GEN_VERSION, TYPES, CATS, SECTIONS, KINDS_V1, WORDS_V1, PRINT.
// Доска (BOARD, buildSteps, boardExample, LIVE) описана отдельно: здесь нет обращений
// к её функциям и полям, поэтому фрагмент можно ставить перед любым вариантом доски.
// Обозначения темы: AB = AC — боковые стороны, BC — основание, A — вершина;
// углы при основании B и C равны.

// ================= Параметры: учитель может поменять их за минуту =================
const CONFIG = {
  board: {
    previewDelay: 2600,   // превью на сайте: пауза между шагами, мс
    // Три показа, которые работают на тему: устные углы, диктант по всем видам заданий
    // и «верно — неверно» на ловушках. Остальные показы ядра теме не нужны.
    shows: ['warmup', 'dictation', 'truefalse'],
  },
  print: {
    // Короткий набор для 7 класса: кодовое слово (основная раздатка), билет на выход
    // и самостоятельная. Бланк ОГЭ в 7 классе не нужен, поэтому OGE_V1 не объявляем.
    formats: ['word', 'exit', 'test'],
    variants: 25,         // сколько вариантов печатать по умолчанию
    traps: 2,             // сколько ответов-ловушек на задание в таблице букв
    space: false,         // шесть задач с текстом помещаются на A4 без сетки под решение
  },
  home: {
    round: 10,            // заданий в тренировке
    points: [10, 15, 20], // очки за задание в трёх разделах: углы, стороны, медиана и признак
    hintPenalty: 3,       // штраф за подсказку
    maxMultiplier: 3,     // множитель за серию: +1 за каждые 3 задания подряд без ошибок
  },
};
// Версия генератора — первая часть номера варианта «1-4817». Изменил генератор или состав
// заданий раздатки — увеличь версию и оставь старую ветку, пока на неё есть напечатанные листы.
const GEN_VERSION = 1;

// ================= Общие помощники =================
const bad = (cat, msg) => ({ cat, msg });
const degN = n => `${n}°`;
const cmN = n => `${n} см`;
const isoStatement = (task, answer) => `${TYPES[task.type].ask(task)}<p class="tf">Ответ: ${answer}</p>`;

// Ловушки — только правдоподобные числа: положительные, целые и не совпадающие с ответом.
function trapAngles(vals, ans) {
  const seen = new Set([ans]), out = [];
  for (const v of vals) {
    if (!Number.isInteger(v) || v <= 0 || v >= 180 || seen.has(v)) continue;
    seen.add(v);
    out.push({ key: String(v), html: degN(v) });
  }
  return out;
}
function trapLengths(vals, ans) {
  const seen = new Set([ans]), out = [];
  for (const v of vals) {
    if (!Number.isInteger(v) || v <= 0 || seen.has(v)) continue;
    seen.add(v);
    out.push({ key: String(v), html: cmN(v) });
  }
  return out;
}

// ================= Типы заданий =================
// input: num — число (в тренажёре {n, d}), choice — кнопки options.
// gen(rnd) — задание из зерна, bad(t) — вырожденные случаи, text(t) — условие,
// ans(t) — ответ, ok(t) — объяснение верного, wrong(t, x) — {cat, msg} с вычислением,
// hints(t) — две подсказки, traps(t) — ловушки на типичных ошибках.
const TYPES = {
  // 1. Углы при основании по углу при вершине: (180° − ∠A) : 2.
  baseAngles: {
    input: 'num', title: 'Углы при основании', oral: true,
    gen: rnd => {
      let top;
      do top = int(rnd, 20, 140) & ~1; while (top === 60);
      return { top };
    },
    bad: t => !Number.isInteger(t.top) || t.top < 20 || t.top > 140 || t.top % 2 !== 0 || t.top === 60,
    text: () => '∠B',
    ask: t => `В треугольнике ABC стороны AB и AC равны. ∠A = ${t.top}°. Найди ∠B.`,
    sheet: t => TYPES.baseAngles.ask(t),
    statement: isoStatement,
    ans: t => Q((180 - t.top) / 2),
    answer: t => `∠B = ∠C = ${degN((180 - t.top) / 2)}`,
    ok: t => `Сумма углов треугольника 180°, а углы при основании равны: (180° − ${t.top}°) : 2 = ${degN((180 - t.top) / 2)}.`,
    wrong(t, x) {
      const a = (180 - t.top) / 2;
      if (qeq(x, Q(180 - t.top))) return bad('nohalf', `Ты нашёл сумму двух углов при основании: 180° − ${t.top}° = ${degN(180 - t.top)}, но не разделил её на 2. ∠B = ∠C = ${degN(a)}.`);
      if (qeq(x, Q(t.top))) return bad('onebase', `Угол при основании не равен углу при вершине. Углы при основании равны между собой: (180° − ${t.top}°) : 2 = ${degN(a)}.`);
      if (qeq(x, Q(90 - t.top))) return bad('right90', `Ты вычел угол при вершине из 90°, но 90° — сумма острых углов только прямоугольного треугольника. Здесь сумма всех углов 180°: (180° − ${t.top}°) : 2 = ${degN(a)}.`);
      return bad('calc', TYPES.baseAngles.ok(t));
    },
    keyHTML: t => degN((180 - t.top) / 2),
    traps: t => trapAngles([180 - t.top, t.top, 90 - t.top], (180 - t.top) / 2),
    hints: t => ['Сумма углов треугольника равна 180°.', `Сначала вычти угол при вершине: 180° − ${t.top}°.`],
  },

  // 2. Угол при вершине по углу при основании: 180° − 2·∠B.
  vertexAngle: {
    input: 'num', title: 'Угол при вершине', oral: true,
    gen: rnd => {
      let ang;
      do ang = int(rnd, 20, 80); while (ang === 60);
      return { ang };
    },
    bad: t => !Number.isInteger(t.ang) || t.ang < 20 || t.ang > 80 || t.ang === 60,
    text: () => '∠A',
    ask: t => `В треугольнике ABC стороны AB и AC равны. ∠B = ${t.ang}°. Найди ∠A.`,
    sheet: t => TYPES.vertexAngle.ask(t),
    statement: isoStatement,
    ans: t => Q(180 - 2 * t.ang),
    answer: t => `∠A = ${degN(180 - 2 * t.ang)}`,
    ok: t => `Углы при основании равны, их два: 180° − 2 · ${t.ang}° = ${degN(180 - 2 * t.ang)}.`,
    wrong(t, x) {
      const top = 180 - 2 * t.ang;
      if (qeq(x, Q(180 - t.ang))) return bad('onebase', `Ты вычел только один угол при основании: 180° − ${t.ang}° = ${degN(180 - t.ang)}. Но углов при основании два, поэтому вычитаем 2 · ${t.ang}°: ∠A = ${degN(top)}.`);
      if (qeq(x, Q(90 - t.ang))) return bad('right90', `Ты считал, что сумма острых углов равна 90°, но это верно только для прямоугольного треугольника. Сумма всех углов 180°: ∠A = ${degN(top)}.`);
      if (qeq(x, Q(2 * t.ang))) return bad('twobase', `Ты нашёл сумму двух углов при основании: 2 · ${t.ang}° = ${degN(2 * t.ang)}. Угол при вершине — это остаток до 180°: ∠A = ${degN(top)}.`);
      return bad('calc', TYPES.vertexAngle.ok(t));
    },
    keyHTML: t => degN(180 - 2 * t.ang),
    traps: t => trapAngles([180 - t.ang, 90 - t.ang, 2 * t.ang], 180 - 2 * t.ang),
    hints: t => ['Углы при основании равны, поэтому их два.', `Вычти из 180° два угла по ${t.ang}°.`],
  },

  // 3. Боковая сторона по периметру и основанию: (P − BC) : 2.
  lateralByP: {
    input: 'num', title: 'Боковая сторона по периметру', oral: true,
    gen: rnd => {
      const base = 2 * int(rnd, 3, 12);          // 6…24, чётное
      let side;
      do side = int(rnd, 6, 24); while (side === base || 2 * side <= base);
      return { P: 2 * side + base, base };
    },
    bad: t => {
      const side = (t.P - t.base) / 2;
      return !Number.isInteger(side) || side <= 0 || side === t.base || 2 * side <= t.base;
    },
    text: () => 'AB',
    ask: t => `В треугольнике ABC стороны AB и AC равны. Периметр ${t.P} см, основание BC равно ${t.base} см. Найди AB.`,
    sheet: t => TYPES.lateralByP.ask(t),
    statement: isoStatement,
    ans: t => Q((t.P - t.base) / 2),
    answer: t => `AB = AC = ${cmN((t.P - t.base) / 2)}`,
    ok: t => `Боковых сторон две, они равны. На них вместе приходится ${t.P} − ${t.base} = ${t.P - t.base} (см), поэтому ${t.P - t.base} : 2 = ${cmN((t.P - t.base) / 2)}.`,
    wrong(t, x) {
      const a = (t.P - t.base) / 2;
      if (qeq(x, Q(t.P - t.base))) return bad('nohalf', `Ты нашёл сумму двух боковых сторон: ${t.P} − ${t.base} = ${t.P - t.base} (см), но не разделил её на 2. Одна боковая сторона: ${cmN(a)}.`);
      if (qeq(x, Q(t.P / 2))) return bad('side', `Ты разделил периметр пополам, но половина периметра — это боковая сторона плюс половина основания. Сначала вычти основание: ${t.P} − ${t.base} = ${t.P - t.base}, затем раздели на 2: ${cmN(a)}.`);
      if (qeq(x, Q(t.P - 2 * t.base))) return bad('side', `Ты вычел основание дважды: ${t.P} − 2 · ${t.base} = ${t.P - 2 * t.base}. Основание в периметре одно, поэтому ${t.P} − ${t.base} = ${t.P - t.base}, а боковая сторона — ${cmN(a)}.`);
      return bad('calc', TYPES.lateralByP.ok(t));
    },
    keyHTML: t => cmN((t.P - t.base) / 2),
    traps: t => trapLengths([t.P - t.base, t.P / 2, t.P - 2 * t.base], (t.P - t.base) / 2),
    hints: t => ['Периметр — это две боковые стороны и основание.', `Вычти основание из периметра: ${t.P} − ${t.base}.`],
  },

  // 4. Основание по периметру и боковой стороне: P − 2·AB.
  baseByP: {
    input: 'num', title: 'Основание по периметру', oral: true,
    gen: rnd => {
      const side = int(rnd, 6, 24);
      let base;
      do base = 2 * int(rnd, 3, 12); while (base === side || base >= 2 * side);
      return { P: 2 * side + base, side };
    },
    bad: t => {
      const base = t.P - 2 * t.side;
      return !Number.isInteger(base) || base <= 0 || base === t.side || base >= 2 * t.side;
    },
    text: () => 'BC',
    ask: t => `В треугольнике ABC стороны AB и AC равны. Периметр ${t.P} см, сторона AB равна ${t.side} см. Найди BC.`,
    sheet: t => TYPES.baseByP.ask(t),
    statement: isoStatement,
    ans: t => Q(t.P - 2 * t.side),
    answer: t => `BC = ${cmN(t.P - 2 * t.side)}`,
    ok: t => `Две боковые стороны дают 2 · ${t.side} = ${2 * t.side} (см). Основание: ${t.P} − ${2 * t.side} = ${cmN(t.P - 2 * t.side)}.`,
    wrong(t, x) {
      const b = t.P - 2 * t.side;
      if (qeq(x, Q(t.P - t.side))) return bad('side', `Ты вычел только одну боковую сторону: ${t.P} − ${t.side} = ${t.P - t.side}. Боковых сторон две, поэтому ${t.P} − 2 · ${t.side} = ${cmN(b)}.`);
      if (qeq(x, Q(2 * t.side))) return bad('side', `Ты нашёл сумму двух боковых сторон: 2 · ${t.side} = ${2 * t.side}. Это не основание; основание — остаток периметра: ${cmN(b)}.`);
      if (qeq(x, Q(t.P / 2 - t.side))) return bad('side', `Ты нашёл половину основания: ${t.P} : 2 − ${t.side} = ${t.P / 2 - t.side}. Основание вдвое больше: ${cmN(b)}.`);
      return bad('calc', TYPES.baseByP.ok(t));
    },
    keyHTML: t => cmN(t.P - 2 * t.side),
    traps: t => trapLengths([t.P - t.side, 2 * t.side, t.P / 2 - t.side], t.P - 2 * t.side),
    hints: t => ['В периметре две одинаковые боковые стороны.', `Вычти из периметра 2 · ${t.side}.`],
  },

  // 5. Медиана к основанию — ещё высота и биссектриса: ∠BAM = 90° − ∠B.
  medianAngle: {
    input: 'num', title: 'Угол с медианой к основанию', oral: true,
    gen: rnd => {
      let ang;
      do ang = int(rnd, 20, 80); while (ang === 60);
      return { ang };
    },
    bad: t => !Number.isInteger(t.ang) || t.ang < 20 || t.ang > 80 || t.ang === 60,
    text: () => '∠BAM',
    ask: t => `В треугольнике ABC стороны AB и AC равны. ∠B = ${t.ang}°. AM — медиана к BC. Найди ∠BAM.`,
    sheet: t => TYPES.medianAngle.ask(t),
    statement: isoStatement,
    ans: t => Q(90 - t.ang),
    answer: t => `∠BAM = ${degN(90 - t.ang)}`,
    ok: t => `Медиана к основанию равнобедренного треугольника — ещё высота и биссектриса. Поэтому ∠AMB = 90°, а ∠ABM = ∠B = ${t.ang}°. В прямоугольном треугольнике ABM: ∠BAM = 90° − ${t.ang}° = ${degN(90 - t.ang)}.`,
    wrong(t, x) {
      const top = 180 - 2 * t.ang, a = 90 - t.ang;
      if (qeq(x, Q(top))) return bad('median', `Ты взял весь угол при вершине A: ∠A = ${degN(top)}. Медиана к основанию — биссектриса, она делит его пополам: ${degN(top)} : 2 = ${degN(a)}.`);
      if (qeq(x, Q(t.ang))) return bad('median', `Ты назвал угол при основании B, но он равен ${degN(t.ang)}. Медиана AM образует с основанием прямой угол, поэтому в треугольнике ABM: ∠BAM = 90° − ${t.ang}° = ${degN(a)}.`);
      return bad('calc', TYPES.medianAngle.ok(t));
    },
    keyHTML: t => degN(90 - t.ang),
    traps: t => trapAngles([180 - 2 * t.ang, t.ang], 90 - t.ang),
    hints: t => ['Медиана к основанию равнобедренного треугольника — это ещё высота и биссектриса.', 'В прямоугольном треугольнике ABM острые углы дают в сумме 90°.'],
  },

  // 6. Признак по углам: два равных угла — треугольник равнобедренный.
  criterion: {
    input: 'choice', title: 'Признак равнобедренности по углам',
    options: [['yes', 'да'], ['no', 'нет']],
    gen: rnd => {
      if (rnd() < 0.5) {
        let base;
        do base = int(rnd, 25, 70); while (base === 60);
        return { a: base, b: 180 - 2 * base, c: base };
      }
      const a = int(rnd, 25, 85), b = int(rnd, 25, 85);
      return { a, b, c: 180 - a - b };
    },
    bad: t => {
      const { a, b, c } = t;
      return a < 20 || b < 20 || c < 20 || a + b + c !== 180 || (a === b && b === c);
    },
    text: t => {
      const [x, y, z] = [t.a, t.b, t.c].sort((p, q) => p - q);
      return `Углы треугольника равны ${x}°, ${y}° и ${z}°. Является ли этот треугольник равнобедренным?`;
    },
    ask: t => TYPES.criterion.text(t),
    sheet: t => TYPES.criterion.text(t),
    statement(t, answer) {
      const angles = [t.a, t.b, t.c].sort((a, b) => a - b).map(degN);
      return `Треугольник с углами ${angles.join(', ')} ${answer === 'да' ? 'равнобедренный' : 'не равнобедренный'}.`;
    },
    ans: t => (t.a === t.b || t.b === t.c || t.a === t.c) ? 'yes' : 'no',
    answer: t => TYPES.criterion.ans(t) === 'yes' ? 'да' : 'нет',
    ok: t => {
      const iso = TYPES.criterion.ans(t) === 'yes';
      const [x, y, z] = [t.a, t.b, t.c].sort((p, q) => p - q);
      if (iso) {
        const pair = x === y ? `${x}° и ${y}°` : y === z ? `${y}° и ${z}°` : `${x}° и ${z}°`;
        return `Углы ${pair} равны, значит, равны и стороны, лежащие против них. Треугольник равнобедренный.`;
      }
      return `Среди углов ${x}°, ${y}° и ${z}° нет равных, поэтому нет и равных сторон. Треугольник не равнобедренный.`;
    },
    wrong(t, v) {
      const iso = TYPES.criterion.ans(t) === 'yes';
      const [x, y, z] = [t.a, t.b, t.c].sort((p, q) => p - q);
      if (v === 'no' && iso) {
        const pair = x === y ? `${x}° и ${y}°` : y === z ? `${y}° и ${z}°` : `${x}° и ${z}°`;
        return bad('criterion', `Углы ${pair} равны. По признаку равнобедренного треугольника против равных углов лежат равные стороны, значит, треугольник равнобедренный.`);
      }
      if (v === 'yes' && !iso) {
        return bad('criterion', `Углы ${x}°, ${y}° и ${z}° все разные (их сумма 180°). Равных углов нет — нет и равных сторон, треугольник не равнобедренный.`);
      }
      return bad('calc', TYPES.criterion.ok(t));
    },
    key: t => TYPES.criterion.ans(t),
    keyHTML: t => TYPES.criterion.ans(t) === 'yes' ? 'да' : 'нет',
    traps: t => [{ key: TYPES.criterion.ans(t) === 'yes' ? 'no' : 'yes', html: TYPES.criterion.ans(t) === 'yes' ? 'нет' : 'да' }],
    hints: t => ['Сравни углы: у равнобедренного треугольника два угла равны.', 'Проверь, есть ли среди трёх углов два одинаковых.'],
  },
};

// Типы ошибок для блока «Над чем поработать»: [название, совет]
const CATS = {
  nohalf: ['Не разделил на 2', 'Два угла при основании равны, поэтому (180° − угол при вершине) и (периметр − основание) делят на 2.'],
  onebase: ['Один угол вместо двух', 'В равнобедренном треугольнике два равных угла при основании; в сумме углов учитывают оба.'],
  twobase: ['Сумма двух углов при основании', 'Угол при вершине — это остаток до 180° после вычитания двух углов при основании.'],
  right90: ['Свойство прямоугольного треугольника', '90° — сумма острых углов только прямоугольного треугольника; здесь сумма всех углов 180°.'],
  side: ['Основание и боковая сторона', 'В периметре две боковые стороны и одно основание; вычитай нужную сторону и не путай их.'],
  median: ['Медиана к основанию', 'Медиана к основанию равнобедренного треугольника — ещё высота и биссектриса: она делит угол при вершине пополам и образует с основанием прямой угол.'],
  criterion: ['Признак равнобедренности по углам', 'Если два угла треугольника равны, то равны и стороны против них — треугольник равнобедренный.'],
  calc: ['Вычисления', 'Проверь арифметику: сложение, вычитание и деление на 2.'],
};

// Разделы тренажёра: ссылка ?mode=home&level=N сразу открывает раздел N.
const SECTIONS = [
  { title: 'Углы', text: 'Найди угол при основании или при вершине.', types: ['baseAngles', 'vertexAngle'], ex: () => '∠A = 40° → ∠B = ?' },
  { title: 'Стороны и периметр', text: 'Вычисли основание или боковую сторону.', types: ['lateralByP', 'baseByP'], ex: () => 'P = 30 см, BC = 8 см → AB = ?' },
  { title: 'Медиана и признак', text: 'Найди угол с медианой или проверь признак по углам.', types: ['medianAngle', 'criterion'], ex: () => '∠B = 70° → ∠BAM = ?', exText: true },
];

// ================= Раздатка =================
// Состав варианта: шесть заданий — по одному на каждый тип. Ответы в варианте различны
// (ядро перегенерирует задание при совпадении), выбор по признаку — один на вариант.
const KINDS_V1 = [['baseAngles'], ['vertexAngle'], ['lateralByP'], ['baseByP'], ['medianAngle'], ['criterion']];
// Слова для самопроверки: столько букв, сколько заданий; буквы не повторяются.
const WORDS_V1 = ['КОМПАС', 'ГЛОБУС', 'ПОДВИГ', 'КАРТОН', 'БАРСУК', 'ЛИСТОК'];
const PRINT = {
  instr: 'Запиши ответы числами без единиц, а в последнем задании — «да» или «нет». Найди каждый ответ в таблице букв, чтобы собрать слово.',
  about: 'В каждом варианте 6 заданий: углы при основании и при вершине, боковая сторона и основание по периметру, угол с медианой к основанию, признак равнобедренности по углам. Верные ответы складываются в слово.',
  testInstr: 'Реши задания, записывая ответ после каждого. В задании о равнобедренности ответь «да» или «нет».',
};

// Фрагмент доски темы «Равнобедренный треугольник» (7 класс). Только доска: ядро core/ даёт
// LIVE-управление (мышь, касание, клавиатура, сброс, повтор, reduced-motion), GEO — чертёж.
// Не зависит от упражнений и CONFIG. Свои функции — с префиксом iso. Вставить в topic.js вместо
// заготовочного блока «На доске» (boardExample … BOARD).
// Обозначения — как в справке и задачах: вершина A, основание BC, боковые AB и AC, середина основания M.

// Пример для показа: random = false — исходная форма, true — «Другие числа» (другая форма, old — прошлая).
function boardExample(random, old) {
  if (!random) return { w: 170, h: 200 };
  const rnd = mulberry32((Math.random() * 4294967296) >>> 0);
  let w, h;
  do { w = int(rnd, 110, 240); h = int(rnd, 120, 250); }
  while (Math.abs(w - (old.w || 0)) < 20 && Math.abs(h - (old.h || 0)) < 20);
  return { w, h };
}

// Живая модель: основание BC горизонтально, вершина A над ним. w — половина основания, h — высота,
// dx — сдвиг вершины с оси (dx = 0 → AB = AC, равнобедренный). fold — доля наложения половин (0…1).
// seg — что проведено из A на шаге «медиана/высота/биссектриса», lat — показывать ли медиану к боковой.
const LIVE = {
  model: e => ({ w: e.w, h: e.h, dx: 0, fold: 0, seg: 'all', lat: true }),
  fix(m) {
    m.w = GEO.clamp(m.w, ISO.wMin, ISO.wMax);
    m.h = GEO.clamp(m.h, ISO.hMin, ISO.hMax);
    m.dx = Math.abs(m.dx) < 0.5 ? 0 : GEO.clamp(m.dx, ISO.dxMin, ISO.dxMax);
    m.fold = GEO.clamp(m.fold, 0, 1);
  },
  // вырожденные положения (слишком плоский или вытянутый треугольник) откатываются ядром
  ok: m => { const P = isoPts(m); return GEO.fine([P.A, P.B, P.C], { side: 40, angle: 12 }); },
};

// ================= Геометрия и чертёж (свои функции, префикс iso) =================
const ISO = { cx: 490, baseY: 330, wMin: 70, wMax: 320, hMin: 60, hMax: 260, dxMin: -200, dxMax: 200 };

// Точки фигуры. A — вершина, B и C — концы основания, M — середина BC (медиана), H — основание высоты
// (BC горизонтальна), D — основание биссектрисы угла A (теорема: BD/DC = AB/AC), N — середина боковой AB.
function isoPts(m) {
  const { cx, baseY } = ISO;
  const A = GEO.pt(cx + m.dx, baseY - m.h), B = GEO.pt(cx - m.w, baseY), C = GEO.pt(cx + m.w, baseY);
  const M = GEO.mid(B, C), H = GEO.pt(A.x, baseY);
  const ab = GEO.dist(A, B), ac = GEO.dist(A, C);
  const D = GEO.pt(B.x + (C.x - B.x) * ab / (ab + ac), baseY);
  const N = GEO.mid(A, B);
  return { A, B, C, M, H, D, N, ab, ac };
}
// Величины углов: третью считаем как 180° минус две другие — сумма на доске всегда точна.
function isoAngles(m) {
  const P = isoPts(m);
  const b = Math.round(GEO.angleAt(P.B, P.A, P.C)), c = Math.round(GEO.angleAt(P.C, P.A, P.B));
  return { b, c, a: 180 - b - c };
}
// Равносторонний: вершина на оси и высота = w·√3 (все стороны равны).
function isoIsEq(m) { return m.dx === 0 && Math.abs(m.h - m.w * Math.sqrt(3)) < 1e-6; }
// Подпись вершины A стоит сбоку, чтобы на большой высоте оставить место для заголовка.
function isoFrame(m, o = {}) {
  const P = isoPts(m), cen = GEO.centroid([P.A, P.B, P.C]);
  let s = GEO.poly([P.A, P.B, P.C], 'g-fig');
  if (o.ticks !== false) s += GEO.ticks(P.A, P.B, 1) + GEO.ticks(P.A, P.C, 1);
  if (o.labels !== false) s += GEO.text(GEO.pt(P.A.x + 45, P.A.y - 5), 'A', 'g-vl') +
    GEO.vertex(P.B, 'B', cen) + GEO.vertex(P.C, 'C', cen);
  return s;
}
// Углы при основании B и C: одинаковые дужки (равенство) и величины.
function isoBaseAngles(m, o = {}) {
  const P = isoPts(m), an = isoAngles(m);
  let s = '';
  if (o.arcs !== false) s += GEO.arcs(P.B, P.A, P.C, 1, 26) + GEO.arcs(P.C, P.A, P.B, 1, 26);
  if (o.vals !== false) s += GEO.angleText(P.B, P.A, P.C, an.b + '°', 0, 'g-num') + GEO.angleText(P.C, P.A, P.B, an.c + '°', 0, 'g-num');
  return s;
}
function isoApexAngle(m) {
  const P = isoPts(m);
  return GEO.angleText(P.A, P.B, P.C, isoAngles(m).a + '°', 0, 'g-num');
}
// Отрезок из A к основанию. В равнобедренном (dx = 0) медиана, высота и биссектриса — один отрезок AM;
// kind выбирает отметки: медиана — равные половины основания, высота — прямой угол, биссектриса — равные
// половины угла A. 'all' — все отметки на одном отрезке.
function isoSegment(m, kind) {
  const P = isoPts(m), show = k => kind === 'all' || kind === k;
  const cls = kind === 'height' ? 'g-dash' : kind === 'bisector' ? 'g-thin' : 'g-hl';
  let s = GEO.seg(P.A, P.M, cls) + GEO.dot(P.M, 'g-pt', 6);
  if (show('median')) s += GEO.ticks(P.B, P.M, 2) + GEO.ticks(P.M, P.C, 2) + GEO.text(GEO.pt(P.M.x, ISO.baseY + 36), 'M', 'g-vl');
  if (show('height')) s += GEO.right(P.M, P.A, P.C, 22);
  if (show('bisector')) s += GEO.arcs(P.A, P.B, P.M, 1, 30) + GEO.arcs(P.A, P.M, P.C, 1, 30);
  return s;
}
// Нарушение условия: вершина не на оси — медиана AM, высота AH и биссектриса AD расходятся.
// На оси (dx = 0) все три совпадают: видна только одна точка основания M.
function isoThree(m) {
  if (Math.abs(m.dx) < 0.5) return isoSegment(m, 'all');
  const P = isoPts(m);
  let s = GEO.seg(P.A, P.M, 'g-hl') + GEO.seg(P.A, P.H, 'g-dash') + GEO.seg(P.A, P.D, 'g-thin');
  const end = m.dx < 0 ? P.B : P.C;
  if (Math.abs(m.dx) > m.w) s += GEO.seg(end, P.H, 'g-dash');
  s += GEO.right(P.H, P.A, GEO.pt(P.H.x - Math.sign(m.dx), P.H.y), 20) +
    GEO.ticks(P.B, P.M, 2) + GEO.ticks(P.M, P.C, 2);
  s += GEO.arcs(P.A, P.B, P.D, 1, 30) + GEO.arcs(P.A, P.D, P.C, 1, 30);
  // Даже при небольшом сдвиге видно, какой букве соответствует каждая точка.
  const sign = Math.sign(m.dx);
  const xD = sign > 0 ? Math.max(P.D.x, P.M.x + 34) : Math.min(P.D.x, P.M.x - 34);
  const xH = sign > 0 ? Math.max(P.H.x, xD + 34) : Math.min(P.H.x, xD - 34);
  for (const [name, point, x] of [['M', P.M, P.M.x], ['D', P.D, xD], ['H', P.H, xH]]) {
    s += GEO.dot(point, 'g-pt', 6) + GEO.seg(point, GEO.pt(x, ISO.baseY + 17), 'g-thin') +
      GEO.text(GEO.pt(x, ISO.baseY + 37), name, 'g-vl');
  }
  return s;
}
// Наложение половин: правая половина AMC едет к левой AMB (fold 0→1), ось AM — линия сгиба.
function isoFold(m) {
  const P = isoPts(m), Cf = GEO.lerp(P.C, P.B, m.fold);
  return GEO.seg(P.A, P.M, 'g-hl') + GEO.poly([P.A, P.M, Cf], 'g-fig b');
}
// Медиана к боковой стороне: CN к середине N отрезка AB. В общем случае не совпадает с высотой и биссектрисой,
// но в равностороннем треугольнике совпадает и она — добавляем отметки прямого угла и равных полууглов.
function isoLateral(m) {
  const P = isoPts(m), cen = GEO.centroid([P.A, P.B, P.C]);
  let s = GEO.seg(P.A, P.M, 'g-hl') + GEO.ticks(P.B, P.M, 2) + GEO.ticks(P.M, P.C, 2) +
    GEO.text(GEO.pt(P.M.x, ISO.baseY + 36), 'M', 'g-vl');
  if (m.lat) {
    s += GEO.seg(P.C, P.N, 'g-dash') + GEO.ticks(P.A, P.N, 2) + GEO.ticks(P.N, P.B, 2) +
      GEO.dot(P.N, 'g-pt', 6) + GEO.vertex(P.N, 'N', cen);
    if (isoIsEq(m)) s += GEO.right(P.N, P.C, P.B, 18) + GEO.arcs(P.C, P.A, P.N, 1, 28) + GEO.arcs(P.C, P.N, P.B, 1, 28);
  }
  return s;
}
// Равносторонний: все стороны равны (штрихи на всех трёх), все углы 60°.
function isoEquilateral(m) {
  const P = isoPts(m), eq = isoIsEq(m);
  let s = isoFrame(m) + isoBaseAngles(m, { arcs: eq });
  if (eq) s += GEO.ticks(P.B, P.C, 1) + isoApexAngle(m);
  return s;
}

// ================= Шаги доски =================
// q — вопрос классу, a — ответ, note — подсказка учителю; draw(phase, m) — SVG 980×400, rec(phase, m) — тетрадь.
// Ручки: вершина A (высота; на шаге нарушения — ещё и сдвиг с оси) и точка C (ширина основания).
function buildSteps(e) {
  const apex = m => ({ id: 'apex', at: isoPts(m).A, label: 'Вершина A', r: 18,
    move(m, p) { m.h = ISO.baseY - p.y; m.dx = 0; }, key(m, dx, dy) { m.h -= dy * 10; m.dx = 0; } });
  const freeApex = m => ({ id: 'apex', at: isoPts(m).A, label: 'Вершина A — сдвиньте с оси', r: 18,
    move(m, p) { m.h = ISO.baseY - p.y; m.dx = p.x - ISO.cx; }, key(m, dx, dy) { m.h -= dy * 10; m.dx += dx * 10; } });
  const width = m => ({ id: 'width', at: isoPts(m).C, label: 'Ширина основания (точка C)', r: 18,
    move(m, p) { m.w = p.x - ISO.cx; }, key(m, dx) { m.w += dx * 10; } });
  const segCtl = { id: 'seg', type: 'choice', label: 'Из вершины A',
    options: [['median', 'Медиана'], ['height', 'Высота'], ['bisector', 'Биссектриса'], ['all', 'Все три']],
    get: m => m.seg, set(m, v) { m.seg = v; } };
  const latCtl = { id: 'lat', type: 'toggle', label: 'Медиана к боковой', get: m => m.lat, set(m, v) { m.lat = v; } };
  const eqRun = () => liveTo({ w: 140, h: 140 * Math.sqrt(3), dx: 0 }, 900);
  const eqCtl = { id: 'eq', type: 'button', label: 'Сделать равносторонним', run: eqRun };
  const cap = (s, cls = 'lab s') => tx(490, 40, s, cls);

  return [
    // 1. Знакомство: равные боковые стороны, основание, вершина. Форма меняется — равенство сохраняется.
    { q: 'Измените форму треугольника. Какие стороны остаются равными?',
      a: 'AB = AC — боковые стороны, BC — основание, A — вершина. Треугольник равнобедренный.',
      note: 'Ученик у доски тянет вершину A и точку C (мышью, пальцем или стрелками). Штрихи на боковых сторонах одинаковые — они равны при любой форме.',
      live: { enter(m) { m.dx = 0; m.fold = 0; }, handles: m => [apex(m), width(m)] },
      draw: (ph, m) => isoFrame(m) + (ph ? cap('AB = AC — боковые стороны', 'lab s warm') + tx(490, 372, 'основание BC', 'lab s soft') : ''),
      rec: ph => ph ? ['AB = AC — боковые стороны, BC — основание'] : [] },

    // 2. Углы при основании равны при любой форме; сумма углов 180°.
    { q: 'Меняйте форму треугольника. Что замечаете про углы при основании B и C?',
      a: m => { const an = isoAngles(m); return `∠B = ∠C = ${an.b}° всегда, ∠A = ${an.a}°. Сумма: ${an.b}° + ${an.c}° + ${an.a}° = 180°.`; },
      note: 'Числа бегут, но углы при основании совпадают. Одинаковые дужки — равенство. Спросите: какой угол меняется сильнее всего?',
      live: { enter(m) { m.dx = 0; m.fold = 0; }, handles: m => [apex(m), width(m)] },
      draw: (ph, m) => isoFrame(m) + isoBaseAngles(m, { arcs: ph }) + isoApexAngle(m) +
        cap(ph ? 'Углы при основании равны' : 'Углы при основании'),
      rec: (ph, m) => { const an = isoAngles(m); return ph ? [`∠B = ∠C = ${an.b}°, ∠A = ${an.a}°; сумма 180°`] : []; } },

    // 3. Медиана, высота и биссектриса из вершины совпадают.
    { q: 'Проведите из вершины A медиану, высоту и биссектрису. Что заметили?',
      a: 'Все три отрезка совпадают — это один отрезок AM к середине основания BC.',
      note: 'Переключайте «Медиана / Высота / Биссектриса / Все три»: отрезок один и тот же. Медиана делит основание пополам, высота перпендикулярна, биссектриса делит угол A пополам.',
      live: { enter(m) { m.dx = 0; m.fold = 0; m.seg = 'all'; }, handles: m => [apex(m), width(m)], controls: () => [segCtl] },
      draw: (ph, m) => isoFrame(m) + isoSegment(m, m.seg) + cap(ph ? 'Медиана = высота = биссектриса' : 'Что проведём из вершины A?', ph ? 'lab s warm' : 'lab s'),
      rec: ph => ph ? ['AM — медиана, высота и биссектриса к основанию BC'] : [] },

    // 4. Наложение половин: складываем по оси AM — половины совпадают (отсюда равенство углов и половин основания).
    { q: 'Сложите треугольник по оси AM. Совпадут ли половины?',
      a: 'Да: △AMB = △AMC. Поэтому ∠B = ∠C, BM = MC и ∠BAM = ∠CAM.',
      note: '«Показать ответ» складывает правую половину на левую. Обоснуйте наложение по трём сторонам: AB = AC, BM = MC, AM — общая. Смежные углы при M равны, значит, оба по 90°.',
      live: { enter(m) { m.dx = 0; m.fold = 0; }, reveal() { liveTo({ fold: 1 }, 1200); }, handles: m => [apex(m), width(m)] },
      draw: (ph, m) => isoFrame(m, { ticks: false }) + isoFold(m) +
        cap(m.fold > 0.99 ? 'Половины совпали: △AMB = △AMC' : 'Складываем по оси AM', m.fold > 0.99 ? 'lab s warm' : 'lab s'),
      rec: ph => ph ? ['Наложение: △AMB = △AMC ⇒ ∠B = ∠C, BM = MC, ∠BAM = ∠CAM'] : [] },

    // 5. Нарушение условия: старт на оси (отрезки совпадают), reveal отводит вершину вправо — отрезки расходятся.
    { q: 'Сдвиньте вершину A с оси вправо. Что произойдёт с медианой, высотой и биссектрисой?',
      a: m => m.dx === 0 ? 'На оси отрезки совпадают: у них общая точка M. ∠B = ∠C.' :
        'Вне оси медиана, высота и биссектриса расходятся. ∠B ≠ ∠C.',
      note: 'Шаг начинается с равнобедренного положения (одна точка M). «Показать ответ» отводит вершину вправо — отрезки расходятся, углы при основании становятся разными. Не утверждайте, что треугольник перестал быть равнобедренным: равной может оказаться другая пара сторон.',
      live: {
        enter(m) { m.dx = 0; m.fold = 0; },
        reveal(m) {
          const target = { ...m, dx: 90 };
          if (!LIVE.ok(target)) target.h = Math.max(m.h, 150);
          liveTo({ dx: target.dx, h: target.h }, 1200);
        },
        handles: m => [freeApex(m), width(m)],
      },
      draw: (ph, m) => isoFrame(m, { ticks: false }) + isoThree(m) + isoBaseAngles(m, { arcs: false }) +
        tx(200, 40, 'медиана AM', 'lab s warm') + tx(490, 40, 'высота AH', 'lab s soft') + tx(790, 40, 'биссектриса AD', 'lab s'),
      rec: ph => ph ? ['На оси: AM, AH и AD совпадают. ∠B = ∠C.', 'Вне оси: отрезки расходятся. ∠B ≠ ∠C.'] : [] },

    // 6. Медиана к боковой стороне — не высота и не биссектриса (кроме равностороннего случая).
    { q: 'Медиана к основанию совпала с высотой и биссектрисой. А медиана к боковой стороне?',
      a: 'Для CN это верно только в равностороннем треугольнике. Сравните оба случая на чертеже.',
      note: 'Сравните AM и CN. Затем нажмите «Сделать равносторонним» и проверьте CN ещё раз: при вершине C появятся одинаковые дужки, у N — прямой угол.',
      live: { enter(m) { m.dx = 0; m.fold = 0; m.lat = true; }, handles: m => [apex(m), width(m)], controls: () => [latCtl, eqCtl] },
      draw: (ph, m) => isoFrame(m) + isoLateral(m) +
        cap(isoIsEq(m) ? 'Равносторонний: медиана к боковой тоже совпадает' : 'Медиана к боковой — не высота и не биссектриса'),
      rec: ph => ph ? ['Для CN совпадение возможно в равностороннем случае.'] : [] },

    // 7. Признак по углам: сравнение △ABC и △ACB по общей BC и двум прилежащим углам (второй признак).
    { q: 'В треугольнике ∠B = ∠C. Что можно сказать о сторонах AB и AC?',
      a: 'AB = AC. Треугольники ABC и ACB равны по общей стороне BC и двум прилежащим к ней углам.',
      note: 'Признак (обратное утверждение): равные углы ⇒ равные противоположные стороны. Доказываем сравнением треугольника с самим собой при перестановке B и C: сторона BC и два прилежащих к ней угла равны — второй признак.',
      live: { enter(m) { m.dx = 0; m.fold = 0; }, handles: m => [apex(m), width(m)] },
      draw: (ph, m) => isoFrame(m, { ticks: ph }) + isoBaseAngles(m) +
        cap(ph ? '∠B = ∠C ⇒ AB = AC' : 'Два равных угла', ph ? 'lab s warm' : 'lab s'),
      rec: ph => ph ? ['Признак: ∠B = ∠C ⇒ AB = AC', '△ABC = △ACB по 2-му признаку: BC общая, ∠B = ∠C, ∠C = ∠B'] : [] },

    // 8. Равносторонний случай: все стороны равны, все углы 60°.
    { q: 'Когда равнобедренный треугольник становится равносторонним? Чему равны его углы?',
      a: 'Когда основание равно боковой стороне: AB = AC = BC. Все углы равны 60°. Равносторонний — частный случай равнобедренного.',
      note: '«Сделать равносторонним» подгоняет форму: все три стороны со штрихами, все углы 60°. Спросите: почему каждый угол именно 60° (180° : 3)?',
      live: { enter(m) { m.dx = 0; m.fold = 0; }, reveal: eqRun, handles: m => [apex(m), width(m)], controls: () => [eqCtl] },
      draw: (ph, m) => isoEquilateral(m) +
        cap(isoIsEq(m) ? 'Равносторонний: все стороны равны, углы 60°' : 'Равнобедренный: AB = AC', 'lab s warm'),
      rec: ph => ph ? ['Равносторонний: AB = AC = BC, ∠A = ∠B = ∠C = 60°'] : [] },

    // 9. Итог: правило и свойства на чертеже со всеми отметками.
    { q: 'Что нужно запомнить о равнобедренном треугольнике?',
      a: '<ul><li>Боковые стороны AB = AC, углы при основании ∠B = ∠C.</li><li>Медиана, высота и биссектриса из вершины A совпадают.</li><li>Признак: два равных угла ⇒ равнобедренный.</li><li>Равносторонний — частный случай: все стороны равны, все углы 60°.</li></ul>',
      note: 'Пусть класс сам сформулирует свойства по записям в тетради, затем откройте ответ. Подчеркните: совпадение трёх отрезков — только из вершины к основанию.',
      draw: () => { const m = LIVE.model(e); return isoFrame(m) + isoSegment(m, 'all') + isoBaseAngles(m) + cap('Свойства равнобедренного треугольника'); },
      rec: () => ['AB = AC; ∠B = ∠C', 'Медиана = высота = биссектриса из вершины A', 'Признак: ∠B = ∠C ⇒ AB = AC', 'Равносторонний: все стороны равны, углы 60°'] },
  ];
}

// Превью крутит первые шаги до наложения; постер — шаг совпадения медианы/высоты/биссектрисы с ответом.
const BOARD = { previewUntil: 4, poster: 2 };
