const config = require('./config.js');
const level = require('./utils/level.js');

// Every page gets the current level's colours (via <page-meta page-style="{{lvStyle}}"> at the top of its
// wxml) and navigation-bar colour, and the "Step n" label of its module.
const STEP = { words: 'words', read: 'read', mindmap: 'mindmap', summary: 'summary', speak: 'speak', write: 'write', grammar: 'grammar' };
const RawPage = Page;
Page = function (opts) {
  const onShow = opts.onShow;
  opts.data = Object.assign({ lvStyle: '', lvStep: '', lvId: '' }, opts.data);
  opts.onShow = function () {
    const L = level.get(), route = (this.route || '').split('/').pop();
    const step = STEP[route] ? level.step(STEP[route]) : '';
    if (this.data.lvStyle !== L.style || this.data.lvStep !== step || this.data.lvId !== L.id) this.setData({ lvStyle: L.style, lvStep: step, lvId: L.id });
    level.paint();
    if (onShow) return onShow.apply(this, arguments);
  };
  return RawPage(opts);
};

App({
  onLaunch() {
    if (config.READY) wx.cloud.init({ env: config.ENV_ID, traceUser: false });
  },
  globalData: { level: '', days: [], audio: {}, loading: null, byLevel: {} }
});
