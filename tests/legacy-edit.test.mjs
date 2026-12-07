import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMaterial } from '../tools/build.mjs';
import { legacySlugs } from '../tools/legacy.mjs';
import { loadHtml } from '../tools/load.mjs';

for (const slug of legacySlugs()) {
  test(`${slug}: правка доски и свой слайд сохраняются в автономном HTML`, async t => {
    const html = buildMaterial(slug);
    const open = (source, query = '?mode=board') => {
      const m = loadHtml(source, { slug, query });
      t.after(m.close);
      return m;
    };
    const { window: w, errors } = open(html);
    const d = w.document, get = id => d.getElementById(id);
    get('bEditBtn').click();
    const q = get('bQ');
    assert.equal(q.getAttribute('contenteditable'), 'true');
    const phase = w.APP.board.phase;
    q.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    assert.equal(w.APP.board.phase, phase);
    q.textContent = 'Мой вопрос классу';
    q.dispatchEvent(new w.Event('input', { bubbles: true }));

    const label = d.querySelector('#bStage text[data-ed]');
    assert.ok(label, 'подпись чертежа доступна для правки');
    label.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    get('edBox').textContent = 'Моя подпись';
    d.querySelector('[data-eact="svg-save"]').click();
    assert.ok([...d.querySelectorAll('#bStage text')].some(el => el.textContent === 'Моя подпись'));

    d.querySelector('[data-eact="slide-add"]').click();
    get('esQ').value = 'Мой дополнительный слайд';
    get('esA').value = 'Ответ';
    get('esPicStep').checked = true;
    d.querySelector('[data-eact="es-save"]').click();
    assert.equal(q.textContent, 'Мой дополнительный слайд');
    w.APP.board.next();
    assert.equal(get('bA').textContent, 'Ответ');
    assert.ok(d.querySelector('#bStage svg'));

    let download;
    w.URL.createObjectURL = blob => { download = blob; return 'blob:lesson'; };
    w.HTMLAnchorElement.prototype.click = () => {};
    d.querySelector('[data-eact="lesson"]').click();
    assert.ok(download);
    const saved = await new Promise((resolve, reject) => {
      const reader = new w.FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsText(download);
    });

    const reopened = open(saved);
    assert.equal(reopened.window.document.getElementById('bQ').textContent, 'Мой вопрос классу');
    reopened.window.APP.board.next();
    reopened.window.APP.board.next();
    assert.equal(reopened.window.document.getElementById('bQ').textContent, 'Мой дополнительный слайд');
    assert.equal(open(saved, '?mode=board&preview=1').window.document.getElementById('bEditBtn').hidden, true);
    assert.equal(open(saved, '?mode=home&student=1').window.document.getElementById('bEditBtn').hidden, true);
    assert.deepEqual(errors, []);
    assert.deepEqual(reopened.errors, []);
  });
}
