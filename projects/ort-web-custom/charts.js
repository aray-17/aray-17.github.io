// The model chart for ort-web-custom. The page holds the first view as plain HTML; this adds the other two.
// Numbers are from bench/speed_matrix.jsonl in the repository, ort-web-custom first, then stock onnxruntime-web.
// Every number here is also in the table on the project page.
import { el } from '../charts.js';

const MODELS = [   // tokens per second writing, tokens per second reading, MB of memory
  ['LFM3 1.7B', [18.743, 1.223], [41.23, 45.18], [1199, 2174]],
  ['Llama 3.2 3B', [8.064, 0.552], [19.09, 17.09], [2434, 3841]],
  ['Qwen2.5 1.5B', [15.603, 1.191], [40.73, 40.26], [1313, 2107]],
  ['Llama 3.2 1B', [19.653, 1.718], [47.78, 54.60], [1121, 2027]],
  ['Qwen3 1.7B', [13.269, 1.236], [34.22, 39.87], [1459, 2550]],
  ['Aion 2.3B', [10.499, 0.988], [30.44, 27.71], [1700, 3298]],
  ['Gemma 3 1B', [19.999, 1.944], [58.48, 59.29], [1003, 2061]],
  ['Qwen3.5 0.8B', [19.178, 2.402], [103.34, 105.22], [682, 1585]],
  ['Gemma 3 270M', [45.574, 6.681], [159.31, 182.53], [420, 1059]],
];
const times = (a, b) => `${(a / b).toFixed(1)}x`;
const VIEWS = [
  { id: 'write', name: 'Writing the answer', axis: 'Tokens per second. A longer bar is faster.', show: v => v.toFixed(1), compare: times,
    note: 'Between 6.8 and 15.3 times faster. The middle model gained 10.7 times. Gemma 3 270M gained least, because less of its time goes on the step that was sped up.' },
  { id: 'read', name: 'Reading the question', axis: 'Tokens per second. A longer bar is faster.', show: v => v.toFixed(0), compare: times,
    note: 'No faster. Stock onnxruntime-web expands the weights once and uses them for the whole question, so there is little to save. When it writes, it pays that cost again for every token.' },
  { id: 'memory', name: 'Memory', axis: 'MB in use. A shorter bar is better.', show: v => v.toLocaleString('en-US'), compare: (a, b) => `${Math.round((1 - a / b) * 100)}% less`,
    note: 'Between 37% and 60% less. Stock onnxruntime-web needs extra room for the expanded weights.' },
];

if (location.hash === '#numbers') document.getElementById('numbers').open = true;   // "See the table" on /projects/

const race = document.getElementById('race');
if (race) {
  const rows = [...race.querySelectorAll('.race li')];
  const choose = k => {
    const view = VIEWS[k], most = Math.max(...MODELS.flatMap(m => m[k + 1]));
    race.querySelector('.axis-y').textContent = view.axis;
    race.querySelector('.race-note').textContent = view.note;
    rows.forEach((row, i) => {
      const pair = MODELS[i][k + 1];
      row.querySelectorAll('i').forEach((bar, j) => {
        bar.style.setProperty('--w', (pair[j] / most).toFixed(4));
        bar.nextElementSibling.lastChild.data = view.show(pair[j]);
      });
      row.querySelector('b').textContent = view.compare(...pair);
    });
  };
  const box = race.querySelector('fieldset');
  VIEWS.forEach((view, k) => {
    const input = el('input', { type: 'radio', name: 'view', value: view.id, checked: k === 0 });
    input.addEventListener('change', () => choose(k));
    box.append(el('label', {}, input, el('span', { textContent: view.name })));
  });
  box.hidden = false;
  // Coming back to the page, some browsers restore the last pick without saying so.
  addEventListener('pageshow', () => choose(VIEWS.findIndex(v => v.id === box.querySelector('input:checked').value)));
}
