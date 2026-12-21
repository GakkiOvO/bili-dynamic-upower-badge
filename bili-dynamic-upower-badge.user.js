// ==UserScript==
// @name         B站首页 · 动态弹窗充电专属角标
// @namespace    bili-dynamic-upower-badge
// @version      1.1.0
// @description  首页顶部「动态」悬停弹窗里，给充电专属的视频动态缩略图补上和动态详情页一致的「充电专属」角标
// @license      MIT
// @match        https://www.bilibili.com/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @connect      api.bilibili.com
// ==/UserScript==

(() => {
  'use strict';

  var ITEM_SEL = '.dynamic-panel-popover .header-dynamic-list-item';
  var BADGE_CLS = 'bili-upower-badge';
  var STYLE_ID = 'bili-upower-badge-style';
  // 和动态详情页 .bili-dyn-card-video__badge 里那张「⚡」小图同一个地址
  var BADGE_IMG = 'https://i1.hdslb.com/bfs/activity-plat/static/20230112/3b3c5705bda98d50983f6f47df360fef/qcRJ6sJU91.png@!web-dynamic.webp';
  var API = 'https://api.bilibili.com/x/web-interface/view?bvid=';
  var SCAN_DELAY = 120;

  var cache = {}; // bvid -> Promise<boolean>
  var scheduled = false;

  /* ---------- 角标样式：数值照搬动态详情页 .bili-dyn-card-video__badge 的计算样式 ---------- */

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      '.' + BADGE_CLS + '{position:absolute;top:4px;right:4px;height:19px;padding:0 4px;box-sizing:border-box;' +
        'display:flex;align-items:center;justify-content:center;border-radius:2px;background:#ff6699;color:#fff;' +
        'font-size:12px;font-weight:400;line-height:12px;z-index:10;pointer-events:none;user-select:none;' +
        'transform:scale(.68);transform-origin:100% 0;}' +
      '.' + BADGE_CLS + ' .b-img{position:relative;width:16px;height:16px;flex:none;}' +
      '.' + BADGE_CLS + ' .b-img img{display:block;width:16px;height:16px;}';
    (document.head || document.documentElement).appendChild(st);
  }

  function makeBadge() {
    var b = document.createElement('div');
    b.className = BADGE_CLS;
    var box = document.createElement('div');
    box.className = 'b-img';
    var img = document.createElement('img');
    img.src = BADGE_IMG;
    img.alt = '';
    box.appendChild(img);
    b.appendChild(box);
    b.appendChild(document.createTextNode('充电专属'));
    return b;
  }

  function addBadge(item) {
    var cover = item.querySelector('.cover');
    if (!cover) return;
    if (cover.querySelector('.' + BADGE_CLS)) return;
    if (getComputedStyle(cover).position === 'static') cover.style.position = 'relative';
    cover.appendChild(makeBadge());
  }

  /* ---------- 判定：视频信息接口 is_upower_exclusive ---------- */

  function isUpower(bvid) {
    if (!cache[bvid]) {
      cache[bvid] = new Promise(function (resolve) {
        GM_xmlhttpRequest({
          method: 'GET',
          url: API + encodeURIComponent(bvid),
          timeout: 8000,
          onload: function (res) {
            var v = false;
            try {
              var j = JSON.parse(res.responseText);
              v = !!(j && j.data && j.data.is_upower_exclusive === true);
            } catch (e) {}
            resolve(v);
          },
          onerror: function () { resolve(false); },
          ontimeout: function () { resolve(false); },
        });
      });
    }
    return cache[bvid];
  }

  /* ---------- 扫描弹窗里的视频动态条目 ---------- */

  function scan() {
    if (!document.querySelector('.dynamic-panel-popover')) return;
    var items = document.querySelectorAll(ITEM_SEL);
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.querySelector('.' + BADGE_CLS)) continue;
      var a = it.querySelector('a[href*="/video/BV"]');
      if (!a) continue; // 专栏等非视频动态不处理
      var m = (a.getAttribute('href') || '').match(/BV[0-9A-Za-z]+/);
      if (!m) continue;
      (function (item, bvid) {
        isUpower(bvid).then(function (yes) { if (yes) addBadge(item); });
      })(it, m[0]);
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; scan(); }, SCAN_DELAY);
  }

  /* ---------- 启动 ---------- */

  injectStyle();
  scan();
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });

  window.__biliUpowerBadge = { rescan: scan };
})();
