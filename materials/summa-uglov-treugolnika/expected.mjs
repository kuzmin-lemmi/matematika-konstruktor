// Независимое решение каждого типа задач темы «Сумма углов треугольника и внешний угол».
const EXIST_KEY = { acute: 'остроугольный', right: 'прямоугольный', obtuse: 'тупоугольный', no: 'не существует' };

export function expected(t) {
  if (t.type === 'exist') {
    const s = t.a + t.b;
    let form;
    if (s >= 180) form = 'no';
    else {
      const m = Math.max(t.a, t.b, 180 - s);
      form = m === 90 ? 'right' : m > 90 ? 'obtuse' : 'acute';
    }
    return { value: form, key: EXIST_KEY[form] };
  }
  let n;
  if (t.type === 'third') n = 180 - t.a - t.b;
  else if (t.type === 'right') n = 90 - t.a;
  else if (t.type === 'iso') n = t.form === 'base' ? (180 - t.top) / 2 : 180 - 2 * t.base;
  else if (t.type === 'ext') n = t.a + t.c;
  else if (t.type === 'ext_in') n = t.ext - t.a;
  else if (t.type === 'ext_iso') n = t.form === 'atBase' ? 180 - 2 * (180 - t.extBase) : t.extTop / 2;
  else if (t.type === 'ratio') {
    const u = 180 / (t.p + t.q + t.r);
    n = u * (t.which === 'max' ? t.r : t.which === 'min' ? t.p : t.q);
  } else {
    throw new Error('Нет независимого решения для типа ' + t.type);
  }
  return { value: { n, d: 1 }, key: String(n) };
}
