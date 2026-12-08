// Независимое решение для быстрой проверки конструктора. Получает только данные задания.
export function expected(t) {
  switch (t.type) {
    case 'baseAngles': {
      const n = (180 - t.top) / 2;
      return { value: { n, d: 1 }, key: String(n) };
    }
    case 'vertexAngle': {
      const n = 180 - 2 * t.ang;
      return { value: { n, d: 1 }, key: String(n) };
    }
    case 'lateralByP': {
      const n = (t.P - t.base) / 2;
      return { value: { n, d: 1 }, key: String(n) };
    }
    case 'baseByP': {
      const n = t.P - 2 * t.side;
      return { value: { n, d: 1 }, key: String(n) };
    }
    case 'medianAngle': {
      const n = 90 - t.ang;
      return { value: { n, d: 1 }, key: String(n) };
    }
    case 'criterion': {
      const iso = t.a === t.b || t.b === t.c || t.a === t.c;
      return { value: iso ? 'yes' : 'no', key: iso ? 'yes' : 'no' };
    }
  }
  throw new Error('Нет независимого решения для типа ' + t.type);
}
