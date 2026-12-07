// Связь со старыми досками: их построение, движение и генераторы остаются в исходниках уроков.
const PAGE_SRC = document.documentElement.cloneNode(true);
const META = { title: document.querySelector('#board .ttl').textContent };
const LV = B;
const stepVal = (x, ...args) => typeof x === 'function' ? x(...args) : x;
const setHTML = (el, html) => { if (el.innerHTML !== html) el.innerHTML = html; };

function legacyRenderStep(st) {
  const ph = B.phase;
  edField('q', $('bQ'), stepVal(st.q));
  edField('a', $('bA'), stepVal(st.a));
  $('bA').classList.toggle('hide', ph === 0);
  const pic = st.draw(ph);
  $('bStage').innerHTML = !pic || pic.startsWith('<svg') ? pic :
    `<svg viewBox="0 0 ${BW} ${BH}" role="img" aria-label="Рисунок к слайду">${pic}</svg>`;
  edField('rec', $('bRec'), st.rec(ph).join('\n'), text =>
    text ? text.split('\n').map(line => `<div class="ln">${line}</div>`).join('') : '');
  edField('note', $('bNoteT'), stepVal(st.note));
  edSvg();
  $('bNote').hidden = !B.notes && !ED.on;
}

function legacyEditKey(event) {
  if (event.target.closest?.('[contenteditable="true"]')) {
    if (event.key === 'Escape') event.target.blur();
    return true;
  }
  if (!$('edSlide').hidden || !$('edAsk').hidden) return true;
  if (event.target.matches?.('input, textarea, select')) return event.key !== 'Escape';
  if (ED.on && event.key === 'Escape') { edToggle(false); return true; }
  return false;
}
