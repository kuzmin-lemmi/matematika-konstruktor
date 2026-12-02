// Независимое решение каждого типа задач темы «Площади: параллелограмм, треугольник, трапеция».
function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
function frac(n, d = 1) { const g = gcd(n, d); return { n: n / g, d: d / g }; }
function keyOf(q) {
  if (q.d === 1) return String(q.n);
  if (q.d === 2) return `${Math.floor(q.n / 2)},5`;
  throw new Error('Неожиданный знаменатель: ' + q.d);
}

export function expected(t) {
  if (t.type === 'pickh') return { value: t.labs[0], key: t.labs[0] };
  let q;
  if (t.type === 'para') q = frac(t.a * t.h);
  else if (t.type === 'para2') q = frac((t.form === 'toA' ? t.a : t.b) * t.h);
  else if (t.type === 'tri') q = frac(t.a * t.h, 2);
  else if (t.type === 'rtri') q = frac(t.a * t.b, 2);
  else if (t.type === 'trap') q = frac((t.a + t.b) * t.h, 2);
  else if (t.type === 'gridfig') {
    let s2 = 0;
    for (let i = 0; i < t.pts.length; i++) {
      const [x1, y1] = t.pts[i], [x2, y2] = t.pts[(i + 1) % t.pts.length];
      s2 += x1 * y2 - x2 * y1;
    }
    q = frac(Math.abs(s2), 2);
  } else if (t.type === 'inv') {
    if (t.form === 'para') q = frac(t.S, t.a);
    else if (t.form === 'tri') q = frac(2 * t.S, t.a);
    else q = frac(2 * t.S, t.a + t.b);
  } else {
    throw new Error('Нет независимого решения для типа ' + t.type);
  }
  return { value: q, key: keyOf(q) };
}
