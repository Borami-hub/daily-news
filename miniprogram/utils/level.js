// The two levels share one app. Each level has its own content folder in cloud storage, its own cached days
// and its own progress (reviews, check-ins, scores), so students practise A2 and C1 separately.
const LEVELS = {
  c1: {
    id: 'c1', label: '进阶 C1', title: '每日精读 · C1', tag: 'Daily News C1', base: '', color: '#0b7a75', style: '',
    cacheKey: 'day-cache', storeKey: 'news-mp-v1', exam: 'TOEFL-like', note: 'Article rewritten for C1 learners.',
    mods: [
      ['words', 'Words', 'Academic words + topic terms'],
      ['read', 'Read', 'Highlighted words & key sentences · listen'],
      ['toefl', 'Questions', '6 TOEFL-style questions'],
      ['mindmap', 'Mind map', 'Build the article map · key points'],
      ['summary', 'Summary', 'TOEFL prose summary · pick 3 of 6'],
      ['speak', 'Speak', 'Give your opinion · record'],
      ['write', 'Write', 'Think critically · write'],
      ['results', 'Results', 'See where the gaps are']
    ]
  },
  a2: {
    id: 'a2', label: '基础 A2', title: '每日精读 · A2', tag: 'Daily Reading A2', base: 'a2/', color: '#1f5fbf',
    style: '--bg:#edf2f9;--soft:#e0e9f6;--ink:#0f1d33;--muted:#56657c;--line:#cdd8e8;--accent:#1f5fbf;--kwbg:#d6e4fa;',
    cacheKey: 'day-cache-a2', storeKey: 'news-mp-a2-v1', exam: 'Exam-like', note: 'Written for A2 learners.',
    mods: [
      ['words', 'Words', '8–10 words · A2 + topic words'],
      ['read', 'Read', 'Highlighted words & key sentences · listen'],
      ['toefl', 'Questions', '6 A2 reading questions'],
      ['grammar', 'Grammar', 'One grammar point · 6 practice items'],
      ['mindmap', 'Mind map', 'Build the story map · key points'],
      ['summary', 'Summary', 'Main ideas · pick 3 of 6'],
      ['speak', 'Speak', 'Answer a question · record'],
      ['write', 'Write', 'Write a short message'],
      ['results', 'Results', 'See where the gaps are']
    ]
  }
};
const KEY = 'daily-level', DEFAULT = 'c1';

function get() {
  const app = getApp && getApp();
  let id = app && app.globalData.level;
  if (!id) { try { id = wx.getStorageSync(KEY); } catch (e) {} if (app && LEVELS[id]) app.globalData.level = id; }
  return LEVELS[id] || LEVELS[DEFAULT];
}
function set(id) {
  if (!LEVELS[id]) return get();
  getApp().globalData.level = id;
  try { wx.setStorageSync(KEY, id); } catch (e) {}
  return LEVELS[id];
}
// "Step 4 · Mind map": step numbers follow the level's module list (A2 has Grammar as step 4).
function step(key) { const L = get(), i = L.mods.findIndex(m => m[0] === key); return i < 0 ? '' : `Step ${i + 1}`; }
function paint() { const L = get(); try { wx.setNavigationBarColor({ frontColor: '#ffffff', backgroundColor: L.color }); } catch (e) {} }

module.exports = { LEVELS, get, set, step, paint };
