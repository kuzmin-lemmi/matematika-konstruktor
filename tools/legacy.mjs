import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './paths.mjs';

const dir = join(ROOT, 'legacy');
const readCore = name => readFileSync(join(ROOT, 'core', name), 'utf8');

export const legacySlugs = () => readdirSync(dir).filter(name => /^[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(name)).map(name => name.slice(0, -5));

function extract(text, start, end) {
  const i = text.indexOf(start), j = text.indexOf(end, i + start.length);
  if (i < 0 || j < 0) throw new Error(`Не нашёл общий фрагмент редактора: ${start}`);
  return text.slice(i, j).trimEnd();
}

export function buildLegacy(slug) {
  const page = readCore('page.html'), css = readCore('base.css');
  const parts = {
    'EDITOR-CSS': [
      extract(css, '.frac{', '.cmpbox'),
      extract(css, '.card{', '\n'),
      extract(css, '.hbtns{', '\n'),
      extract(css, '/* правка урока учителем', '@media (max-width:1150px)'),
      extract(css, '.overlay{', 'body.student'),
    ].join('\n'),
    'EDITOR-BUTTON': extract(page, '    <button type="button" data-act="edit"', '    <button type="button" data-act="notes"'),
    'EDITOR-PANEL': extract(page, '  <!-- правка урока учителем', '  <div class="btext"'),
    'EDITOR-DIALOGS': extract(page, '<!-- материал открыт по ссылке с правками учителя', '<div class="overlay" id="help"'),
    'EDITOR-SCRIPT': readCore('edit.js'),
    'EDITOR-ADAPTER': readCore('legacy-edit.js'),
  };
  let html = readFileSync(join(dir, `${slug}.html`), 'utf8');
  for (const [part, source] of Object.entries(parts)) {
    const marker = `/*{{${part}}}*/`, index = html.indexOf(marker);
    if (index < 0 || index !== html.lastIndexOf(marker)) throw new Error(`${slug}: ожидается одна вставка ${marker}`);
    html = html.slice(0, index) + source + html.slice(index + marker.length);
  }
  return html.replace(/^<!doctype html>/i, '$&\n<!-- Собрано конструктором «Матшага» из legacy/. Не правь этот файл руками. -->');
}
