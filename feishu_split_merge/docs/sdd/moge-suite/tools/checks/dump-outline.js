/* 墨格原型文字版导出：把当前页面渲染后的文字按结构导出来，由 tools/dump-outline.py 注入执行，不参与体检。
   页面只写中文，所以导出的也是中文。每一行是「缩进 + 标签.类名 + 状态 + 文字」：
     ［按钮］［按钮·不可点］［链接→地址］［输入框（提示：…）］［下拉「当前值」］［复选框·已勾］［开关·开］
     〔不可点〕〔已选〕〔当前〕〔提示：…〕 是元素当前的状态；「↳ 平时不显示」下面是收起的弹窗、菜单等平时看不到的内容。
   用法：window.mogeOutline() 返回整页的文字（字符串）。 */
(function () {
  var SKIP = { SCRIPT: 1, STYLE: 1, SVG: 1, NOSCRIPT: 1, TEMPLATE: 1, LINK: 1, META: 1, TITLE: 1, BASE: 1 };

  function isHidden(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      if (e.hasAttribute('hidden')) return true;
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return true;
    }
    var r = el.getBoundingClientRect();
    return r.width < 2 || r.height < 2;   // 移出屏幕的轻提示、只给读屏软件看的文字
  }

  function depth(el) {   // 祖先里块级元素的个数，用来缩进
    var d = 0;
    for (var e = el.parentElement; e && e.parentElement; e = e.parentElement) {
      var cs = getComputedStyle(e);
      if (cs.display !== 'inline' && cs.display !== 'contents') d++;
    }
    return Math.min(d, 16);
  }

  function own(el) {   // 元素自己的直接文字
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) s += n.nodeValue;
    return s.replace(/\s+/g, ' ').trim();
  }

  function cls(el) { return el.classList[0] ? '.' + el.classList[0] : ''; }

  function checked(el) {
    return el.checked || el.classList.contains('is-checked') || el.classList.contains('is-on') || el.classList.contains('is-active')
      || el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true';
  }

  function ctrl(el) {   // 是控件就返回说明，不是返回空串
    var t = el.tagName, role = el.getAttribute('role') || '', k;
    if (t === 'LABEL') {
      var input = el.querySelector('input');
      if (input) return ctrl(input);
      if (el.classList.contains('check')) return '复选框' + (el.classList.contains('is-checked') ? '·已勾' : '·未勾');
      if (el.classList.contains('switch')) return '开关' + (el.classList.contains('is-on') ? '·开' : '·关');
      return '';
    }
    if (t === 'INPUT') {
      k = el.type;
      if (k === 'checkbox') return '复选框' + (el.checked ? '·已勾' : '·未勾');
      if (k === 'radio') return '单选' + (el.checked ? '·已选' : '·未选');
      return '输入框' + (el.value ? '「' + el.value + '」' : el.placeholder ? '（提示：' + el.placeholder + '）' : '');
    }
    if (t === 'SELECT') return '下拉「' + (el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : '') + '」';
    if (t === 'TEXTAREA') return '多行输入' + (el.value ? '「' + el.value.slice(0, 300) + '」' : '');
    if (t === 'BUTTON') return '按钮' + (el.disabled || el.classList.contains('is-disabled') || el.getAttribute('aria-disabled') === 'true' ? '·不可点' : '');
    if (t === 'A') return '链接' + (el.classList.contains('is-disabled') ? '·不可点' : '');
    if (role === 'switch' || el.classList.contains('switch')) return '开关' + (checked(el) ? '·开' : '·关');
    if (role === 'checkbox') return '复选框' + (checked(el) ? '·已勾' : '·未勾');
    if (role === 'radio') return '单选' + (checked(el) ? '·已选' : '·未选');
    if (role === 'tab' || role === 'menuitem' || role === 'menuitemcheckbox' || role === 'option' || role === 'button') {
      return role + (checked(el) ? '·选中' : '');
    }
    return '';
  }

  function state(el) {
    var s = [];
    if (el.disabled || el.classList.contains('is-disabled')) s.push('不可点');
    if (el.getAttribute('aria-expanded') === 'true') s.push('已展开');
    if (el.getAttribute('aria-expanded') === 'false') s.push('未展开');
    if (el.classList.contains('is-checked')) s.push('已选');
    if (el.classList.contains('is-active')) s.push('当前');
    // 原型里带 data-tip 的元素，点一下会弹轻提示；置灰时改弹 data-tip-disabled 里的话（公共脚本 proto.js）；title 是浏览器自带的悬停提示
    if (el.getAttribute('data-tip')) s.push('点击后提示：' + el.getAttribute('data-tip'));
    if (el.getAttribute('data-tip-disabled')) s.push('置灰时点击提示：' + el.getAttribute('data-tip-disabled'));
    if (el.getAttribute('title')) s.push('悬停提示：' + el.getAttribute('title'));
    return s.length ? '〔' + s.join('，') + '〕' : '';
  }

  var out = [];

  function emit(d, el, tag, text) {
    out.push(new Array(d + 1).join('  ') + tag + (el.id ? '#' + el.id : '') + (text ? ' ' + text : ''));
  }

  function lines(d, text) {   // 代码框这类保留换行的内容，逐行输出
    text.split('\n').forEach(function (l) { out.push(new Array(d + 1).join('  ') + '│ ' + l); });
  }

  function walk(node, hidden) {
    for (var n = node.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 1 || SKIP[n.tagName]) continue;
      var h = isHidden(n), d = depth(n), name = n.tagName.toLowerCase(), c = ctrl(n);
      var text = own(n) || (c ? n.innerText.replace(/\s+/g, ' ').trim() : '');
      // 分隔线这类看不见、没有子元素也没有文字的空元素不导出。
      // 注意条件要带上「没有文字」：收起的弹窗、提示里全是看不见的文字元素，2026-12-15 漏了这一条，导出的弹窗只剩按钮
      if (h && !c && !n.firstElementChild && !text) continue;
      if (h && !hidden) out.push(new Array(d + 1).join('  ') + '↳ 平时不显示（' + name + cls(n) + (n.id ? '#' + n.id : '') + '）：');
      var pre = getComputedStyle(n).whiteSpace.indexOf('pre') === 0;
      if (c) {
        emit(d, n, '［' + c + '］' + (n.getAttribute('href') ? '→' + n.getAttribute('href') + ' ' : '') + state(n),
             text || n.getAttribute('aria-label') || '');
      } else if (text) {
        if (pre) { emit(d, n, name + cls(n), ''); lines(d + 1, n.innerText.replace(/\s+$/, '')); }
        else emit(d, n, name + cls(n) + state(n), text);
      } else if (/^(h[1-6]|section|fieldset|dialog|summary|legend|th)$/.test(name) || n.getAttribute('role') === 'dialog' || n.getAttribute('role') === 'group') {
        emit(d, n, name + cls(n) + (n.getAttribute('aria-label') ? '〔' + n.getAttribute('aria-label') + '〕' : ''), '');
      }
      if (!c) walk(n, hidden || h);   // 控件自己的文字已经输出，里面只剩图标，不再进入
    }
  }

  window.mogeOutline = function () {
    out = [];
    walk(document.body, false);
    return out.join('\n');
  };
})();
