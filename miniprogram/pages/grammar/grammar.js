// A2 only: one junior-high grammar point per story — rule, table, examples from the story, then 6 practice items.
const data = require('../../utils/data.js');
const store = require('../../utils/store.js');
const util = require('../../utils/util.js');

// Split a sentence into [{t, hl}] with the grammar words (case-insensitive) marked.
function mark(text, m) {
  const i = m ? text.toLowerCase().indexOf(m.toLowerCase()) : -1;
  if (i < 0) return [{ t: text }];
  return [{ t: text.slice(0, i) }, { t: text.slice(i, i + m.length), hl: true }, { t: text.slice(i + m.length) }].filter(x => x.t);
}

Page({
  data: { g: null },
  onLoad(q) { this.id = q.id; },
  onUnload() { util.stop(); },
  onShow() {
    data.getArt(this.id).then(a => {
      if (!a || !a.grammar) return;
      this.a = a;
      const g = a.grammar, r = store.arec(a.id);
      this.setData({ g: { point: g.point, rule: g.rule, table: g.table || [], n: g.items.length,
        examples: g.examples.map(x => ({ para: x.para, text: x.text, segs: mark(x.text, x.mark) })) },
        score: r.grammar ? `${r.grammar.c}/${r.grammar.t}` : '' });
    });
  },
  say(e) { util.speak(e.currentTarget.dataset.t); },
  start() { wx.navigateTo({ url: `/pages/quiz/quiz?mode=grammar&id=${this.id}` }); }
});
