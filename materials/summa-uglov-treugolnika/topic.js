// Тема «Сумма углов треугольника и внешний угол» (7 класс, геометрия).
// Живая доска: свободная вершина со шкалой 180°, «отрыв и перенос» углов в развёрнутый,
// доказательство через параллельную прямую, контрпример с двумя тупыми/прямыми углами,
// перенос двух несмежных углов во внешний угол и ловушка «любых двух углов».

// ================= Параметры =================
const CONFIG = {
  board: {
    // Два показа: устная разминка по готовым чертежам и «верно — неверно» на ловушках темы
    shows: ['warmup', 'truefalse'],
    a: 50, b: 60, c: 70, extIso: 120,
    previewDelay: 2200,
  },
  // Четыре листа для 7 класса: кодовое слово, билет на выход, самостоятельная и тест с выбором
  print: { formats: ['word', 'exit', 'test', 'choice'], variants: 25, traps: 1, space: false },
  home: { round: 10, points: [10, 15, 20], hintPenalty: 3, maxMultiplier: 3 },
};
const GEN_VERSION = 1;

// ================= Помощники для чертежей задач =================
const bad = (cat, msg) => ({ cat, msg });
const suQ = s => `<p class="su-q">${s}</p>`;
const suDeg = n => `${Math.round(n)}°`;

function suSVG(inner, label, vb = '0 0 400 260') {
  return `<svg class="su-task" viewBox="${vb}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
}
const suTxt = (p, s, cls = 'su-n', anchor = 'middle') =>
  `<text class="${cls}" x="${GEO.f1(p.x)}" y="${GEO.f1(p.y)}" text-anchor="${anchor}" dominant-baseline="central">${s}</text>`;

// Построение треугольника по двум углам (при A и B) с вписыванием в рамку чертежа задачи
function suTriPts(angA, angB, opts = {}) {
  const radA = GEO.rad(angA), radB = GEO.rad(angB), radC = GEO.rad(180 - angA - angB);
  const sinC = Math.max(0.15, Math.sin(radC));
  const cLen = 1;
  const bLen = Math.sin(radB) / sinC;
  const pA = GEO.pt(0, 0), pB = GEO.pt(cLen, 0);
  const pC = GEO.pt(bLen * Math.cos(radA), -bLen * Math.sin(radA));
  const box = opts.ext ? { x: 42, y: 38, w: 235, h: 175 } : { x: 52, y: 38, w: 296, h: 178 };
  const fitted = GEO.fit([pA, pB, pC], box, { pad: 12 });
  const A = fitted.map(pA), B = fitted.map(pB), C = fitted.map(pC);
  return { A, B, C };
}

function suAngleLabel(V, P1, P2, label, opts = {}) {
  const d = GEO.angleAt(V, P1, P2);
  const [s0, s1] = GEO.span(V, P1, P2);
  const rArc = opts.rArc || (d < 35 ? 24 : 20);
  const rTxt = opts.rTxt || GEO.clamp(28 / Math.sin(GEO.rad(Math.max(d, 16) / 2)), 40, 68);
  const mark = Math.abs(d - 90) < 0.8
    ? GEO.right(V, P1, P2, 15, 'su-m')
    : GEO.arcs(V, P1, P2, opts.n || 1, rArc, opts.hl ? 'su-m su-hl-s' : 'su-m');
  const pos = GEO.polar(V, (s0 + s1) / 2, rTxt);
  const txt = label ? suTxt(pos, label, label === '?' ? 'su-n su-hl' : (opts.hl ? 'su-n su-hl' : 'su-n')) : '';
  return mark + txt;
}

// Универсальный чертёж треугольника для задач
function suTriFig(angA, angB, labs, opts = {}) {
  const { A, B, C } = suTriPts(angA, angB, opts);
  const ctr = GEO.centroid([A, B, C]);
  let s = GEO.poly([A, B, C], 'su-fill');
  if (opts.ext) {
    const D = GEO.pt(Math.min(378, B.x + 95), B.y);
    s += GEO.seg(B, D, 'su-l');
    s += suAngleLabel(B, D, C, labs.ext, { hl: true, n: 2, rArc: 22 });
    s += GEO.vertex(D, 'D', B, 20, 'su-v');
  }
  if (opts.iso) {
    s += GEO.ticks(A, C, 1, 'su-tick') + GEO.ticks(B, C, 1, 'su-tick');
  }
  if (labs.A !== undefined) s += suAngleLabel(A, B, C, labs.A, { n: 1, hl: labs.A === '?' });
  if (labs.B !== undefined) s += suAngleLabel(B, A, C, labs.B, { n: opts.iso ? 1 : 2, hl: labs.B === '?' });
  if (labs.C !== undefined) s += suAngleLabel(C, A, B, labs.C, { n: 3, hl: labs.C === '?' });
  s += GEO.vertex(A, 'A', ctr, 22, 'su-v');
  s += GEO.vertex(B, 'B', ctr, 22, 'su-v');
  s += GEO.vertex(C, 'C', ctr, 22, 'su-v');
  return suSVG(s, opts.label || 'Треугольник ABC');
}

// Ловушки для числовых задач (в градусах: 1..359, отличные от ответа)
function suTraps(vals, ans) {
  const seen = new Set([ans]), out = [];
  for (const v of vals) {
    const n = Math.round(v);
    if (!Number.isFinite(n) || n <= 0 || n >= 360 || seen.has(n)) continue;
    seen.add(n);
    out.push({ key: String(n), html: String(n) });
  }
  return out;
}

function suWrong(T, t, x, cases) {
  for (const [v, cat, msg] of cases) {
    if (v > 0 && qeq(x, Q(Math.round(v)))) return bad(cat, `${msg} ${T.ok(t)}`);
  }
  return bad('calc', T.ok(t));
}

// ================= Типы заданий =================
const SU_RATIOS = [
  [1, 2, 3], [1, 2, 6], [1, 3, 5], [2, 3, 4], [2, 3, 5],
  [1, 4, 5], [2, 3, 7], [1, 3, 8], [2, 5, 8], [3, 4, 5],
];

const TYPES = {
  // 1. Третий угол треугольника
  third: {
    input: 'num', title: 'Третий угол треугольника', oral: true,
    gen: rnd => {
      const a = int(rnd, 25, 85), b = int(rnd, 25, 85);
      return { a, b, c: 180 - a - b };
    },
    bad: t => t.c < 20 || t.c > 125 || t.a === t.b || t.a === t.c || t.b === t.c,
    fig: t => suTriFig(t.a, t.b, { A: suDeg(t.a), B: suDeg(t.b), C: '?' }),
    text: t => `∠C при ∠A = ${t.a}°, ∠B = ${t.b}°`,
    ask: t => TYPES.third.fig(t) + suQ(`В треугольнике ABC угол A равен ${t.a}°, угол B равен ${t.b}°. Найди угол C (в градусах).`),
    sheet: t => TYPES.third.fig(t) + `<p>∠A = ${t.a}°, ∠B = ${t.b}°. Найди ∠C.</p>`,
    ans: t => Q(t.c),
    ok: t => `Сумма углов треугольника равна 180°: ∠C = 180° − (${t.a}° + ${t.b}°) = 180° − ${t.a + t.b}° = ${t.c}°.`,
    wrong: (t, x) => suWrong(TYPES.third, t, x, [
      [t.a + t.b, 'sum2', `Ты нашёл сумму двух углов (${t.a}° + ${t.b}° = ${t.a + t.b}°), но забыл вычесть её из 180°.`],
      [360 - t.a - t.b, 'sum360', `Сумма углов треугольника — 180°, а не 360°.`],
      [Math.abs(t.a - t.b), 'calc', `Углы нужно сложить и вычесть из 180°, а не вычитать друг из друга.`],
    ]),
    traps: t => suTraps([t.a + t.b, 360 - t.a - t.b, 180 - t.a, 180 - t.b], t.c),
    hints: t => [
      'Чему равна сумма всех трёх углов треугольника?',
      `Вычти из 180° сумму двух известных углов: 180° − (${t.a}° + ${t.b}°).`,
    ],
  },

  // 2. Острый угол прямоугольного треугольника
  right: {
    input: 'num', title: 'Прямоугольный треугольник', oral: true,
    gen: rnd => {
      const a = int(rnd, 16, 74);
      return { a, b: 90 - a };
    },
    bad: t => t.a === 45,
    fig: t => suTriFig(90, t.a, { A: '', B: suDeg(t.a), C: '?' }, { label: 'Прямоугольный треугольник ABC' }),
    text: t => `Острый угол при α = ${t.a}°`,
    ask: t => TYPES.right.fig(t) + suQ(`В прямоугольном треугольнике ABC (∠A = 90°) один острый угол равен ${t.a}°. Найди второй острый угол.`),
    sheet: t => TYPES.right.fig(t) + `<p>∠A = 90°, ∠B = ${t.a}°. Найди ∠C.</p>`,
    ans: t => Q(t.b),
    ok: t => `Сумма острых углов прямоугольного треугольника равна 90°: ∠C = 90° − ${t.a}° = ${t.b}°.`,
    wrong: (t, x) => suWrong(TYPES.right, t, x, [
      [180 - t.a, 'forgot90', `Ты вычел ${t.a}° из 180°, забыв про прямой угол 90°.`],
      [t.a, 'equal', `Острые углы прямоугольного треугольника равны только при 45°.`],
    ]),
    traps: t => suTraps([180 - t.a, t.a, 90 + t.a, Math.abs(90 - 2 * t.a)], t.b),
    hints: t => [
      'Один угол равен 90°. Сколько остаётся на два острых угла вместе?',
      `Вычти ${t.a}° из 90°.`,
    ],
  },

  // 3. Равнобедренный треугольник (по углу при вершине или при основании)
  iso: {
    input: 'num', title: 'Равнобедренный треугольник', oral: true,
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['base', 'top']);
      const base = int(rnd, 25, 78);
      const top = 180 - 2 * base;
      return { form: f, base, top };
    },
    bad: t => t.top < 24 || t.top > 130 || t.base === 60,
    fig: t => t.form === 'base'
      ? suTriFig(t.base, t.base, { A: '?', C: suDeg(t.top) }, { iso: true, label: 'Равнобедренный треугольник ABC' })
      : suTriFig(t.base, t.base, { A: suDeg(t.base), C: '?' }, { iso: true, label: 'Равнобедренный треугольник ABC' }),
    text: t => t.form === 'base' ? `Угол при основании (∠C = ${t.top}°)` : `Угол при вершине (∠A = ${t.base}°)`,
    ask: t => TYPES.iso.fig(t) + suQ(t.form === 'base'
      ? `В равнобедренном треугольнике ABC (AC = BC) угол при вершине C равен ${t.top}°. Найди угол A при основании.`
      : `В равнобедренном треугольнике ABC (AC = BC) угол A при основании равен ${t.base}°. Найди угол C при вершине.`),
    sheet: t => TYPES.iso.fig(t) + (t.form === 'base'
      ? `<p>AC = BC, ∠C = ${t.top}°. Найди ∠A.</p>`
      : `<p>AC = BC, ∠A = ${t.base}°. Найди ∠C.</p>`),
    ans: t => Q(t.form === 'base' ? t.base : t.top),
    ok: t => t.form === 'base'
      ? `Углы при основании равнобедренного треугольника равны: ∠A = (180° − ${t.top}°) : 2 = ${180 - t.top}° : 2 = ${t.base}°.`
      : `Оба угла при основании равны ${t.base}°, значит ∠C = 180° − 2 · ${t.base}° = 180° − ${2 * t.base}° = ${t.top}°.`,
    wrong: (t, x) => t.form === 'base'
      ? suWrong(TYPES.iso, t, x, [
        [180 - t.top, 'nohalf', `Ты нашёл сумму двух углов при основании (${180 - t.top}°), но забыл разделить на 2.`],
        [180 - 2 * t.top, 'iso_mix', `Угол ${t.top}° — при вершине, а не при основании: удваивать его не нужно.`],
        [t.top, 'equal', `Равны углы при основании (∠A и ∠B), а угол ${t.top}° — при вершине.`],
      ])
      : suWrong(TYPES.iso, t, x, [
        [180 - t.base, 'nohalf', `Углов при основании два (оба по ${t.base}°), поэтому нужно вычесть 2 · ${t.base}° = ${2 * t.base}°.`],
        [(180 - t.base) / 2, 'iso_mix', `Угол ${t.base}° — при основании, а не при вершине.`],
        [t.base, 'equal', `Угол ${t.base}° равен второму углу при основании (∠B), а ищем угол C при вершине.`],
      ]),
    traps: t => t.form === 'base'
      ? suTraps([180 - t.top, 180 - 2 * t.top, t.top, t.top / 2], t.base)
      : suTraps([180 - t.base, t.base, 2 * t.base, Math.round((180 - t.base) / 2)], t.top),
    hints: t => t.form === 'base'
      ? ['В равнобедренном треугольнике углы при основании равны.', `Посчитай (180° − ${t.top}°) : 2.`]
      : ['Оба угла при основании равны друг другу.', `Вычти оба угла при основании из 180°: 180° − 2 · ${t.base}°.`],
  },

  // 4. Внешний угол по двум несмежным внутренним
  ext: {
    input: 'num', title: 'Внешний угол треугольника', oral: true,
    gen: rnd => {
      const a = int(rnd, 25, 78), c = int(rnd, 25, 78);
      return { a, c, b: 180 - a - c, ext: a + c };
    },
    bad: t => t.b < 25 || t.ext > 150 || t.a === t.c,
    fig: t => suTriFig(t.a, t.b, { A: suDeg(t.a), C: suDeg(t.c), ext: '?' }, { ext: true, label: 'Внешний угол CBD треугольника ABC' }),
    text: t => `Внешний ∠CBD при ∠A = ${t.a}°, ∠C = ${t.c}°`,
    ask: t => TYPES.ext.fig(t) + suQ(`В треугольнике ABC угол A равен ${t.a}°, угол C равен ${t.c}°. Найди внешний угол CBD при вершине B.`),
    sheet: t => TYPES.ext.fig(t) + `<p>∠A = ${t.a}°, ∠C = ${t.c}°. Найди внешний ∠CBD.</p>`,
    ans: t => Q(t.ext),
    ok: t => `Внешний угол треугольника равен сумме двух внутренних углов, не смежных с ним: ∠CBD = ${t.a}° + ${t.c}° = ${t.ext}°.`,
    wrong: (t, x) => suWrong(TYPES.ext, t, x, [
      [t.b, 'inner', `Ты нашёл внутренний угол B (${t.b}°), а нужен внешний угол CBD.`],
      [180 - t.a, 'calc', `Внешний угол при B смежен с ∠B, а не с ∠A.`],
      [180 - t.c, 'calc', `Внешний угол при B смежен с ∠B, а не с ∠C.`],
    ]),
    traps: t => suTraps([t.b, 180 - t.a, 180 - t.c, Math.abs(t.a - t.c)], t.ext),
    hints: t => [
      'Чему равен внешний угол треугольника по теореме о внешнем угле?',
      `Сложи два несмежных внутренних угла: ${t.a}° + ${t.c}°.`,
    ],
  },

  // 5. Внутренний угол по внешнему и другому несмежному
  ext_in: {
    input: 'num', title: 'Внутренний угол по внешнему',
    gen: rnd => {
      const a = int(rnd, 25, 72), c = int(rnd, 25, 72);
      return { a, c, b: 180 - a - c, ext: a + c };
    },
    bad: t => t.b < 25 || t.ext > 150 || t.a === t.c || t.c === t.b,
    fig: t => suTriFig(t.a, t.b, { A: suDeg(t.a), C: '?', ext: suDeg(t.ext) }, { ext: true, label: 'Треугольник с внешним углом' }),
    text: t => `∠C при внешнем ${t.ext}° и ∠A = ${t.a}°`,
    ask: t => TYPES.ext_in.fig(t) + suQ(`Внешний угол CBD равен ${t.ext}°, угол A равен ${t.a}°. Найди угол C.`),
    sheet: t => TYPES.ext_in.fig(t) + `<p>Внешний ∠CBD = ${t.ext}°, ∠A = ${t.a}°. Найди ∠C.</p>`,
    ans: t => Q(t.c),
    ok: t => `Внешний угол равен сумме углов A и C, поэтому ∠C = ${t.ext}° − ${t.a}° = ${t.c}°.`,
    wrong: (t, x) => suWrong(TYPES.ext_in, t, x, [
      [t.b, 'inner', `Ты нашёл смежный внутренний угол B (180° − ${t.ext}° = ${t.b}°), а нужно найти угол C.`],
      [t.ext + t.a, 'ext_add', `Внешний угол ${t.ext}° — это уже сумма ∠A + ∠C, поэтому нужно вычитать, а не складывать.`],
      [180 - t.a, 'calc', `180° − ${t.a}° — это сумма углов B и C, а не один угол C.`],
    ]),
    traps: t => suTraps([t.b, 180 - t.a, t.ext - t.b, t.a], t.c),
    hints: t => [
      'Внешний угол при B равен сумме двух несмежных углов A и C.',
      `Вычти известный угол A из внешнего угла: ${t.ext}° − ${t.a}°.`,
    ],
  },

  // 6. Равнобедренный треугольник + внешний угол
  ext_iso: {
    input: 'num', title: 'Внешний угол равнобедренного треугольника',
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['atBase', 'atTop']);
      const base = int(rnd, 28, 72);
      const top = 180 - 2 * base;
      const extBase = 180 - base;   // внешний при основании B
      const extTop = 2 * base;      // внешний при вершине C
      return { form: f, base, top, extBase, extTop };
    },
    bad: t => t.top < 26 || t.top > 124 || t.base === 60 || t.base === 45,
    fig: t => t.form === 'atBase'
      ? suTriFig(t.base, t.base, { C: '?', ext: suDeg(t.extBase) }, { iso: true, ext: true, label: 'Равнобедренный треугольник с внешним углом при основании' })
      : suTriFig(t.base, t.top, { A: '?', ext: suDeg(t.extTop) }, { ext: true, label: 'Треугольник с внешним углом при вершине' }),
    text: t => t.form === 'atBase' ? `∠C (AC = BC, внешн. при B = ${t.extBase}°)` : `∠A (AB = BC, внешн. при B = ${t.extTop}°)`,
    ask: t => t.form === 'atBase'
      ? TYPES.ext_iso.fig(t) + suQ(`В равнобедренном треугольнике ABC (AC = BC) внешний угол при основании B равен ${t.extBase}°. Найди угол C при вершине.`)
      : suTriFig(t.base, t.base, { A: '?', C: '' }, { iso: true }) + suQ(`В равнобедренном треугольнике ABC (AC = BC) внешний угол при вершине C равен ${t.extTop}°. Найди угол A при основании.`),
    sheet: t => t.form === 'atBase'
      ? TYPES.ext_iso.fig(t) + `<p>AC = BC, внешн. ∠CBD = ${t.extBase}°. Найди ∠C.</p>`
      : suTriFig(t.base, t.base, { A: '?', C: '' }, { iso: true }) + `<p>AC = BC, внешн. при C = ${t.extTop}°. Найди ∠A.</p>`,
    ans: t => Q(t.form === 'atBase' ? t.top : t.base),
    ok: t => t.form === 'atBase'
      ? `Смежный внутренний угол при основании равен 180° − ${t.extBase}° = ${t.base}°. Оба угла при основании по ${t.base}°, значит ∠C = 180° − 2 · ${t.base}° = ${t.top}°.`
      : `Внешний угол при вершине C равен сумме двух равных углов при основании: ∠A + ∠B = ${t.extTop}°, значит ∠A = ${t.extTop}° : 2 = ${t.base}°.`,
    wrong: (t, x) => t.form === 'atBase'
      ? suWrong(TYPES.ext_iso, t, x, [
        [t.base, 'inner', `Ты нашёл угол при основании (${t.base}°), а нужно найти угол C при вершине.`],
        [t.extBase / 2, 'iso_mix', `Делить внешний угол пополам можно, если он при вершине, а здесь внешний угол дан при основании.`],
      ])
      : suWrong(TYPES.ext_iso, t, x, [
        [t.top, 'inner', `Ты нашёл внутренний угол при вершине C (180° − ${t.extTop}° = ${t.top}°), а нужен угол при основании A.`],
        [t.extTop, 'nohalf', `Внешний угол ${t.extTop}° — это сумма двух равных углов при основании, нужно разделить на 2.`],
      ]),
    traps: t => t.form === 'atBase'
      ? suTraps([t.base, Math.round(t.extBase / 2), 180 - t.top], t.top)
      : suTraps([t.top, t.extTop, 180 - t.base], t.base),
    hints: t => t.form === 'atBase'
      ? ['Сначала найди внутренний угол B (он смежен с внешним), затем угол C.', `∠B = 180° − ${t.extBase}° = ${t.base}°. Углы A и B равны, найди 180° − 2 · ${t.base}°.`]
      : ['Внешний угол при вершине равен сумме двух равных углов при основании.', `Раздели внешний угол ${t.extTop}° пополам.`],
  },

  // 7. Углы в отношении p : q : r
  ratio: {
    input: 'num', title: 'Углы треугольника в отношении',
    gen: rnd => {
      const [p, q, r] = pick(rnd, SU_RATIOS);
      const which = pick(rnd, ['max', 'min', 'mid']);
      const unit = 180 / (p + q + r);
      return { p, q, r, which, unit, ans: unit * (which === 'max' ? r : which === 'min' ? p : q) };
    },
    fig: t => suTriFig(52, 63, { A: `${t.p}x`, B: `${t.q}x`, C: `${t.r}x` }, { label: 'Углы треугольника в отношении' }),
    text: t => `Углы ${t.p} : ${t.q} : ${t.r} (${t.which === 'max' ? 'наибольший' : t.which === 'min' ? 'наименьший' : 'средний'})`,
    ask: t => TYPES.ratio.fig(t) + suQ(`Углы треугольника относятся как ${t.p} : ${t.q} : ${t.r}. Найди ${t.which === 'max' ? 'наибольший' : t.which === 'min' ? 'наименьший' : 'средний'} угол треугольника.`),
    sheet: t => TYPES.ratio.fig(t) + `<p>Углы ${t.p} : ${t.q} : ${t.r}. Найди ${t.which === 'max' ? 'наибольший' : t.which === 'min' ? 'наименьший' : 'средний'}.</p>`,
    ans: t => Q(t.ans),
    ok: t => `Всего ${t.p} + ${t.q} + ${t.r} = ${t.p + t.q + t.r} частей, одна часть 180° : ${t.p + t.q + t.r} = ${t.unit}°. Искомый угол: ${t.ans / t.unit} · ${t.unit}° = ${t.ans}°.`,
    wrong: (t, x) => suWrong(TYPES.ratio, t, x, [
      [t.unit, 'calc', `Ты нашёл только одну часть x = ${t.unit}°, а нужно умножить на число частей (${t.ans / t.unit}).`],
      [t.p * t.unit, 'calc', `Это наименьший угол (${t.p * t.unit}°), проверь, какой именно угол спрашивается.`],
      [t.r * t.unit, 'calc', `Это наибольший угол (${t.r * t.unit}°), проверь, какой именно угол спрашивается.`],
      [t.q * t.unit, 'calc', `Это средний угол (${t.q * t.unit}°), проверь, какой именно угол спрашивается.`],
    ]),
    traps: t => suTraps([t.unit, t.p * t.unit, t.q * t.unit, t.r * t.unit, 2 * t.ans], t.ans),
    hints: t => [
      'Обозначь углы как части x и составь уравнение с суммой 180°.',
      `180° : (${t.p} + ${t.q} + ${t.r}) = ${t.unit}° — это одна часть. Умножь на ${t.ans / t.unit}.`,
    ],
  },

  // 8. Вид треугольника / существует ли (1 задание с выбором в варианте)
  exist: {
    input: 'choice', title: 'Вид треугольника по двум углам',
    options: [
      ['acute', 'Остроугольный'],
      ['right', 'Прямоугольный'],
      ['obtuse', 'Тупоугольный'],
      ['no', 'Не существует'],
    ],
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['acute', 'right', 'obtuse', 'no']);
      if (f === 'acute') {
        const a = int(rnd, 48, 75), b = int(rnd, Math.max(48, 95 - a), 80);
        return { form: f, a, b, c: 180 - a - b };
      }
      if (f === 'right') {
        const a = int(rnd, 22, 68);
        return { form: f, a, b: 90 - a, c: 90 };
      }
      if (f === 'obtuse') {
        const a = int(rnd, 18, 42), b = int(rnd, 18, 42);
        return { form: f, a, b, c: 180 - a - b };
      }
      const a = int(rnd, 90, 125), b = int(rnd, 180 - a, 115);
      return { form: f, a, b, c: 180 - a - b };
    },
    bad: t => (t.form === 'acute' && (t.c >= 90 || t.c < 20)) || (t.form === 'obtuse' && t.c <= 95),
    text: t => `Углы ${t.a}° и ${t.b}°`,
    ask: t => suQ(`Два угла треугольника равны ${t.a}° и ${t.b}°. Какой это треугольник?`),
    sheet: t => `<p>Два угла равны ${t.a}° и ${t.b}°. Какой это треугольник?</p>`,
    ans: t => t.form,
    key: t => ({ acute: 'остроугольный', right: 'прямоугольный', obtuse: 'тупоугольный', no: 'не существует' })[t.form],
    keyHTML: t => TYPES.exist.key(t),
    ok: t => t.form === 'no'
      ? `Сумма уже двух углов ${t.a}° + ${t.b}° = ${t.a + t.b}° ≥ 180°, на третий угол ничего не остаётся — такого треугольника не существует.`
      : `Третий угол равен 180° − (${t.a}° + ${t.b}°) = ${t.c}°. Наибольший угол ${Math.max(t.a, t.b, t.c)}° — треугольник ${TYPES.exist.key(t)}.`,
    wrong: t => bad('exist', `${TYPES.exist.ok(t)} Сначала всегда находи третий угол (или проверяй, меньше ли сумма двух углов 180°).`),
    traps: t => ['остроугольный', 'прямоугольный', 'тупоугольный', 'не существует']
      .filter(k => k !== TYPES.exist.key(t)).map(key => ({ key, html: key, cat: 'exist' })),
    hints: t => [
      'Сложи два данных угла и проверь, меньше ли сумма 180°.',
      t.form === 'no' ? `Сумма ${t.a}° + ${t.b}° = ${t.a + t.b}° — сравните со 180°.` : `Найди третий угол: 180° − (${t.a}° + ${t.b}°) и посмотри на наибольший угол.`,
    ],
  },
};

// ================= Категории ошибок =================
const CATS = {
  sum2: ['Забыл вычесть из 180°', 'Сложив два угла, обязательно вычти сумму из 180°.'],
  sum360: ['Взял 360° вместо 180°', 'Сумма углов треугольника всегда равна 180° (как развёрнутый угол).'],
  forgot90: ['Забыл про прямой угол 90°', 'В прямоугольном треугольнике сумма двух острых углов равна 90°.'],
  nohalf: ['Забыл разделить на 2 или удвоить угол при основании', 'В равнобедренном треугольнике углы при основании равны: их два.'],
  iso_mix: ['Перепутал угол при вершине и при основании', 'Смотри на штрихи равных сторон: равны углы напротив равных сторон.'],
  equal: ['Приравнял разные углы', 'Углы равны только при основании равнобедренного треугольника.'],
  inner: ['Нашёл внутренний угол вместо внешнего (или наоборот)', 'Внимательно читай вопрос: внешний угол смежен с внутренним (их сумма 180°).'],
  ext_add: ['Сложил вместо вычитания', 'Внешний угол равен сумме двух несмежных: чтобы найти один из них, нужно вычитать.'],
  exist: ['Ошибка в определении вида треугольника', 'Сначала найди третий угол: если сумма двух углов ≥ 180°, треугольник не существует.'],
  calc: ['Ошибка в вычислении', 'Проверь сложение и вычитание из 180° ещё раз.'],
};

// ================= Разделы тренажёра =================
const SECTIONS = [
  {
    title: 'Сумма углов треугольника',
    text: 'Нахождение третьего угла и определение вида треугольника по двум углам.',
    types: ['third', 'exist'],
    ex: () => '∠A + ∠B + ∠C = 180°',
  },
  {
    title: 'Прямоугольный и равнобедренный',
    text: 'Острые углы прямоугольного треугольника и углы при основании/вершине равнобедренного.',
    types: ['right', 'iso'],
    ex: () => '90° − α  ·  (180° − γ) : 2',
  },
  {
    title: 'Внешний угол и части',
    text: 'Теорема о внешнем угле, равнобедренный треугольник с внешним углом и углы в отношении.',
    types: ['ext', 'ext_in', 'ext_iso', 'ratio'],
    ex: () => '∠CBD = ∠A + ∠C',
  },
];

// ================= Раздатка, Билет, Самостоятельная =================
const KINDS_V1 = [
  ['third'],
  ['right'],
  ['iso', 'base'],
  ['iso', 'top'],
  ['ext'],
  ['ext_in'],
  ['ratio'],
  ['exist'],
];
const WORDS_V1 = ['ВЕРШИНОЙ', 'ГРАДУСОМ', 'УГОЛЬНИК', 'ПРАВИЛОМ', 'ОТРЕЗКАМ', 'ЦИРКУЛЕМ', 'ЛИНЕЙКАХ', 'ФОРМУЛАХ'];

const EXIT_V1 = [['third'], ['iso'], ['ext']];
const TEST_V1 = {
  parts: [['third'], ['right'], ['iso', 'base'], ['ext'], ['ext_in'], ['ext_iso']],
  points: [1, 1, 2, 1, 2, 3],
  grades: { 5: 9, 4: 7, 3: 5 },
};

const PRINT = {
  instr: 'Найди неизвестные углы по чертежам. Найди каждый ответ в таблице внизу и запиши его букву — получится слово.',
  about: 'Кодовое слово: 8 задач на сумму углов и внешний угол треугольника. В ключе под каждым ответом — ловушки с расшифровкой типичных ошибок.',
  testInstr: 'Запиши краткое решение и ответ для каждой задачи. Помни: сумма углов треугольника равна 180°.',
};

// ================= Живая интерактивная доска =================
const SU_BOARD_EX = [
  { cx: 310, cy: 95, extIso: 120, trapA: 50, trapB: 60 },
  { cx: 240, cy: 85, extIso: 130, trapA: 45, trapB: 65 },
  { cx: 380, cy: 90, extIso: 110, trapA: 55, trapB: 55 },
  { cx: 270, cy: 110, extIso: 140, trapA: 40, trapB: 75 },
  { cx: 350, cy: 80, extIso: 124, trapA: 52, trapB: 58 },
];
function boardExample(random, old) {
  if (!random) return { ...SU_BOARD_EX[0] };
  const pool = SU_BOARD_EX.filter(x => x.cx !== old.cx);
  return { ...pool[Math.floor(Math.random() * pool.length)] };
}

const LIVE = {
  model: e => ({
    cx: e.cx, cy: e.cy,
    fly: 0,
    proof: 'both',      // 'a' | 'b' | 'both'
    angA: 60, angB: 50, // шаг 4 (контрпример)
    spKind: 'right',    // шаг 5: 'right' | 'iso' | 'equil'
    spAng: 35,          // острый угол или угол при вершине
    extFly: 0,          // шаг 7 (перенос во внешний угол)
    trapPick: 'good',   // шаг 8: 'good' | 'bad'
    isoExt: e.extIso,   // шаг 9: внешний угол при основании равнобедренного
  }),
  fix(m) {
    m.cx = GEO.clamp(Math.round(m.cx), 115, 515);
    m.cy = GEO.clamp(Math.round(m.cy), 58, 225);
    m.fly = GEO.clamp(m.fly, 0, 1);
    m.angA = GEO.clamp(Math.round(m.angA), 30, 130);
    m.angB = GEO.clamp(Math.round(m.angB), 30, 130);
    m.spAng = GEO.clamp(Math.round(m.spAng), 20, m.spKind === 'right' ? 75 : 140);
    m.extFly = GEO.clamp(m.extFly, 0, 1);
    m.isoExt = GEO.clamp(Math.round(m.isoExt), 100, 150);
    if (!['a', 'b', 'both'].includes(m.proof)) m.proof = 'both';
    if (!['right', 'iso', 'equil'].includes(m.spKind)) m.spKind = 'right';
    if (!['good', 'bad'].includes(m.trapPick)) m.trapPick = 'good';
  },
  ok: m => [m.cx, m.cy, m.fly, m.angA, m.angB, m.spAng, m.extFly, m.isoExt].every(Number.isFinite)
    && m.cy <= 230 && m.angA >= 30 && m.angB >= 30,
};

// Базовые точки A, B, C для шагов 1, 2, 3, 6, 7 (чистое положение слева-по центру)
function suBoardTri(m) {
  const A = GEO.pt(125, 320), B = GEO.pt(505, 320), C = GEO.pt(m.cx, m.cy);
  const aRaw = GEO.angleAt(A, B, C), bRaw = GEO.angleAt(B, A, C);
  const aDeg = Math.round(aRaw), bDeg = Math.round(bRaw), cDeg = 180 - aDeg - bDeg;
  return { A, B, C, aRaw, bRaw, cRaw: 180 - aRaw - bRaw, aDeg, bDeg, cDeg };
}

// Цветной сектор угла с произвольным начальным направлением и размахом (в градусах)
function suSectorDeg(V, startDeg, sweepDeg, r, cls) {
  const p = GEO.polar(V, startDeg, r), q = GEO.polar(V, startDeg + sweepDeg, r);
  const large = Math.abs(sweepDeg) > 180 ? 1 : 0;
  const sweepFlag = sweepDeg >= 0 ? 0 : 1;
  return `<path class="${cls}" d="M${GEO.f1(V.x)} ${GEO.f1(V.y)}L${GEO.f1(p.x)} ${GEO.f1(p.y)}A${GEO.f1(r)} ${GEO.f1(r)} 0 ${large} ${sweepFlag} ${GEO.f1(q.x)} ${GEO.f1(q.y)}Z"/>`;
}

// Шаг 1: свободная вершина + полукруг-индикатор 180° справа
function suDrawFree(ph, m) {
  const { A, B, C, aRaw, bRaw, cRaw, aDeg, bDeg, cDeg } = suBoardTri(m);
  const ctr = GEO.centroid([A, B, C]);
  let s = GEO.poly([A, B, C], 'g-fig');
  // Три цветных сектора в вершинах
  s += suSectorDeg(A, 0, aRaw, 54, 'su-sec-a');
  s += suSectorDeg(B, 180 - bRaw, bRaw, 54, 'su-sec-b');
  const [cs0, cs1] = GEO.span(C, A, B);
  s += suSectorDeg(C, cs0, cs1 - cs0, 54, 'su-sec-c');
  // Подписи углов и вершин
  s += GEO.angleText(A, B, C, `${aDeg}°`, 86, 'g-num a');
  s += GEO.angleText(B, A, C, `${bDeg}°`, 86, 'g-num b');
  s += GEO.angleText(C, A, B, `${cDeg}°`, 86, 'g-num');
  s += GEO.vertex(A, 'A', ctr, 38, 'g-vl');
  s += GEO.vertex(B, 'B', ctr, 38, 'g-vl');
  s += GEO.vertex(C, 'C', GEO.pt(C.x, B.y), 46, 'g-vl');

  // Полукруг-индикатор 180° справа (центр x = 770, y = 260, R = 120)
  const O = GEO.pt(770, 265), R = 115;
  s += GEO.seg(GEO.pt(O.x - R - 25, O.y), GEO.pt(O.x + R + 25, O.y), 'g-dash');
  s += suSectorDeg(O, 0, aRaw, R, 'su-sec-a');
  s += suSectorDeg(O, aRaw, cRaw, R, 'su-sec-c');
  s += suSectorDeg(O, aRaw + cRaw, bRaw, R, 'su-sec-b');
  s += GEO.dot(O, 'g-pt', 6);
  s += GEO.text(GEO.pt(O.x, 82), `${aDeg}° + ${bDeg}° + ${cDeg}°`, 'g-lab');
  s += GEO.text(GEO.pt(O.x, 318), ph ? '= 180° всегда!' : '= ?', 'g-num a');
  return s;
}

// Шаг 2 (Постер!): отрываем углы A и B и переносим к вершине C вдоль прямой l ∥ AB
function suDrawFly(ph, m) {
  const { A, B, C, aRaw, bRaw, aDeg, bDeg, cDeg } = suBoardTri(m);
  const ctr = GEO.centroid([A, B, C]);
  const t = m.fly, R = 62;
  let s = '';
  // Прямая l ∥ AB через вершину C
  s += GEO.seg(GEO.pt(75, C.y), GEO.pt(565, C.y), 'g-dash');
  s += GEO.poly([A, B, C], 'g-fig');

  // Призраки на старых местах
  if (t > 0.04) {
    s += suSectorDeg(A, 0, aRaw, R, 'su-sec-ghost');
    s += suSectorDeg(B, 180 - bRaw, bRaw, R, 'su-sec-ghost');
  }
  // Неподвижный угол C
  const [cs0, cs1] = GEO.span(C, A, B);
  s += suSectorDeg(C, cs0, cs1 - cs0, R, 'su-sec-c');

  // Летящий угол A: из A (0..aRaw) в C (180..180+aRaw) — поворот на +180°
  const pA = GEO.lerp(A, C, t), rotA = 180 * t;
  s += suSectorDeg(pA, rotA, aRaw, R, 'su-sec-a');

  // Летящий угол B: из B (180-bRaw..180) в C (360-bRaw..360) — поворот на +180°
  const pB = GEO.lerp(B, C, t), rotB = 180 * t;
  s += suSectorDeg(pB, 180 - bRaw + rotB, bRaw, R, 'su-sec-b');

  // Подписи углов
  s += GEO.angleText(A, B, C, `${aDeg}°`, 92, 'g-num a');
  s += GEO.angleText(B, A, C, `${bDeg}°`, 92, 'g-num b');
  s += GEO.angleText(C, A, B, `${cDeg}°`, 92, 'g-num');
  if (t > 0.85) {
    s += GEO.text(GEO.polar(C, 180 + aRaw / 2, 92), `${aDeg}°`, 'g-num a');
    s += GEO.text(GEO.polar(C, 360 - bRaw / 2, 92), `${bDeg}°`, 'g-num b');
  }
  s += GEO.vertex(A, 'A', ctr, 38, 'g-vl');
  s += GEO.vertex(B, 'B', ctr, 38, 'g-vl');
  s += GEO.vertex(C, 'C', GEO.pt(C.x, B.y), 40, 'g-vl');

  const rx = 785;
  if (ph || t > 0.85) {
    s += GEO.text(GEO.pt(rx, 130), 'Развёрнутый угол', 'g-lab a');
    s += GEO.text(GEO.pt(rx, 192), `${aDeg}° + ${cDeg}° + ${bDeg}°`, 'g-num');
    s += GEO.text(GEO.pt(rx, 254), '= 180°', 'g-num a');
  } else {
    s += GEO.text(GEO.pt(rx, 165), 'Сложим углы', 'g-lab');
    s += GEO.text(GEO.pt(rx, 220), 'у вершины C', 'g-lab b');
  }
  return s;
}

// Шаг 3: строгое доказательство через параллельную прямую l ∥ AB
function suDrawProof(ph, m) {
  const { A, B, C, aRaw, bRaw, aDeg, bDeg, cDeg } = suBoardTri(m);
  const ctr = GEO.centroid([A, B, C]);
  const L1 = GEO.pt(75, C.y), L2 = GEO.pt(565, C.y);
  const showA = m.proof === 'a' || m.proof === 'both';
  const showB = m.proof === 'b' || m.proof === 'both';
  let s = GEO.seg(L1, L2, 'g-hl') + GEO.parallel(L1, C, 1) + GEO.parallel(A, B, 1);
  s += GEO.poly([A, B, C], 'g-fig');
  if (showA) {
    s += suSectorDeg(A, 0, aRaw, 54, 'su-sec-a');
    s += suSectorDeg(C, 180, aRaw, 54, 'su-sec-a');
    s += GEO.arcs(A, B, C, 1, 34) + GEO.arcs(C, L1, A, 1, 34);
    s += GEO.angleText(A, B, C, `${aDeg}°`, 86, 'g-num a');
    s += GEO.text(GEO.polar(C, 180 + aRaw / 2, 86), `${aDeg}°`, 'g-num a');
  }
  if (showB) {
    s += suSectorDeg(B, 180 - bRaw, bRaw, 54, 'su-sec-b');
    s += suSectorDeg(C, 360 - bRaw, bRaw, 54, 'su-sec-b');
    s += GEO.arcs(B, A, C, 2, 30) + GEO.arcs(C, L2, B, 2, 30);
    s += GEO.angleText(B, A, C, `${bDeg}°`, 86, 'g-num b');
    s += GEO.text(GEO.polar(C, 360 - bRaw / 2, 86), `${bDeg}°`, 'g-num b');
  }
  const [cs0, cs1] = GEO.span(C, A, B);
  s += suSectorDeg(C, cs0, cs1 - cs0, 48, 'su-sec-c');
  s += GEO.angleText(C, A, B, `${cDeg}°`, 86, 'g-num');
  s += GEO.vertex(A, 'A', ctr, 38, 'g-vl');
  s += GEO.vertex(B, 'B', ctr, 38, 'g-vl');
  s += GEO.vertex(C, 'C', GEO.pt(C.x, B.y), 46, 'g-vl');

  const rx = 785;
  s += GEO.text(GEO.pt(rx, 115), 'l ∥ AB', 'g-num a');
  s += GEO.text(GEO.pt(rx, 175), 'Накрест лежащие', 'g-lab');
  s += GEO.text(GEO.pt(rx, 225), 'углы равны!', 'g-lab b');
  s += GEO.text(GEO.pt(rx, 290), `${aDeg}° + ${cDeg}° + ${bDeg}° = 180°`, 'g-lab a');
  return s;
}

// Шаг 4: контрпример — два угла, сумма >= 180° → лучи не пересекаются
function suDrawCounter(ph, m) {
  const A = GEO.pt(210, 320), B = GEO.pt(460, 320);
  const a = Math.round(m.angA), b = Math.round(m.angB), sum = a + b;
  const dirA = GEO.polar(A, a, 280), dirB = GEO.polar(B, 180 - b, 280);
  const hit = sum < 178 ? GEO.cross(A, dirA, B, dirB) : null;
  const visibleHit = hit && hit.y > 40 && hit.y < 315 && hit.x > 60 && hit.x < 640;
  let s = '';
  if (visibleHit) {
    s += GEO.poly([A, B, hit], 'g-fig');
    s += GEO.dot(hit, 'g-pt', 7);
    s += GEO.angleText(hit, A, B, `${180 - sum}°`, 70, 'g-num a');
  } else {
    s += GEO.seg(A, B, 'g-ln');
    s += GEO.arrow(A, GEO.polar(A, a, 210), 'g-arrow', 16);
    s += GEO.arrow(B, GEO.polar(B, 180 - b, 210), 'g-arrow', 16);
  }
  s += suSectorDeg(A, 0, a, 46, 'su-sec-a');
  s += suSectorDeg(B, 180 - b, b, 46, 'su-sec-b');
  s += GEO.text(GEO.polar(A, a / 2, 78), `${a}°`, 'g-num a');
  s += GEO.text(GEO.polar(B, 180 - b / 2, 78), `${b}°`, 'g-num b');
  s += GEO.text(GEO.pt(A.x, A.y + 34), 'A', 'g-vl');
  s += GEO.text(GEO.pt(B.x, B.y + 34), 'B', 'g-vl');

  const rx = 790;
  s += GEO.text(GEO.pt(rx, 115), `${a}° + ${b}° = ${sum}°`, sum >= 180 ? 'g-num b' : 'g-num a');
  if (sum >= 180) {
    s += GEO.text(GEO.pt(rx, 180), '≥ 180°', 'g-num b');
    s += GEO.text(GEO.pt(rx, 240), 'Лучи не сомкнутся', 'g-lab b');
    s += GEO.text(GEO.pt(rx, 290), 'Треугольника нет!', 'g-lab b');
  } else {
    s += GEO.text(GEO.pt(rx, 180), '< 180°', 'g-num a');
    s += GEO.text(GEO.pt(rx, 240), `∠C = 180° − ${sum}°`, 'g-lab');
    s += GEO.text(GEO.pt(rx, 295), `= ${180 - sum}°`, 'g-num a');
  }
  return s;
}

// Шаг 5: особые треугольники (прямоугольный, равнобедренный, равносторонний)
function suDrawSpecial(ph, m) {
  const kind = m.spKind;
  let A, B, C, s = '';
  const rx = 775;
  if (kind === 'right') {
    const a = GEO.clamp(Math.round(m.spAng), 20, 75), b = 90 - a;
    A = GEO.pt(160, 320); B = GEO.pt(490, 320);
    const h = Math.min(230, Math.round(330 * Math.tan(GEO.rad(a))));
    C = GEO.pt(160, 320 - Math.max(85, h));
    const realB = Math.round(GEO.angleAt(B, A, C)), realC = 90 - realB;
    s += GEO.poly([A, B, C], 'g-fig') + GEO.right(A, B, C, 22);
    s += suSectorDeg(B, 180 - GEO.angleAt(B, A, C), GEO.angleAt(B, A, C), 50, 'su-sec-b');
    const [cs0, cs1] = GEO.span(C, A, B);
    s += suSectorDeg(C, cs0, cs1 - cs0, 50, 'su-sec-a');
    s += GEO.angleText(B, A, C, `${a}°`, 82, 'g-num b');
    s += GEO.angleText(C, A, B, `${b}°`, 82, 'g-num a');
    s += GEO.text(GEO.pt(rx, 115), 'Прямоугольный', 'g-lab a');
    s += GEO.text(GEO.pt(rx, 178), `${a}° + ${b}° = 90°`, 'g-num a');
    s += GEO.text(GEO.pt(rx, 240), 'Сумма острых = 90°', 'g-lab');
  } else if (kind === 'iso') {
    const top = GEO.clamp(Math.round(m.spAng), 20, 140);
    const base = (180 - top) / 2;
    const radB = GEO.rad(base);
    const half = 155, hh = GEO.clamp(half * Math.tan(radB), 70, 235);
    A = GEO.pt(330 - half, 320); B = GEO.pt(330 + half, 320); C = GEO.pt(330, 320 - hh);
    s += GEO.poly([A, B, C], 'g-fig') + GEO.ticks(A, C, 1) + GEO.ticks(B, C, 1);
    s += suSectorDeg(A, 0, GEO.angleAt(A, B, C), 48, 'su-sec-a');
    s += suSectorDeg(B, 180 - GEO.angleAt(B, A, C), GEO.angleAt(B, A, C), 48, 'su-sec-a');
    const [cs0, cs1] = GEO.span(C, A, B);
    s += suSectorDeg(C, cs0, cs1 - cs0, 48, 'su-sec-b');
    const bStr = String(base).replace('.', ',');
    s += GEO.angleText(A, B, C, `${bStr}°`, 82, 'g-num a');
    s += GEO.angleText(B, A, C, `${bStr}°`, 82, 'g-num a');
    s += GEO.angleText(C, A, B, `${top}°`, 82, 'g-num b');
    s += GEO.text(GEO.pt(rx, 115), 'Равнобедренный', 'g-lab a');
    s += GEO.text(GEO.pt(rx, 178), `(180° − ${top}°) : 2`, 'g-lab');
    s += GEO.text(GEO.pt(rx, 240), `= ${bStr}°`, 'g-num a');
  } else {
    A = GEO.pt(185, 320); B = GEO.pt(475, 320); C = GEO.pt(330, 320 - Math.round(290 * Math.sqrt(3) / 2));
    s += GEO.poly([A, B, C], 'g-fig') + GEO.ticks(A, C, 1) + GEO.ticks(B, C, 1) + GEO.ticks(A, B, 1);
    s += suSectorDeg(A, 0, 60, 48, 'su-sec-a');
    s += suSectorDeg(B, 120, 60, 48, 'su-sec-a');
    s += suSectorDeg(C, 240, 60, 48, 'su-sec-a');
    s += GEO.angleText(A, B, C, '60°', 82, 'g-num a');
    s += GEO.angleText(B, A, C, '60°', 82, 'g-num a');
    s += GEO.angleText(C, A, B, '60°', 82, 'g-num a');
    s += GEO.text(GEO.pt(rx, 115), 'Равносторонний', 'g-lab a');
    s += GEO.text(GEO.pt(rx, 178), '180° : 3 = 60°', 'g-num a');
    s += GEO.text(GEO.pt(rx, 240), 'Все углы по 60°', 'g-lab');
  }
  return s;
}

// Шаг 6: определение внешнего угла (смежный с внутренним)
function suDrawExtDef(ph, m) {
  const { A, B, C, bRaw, bDeg } = suBoardTri(m);
  const ctr = GEO.centroid([A, B, C]);
  const D = GEO.pt(680, B.y);
  const extDeg = 180 - bDeg;
  let s = GEO.poly([A, B, C], 'g-fig') + GEO.seg(B, D, 'g-hl');
  s += suSectorDeg(B, 180 - bRaw, bRaw, 56, 'su-sec-b');
  s += suSectorDeg(B, 0, 180 - bRaw, 64, 'su-sec-a');
  s += GEO.angleText(B, A, C, `${bDeg}°`, 90, 'g-num b');
  s += GEO.text(GEO.polar(B, (180 - bRaw) / 2, 98), ph ? `${extDeg}°` : '?', 'g-num a');
  s += GEO.vertex(A, 'A', ctr, 38, 'g-vl');
  s += GEO.vertex(B, 'B', GEO.pt(B.x, C.y), 40, 'g-vl');
  s += GEO.vertex(C, 'C', GEO.pt(C.x, B.y), 46, 'g-vl');
  s += GEO.text(GEO.pt(D.x + 18, D.y), 'D', 'g-vl');

  const rx = 815;
  s += GEO.text(GEO.pt(rx, 120), 'Смежные углы', 'g-lab');
  s += GEO.text(GEO.pt(rx, 180), `${bDeg}° + ${ph ? extDeg + '°' : '?'} = 180°`, 'g-num a');
  if (ph) s += GEO.text(GEO.pt(rx, 245), `∠CBD = ${extDeg}°`, 'g-num a');
  return s;
}

// Шаг 7: два несмежных угла A и C перелетают во внешний угол CBD!
function suDrawExtFly(ph, m) {
  const { A, B, C, aRaw, bRaw, cRaw, aDeg, bDeg, cDeg } = suBoardTri(m);
  const ctr = GEO.centroid([A, B, C]);
  const D = GEO.pt(675, B.y);
  const t = m.extFly, R = 62;
  const extDeg = aDeg + cDeg;
  let s = GEO.poly([A, B, C], 'g-fig') + GEO.seg(B, D, 'g-hl');

  // Призраки на местах A и C
  const [cs0, cs1] = GEO.span(C, A, B);
  if (t > 0.04) {
    s += suSectorDeg(A, 0, aRaw, R, 'su-sec-ghost');
    s += suSectorDeg(C, cs0, cs1 - cs0, R, 'su-sec-ghost');
  }
  // Контур внешнего угла
  s += GEO.arc(B, 0, 180 - bRaw, R, 'g-mark');

  // Угол A (0..aRaw) параллельно переносится в B (0..aRaw) — без поворота!
  const pA = GEO.lerp(A, B, t);
  s += suSectorDeg(pA, 0, aRaw, R, 'su-sec-a');

  // Угол C (cs0..cs1) перелетает в B и поворачивается на 180° в [aRaw .. aRaw + cRaw = 180 - bRaw]!
  const pC = GEO.lerp(C, B, t);
  const targetC0 = aRaw;
  const startC0 = cs0 + (targetC0 - cs0 + (targetC0 < cs0 ? 360 : 0) > 180 ? (targetC0 - cs0 - 360) * t : (targetC0 - cs0) * t);
  s += suSectorDeg(pC, startC0, cRaw, R, 'su-sec-c');

  s += GEO.angleText(A, B, C, `${aDeg}°`, 92, 'g-num a');
  s += GEO.angleText(C, A, B, `${cDeg}°`, 92, 'g-num');
  if (t > 0.85) {
    s += GEO.text(GEO.polar(B, aRaw / 2, 95), `${aDeg}°`, 'g-num a');
    s += GEO.text(GEO.polar(B, aRaw + cRaw / 2, 95), `${cDeg}°`, 'g-num');
  }
  s += GEO.vertex(A, 'A', ctr, 38, 'g-vl');
  s += GEO.vertex(B, 'B', GEO.pt(B.x, C.y), 40, 'g-vl');
  s += GEO.vertex(C, 'C', GEO.pt(C.x, B.y), 40, 'g-vl');
  s += GEO.text(GEO.pt(D.x + 18, D.y), 'D', 'g-vl');

  const rx = 815;
  if (ph || t > 0.85) {
    s += GEO.text(GEO.pt(rx, 125), '∠CBD = ∠A + ∠C', 'g-lab a');
    s += GEO.text(GEO.pt(rx, 185), `${aDeg}° + ${cDeg}° = ${extDeg}°`, 'g-num a');
  } else {
    s += GEO.text(GEO.pt(rx, 165), 'Перенесём ∠A и ∠C', 'g-lab');
    s += GEO.text(GEO.pt(rx, 220), 'во внешний угол', 'g-lab b');
  }
  return s;
}

// Шаг 8: ловушка «сумма ЛЮБЫХ двух углов?»
function suDrawExtTrap(ph, m, e) {
  const a = e.trapA, b = e.trapB, c = 180 - a - b, ext = a + c;
  const good = m.trapPick === 'good';
  const A = GEO.pt(125, 315), B = GEO.pt(475, 315);
  const radA = GEO.rad(a), radB = GEO.rad(b), radC = GEO.rad(c);
  const sideAC = 350 * Math.sin(radB) / Math.sin(radC);
  const C = GEO.pt(A.x + sideAC * Math.cos(radA), A.y - sideAC * Math.sin(radA));
  const D = GEO.pt(630, B.y);
  const ctr = GEO.centroid([A, B, C]);
  let s = GEO.poly([A, B, C], 'g-fig') + GEO.seg(B, D, 'g-hl');
  s += suSectorDeg(B, 0, 180 - b, 54, 'su-sec-a');
  if (good) {
    s += suSectorDeg(A, 0, a, 50, 'su-sec-a');
    const [cs0, cs1] = GEO.span(C, A, B);
    s += suSectorDeg(C, cs0, cs1 - cs0, 50, 'su-sec-a');
  } else {
    s += suSectorDeg(B, 180 - b, b, 50, 'su-sec-b');
    const [cs0, cs1] = GEO.span(C, A, B);
    s += suSectorDeg(C, cs0, cs1 - cs0, 50, 'su-sec-b');
  }
  s += GEO.angleText(A, B, C, `${a}°`, 82, good ? 'g-num a' : 'g-lab');
  s += GEO.angleText(B, A, C, `${b}°`, 82, good ? 'g-lab' : 'g-num b');
  s += GEO.angleText(C, A, B, `${c}°`, 82, good ? 'g-num a' : 'g-num b');
  s += GEO.text(GEO.polar(B, (180 - b) / 2, 86), `${ext}°`, 'g-num a');
  s += GEO.vertex(A, 'A', ctr, 38, 'g-vl');
  s += GEO.vertex(B, 'B', GEO.pt(B.x, C.y), 40, 'g-vl');
  s += GEO.vertex(C, 'C', GEO.pt(C.x, B.y), 40, 'g-vl');
  s += GEO.text(GEO.pt(D.x + 18, D.y), 'D', 'g-vl');

  const rx = 805;
  s += GEO.text(GEO.pt(rx, 110), `Внешний = ${ext}°`, 'g-num a');
  if (good) {
    s += GEO.text(GEO.pt(rx, 175), `∠A + ∠C = ${a}° + ${c}°`, 'g-lab a');
    s += GEO.text(GEO.pt(rx, 235), `= ${ext}° ✓`, 'g-num a');
  } else {
    s += GEO.text(GEO.pt(rx, 175), `∠B + ∠C = ${b}° + ${c}°`, 'g-lab b');
    s += GEO.text(GEO.pt(rx, 235), `= ${b + c}° ≠ ${ext}° ✗`, 'g-num b');
  }
  return s;
}

// Шаг 9: живая задача — равнобедренный треугольник и внешний угол при основании
function suDrawIsoExt(ph, m) {
  const ext = Math.round(m.isoExt), base = 180 - ext, top = 180 - 2 * base;
  const half = 140, hh = GEO.clamp(half * Math.tan(GEO.rad(base)), 75, 225);
  const A = GEO.pt(280 - half, 315), B = GEO.pt(280 + half, 315), C = GEO.pt(280, 315 - hh);
  const D = GEO.pt(565, B.y);
  const ctr = GEO.centroid([A, B, C]);
  let s = GEO.poly([A, B, C], 'g-fig') + GEO.seg(B, D, 'g-hl');
  s += GEO.ticks(A, C, 1) + GEO.ticks(B, C, 1);
  s += suSectorDeg(B, 0, 180 - GEO.angleAt(B, A, C), 52, 'su-sec-b');
  s += suSectorDeg(A, 0, GEO.angleAt(A, B, C), 48, 'su-sec-a');
  s += suSectorDeg(B, 180 - GEO.angleAt(B, A, C), GEO.angleAt(B, A, C), 48, 'su-sec-a');
  s += GEO.text(GEO.polar(B, (180 - GEO.angleAt(B, A, C)) / 2, 84), `${ext}°`, 'g-num b');
  s += GEO.angleText(A, B, C, ph ? `${base}°` : '?', 82, 'g-num a');
  s += GEO.angleText(C, A, B, ph ? `${top}°` : '?', 82, 'g-num');
  s += GEO.vertex(A, 'A', ctr, 38, 'g-vl');
  s += GEO.vertex(B, 'B', GEO.pt(B.x, C.y), 40, 'g-vl');
  s += GEO.vertex(C, 'C', GEO.pt(C.x, B.y), 40, 'g-vl');
  s += GEO.text(GEO.pt(D.x + 18, D.y), 'D', 'g-vl');

  const rx = 785;
  s += GEO.text(GEO.pt(rx, 105), `Внешний = ${ext}°`, 'g-num b');
  if (ph) {
    s += GEO.text(GEO.pt(rx, 165), `∠B = ∠A = ${base}°`, 'g-num a');
    s += GEO.text(GEO.pt(rx, 225), `∠C = 180° − 2·${base}°`, 'g-lab');
    s += GEO.text(GEO.pt(rx, 285), `= ${top}°`, 'g-num a');
  } else {
    s += GEO.text(GEO.pt(rx, 185), 'AC = BC', 'g-lab');
    s += GEO.text(GEO.pt(rx, 240), 'Найди ∠A, ∠B, ∠C', 'g-lab a');
  }
  return s;
}

// Шаг 10: итоговая чистая шпаргалка из 3 схем
function suDrawSummary() {
  let s = '';
  // 1. Сумма углов (центр x=170)
  const A1 = GEO.pt(85, 220), B1 = GEO.pt(255, 220), C1 = GEO.pt(155, 95);
  s += GEO.poly([A1, B1, C1], 'g-fig');
  s += suSectorDeg(A1, 0, GEO.angleAt(A1, B1, C1), 34, 'su-sec-a');
  s += suSectorDeg(B1, 180 - GEO.angleAt(B1, A1, C1), GEO.angleAt(B1, A1, C1), 34, 'su-sec-b');
  const [c10, c11] = GEO.span(C1, A1, B1);
  s += suSectorDeg(C1, c10, c11 - c10, 34, 'su-sec-c');
  s += GEO.text(GEO.pt(170, 48), 'Сумма углов', 'g-lab');
  s += GEO.text(GEO.pt(170, 290), 'α + β + γ = 180°', 'g-num a');

  // 2. Прямоугольный (центр x=490)
  const A2 = GEO.pt(410, 220), B2 = GEO.pt(575, 220), C2 = GEO.pt(410, 100);
  s += GEO.poly([A2, B2, C2], 'g-fig') + GEO.right(A2, B2, C2, 18);
  s += suSectorDeg(B2, 180 - GEO.angleAt(B2, A2, C2), GEO.angleAt(B2, A2, C2), 34, 'su-sec-b');
  const [c20, c21] = GEO.span(C2, A2, B2);
  s += suSectorDeg(C2, c20, c21 - c20, 34, 'su-sec-a');
  s += GEO.text(GEO.pt(492, 48), 'Прямоугольный', 'g-lab');
  s += GEO.text(GEO.pt(492, 290), 'α + β = 90°', 'g-num a');

  // 3. Внешний угол (центр x=805)
  const A3 = GEO.pt(695, 220), B3 = GEO.pt(825, 220), C3 = GEO.pt(760, 100), D3 = GEO.pt(915, 220);
  s += GEO.poly([A3, B3, C3], 'g-fig') + GEO.seg(B3, D3, 'g-hl');
  s += suSectorDeg(A3, 0, GEO.angleAt(A3, B3, C3), 34, 'su-sec-a');
  const [c30, c31] = GEO.span(C3, A3, B3);
  s += suSectorDeg(C3, c30, c31 - c30, 34, 'su-sec-c');
  s += suSectorDeg(B3, 0, 180 - GEO.angleAt(B3, A3, C3), 36, 'su-sec-b');
  s += GEO.text(GEO.pt(805, 48), 'Внешний угол', 'g-lab');
  s += GEO.text(GEO.pt(805, 290), '∠вн = α + γ', 'g-num a');

  s += GEO.text(GEO.pt(490, 362), 'Внешний угол = сумма двух несмежных внутренних', 'g-lab b');
  return s;
}

function buildSteps(e) {
  const cHandle = m => ({
    id: 'c', at: GEO.pt(m.cx, m.cy), label: 'Двигать вершину C',
    move(m, p) { m.cx = GEO.clamp(p.x, 115, 515); m.cy = GEO.clamp(p.y, 58, 225); },
    key(m, dx, dy, fine) { const s = fine ? 5 : 20; m.cx = GEO.clamp(m.cx + dx * s, 115, 515); m.cy = GEO.clamp(m.cy + dy * s, 58, 225); },
  });

  return [
    {
      q: 'Потянем вершину C треугольника куда угодно. Изменится ли сумма его трёх углов?',
      a: m => {
        const { aDeg, bDeg, cDeg } = suBoardTri(m);
        return `Нет! Углы меняются (${aDeg}°, ${bDeg}°, ${cDeg}°), а их сумма всегда равна 180°.`;
      },
      note: 'Тяните вершину C мышью. Пусть класс следит за полукругом справа: сектора перераспределяются, но всегда смыкаются ровно в 180°.',
      live: {
        enter(m) { m.cx = e.cx; m.cy = e.cy; },
        reveal() { liveTo([{ cx: 190, cy: 85 }, { cx: 470, cy: 125 }], 900); },
        handles: m => [cHandle(m)],
      },
      draw: suDrawFree,
      rec: (ph, m) => {
        const { aDeg, bDeg, cDeg } = suBoardTri(m);
        return ph ? [`∠A + ∠B + ∠C = ${aDeg}° + ${bDeg}° + ${cDeg}° = 180°.`] : [];
      },
    },
    {
      q: 'Как убедиться, что три угла треугольника складываются в развёрнутый угол 180°?',
      a: 'Оторвём углы A и B и перенесём их к вершине C — все три угла ровно лягут вдоль одной прямой!',
      note: 'Попросите класс предсказать, что получится у вершины C. Нажмите «Показать ответ», затем подвигайте ползунок переноса туда-обратно.',
      live: {
        enter(m) { m.cx = e.cx; m.cy = e.cy; m.fly = 0; },
        reveal() { liveTo({ fly: 1 }, 1200); },
        controls: () => [{
          id: 'fly', type: 'range', label: 'Перенос углов', min: 0, max: 100, step: 5,
          get: m => Math.round(m.fly * 100), set(m, v) { m.fly = v / 100; },
          text: m => `${Math.round(m.fly * 100)}%`,
        }],
      },
      draw: suDrawFly,
      rec: ph => ph ? ['Теорема: сумма углов треугольника равна 180°.'] : [],
    },
    {
      q: 'Как доказать теорему строго? Проведём через вершину C прямую l ∥ AB.',
      a: 'Углы при прямой l равны углам A и B как накрест лежащие при l ∥ AB. Вместе с ∠C они образуют развёрнутый угол 180°.',
      note: 'Переключайте подсветку углов A и B и двигайте вершину C: равенство накрест лежащих углов сохраняется для любого треугольника.',
      live: {
        enter(m) { m.proof = 'both'; },
        handles: m => [cHandle(m)],
        controls: () => [{
          id: 'proof', type: 'choice', label: 'Показать пару',
          options: [['a', 'Угол A'], ['b', 'Угол B'], ['both', 'Оба']],
          get: m => m.proof, set(m, v) { m.proof = v; },
        }],
      },
      draw: suDrawProof,
      rec: ph => ph ? ['Через C проводим l ∥ AB → накрест лежащие углы равны → ∠A + ∠B + ∠C = 180°.'] : [],
    },
    {
      q: 'Может ли в треугольнике быть два прямых угла (90° и 90°) или два тупых угла?',
      a: m => {
        const s = Math.round(m.angA) + Math.round(m.angB);
        return s >= 180
          ? `Нет! Уже два угла дают ${s}° ≥ 180° — лучи не пересекутся, на третий угол ничего не остаётся.`
          : `Пока сумма ${s}° < 180°, треугольник есть. Увеличь углы до 90° и больше — лучи разойдутся!`;
      },
      note: 'Сначала прогноз класса. «Показать ответ» увеличит углы до 90° и 95°: стороны перестанут смыкаться. Подвигайте ползунки.',
      live: {
        enter(m) { m.angA = 60; m.angB = 50; },
        reveal() { liveTo({ angA: 90, angB: 95 }, 1100); },
        controls: () => [
          { id: 'angA', type: 'range', label: 'Угол A', min: 30, max: 130, step: 5, get: m => Math.round(m.angA), set(m, v) { m.angA = v; }, text: m => `${Math.round(m.angA)}°` },
          { id: 'angB', type: 'range', label: 'Угол B', min: 30, max: 130, step: 5, get: m => Math.round(m.angB), set(m, v) { m.angB = v; }, text: m => `${Math.round(m.angB)}°` },
        ],
      },
      draw: suDrawCounter,
      rec: ph => ph ? ['В треугольнике не бывает двух прямых или двух тупых углов.'] : [],
    },
    {
      q: 'Как быстро считать углы в прямоугольном, равнобедренном и равностороннем треугольниках?',
      a: 'В прямоугольном сумма острых равна 90°. В равнобедренном углы при основании равны. В равностороннем все углы по 60°.',
      note: 'Переключайте вид треугольника и двигайте ползунок угла — класс формулирует короткие правила устного счёта.',
      live: {
        enter(m) { m.spKind = 'right'; m.spAng = 35; },
        controls: m => [
          {
            id: 'spKind', type: 'choice', label: 'Вид',
            options: [['right', 'Прямоуг.'], ['iso', 'Равнобедр.'], ['equil', 'Равностор.']],
            get: m => m.spKind, set(m, v) { m.spKind = v; if (v === 'right' && m.spAng > 75) m.spAng = 35; },
          },
          m.spKind !== 'equil' ? {
            id: 'spAng', type: 'range', label: m.spKind === 'right' ? 'Острый угол' : 'Угол при вершине',
            min: 20, max: m.spKind === 'right' ? 75 : 140, step: 5,
            get: m => Math.round(m.spAng), set(m, v) { m.spAng = v; }, text: m => `${Math.round(m.spAng)}°`,
          } : null,
        ],
      },
      draw: suDrawSpecial,
      rec: ph => ph ? ['Прямоугольный: α + β = 90°. Равносторонний: все углы по 60°.'] : [],
    },
    {
      q: 'Продлим сторону AB за вершину B. Как связан внешний угол CBD с внутренним углом B?',
      a: m => {
        const { bDeg } = suBoardTri(m);
        return `Они смежные, поэтому в сумме дают 180°: ∠CBD = 180° − ${bDeg}° = ${180 - bDeg}°.`;
      },
      note: 'Потяните вершину C: внешний и внутренний углы при вершине B всегда дополняют друг друга до развёрнутого.',
      live: {
        enter(m) { m.cx = e.cx; m.cy = e.cy; },
        handles: m => [cHandle(m)],
      },
      draw: suDrawExtDef,
      rec: ph => ph ? ['Внешний угол — смежный с внутренним углом треугольника: ∠CBD = 180° − ∠B.'] : [],
    },
    {
      q: 'Как внешний угол CBD связан с двумя другими углами треугольника — A и C?',
      a: m => {
        const { aDeg, cDeg } = suBoardTri(m);
        return `Внешний угол равен сумме двух несмежных внутренних: ∠CBD = ${aDeg}° + ${cDeg}° = ${aDeg + cDeg}°.`;
      },
      note: 'Пусть класс предскажет, поместятся ли углы A и C внутрь внешнего угла. Нажмите «Показать ответ» — они перелетят прямо туда!',
      live: {
        enter(m) { m.cx = e.cx; m.cy = e.cy; m.extFly = 0; },
        reveal() { liveTo({ extFly: 1 }, 1200); },
        controls: () => [{
          id: 'extFly', type: 'range', label: 'Перенос во внешний', min: 0, max: 100, step: 5,
          get: m => Math.round(m.extFly * 100), set(m, v) { m.extFly = v / 100; },
          text: m => `${Math.round(m.extFly * 100)}%`,
        }],
      },
      draw: suDrawExtFly,
      rec: ph => ph ? ['Внешний угол = сумма двух несмежных внутренних: ∠CBD = ∠A + ∠C.'] : [],
    },
    {
      q: `Углы треугольника ${e.trapA}°, ${e.trapB}° и ${180 - e.trapA - e.trapB}°. Верно ли, что внешний угол при B равен сумме любых двух углов?`,
      a: `Нет! Только двух несмежных (A и C): ${e.trapA}° + ${180 - e.trapA - e.trapB}° = ${180 - e.trapB}°. Если взять смежный угол B, сумма не совпадёт!`,
      note: 'Главная ловушка внешнего угла. Переключайте пары углов: со смежным углом B равенство нарушается.',
      live: {
        enter(m) { m.trapPick = 'bad'; },
        reveal(m) { m.trapPick = 'good'; },
        controls: () => [{
          id: 'trapPick', type: 'choice', label: 'Какие углы сложить',
          options: [['good', 'Несмежные A и C'], ['bad', 'Со смежным B и C']],
          get: m => m.trapPick, set(m, v) { m.trapPick = v; },
        }],
      },
      draw: (ph, m) => suDrawExtTrap(ph, m, e),
      rec: ph => ph ? ['Ловушка: складывай только два угла, НЕ смежные с внешним!'] : [],
    },
    {
      q: m => `В равнобедренном треугольнике AC = BC внешний угол при основании равен ${Math.round(m.isoExt)}°. Найди все углы треугольника.`,
      a: m => {
        const ext = Math.round(m.isoExt), base = 180 - ext, top = 180 - 2 * base;
        return `Смежный ∠B = 180° − ${ext}° = ${base}°, значит ∠A = ${base}°, а ∠C = 180° − 2 · ${base}° = ${top}°.`;
      },
      note: 'Попросите класс решить устно, затем откройте ответ и подвигайте ползунок внешнего угла, чтобы потренировать ещё 2–3 примера.',
      live: {
        enter(m) { m.isoExt = e.extIso; },
        controls: () => [{
          id: 'isoExt', type: 'range', label: 'Внешний угол', min: 100, max: 150, step: 2,
          get: m => Math.round(m.isoExt), set(m, v) { m.isoExt = v; }, text: m => `${Math.round(m.isoExt)}°`,
        }],
      },
      draw: suDrawIsoExt,
      rec: (ph, m) => {
        const ext = Math.round(m.isoExt), base = 180 - ext, top = 180 - 2 * base;
        return ph ? [`∠A = ∠B = 180° − ${ext}° = ${base}°;  ∠C = 180° − 2 · ${base}° = ${top}°.`] : [];
      },
    },
    {
      q: 'Собери три главных правила об углах треугольника.',
      a: 'Сумма углов — 180°. В прямоугольном сумма острых — 90°. Внешний угол равен сумме двух несмежных внутренних.',
      note: 'Класс проговаривает правила и ловушку внешнего угла. Дальше — раздатка с кодовым словом, билет на выход или тренажёр.',
      draw: suDrawSummary,
      rec: ph => ph ? [
        'α + β + γ = 180°   |   прямоуг.: α + β = 90°   |   ∠вн = α + γ',
        'Внешний угол — сумма именно двух несмежных внутренних углов.',
      ] : [],
    },
  ];
}
const BOARD = { previewUntil: 7, poster: 1 };
