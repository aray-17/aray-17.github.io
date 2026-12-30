// Quality of every run, one dot each, from evals/headtohead_langgraph.json and evals/headtohead_dspy.md
// in the public repository. The table under each chart has the averages.
import { el, svg, chart, everyRow } from '/projects/charts.js';

const OURS = 'var(--series-1)', THEIRS = 'var(--series-2)';
const COMPANIES = ["Acme Fintech Inc.", "Beta Robotics", "Citadel Bio", "Delta Logistics", "Epoch Semiconductors", "Forge Analytics", "Gnosis Health"];
const RUNS = [
  { name: 'Agent Capsules, 14 calls', color: OURS, scores: [0.7733333333333333, 0.7733333333333334, 0.7833333333333333, 0.8066666666666666, 0.8066666666666666, 0.82, 0.8233333333333333, 0.8300000000000001, 0.8300000000000001, 0.84, 0.8466666666666667, 0.86, 0.86, 0.8733333333333334, 0.8833333333333333] },
  { name: 'LangGraph, 14 calls', color: THEIRS, scores: [0.75, 0.7533333333333333, 0.7600000000000001, 0.7633333333333333, 0.7766666666666667, 0.7799999999999999, 0.7799999999999999, 0.82, 0.8233333333333333, 0.84, 0.84, 0.84, 0.8433333333333334, 0.8566666666666666, 0.8833333333333333] },
  { name: 'Agent Capsules, 6 calls', color: OURS, scores: [0.7399999999999999, 0.7600000000000001, 0.7633333333333333, 0.79, 0.7966666666666667, 0.7966666666666667, 0.7966666666666667, 0.8300000000000001, 0.84, 0.84, 0.84, 0.85, 0.85, 0.8566666666666666, 0.8733333333333334] },
  { name: 'LangGraph, 6 calls', color: THEIRS, scores: [0.6733333333333333, 0.7399999999999999, 0.7600000000000001, 0.7733333333333334, 0.7799999999999999, 0.7799999999999999, 0.7799999999999999, 0.7933333333333333, 0.8066666666666666, 0.8066666666666666, 0.8300000000000001, 0.84, 0.8433333333333334, 0.8566666666666666, 0.9] },
];
const DSPY = [
  { name: 'Agent Capsules, sequential', color: OURS, scores: [0.823, 0.817, 0.773, 0.64, 0.73, 0.883, 0.663] },
  { name: 'DSPy', color: THEIRS, scores: [0.707, 0.797, 0.773, 0.807, 0.74, 0.833, 0.583] },
  { name: 'DSPy tuned with MIPROv2', color: THEIRS, scores: [0.73, 0.63, 0.64, 0.75, 0.663, 0.85, 0.697] },
  { name: 'Agent Capsules, automatic', color: OURS, scores: [0.75, 0.697, 0.63, 0.63, 0.65, 0.65, 0.75] },
  { name: 'Agent Capsules, separate calls', color: OURS, scores: [0.697, 0.69, 0.663, 0.607, 0.597, 0.597, 0.583] },
];

// One row per system. Dots that would overlap are stacked.
function strip(id, rows, [lo, hi], ticks, label) {
  const mean = r => r.scores.reduce((a, b) => a + b) / r.scores.length;
  chart(document.getElementById(id), (W, tip) => {
    const row = 74, r = 5.5, H = rows.length * row + 26, x = v => r + 2 + ((v - lo) / (hi - lo)) * (W - 2 * r - 4);
    const out = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `Quality scores. ${rows.map(d => `${d.name}: average ${mean(d).toFixed(3)}`).join('. ')}.` });
    for (const v of ticks) out.append(svg('line', { class: 'grid', x1: x(v), x2: x(v), y1: 0, y2: H - 22 }),
      svg('text', { x: x(v), y: H - 4, 'text-anchor': v === lo ? 'start' : v === hi ? 'end' : 'middle' }, v.toFixed(1)));
    rows.forEach((d, i) => {
      const top = i * row, base = top + 52, placed = [];
      out.append(svg('text', { class: 'name row-name', x: 0, y: top + 16 }, d.name), svg('text', { class: 'name row-name', x: W, y: top + 16, 'text-anchor': 'end' }, mean(d).toFixed(3)));
      d.scores.map((q, n) => ({ q, n })).sort((a, b) => a.q - b.q).forEach(({ q, n }) => {
        const cx = x(q); let k = 0;
        while (placed.some(p => p.k === k && Math.abs(p.cx - cx) < 2 * r)) k = k > 0 ? -k : 1 - k;
        placed.push({ cx, k });
        const cy = base + k * r * 1.5, hit = svg('circle', { class: 'hit', cx, cy, r: 12 });
        const show = () => tip.show(cx, cy + 12, el('b', { textContent: label(n) }), `quality ${q.toFixed(3)}`);
        hit.addEventListener('pointerenter', show);
        hit.addEventListener('pointerdown', show);
        hit.addEventListener('pointerleave', tip.hide);
        out.append(svg('circle', { class: 'mark', cx, cy, r, fill: d.color }), hit);
      });
      out.append(svg('line', { class: 'mean', x1: x(mean(d)), x2: x(mean(d)), y1: base - 20, y2: base + 20 }));
    });
    return out;
  });
}
strip('runs', RUNS, [0.6, 1], [0.6, 0.7, 0.8, 0.9, 1], () => 'One run');
everyRow(document.getElementById('runs').closest('section').querySelector('details'), 'The quality of all 60 runs as a table', ['System', 'Quality of its 15 runs, lowest to highest'],
  () => RUNS.map(r => [r.name, r.scores.map(q => q.toFixed(3)).join(', ')]));
strip('dspy', DSPY, [0.5, 1], [0.5, 0.6, 0.7, 0.8, 0.9, 1], n => COMPANIES[n]);
