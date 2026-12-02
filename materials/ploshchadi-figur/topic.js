// Тема «Площади: параллелограмм, треугольник, трапеция» (8 класс, геометрия).
// Живая доска: перекладывание частей, наклон «складывающейся рамки», сдвиг по рельсам,
// поворот копии на 180°, внешняя высота тупоугольного треугольника и превращение трапеции.
// Задачи: готовые чертежи и клетчатая бумага 1×1, кодовое слово, бланк ОГЭ, тренажёр.

// ================= Параметры =================
const CONFIG = {
  board: {
    // Два показа: устная разминка по готовым чертежам и «верно — неверно» на ловушках темы
    shows: ['warmup', 'truefalse'],
    a: 6, h: 4, bSide: 5, bTop: 3, a2: 10, ha2: 4, b2: 8, hb2: 5,
    previewDelay: 2200,
  },
  // Четыре листа: кодовое слово, бланк ОГЭ (8 класс), билет на выход и самостоятельная
  print: { formats: ['word', 'oge', 'exit', 'test'], variants: 25, traps: 1, space: false },
  home: { round: 10, points: [10, 15, 20], hintPenalty: 3, maxMultiplier: 3 },
};
const GEN_VERSION = 1;

// ================= Помощники для чертежей задач =================
const bad = (cat, msg) => ({ cat, msg });
const pfFmt = q => decStr(q);
const pfNum = v => String(Math.round(v * 10) / 10).replace('.', ',').replace('-', MINUS);
const pfQ = s => `<p class="pf-q">${s}</p>`;

function pfSVG(inner, label, vb = '0 0 400 260') {
  return `<svg class="pf-task" viewBox="${vb}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
}

// Вспомогательная подпись на чертеже задачи
const pfTxt = (p, s, cls = 'pf-n', anchor = 'middle') =>
  `<text class="${cls}" x="${GEO.f1(p.x)}" y="${GEO.f1(p.y)}" text-anchor="${anchor}" dominant-baseline="central">${s}</text>`;

// Ловушки для числовых задач: уникальные положительные значения, не равные ответу
function pfTraps(vals, ansQ) {
  const ak = keyQ(ansQ), seen = new Set([ak]), out = [];
  for (const v of vals) {
    const q = typeof v === 'number' ? Q(Math.round(v * 2), 2) : v;
    if (!q || q.n <= 0) continue;
    const k = keyQ(q);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ key: k, html: htmlQ(q) });
  }
  return out;
}

function pfWrong(T, t, x, cases) {
  for (const [v, cat, msg] of cases) {
    const q = typeof v === 'number' ? Q(Math.round(v * 2), 2) : v;
    if (q && qeq(x, q)) return bad(cat, `${msg} ${T.ok(t)}`);
  }
  return bad('calc', T.ok(t));
}

// Параллелограмм с точным наклоном по h / b (для задач para, para2, inv)
function pfParaFig(a, h, b, opts = {}) {
  const sinA = Math.min(0.92, Math.max(0.45, h / Math.max(b, h + 1)));
  const dxRatio = Math.sqrt(Math.max(0.08, 1 - sinA * sinA));
  const rawW = a + b * dxRatio;
  const u = Math.min(240 / rawW, 130 / h);
  const w = a * u, hh = h * u, sh = b * dxRatio * u;
  const x0 = (400 - (w + sh)) / 2, y0 = 195;
  const A = GEO.pt(x0, y0), D = GEO.pt(x0 + w, y0);
  const B = GEO.pt(x0 + sh, y0 - hh), C = GEO.pt(x0 + sh + w, y0 - hh);
  const H = GEO.pt(B.x, y0);
  let s = GEO.poly([A, B, C, D], 'pf-fill');
  if (opts.heightTo === 'b') {
    const K = GEO.project(B, C, D);
    s += GEO.seg(B, K, 'pf-h') + GEO.right(K, B, D, 13, 'pf-m');
    s += pfTxt(GEO.add(GEO.mid(B, K), GEO.pt(-14, 16)), opts.hLab ?? String(h), 'pf-n pf-hl');
  } else {
    s += GEO.seg(B, H, 'pf-h') + GEO.right(H, B, D, 13, 'pf-m');
    s += pfTxt(GEO.pt(B.x + 12, (B.y + H.y) / 2), opts.hLab ?? String(h), 'pf-n pf-hl', 'start');
  }
  if (opts.showA !== false) s += pfTxt(GEO.pt((A.x + D.x) / 2, y0 + 26), opts.aLab ?? String(a), 'pf-n');
  if (opts.showB) {
    const mb = opts.bRight ? GEO.mid(C, D) : GEO.mid(A, B);
    const off = opts.bRight ? GEO.pt(28, 6) : GEO.pt(-28, -6);
    s += pfTxt(GEO.add(mb, off), opts.bLab ?? String(b), 'pf-n');
  }
  if (opts.areaLab) s += pfTxt(GEO.pt((H.x + D.x) / 2 + 12, y0 - hh / 2), opts.areaLab, 'pf-n pf-acc');
  return pfSVG(s, 'Параллелограмм с высотой');
}

// Треугольник (остроугольный или тупоугольный с внешней высотой)
function pfTriFig(a, h, obtuse = false, opts = {}) {
  const ext = obtuse ? Math.max(2, Math.round(a * 0.35)) : 0;
  const totalW = a + ext;
  const u = Math.min(265 / totalW, 135 / h);
  const w = a * u, hh = h * u, ex = ext * u;
  const x0 = (400 - (w + ex)) / 2, y0 = 198;
  const A = GEO.pt(x0, y0), B = GEO.pt(x0 + w, y0);
  const C = obtuse ? GEO.pt(x0 + w + ex, y0 - hh) : GEO.pt(x0 + w * 0.36, y0 - hh);
  const H = GEO.pt(C.x, y0);
  let s = GEO.poly([A, B, C], 'pf-fill');
  if (obtuse) s += GEO.seg(B, H, 'pf-ext');
  s += GEO.seg(C, H, 'pf-h') + GEO.right(H, C, A, 13, 'pf-m');
  const hSide = obtuse ? 22 : (C.x - A.x < w / 2 ? 22 : -22);
  s += pfTxt(GEO.pt(C.x + hSide, (C.y + H.y) / 2), opts.hLab ?? String(h), 'pf-n pf-hl');
  s += pfTxt(GEO.pt((A.x + B.x) / 2, y0 + 26), opts.aLab ?? String(a), 'pf-n');
  if (opts.areaLab) s += pfTxt(GEO.pt((A.x + B.x + C.x) / 3, y0 - hh * 0.32), opts.areaLab, 'pf-n pf-acc');
  return pfSVG(s, obtuse ? 'Тупоугольный треугольник с внешней высотой' : 'Треугольник с высотой');
}

// Прямоугольный треугольник
function pfRTriFig(a, b, c) {
  const u = Math.min(230 / a, 140 / b);
  const w = a * u, hh = b * u;
  const x0 = (400 - w) / 2, y0 = 200;
  const A = GEO.pt(x0, y0), B = GEO.pt(x0 + w, y0), C = GEO.pt(x0, y0 - hh);
  let s = GEO.poly([A, B, C], 'pf-fill') + GEO.right(A, B, C, 15, 'pf-m');
  s += pfTxt(GEO.pt((A.x + B.x) / 2, y0 + 26), String(a), 'pf-n');
  s += pfTxt(GEO.pt(x0 - 24, (A.y + C.y) / 2), String(b), 'pf-n');
  if (c) s += pfTxt(GEO.add(GEO.mid(B, C), GEO.pt(20, -16)), String(c), 'pf-n');
  return pfSVG(s, 'Прямоугольный треугольник');
}

// Трапеция (равнобедренная/обычная или прямоугольная)
function pfTrapFig(a, b, h, right = false, opts = {}) {
  const u = Math.min(250 / a, 130 / h);
  const wa = a * u, wb = b * u, hh = h * u;
  const x0 = (400 - wa) / 2, y0 = 198;
  const off = right ? 0 : (wa - wb) * 0.38;
  const A = GEO.pt(x0, y0), D = GEO.pt(x0 + wa, y0);
  const B = GEO.pt(x0 + off, y0 - hh), C = GEO.pt(x0 + off + wb, y0 - hh);
  let s = GEO.poly([A, B, C, D], 'pf-fill');
  if (right) {
    s += GEO.right(A, B, D, 14, 'pf-m');
    s += pfTxt(GEO.pt(x0 - 24, y0 - hh / 2), opts.hLab ?? String(h), 'pf-n pf-hl');
  } else {
    const H = GEO.pt(B.x, y0);
    s += GEO.seg(B, H, 'pf-h') + GEO.right(H, B, D, 13, 'pf-m');
    s += pfTxt(GEO.pt(B.x + 22, y0 - hh / 2), opts.hLab ?? String(h), 'pf-n pf-hl');
  }
  s += pfTxt(GEO.pt((A.x + D.x) / 2, y0 + 26), opts.aLab ?? String(a), 'pf-n');
  s += pfTxt(GEO.pt((B.x + C.x) / 2, y0 - hh - 22), opts.bLab ?? String(b), 'pf-n');
  if (opts.areaLab) s += pfTxt(GEO.pt((A.x + D.x) / 2 + 24, y0 - hh / 2), opts.areaLab, 'pf-n pf-acc');
  return pfSVG(s, right ? 'Прямоугольная трапеция' : 'Трапеция с высотой');
}

// Чертёж на клетчатой бумаге 1×1 (для ОГЭ № 18)
function pfGridFig(t) {
  const cols = t.cols, rows = t.rows;
  const cell = Math.floor(Math.min(340 / cols, 210 / rows));
  const ox = Math.round((400 - cols * cell) / 2), oy = Math.round((250 - rows * cell) / 2);
  const P = ([gx, gy]) => GEO.pt(ox + gx * cell, oy + gy * cell);
  let s = `<rect class="pf-gbg" x="${ox}" y="${oy}" width="${cols * cell}" height="${rows * cell}"/>`;
  for (let i = 0; i <= cols; i++) s += `<line class="pf-gl" x1="${ox + i * cell}" y1="${oy}" x2="${ox + i * cell}" y2="${oy + rows * cell}"/>`;
  for (let j = 0; j <= rows; j++) s += `<line class="pf-gl" x1="${ox}" y1="${oy + j * cell}" x2="${ox + cols * cell}" y2="${oy + j * cell}"/>`;
  const pts = t.pts.map(P);
  s += `<polygon class="pf-fill" data-cell="${cell}" points="${pts.map(p => `${GEO.f1(p.x)},${GEO.f1(p.y)}`).join(' ')}"/>`;
  for (const p of pts) s += GEO.dot(p, 'pf-p', 4.5);
  return pfSVG(s, 'Фигура на клетчатой бумаге 1 на 1', '0 0 400 250');
}

// Чертёж выбора высоты (pickh)
function pfPickHFig(t) {
  const A = GEO.pt(60, 200), D = GEO.pt(330, 200), B = GEO.pt(145, 65), C = GEO.pt(355, 65);
  const H = GEO.pt(145, 200), M = GEO.pt(235, 200);
  const labs = t.labs; // [высота, наклонный, боковая]
  let s = t.fig === 'tri'
    ? GEO.poly([A, D, B], 'pf-fill')
    : GEO.poly([A, B, C, D], 'pf-fill');
  // три отрезка из вершины B: BH (высота), BM (наклонный), BA (боковая)
  s += GEO.seg(B, H, 'pf-h') + GEO.right(H, B, D, 13, 'pf-m');
  s += GEO.seg(B, M, 'pf-alt');
  s += pfTxt(GEO.pt(B.x, B.y - 22), 'B', 'pf-v');
  s += pfTxt(GEO.pt(A.x - 16, A.y + 18), 'A', 'pf-v');
  s += pfTxt(GEO.pt(D.x + 18, D.y + 18), t.fig === 'tri' ? 'C' : 'D', 'pf-v');
  if (t.fig === 'para') s += pfTxt(GEO.pt(C.x + 16, C.y - 14), 'C', 'pf-v');
  s += pfTxt(GEO.pt(H.x, H.y + 24), labs[0][1], 'pf-v pf-hl');
  s += pfTxt(GEO.pt(M.x, M.y + 24), labs[1][1], 'pf-v');
  // подпись третьего отрезка — на стороне AB (или BC)
  const thirdEnd = t.fig === 'tri' ? A : C;
  s += GEO.dot(H, 'pf-p', 4) + GEO.dot(M, 'pf-p', 4) + GEO.dot(B, 'pf-p', 4) + GEO.dot(thirdEnd, 'pf-p', 4);
  return pfSVG(s, 'Выбор высоты к основанию');
}

// ================= Типы заданий =================
const PF_PYTH = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]];

const TYPES = {
  // 1. Площадь параллелограмма (с «лишней» боковой стороной)
  para: {
    input: 'num', title: 'Площадь параллелограмма', oral: true,
    gen: rnd => {
      const a = int(rnd, 4, 14), h = int(rnd, 3, 9), b = h + int(rnd, 1, 5);
      return { a, h, b };
    },
    bad: t => t.a === t.b || t.a === t.h,
    fig: t => pfParaFig(t.a, t.h, t.b, { showB: true }),
    text: t => `S параллелограмма (a = ${t.a}, h = ${t.h})`,
    ask: t => TYPES.para.fig(t) + pfQ(`Найди площадь параллелограмма по данным на чертеже.`),
    sheet: t => TYPES.para.fig(t) + `<p>Найди площадь параллелограмма.</p>`,
    ans: t => Q(t.a * t.h),
    ok: t => `Площадь параллелограмма равна произведению основания на высоту к нему: ${t.a} · ${t.h} = ${t.a * t.h}. Боковая сторона ${t.b} здесь лишняя.`,
    wrong: (t, x) => pfWrong(TYPES.para, t, x, [
      [t.a * t.b, 'sides', `Ты умножил стороны ${t.a} · ${t.b}, а нужно основание умножить на высоту.`],
      [t.b * t.h, 'wrong_h', `Высота ${t.h} проведена к стороне ${t.a}, а не к стороне ${t.b}.`],
      [t.a * t.h / 2, 'twice', `Делить на 2 нужно у треугольника, а у параллелограмма S = a · h.`],
    ]),
    traps: t => pfTraps([t.a * t.b, t.b * t.h, t.a * t.h / 2, 2 * (t.a + t.b)], Q(t.a * t.h)),
    hints: t => [
      'Какое правило для площади параллелограмма? Нужна ли боковая сторона?',
      `Умножь основание ${t.a} на высоту ${t.h}, проведённую к нему.`,
    ],
  },

  // 2. Параллелограмм: выбор верной пары «основание — высота»
  para2: {
    input: 'num', title: 'Параллелограмм: две стороны и высота',
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['toA', 'toB']);
      const a = int(rnd, 6, 14), b = f === 'toB' ? int(rnd, Math.max(7, a + 1), 16) : int(rnd, 5, 13);
      const maxH = Math.min(a, b) - 1;
      const h = int(rnd, 4, Math.max(4, Math.min(9, maxH)));
      return { form: f, a, b, h };
    },
    bad: t => t.a === t.b || t.h >= t.b || t.h >= t.a || (t.form === 'toB' && t.b <= t.a),
    fig: t => pfParaFig(t.a, t.h, t.b, { showB: true, bRight: t.form === 'toB', heightTo: t.form === 'toB' ? 'b' : 'a' }),
    text: t => `S параллелограмма (a = ${t.a}, b = ${t.b}, h = ${t.h})`,
    ask: t => TYPES.para2.fig(t) + pfQ(`Найди площадь параллелограмма. Внимательно посмотри, к какой стороне проведена высота!`),
    sheet: t => TYPES.para2.fig(t) + `<p>Найди площадь параллелограмма.</p>`,
    ans: t => Q((t.form === 'toA' ? t.a : t.b) * t.h),
    ok: t => {
      const base = t.form === 'toA' ? t.a : t.b;
      return `Высота ${t.h} перпендикулярна стороне ${base}, поэтому S = ${base} · ${t.h} = ${base * t.h}.`;
    },
    wrong: (t, x) => {
      const base = t.form === 'toA' ? t.a : t.b, other = t.form === 'toA' ? t.b : t.a;
      return pfWrong(TYPES.para2, t, x, [
        [other * t.h, 'wrong_h', `Ты умножил высоту ${t.h} на сторону ${other}, но прямой угол стоит у стороны ${base}.`],
        [t.a * t.b, 'sides', `Ты перемножил стороны ${t.a} · ${t.b}, а нужно основание умножить на его высоту.`],
        [base * t.h / 2, 'twice', `Это параллелограмм, а не треугольник — делить на 2 не нужно.`],
      ]);
    },
    traps: t => {
      const base = t.form === 'toA' ? t.a : t.b, other = t.form === 'toA' ? t.b : t.a;
      return pfTraps([other * t.h, t.a * t.b, base * t.h / 2], Q(base * t.h));
    },
    hints: t => [
      'Посмотри на значок прямого угла: к какой стороне проведена высота?',
      `Высота ${t.h} проведена к стороне ${t.form === 'toA' ? t.a : t.b}. Перемножь их.`,
    ],
  },

  // 3. Площадь треугольника (остроугольный и тупоугольный с внешней высотой)
  tri: {
    input: 'num', title: 'Площадь треугольника', oral: true,
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['acute', 'obtuse']);
      const a = int(rnd, 4, 16), h = int(rnd, 3, 12);
      return { form: f, a, h };
    },
    bad: t => (t.a * t.h) % 2 !== 0 && t.a < 5,
    fig: t => pfTriFig(t.a, t.h, t.form === 'obtuse'),
    text: t => `S треугольника (a = ${t.a}, h = ${t.h})`,
    ask: t => TYPES.tri.fig(t) + pfQ(`Найди площадь треугольника по основанию и высоте на чертеже.`),
    sheet: t => TYPES.tri.fig(t) + `<p>Найди площадь треугольника.</p>`,
    ans: t => Q(t.a * t.h, 2),
    ok: t => `Площадь треугольника равна половине произведения основания на высоту: (${t.a} · ${t.h}) : 2 = ${pfFmt(Q(t.a * t.h, 2))}.`,
    wrong: (t, x) => pfWrong(TYPES.tri, t, x, [
      [t.a * t.h, 'half', `Ты забыл разделить на 2: ${t.a} · ${t.h} = ${t.a * t.h} — это площадь параллелограмма.`],
      [t.a + t.h, 'calc', `Площадь ищут умножением, а не сложением сторон.`],
    ]),
    traps: t => pfTraps([t.a * t.h, t.a * t.h / 2 + t.h, Math.max(1, t.a * t.h / 2 - t.a)], Q(t.a * t.h, 2)),
    hints: t => [
      t.form === 'obtuse' ? 'У тупоугольного треугольника высота падает на продолжение стороны, но формула та же.' : 'Треугольник — это половина параллелограмма с тем же основанием и высотой.',
      `Посчитай (${t.a} · ${t.h}) : 2.`,
    ],
  },

  // 4. Площадь прямоугольного треугольника (катеты и иногда лишняя гипотенуза)
  rtri: {
    input: 'num', title: 'Прямоугольный треугольник', oral: true,
    gen: rnd => {
      if (int(rnd, 0, 1)) {
        const [a, b, c] = pick(rnd, PF_PYTH);
        return int(rnd, 0, 1) ? { a, b, c } : { a: b, b: a, c };
      }
      const a = int(rnd, 3, 14), b = int(rnd, 4, 14);
      return { a, b, c: 0 };
    },
    bad: t => (t.a * t.b) % 2 !== 0,
    fig: t => pfRTriFig(t.a, t.b, t.c),
    text: t => `S прям. треугольника (катеты ${t.a} и ${t.b})`,
    ask: t => TYPES.rtri.fig(t) + pfQ(`Найди площадь прямоугольного треугольника.`),
    sheet: t => TYPES.rtri.fig(t) + `<p>Найди площадь прямоугольного треугольника.</p>`,
    ans: t => Q(t.a * t.b, 2),
    ok: t => `Площадь прямоугольного треугольника — половина произведения катетов: (${t.a} · ${t.b}) : 2 = ${t.a * t.b / 2}.${t.c ? ` Гипотенуза ${t.c} здесь не нужна.` : ''}`,
    wrong: (t, x) => pfWrong(TYPES.rtri, t, x, [
      [t.a * t.b, 'half', `Ты забыл разделить на 2: ${t.a} · ${t.b} = ${t.a * t.b} — это площадь прямоугольника.`],
      ...(t.c ? [
        [t.a * t.c / 2, 'wrong_h', `Ты умножил катет ${t.a} на гипотенузу ${t.c}, а нужны два катета — стороны прямого угла.`],
        [t.b * t.c / 2, 'wrong_h', `Ты умножил катет ${t.b} на гипотенузу ${t.c}, а нужны два катета — стороны прямого угла.`],
      ] : []),
    ]),
    traps: t => pfTraps([t.a * t.b, ...(t.c ? [t.a * t.c / 2, t.b * t.c / 2] : [t.a + t.b, t.a * t.b / 2 + t.a])], Q(t.a * t.b, 2)),
    hints: t => [
      'В прямоугольном треугольнике один катет — основание, а другой — высота к нему.',
      `Перемножь катеты ${t.a} и ${t.b} и раздели на 2.`,
    ],
  },

  // 5. Площадь трапеции
  trap: {
    input: 'num', title: 'Площадь трапеции', oral: true,
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['iso', 'right']);
      const b = int(rnd, 2, 10), a = b + int(rnd, 2, 10), h = int(rnd, 3, 10);
      return { form: f, a, b, h };
    },
    bad: t => ((t.a + t.b) * t.h) % 2 !== 0,
    fig: t => pfTrapFig(t.a, t.b, t.h, t.form === 'right'),
    text: t => `S трапеции (${t.a}, ${t.b}, h = ${t.h})`,
    ask: t => TYPES.trap.fig(t) + pfQ(`Найди площадь трапеции по данным на чертеже.`),
    sheet: t => TYPES.trap.fig(t) + `<p>Найди площадь трапеции.</p>`,
    ans: t => Q((t.a + t.b) * t.h, 2),
    ok: t => `Площадь трапеции равна произведению полусуммы оснований на высоту: ((${t.a} + ${t.b}) : 2) · ${t.h} = ${(t.a + t.b) * t.h / 2}.`,
    wrong: (t, x) => pfWrong(TYPES.trap, t, x, [
      [(t.a + t.b) * t.h, 'half', `Ты забыл разделить на 2: (${t.a} + ${t.b}) · ${t.h} — это площадь параллелограмма из двух таких трапеций.`],
      [(t.a - t.b) * t.h / 2, 'diff', `В формуле трапеции основания складывают (полусумма), а не вычитают.`],
      [t.a * t.h, 'sides', `Ты умножил только нижнее основание ${t.a} на высоту, как у параллелограмма.`],
      [t.b * t.h, 'sides', `Ты умножил только верхнее основание ${t.b} на высоту.`],
    ]),
    traps: t => pfTraps([(t.a + t.b) * t.h, (t.a - t.b) * t.h / 2, t.a * t.h, t.b * t.h], Q((t.a + t.b) * t.h, 2)),
    hints: t => [
      'Сложи два параллельных основания, раздели пополам и умножь на высоту.',
      `Посчитай ((${t.a} + ${t.b}) : 2) · ${t.h}.`,
    ],
  },

  // 6. Фигура на клетчатой бумаге 1×1 (ОГЭ № 18)
  gridfig: {
    input: 'num', title: 'Фигура на клетчатой бумаге',
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['para', 'tri', 'trap']);
      const cols = 10, rows = 6;
      const h = int(rnd, 3, 4), y1 = 1, y0 = y1 + h;
      if (f === 'para') {
        const a = int(rnd, 3, 6), sh = pick(rnd, [-2, -1, 1, 2, 3]);
        const x0 = sh < 0 ? int(rnd, 1 - sh, cols - 1 - a) : int(rnd, 1, cols - 1 - a - sh);
        return { form: f, cols, rows, a, b: a, h, pts: [[x0, y0], [x0 + sh, y1], [x0 + sh + a, y1], [x0 + a, y0]] };
      }
      if (f === 'tri') {
        const a = int(rnd, 3, 7);
        const x0 = int(rnd, 2, cols - 2 - a);
        const cx = int(rnd, 1, cols - 1);
        return { form: f, cols, rows, a, b: 0, h, pts: [[x0, y0], [x0 + a, y0], [cx, y1]] };
      }
      const b = int(rnd, 2, 5), a = b + int(rnd, 2, 4);
      const x0 = int(rnd, 1, cols - 1 - a);
      const off = int(rnd, 0, a - b);
      return { form: f, cols, rows, a, b, h, pts: [[x0, y0], [x0 + off, y1], [x0 + off + b, y1], [x0 + a, y0]] };
    },
    bad: t => t.pts.some(([x, y]) => x < 1 || x > t.cols - 1 || y < 1 || y > t.rows - 1),
    fig: t => pfGridFig(t),
    text: t => `S фигуры на клетках 1×1`,
    ask: t => TYPES.gridfig.fig(t) + pfQ(`Размер клетки 1 × 1. Найди площадь фигуры.`),
    sheet: t => TYPES.gridfig.fig(t) + `<p>Клетка 1 × 1. Найди площадь.</p>`,
    ans: t => t.form === 'para' ? Q(t.a * t.h) : t.form === 'tri' ? Q(t.a * t.h, 2) : Q((t.a + t.b) * t.h, 2),
    ok: t => {
      const s = pfFmt(TYPES.gridfig.ans(t));
      if (t.form === 'para') return `У параллелограмма основание ${t.a} кл., высота ${t.h} кл. Площадь: ${t.a} · ${t.h} = ${s}.`;
      if (t.form === 'tri') return `У треугольника основание ${t.a} кл., высота ${t.h} кл. Площадь: (${t.a} · ${t.h}) : 2 = ${s}.`;
      return `У трапеции основания ${t.a} и ${t.b} кл., высота ${t.h} кл. Площадь: ((${t.a} + ${t.b}) : 2) · ${t.h} = ${s}.`;
    },
    wrong: (t, x) => {
      const a = t.a, b = t.b, h = t.h;
      if (t.form === 'para') return pfWrong(TYPES.gridfig, t, x, [
        [a * h / 2, 'twice', `Это параллелограмм, а не треугольник — делить на 2 не нужно.`],
        [(a + 1) * h, 'grid', `Посчитай клетки основания внимательнее: их ${a}, а не ${a + 1}.`],
        [(a - 1) * h, 'grid', `Посчитай клетки основания внимательнее: их ${a}, а не ${a - 1}.`],
      ]);
      if (t.form === 'tri') return pfWrong(TYPES.gridfig, t, x, [
        [a * h, 'half', `Ты забыл разделить на 2: у треугольника S = ½ · a · h.`],
        [(a + 1) * h / 2, 'grid', `Посчитай клетки основания внимательнее: их ${a}, а не ${a + 1}.`],
        [a * (h + 1) / 2, 'grid', `Посчитай клетки высоты внимательнее: их ${h}, а не ${h + 1}.`],
      ]);
      return pfWrong(TYPES.gridfig, t, x, [
        [(a + b) * h, 'half', `Ты забыл разделить на 2: у трапеции берётся полусумма оснований.`],
        [(a - b) * h / 2, 'diff', `Основания трапеции нужно складывать, а не вычитать.`],
        [a * h, 'sides', `Ты умножил нижнее основание на высоту, как у параллелограмма.`],
      ]);
    },
    traps: t => {
      const a = t.a, b = t.b, h = t.h;
      const ans = TYPES.gridfig.ans(t);
      const list = t.form === 'para' ? [a * h / 2, (a + 1) * h, (a - 1) * h]
        : t.form === 'tri' ? [a * h, (a + 1) * h / 2, a * (h + 1) / 2]
        : [(a + b) * h, (a - b) * h / 2, a * h];
      return pfTraps(list, ans);
    },
    hints: t => {
      if (t.form === 'para') return ['Посчитай по клеткам длину горизонтального основания и высоту.', `Основание ${t.a}, высота ${t.h}. Умножь их.`];
      if (t.form === 'tri') return ['Посчитай по клеткам длину горизонтального основания и высоту к его прямой.', `Основание ${t.a}, высота ${t.h}. Посчитай (${t.a} · ${t.h}) : 2.`];
      return ['Посчитай по клеткам оба параллельных основания и высоту между ними.', `Основания ${t.a} и ${t.b}, высота ${t.h}. Полусумма оснований × высота.`];
    },
  },

  // 7. Обратная задача: найти высоту или основание по площади
  inv: {
    input: 'num', title: 'Найти высоту или основание по площади',
    gen: (rnd, form) => {
      const f = form || pick(rnd, ['para', 'tri', 'trap']);
      if (f === 'para') {
        const a = int(rnd, 5, 14), h = int(rnd, 3, 10);
        return { form: f, a, b: 0, h, S: a * h };
      }
      if (f === 'tri') {
        const a = int(rnd, 4, 16), h = int(rnd, 3, 12);
        return { form: f, a, b: 0, h, S: a * h / 2 };
      }
      const b = int(rnd, 3, 9), a = b + int(rnd, 2, 8), h = int(rnd, 3, 10);
      return { form: f, a, b, h, S: (a + b) * h / 2 };
    },
    bad: t => !Number.isInteger(t.S) || t.S <= 6,
    fig: t => t.form === 'para' ? pfParaFig(t.a, t.h, t.h + 2, { hLab: '?', areaLab: `S = ${t.S}` })
      : t.form === 'tri' ? pfTriFig(t.a, t.h, false, { hLab: '?', areaLab: `S = ${t.S}` })
      : pfTrapFig(t.a, t.b, t.h, false, { hLab: '?', areaLab: `S = ${t.S}` }),
    text: t => `Найти высоту h при S = ${t.S}`,
    ask: t => TYPES.inv.fig(t) + pfQ(t.form === 'trap'
      ? `Площадь трапеции равна ${t.S}, основания — ${t.a} и ${t.b}. Найди высоту.`
      : `Площадь ${t.form === 'para' ? 'параллелограмма' : 'треугольника'} равна ${t.S}, основание — ${t.a}. Найди высоту.`),
    sheet: t => TYPES.inv.fig(t) + `<p>S = ${t.S}. Найди высоту.</p>`,
    ans: t => Q(t.h),
    ok: t => {
      if (t.form === 'para') return `Из S = a · h получаем h = S : a = ${t.S} : ${t.a} = ${t.h}.`;
      if (t.form === 'tri') return `Из S = ½ · a · h получаем h = (2 · S) : a = ${2 * t.S} : ${t.a} = ${t.h}.`;
      return `Из S = ((a + b) : 2) · h получаем h = (2 · ${t.S}) : (${t.a} + ${t.b}) = ${2 * t.S} : ${t.a + t.b} = ${t.h}.`;
    },
    wrong: (t, x) => {
      if (t.form === 'para') return pfWrong(TYPES.inv, t, x, [
        [2 * t.h, 'twice', `У параллелограмма в формуле нет ½ — удваивать площадь не нужно.`],
        [t.S * t.a, 'calc', `Чтобы найти высоту, площадь нужно делить на основание, а не умножать.`],
      ]);
      if (t.form === 'tri') return pfWrong(TYPES.inv, t, x, [
        [t.h / 2, 'twice', `Ты разделил S на a, забыв сначала умножить площадь треугольника на 2.`],
        [2 * t.h, 'calc', `Проверь деление: 2 · ${t.S} = ${2 * t.S}, делим на ${t.a}.`],
      ]);
      return pfWrong(TYPES.inv, t, x, [
        [t.h / 2, 'twice', `Ты разделил S на сумму оснований, забыв сначала умножить S на 2.`],
        [2 * t.S / (t.a - t.b), 'diff', `В знаменателе нужна сумма оснований ${t.a} + ${t.b}, а не разность.`],
      ]);
    },
    traps: t => {
      const list = t.form === 'para' ? [2 * t.h, t.h + 2, Math.max(1, t.h - 2)]
        : [t.h / 2, 2 * t.h, t.h + 2];
      return pfTraps(list, Q(t.h));
    },
    hints: t => {
      if (t.form === 'para') return ['Вырази высоту из формулы S = a · h.', `Раздели площадь ${t.S} на основание ${t.a}.`];
      if (t.form === 'tri') return ['В формуле треугольника есть ½, поэтому сначала умножь площадь на 2.', `Посчитай (2 · ${t.S}) : ${t.a}.`];
      return ['Сначала найди полусумму оснований (a + b) : 2.', `Раздели площадь ${t.S} на полусумму оснований ${(t.a + t.b) / 2}.`];
    },
  },

  // 8. Выбор высоты к основанию (1 задание с выбором в варианте)
  pickh: {
    input: 'choice', title: 'Выбери высоту',
    options: [['BH', 'BH'], ['BM', 'BM'], ['BK', 'BK']],
    gen: rnd => {
      const fig = pick(rnd, ['para', 'tri']);
      const labs = shuffle(rnd, ['BH', 'BM', 'BK']); // labs[0] — высота с прямым углом
      return { fig, labs, ans: labs[0] };
    },
    fig: t => pfPickHFig(t),
    text: t => `Высота к основанию ${t.fig === 'tri' ? 'AC' : 'AD'}`,
    ask: t => TYPES.pickh.fig(t) + pfQ(`Какой из отрезков является высотой к основанию ${t.fig === 'tri' ? 'AC' : 'AD'}?`),
    sheet: t => TYPES.pickh.fig(t) + `<p>Какой отрезок — высота к ${t.fig === 'tri' ? 'AC' : 'AD'}?</p>`,
    ans: t => t.ans,
    key: t => t.ans,
    keyHTML: t => t.ans,
    ok: t => `Высота перпендикулярна основанию (образует угол 90°). По значку прямого угла на чертеже это отрезок ${t.ans}.`,
    wrong: t => bad('wrong_h', `Высота всегда образует с основанием угол 90°. На чертеже прямой угол отмечен у отрезка ${t.ans}, а не у выбранного отрезка.`),
    traps: t => ['BH', 'BM', 'BK'].filter(x => x !== t.ans).map(k => ({ key: k, html: k, cat: 'wrong_h' })),
    hints: () => [
      'Высота — это перпендикуляр к прямой, содержащей основание.',
      'Найди на чертеже значок прямого угла 90° у основания.',
    ],
  },
};

// ================= Категории ошибок =================
const CATS = {
  sides: ['Умножил стороны вместо основания на высоту', 'У параллелограмма S = a · h, а не a · b: боковая сторона длиннее высоты.'],
  half: ['Забыл разделить на 2', 'У треугольника S = ½ · a · h, у трапеции S = ((a + b) : 2) · h.'],
  twice: ['Перепутал коэффициент 2', 'У параллелограмма на 2 не делят; а при поиске высоты треугольника или трапеции площадь сначала удваивают.'],
  wrong_h: ['Высота не к тому основанию', 'Всегда ищи значок прямого угла 90°: перемножают именно ту сторону, к которой проведена высота.'],
  diff: ['Вычел основания трапеции вместо суммы', 'В формуле трапеции берётся полусумма оснований: (a + b) : 2.'],
  grid: ['Ошибка в подсчёте клеток', 'Считай целые отрезки-клетки вдоль основания и по перпендикуляру к нему.'],
  calc: ['Ошибка в вычислении', 'Проверь умножение и деление на 2 ещё раз.'],
};

// ================= Разделы тренажёра =================
const SECTIONS = [
  {
    title: 'Параллелограмм',
    text: 'Площадь по основанию и высоте, выбор нужной стороны при лишних данных.',
    types: ['para', 'para2', 'pickh'],
    ex: () => 'S = a · h',
  },
  {
    title: 'Треугольник',
    text: 'Остроугольный, тупоугольный (с внешней высотой) и прямоугольный треугольники.',
    types: ['tri', 'rtri'],
    ex: () => `S = ${F(Q(1, 2))} · a · h`,
  },
  {
    title: 'Трапеция, клетки и ОГЭ',
    text: 'Площадь трапеции, фигуры на клетчатой бумаге 1 × 1 и поиск высоты по площади.',
    types: ['trap', 'gridfig', 'inv'],
    ex: () => `S = <span class="frac"><span>a + b</span><span>2</span></span> · h`,
  },
];

// ================= Раздатка, ОГЭ, Билет, Самостоятельная =================
const KINDS_V1 = [
  ['para'],
  ['para2'],
  ['tri', 'acute'],
  ['tri', 'obtuse'],
  ['rtri'],
  ['trap'],
  ['gridfig'],
  ['pickh'],
];
const WORDS_V1 = ['ПЛОЩАДКИ', 'ВЫСОТАМИ', 'УГОЛЬНИК', 'ЦИРКУЛЕМ', 'ЛИНЕЙКАХ', 'ОТРЕЗКАМ', 'ПРАВИЛОМ', 'ВЕРШИНОЙ'];

const EXIT_V1 = [['para'], ['tri'], ['trap']];
const TEST_V1 = {
  parts: [['para'], ['para2'], ['tri', 'obtuse'], ['rtri'], ['trap'], ['gridfig']],
  points: [1, 2, 2, 1, 2, 2],
  grades: { 5: 9, 4: 7, 3: 5 },
};

const OGE_V1 = [
  ['para'],
  ['tri'],
  ['rtri'],
  ['trap'],
  ['gridfig', 'tri'],
  ['inv'],
];
function ogeTask(kind, rnd) {
  const [type, form] = kind;
  const t = generate(type, rnd, form);
  const ans = decStr(TYPES[type].ans(t));
  return { kind, t, ask: TYPES[type].sheet(t), ans };
}

const PRINT = {
  instr: 'Реши задачи по чертежам. Найди каждый ответ в таблице внизу и запиши его букву — получится слово.',
  about: 'Кодовое слово: 8 задач на готовых чертежах и клетках. В ключе под каждым ответом — ловушки с расшифровкой типичных ошибок.',
  ogeAbout: 'Бланк ОГЭ: 6 задач в формате заданий 17 и 18 ОГЭ (готовые чертежи, клетки 1×1, поиск высоты по площади). Ответы — числа в клеточки.',
  testInstr: 'Запиши краткое решение и ответ для каждой задачи. Высота всегда перпендикулярна основанию.',
};

// ================= Живая интерактивная доска =================
const PF_BOARD_EX = [
  { a: 6, h: 4, bSide: 5, bTop: 3, a2: 8, ha2: 5, b2: 10, hb2: 4 },
  { a: 7, h: 4, bSide: 5, bTop: 3, a2: 8, ha2: 6, b2: 12, hb2: 4 },
  { a: 8, h: 4, bSide: 5, bTop: 4, a2: 10, ha2: 6, b2: 15, hb2: 4 },
  { a: 6, h: 5, bSide: 6, bTop: 2, a2: 10, ha2: 6, b2: 12, hb2: 5 },
  { a: 8, h: 5, bSide: 6, bTop: 4, a2: 8, ha2: 5, b2: 10, hb2: 4 },
];
function boardExample(random, old) {
  if (!random) return { ...PF_BOARD_EX[0] };
  const pool = PF_BOARD_EX.filter(x => x.a !== old.a || x.h !== old.h);
  return { ...pool[Math.floor(Math.random() * pool.length)] };
}

const LIVE = {
  model: e => ({
    a: e.a, h: e.h, bSide: e.bSide, bTop: e.bTop,
    a2: e.a2, ha2: e.ha2, b2: e.b2, hb2: e.hb2,
    cells: false, cut: 0, shift: 2, tilt: 90, rotT: 0, cx: 2, pair: 'a', rotTr: 0, morphB: e.bTop,
  }),
  fix(m) {
    m.cut = GEO.clamp(m.cut, 0, 1);
    m.shift = GEO.clamp(Math.round(m.shift * 4) / 4, -2, 3.5);
    m.tilt = GEO.clamp(Math.round(m.tilt), 15, 90);
    m.rotT = GEO.clamp(Math.round(m.rotT), 0, 180);
    m.cx = GEO.clamp(Math.round(m.cx * 4) / 4, -2, m.a + 2);
    m.rotTr = GEO.clamp(Math.round(m.rotTr), 0, 180);
    m.morphB = GEO.clamp(Math.round(m.morphB * 2) / 2, 0, m.a);
    if (m.pair !== 'a' && m.pair !== 'b') m.pair = 'a';
  },
  ok: m => [m.cut, m.shift, m.tilt, m.rotT, m.cx, m.rotTr, m.morphB].every(Number.isFinite)
    && m.tilt >= 15 && m.tilt <= 90 && m.morphB >= 0 && m.morphB <= m.a,
};

// Лёгкая сетка клеток в границах [x0..x0+cols*u, y1..y1+rows*u]
function pfBoardGrid(x0, y1, cols, rows, u) {
  let s = '';
  for (let i = 0; i <= cols; i++) s += `<line class="pf-bg-gl" x1="${GEO.f1(x0 + i * u)}" y1="${GEO.f1(y1)}" x2="${GEO.f1(x0 + i * u)}" y2="${GEO.f1(y1 + rows * u)}"/>`;
  for (let j = 0; j <= rows; j++) s += `<line class="pf-bg-gl" x1="${GEO.f1(x0)}" y1="${GEO.f1(y1 + j * u)}" x2="${GEO.f1(x0 + cols * u)}" y2="${GEO.f1(y1 + j * u)}"/>`;
  return s;
}

// Шаг 1: прямоугольник и параллелограмм рядом
function pfDrawIntro(ph, m) {
  const u = Math.min(44, Math.floor(260 / m.a), Math.floor(190 / m.h));
  const w = m.a * u, hh = m.h * u, sh = 1.6 * u, y0 = 300, y1 = y0 - hh;
  const rx = 100, px = 520;
  const R = [GEO.pt(rx, y0), GEO.pt(rx, y1), GEO.pt(rx + w, y1), GEO.pt(rx + w, y0)];
  const P = [GEO.pt(px, y0), GEO.pt(px + sh, y1), GEO.pt(px + sh + w, y1), GEO.pt(px + w, y0)];
  const H = GEO.pt(px + sh, y0);
  let s = '';
  if (m.cells) {
    s += pfBoardGrid(rx, y1, m.a, m.h, u);
    s += pfBoardGrid(px, y1, m.a + 2, m.h, u);
  }
  s += GEO.poly(R, 'g-fig') + GEO.right(R[0], R[1], R[3], 20);
  s += GEO.text(GEO.pt(rx + w / 2, y0 + 36), `a = ${m.a}`, 'g-num');
  s += GEO.text(GEO.pt(rx - 42, y0 - hh / 2), `h = ${m.h}`, 'g-num');
  s += GEO.text(GEO.pt(rx + w / 2, y0 - hh / 2), `S = ${m.a * m.h}`, 'g-num a');

  s += GEO.poly(P, 'g-fig');
  s += GEO.seg(P[1], H, 'g-hl') + GEO.right(H, P[1], P[3], 20);
  s += GEO.text(GEO.pt(px + w / 2, y0 + 36), `a = ${m.a}`, 'g-num');
  s += GEO.text(GEO.pt(H.x + 16, y0 - hh / 2), `h = ${m.h}`, 'g-num b', 'start');
  s += GEO.text(GEO.pt(px + w / 2 + sh / 2, y1 - 30), ph ? `S = ${m.a * m.h}?` : 'S = ?', 'g-num b');
  return s;
}

// Шаг 2: параллелограмм → прямоугольник (разрезание и перенос)
function pfDrawCut(ph, m) {
  const u = Math.min(54, Math.floor(380 / m.a), Math.floor(205 / m.h));
  const w = m.a * u, hh = m.h * u, sh = 2 * u;
  const x0 = 160, y0 = 308, y1 = y0 - hh;
  const A = GEO.pt(x0, y0), B = GEO.pt(x0 + sh, y1), C = GEO.pt(x0 + sh + w, y1), D = GEO.pt(x0 + w, y0);
  const H = GEO.pt(B.x, y0);
  const dx = w * m.cut;
  const tri = [A, B, H].map(p => GEO.pt(p.x + dx, p.y));
  let s = '';
  if (m.cut > 0.03) s += GEO.poly([A, B, H], 'g-fig ghost');
  s += GEO.poly([H, B, C, D], 'g-fig');
  s += GEO.poly(tri, 'g-fig b');
  s += GEO.seg(B, H, 'g-hl') + GEO.right(H, B, D, 20);
  if (m.cut > 0.05 && m.cut < 0.95) {
    s += GEO.arrow(GEO.pt(A.x + sh * 0.45, y1 - 24), GEO.pt(A.x + sh * 0.45 + dx, y1 - 24), 'g-arrow', 16);
  }
  const baseMid = m.cut > 0.5 ? (H.x + D.x + sh) / 2 : (A.x + D.x) / 2;
  s += GEO.text(GEO.pt(baseMid, y0 + 38), `a = ${m.a}`, 'g-num');
  s += GEO.text(GEO.pt(H.x - 16, y0 - hh / 2), `h = ${m.h}`, 'g-num b', 'end');
  const rightX = 815;
  if (ph || m.cut > 0.9) {
    s += GEO.text(GEO.pt(rightX, 145), 'Прямоугольник', 'g-lab a');
    s += GEO.text(GEO.pt(rightX, 200), 'S = a · h', 'g-num a');
    s += GEO.text(GEO.pt(rightX, 255), `${m.a} · ${m.h} = ${m.a * m.h}`, 'g-num');
  } else {
    s += GEO.text(GEO.pt(rightX, 185), 'Отрежем по h', 'g-lab');
    s += GEO.text(GEO.pt(rightX, 238), 'и перенесём', 'g-lab b');
  }
  return s;
}

// Геометрия шага 3 (складывающаяся рамка)
function pfTiltGeom(m) {
  const u = Math.min(46, Math.floor(290 / m.a), Math.floor(210 / m.bSide));
  const w = m.a * u, bLen = m.bSide * u;
  const rad = GEO.rad(m.tilt);
  const dx = bLen * Math.cos(rad), hh = bLen * Math.sin(rad);
  const x0 = 110, y0 = 322;
  const A = GEO.pt(x0, y0), D = GEO.pt(x0 + w, y0);
  const B = GEO.pt(x0 + dx, y0 - hh), C = GEO.pt(x0 + w + dx, y0 - hh);
  const H = GEO.pt(B.x, y0);
  const hReal = m.bSide * Math.sin(rad);
  const sReal = m.a * hReal;
  return { u, A, B, C, D, H, hReal, sReal, y0 };
}

function pfDrawTilt(ph, m) {
  const { A, B, C, D, H, hReal, sReal, y0 } = pfTiltGeom(m);
  let s = '';
  // Призрак прямоугольника 90° для наглядного сравнения
  const B0 = GEO.pt(A.x, y0 - GEO.dist(A, B)), C0 = GEO.pt(D.x, y0 - GEO.dist(A, B));
  if (m.tilt < 88) s += GEO.poly([A, B0, C0, D], 'g-fig ghost');
  s += GEO.poly([A, B, C, D], 'g-fig');
  if (m.tilt < 88) {
    s += GEO.seg(B, H, 'g-hl') + GEO.right(H, B, D, 18);
    s += GEO.text(GEO.pt(H.x + 16, (B.y + H.y) / 2), `h = ${pfNum(hReal)}`, 'g-num b', 'start');
  } else {
    s += GEO.right(A, B, D, 20);
  }
  s += GEO.text(GEO.pt((A.x + D.x) / 2, y0 + 36), `a = ${m.a}`, 'g-num');
  s += GEO.side(A, B, `b = ${m.bSide}`, D, 36, 'g-num');
  const rx = 805;
  s += GEO.text(GEO.pt(rx, 105), `∠ = ${Math.round(m.tilt)}°`, 'g-lab');
  s += GEO.text(GEO.pt(rx, 165), `a · b = ${m.a * m.bSide}`, 'g-lab');
  s += GEO.text(GEO.pt(rx, 225), `h = ${pfNum(hReal)}`, 'g-num b');
  s += GEO.text(GEO.pt(rx, 285), `S = ${pfNum(sReal)}`, m.tilt < 88 ? 'g-num b' : 'g-num a');
  return s;
}

// Геометрия шага 4 (сдвиг параллелограмма по рельсам)
function pfShiftGeom(m) {
  const u = Math.min(46, Math.floor(270 / m.a), Math.floor(185 / m.h));
  const w = m.a * u, hh = m.h * u, x0 = 280, y0 = 315, y1 = y0 - hh;
  const A = GEO.pt(x0, y0), D = GEO.pt(x0 + w, y0);
  const B = GEO.pt(x0 + m.shift * u, y1), C = GEO.pt(x0 + (m.shift + m.a) * u, y1);
  const H = GEO.pt(B.x, y0);
  const handle = GEO.mid(B, C);
  return { u, w, hh, x0, y0, y1, A, B, C, D, H, handle };
}

function pfDrawShift(ph, m) {
  const { A, B, C, D, H, y0, y1 } = pfShiftGeom(m);
  let s = '';
  // Рельса l ∥ AD
  s += GEO.seg(GEO.pt(55, y1), GEO.pt(925, y1), 'g-dash');
  if (H.x < A.x) s += GEO.seg(H, A, 'g-dash');
  if (H.x > D.x) s += GEO.seg(D, H, 'g-dash');
  s += GEO.poly([A, B, C, D], 'g-fig');
  s += GEO.seg(B, H, 'g-hl') + GEO.right(H, B, H.x < D.x ? D : A, 18);
  s += GEO.text(GEO.pt((A.x + D.x) / 2, y0 + 38), `a = ${m.a}`, 'g-num');
  const hOff = H.x < (A.x + D.x) / 2 ? -48 : 48;
  s += GEO.text(GEO.pt(H.x + hOff, (B.y + H.y) / 2), `h = ${m.h}`, 'g-num b');
  s += GEO.text(GEO.pt(490, 44), `S = ${m.a} · ${m.h} = ${m.a * m.h}`, 'g-num a');
  return s;
}

// Шаг 5: треугольник + поворот копии на 180° → параллелограмм
function pfDrawTriRot(ph, m) {
  const u = Math.min(48, Math.floor(290 / m.a), Math.floor(195 / m.h));
  const w = m.a * u, hh = m.h * u, x0 = 195, y0 = 315, y1 = y0 - hh;
  const A = GEO.pt(x0, y0), B = GEO.pt(x0 + w, y0), C = GEO.pt(x0 + 2 * u, y1);
  const H = GEO.pt(C.x, y0), M = GEO.mid(B, C);
  // Поворачиваем копию по часовой (-m.rotT), чтобы двигалась сверху
  const copy = [A, B, C].map(p => GEO.turn(p, M, -m.rotT));
  let s = GEO.poly([A, B, C], 'g-fig');
  if (m.rotT > 0) s += GEO.poly(copy, 'g-fig b');
  s += GEO.seg(C, H, 'g-hl') + GEO.right(H, C, B, 18);
  s += GEO.dot(M, 'g-pt', 7);
  s += GEO.text(GEO.pt((A.x + B.x) / 2, y0 + 38), `a = ${m.a}`, 'g-num');
  s += GEO.text(GEO.pt(H.x - 16, (C.y + H.y) / 2), `h = ${m.h}`, 'g-num b', 'end');
  const rx = 805;
  if (ph || m.rotT >= 175) {
    s += GEO.text(GEO.pt(rx, 130), '2 треугольника', 'g-lab');
    s += GEO.text(GEO.pt(rx, 185), '= параллелограмм', 'g-lab');
    s += GEO.text(GEO.pt(rx, 248), `S = ½ · ${m.a} · ${m.h} = ${pfNum(m.a * m.h / 2)}`, 'g-num a');
  } else {
    s += GEO.text(GEO.pt(rx, 185), `Поворот: ${Math.round(m.rotT)}°`, 'g-lab b');
  }
  return s;
}

// Геометрия шага 6 (вершина треугольника едет по рельсам)
function pfTriRailGeom(m) {
  const u = Math.min(46, Math.floor(270 / m.a), Math.floor(190 / m.h));
  const w = m.a * u, hh = m.h * u, x0 = 285, y0 = 315, y1 = y0 - hh;
  const A = GEO.pt(x0, y0), B = GEO.pt(x0 + w, y0), C = GEO.pt(x0 + m.cx * u, y1);
  const H = GEO.pt(C.x, y0);
  return { u, w, hh, x0, y0, y1, A, B, C, H };
}

function pfDrawTriRail(ph, m) {
  const { A, B, C, H, y0, y1 } = pfTriRailGeom(m);
  const outL = C.x < A.x - 1, outR = C.x > B.x + 1;
  let s = GEO.seg(GEO.pt(55, y1), GEO.pt(925, y1), 'g-dash');
  if (outL) s += GEO.seg(H, A, 'g-dash');
  if (outR) s += GEO.seg(B, H, 'g-dash');
  s += GEO.poly([A, B, C], 'g-fig');
  s += GEO.seg(C, H, 'g-hl') + GEO.right(H, C, outR ? A : B, 18);
  s += GEO.text(GEO.pt((A.x + B.x) / 2, y0 + 38), `a = ${m.a}`, 'g-num');
  const hOff = outR ? 48 : outL ? -48 : (C.x < (A.x + B.x) / 2 ? -48 : 48);
  s += GEO.text(GEO.pt(H.x + hOff, (C.y + H.y) / 2), `h = ${m.h}`, 'g-num b');
  const kind = outL || outR ? 'Тупоугольный' : (Math.abs(C.x - A.x) < 2 || Math.abs(C.x - B.x) < 2) ? 'Прямоугольный' : 'Остроугольный';
  s += GEO.text(GEO.pt(230, 44), kind, 'g-lab');
  s += GEO.text(GEO.pt(710, 44), `S = ½ · ${m.a} · ${m.h} = ${pfNum(m.a * m.h / 2)}`, 'g-num a');
  return s;
}

// Шаг 7: ловушка «не та высота» (две целые высоты у одного параллелограмма)
function pfDrawTwoH(ph, m) {
  const a = m.a2, ha = m.ha2, b = m.b2, hb = m.hb2;
  const sinA = ha / b, cosA = Math.sqrt(Math.max(0.05, 1 - sinA * sinA));
  const rawW = a + b * cosA;
  const u = Math.min(470 / rawW, 200 / ha);
  const w = a * u, hh = ha * u, sh = b * cosA * u;
  const x0 = 90, y0 = 310;
  const A = GEO.pt(x0, y0), D = GEO.pt(x0 + w, y0);
  const B = GEO.pt(x0 + sh, y0 - hh), C = GEO.pt(x0 + sh + w, y0 - hh);
  const Ha = GEO.pt(B.x, y0), Hb = GEO.project(B, C, D);
  const onA = m.pair === 'a';
  let s = GEO.poly([A, B, C, D], 'g-fig');
  // Подсветка выбранного основания и его высоты
  s += GEO.seg(A, D, onA ? 'g-hl' : 'g-ln');
  s += GEO.seg(C, D, onA ? 'g-ln' : 'g-hl');
  s += GEO.seg(B, Ha, onA ? 'g-hl' : 'g-dash') + GEO.right(Ha, B, D, 18);
  s += GEO.seg(B, Hb, onA ? 'g-dash' : 'g-hl') + GEO.right(Hb, B, D, 18);
  s += GEO.text(GEO.pt((A.x + D.x) / 2, y0 + 38), `a = ${a}`, onA ? 'g-num b' : 'g-num');
  s += GEO.side(C, D, `b = ${b}`, A, 42, onA ? 'g-num' : 'g-num b');
  s += GEO.text(GEO.pt(Ha.x - 42, (B.y + Ha.y) / 2), `${ha}`, onA ? 'g-num b' : 'g-lab');
  s += GEO.text(GEO.add(GEO.mid(B, Hb), GEO.pt(0, -26)), `${hb}`, onA ? 'g-lab' : 'g-num b');

  const rx = 815;
  s += GEO.text(GEO.pt(rx, 115), onA ? 'Пара к a:' : 'Пара к b:', 'g-lab');
  s += GEO.text(GEO.pt(rx, 175), onA ? `${a} · ${ha} = ${a * ha}` : `${b} · ${hb} = ${b * hb}`, 'g-num a');
  if (ph) {
    s += GEO.text(GEO.pt(rx, 240), `${a} · ${ha} = ${b} · ${hb}`, 'g-lab');
    s += GEO.text(GEO.pt(rx, 295), `Но ${a} · ${hb} ≠ ${a * ha}!`, 'g-lab b');
  }
  return s;
}

// Шаг 8: трапеция + поворот копии на 180° → параллелограмм (a + b) × h
function pfDrawTrapRot(ph, m) {
  const u = Math.min(44, Math.floor(420 / (m.a + m.bTop)), Math.floor(190 / m.h));
  const wa = m.a * u, wb = m.bTop * u, hh = m.h * u;
  const x0 = 115, y0 = 305, y1 = y0 - hh, off = (wa - wb) * 0.35;
  const A = GEO.pt(x0, y0), D = GEO.pt(x0 + wa, y0);
  const B = GEO.pt(x0 + off, y1), C = GEO.pt(x0 + off + wb, y1);
  const H = GEO.pt(B.x, y0), M = GEO.mid(C, D);
  const copy = [A, B, C, D].map(p => GEO.turn(p, M, -m.rotTr));
  let s = GEO.poly([A, B, C, D], 'g-fig');
  if (m.rotTr > 0) s += GEO.poly(copy, 'g-fig b');
  s += GEO.seg(B, H, 'g-hl') + GEO.right(H, B, D, 18);
  s += GEO.dot(M, 'g-pt', 7);
  s += GEO.text(GEO.pt((A.x + D.x) / 2, y0 + 38), `a = ${m.a}`, 'g-num');
  s += GEO.text(GEO.pt((B.x + C.x) / 2, y1 - 30), `b = ${m.bTop}`, 'g-num');
  s += GEO.text(GEO.pt(H.x - 16, (B.y + H.y) / 2), `h = ${m.h}`, 'g-num b', 'end');
  if (m.rotTr >= 175) {
    const B2 = copy[1], C2 = copy[2];
    s += GEO.text(GEO.pt((B2.x + C2.x) / 2, y0 + 38), `b = ${m.bTop}`, 'g-num b');
  }
  const rx = 815;
  if (ph || m.rotTr >= 175) {
    s += GEO.text(GEO.pt(rx, 125), `Основание: a + b`, 'g-lab');
    s += GEO.text(GEO.pt(rx, 182), `(${m.a} + ${m.bTop}) · ${m.h} : 2`, 'g-num a');
    s += GEO.text(GEO.pt(rx, 240), `S = ${pfNum((m.a + m.bTop) * m.h / 2)}`, 'g-num a');
  } else {
    s += GEO.text(GEO.pt(rx, 185), `Поворот: ${Math.round(m.rotTr)}°`, 'g-lab b');
  }
  return s;
}

// Геометрия шага 9 (превращение трапеции: b от 0 до a)
function pfMorphGeom(m) {
  const u = Math.min(48, Math.floor(330 / m.a), Math.floor(195 / m.h));
  const wa = m.a * u, wb = m.morphB * u, hh = m.h * u;
  const x0 = 135, y0 = 315, y1 = y0 - hh, off = 1.2 * u;
  const A = GEO.pt(x0, y0), D = GEO.pt(x0 + wa, y0);
  const B = GEO.pt(x0 + off, y1), C = GEO.pt(x0 + off + wb, y1);
  const H = GEO.pt(B.x, y0);
  return { u, wa, wb, hh, x0, y0, y1, A, B, C, D, H };
}

function pfDrawMorph(ph, m) {
  const { A, B, C, D, H, y0, y1 } = pfMorphGeom(m);
  const isTri = m.morphB <= 0.05, isPara = Math.abs(m.morphB - m.a) <= 0.05;
  const pts = isTri ? [A, B, D] : [A, B, C, D];
  let s = GEO.seg(GEO.pt(B.x, y1), GEO.pt(B.x + m.a * pfMorphGeom(m).u, y1), 'g-dash');
  s += GEO.poly(pts, 'g-fig');
  s += GEO.seg(B, H, 'g-hl') + GEO.right(H, B, D, 18);
  s += GEO.text(GEO.pt((A.x + D.x) / 2, y0 + 38), `a = ${m.a}`, 'g-num');
  s += GEO.text(GEO.pt(H.x - 16, (B.y + H.y) / 2), `h = ${m.h}`, 'g-num b', 'end');
  if (!isTri) s += GEO.text(GEO.pt((B.x + C.x) / 2, y1 - 32), `b = ${pfNum(m.morphB)}`, 'g-num b');
  const name = isTri ? 'Треугольник' : isPara ? 'Параллелограмм' : 'Трапеция';
  const S = (m.a + m.morphB) * m.h / 2;
  const rx = 795;
  s += GEO.text(GEO.pt(rx, 105), name, 'g-num a');
  s += GEO.text(GEO.pt(rx, 165), `b = ${pfNum(m.morphB)}`, 'g-num b');
  s += GEO.text(GEO.pt(rx, 225), `((${m.a} + ${pfNum(m.morphB)}) : 2) · ${m.h}`, 'g-lab');
  s += GEO.text(GEO.pt(rx, 285), `S = ${pfNum(S)}`, 'g-num a');
  return s;
}

// Шаг 10: итоговая чистая шпаргалка из 3 фигур
function pfDrawSummary() {
  let s = '';
  // 1. Параллелограмм (центр x=170)
  const P1 = [GEO.pt(70, 215), GEO.pt(115, 95), GEO.pt(265, 95), GEO.pt(220, 215)];
  const H1 = GEO.pt(115, 215);
  s += GEO.poly(P1, 'g-fig') + GEO.seg(P1[1], H1, 'g-hl') + GEO.right(H1, P1[1], P1[3], 15);
  s += GEO.text(GEO.pt(145, 245), 'a', 'g-num') + GEO.text(GEO.pt(138, 155), 'h', 'g-num b');
  s += GEO.text(GEO.pt(168, 52), 'Параллелограмм', 'g-lab');
  s += GEO.text(GEO.pt(168, 305), 'S = a · h', 'g-num a');

  // 2. Треугольник (центр x=490)
  const P2 = [GEO.pt(395, 215), GEO.pt(585, 215), GEO.pt(465, 95)];
  const H2 = GEO.pt(465, 215);
  s += GEO.poly(P2, 'g-fig') + GEO.seg(P2[2], H2, 'g-hl') + GEO.right(H2, P2[2], P2[1], 15);
  s += GEO.text(GEO.pt(490, 245), 'a', 'g-num') + GEO.text(GEO.pt(488, 160), 'h', 'g-num b');
  s += GEO.text(GEO.pt(490, 52), 'Треугольник', 'g-lab');
  s += GEO.text(GEO.pt(490, 305), 'S = ½ · a · h', 'g-num a');

  // 3. Трапеция (центр x=805)
  const P3 = [GEO.pt(710, 215), GEO.pt(755, 95), GEO.pt(850, 95), GEO.pt(905, 215)];
  const H3 = GEO.pt(755, 215);
  s += GEO.poly(P3, 'g-fig') + GEO.seg(P3[1], H3, 'g-hl') + GEO.right(H3, P3[1], P3[3], 15);
  s += GEO.text(GEO.pt(807, 245), 'a', 'g-num') + GEO.text(GEO.pt(802, 74), 'b', 'g-num') + GEO.text(GEO.pt(779, 155), 'h', 'g-num b');
  s += GEO.text(GEO.pt(807, 34), 'Трапеция', 'g-lab');
  s += GEO.text(GEO.pt(807, 305), 'S = ((a + b) : 2) · h', 'g-num a');

  s += GEO.text(GEO.pt(490, 368), 'Высота всегда перпендикулярна выбранному основанию', 'g-lab b');
  return s;
}

function buildSteps(e) {
  return [
    {
      q: `Площадь прямоугольника ${e.a} × ${e.h} равна ${e.a * e.h}. А чему равна площадь параллелограмма с тем же основанием и высотой?`,
      a: `Тоже ${e.a * e.h}! Убедимся в этом одним разрезом.`,
      note: 'Сначала класс делает прогноз. Включите сетку «Клетки», чтобы сравнить прямоугольник и параллелограмм глазами.',
      live: {
        enter(m) { m.cells = false; },
        controls: () => [{ id: 'cells', type: 'toggle', label: 'Клетки', get: m => m.cells, set(m, v) { m.cells = v; } }],
      },
      draw: pfDrawIntro,
      rec: ph => ph ? [`Прямоугольник: S = ${e.a} · ${e.h} = ${e.a * e.h}.`] : [],
    },
    {
      q: `Как превратить параллелограмм с основанием ${e.a} и высотой ${e.h} в прямоугольник?`,
      a: `Отрежем треугольник по высоте и перенесём на другую сторону — получим прямоугольник ${e.a} × ${e.h}.`,
      note: 'Попросите класс предсказать, куда перенести отрезанный треугольник. Нажмите «Показать ответ», затем подвигайте ползунок назад и вперёд.',
      live: {
        enter(m) { m.cut = 0; },
        reveal() { liveTo({ cut: 1 }, 1100); },
        controls: () => [{
          id: 'cut', type: 'range', label: 'Перенос части', min: 0, max: 100, step: 5,
          get: m => Math.round(m.cut * 100), set(m, v) { m.cut = v / 100; },
          text: m => `${Math.round(m.cut * 100)}%`,
        }],
      },
      draw: pfDrawCut,
      rec: ph => ph ? [`Площадь параллелограмма: S = a · h = ${e.a} · ${e.h} = ${e.a * e.h}.`] : [],
    },
    {
      q: `Стороны параллелограмма ${e.a} и ${e.bSide}. Правда ли, что его площадь всегда равна ${e.a} · ${e.bSide} = ${e.a * e.bSide}?`,
      a: m => `Нет! При наклоне стороны те же (${e.a} и ${e.bSide}), а высота падает до ${pfNum(pfTiltGeom(m).hReal)} — площадь становится ${pfNum(pfTiltGeom(m).sReal)}.`,
      note: 'Главная ловушка темы. Тяните правый верхний угол или ползунок угла: при 30° высота и площадь падают ровно вдвое, при 15° фигура почти сплющивается.',
      live: {
        enter(m) { m.tilt = 90; },
        reveal() { liveTo({ tilt: 30 }, 1100); },
        handles: m => [{
          id: 'tilt', at: pfTiltGeom(m).C, label: 'Наклонить рамку',
          move(m, p) {
            const { D } = pfTiltGeom(m);
            m.tilt = GEO.clamp(Math.round(GEO.dirDeg(D, p)), 15, 90);
          },
          key(m, dx, dy, fine) { m.tilt = GEO.clamp(m.tilt + (-dx - dy) * (fine ? 1 : 5), 15, 90); },
        }],
        controls: () => [{
          id: 'tilt', type: 'range', label: 'Угол наклона', min: 15, max: 90, step: 5,
          get: m => Math.round(m.tilt), set(m, v) { m.tilt = v; }, text: m => `${Math.round(m.tilt)}°`,
        }],
      },
      draw: pfDrawTilt,
      rec: (ph, m) => ph ? [`S ≠ a · b! При сторонах ${e.a} и ${e.bSide} и угле ${Math.round(m.tilt)}° площадь S = ${pfNum(pfTiltGeom(m).sReal)}.`] : [],
    },
    {
      q: `Сдвинем верхнее основание параллелограмма в сторону вдоль параллельной прямой. Изменится ли площадь?`,
      a: `Нет! Основание ${e.a} и высота ${e.h} не меняются, поэтому площадь всегда ${e.a * e.h}.`,
      note: 'Тяните верхнюю сторону за ручку. Боковые стороны удлиняются, углы меняются, а площадь застыла на одном числе.',
      live: {
        enter(m) { m.shift = 1.5; },
        reveal() { liveTo([{ shift: 3.5 }, { shift: -1.5 }, { shift: 2 }], 750); },
        handles: m => [{
          id: 'shift', at: pfShiftGeom(m).handle, label: 'Сдвинуть верхнее основание',
          move(m, p) {
            const { x0, u } = pfShiftGeom(m);
            m.shift = GEO.clamp((p.x - x0) / u - m.a / 2, -2, 3.5);
          },
          key(m, dx, _dy, fine) { m.shift = GEO.clamp(m.shift + dx * (fine ? 0.25 : 0.5), -2, 3.5); },
        }],
        controls: () => [{
          id: 'shift', type: 'range', label: 'Сдвиг', min: -2, max: 3.5, step: 0.5,
          get: m => m.shift, set(m, v) { m.shift = v; }, text: m => pfNum(m.shift),
        }],
      },
      draw: pfDrawShift,
      rec: ph => ph ? [`Параллелограммы с общим основанием ${e.a} и высотой ${e.h} равновелики: S = ${e.a * e.h}.`] : [],
    },
    {
      q: `Как найти площадь треугольника с основанием ${e.a} и высотой ${e.h}, зная формулу параллелограмма?`,
      a: `Приставим такой же перевёрнутый треугольник — получится параллелограмм. Значит, треугольник ровно вдвое меньше: S = ½ · ${e.a} · ${e.h} = ${pfNum(e.a * e.h / 2)}.`,
      note: 'Сначала пусть класс предложит способ. Затем нажмите «Показать ответ» — копия треугольника повернётся на 180°.',
      live: {
        enter(m) { m.rotT = 0; },
        reveal() { liveTo({ rotT: 180 }, 1200); },
        controls: () => [{
          id: 'rotT', type: 'range', label: 'Поворот копии', min: 0, max: 180, step: 10,
          get: m => Math.round(m.rotT), set(m, v) { m.rotT = v; }, text: m => `${Math.round(m.rotT)}°`,
        }],
      },
      draw: pfDrawTriRot,
      rec: ph => ph ? [`Площадь треугольника: S = ½ · a · h = ½ · ${e.a} · ${e.h} = ${pfNum(e.a * e.h / 2)}.`] : [],
    },
    {
      q: `Потянем вершину треугольника вдоль прямой, параллельной основанию. Что станет с высотой и площадью, когда угол станет тупым?`,
      a: `Высота выйдет наружу на продолжение стороны, но её длина (${e.h}) и площадь (${pfNum(e.a * e.h / 2)}) не изменятся!`,
      note: 'Тащите вершину вправо и влево за пределы основания: класс увидит внешнюю высоту тупоугольного треугольника в действии.',
      live: {
        enter(m) { m.cx = 2; },
        reveal() { liveTo([{ cx: e.a }, { cx: e.a + 2 }], 850); },
        handles: m => [{
          id: 'cx', at: pfTriRailGeom(m).C, label: 'Двигать вершину треугольника',
          move(m, p) {
            const { x0, u } = pfTriRailGeom(m);
            m.cx = GEO.clamp((p.x - x0) / u, -2, m.a + 2);
          },
          key(m, dx, _dy, fine) { m.cx = GEO.clamp(m.cx + dx * (fine ? 0.25 : 0.5), -2, m.a + 2); },
        }],
        controls: () => [{
          id: 'cx', type: 'range', label: 'Положение вершины', min: -2, max: e.a + 2, step: 0.5,
          get: m => m.cx, set(m, v) { m.cx = v; }, text: m => pfNum(m.cx),
        }],
      },
      draw: pfDrawTriRail,
      rec: ph => ph ? [`Тупоугольный треугольник: высота снаружи, формула та же — S = ½ · a · h.`] : [],
    },
    {
      q: `У параллелограмма стороны ${e.a2} и ${e.b2}, высоты ${e.ha2} и ${e.hb2}. Можно ли умножить ${e.a2} на ${e.hb2}?`,
      a: `Нет! Каждую сторону умножают только на её собственную высоту: ${e.a2} · ${e.ha2} = ${e.b2} · ${e.hb2} = ${e.a2 * e.ha2}.`,
      note: 'Переключайте основание: подсвечивается только та высота, которая образует с ним прямой угол. Сравните оба произведения.',
      live: {
        enter(m) { m.pair = 'a'; },
        reveal(m) { m.pair = 'b'; },
        controls: () => [{
          id: 'pair', type: 'choice', label: 'Выбрать основание',
          options: [['a', `Сторона ${e.a2}`], ['b', `Сторона ${e.b2}`]],
          get: m => m.pair, set(m, v) { m.pair = v; },
        }],
      },
      draw: pfDrawTwoH,
      rec: ph => ph ? [`S = a · h<sub>a</sub> = b · h<sub>b</sub>: ${e.a2} · ${e.ha2} = ${e.b2} · ${e.hb2} = ${e.a2 * e.ha2}.`] : [],
    },
    {
      q: `Как найти площадь трапеции с основаниями ${e.a} и ${e.bTop} и высотой ${e.h}?`,
      a: `Повернём копию трапеции на 180° — соберётся параллелограмм с основанием ${e.a} + ${e.bTop} = ${e.a + e.bTop}. Половина его площади: S = ${pfNum((e.a + e.bTop) * e.h / 2)}.`,
      note: 'Тот же приём, что с треугольником! Поверните копию на 180° и покажите, откуда берётся сумма оснований (a + b) и деление на 2.',
      live: {
        enter(m) { m.rotTr = 0; },
        reveal() { liveTo({ rotTr: 180 }, 1200); },
        controls: () => [{
          id: 'rotTr', type: 'range', label: 'Поворот копии', min: 0, max: 180, step: 10,
          get: m => Math.round(m.rotTr), set(m, v) { m.rotTr = v; }, text: m => `${Math.round(m.rotTr)}°`,
        }],
      },
      draw: pfDrawTrapRot,
      rec: ph => ph ? [`Площадь трапеции: S = ((a + b) : 2) · h = ((${e.a} + ${e.bTop}) : 2) · ${e.h} = ${pfNum((e.a + e.bTop) * e.h / 2)}.`] : [],
    },
    {
      q: `Что станет с трапецией и её формулой, если уменьшать верхнее основание b до 0 или увеличить до ${e.a}?`,
      a: `При b = 0 получится треугольник (S = ½ · a · h), а при b = ${e.a} — параллелограмм (S = a · h). Все три формулы — одна идея!`,
      note: 'Тащите правый верхний угол или двигайте ползунок b от 0 до a. Класс увидит, как формула трапеции объединяет все три фигуры.',
      live: {
        enter(m) { m.morphB = e.bTop; },
        reveal() { liveTo([{ morphB: 0 }, { morphB: e.a }], 1000); },
        handles: m => [{
          id: 'morphB', at: pfMorphGeom(m).C, label: 'Изменить верхнее основание b',
          move(m, p) {
            const { B, u } = pfMorphGeom(m);
            m.morphB = GEO.clamp((p.x - B.x) / u, 0, m.a);
          },
          key(m, dx, _dy, fine) { m.morphB = GEO.clamp(m.morphB + dx * (fine ? 0.5 : 1), 0, m.a); },
        }],
        controls: () => [{
          id: 'morphB', type: 'range', label: 'Верхнее основание b', min: 0, max: e.a, step: 0.5,
          get: m => m.morphB, set(m, v) { m.morphB = v; }, text: m => pfNum(m.morphB),
        }],
      },
      draw: pfDrawMorph,
      rec: ph => ph ? [`b = 0 → треугольник (½ · a · h);  b = a → параллелограмм (a · h).`] : [],
    },
    {
      q: 'Собери все три формулы площадей и главное правило про высоту.',
      a: 'Параллелограмм: S = a · h. Треугольник: S = ½ · a · h. Трапеция: S = ((a + b) : 2) · h. Высота всегда перпендикулярна основанию.',
      note: 'Класс проговаривает все три формулы и две главные ловушки (S ≠ a · b и «высота не к тому основанию»). Дальше — раздатка или тренажёр.',
      draw: pfDrawSummary,
      rec: ph => ph ? [
        'S = a · h   |   S = ½ · a · h   |   S = ((a + b) : 2) · h',
        'Главное правило: высота всегда ⊥ выбранному основанию.',
      ] : [],
    },
  ];
}
const BOARD = { previewUntil: 8, poster: 1 };
