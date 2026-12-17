/* 墨格原型通用交互脚本（浅深色同步、三语文案压力测试、顶部模式菜单、弹窗、轻提示） */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  if (params.get('theme') === 'dark') root.setAttribute('data-theme', 'dark');
  var initLang = params.get('lang');
  if (initLang === 'en' || initLang === 'ja') root.setAttribute('lang', initLang);

  /* 轻提示 */
  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'lark-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-open');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      toast.classList.remove('is-open');
    }, 2600);
  }
  window.mogeToast = showToast;

  document.addEventListener('click', function (e) {
    /* 提示按钮。置灰的按钮（is-disabled 或 aria-disabled="true"）不显示它原本的提示：那句话是点了之后才成立的
       （例如「已复制…」），置灰时点了并不成立。这时改显示 data-tip-disabled 里写的「为什么现在不能点」 */
    var tipBtn = e.target.closest('[data-tip]');
    if (tipBtn) {
      var off = tipBtn.classList.contains('is-disabled') || tipBtn.getAttribute('aria-disabled') === 'true';
      if (!off) showToast(tipBtn.getAttribute('data-tip'));
      else if (tipBtn.hasAttribute('data-tip-disabled')) showToast(tipBtn.getAttribute('data-tip-disabled'));
    }

    /* 顶部模式下拉菜单 */
    var menuBtn = e.target.closest('[data-menu-toggle]');
    if (menuBtn) {
      var id = menuBtn.getAttribute('data-menu-toggle');
      var menu = document.getElementById(id);
      if (menu) {
        var willOpen = !menu.classList.contains('is-open');
        document.querySelectorAll('.menu.is-open').forEach(function (m) { m.classList.remove('is-open'); });
        if (willOpen) menu.classList.add('is-open');
      }
      e.stopPropagation();
      return;
    }
    if (!e.target.closest('.menu')) {
      document.querySelectorAll('.menu.is-open').forEach(function (m) { m.classList.remove('is-open'); });
    }
    /* 点了菜单项（链接或按钮）之后收起菜单：按钮项不跳页，不收起会一直挡着 */
    if (e.target.closest('.menu-item')) {
      document.querySelectorAll('.menu.is-open').forEach(function (m) { m.classList.remove('is-open'); });
    }

    /* 打开弹窗 */
    var openModal = e.target.closest('[data-modal-open]');
    if (openModal) {
      var target = document.getElementById(openModal.getAttribute('data-modal-open'));
      if (target) target.classList.add('is-open');
    }

    /* 关闭弹窗 */
    var closeModal = e.target.closest('[data-modal-close]');
    if (closeModal) {
      var ov = closeModal.closest('.overlay');
      if (ov) ov.classList.remove('is-open');
    }
    if (e.target.classList && e.target.classList.contains('overlay')) {
      e.target.classList.remove('is-open');
    }

    /* 折叠块 */
    var coll = e.target.closest('[data-collapse]');
    if (coll) {
      var box = document.getElementById(coll.getAttribute('data-collapse'));
      if (box) {
        var open = box.hidden;
        box.hidden = !open;
        coll.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    }
  });

  /* ===== 「本机配置导入 / 导出」弹窗 =====
     每个页面都有入口（顶部菜单里的固定分组、首页的本机配置区），弹窗只在这里写一份，按插件带不同的样例。
     界面文字都写成完整的字符串；样例 JSON 是数据，放在 i18n-off / i18n-on 之间，不进三语清单。 */
  var CFG_MODAL =
    '<div class="overlay" id="cfgImportModal" role="dialog" aria-modal="true" aria-labelledby="cfgImportTitle">' +
      '<div class="modal">' +
        '<h2 class="modal-title" id="cfgImportTitle">{importTitle}</h2>' +
        '<div class="modal-body">' +
          '<p class="hint">{importDesc}</p>' +
          '<div class="alert alert-info" style="margin-top:8px;">' +
            '<svg class="ico" aria-hidden="true"><use href="../assets/icons.svg#info"/></svg>' +
            '<div class="alert-main">' +
              '<div class="alert-title">{importFile}</div>' +
              '<p class="alert-desc">{importFound}</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="btn-secondary" data-modal-close>{cancel}</button>' +
          '<button type="button" class="btn-primary" data-modal-close data-tip="{importedTip}">{confirmImport}</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="overlay" id="cfgExportModal" role="dialog" aria-modal="true" aria-labelledby="cfgExportTitle">' +
      '<div class="modal">' +
        '<h2 class="modal-title" id="cfgExportTitle">{exportTitle}</h2>' +
        '<div class="modal-body">' +
          '<div class="alert alert-success">' +
            '<svg class="ico" aria-hidden="true"><use href="../assets/icons.svg#check-one"/></svg>' +
            '<div class="alert-main">' +
              '<div class="alert-title">{strippedTitle}</div>' +
              '<p class="alert-desc">{strippedDesc}</p>' +
            '</div>' +
          '</div>' +
          '<pre class="json-preview" style="margin-top:8px;" data-no-i18n>{json}</pre>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="btn-secondary" data-modal-close>{close}</button>' +
          '<button type="button" class="btn-primary" data-modal-close data-tip="{downloadedTip}">{download}</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  var CFG_TEXT = {
    split: {
      importTitle: '导入本机配置 JSON',
      importDesc: '用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。',
      importFile: '已校验样例文件：moge-split-rows-config.json',
      importFound: '识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。',
      cancel: '取消',
      confirmImport: '确认导入',
      importedTip: '已导入本机配置（2 个待拆分字段、2 条映射）',
      exportTitle: '导出本机配置 JSON',
      strippedTitle: '已自动剔除全部敏感字段',
      strippedDesc: '不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。',
      close: '关闭',
      download: '下载 JSON',
      downloadedTip: '已下载 moge-split-rows-config.json（已剔除凭据与回执地址）',
      /* i18n-off */
      json: [
        '{',
        '  "schema": "moge-config-v1",',
        '  "plugin": "moge-split-rows",',
        '  "table": "订单明细",',
        '  "view": "全部记录",',
        '  "splitFields": [',
        '    { "field": "标签", "delimiter": "," },',
        '    { "field": "负责人" }',
        '  ],',
        '  "combine": "pair_by_position",',
        '  "syncFields": ["订单编号", "金额", "下单日期"],',
        '  "valueMappings": { "标签": "标签", "负责人": "负责人" },',
        '  "saveAs": "independent",',
        '  "secretsStripped": true',
        '}'
      ].join('\n')
      /* i18n-on */
    },
    merge: {
      importTitle: '导入本机配置 JSON',
      importDesc: '用于跨设备迁移或恢复已保存的源表、目标表与字段映射规则。导入时会校验当前多维表格中的表名与字段是否仍然有效。',
      importFile: '已校验样例文件：moge-rollup-config.json',
      importFound: '识别出 3 张源表、1 张目标表和 6 条字段映射，没有失效的字段。',
      cancel: '取消',
      confirmImport: '确认导入',
      importedTip: '已导入本机配置（3 张源表、6 条字段映射）',
      exportTitle: '导出本机配置 JSON',
      strippedTitle: '已自动剔除全部敏感字段',
      strippedDesc: '不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。',
      close: '关闭',
      download: '下载 JSON',
      downloadedTip: '已下载 moge-rollup-config.json（已剔除凭据与回执地址）',
      /* i18n-off */
      json: [
        '{',
        '  "schema": "moge-config-v1",',
        '  "plugin": "moge-rollup",',
        '  "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],',
        '  "target": "全国汇总总表",',
        '  "updateKey": "订单编号",',
        '  "fieldMappings": {',
        '    "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",',
        '    "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"',
        '  },',
        '  "secretsStripped": true',
        '}'
      ].join('\n')
      /* i18n-on */
    }
  };
  (function () {
    if (document.getElementById('cfgExportModal')) return;   // 页面自己写了弹窗时不重复生成
    if (!document.querySelector('[data-modal-open="cfgImportModal"], [data-modal-open="cfgExportModal"]')) return;
    var page = location.pathname.split('/').pop();
    var t = CFG_TEXT[/^split-/.test(page) ? 'split' : 'merge'];
    var html = CFG_MODAL.replace(/\{(\w+)\}/g, function (m, k) { return t[k]; });
    var box = document.createElement('div');
    box.innerHTML = html;
    while (box.firstChild) document.body.appendChild(box.firstChild);
  })();

  /* ===== 选数据表（单选）=====
     表多的时候要能按名字搜索：搜索框加一个单选列表；视图下拉跟着所选的表走。
     页面把列表行（带 data-table）、搜索框、视图下拉的 id 交给这里，并在 data 里给出每张表的视图选项。 */
  window.mogeTablePicker = function (opt) {
    var list = document.getElementById(opt.list);
    var search = document.getElementById(opt.search);
    var views = document.getElementById(opt.views);
    if (!list || !search || !views) return null;
    var rows = Array.prototype.slice.call(list.querySelectorAll('.row'));
    var current = rows.filter(function (r) { return r.classList.contains('is-picked'); })[0] || rows[0];
    function pick(row) {
      current = row;
      rows.forEach(function (r) {
        var on = r === row;
        r.classList.toggle('is-picked', on);
        r.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      views.innerHTML = '';
      opt.data[row.getAttribute('data-table')].forEach(function (text) {
        var o = document.createElement('option');
        o.textContent = text;
        views.appendChild(o);
      });
      if (opt.onPick) opt.onPick(row, views.value);
    }
    rows.forEach(function (r) {
      r.addEventListener('click', function () { pick(r); });
      r.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r); }
      });
    });
    search.addEventListener('input', function () {
      var k = search.value.trim();
      rows.forEach(function (r) { r.hidden = !!k && r.getAttribute('data-table').indexOf(k) < 0; });
    });
    views.addEventListener('change', function () { if (opt.onView) opt.onView(current, views.value); });
    pick(current);
    return { pick: pick, rows: rows };
  };

  /* ESC 关闭弹窗与菜单 */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.overlay.is-open, .menu.is-open').forEach(function (el) {
        el.classList.remove('is-open');
      });
    }
  });

  /* 破坏性确认（带红色确认按钮的弹窗）：取消、关闭或确认之后，「已知晓」恢复为未勾选，下次打开必须重新勾选。
     页面自己的勾选处理会顺带把确认按钮恢复成不可点，所以这里只是替用户「点一下取消勾选」。 */
  document.querySelectorAll('.overlay').forEach(function (ov) {
    if (!ov.querySelector('.btn-danger')) return;
    new MutationObserver(function () {
      if (ov.classList.contains('is-open')) return;   // 开着的时候不动；只要不是开着（取消、关闭、确认之后），就把勾选清掉
      ov.querySelectorAll('.check.is-checked, [role="checkbox"].is-checked').forEach(function (c) { c.click(); });
    }).observe(ov, { attributes: true, attributeFilter: ['class'] });
  });

  /* 页面内跳链时透传 theme 与 lang，保持宿主外壳同步 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('javascript:')) return;
    var u = new URL(href, location.href);
    var th = root.getAttribute('data-theme');
    var lg = root.getAttribute('lang');
    if (th === 'dark') u.searchParams.set('theme', 'dark');
    if (lg && lg !== 'zh-CN') u.searchParams.set('lang', lg);
    a.setAttribute('href', u.pathname + u.search + u.hash);
    try {
      if (window.parent && window.parent !== window) {
        var file = u.pathname.split('/').pop();
        window.parent.postMessage({ mogePage: file }, '*');
      }
    } catch (err) {}
  });

  /* ===== 三语文案压力测试（en / ja） =====
     词典在 ../copy.json，结构是 { "en": { "中文原文": "English", … }, "ja": { "中文原文": "日本語", … } }，
     以中文原文为键：页面文字和 placeholder / title / aria-label / data-tip 逐项替换，切回 zh-CN 时还原。
     代码框、脚本、样式、SVG 里的文字不翻译；没收录的原文保持中文。
     设计上只用来验证「文案变长后版面不破」，正式产品用键值对 i18n（见 DESIGN.md）。 */
  var copyCache = null;
  var curLang = root.getAttribute('lang') || 'zh-CN';
  var origText = new WeakMap();
  var written = new WeakMap();   // 替换语言时自己写进去的值：观察器据此认出哪些改动不是页面脚本做的
  var seenNodes = [];
  var origAttr = new WeakMap();
  var SKIP = 'script, style, svg, pre, code, [data-no-i18n]';
  var ATTRS = ['placeholder', 'title', 'aria-label', 'data-tip', 'data-tip-disabled'];
  var ATTR_SEL = '[placeholder], [title], [aria-label], [data-tip]';

  /* 脚本拼出来的文字（「已选 3 / 3 个」「已把「标签」加入…」）按模板译：
     把数字和「引号里的内容」换成占位符后查 *-patterns，再把原值填回去 */
  function byPattern(text, pats) {
    if (!pats) return null;
    var args = [];
    var key = text.replace(/「([^」]*)」|(\d[\d,.]*)/g, function (m, quoted, num) {
      args.push(quoted !== undefined ? quoted : num);
      return '{' + (args.length - 1) + '}';
    });
    var tpl = pats[key];
    if (!tpl) return null;
    return tpl.replace(/\{(\d+)\}/g, function (ph, i) {
      return args[Number(i)] === undefined ? ph : args[Number(i)];
    });
  }

  /* 体检用：按当前语言的词典和模板翻译一句话，译不出返回 null */
  window.mogeTranslate = function (text) {
    var dict = curLang === 'zh-CN' ? null : copyCache && copyCache[curLang];
    return dict ? (dict[text] || byPattern(text, copyCache[curLang + '-patterns'])) : null;
  };

  /* <option> 没写 value 时取的是显示文字：先把中文固定成 value，翻译后页面脚本读到的值不变 */
  function freezeOptions(base) {
    base = base || document;
    if (base.matches && base.matches('option:not([value])')) {
      base.setAttribute('value', base.textContent.trim());
    }
    base.querySelectorAll('option:not([value])').forEach(function (o) {
      o.setAttribute('value', o.textContent.trim());
    });
  }

  function translateText(node) {
    var raw = node.nodeValue;
    var t = raw.replace(/^\s+|\s+$/g, '');
    if (!t) return;
    var dict = curLang === 'zh-CN' ? null : copyCache && copyCache[curLang];
    if (!origText.has(node)) {
      origText.set(node, raw);
      seenNodes.push(node);
    } else if (dict && written.get(node) !== raw && origText.get(node) !== raw) {
      /* 页面脚本在非中文下改写了这句话（写进来的是一句新的原文）：以新原文为准，不沿用它上一句的译文。
         2026-12-15 修：原来一律按第一次见到的原文翻译，切换过状态再换语言，看到的还是上一个状态的译文 */
      origText.set(node, raw);
    }
    var src = origText.get(node);
    var srcTrim = src.replace(/^\s+|\s+$/g, '');
    var hit = dict && (dict[srcTrim] || byPattern(srcTrim, copyCache[curLang + '-patterns']));
    var lead = src.match(/^\s*/)[0];
    var trail = src.match(/\s*$/)[0];
    var next = lead + (hit || srcTrim) + trail;
    /* 只在确有变化时写回，避免观察器被自己触发 */
    if (node.nodeValue !== next) {
      node.nodeValue = next;
      written.set(node, next);
    }
  }

  function translateAttrs(elm) {
    var store = origAttr.get(elm);
    if (!store) {
      store = {};
      origAttr.set(elm, store);
    }
    var dict = curLang === 'zh-CN' ? null : copyCache && copyCache[curLang];
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!elm.hasAttribute(a)) continue;
      var cur = elm.getAttribute(a);
      if (!(a in store)) store[a] = cur;
      var hit = dict && dict[store[a].trim()];
      var next = hit || store[a];
      if (cur !== next) elm.setAttribute(a, next);
    }
  }

  function translateAll(scope) {
    var base = scope || document.body;
    if (!base) return;
    if (base.querySelectorAll) freezeOptions(base);
    var walker = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, null);
    var list = [];
    var n;
    while ((n = walker.nextNode())) {
      var p = n.parentElement;
      if (!p || p.closest(SKIP) || !n.nodeValue.trim()) continue;
      list.push(n);
    }
    list.forEach(translateText);
    var elms = base.matches && base.matches(ATTR_SEL) ? [base] : [];
    base.querySelectorAll(ATTR_SEL).forEach(function (elm) { elms.push(elm); });
    elms.forEach(function (elm) {
      if (!elm.closest(SKIP)) translateAttrs(elm);
    });
  }

  /* 体检用：列出「原文含中文、词典里却没有」的界面文字（数据表名、字段名等用户数据也在此列）。
     判断口径和实际替换时一致：整句没收录、按模板也译不出的才算漏译（2026-12-15 修：原来只查整句，脚本拼出来、
     已经按模板译好的句子也被算成漏译） */
  window.mogeI18nReport = function () {
    var dict = copyCache && copyCache[curLang];
    var miss = [];
    seenNodes.forEach(function (n) {
      if (!n.isConnected) return;
      var t = origText.get(n).replace(/^\s+|\s+$/g, '');
      if (t && /[一-鿿]/.test(t) && !(dict && (dict[t] || byPattern(t, copyCache[curLang + '-patterns']))) && miss.indexOf(t) < 0) miss.push(t);
    });
    return miss;
  };

  function applyLang(lang) {
    curLang = lang;
    root.setAttribute('lang', lang);
    if (lang === 'zh-CN') {
      translateAll();
      return;
    }
    if (!copyCache) {
      fetch('../copy.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          copyCache = data;
          if (copyCache) translateAll();
        })
        .catch(function () {});
    } else {
      translateAll();
    }
  }

  /* 脚本改动的文字（计数、状态标签等）在非中文下即时跟上；中文下页面脚本改了句子，记下新的原文 */
  if (window.MutationObserver && document.body) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === 'characterData') {
          var p = m.target.parentElement;
          if (!p || p.closest(SKIP) || written.get(m.target) === m.target.nodeValue) return;   // 自己写回的译文，不用管
          if (curLang === 'zh-CN') {
            if (origText.has(m.target)) origText.set(m.target, m.target.nodeValue);
            return;
          }
          if (copyCache) translateText(m.target);
          return;
        }
        if (curLang === 'zh-CN' || !copyCache) return;
        if (m.type === 'attributes') {
          if (!m.target.closest(SKIP)) translateAttrs(m.target);
        } else {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType === 3) {
              var np = n.parentElement;
              if (np && !np.closest(SKIP)) translateText(n);
            } else if (n.nodeType === 1) {
              translateAll(n);
            }
          });
        }
      });
    }).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS
    });
  }

  if (initLang === 'en' || initLang === 'ja') applyLang(initLang);

  /* 监听模拟飞书宿主消息（浅深色 + 三语切换） */
  window.addEventListener('message', function (e) {
    if (!e.data) return;
    if (e.data.theme === 'light' || e.data.theme === 'dark') {
      root.setAttribute('data-theme', e.data.theme);
    }
    if (e.data.lang === 'zh-CN' || e.data.lang === 'en' || e.data.lang === 'ja') {
      applyLang(e.data.lang);
    }
  });
})();
