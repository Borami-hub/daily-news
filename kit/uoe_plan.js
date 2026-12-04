#!/usr/bin/env node
/* Which Use of English parts a day carries (rotation from 2026-12-05).
   Usage: node kit/uoe_plan.js 2026-12-05   → prints the two parts for that date.
   Vocabulary slot alternates: Part 3 word families (CAE) / Part 5 Complete the Words (TOEFL).
   Grammar slot cycles: Part 1 multiple-choice cloze → Part 2 open cloze → Part 4 key word transformation. */
const ROTATION_START = '2026-12-05';
const PARTS = {
  1: { type: 'mc', title: 'Multiple-choice cloze', exam: 'CAE', items: [8, 8] },
  2: { type: 'open', title: 'Open cloze', exam: 'CAE', items: [8, 8] },
  3: { type: 'wf', title: 'Word families', exam: 'CAE & TOEFL', items: [8, 10] },
  4: { type: 'kwt', title: 'Key word transformation', exam: 'CAE', items: [6, 6] },
  5: { type: 'ctw', title: 'Complete the Words', exam: 'TOEFL', items: [8, 10] }
};
const dayNo = date => { const [y, m, d] = date.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
function plan(date) {
  const n = dayNo(date) - dayNo(ROTATION_START);
  const vocab = ((n % 2) + 2) % 2 === 0 ? 3 : 5;
  const grammar = [1, 2, 4][((n % 3) + 3) % 3];
  return [grammar, vocab].sort((a, b) => a - b);
}
module.exports = { plan, PARTS, ROTATION_START };
if (require.main === module) {
  const date = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) { console.log('Usage: node kit/uoe_plan.js YYYY-MM-DD'); process.exit(1); }
  plan(date).forEach(p => console.log(`Part ${p}: ${PARTS[p].title} (${PARTS[p].type}, ${PARTS[p].exam}), ${PARTS[p].items[0] === PARTS[p].items[1] ? PARTS[p].items[0] : PARTS[p].items.join('–')} items`));
  console.log('Number the items 1, 2, 3 … straight through both parts, in part order.');
}
