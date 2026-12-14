// Loads the published days of the current level from WeChat Cloud storage (same files the GitHub Action uploads):
// C1 from days/…, A2 from a2/days/…. globalData.days / audio always hold the current level.
const config = require('../config.js');
const level = require('./level.js');
const fs = wx.getFileSystemManager();
const MAX_DAYS = 14;

function getJSON(path) {
  return new Promise((resolve, reject) => {
    wx.cloud.downloadFile({
      fileID: config.PREFIX + path,
      success: r => {
        try { resolve(JSON.parse(fs.readFileSync(r.tempFilePath, 'utf8'))); } catch (e) { reject(new Error(`${path}: ${e.message || e}`)); }
      },
      fail: e => reject(new Error(`${path}: ${(e && e.errMsg) || e}`))
    });
  });
}

const readCache = L => { try { return wx.getStorageSync(L.cacheKey) || {}; } catch (e) { return {}; } };

// Day files are cached by date + index "updated" stamp, so only changed days are downloaded again.
async function fetchDays(L) {
  const idx = await getJSON(L.base + 'days/index.json');
  const list = (idx.days || []).slice().sort().reverse().slice(0, MAX_DAYS);
  const cache = readCache(L);
  const stamp = idx.updated || '';
  const days = await Promise.all(list.map(async d => {
    const c = cache[d];
    // older days rarely change; re-download the newest two and anything cached before the last update
    if (c && c.stamp === stamp) return c.day;
    if (c && d < stamp && list.indexOf(d) > 1) return c.day;
    try { return await getJSON(`${L.base}days/${d}.json`); } catch (e) { return c ? c.day : null; }
  }));
  const out = days.filter(d => d && d.articles && d.articles.length);
  const next = {};
  out.forEach(d => { next[d.date] = { stamp, day: d }; });
  try { wx.setStorageSync(L.cacheKey, next); } catch (e) {}
  return out;
}

// Audio paths in a day file are relative to the level's folder (A2: audio/… → a2/audio/…).
function prepare(L, days) {
  const audio = {};
  days.forEach(d => {
    d.articles.forEach(a => { a.date = d.date; });
    Object.keys(d.audio || {}).forEach(t => { audio[t] = L.base + d.audio[t]; });
  });
  return { days, audio };
}

function use(L, got) {
  const app = getApp();
  app.globalData.byLevel[L.id] = got;
  if (level.get().id === L.id) { app.globalData.days = got.days; app.globalData.audio = got.audio; }
  return got.days;
}

function loadDays(force) {
  const app = getApp(), L = level.get();
  if (!config.READY) return Promise.reject(new Error('config'));
  const have = app.globalData.byLevel[L.id];
  if (have && have.days.length && !force) return Promise.resolve(use(L, have));
  const loading = app.globalData.byLevel['loading-' + L.id];
  if (loading && !force) return loading;
  const p = fetchDays(L).then(days => use(L, prepare(L, days))).catch(e => {
    // offline: fall back to whatever is cached
    const days = Object.values(readCache(L)).map(c => c.day).sort((a, b) => (a.date < b.date ? 1 : -1));
    if (!days.length) throw e;
    return use(L, prepare(L, days));
  }).then(days => { app.globalData.byLevel['loading-' + L.id] = null; return days; },
    e => { app.globalData.byLevel['loading-' + L.id] = null; throw e; });
  app.globalData.byLevel['loading-' + L.id] = p;
  return p;
}

function allArts() {
  return getApp().globalData.days.flatMap(d => d.articles);
}
function art(id) {
  return allArts().find(a => a.id === id);
}
async function getArt(id) {
  await loadDays();
  return art(id);
}

module.exports = { loadDays, allArts, art, getArt };
