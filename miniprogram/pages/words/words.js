const data = require('../../utils/data.js');
const store = require('../../utils/store.js');
const util = require('../../utils/util.js');
const level = require('../../utils/level.js');
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
// Stressed syllable from the IPA (A2 files: "." between syllables, "ˈ" before the stressed one).
function sylInfo(w) {
  const syl = (w.syl && w.syl.length) ? w.syl : [w.w];
  const toks = (w.ipa || '').replace(/\//g, '').match(/[ˈˌ]?[^.ˈˌ\s]+/g) || [];
  let stress = toks.findIndex(t => t[0] === 'ˈ');
  if (level.get().id !== 'a2' || toks.length !== syl.length || stress < 0) stress = -1; // C1 keeps the alternating colours
  const n = syl.length;
  return { syl: syl.map((t, i) => ({ t, st: i === stress })), stress,
    note: n > 1 && stress >= 0 ? `${n} syllables · stress on the ${ORD[stress] || 'marked'}: ${syl[stress].toUpperCase()}` : '' };
}
Page({
  data: { i: 0, n: 0, w: null, show: false, hit: null, ex: [] },
  onLoad(q) { this.id = q.id; data.getArt(q.id).then(a => { this.a = a; this.show(0); }); },
  onUnload() { util.stop(); },
  show(i) {
    const a = this.a, w = a.words[i];
    this.setData({ i, n: a.words.length, show: false, w: Object.assign({}, w, { long: w.w.length > 12, term: /topic/i.test(w.level || ''), sy: sylInfo(w) }), hit: util.inArticle(a, w.w), ex: util.markOnce(w.ex, (w.ex.match(new RegExp('\\b' + w.w + '\\b', 'i')) || [])[0]) });
  },
  reveal() { this.setData({ show: true }); },
  sayWord() { util.speak(this.data.w.w); },
  sayEx() { util.speak(this.data.w.ex); },
  prev() { if (this.data.i > 0) this.show(this.data.i - 1); },
  next() {
    if (this.data.i < this.data.n - 1) return this.show(this.data.i + 1);
    store.markDone(this.id, 'words'); wx.showToast({ title: 'Words done', icon: 'none' }); setTimeout(() => wx.navigateBack(), 500);
  }
});
