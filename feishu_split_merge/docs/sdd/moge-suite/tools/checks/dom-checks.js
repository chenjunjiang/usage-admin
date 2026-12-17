/* 原型页面体检脚本：在页面里执行（由 tools/check-prototype.sh 通过无头浏览器注入）。
   对当前页面做版面检查（横向溢出、文字裁切、底栏、内链、资源、图标），中文模式下再跑该页的交互检查，
   非中文模式下统计漏译，最后返回一段 JSON 结果字符串。只读页面状态，会触发页面自身的交互，不产生外部请求。 */
(async () => {
  const q = new URLSearchParams(location.search);
  const lang = q.get('lang') || 'zh-CN';
  const theme = q.get('theme') || 'light';
  const file = location.pathname.split('/').pop();
  const zh = lang === 'zh-CN';
  const R = [];
  const ok = (name, pass, detail) => R.push({ name, ok: !!pass, detail: detail === undefined ? '' : String(detail).slice(0, 160) });

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const click = (el) => { if (!el) throw new Error('要点击的元素不存在'); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); };
  const change = (el) => el.dispatchEvent(new Event('change', { bubbles: true }));
  const input = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const shown = (el) => !!el && el.getBoundingClientRect().height > 0 && !el.closest('[hidden]');
  const tag = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const has = (sel) => $$(sel)[0];

  /* ---------- 通用版面检查 ---------- */
  const vw = document.documentElement.clientWidth;
  const BY_DESIGN = '.row-title, .select-text';   /* 单行省略号是有意为之的元素（说明文字 .row-desc 是换行的，不在这里） */
  const measurable = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.closest('[hidden]');
  };
  const overwide = () => $$('body *').filter((el) => measurable(el) && el.getBoundingClientRect().right > vw + 1);

  const hov = document.documentElement.scrollWidth - vw;
  ok('无横向滚动', hov <= 0, 'scrollWidth - clientWidth = ' + hov);
  const wide = overwide();
  ok('没有元素越出视口', wide.length === 0, wide.slice(0, 5).map(tag).join(', '));

  /* 文字被裁切或溢出：按钮、标签、步骤、分段、字段 chip、复选框文字等。
     默认收起的菜单和弹窗先临时展开再量，量完还原。 */
  const CLIP = '.btn-primary, .btn-secondary, .btn-danger, .btn-text, .bottom-link, .tag, .step, .seg > *, .menu-item, .stat-lab, .footbar-note, ' +
    '.state-link, .field-chip, .duo-head, .duo-desc, .check-body, .alert-title, .page-title, .empty-title, .topbar-mode, .tl-title, .err-loc, ' +
    '.phase-title, .summary-row > span, .val-tag, .config-title, .item-title';
  const clippedNow = () => $$(CLIP).filter((el) => measurable(el) && !el.closest(BY_DESIGN) && el.scrollWidth > el.clientWidth + 1);
  const clipped = clippedNow();
  const hiddenUi = $$('.menu, .overlay');
  const wasOpen = hiddenUi.filter((el) => el.classList.contains('is-open'));   // 记下本来就开着的，量完照原样还原
  hiddenUi.forEach((el) => el.classList.add('is-open'));
  clipped.push.apply(clipped, clippedNow());
  const wideOpen = overwide();
  hiddenUi.forEach((el) => el.classList.toggle('is-open', wasOpen.indexOf(el) >= 0));
  ok('按钮与标签里的文字不被裁切', clipped.length === 0, clipped.slice(0, 6).map((e) => tag(e) + '「' + txt(e).slice(0, 18) + '」').join(', '));
  const cutBoxes = $$('pre.code-box').filter((el) => measurable(el) && el.scrollHeight > el.clientHeight + 1);
  ok('代码框里的内容不用在里面滚动就能看全', cutBoxes.length === 0, cutBoxes.map((e) => tag(e) + ' ' + e.scrollHeight + '>' + e.clientHeight).join(', '));
  ok('菜单和弹窗展开后不越出视口', wideOpen.length === 0, wideOpen.slice(0, 5).map(tag).join(', '));
  /* 标题（.row-title）默认单行省略，是给很长的用户数据（表名、字段名）准备的。界面自己的话被截短，说明这句话或译文太长，
     要改成换行或改短。怎么区分：文字在词典里（是一条有译文的固定界面文字）就算界面自己的话，截短了算失败；
     不在词典里的按用户数据处理，不计失败，只记在说明里（下拉选项 .select-text 多半是拼出来的，也只记录）。
     2026-12-15 看截图发现英文、日文下有固定标题被截短而检查没报，2026-12-16 从「只记录」改成这一条会拦 */
  const cutAll = $$(BY_DESIGN).filter((el) => measurable(el) && el.scrollWidth > el.clientWidth + 1);
  let copyAll = null;
  try {
    const d = await (await fetch('../copy.json', { cache: 'no-store' })).json();
    copyAll = new Set([].concat(Object.keys(d.en), Object.values(d.en), Object.values(d.ja)));
  } catch (e) { /* 读不到时按没法判断处理 */ }
  const cutUi = copyAll ? cutAll.filter((el) => el.classList.contains('row-title') && copyAll.has(txt(el))) : [];
  ok(copyAll ? '界面自己的标题不被截成省略号' : '词典读取失败，没法判断被截的标题是界面文字还是用户数据', !!copyAll && cutUi.length === 0,
    cutUi.map((el) => txt(el).slice(0, 30)).join(' | '));
  const dots = cutAll.length - cutUi.length;
  ok('用户数据的标题、下拉选项被截短的情况（不计失败，见说明）', true,
    cutAll.filter((el) => cutUi.indexOf(el) < 0).map((el) => txt(el).slice(0, 30)).slice(0, 16).join(' | '));

  const foot = $('.footbar');
  if (foot) {
    const kids = $$('a, button', foot).filter((k) => k.getBoundingClientRect().width > 0 && !k.closest('[hidden]'));
    let overlap = false;
    for (let i = 0; i < kids.length; i++) {
      for (let j = i + 1; j < kids.length; j++) {
        const a = kids[i].getBoundingClientRect();
        const b = kids[j].getBoundingClientRect();
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap = true;
      }
    }
    const fr = foot.getBoundingClientRect();
    const out = kids.filter((k) => {
      const r = k.getBoundingClientRect();
      return r.right > fr.right + 1 || r.left < fr.left - 1 || r.bottom > fr.bottom + 1;
    });
    ok('底栏按钮不重叠、不出栏', !overlap && out.length === 0, (overlap ? '有重叠；' : '') + out.map(tag).join(','));
  }

  const bar = $('.topbar');
  if (bar) {
    const left = $('.topbar-wrap', bar);
    const right = $('.topbar-group', bar);
    if (left && right && right.getBoundingClientRect().width > 0) {
      ok('顶栏左右两块不重叠', left.getBoundingClientRect().right <= right.getBoundingClientRect().left + 1, txt(left).slice(0, 12) + ' … ' + txt(right).slice(0, 12));
    }
  }

  /* ---------- 资源与链接 ---------- */
  const sheets = $$('link[rel="stylesheet"]');
  ok('样式表全部加载', sheets.length > 0 && sheets.every((l) => !!l.sheet), sheets.filter((l) => !l.sheet).map((l) => l.getAttribute('href')).join(','));
  ok('公共脚本已生效', typeof window.mogeToast === 'function');

  const pages = window.__mogePages || [];
  if (pages.length) {
    const links = $$('a[href]').map((a) => a.getAttribute('href')).filter((h) => h && !/^(https?:|mailto:|tel:|javascript:|#|\/\/)/.test(h));
    const dead = links.filter((h) => pages.indexOf(h.split(/[?#]/)[0]) < 0);
    ok('页内链接都指向存在的页面', dead.length === 0, dead.slice(0, 5).join(', '));
  }

  const uses = Array.from(new Set($$('use').map((u) => (u.getAttribute('href') || '').split('#')[1]).filter(Boolean)));
  if (uses.length) {
    let sprite = '';
    try { sprite = await (await fetch('../assets/icons.svg')).text(); } catch (e) { /* 读不到时按缺失处理 */ }
    const miss = uses.filter((id) => sprite.indexOf('id="' + id + '"') < 0);
    const filled = uses.filter((id) => !new RegExp('<symbol id="' + id + '"[^>]*fill="none"').test(sprite));
    ok('用到的图标都在雪碧图里，且不会被默认填成实心', sprite.length > 0 && miss.length === 0 && filled.length === 0, miss.concat(filled).join(','));
  }

  /* ---------- 主题与语言 ---------- */
  ok('主题已生效', document.documentElement.getAttribute('data-theme') === theme);
  ok('语言已生效', document.documentElement.getAttribute('lang') === lang);
  if (!zh) {
    await wait(80);   // 词典是异步加载的，等它替换完
    const miss = typeof window.mogeI18nReport === 'function' ? window.mogeI18nReport() : null;
    ok('界面文字已全部翻译', Array.isArray(miss) && miss.length === 0, (miss ? '' : '公共脚本没有暴露漏译报告；') + (miss || []).slice(0, 6).join(' | '));

    /* 脚本里拼出来的句子（「已选 3 / 3 个」「一键对齐为「订单编号」」）走模板翻译，页面静态文字的检查覆盖不到，单独验一遍 */
    let copy = null;
    try { copy = await (await fetch('../copy.json', { cache: 'no-store' })).json(); } catch (e) { /* 读不到时按缺失处理 */ }
    const pats = (copy && copy[lang + '-patterns']) || {};
    const sample = ['12', '3,456', '7'];
    const fill = (tpl) => tpl.replace(/\{(\d+)\}/g, (ph, i) => sample[Number(i)] || ph);
    const can = typeof window.mogeTranslate === 'function';
    const badPats = Object.keys(pats).filter((k) => !can || window.mogeTranslate(fill(k)) !== fill(pats[k]));
    ok('模板里的每一条都能按模板翻译', copy && Object.keys(pats).length > 0 && badPats.length === 0, (can ? '' : '公共脚本没有暴露 mogeTranslate；') + badPats.slice(0, 3).join(' | '));
    const QUOTED = ['一键对齐为「订单编号」', '「标签」还没勾选为同步写入字段', '一键把「标签」加入同步写入字段', '已把「标签」加入同步写入字段', '已把更新索引字段对齐为「订单编号」', '「标签」要留一行映射，否则拆出的值没有地方写'];
    const badQuoted = QUOTED.filter((s) => {
      const out = can ? window.mogeTranslate(s) : null;
      return !out || out === s || (s.indexOf('标签') >= 0 && out.indexOf('标签') < 0);
    });
    ok('引号里带字段名的句子能按模板翻译', badQuoted.length === 0, badQuoted.join(' | '));
    /* 2026-12-15 修：换过语言之后页面脚本再改一句话，要按新原文翻译，不能沿用它上一句的译文。
       直接改文字节点（不改整块内容），走的才是页面脚本改文字的那条路径 */
    const host = $('.page-title') || $('.intro-title') || $('.stat-lab') || $('.sec-title');
    const node = host ? host.firstChild : null;
    if (copy && can && node && node.nodeType === 3) {
      const key = Object.keys(copy[lang]).filter((k) => k.length > 10)[0];
      const old = node.nodeValue;
      const zhOf = Object.keys(copy[lang]).filter((k) => copy[lang][k] === old)[0];
      node.nodeValue = key;
      await wait(60);
      ok('页面脚本改写的句子按新原文翻译，不沿用上一句的译文', node.nodeValue === copy[lang][key], node.nodeValue + ' ≠ ' + copy[lang][key]);
      if (zhOf) {
        node.nodeValue = zhOf;
        await wait(60);
        ok('改回原来的句子后译文也恢复', node.nodeValue === old, node.nodeValue);
      }
    }
  }

  /* ---------- 各页交互检查（只在中文模式下跑） ---------- */
  const modalOpens = async (triggerSel, id) => {
    click($(triggerSel));
    await wait(30);
    return $('#' + id).classList.contains('is-open');
  };
  const closeByEsc = async () => {
    key('Escape');
    await wait(30);
    return $$('.overlay.is-open, .menu.is-open').length === 0;
  };
  const armed = () => {
    const e = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(e);
    return e.defaultPrevented;
  };
  const noSecrets = (jt) => !/DEMO-TOKEN|pt-|hook\/|webhook/i.test(jt);

  const T = {
    'index.html': async () => {
      ok('三个固定入口齐全', $$('.bottom-link').map(txt).join('|') === '使用指引|加入支持群|更新日志与已知问题');
      ok('导入弹窗能打开', await modalOpens('[data-modal-open="cfgImportModal"]', 'cfgImportModal'));
      ok('ESC 能关弹窗', await closeByEsc());
      await modalOpens('[data-modal-open="cfgExportModal"]', 'cfgExportModal');
      const jt = txt($('#cfgExportModal pre'));
      ok('导出样例标明已剔除凭据', jt.indexOf('"secretsStripped": true') >= 0);
      ok('导出样例里没有授权码与 Webhook 地址', noSecrets(jt));
      await closeByEsc();
    },
    'split-rows.html': async () => {
      ok('三个固定入口齐全', $$('.bottom-link').map(txt).join('|') === '使用指引|加入支持群|更新日志与已知问题');
      await modalOpens('[data-modal-open="cfgExportModal"]', 'cfgExportModal');
      const jt = txt($('#cfgExportModal pre'));
      ok('导出样例标明已剔除凭据', jt.indexOf('"secretsStripped": true') >= 0);
      ok('导出样例里没有授权码与 Webhook 地址', noSecrets(jt));
      await closeByEsc();
      ok('导入弹窗能打开', await modalOpens('[data-modal-open="cfgImportModal"]', 'cfgImportModal'));
      await closeByEsc();
    },
    'index--empty.html': async () => {
      const tabs = $$('[data-tab]');
      ok('四类空状态都在', tabs.length === 4 && tabs.every((t) => $('#panel-' + t.getAttribute('data-tab'))));
      let only = true;
      for (const t of tabs) {
        click(t);
        await wait(20);
        const mine = $('#panel-' + t.getAttribute('data-tab'));
        if (!(shown(mine) && tabs.filter((x) => x !== t).every((x) => !shown($('#panel-' + x.getAttribute('data-tab')))))) only = false;
      }
      ok('点哪个就只显示哪一类空状态', only);
      const panel = (k) => txt($('#panel-' + k));
      // 2026-12-15 第二轮评审：空状态里的建议要和各入口的前提对得上
      ok('没有目标表：可以请文档所有者开通，或者改用定时合并（要文档所有者生成的授权码）', /请文档所有者开通/.test(panel('no-table')) && /定时合并（需要文档所有者生成的授权码，也要有编辑自动化的权限）/.test(panel('no-table')));
      ok('表是空的：只建议换视图或先录入数据，不再劝人去生成参数', !/生成.*参数/.test(panel('empty-rows')) && /先录入数据/.test(panel('empty-rows')) && !$('#panel-empty-rows a[href^="merge-params"]'));
      ok('上次意外中断：停在华东门店日报（处理到 1,210 行时还在华东），重跑不重复只对「有则更新、无则新增」成立', /停在华东门店日报/.test(panel('interrupted')) && /「有则更新、无则新增」重新合并不会出现重复行/.test(panel('interrupted')) && /重跑前要先删掉这次已写入的行/.test(panel('interrupted')));
      ok('返回按钮叫「返回选择合并方式」', /返回选择合并方式/.test($('.topbar-ico[href="index.html"]').getAttribute('aria-label')));
    },
    'merge-once.html': async () => {
      /* 「执行」这一步不能从步骤条直接点进去，只能从第 3 步的主按钮进（2026-12-15 第二轮评审） */
      const go = async (n) => {
        if (n < 4) { click($$('.step[data-goto]')[n - 1]); return; }
        if (!shown($('#step-3'))) click($$('.step[data-goto]')[2]);
        if ($('#btnNext').classList.contains('is-disabled')) click($('[data-pm="exact"]'));
        click($('#btnNext'));
      };
      ok('步骤条上的「执行」不可点，只能从第 3 步的主按钮进执行页', $$('.step[data-goto]').length === 3 && !$$('.step')[3].hasAttribute('data-goto') && $$('.step')[3].getAttribute('aria-disabled') === 'true');
      if (q.get('pm') === 'loading') {
        /* 大表要先抽样再估算，这段时间要有进度、能取消 */
        ok('抽样加载中：显示进度、可以取消，这时不能往下走', shown($('#step-3')) && shown($('[data-pv="loading"]')) && $('[data-pv="exact"]').hidden
          && /已读取 1,500 \/ 2,000 条/.test(txt($('[data-pv="loading"]'))) && $('#btnNext').classList.contains('is-disabled'));
        click($('[data-pv="loading"] .btn-text'));
        await wait(20);
        ok('取消抽样后回到上一步，下次进预览是精确预览', shown($('#step-2')) && $('[data-pv="loading"]').hidden && $('[data-pm="exact"]').classList.contains('is-current'));
      }
      // 2026-12-17 补登记的三个预览状态（第十一轮评审后超限拦截的提示文字改过）：先各验一句带参数进来时的样子，再切回精确预览，让后面的通用流程从默认状态开始
      if (q.get('pm') === 'sample') {
        ok('带 pm=sample：大表抽样预览写明后三个数字是估算的约数，建议改用定时合并，这时可以往下走', shown($('[data-pv="sample"]')) && $('[data-pv="exact"]').hidden
          && /抽样估算的约数/.test(txt($('[data-pv="sample"]'))) && /建议改用定时合并/.test(txt($('[data-pv="sample"]'))) && !$('#btnNext').classList.contains('is-disabled'));
        click($('[data-pm="exact"]'));
      }
      if (q.get('pm') === 'blocked') {
        ok('带 pm=blocked：超过 50,000 行被拦住，只建议缩小范围、分几次合并，不建议改用定时合并，这时不能往下走', shown($('[data-pv="blocked"]'))
          && /分几次合并/.test(txt($('[data-pv="blocked"]'))) && !/改用定时合并/.test(txt($('[data-pv="blocked"]'))) && $('#btnNext').classList.contains('is-disabled'));
        click($('[data-pm="exact"]'));
      }
      if (q.get('pm') === 'busy') {
        ok('带 pm=busy：目标表有任务在执行时拦住，这时不能往下走', shown($('[data-pv="busy"]')) && $('#btnNext').classList.contains('is-disabled'));
        click($('[data-pm="exact"]'));
      }
      if (q.get('write') === 'new') {
        ok('带 write=new&clear=1 打开：写入方式是「每次都新增」（去重关着），清空开关已开，摘要里有清空', $('#alwaysNewRadio').classList.contains('is-on') && !$('#dedupSwitch').classList.contains('is-on') && $('#clearSwitch').classList.contains('is-on') && !$('#clearRowSummary').hidden);
        click($('#clearSwitch'));   // 先关清空（这时它还能点），再改回默认写入方式，后面的通用流程才和别的状态一样从默认开始
        click($('#alwaysNewRadio'));
        click($('#dedupSwitch'));
        ok('改回默认写入方式后清空开关跟着失效；重新开启去重', !$('#clearSwitch').classList.contains('is-on') && !$('#alwaysNewRadio').classList.contains('is-on') && $('#clearSwitch').classList.contains('is-disabled') && $('#clearRowSummary').hidden && $('#dedupSwitch').classList.contains('is-on'));
      }
      go(1);
      const stat = $('#selectedStat');
      const row4 = $$('#sourceList .source-row')[3];
      const names = () => $$('#sourceList .source-row:not([data-invalid])').filter((r) => r.querySelector('.check').classList.contains('is-checked')).map((r) => r.getAttribute('data-name'));
      const rowOf = (name) => $$('#sourceList .source-row').filter((r) => r.getAttribute('data-name') === name)[0];
      const invalid = $$('#sourceList .source-row[data-invalid]')[0];
      // 2026-12-15 第二轮评审：已失效的源表不处理就不能往下走，底部「下一步」和步骤条一起拦
      click($('#btnNext'));
      click($$('.step[data-goto]')[1]);
      ok('还有已失效的源表时进不了下一步：底部「下一步」置灰，步骤条也跳不过去', $('#btnNext').classList.contains('is-disabled') && $('#btnNext').getAttribute('aria-disabled') === 'true' && shown($('#step-1')));
      ok('失效的表写明了要怎么处理才能继续', /点「移除」/.test(txt(invalid)) && /才能继续/.test(txt(invalid)), txt(invalid));
      // 2026-12-15 评审 P0：华南选了视图却按全部记录计入合计。现在华南默认按全部记录，合计 2,150 才对得上
      ok('默认选了 3 张源表，华南按全部记录计，合计 2,150 行', names().join() === '华东门店日报,华北门店日报,华南门店日报'
        && $$('#sourceList select')[2].selectedOptions[0].textContent === '全部记录（449 行）' && txt(stat).indexOf('已选 3 张 · 共 2,150 行') === 0, txt(stat));
      // 2026-12-15 第二轮评审：一张源表只能指定一个视图（原版手册：多个视图名落在同一张表上时只取第一个）
      ok('每张源表只能选一个视图：下拉里是单个视图，说明也这么写', !/3 个视图/.test(txt($('#step-1'))) && /每张表可以指定一个视图/.test(txt($('#step-1'))) && $$('#sourceList select').every((s) => !s.multiple));
      ok('没勾选的表（西南大区周报）行数是 326，不和华南的「本月已审（77 行）」撞数', $('[data-name="西南大区周报"]').getAttribute('data-count') === '326');
      ok('已失效的源表标出来，不计入合计', txt(stat).indexOf('另有 1 张已失效') > 0 && txt(invalid.querySelector('.tag-red')) === '已失效', txt(stat));
      click(invalid.querySelector('.check'));
      ok('已失效的表勾不上', !invalid.querySelector('.check').classList.contains('is-checked'));
      click(invalid.querySelector('[data-remove]'));
      ok('失效的表移除后，合计里不再提到它，「下一步」恢复可点', invalid.style.display === 'none' && txt(stat).indexOf('已失效') === -1 && !$('#btnNext').classList.contains('is-disabled'), txt(stat));
      click(rowOf('华北门店日报').querySelector('[data-move="down"]'));
      ok('源表能下移调整合并顺序，排到最后就不能再下移', names().join() === '华东门店日报,华南门店日报,华北门店日报' && rowOf('华北门店日报').querySelector('[data-move="down"]').classList.contains('is-disabled'), names().join());
      click(rowOf('华北门店日报').querySelector('[data-move="up"]'));
      ok('源表能上移调整合并顺序', names().join() === '华东门店日报,华北门店日报,华南门店日报' && rowOf('华东门店日报').querySelector('[data-move="up"]').classList.contains('is-disabled'), names().join());
      click(row4.querySelector('.check'));
      ok('勾选源表后统计跟着变', txt(stat) !== '' && txt(stat).indexOf('已选 4 张') === 0, txt(stat));
      click(row4.querySelector('.check'));
      input($('#tableSearch'), '华北');
      ok('能按名称搜索数据表', $$('#sourceList .source-row').filter((r) => r.style.display !== 'none').length === 1);
      input($('#tableSearch'), '');
      // 2026-12-16 修：清空搜索框时，移除过的表曾因为搜索逻辑把所有行的显示状态复位而又冒出来，「下一步」重新被拦住
      ok('移除过的表不会因为清空搜索框又出现，「下一步」仍然可点', invalid.style.display === 'none' && txt(stat).indexOf('已失效') === -1 && !$('#btnNext').classList.contains('is-disabled'), txt(stat));
      click($('#btnNext'));
      ok('能进第 2 步，底部显示进度', shown($('#step-2')) && !shown($('#step-1')) && txt($('#btnNext')) === '预览' && txt($('#footHint')) === '第 2 / 4 步');
      ok('默认开启去重，更新索引与去重依据是同一个字段', $('#dedupSwitch').classList.contains('is-on') && $('#indexField').value === $('#dedupField').value && $('#alignAlert').hidden);
      click($('#dedupSwitch'));
      ok('关掉去重后「每次都新增」可选，清空目标表仍不可用，提示写全了要走的两步', !$('#alwaysNewRadio').classList.contains('is-off') && $('#dedupRow').hidden && $('#clearSwitch').classList.contains('is-disabled')
        && txt($('#clearDesc')).indexOf('关闭「按字段去重」') > 0 && txt($('#clearDesc')).indexOf('每次都新增') > 0, txt($('#clearDesc')));
      // 2026-12-16：预览的数字和摘要跟着规则走，不然开着「每次都新增」还写「更新 534 行」
      ok('关掉去重后预览的数字跟着变：没有「去重略过」，重复的那几条按更新算（2,150 = 1,612 + 538）', txt($('#pvUpd')) === '538' && txt($('#pvSkip')) === '0' && /更新 538 行/.test(txt($('#sumLine'))) && /Source Record ID 更新/.test(txt($('#dedupSumText'))));
      click($('#alwaysNewRadio'));
      // 「每次都新增」重跑会产生重复数据，必须显式确认
      ok('选「每次都新增」先弹确认，没有直接选上', $('#alwaysNewModal').classList.contains('is-open') && !$('#alwaysNewRadio').classList.contains('is-on'));
      await closeByEsc();
      ok('取消后仍是默认的写入方式', !$('#alwaysNewModal').classList.contains('is-open') && !$('#alwaysNewRadio').classList.contains('is-on'));
      click($('#alwaysNewRadio'));
      click($('#alwaysNewConfirm'));
      ok('确认后改为每次都新增，清空目标表可开启，并写明清空的后果', !$('#alwaysNewModal').classList.contains('is-open') && $('#alwaysNewRadio').classList.contains('is-on')
        && !$('#clearSwitch').classList.contains('is-disabled') && txt($('#clearDesc')).indexOf('1,098 行') > 0, txt($('#clearDesc')));
      ok('每次都新增时预览和摘要都写全部新增（2,150 行），样例只留「将新增」', txt($('#pvAdd')) === '2,150' && txt($('#pvUpd')) === '0' && txt($('#pvSkip')) === '0' && /预计新增 2,150 行/.test(txt($('#sumLine'))) && $('[data-ps="update"]').style.display === 'none' && $('[data-ps="new"]').classList.contains('is-active'), txt($('#sumLine')));
      // 2026-12-15 第二轮评审：开了清空，第 4 步摘要要列出这一项；点「开始合并」要先弹清空确认
      ok('清空开关没开时，第 4 步摘要里没有清空这一行', $('#clearRowSummary').hidden);
      click($('#clearSwitch'));
      ok('开了清空：第 4 步摘要多出清空一行，写明删多少行、不可撤销', !$('#clearRowSummary').hidden && /1,098 行/.test(txt($('#clearRowSummary'))) && /不可撤销/.test(txt($('#clearRowSummary'))), txt($('#clearRowSummary')));
      click($('#clearSwitch'));
      ok('关掉清空，摘要里的清空一行跟着收起', $('#clearRowSummary').hidden);
      click($('#clearSwitch'));
      go(4);
      ok('第 4 步的摘要标出「每次都新增」和清空', shown($('#alwaysNewRow')) && shown($('#clearRowSummary')) && $('#dedupRowSummary').hidden);
      ok('清空确认没勾选时不能确认', $('#confirmClearBtn').classList.contains('is-disabled') && $('#confirmClearBtn').getAttribute('aria-disabled') === 'true');
      click($('#btnRun'));
      ok('开了清空时点「开始合并」先弹清空确认，不直接开始', $('#clearModal').classList.contains('is-open') && /1,098 行/.test(txt($('#clearModal'))) && /不可撤销/.test(txt($('#clearModal'))));
      click($('#ackCheck'));
      ok('勾选已知晓后才能「确认清空并合并」', !$('#confirmClearBtn').classList.contains('is-disabled'));
      await closeByEsc();
      ok('关掉确认就留在第 4 步，「已知晓」自动复位（公共脚本做的），确认按钮重新不可点', !$('#clearModal').classList.contains('is-open') && shown($('#step-4')) && !$('#ackCheck').classList.contains('is-checked') && $('#confirmClearBtn').classList.contains('is-disabled'));
      go(2);
      click($('#alwaysNewRadio'));
      ok('改回默认写入方式不用确认', !$('#alwaysNewRadio').classList.contains('is-on') && !$('#alwaysNewModal').classList.contains('is-open') && $('#clearSwitch').classList.contains('is-disabled'));
      click($('#dedupSwitch'));
      ok('开启去重后，更新索引默认与去重依据是同一个字段', $('#indexField').value === $('#dedupField').value && $('#alignAlert').hidden);
      ok('重新开启去重后预览的数字恢复：1,612 + 534 + 4 = 2,150', txt($('#pvUpd')) === '534' && txt($('#pvSkip')) === '4' && /去重略过 4 行/.test(txt($('#sumLine'))) && /「订单编号」去重/.test(txt($('#dedupSumText'))));
      $('#dedupField').value = '门店名称';
      change($('#dedupField'));
      ok('换去重依据时，索引跟着走', $('#indexField').value === '门店名称' && $('#alignAlert').hidden);
      $('#indexField').value = 'Source Record ID';
      change($('#indexField'));
      ok('把索引改成别的字段时提示冲突', shown($('#alignAlert')));
      click($('#btnAlign'));
      ok('一键对齐后提示消失', $('#indexField').value === $('#dedupField').value && $('#alignAlert').hidden);
      $('#indexField').value = 'Source Record ID';
      change($('#indexField'));
      go(3);
      ok('样例对比默认显示「将更新」，标出了旧值', shown($('[data-ps-block="update"]')) && $('[data-ps-block="new"]').hidden && !!$('.compare-old'));
      click($('[data-ps="new"]'));
      ok('样例对比能切到「将新增」', shown($('[data-ps-block="new"]')) && $('[data-pv="exact"]').hidden === false && $('[data-ps-block="update"]').hidden);
      click($('[data-ps="skip"]'));
      ok('样例对比能切到「去重略过」', shown($('[data-ps-block="skip"]')) && $('[data-ps-block="new"]').hidden);
      click($('[data-ps="update"]'));
      click($('[data-pm="blocked"]'));
      ok('预览能切到超限拦截，这时「去执行」不可点', shown($('[data-pv="blocked"]')) && $('[data-pv="exact"]').hidden && $('#btnNext').classList.contains('is-disabled'));
      click($('[data-pm="busy"]'));
      ok('目标表有任务在执行时拦住并说明原因', shown($('[data-pv="busy"]')) && $('[data-pv="blocked"]').hidden && txt($('[data-pv="busy"] .alert-title')).indexOf('正在执行') > 0 && $('#btnNext').classList.contains('is-disabled'));
      click($('[data-pm="exact"]'));
      ok('回到精确预览后「去执行」恢复可点', shown($('[data-pv="exact"]')) && !$('#btnNext').classList.contains('is-disabled'));
      ok('清空目标表确认：未勾选时不能确认', $('#confirmClearBtn').classList.contains('is-disabled'));
      click($('#ackCheck'));
      ok('勾选已知晓后才能确认', !$('#confirmClearBtn').classList.contains('is-disabled'));
      click($('#ackCheck'));
      go(4);
      ok('能走到第 4 步，没开清空时摘要里没有清空这一行', shown($('#step-4')) && shown($('#btnRun')) && $('#clearRowSummary').hidden);
      click($('[data-menu-toggle]'));
      ok('顶部模式菜单能打开，链接项都能跳转，按钮项都是弹窗或提示', !!$('.menu.is-open') && $$('.menu-item[href]').every((a) => pages.indexOf(a.getAttribute('href').split(/[?#]/)[0]) >= 0) && $$('.menu-item:not([href])').every((b) => b.tagName === 'BUTTON' && (b.hasAttribute('data-modal-open') || b.hasAttribute('data-tip'))));
      await closeByEsc();
    },
    'merge-once--loading.html': async () => {
      const clearing = q.get('clear') === '1';
      ok('两段进度都在', $$('.phase-card').length === 2 && txt($('.phase-card')).indexOf('阶段 1 / 2') >= 0);
      ok('停止前先弹确认，并写明已写入会保留', await modalOpens('[data-modal-open="stopModal"]', 'stopModal') && /已经写入.*保留/.test(txt($('#stopModal'))));
      // 2026-12-15 第二轮评审：停止是做完当前这一批才停，停下时的行数比点的时候多
      ok('停止确认写明：当前这一批写完才停，停下时的行数比现在显示的多', /当前这一批（第 8 批）写完就停下/.test(txt($('#stopModal'))) && /停下时写入的行数会比现在显示的多/.test(txt($('#stopModal'))));
      if (clearing) ok('开了清空（clear=1）：顶部写明目标表已清空，停止确认里也提示要重新合并一次；目标表是空的，写进去的全是新增', shown($('#clearAlert')) && /1,098 行/.test(txt($('#clearAlert'))) && shown($('#stopClearHint')) && $$('.stats .stat-num')[0].textContent === '1,448' && $$('.stats .stat-num')[1].textContent === '0');
      else ok('没开清空时不出清空提示', !shown($('#clearAlert')) && !shown($('#stopClearHint')));
      await closeByEsc();
      ok('按规则跳过的行叫「去重略过」，和报告页一致', /去重略过/.test(txt($('.stats'))));
      ok('限频提示说的是用户听得懂的原因，不出现「限频」', /飞书暂时限制了写入速度/.test(txt($('body'))) && !/限频/.test(txt($('body'))));
      ok('「查看完成报告」标成演示按钮：真实产品里要等执行完成才出现', $('#btnReport').classList.contains('demo-switch') && /原型演示/.test($('#btnReport').getAttribute('title')));
      // 2026-12-15 评审：原来 1,210 + 240 + 2 + 0 = 1,452，与「1,450 / 2,150 行」对不上，百分比也不对
      const nums = $$('.stats .stat-num').map((n) => Number(txt(n).replace(/,/g, '')));
      const meta = txt($$('.phase-meta span')[3]).match(/[\d,]+/g).map((x) => Number(x.replace(/,/g, '')));
      const pct = Number(txt($$('.phase-card .tag')[1]).replace('%', ''));
      ok('执行中的四项相加等于已处理行数，百分比按已处理行数算', nums.reduce((a, b) => a + b, 0) === meta[0] && pct === Math.round(meta[0] / meta[1] * 100), nums.join('+') + '；' + meta.join('/'));
      ok('执行期间误关页面会弹确认', armed());
    },
    'merge-once--error.html': async () => {
      const cards = $$('.err-card');
      const all = cards.length >= 2 && cards.every((c) => /原因/.test(txt(c)) && /修法/.test(txt(c)));
      ok('每条问题都写了原因和修法', all, cards.length + ' 张');
      // 2026-12-15 第二轮评审：样例换成向导第 2 步里默认没勾选的字段（毛利、客户电话），不和主流程冲突
      ok('写进只读公式列算阻断，不放在「跳过字段」里', /全国汇总总表 · 毛利（公式列）/.test(txt($('#blockList'))) && !/公式列/.test(txt($('#skipList'))) && txt($('#blockList').previousElementSibling).indexOf('3 项') >= 0);
      ok('类型接不住的字段单独成组：文本写不进附件', /华南门店日报 · 客户电话（文本 → 附件）/.test(txt($('#skipList'))) && /文本转不成附件/.test(txt($('#skipList'))));
      ok('顶栏显示这是「合并一次」的预检', /合并一次/.test(txt($('.topbar'))));
      ok('会让整条记录写入失败的字段单独成组，说法与报告页一致', /负责人/.test(txt($('#failList'))) && /整条写入失败/.test(txt($('#failList'))));
      ok('示例字段都是向导第 2 步里能勾选的字段', !/订单总额|审批金额|跟进人/.test(txt($('body'))));
    },
    'merge-params.html': async () => {
      const drill = q.get('drill') === '1';
      const alwaysNew0 = q.get('new') === '2';   // ?new=2&clear=1：「财务对账快照表」是「每次都新增」并开了清空（drill=1 时看的是二级页）
      if (q.get('tab') === 'migrate') ok('从迁移页进来会直接打开旧参数导入；没勾选「已知晓」不能填回', $('#oldParamModal').classList.contains('is-open') && !$('#oldParamAck').classList.contains('is-checked') && $('#btnOldParamOk').classList.contains('is-disabled') && $('#btnOldParamOk').getAttribute('aria-disabled') === 'true');
      if (q.get('guide') === 'token') ok('带 guide=token 直接打开获取授权码的指引', $('#adminGuideModal').classList.contains('is-open'));
      // 2026-12-15 自查：这几块平时收起，版面检查看不到，所以用参数直接打开再查（选项行曾用错样式类，挤在一起）
      if (drill) ok('带 drill=1 直接进二级配置视图', shown($('#drillView')) && $('#mainView').hidden);
      if (q.get('adv') === '1') ok('带 adv=1 直接展开高级选项', shown($('#advBody')) && $('[data-collapse="advBody"]').getAttribute('aria-expanded') === 'true');
      // 2026-12-15 第二轮评审：群机器人回执推送平时收起，版面检查看不到，用参数展开再查；「异常」指哪几种状态要写明，和拆分线的参数页一致
      if (q.get('d6') === '1') {
        ok('带 d6=1 直接展开群机器人回执推送', shown($('#d6Body')) && $('[data-collapse="d6Body"]').getAttribute('aria-expanded') === 'true');
        ok('写明「异常」指哪几种回执状态（和拆分线的参数页一致），推送时机默认「仅异常时」', /异常指回执状态是「失败」「授权失效」或「已终止」/.test(txt($('#d6Body'))) && $('[data-push="err"]').classList.contains('is-active') && /每次都推/.test(txt($('#d6Body'))));
        ok('发消息到个人的指引写明：回执状态为失败或授权失效时通知负责人', /发送飞书消息/.test(txt($('#d6Body'))) && /回执状态是「失败」或「授权失效」/.test(txt($('#d6Body'))) && /负责人/.test(txt($('#d6Body'))));
      }
      if (drill) click($('#btnBackMain'));   // 下面的状态都在主视图里，先回主视图再量
      /* 2026-12-15 第二轮（合并线）评审后补的状态，都用网址参数直接打开再查 */
      if (q.get('limit') === '1') ok('限额预检提示：写明今天已用多少次、上限多少次，这次再占 1 次', shown($('#limitAlert')) && /已用 8 次，上限 10 次/.test(txt($('#limitAlert'))) && /再占 1 次/.test(txt($('#limitAlert'))));
      else ok('没快到上限时不出现限额提示', !shown($('#limitAlert')));
      if (q.get('precheck') === 'fail') ok('字段预检不通过：写明是哪张表的哪个字段、原因和修法', txt($('#preTag')) === '1 项要注意' && shown($('#preBad')) && !shown($('#preOk')) && /凭证（附件）/.test(txt($('#preBad'))) && /原因：/.test(txt($('#preBad'))) && /修法：/.test(txt($('#preBad'))));
      else ok('字段预检默认通过', txt($('#preTag')) === '通过' && shown($('#preOk')) && !shown($('#preBad')));
      if (q.get('hook') === 'bad') ok('机器人地址校验不通过：写明只接受什么地址、要检查什么', shown($('#botHookErr')) && /open-apis\/bot\/v2\/hook\//.test(txt($('#botHookErr'))) && /复制全了/.test(txt($('#botHookErr'))));
      else ok('机器人地址没填错时不出校验提示', !shown($('#botHookErr')));
      if (q.get('em') === 'async') {
        ok('异步回执地址校验不通过：写明只接受 Webhook 触发的地址', shown($('#asyncHookRow')) && shown($('#asyncHookErr')) && /Webhook 触发/.test(txt($('#asyncHookErr'))));
        click($('[data-em="sync"]'));   // 后面的通用流程从同步开始
      } else ok('异步回执地址没填错时不出校验提示', !shown($('#asyncHookErr')));
      ok('参数页里的选项行都是列表行，不挤在一起', $$('.sec-head > .check-body').length === 0 && $$('#advBody > .opt-row').length === 8 && $$('#drillView .listBox > .opt-row').length === 3);
      /* 二级视图里折叠块都在主视图里、看不到，这时只要求确实没有可见的折叠标题行 */
      ok('折叠标题行有样式：独占一行、有内边距', (() => {
        const b = $$('.coll-btn').filter((x) => x.getBoundingClientRect().width > 0)[0];
        if (!b) return q.get('drill') === '1' && $('#mainView').hidden;
        const cs = getComputedStyle(b);
        return cs.display === 'flex' && b.getBoundingClientRect().width > 300 && parseFloat(cs.paddingLeft) > 0;
      })());
      const tpl = $$('.tpl-chip');
      click(tpl[1]);
      ok('五个预置模板可切换', tpl.length === 5 && tpl[1].classList.contains('is-active') && !tpl[0].classList.contains('is-active'));
      ok('授权码与两类 Webhook 地址默认掩码', ['tokenInput', 'botHook', 'asyncHook'].every((id) => $('#' + id) && $('#' + id).type === 'password'));
      click($('[data-toggle-secret="tokenInput"]'));
      ok('点一下才显示明文', $('#tokenInput').type === 'text');
      click($('[data-toggle-secret="tokenInput"]'));
      ok('授权码常驻提醒在页面顶部', txt($$('.alert-warn')[0]).indexOf('求助时不要截图外传') >= 0);
      // 2026-12-16 第十一轮评审（PRD v2.14）：自动纳入的表用哪个视图——另填一组视图名，取找得到的第一个，都找不到就合并整张表
      const srcSec = $('.sec[aria-label="源数据表与跨文件配置"]');
      ok('关键词选表下面能填「自动纳入的表用的视图名」，写明找不到视图时怎么办，请求体里也带着', !!$('#kwViews') && /自动纳入的表用的视图名/.test(txt(srcSec)) && /都找不到就合并整张表/.test(txt(srcSec)) && /auto_table_views/.test(txt($('pre.code-box'))));
      click($('#kwSwitch'));
      ok('关掉关键词选表：关键词和视图名两栏都不能填', !$('#kwSwitch').classList.contains('is-on') && $('[aria-label="源表名称关键词"]').disabled && $('#kwViews').disabled);
      click($('#kwSwitch'));
      // 2026-12-16 写入方式按目标表各选各的（PRD D-1：清空目标表、索引字段是目标表级选项；原版手册 9.3：索引字段留空即每次都新增）。
      // 按字段去重是整套参数一份；二级页的「本表更新索引字段」选了字段就是有则更新、无则新增，选「不按索引更新」就是每次都新增（要确认），这种表才能清空。
      // 开着去重时每张目标表都要按索引更新，所以有「每次都新增」的表时去重开不了
      const rules = $('.sec[aria-label="更新规则"]');
      // ?del=1：「同步删除」已开启（体检用）。下面的通用流程从「同步删除关着」开始；开着时每张目标表都不能选「不按索引更新」，这里单独查一遍
      if (q.get('del') === '1') {
        ok('带 del=1 打开：「同步删除」已开启，顶部有高危提示，二级页里不能选「不按索引更新」，两条锁定提示都在', $('#syncDelSwitch').classList.contains('is-on') && !$('#dangerTopBar').hidden && !$('#dangerTopBarDrill').hidden && $('#optNoIndex').disabled && !$('#drillSyncDelLock').hidden && !$('#drillDedupLock').hidden);
        click($('#syncDelSwitch'));
        ok('关掉「同步删除」：高危提示消失；去重还开着，「不按索引更新」仍然不可选，提示的原因只剩去重', !$('#syncDelSwitch').classList.contains('is-on') && $('#dangerTopBar').hidden && $('#dangerTopBarDrill').hidden && $('#optNoIndex').disabled && $('#drillSyncDelLock').hidden && !$('#drillDedupLock').hidden);
      }
      const idx = $('#drillIndex');
      if (q.get('dedup') === '0') {
        ok('带 dedup=0 打开：按字段去重关着，去重依据收起，请求体里不带去重字段，二级页里可以选「不按索引更新」', !$('#dedupSwitch').classList.contains('is-on') && $('#dedupRow').hidden && $('#reqDedup').hidden && !$('#optNoIndex').disabled && $('#drillDedupLock').hidden);
        click($('#dedupSwitch'));   // 后面的通用流程从默认状态（开着去重）开始
      }
      if (alwaysNew0) {
        ok('带 new=2&clear=1 打开：财务对账快照表是「每次都新增」并开了清空；去重关着；请求体不带去重字段；卡片和顶部警示都写明', idx.value === '' && $('#clearTblSwitch').classList.contains('is-on') && !$('#dangerTopBar2').hidden && !$('#dedupSwitch').classList.contains('is-on') && $('#reqDedup').hidden && /3 个字段 · 金额与日期 · 每次都新增 · 合并前清空/.test(txt($('#descFinance'))));
        // 2026-12-16 第十一轮评审（PRD v2.14）：「同步删除」要按索引比对，有「每次都新增」的表时开不了
        click($('#syncDelSwitch'));
        ok('有「每次都新增」的表时开不了「同步删除」，提示先给它选更新索引', !$('#syncDelModal').classList.contains('is-open') && !$('#syncDelSwitch').classList.contains('is-on') && txt($('#toast')).indexOf('开启「同步删除」前，先给它选一个更新索引字段') >= 0);
        idx.value = '订单编号';
        change(idx);
        click($('#dedupSwitch'));
        ok('改回「订单编号」不用确认，清空跟着关掉', idx.value === '订单编号' && !$('#alwaysNewModal').classList.contains('is-open') && !$('#clearTblSwitch').classList.contains('is-on') && $('#dangerTopBar2').hidden);
      } else {
        ok('更新规则默认：开着按字段去重，去重依据是订单编号，请求体带去重字段，对两张目标表都生效', $('#dedupSwitch').classList.contains('is-on') && !$('#dedupRow').hidden && !$('#reqDedup').hidden && /对两张目标表都生效/.test(txt(rules)));
        ok('写入方式写明是每张目标表自己的选项，不在这一块里选；两张表默认都按索引更新', /写入方式是每张目标表自己的选项/.test(txt(rules)) && $$('.sec[aria-label="更新规则"] .opt-row').length === 2 && /按「订单编号」去重更新/.test(txt($('#descTotal'))));
        ok('二级页的更新索引有三个选项，其中一个是「不按索引更新」；开着去重时它不可选，并写明原因', $$('#drillIndex option').length === 3 && /不按索引更新（每次都新增）/.test(txt($('#optNoIndex'))) && $('#optNoIndex').disabled && /每张目标表都要按索引更新/.test(txt($('#drillDedupLock'))));
        idx.value = '';
        change(idx);
        ok('不可选时改成「不按索引更新」没有反应：不弹确认，仍按索引更新', !$('#alwaysNewModal').classList.contains('is-open') && idx.value === '订单编号' && $('#clearTblSwitch').classList.contains('is-disabled'));
        click($('#dedupSwitch'));
        ok('关掉按字段去重：去重依据收起，请求体里不再带去重字段，二级页里「不按索引更新」变为可选', $('#dedupRow').hidden && $('#reqDedup').hidden && !$('#optNoIndex').disabled && $('#drillDedupLock').hidden);
        idx.value = '';
        change(idx);
        ok('选「不按索引更新」先弹确认，写明只影响这一张表和重复的后果，没有直接选上', $('#alwaysNewModal').classList.contains('is-open') && /其它目标表不受影响/.test(txt($('#alwaysNewModal'))) && /多出一批重复的行/.test(txt($('#alwaysNewModal'))) && idx.value === '订单编号');
        await closeByEsc();
        ok('取消后这张表仍按索引更新', !$('#alwaysNewModal').classList.contains('is-open') && idx.value === '订单编号' && $('#clearTblSwitch').classList.contains('is-disabled'));
        idx.value = '';
        change(idx);
        click($('#alwaysNewConfirm'));
        ok('确认后这张表是「每次都新增」：清空可以开，卡片上写明', idx.value === '' && !$('#alwaysNewModal').classList.contains('is-open') && !$('#clearTblSwitch').classList.contains('is-disabled') && $('#clearTblSwitch').getAttribute('aria-disabled') === 'false' && txt($('#descFinance')) === '3 个字段 · 金额与日期 · 每次都新增');
        click($('#dedupSwitch'));
        ok('有「每次都新增」的表时开不了按字段去重，提示先给它选更新索引', !$('#dedupSwitch').classList.contains('is-on') && txt($('#toast')).indexOf('先给它选一个更新索引字段') >= 0);
        idx.value = '订单编号';
        change(idx);
        ok('改回按索引更新不用确认，清空重新置灰', idx.value === '订单编号' && !$('#alwaysNewModal').classList.contains('is-open') && $('#clearTblSwitch').classList.contains('is-disabled'));
        click($('#dedupSwitch'));
        ok('恢复默认：开着按字段去重，这张表按索引更新', $('#dedupSwitch').classList.contains('is-on') && !$('#reqDedup').hidden && $('#optNoIndex').disabled);
      }
      const sw = $('#syncDelSwitch');
      click(sw);
      ok('勾选同步删除先弹阻断式确认', $('#syncDelModal').classList.contains('is-open') && !sw.classList.contains('is-on') && $('#btnSyncDelConfirm').classList.contains('is-disabled'));
      click($('#syncDelAck'));
      click($('#syncDelModal [data-modal-close]'));
      await wait(20);   // 勾选复位是异步的，等它完成再重新打开
      ok('取消后开关保持关闭', !$('#syncDelModal').classList.contains('is-open') && !sw.classList.contains('is-on') && $('#dangerTopBar').hidden && $('#dangerTopBarDrill').hidden && !$('#syncDelAck').classList.contains('is-checked'));
      click(sw);
      ok('取消后再开，必须重新勾选「已知晓」', $('#syncDelModal').classList.contains('is-open') && !$('#syncDelAck').classList.contains('is-checked') && $('#btnSyncDelConfirm').classList.contains('is-disabled'));
      click($('#syncDelAck'));
      click($('#btnSyncDelConfirm'));
      ok('确认后开启，并在顶部常驻高危警示（二级视图里也有）', sw.classList.contains('is-on') && (shown($('#dangerTopBar')) || shown($('#dangerTopBarDrill'))) && $('#dangerTopBar').hidden === $('#dangerTopBarDrill').hidden);
      // 2026-12-16 第十一轮评审（PRD v2.14）：「同步删除」要按索引比对，开着时每张目标表都不能选「不按索引更新」。先关掉去重，单独看「同步删除」这一条
      const dedupWasOn = $('#dedupSwitch').classList.contains('is-on');
      if (dedupWasOn) click($('#dedupSwitch'));
      ok('只开「同步删除」、不去重时，二级页里同样不能选「不按索引更新」，并写明是因为「同步删除」', !$('#dedupSwitch').classList.contains('is-on') && $('#optNoIndex').disabled && $('#drillDedupLock').hidden && !$('#drillSyncDelLock').hidden && /已开启「同步删除」，每张目标表都要按索引更新/.test(txt($('#drillSyncDelLock'))));
      idx.value = '';
      change(idx);
      ok('这时改成「不按索引更新」没有反应，提示的原因是「同步删除」', !$('#alwaysNewModal').classList.contains('is-open') && idx.value === '订单编号' && txt($('#toast')).indexOf('已开启「同步删除」，每张目标表都要按索引更新') >= 0);
      if (dedupWasOn) click($('#dedupSwitch'));
      await wait(20);
      click(sw);
      ok('关掉「同步删除」后，二级页里关于「同步删除」的锁定提示消失', !sw.classList.contains('is-on') && $('#drillSyncDelLock').hidden && $('#dangerTopBar').hidden);
      click(sw);
      await wait(20);
      ok('关掉再开，同样要重新勾选', $('#syncDelModal').classList.contains('is-open') && !$('#syncDelAck').classList.contains('is-checked'));
      await closeByEsc();
      /* 2026-12-15 第二轮评审：带回的参数里开着「同步删除」，要先勾选「已知晓」才能填回 */
      await modalOpens('[data-modal-open="oldParamModal"]', 'oldParamModal');
      ok('导入弹窗写明带回的内容、找不到的表和暂时不支持的项', /已带回/.test(txt($('#oldParamModal'))) && /找不到源表「华西门店日报」/.test(txt($('#oldParamModal'))) && /暂时不支持的项/.test(txt($('#oldParamModal'))) && /不会悄悄跳过/.test(txt($('#oldParamModal'))));
      ok('带回的内容和页面上的一致：3 张源表、2 张目标表、9 个字段映射', /3 张源表、2 张目标表、9 个字段映射/.test(txt($('#oldParamModal'))));
      click($('#btnOldParamOk'));
      ok('带回的参数里开着「同步删除」：有红字警示；没勾选「已知晓」时不能填回', /带回的参数里开着「同步删除」/.test(txt($('#oldParamModal'))) && $('#oldParamModal').classList.contains('is-open') && !sw.classList.contains('is-on'));
      click($('#oldParamAck'));
      ok('勾选「已知晓」后才能确认填回', !$('#btnOldParamOk').classList.contains('is-disabled') && $('#btnOldParamOk').getAttribute('aria-disabled') === 'false');
      click($('#btnOldParamOk'));
      // 2026-12-17 第十二轮清零复核（PRD v2.15）：旧参数按目标表有没有更新索引字段分两种带回——选了的，同步删除照常带回、清空不带回
      ok('填回后弹窗关闭，「同步删除」是开着的，顶部显示高危提示；按索引更新的目标表，「清空目标表」不带回（仍是置灰）', !$('#oldParamModal').classList.contains('is-open') && sw.classList.contains('is-on') && !$('#dangerTopBar').hidden && idx.value === '订单编号' && !$('#clearTblSwitch').classList.contains('is-on') && $('#clearTblSwitch').classList.contains('is-disabled'));
      /* 2026-12-16 第十一轮评审（PRD v2.14）：有「每次都新增」的目标表时，「同步删除」带不回来（没有索引可比对）。先关掉去重，把这张表改成每次都新增，再导入一次 */
      click($('#dedupSwitch'));
      if (sw.classList.contains('is-on')) click(sw);   // 「同步删除」开着时这张表改不成「每次都新增」，先关掉
      idx.value = '';
      change(idx);
      ok('改成「每次都新增」先弹确认', $('#alwaysNewModal').classList.contains('is-open') && idx.value === '订单编号');
      click($('#alwaysNewConfirm'));
      ok('确认后：这张表是「每次都新增」', idx.value === '' && !$('#alwaysNewModal').classList.contains('is-open'));
      click(sw);
      ok('这张表是「每次都新增」时，「同步删除」开不了', !$('#syncDelModal').classList.contains('is-open') && !sw.classList.contains('is-on'));
      await modalOpens('[data-modal-open="oldParamModal"]', 'oldParamModal');
      if (!$('#oldParamAck').classList.contains('is-checked')) click($('#oldParamAck'));
      click($('#btnOldParamOk'));
      ok('旧参数带着「同步删除」、而这张表是「每次都新增」：填回时「同步删除」不带回，并提示原因；这张表的「清空目标表」可以选', !$('#oldParamModal').classList.contains('is-open') && !sw.classList.contains('is-on') && $('#dangerTopBar').hidden && txt($('#toast')).indexOf('「同步删除」没有带回') >= 0 && !$('#clearTblSwitch').classList.contains('is-disabled'));
      idx.value = '订单编号';
      change(idx);
      click($('#dedupSwitch'));
      /* 已失效的源表处理之后才能复制参数（和合并一次向导第 1 步同一条规则）；置灰时点它提示原因 */
      ok('有已失效的源表时「复制参数」置灰，置灰时点它的提示写的是原因', $('#btnCopyParams').classList.contains('is-disabled') && /还有已失效的源表没处理/.test($('#btnCopyParams').getAttribute('data-tip-disabled')) && $('.src-row--gone').style.display !== 'none');
      click($('#btnReselectGone'));
      await wait(20);
      ok('重新选表后失效的源表处理掉，「复制参数」可以点了', $('.src-row--gone').style.display === 'none' && !$('#btnCopyParams').classList.contains('is-disabled') && $('#btnCopyParams').getAttribute('aria-disabled') === 'false');
      if (q.get('d6') !== '1' && q.get('hook') !== 'bad') {
        ok('群机器人回执区默认折叠', $('#d6Body').hidden && $('[data-collapse="d6Body"]').getAttribute('aria-expanded') === 'false');
        click($('[data-collapse="d6Body"]'));
      }
      ok('展开后能看到 Webhook 配置与原生发消息指引', shown($('#d6Body')) && /原生/.test(txt($('#d6Body'))));
      // 2026-12-15 评审回填：同步 / 异步要有开关，请求体跟着变
      ok('同步时：超过 3,000 行提示改用异步，行数与「最近的执行」一致', $('[data-em="sync"]').classList.contains('is-active') && $('#asyncHookRow').hidden && !$('#btnUseAsync').hidden && txt($('#sizeTitle')).indexOf('6,800 行') > 0);
      ok('同步时请求体是 sync，不带回执地址', txt($('#reqMode')) === 'sync' && $('#reqHook').hidden);
      click($('#btnUseAsync'));
      ok('改用异步后：请求体变 async 并带上回执地址，提示改成说明', txt($('#reqMode')) === 'async' && !$('#reqHook').hidden && $('[data-em="async"]').classList.contains('is-active') && shown($('#asyncHookRow')) && $('#sizeAlert').classList.contains('alert-info') && $('#btnUseAsync').hidden);
      click($('[data-em="sync"]'));
      ok('切回同步后恢复原样', txt($('#reqMode')) === 'sync' && $('#reqHook').hidden && !$('#btnUseAsync').hidden && $('#asyncHookRow').hidden);
      ok('高级选项沿用原版 8 项，默认折叠', $$('#advBody .switch').length === 8 && $('#advBody').hidden === (q.get('adv') !== '1'), $$('#advBody .switch').length + ' 项');
      ok('每张源表只能选一个视图；已失效的表标出来并有处理入口', $$('.src-row select').length === 3 && $$('.src-row select').every((s) => !s.multiple) && /每张源表可以选一个视图/.test(txt($('.main-view'))) && $$('.src-row--gone').length === 1);
      ok('能粘贴其它多维表格的信息', $$('button').some((b) => /粘贴其它文件的信息/.test(txt(b))));
      ok('授权码和机器人地址默认隐藏，不写进本机导出的配置', /默认隐藏/.test(txt($$('.alert-warn')[0])));
      /* 清空只有「每次都新增」的表才能开：先关去重，再把这张表改成「不按索引更新」（要确认），再进二级页 */
      click($('#dedupSwitch'));
      idx.value = '';
      change(idx);
      click($('#alwaysNewConfirm'));
      click($$('[data-drill]')[1]);
      ok('点目标表卡片进入二级配置', shown($('#drillView')) && $('#mainView').hidden);
      ok('二级页有这张表自己的选项：更新索引、清空、父子同步、选项合并', shown($('#drillIndexCard')) && !!$('#clearTblSwitch') && $$('#drillView [data-plain]').length === 2);
      ok('字段映射列出 3 条，带序号', $$('#drillView .map-row').length === 3 && txt($$('#drillView .map-row .tag')[0]) === '1');
      click($('#btnAddMap'));
      ok('字段映射能添加：序号接下去，新的一行是「门店名称」', $$('#drillView .map-row').length === 4 && txt($$('#drillView .map-row .tag')[3]) === '4' && /门店名称/.test(txt($$('#drillView .map-row')[3])));
      ok('这张表是「每次都新增」：二级页写明不按索引更新，清空可以开', shown($('#drillNoIndexNote')) && !$('#clearTblSwitch').classList.contains('is-disabled') && $('#clearTblSwitch').getAttribute('aria-disabled') === 'false' && /每次执行都会先删掉/.test(txt($('#clearTblDesc'))) && !shown($('#drillDedupLock')), txt($('#clearTblDesc')));
      click($('#clearTblSwitch'));
      ok('开「合并前清空这张表」先弹确认，没勾选不能确认', $('#clearTblModal').classList.contains('is-open') && !$('#clearTblSwitch').classList.contains('is-on') && $('#btnClearTblConfirm').classList.contains('is-disabled'));
      await closeByEsc();
      ok('取消后开关保持关闭', !$('#clearTblModal').classList.contains('is-open') && !$('#clearTblSwitch').classList.contains('is-on') && $('#dangerTopBar2').hidden);
      click($('#clearTblSwitch'));
      click($('#clearTblAck'));
      click($('#btnClearTblConfirm'));
      ok('确认后开启，顶部出现高危提示', $('#clearTblSwitch').classList.contains('is-on') && !$('#dangerTopBar2').hidden);
      click($('#btnBackMain'));
      ok('回到主视图：卡片上写明这张表每次都新增、合并前清空；另一张表仍按索引更新（去重关着，所以写的是「更新」不是「去重更新」）', txt($('#descFinance')) === '3 个字段 · 金额与日期 · 每次都新增 · 合并前清空' && txt($('#descTotal')) === '6 个字段 · 按「订单编号」更新 · 保留人工列');
      click($$('[data-drill]')[1]);
      idx.value = '订单编号';
      change(idx);
      ok('改回按索引更新后清空自动关掉，高危提示消失', !$('#clearTblSwitch').classList.contains('is-on') && $('#clearTblSwitch').classList.contains('is-disabled') && $('#dangerTopBar2').hidden);
      ok('按索引更新时不能清空：开关置灰，说明写明要先改成「不按索引更新」', shown($('#drillIndexCard')) && !shown($('#drillNoIndexNote')) && /按索引更新/.test(txt($('#clearTblDesc'))) && /不按索引更新/.test(txt($('#clearTblDesc'))), txt($('#clearTblDesc')));
      click($('#dedupSwitch'));
      ok('开着去重时更新索引默认对应去重字段，不提示冲突；「不按索引更新」又不可选', idx.value === '订单编号' && $('#drillAlignAlert').hidden && $('#optNoIndex').disabled);
      idx.value = 'Source Record ID';
      change(idx);
      ok('把更新索引改成别的字段时提示冲突', shown($('#drillAlignAlert')));
      click($('#btnDrillAlign'));
      ok('一键对齐后提示消失', idx.value === '订单编号' && $('#drillAlignAlert').hidden);
    },
    'merge-report.html': async () => {
      ok('报告有执行编号', /RUN-\d{8}-[A-Z0-9]{6}/.test(txt($('.exec-id-bar'))));
      ok('底部固定「复制执行编号」和「去支持群」', txt($('.footbar')).indexOf('复制执行编号') >= 0 && txt($('.footbar')).indexOf('去支持群') >= 0);
      // 每种状态各有一组数字：新增、更新、去重略过、失败相加要等于第一格（2026-12-15 评审：停止态原来照搬了完成态的数字；
      // 第二轮评审：停止是做完当前这一批才停，所以是第 8 批写完之后的 1,600 = 1,333 + 265 + 2 + 0，还剩 550 行）
      const nums = () => {
        const g = $$('.stats-5').filter((x) => !x.hidden)[0];
        return g ? Array.from(g.querySelectorAll('.stat-num')).map((n) => Number(txt(n).replace(/,/g, ''))) : [];
      };
      const total = (a) => a.slice(1).reduce((x, y) => x + y, 0);
      const bar = () => txt($('.exec-id-bar'));
      const stoppedAlert = () => $('[data-rb="stopped"].alert');
      const brokenAlert = () => $('[data-rb="interrupted"].alert');
      if (q.get('stopped') === '1') ok('带 stopped=1 打开就是手动停止的报告：第 8 批写完后停下，1,600 = 1,333 + 265 + 2 + 0，还剩 550 行', nums()[0] === 1600 && total(nums()) === 1600 && /550 行没有写入/.test(txt(stoppedAlert())) && /RUN-20261214-9A4C17/.test(bar()), nums().join(' / '));
      else if (q.get('interrupted') === '1') ok('带 interrupted=1 打开就是意外中断的报告：新增、更新、去重略过、失败相加等于已处理，没写入的行数对得上，执行编号是另一次的', shown(brokenAlert()) && nums()[0] === 1210 && total(nums()) === 1210 && /1,208 行保留/.test(txt(brokenAlert())) && /940 行没有写入/.test(txt(brokenAlert())) && /RUN-20261214-7C21B4/.test(bar()), nums().join(' / '));
      else ok('已完成的报告：新增、更新、去重略过、失败相加等于读取数', nums()[0] === 2150 && total(nums()) === 2150, nums().join(' / '));
      ok(q.get('stopped') === '1' || q.get('interrupted') === '1' ? '没跑完的报告第一格叫「已处理」' : '已完成的报告第一格叫「读取」', txt($$('.stats-5').filter((x) => !x.hidden)[0].querySelector('.stat-lab')) === (q.get('stopped') === '1' || q.get('interrupted') === '1' ? '已处理' : '读取'));
      // 2026-12-15 第二轮评审：「不会重复新增」只在「有则更新、无则新增」下成立，两种没跑完的报告都要写明
      ok('没跑完的两种报告写明：「每次都新增」下重跑前要先删掉这次已写入的行', [stoppedAlert(), brokenAlert()].every((a) => /如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行/.test(txt(a))));
      ok('顶栏显示方式名，状态放在右侧标签里', /合并一次/.test(txt($('.topbar'))) && txt($('.topbar .tag')) === '执行报告');
      ok('报告里列出了写入时跳过的字段，带原因和修法', /跳过的字段/.test(txt($('body'))) && /所属区域/.test(txt($('body'))));
      click($('[data-rm="stopped"]'));
      ok('能切到手动停止的报告：数字是第 8 批写完之后的，没有失败的记录并写明还剩多少行', shown(stoppedAlert()) && nums()[0] === 1600 && total(nums()) === 1600 && !shown($('#failDone')) && shown($('#failNone')) && /550 行没有写入/.test(txt($('#failNone'))) && /第 8 批写完后停下，共 11 批/.test(txt(stoppedAlert())) && /RUN-20261214-9A4C17/.test(bar()), nums().join(' / '));
      ok('停止的报告写明手动合并在浏览器里执行，求助不用发失败明细', /手动合并在浏览器里执行/.test(txt($('[data-rb~="stopped"].hint'))) && /执行编号发到支持群/.test(txt($('[data-rb~="stopped"].hint'))) && !/失败明细/.test(txt($('[data-rb~="stopped"].hint'))));
      click($('[data-rm="interrupted"]'));
      ok('能切到意外中断的报告，执行编号是另一次执行的', shown(brokenAlert()) && nums()[0] === 1210 && total(nums()) === 1210 && /940 行没有写入/.test(txt($('#failNone'))) && /RUN-20261214-7C21B4/.test(bar()), nums().join(' / '));
      click($('[data-rm="done"]'));
      ok('能切回已完成的报告', nums()[0] === 2150 && shown($('#failDone')));
      ok('失败明细按原因分组、可导出', $$('.group-wrap').length >= 2 && txt($('body')).indexOf('导出明细') >= 0);
    },
    'migrate.html': async () => {
      ok('迁移四步齐全', $$('.tl-item').length === 4);
      ok('第一步直达旧参数导入', $$('a[href="merge-params.html?tab=migrate"]').length >= 1);
      const steps = $$('.tl-desc').map(txt);
      // 2026-12-15 第二轮评审：并行期间两条流程不能写同一张目标表，否则互相覆盖、重复
      // 2026-12-16 第十一轮评审（PRD v2.14）：复制时连数据一起复制；切换的顺序是先关旧流程、再改回原表（反了会有一段时间两条流程同时写原表）；改回后先确认是更新
      ok('并行、对账、切换三步写明：新流程先写连数据一起复制出来的一份、原来的目标表不动；对账是原表和复制表比；先关旧流程、再改回原表', /复制出来的一份，原来的目标表不动/.test(steps[1]) && /连数据一起复制/.test(steps[1]) && /先关掉新流程里的「同步删除」/.test(steps[1]) && /原目标表和复制表/.test(steps[2]), steps.slice(1).join(' | '));
      ok('第四步：先关掉原自动化流程，再改回原目标表（顺序不能反），改回后第一次执行先看新增数', steps[3].indexOf('先关掉原自动化流程') >= 0 && steps[3].indexOf('先关掉原自动化流程') < steps[3].indexOf('改回原目标表') && /顺序不能反/.test(steps[3]) && /新增应当接近 0/.test(steps[3]) && /再按需要打开「同步删除」/.test(steps[3]), steps[3]);
      ok('写明这四步适用于谁；只换请求地址的是先关旧的再换地址，没有并行期', /导入原版参数的，先并行、再对账、后切换/.test(txt($('body'))) && /只想换请求地址的，先关掉原自动化流程再换地址/.test(txt($('body'))) && /没有并行期/.test(txt($('body'))));
      ok('跨多维表格的原版参数：先确认认得出原版写入的行，认不出之前不切换', /跨多维表格的原版参数/.test(txt($('body'))) && /认不出之前不要切换/.test(txt($('body'))));
      ok('第一步说「填回页面」，不说「回显」', /填回页面/.test(steps[0]) && !/回显/.test(txt($('body'))));
      ok('底部左边是「选择合并方式」（不再叫「回首页」），右边是「导入原版参数」', $$('.footbar a').length === 2 && /选择合并方式/.test(txt($('.footbar'))) && /导入原版参数/.test(txt($('.footbar'))) && !/回首页/.test(txt($('body'))));
    },
    'runs.html': async () => {
      ok('五个状态可互跳', $$('.state-strip .state-link').length === 5);
      ok('列表每 5 秒刷新', /每 5 秒/.test(txt($('.topbar'))));
      click($('[data-filter="running"]'));
      ok('筛选「运行中」只留运行中的任务', $('section[data-kind="done"]').hidden && !$('section[data-kind="running"]').hidden);
      click($('[data-filter="all"]'));
      // 2026-12-15 第二轮评审：终止确认分三种说法——写多张目标表的任务一起停、做完当前批次才停、已受理的任务还没开始写
      const card = $('[data-stop="stopNormalModal"]').closest('article');
      ok('正在运行的就是参数页那份配置的任务：两张目标表、6,800 行', /\+/.test(txt(card.querySelector('.run-title'))) && /6,800 行/.test(txt(card)) && /RUN-20261214-8A71C0/.test(txt(card)));
      click($('[data-stop="stopNormalModal"]'));
      ok('普通任务终止：标准确认，写明已写入保留、做完当前批次才停、停下时比现在显示的多', $('#stopNormalModal').classList.contains('is-open') && /已写入的行都会保留/.test(txt($('#stopNormalModal'))) && /停下时写入的行数会比现在显示的多/.test(txt($('#stopNormalModal'))));
      ok('写两张目标表的任务：确认里多一句「会一起停」，各表的结果分开说', shown($('#stopMultiHint')) && !shown($('#stopAcceptedHint')) && /2 张目标表/.test(txt($('#stopMultiHint'))));
      click($('#stopNormalModal [data-confirm-stop]'));
      const btn = card.querySelector('.run-foot .btn-secondary');
      ok('确认后按钮置灰进入「终止中」防连点', txt(card.querySelector('.run-head .tag')) === '终止中' && btn.classList.contains('is-disabled') && txt(btn) === '终止中…');
      click($('#acceptedCard [data-stop]'));
      ok('已受理的任务终止：确认里写明还在排队、没有写入任何行，不说「做完当前批次」', $('#stopNormalModal').classList.contains('is-open') && shown($('#stopAcceptedHint')) && !shown($('#stopNormalMain')) && !shown($('#stopMultiHint')) && /排队/.test(txt($('#stopAcceptedHint'))));
      click($('#stopNormalModal [data-confirm-stop]'));
      await wait(20);
      ok('确认后直接是「已终止」，写明没有写入任何行，卡片挪到「已结束」、运行中的数量减一', txt($('#acceptedCard .tag')) === '已终止' && /受理后终止，没有写入任何行/.test(txt($('#acceptedCard .run-meta'))) && !!$('#acceptedCard').closest('section[data-kind="done"]') && /运行中（3）/.test(txt($('section[data-kind="running"] .sec-title'))), txt($('section[data-kind="running"] .sec-title')));
      click($('[data-stop="stopDangerModal"]'));
      ok('高危任务终止：红色警示不可撤销与残缺态', $('#stopDangerModal').classList.contains('is-open') && /不可撤销/.test(txt($('#stopDangerModal'))) && /残缺/.test(txt($('#stopDangerModal'))));
      await closeByEsc();
    },
    'runs--first.html': async () => {
      const masked = $('#verifyToken').type === 'password';
      click($('[data-reveal="verifyToken"]'));
      ok('授权码默认掩码，点一下显示', masked && $('#verifyToken').type === 'text');
      ok('有创建管理凭据的按钮，和引导老用户重新生成参数的提示', /验证并创建管理凭据/.test(txt($('body'))) && /重新生成参数/.test(txt($('body'))));
      const denyHidden = !shown($('#verifyDeny'));
      click($('[data-demo="deny"]'));
      ok('授权码无权时有明确的错误提示（由演示条触发）', denyHidden && shown($('#verifyDeny')) && /没有创建/.test(txt($('#verifyDeny'))));
    },
    'runs--multi.html': async () => {
      ok('凭据列表 5 枚（上限）', $$('.listBox .row').length === 5);
      ok('一键重置带确认并说明全部失效', await modalOpens('[data-modal-open="resetModal"]', 'resetModal') && /全部失效/.test(txt($('#resetModal'))));
      // 2026-12-15 评审：重置要通过同一份访问证明，当场再验证一次授权码
      ok('没填授权码时不能确认重置', $('#btnResetConfirm').classList.contains('is-disabled') && $('#resetToken').type === 'password');
      click($('#resetModal [data-reveal="resetToken"]'));
      ok('授权码可以点一下显示明文', $('#resetToken').type === 'text');
      input($('#resetToken'), 'DEMO-TOKEN-0000000000');
      ok('填了授权码才能确认', !$('#btnResetConfirm').classList.contains('is-disabled'));
      click($('#btnResetConfirm'));
      ok('确认后弹窗关闭，输入框清空，下次要重新输入', !$('#resetModal').classList.contains('is-open') && $('#resetToken').value === '' && $('#btnResetConfirm').classList.contains('is-disabled'));
      await closeByEsc();
    },
    'runs--expired.html': async () => {
      ok('授权失效提示和重新验证入口', /授权码已失效/.test(txt($('.alert-danger'))) && /重新验证/.test(txt($('body'))));
      ok('写明是哪一次执行让管理凭据失效的（就是参数页那份配置的 18:02 那次）', /今天 18:02/.test(txt($('body'))) && /RUN-20261214-8A71C0/.test(txt($('body'))));
      // 2026-12-15 第二轮评审：恢复要两步，页面把两步分开写
      ok('恢复分两步写清：先在这里重新验证，再到定时合并里换授权码；只做第一步还会失败', /恢复要做两步/.test(txt($('.alert-danger'))) && /第 1 步 · 在这里重新验证/.test(txt($('body'))) && /第 2 步 · 到「定时合并」里换上新授权码/.test(txt($('body'))) && !!$('a[href="merge-params.html"]'));
    },
    'runs--offline.html': async () => {
      ok('断网提示写明是缓存结果并可重试', /连不上服务端/.test(txt($('.alert-warn'))) && /立即重试/.test(txt($('.alert-warn'))));
    },
    'split-config.html': async () => {
      const step = Number(q.get('step')) || 1;
      const fromParams = q.get('from') === 'params';
      ok(step === 2 ? '带 step=2 直接进配规则' : '默认停在选数据', shown($('#step-' + step)));
      const scope = () => ['rgAll', 'rgRows', 'rgParents', 'rgTodo', 'rgNone'].map((id) => Number(txt($('#' + id)).replace(/[^\d]/g, '')));
      // 2026-12-15 第二轮评审：视图里的记录分类写明，相加等于视图内记录；2026-12-16 第十一轮评审（PRD v2.14）加了第四类
      ok('视图里的记录分四类（以前拆出的行、以前拆过的源记录、本次要拆的、没有可拆的值或按设置跳过的），相加等于视图内记录', scope().join(',') === '184,40,18,126,0' && scope()[1] + scope()[2] + scope()[3] + scope()[4] === scope()[0] && /以前拆过的源记录/.test(txt($('#step-1'))) && /没有可拆的值或按设置跳过的源记录/.test(txt($('#step-1'))) && /不拆，也不删/.test(txt($('#step-1'))));
      ok('写明改过已拆记录的待拆字段后，要先删掉旧拆出行再重跑', /改过某条已拆记录的待拆分字段/.test(txt($('#step-1'))) && /全部旧拆出行再重跑/.test(txt($('#step-1'))));
      // 2026-12-15 第二轮评审：表多的时候选表要能搜索
      input($('#tableSearch'), '采购');
      await wait(20);
      ok('数据表可以按名字搜索', $$('#tableList .row').filter((r) => !r.hidden).map((r) => txt(r.querySelector('.row-title'))).join(',') === '采购明细');
      input($('#tableSearch'), '');
      await wait(20);
      click($$('#tableList .row').filter((r) => r.getAttribute('data-table') === '采购明细')[0]);
      ok('换一张表：视图下拉和五个数字跟着换', $$('#viewSelect option').map(txt).join(',') === '全部记录（48 条）' && scope().join(',') === '48,0,0,46,2');
      click($$('#tableList .row').filter((r) => r.getAttribute('data-table') === '订单明细')[0]);
      $$('#viewSelect option')[1].selected = true;
      change($('#viewSelect'));
      ok('换视图：五个数字跟着换', scope().join(',') === '126,0,0,126,0');
      if (step === 1) { click($('#btnNext')); await wait(20); }
      const chip = (f) => $$('#splitChips .field-chip').filter((c) => c.getAttribute('data-field') === f)[0];
      const stat = () => txt($('#splitStat'));
      const emptySel = $('#splitRows [data-empty]');
      ok('默认选了 2 个待拆字段', stat() === '已选 2 / 3 个');
      click(chip('合计金额'));
      ok('文本字段各配分隔符，公式字段配存储字段；新建的文本字段用「字段名（拆分值）」', stat() === '已选 3 / 3 个' && shown($('[data-for="合计金额"]')) && /拆分后存入/.test(txt($('[data-for="合计金额"]'))) && /新建文本字段「合计金额（拆分值）」/.test(txt($('[data-for="合计金额"]'))) && !/ARRAYJOIN/.test(txt($('body'))));
      click(chip('凭证'));
      ok('一次最多同时拆分 3 个字段', stat() === '已选 3 / 3 个' && txt($('#toast')).indexOf('一次最多同时拆分 3 个字段') >= 0);
      click(chip('合计金额'));
      ok('多个字段时出现组合方式（双卡片）', shown($('#combineSec')) && $$('.duo-card').length === 2);
      click(chip('负责人'));
      ok('只剩一个字段时收起组合方式', $('#combineSec').hidden);
      ok('只拆一个字段时，「忽略 / 拆出一个空值」照常可选', !emptySel.disabled && emptySel.value === 'ignore' && $('#posEmptyNote').hidden);
      click(chip('负责人'));
      click($('[data-combine="cross"]'));
      // 2026-12-15 第二轮评审：两两组合下单条最多 300 行（20 × 15），超限要标成阻断；合计 300 + 252 + 1,010 = 1,562
      ok('切到两两组合：单条 300 行超过上限，标成阻断；合计 1,562 行', $('[data-combine="cross"]').getAttribute('aria-checked') === 'true' && /单条最多 300 行（上限 200）/.test(txt($('#fuseLine'))) && /1,562 行/.test(txt($('#fuseLine'))) && $('#fuseLine').classList.contains('is-danger') && /已阻断/.test(txt($('#fuseLine'))));
      click($('[data-combine="pos"]'));
      // 按位置配对时值最多的那条记录出 20 行（和「超限阻断」页的 ORD-2026-117 对得上）
      ok('切回按位置配对：单条最多 20 行，恢复正常', /单条最多 20 行（上限 200）/.test(txt($('#fuseLine'))) && !$('#fuseLine').classList.contains('is-danger'));
      // 2026-12-16 第十一轮评审（PRD v2.14）：按位置配对时空段必须按位置保留，否则后面的值整体前移、静默配错行
      ok('按位置配对：空的段固定成「按位置保留，当作空值」，不让改成「忽略」，并写明原因', emptySel.disabled && emptySel.value === 'keep' && txt(emptySel.selectedOptions[0]) === '按位置保留，当作空值' && shown($('#posEmptyNote')) && /按位置保留/.test(txt($('#posEmptyNote'))));
      click($('[data-combine="cross"]'));
      ok('切到两两组合：「忽略 / 拆出一个空值」恢复可选，「按位置保留」这一项收起', !emptySel.disabled && emptySel.value === 'ignore' && $('#posEmptyNote').hidden && emptySel.querySelector('[value="keep"]').style.display === 'none');
      emptySel.value = 'empty';
      change(emptySel);
      click($('[data-combine="pos"]'));
      ok('再切回按位置配对：仍然固定按位置保留', emptySel.disabled && emptySel.value === 'keep');
      click($('[data-combine="cross"]'));
      ok('再切到两两组合：恢复刚才选的「拆出一个空值」', !emptySel.disabled && emptySel.value === 'empty');
      emptySel.value = 'ignore';
      change(emptySel);
      click($('[data-combine="pos"]'));
      // 2026-12-15 第二轮评审：「空段」「保留一行」是项目里的叫法，改成说得清的说法
      ok('「两个分隔符之间是空的」和「只有一个值的记录」各说各的，不混用', /两个分隔符之间是空的/.test(txt($('#splitRows'))) && !/空段/.test(txt($('body'))) && !/保留一行/.test(txt($('body'))) && $$('#splitRows [aria-label="标签里两个分隔符之间为空时怎么处理"] option').map(txt).join('|') === '忽略（默认）|拆出一个空值|按位置保留，当作空值');
      const syncChip = (f) => $$('#syncChips .field-chip').filter((c) => c.getAttribute('data-field') === f)[0];
      click(syncChip('标签'));
      ok('待拆分字段不能勾选为同步写入字段', syncChip('标签').classList.contains('is-off') && !syncChip('标签').classList.contains('is-on'));
      click($('#addMap'));
      ok('映射用行来配，可添加', $$('#mapList .map-row').length === 3);
      ok('映射用到没勾选的同步字段时提示', shown($('#mapAlert')) && txt($('#mapAlertTitle')).indexOf('渠道类型') >= 0);
      click($('#mapFix'));
      ok('一键加入同步写入字段后提示消失', $('#mapAlert').hidden && syncChip('渠道类型').classList.contains('is-on') && txt($('#syncStat')) === '已选 4 个');
      click($$('#mapList .map-row')[2].querySelector('.map-del'));
      ok('映射行可删除并重新编号', $$('#mapList .map-row').length === 2 && $$('#mapList .map-idx').map(txt).join(',') === '1,2');
      click($$('#mapList .map-row')[0].querySelector('.map-del'));
      ok('每个待拆字段至少留一行映射', $$('#mapList .map-row').length === 2 && txt($('#toast')).indexOf('要留一行映射') >= 0);
      click($('[data-save="child"]'));
      ok('子记录模式：出现父记录字段，「删除原始记录」置灰并说明原因', shown($('#parentFieldRow')) && $('#delSwitch').classList.contains('is-disabled') && /不允许删除原始记录/.test(txt($('#delDesc'))));
      click($('#delSwitch'));
      ok('置灰的开关点不动', !$('#delSwitch').classList.contains('is-on'));
      click($('[data-save="alone"]'));
      ok('回到独立记录后开关恢复可用', !$('#delSwitch').classList.contains('is-disabled'));
      ok('手动向导不提供「拆到其它表」（那是自动化参数和「按值分表」的事）', !$('[data-target]'));
      const delim = $('[data-for="标签"] [data-delim]');
      delim.selectedIndex = 5;
      change(delim);
      ok('分隔符可选自定义并输入', shown($('#customDelimRow')));
      ok(fromParams ? '从自动化参数页进来：保存后回到参数页' : '下一步去预览', $('#btnPreview').getAttribute('href') === (fromParams ? 'split-params.html?updated=1' : 'split-preview.html') && txt($('#btnPreview')) === (fromParams ? '保存并回到自动化参数' : '预览') && shown($('#btnPreview')) && txt($('#footHint')) === '第 2 / 2 步');
      // 2026-12-15 第二轮评审：「取消」「回首页」去的是同一个地方，统一走顶部菜单
      ok('底栏不再放「取消 / 回首页」，回首页走顶部菜单', !$('.footbar [href="split-rows.html"]'));
    },
    'split-d4.html': async () => {
      const forced = q.get('create') === '1';
      ok(forced ? '带 create=1 打开就是自动建表' : '默认是「分发到已有表」', $('[data-d4mode="' + (forced ? 'create' : 'existing') + '"]').classList.contains('is-active') && shown($(forced ? '#unmatchedNote' : '#unmatchedSelect')));
      // 2026-12-15 第二轮评审：表多的时候选表要能搜索
      ok('数据表用带搜索的单选列表，不用普通下拉', !!$('#tableSearch') && $$('#tableList .row').length === 2 && !$('.select-wrap > select[aria-label="数据表"]'));
      ok('底栏不再放「回首页」', !$('.footbar [href="split-rows.html"]'));
      if (forced) {
        click($('[data-d4mode="existing"]'));
        ok('能切回「分发到已有表」', $('[data-d4mode="existing"]').classList.contains('is-active') && shown($('#unmatchedSelect')));
      }
      click($('[data-d4mode="create"]'));
      ok('切到自动建表：未配对的值改为待新建，并写明新表怎么建', $('[data-d4mode="create"]').classList.contains('is-active') && shown($('#unmatchedNote')) && $('#unmatchedSelect').hidden && /降级/.test(txt($('#d4ModeHint'))) && $('#btnD4Preview').getAttribute('href').indexOf('create=1') >= 0);
      click($('[data-d4mode="existing"]'));
      ok('切回已有表：未配对的值留在源表', $('#unmatchedNote').hidden && /留在源表/.test(txt($('#unmatchedHint'))));
      // 2026-12-15 第一轮评审：新表照源表的结构建，记录只写这里勾选的字段，两页要能对上
      ok('写明了记录写入哪些字段', /拆出的记录写入哪些字段/.test(txt($('body'))) && /入职日期/.test(txt($('body'))) && !/入职时间/.test(txt($('body'))));
      click($('#d4DelSwitch'));
      ok('默认是复制；开启删除后说明未匹配记录不删，并把选项带进预览', $('#d4DelSwitch').classList.contains('is-on') && shown($('#d4DelAlert')) && $('#btnD4Preview').getAttribute('href') === 'split-preview--d4.html?del=1');
      click($('[data-d4mode="create"]'));
      ok('自动建表和删除原始记录同时开启时，两个选项都带进预览', $('#btnD4Preview').getAttribute('href') === 'split-preview--d4.html?create=1&del=1');
    },
    'split-preview.html': async () => {
      const sample = q.get('sample') === '1';
      const loading = q.get('loading') === '1';
      const del = q.get('del') === '1';
      const legacy = q.get('legacy') === '1';
      const isSample = () => shown($('#sampleAlert'));
      // 2026-12-15 第二轮评审：步骤条上的「执行」能绕过破坏性确认，改成不可点
      ok('步骤条上的「执行」不可点：只能从主按钮进执行页，破坏性确认绕不过', $$('.steps .step')[3].tagName !== 'A' && $$('.steps .step a').length === 0);
      if (loading) {
        // 2026-12-15 第二轮评审：大表抽样的加载过程要显示进度、可以取消
        ok('抽样加载中：显示进度和「取消」，结果区先不显示', shown($('#loadCard')) && /150 \/ 200/.test(txt($('#loadCard'))) && $('#loadCard .progress > i').getBoundingClientRect().width > 0 && !!$('#loadCard [data-tip]') && $('#statsBar').hidden && $('#sampleSec').hidden);
        click($('[data-pm="exact"]'));
        ok('估算完成形态：结果区出现，加载卡片收起', shown($('#statsBar')) && $('#loadCard').hidden);
      }
      ok('预览给出数字和前几条样例', $$('.stats .stat').length === 4 && $$('.mini-table tbody tr').length === 6 && shown($('#statsBar')));
      if (legacy) {
        // 2026-12-15 第二轮评审：老用户首跑确认之后，进来的预览要和刚确认的内容一致
        ok('老用户首跑确认后：184 条全部要拆、没有跳过，溯源字段将新建，写明会出现重复行', txt($('#stSrc')) === '184' && txt($('#stSkip')) === '0' && /将新建/.test(txt($('#traceTag'))) && /老用户首跑/.test(txt($('#stateTag'))) && /184 条记录都会拆一遍/.test(txt($('#skipNote'))) && /重复行/.test(txt($('#skipNote'))));
      } else {
        // 2026-12-15 第二轮评审：跳过的 58 条分两类写明；新增行里含上次中断要补齐的 2 行
        // 抽样形态下跳过数是估算值，不列这两类
        if (!sample) {
          ok('跳过的 58 条分两类写明（以前拆出的行 40 条、以前拆过的源记录 18 条），加上待拆的等于视图里的 184 条', /126 条待拆，58 条跳过/.test(txt($('#skipNote'))) && /以前拆出的行 40 条、以前拆过的源记录 18 条/.test(txt($('#skipNote'))) && /2 行是补齐上次中断/.test(txt($('#repairNote'))));
        }
        ok('写明改过已拆记录的待拆字段之后怎么办', /改过某条已拆记录的待拆分字段/.test(txt($('#waySec'))));
      }
      if (sample) {
        ok('带 sample=1 打开就是大表抽样：数字换成估算值，并写明是约数', txt($('#stSrc')) === '22,500' && txt($('#stRows')) === '45,000' && txt($('#stSkip')) === '2,100' && /抽样估算的约数/.test(txt($('#skipNote'))) && isSample() && /20,000 行/.test(txt($('#sampleAlert'))));
        ok('估算结果超过上限 80%：标红预警并写明上限与比例；「单条最多」写明是抽样里的数', $('#fuseRow').classList.contains('is-danger') && /抽样里单条最多 6 行（上限 200）· 本次合计约 45,000 行（上限 50,000）/.test(txt($('#fuseRow'))) && /90%/.test(txt($('#fuseState'))));
        ok('抽样的条数与各数字对得上（24,600 = 22,500 + 2,100；22,500 × 2.0 = 45,000）', /抽了前 200 条/.test(txt($('#sampleAlert'))) && /平均每条拆出 2.0 行/.test(txt($('#sampleAlert'))));
        ok('大表抽样建议改用自动化拆分', $$('a[href="split-params.html"]').some((a) => /改用自动化拆分/.test(txt(a))));
      } else {
        ok('精确预览：写明单条上限与本次合计，不标红', /单条最多 20 行（上限 200）/.test(txt($('#fuseRow'))) && (legacy ? /本次合计 392 行/ : /本次合计 312 行/).test(txt($('#fuseRow'))) && !$('#fuseRow').classList.contains('is-danger') && !isSample(), txt($('#fuseRow')));
      }
      const before = txt($('#stRows'));
      click($$('[data-pm]').filter((b) => b.getAttribute('data-pm') === (sample ? 'exact' : 'sample'))[0]);
      ok('演示条能在精确与抽样之间切换', txt($('#stRows')) !== before && isSample() === !sample && $('#fuseRow').classList.contains('is-danger') === !sample && $$('[data-pm]').filter((b) => b.classList.contains('is-current')).length === 1);
      if (del) {
        // 2026-12-15 第二轮评审：开了删除时预览要有对应状态；会删 127 条（含上次拆完没删成的 1 条）
        ok('开启删除原始记录：预览写明会删 127 条（含上次没删成的 1 条）', shown($('#delAlert')) && /会删除 127 条原始记录/.test(txt($('#delAlertTitle'))) && /另有 1 条上次已经拆完但没有删成/.test(txt($('#delAlertDesc'))) && /拆分后删除原始记录/.test(txt($('#wayDesc'))) && $('#demoDel').hidden);
        click($('#btnStart'));
        await wait(30);
        ok('点「开始拆分」先弹删除确认，不直接去执行页', $('#delModal').classList.contains('is-open') && $('#btnDelConfirm').classList.contains('is-disabled') && /拆分后删除 127 条原始记录？/.test(txt($('#delTitle'))));
      } else {
        ok('没有开启删除原始记录：不显示删除说明，主按钮直接去执行页', $('#delAlert').hidden && $('#btnStart').getAttribute('href') === 'split-exec.html');
        ok('演示：删除原始记录的确认——未勾选不能确认', await modalOpens('#demoDel', 'delModal') && $('#btnDelConfirm').classList.contains('is-disabled') && /拆分后删除 127 条原始记录？/.test(txt($('#delTitle'))));
      }
      click($('#delAck'));
      // 2026-12-15 第二轮评审：「确认删除并拆分」读起来像先删再拆，改成「确认拆分并删除原始记录」
      ok('勾选已知晓后才能确认，按钮写明先拆分再删除', !$('#btnDelConfirm').classList.contains('is-disabled') && txt($('#btnDelConfirm')) === '确认拆分并删除原始记录');
      await closeByEsc();
    },
    'split-preview--blocked.html': async () => {
      ok('超限被阻断：写明 300 行与上限 200 行', /300 行/.test(txt($('.alert-danger'))) && /上限 200 行/.test(txt($('.alert-danger'))));
      // 2026-12-15 第一轮评审：被拦的是值特别多的记录，要和通过态对得上
      ok('写明超限的是值特别多的少数记录，其余记录都正常', /2 条记录/.test(txt($('.alert-danger'))) && /124 条/.test(txt($('body'))) && /值特别多/.test(txt($('body'))));
      ok('两两组合的合计 300 + 252 + 1,010 = 1,562，和配规则页的估算一致', /合计 1,010 行/.test(txt($('body'))));
      ok('执行按钮禁用，步骤条上的「执行」也不可点', $('#btnStart').classList.contains('is-disabled') && $('#btnStart').tagName !== 'A' && $$('.steps .step')[3].tagName !== 'A');
      ok('给出改法', $$('a[href="split-config.html?step=2"]').length >= 1);
    },
    'split-preview--error.html': async () => {
      const cards = $$('.err-card');
      ok('阻断项写了原因和修法', cards.length >= 2 && cards.slice(0, 2).every((c) => /原因/.test(txt(c)) && /修法/.test(txt(c))), cards.length + ' 张');
      // 2026-12-15 第二轮评审：预检问题卡要有去处理的入口
      ok('每张阻断的问题卡都有去处理的入口', cards.slice(0, 2).every((c) => $$('.alert-actions button', c).length >= 1) && /去改字段类型/.test(txt(cards[0])) && /复制给文档所有者的说明/.test(txt(cards[1])));
      ok('不拦截的提醒单列', /不拦截/.test(txt($('body'))));
      // 2026-12-15 第一轮评审：手动拆分只写回本表，不会出现「目标表缺字段」
      ok('手动预检不提「目标表缺字段」；提醒的是只有 1 个值的记录', !/缺.*字段/.test(txt($$('.alert, .sec').slice(-1)[0])) && !/拆分明细/.test(txt($('body'))) && /只有 1 个值/.test(txt($('body'))) && /照常写出一行/.test(txt($('body'))));
      ok('阻断项里有溯源字段类型不对', /Source Split Index/.test(txt(cards[0])) && /类型冲突/.test(txt(cards[0])));
      ok('「返回修改」回到第 1 步（换一张有权限的表）', !!$('.footbar a[href="split-config.html"]'));
    },
    'split-preview--legacy.html': async () => {
      ok('老用户首跑：写明没有溯源字段、会重复', /没有 Source Record ID/.test(txt($('.alert-warn'))) && /再拆一遍/.test(txt($('body'))));
      // 2026-12-15 第二轮评审：「412 行」没有出处，统一成 184；58 不再说是「用原版拆过的」
      ok('数字统一成 184 条，不再出现 412 和「用原版拆过的 58 条」', /这张表里有 184 条记录/.test(txt($('.alert-warn'))) && /对全部 184 条记录执行拆分/.test(txt($('body'))) && !/412/.test(txt($('body'))) && !/126 条/.test(txt($('body'))) && !/用原版拆过/.test(txt($('body'))));
      ok('给出「改选只含未拆记录的视图」的出口', $$('a[href="split-config.html"]').some((a) => /改选只含未拆记录的视图/.test(txt(a))));
      ok('首跑确认的说法与参数页一致', /我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复/.test(txt($('#legacyAck'))));
      ok('未确认不能继续', $('#btnContinue').classList.contains('is-disabled'));
      click($('#legacyAck'));
      ok('确认后才能继续', !$('#btnContinue').classList.contains('is-disabled'));
      // 2026-12-15 第二轮评审：确认之后进入的预览要和刚确认的内容一致
      ok('确认之后进入老用户首跑专用的预览，不是普通预览', $('#btnContinue').getAttribute('href') === 'split-preview.html?legacy=1');
      ok('说明自动化下会拒绝执行，指引直达参数页的首次运行确认', /拒绝执行/.test(txt($('body'))) && /首次运行确认/.test(txt($('body'))) && !!$('a[href="split-params.html?trig=all&firstrun=1"]') && !/已排除历史已拆数据/.test(txt($('body'))));
    },
    'split-preview--d4.html': async () => {
      const del = q.get('del') === '1';
      let create = q.get('create') === '1';
      const block = q.get('block');
      const isOn = () => txt($('#modeTitle')) === '自动建表';
      // 2026-12-15 第二轮评审：步骤条和主按钮都能绕过确认；预览页上的开关和配置页重复
      ok('步骤条上的「执行」不可点；主按钮是按钮，执行页的地址只在确认之后生成', $$('.steps .step')[3].tagName !== 'A' && $('#btnGo').tagName === 'BUTTON' && $('#btnGoCreate').tagName === 'BUTTON');
      ok('预览只显示分发方式和结果，页面上没有可以改方式的开关', !$('.listBox .switch') && !$('.opt-row') && shown($('#modeEdit')) && txt($('#modeTitle')) === (create ? '自动建表' : '分发到已有表'));
      ok('逐行列出每个值的去向与写入行数', $$('.mini-table tbody tr').length === 3);
      // 2026-12-15 第二轮评审：预览要列各目标表的溯源字段
      ok('写明各目标表的溯源字段', /溯源字段/.test(txt($('body'))) && (create ? /新表「华北」会自动带上/.test(txt($('#traceDesc'))) : /华东分表、华南分表：Source Record ID 已存在/.test(txt($('#traceDesc')))));
      const ruleHref = () => 'split-d4.html' + ((create || del) ? '?' + [create ? 'create=1' : '', del ? 'del=1' : ''].filter(Boolean).join('&') : '');
      ok('回配规则的三个入口都带着已选的选项', [$('#btnPrev'), $('#stepRule'), $('#modeEdit')].every((a) => a.getAttribute('href') === ruleHref()), ruleHref());
      if (!create) {
        ok('默认是分发到已有表：没有待建表，主按钮是「确认并分发」', $('#createBlock').hidden && shown($('#btnGo')) && $('#btnGoCreate').hidden && txt($('#btnGo')) === '确认并分发');
        // 演示条里的切换带虚线框、标了原型演示（真实产品里在配规则页选）
        ok('切换分发方式的控件在演示条里，标了原型演示', !!$('[data-dm="create"]').closest('.demo-bar') && !!$('.demo-bar .demo-tag'));
        click($('[data-dm="create"]'));
        create = true;
      }
      ok('自动建表：列出待建表与降级字段，顶部数字同步', shown($('#createBlock')) && /将新建 1 张数据表/.test(txt($('#createBlock'))) && txt($('#stWrite')) === '256' && txt($('#stStay')) === '0' && txt($('#stTables')) === '3' && isOn() && shown($('#createHow')));
      // 2026-12-15 第一轮评审：新表照这张表的结构建，带不过去的字段类型降级；记录只写勾选的字段
      ok('写明新表怎么建', /照这张表的结构建/.test(txt($('#createHow'))));
      ok('降级字段清单里的叫法与配置页一致；记录只写配规则时选的字段', /入职日期（创建时间）/.test(txt($('#createBlock'))) && !/入职时间/.test(txt($('body'))) && /只写入配规则时选的 5 个字段/.test(txt($('#createBlock'))));
      if (block) {
        // 2026-12-15 第二轮评审：没有建表权限、值超过 20 个、要建的表超过 20 张，预检要拦住
        ok('预检拦住：红色提示写明原因，主按钮不可点，有去处理的入口', shown($('#blockAlert')) && /预检未通过/.test(txt($('#stateTag'))) && $('#btnGoCreate').classList.contains('is-disabled') && $('#btnGoCreate').getAttribute('aria-disabled') === 'true' && shown($('#blockBack')) && (block === 'noperm' ? /没有新建数据表的权限/.test(txt($('#blockTitle'))) && shown($('#blockCopy')) && $('#blockBack').getAttribute('href') === 'split-preview--d4.html' + (del ? '?del=1' : '') : /上限 20/.test(txt($('#blockTitle')))));
        click($('#btnGoCreate'));
        await wait(30);
        ok('预检拦住时点主按钮，不会弹出建表确认', !$('#createModal').classList.contains('is-open'));
        click($('[data-dm="create"]'));
      }
      // 2026-12-15 第二轮评审：两步确认的第 1 步要标明是第 1 步，按钮不写成已经开始执行
      ok('有待建表时阻断式确认：未勾选不能确认' + (del ? '；标题标明「第 1 / 2 步」，按钮是「下一步：确认删除原始记录」' : '；按钮是「确认新建并分发」'), await modalOpens('#btnGoCreate', 'createModal') && $('#btnCreateConfirm').classList.contains('is-disabled') && (del ? /第 1 \/ 2 步 · 将新建 1 张数据表「华北」？/.test(txt($('#createTitle'))) && txt($('#btnGoCreate')) === '下一步：确认删除原始记录' : !/第 1 \/ 2 步/.test(txt($('#createTitle'))) && txt($('#btnGoCreate')) === '确认新建并分发'));
      if (!del) await closeByEsc();
      else {
        // 同时开启自动建表和删除原始记录：先确认建表，再确认删除
        click($('#createAck'));
        click($('#btnCreateConfirm'));
        ok('确认建表后接着弹第 2 步的删除确认，写明删 256 条', !$('#createModal').classList.contains('is-open') && $('#delModal').classList.contains('is-open') && /第 2 \/ 2 步 · 分发后删除 256 条原始记录？/.test(txt($('#delTitle'))) && /将永久删除《员工花名册》里的 256 条原始记录，此操作不可撤销/.test(txt($('#delImpact'))) && $('#btnDelConfirm').classList.contains('is-disabled'));
        click($('#btnDelCancel'));
        ok('取消后勾选清掉，下次打开要重新勾', !$('#delModal').classList.contains('is-open') && !$('#delAck').classList.contains('is-checked'));
        click($('[data-dm="existing"]'));
        create = false;
        ok('换回分发到已有表后，删除确认改写成删 224 条、未配对的 32 条不删', (function () { click($('#btnGo')); return true; })() && $('#delModal').classList.contains('is-open') && /分发后删除 224 条原始记录？/.test(txt($('#delTitle'))) && /将永久删除《员工花名册》里的 224 条原始记录/.test(txt($('#delImpact'))) && /32 条没有配对的表，不会删除/.test(txt($('#delImpact'))));
        click($('#delAck'));
        ok('勾选已知晓后才能确认', !$('#btnDelConfirm').classList.contains('is-disabled'));
        await closeByEsc();
      }
      // 演示条：每点一次换一种被预检拦住的情况
      click($('#demoBlock'));
      ok('演示：自动建表被预检拦住（没有建表权限），主按钮不可点', shown($('#blockAlert')) && /没有新建数据表的权限/.test(txt($('#blockTitle'))) && $('#btnGoCreate').classList.contains('is-disabled'));
      click($('#demoBlock'));
      ok('演示：值超过 20 个', /上限 20 个/.test(txt($('#blockTitle'))) && shown($('#blockAlert')));
      click($('#demoBlock'));
      ok('演示：要建的表超过 20 张', /上限 20 张/.test(txt($('#blockTitle'))));
      if (del) {
        ok('带 del=1 进来：预览页写明分发后会删除原始记录', $('#copyAlert').classList.contains('alert-danger') && /删除原始记录，无法撤销/.test(txt($('#copyTitle'))) && /值没有配到表的记录不会删除/.test(txt($('#copyDesc'))));
      }
    },
    'split-exec.html': async () => {
      const d4 = q.get('d4') === '1';
      const create = q.get('create') === '1';
      const del = q.get('del') === '1';
      const num = (id) => Number(txt($('#' + id)).replace(/[^\d]/g, ''));
      const pct = () => Number(txt($('#ph2Pct')).replace('%', ''));
      ok('两段进度都在', $$('.phase-card').length === 2);
      ok(d4 ? '按值分表：文案随场景切换' : '拆分一次：文案正确', /正在分发/.test(txt($('#execTitle'))) === d4 && (d4 ? $('#createNote').hidden === !create : $('#delNote').hidden === !del));
      // 2026-12-15 第一轮评审：读到的条数、已跳过的条数要和示例数据对得上
      if (!d4) {
        const read = txt($('#ph1MetaR')).split('/').map((x) => Number(x.replace(/[^\d]/g, '')));
        ok('读取 184 / 184 条，其中 58 条拆过了、这次跳过', read[0] === 184 && read[1] === 184 && /其中 58 条拆过了，不再拆/.test(txt($('#ph1MetaL'))) && num('stSkip') === 58);
        const rows = txt($('#ph2MetaR')).split('/').map((x) => Number(x.replace(/[^\d]/g, '')));
        ok('已写入、剩余与总行数对得上，百分比与进度条一致', rows[0] === num('stWritten') && rows[1] - rows[0] === num('stLeft') && Math.round(rows[0] / rows[1] * 100) === pct() && $('.phase-card.is-running .progress > i').className === 'bar-' + pct());
        ok('限频重试提示里的批次数与正在写的批次一致', new RegExp('第 ' + txt($('#ph2MetaL')).match(/第 (\d+) \/ (\d+) 批/)[1] + ' 批').test(txt($('#retryDesc'))));
      } else {
        const rows = txt($('#ph2MetaR')).split('/').map((x) => Number(x.replace(/[^\d]/g, '')));
        const total = create ? 256 : 224;
        ok((create ? '自动建表' : '分发到已有表') + '：按 ' + total + ' 条计，剩余、百分比、批次数、重试提示各自对得上', rows[1] === total && rows[0] === 168 && rows[1] - rows[0] === num('stLeft') && Math.round(rows[0] / rows[1] * 100) === pct() && ['bar-67', 'bar-75'].indexOf($('.phase-card.is-running .progress > i').className) >= 0 && new RegExp(create ? '正在写入第 3 / 4 批' : '正在写入第 4 / 4 批').test(txt($('#ph2MetaL'))) && new RegExp('第 ' + (create ? 3 : 4) + ' 批').test(txt($('#retryDesc'))), txt($('#ph2MetaR')));
        ok('按值分表首跑没有跳过的记录', num('stSkip') === 0);
        ok(create ? '自动建表：说明先建表再写入' : '分发到已有表：不显示建表说明', $('#createNote').hidden === !create);
      }
      ok(del ? '开启删除原始记录：说明什么时候删' : '没有开启删除原始记录：不显示删除说明', $('#delNote').hidden === !del && (del ? /才会删除对应的原始记录/.test(txt($('#delNote'))) && !/有值没配到表/.test(txt($('body'))) : true));
      // 2026-12-15 第一轮评审：报告页地址要带上本次的选项
      const parts = [d4 ? 'd4=1' : '', create ? 'create=1' : '', del ? 'del=1' : ''].filter(Boolean);
      ok('完成和停止后进入的报告带上本次的选项', $('#btnReport').getAttribute('href') === 'split-report.html' + (parts.length ? '?' + parts.join('&') : ''), $('#btnReport').getAttribute('href'));
      // 2026-12-15 第二轮评审：停止落在批次边界上，确认里要说清停下时已写入的会比现在显示的多
      ok('停止前先弹确认，写明做完当前这一批才停', await modalOpens('#btnStop', 'stopModal') && /保留/.test(txt($('#stopModal'))) && /当前这一批写完就停下/.test(txt($('#stopModal'))) && /比现在显示的多一些/.test(txt($('#stopModal'))) && new RegExp('已写入的 ' + (d4 ? 168 : 212) + ' ').test(txt($('#stopHint'))));
      ok(del ? '开启删除：停止确认里写明已经删掉的不会恢复' : '没有开启删除：停止确认里不提删除', $('#stopDelHint').hidden === !del && (del ? /已经删除的原始记录不会恢复/.test(txt($('#stopDelHint'))) : true));
      await closeByEsc();
      ok('执行期间误关页面会弹确认', armed());
      ok('「完成并查看报告」带演示标记：真实产品里要等执行完成后才出现', $('#btnReport').classList.contains('demo-switch') && /原型演示/.test($('#btnReport').getAttribute('title')));
    },
    'split-report.html': async () => {
      const d4 = q.get('d4') === '1';
      const create = d4 && q.get('create') === '1';
      const del = q.get('del') === '1';
      const multi = d4 && q.get('multi') === '1';
      const start = q.get('interrupted') === '1' ? 'interrupted' : (q.get('fused') === '1' ? 'fused' : (q.get('stopped') === '1' ? 'stopped' : 'done'));
      const nums = () => ['s1n', 's2n', 's3n', 's4n', 's5n'].map((id) => txt($('#' + id))).join(',');
      const labs = () => ['s1l', 's2l', 's3l', 's4l', 's5l'].map((id) => txt($('#' + id))).join(',');
      /* 每种报告的五个数字与标签：拆分一次 / 按值分表 × 已完成 / 没跑完（手动停止、意外中断同） / 触顶中止 × 是否自动建表 */
      const E = {
        split: {
          done: ['126,312,2,58,0', '源记录,新增行,其中补齐,跳过,失败'],
          stopped: ['126,236,76,58,0', '源记录,新增行,未写入,跳过,失败'],
          fused: ['22,500,50,000,1,300,2,100,0', '待拆源记录,已写入,未处理,跳过,失败']
        },
        d4: {
          done: ['256,' + (create ? '256,0,0' : '224,32,0') + ',0', '源记录,写入,留在源表,跳过,失败'],
          stopped: create ? ['256,192,64,0,0', '源记录,写入,未写入,跳过,失败'] : ['256,168,56,32,0', '源记录,写入,未写入,留在源表,失败'],
          fused: ['50,100,50,000,100,0,0', '源记录,写入,未处理,跳过,失败']
        }
      };
      const line = d4 ? E.d4 : E.split;
      const key = (st) => (st === 'interrupted' ? 'stopped' : st);
      const undone = start !== 'done';
      const cur = () => line[key(start)];
      ok(d4 ? '按值分表报告：五个数字与标签正确（新建几张表放在明细里，不混在条数里）' : '拆分报告：五个数字与标签正确（「其中补齐」紧跟「新增行」）', nums() === cur()[0] && labs() === cur()[1], nums() + ' ' + labs());
      const n = ['s1n', 's2n', 's3n', 's4n', 's5n'].map((id) => Number(txt($('#' + id)).replace(/,/g, '')));
      const bal = d4
        ? [n[0], start === 'done' ? (create ? n[1] : n[1] + n[2]) : (create ? n[1] + n[2] : n[1] + n[2] + n[3])]
        : [start === 'fused' ? n[0] - n[2] : n[0] + n[3], start === 'fused' ? 21200 : 184];
      ok('数字相加对得上（源记录 = 写入 + 未写入 / 留在源表；拆分一次是 待拆 + 跳过 = 184）', bal[0] === bal[1], bal.join('/'));
      ok('明细行与这次执行对应', shown($('#rowMismatch')) === (!d4 && start !== 'fused') && shown($('#rowRepair')) === (!d4 && start === 'done') && shown($('#rowUndeleted')) === (!!del && !d4 && start === 'done') && shown($('#rowFuse')) === (start === 'fused') && shown($('#rowPartial')) === (!!multi && !!del && start === 'done') && shown($('#rowUnmatched')) === (d4 && !create && start !== 'fused') && shown($('#rowNewTable')) === (d4 && !!create && start !== 'fused'));
      if (start === 'fused') ok('触顶中止：列出触发上限的源记录，写明还有多少没拆', /触发上限/.test(txt($('#rowFuse'))) && new RegExp(d4 ? '100 条都没有分发' : '1,300 条都没有拆').test(txt($('#rowFuse'))) && /单次最多/.test(txt($('#rmDesc'))) && $('#banner').classList.contains('alert-danger'));
      ok('标题写明这次怎么结束', (start === 'done') === /完成/.test(txt($('#rmTitle'))) && (start === 'interrupted') === /意外中断/.test(txt($('#rmTitle'))) && (start === 'fused') === /上限/.test(txt($('#rmTitle'))) && (start === 'stopped') === /已按你的要求停止/.test(txt($('#rmTitle'))), txt($('#rmTitle')));
      // 2026-12-15 第二轮评审：设计规范要求手动执行的报告不写「全部成功」；耗时和「预计剩余」对得上
      ok('没有失败的记录时不标「全部成功」；没跑完的写「已写入的部分没有失败」', /没有失败的记录/.test(txt($('main'))) && !/全部成功/.test(txt($('main'))) && $('#failTag').hidden === !undone);
      ok('已完成报告里的耗时与执行页的进度对得上（68% 时预计还要 12 秒，全程约 31 秒）', start !== 'done' || (new RegExp('耗时 ' + (d4 ? 24 : 31) + ' 秒').test(txt($('#rmTitle'))) && !/9\.6 秒/.test(txt($('#rmTitle')))));
      const origin = () => txt($('#rowOriginTitle')) + '｜' + txt($('#rowOriginDesc'));
      let want;
      if (!del) want = /原始记录｜.*保留/;
      else if (!d4) want = start === 'done' ? /已删除 127 条原始记录｜其中 126 条是这次拆的，另有 1 条上次拆完但没有删成/ : (start === 'fused' ? /已删除 21,200 条原始记录，其余 1,300 条保留/ : /已删除 95 条原始记录，其余 31 条保留/);
      else if (start === 'fused') want = /已删除 50,000 条原始记录，其余 100 条保留/;
      else if (undone) want = create ? /已删除 192 条原始记录，其余 64 条保留/ : /已删除 168 条原始记录，其余 88 条保留/;
      else want = create ? /已删除 256 条原始记录｜/ : (multi ? /已删除 221 条原始记录，其余 35 条保留/ : /已删除 224 条原始记录，其余 32 条保留/);
      ok('原始记录的去向：删了多少、哪些保留，和开没开删除、怎么结束对得上', want.test(origin()), origin());
      if (del && !d4 && start === 'done') ok('「补删上次没删成的原始记录」单列，用的是用户话', /补删上次没删成的原始记录/.test(txt($('#rowUndeleted'))) && !/已拆未删/.test(txt($('main'))) && !/半组/.test(txt($('main'))));
      if (d4 && create) ok(undone ? '自动建表 + 没跑完：写明新表已建好、还没写入' : '自动建表 + 已完成：明细里记 1 张新表', undone ? /已建好，还没有写入记录/.test(txt($('#newTableDesc'))) && /不会再建一张表/.test(txt($('#rmDesc'))) : /写入 32 条记录/.test(txt($('#newTableDesc'))));
      ok('顶栏显示这次执行属于哪种方式', txt($('#modeName')) === (d4 ? '按值分表' : '拆分一次') && $$('.menu .menu-item.is-current').map(txt).join('') === (d4 ? '按值分表' : '拆分一次'));
      // 四种结束方式各有一组数字，能切换；每次执行的编号各不相同
      const ids = [];
      const NAME = { done: '已完成', stopped: '手动停止', interrupted: '意外中断', fused: '触顶中止' };
      for (const st of ['stopped', 'interrupted', 'fused', 'done']) {
        click($$('[data-rm]').filter((b) => b.getAttribute('data-rm') === st)[0]);
        const exp = line[key(st)][0];
        ok('切到「' + NAME[st] + '」：五个数字整组跟着换', nums() === exp, nums());
        ids.push(txt($('#runId')));
      }
      ok('每种报告的执行编号各不相同', new RegExp('^RUN-\\d{8}-[A-Z0-9]{6}$').test(ids[0]) && new Set(ids).size === 4, ids.join(' '));
      ok('报告有执行编号和底部两个固定入口；求助提示不再说服务端能查到日志', /RUN-\d{8}-[A-Z0-9]{6}/.test(txt($('.exec-id-bar'))) && /复制执行编号/.test(txt($('.footbar'))) && /去支持群/.test(txt($('.footbar'))) && !/定位本次日志/.test(txt($('main'))));
    },
    'split-params.html': async () => {
      const pre = () => txt($('#paramsPre'));
      const trig = (k) => click($$('[data-trig]').filter((b) => b.getAttribute('data-trig') === k)[0]);
      const em = (k) => click($$('[data-em]').filter((b) => b.getAttribute('data-em') === k)[0]);
      ok('授权码默认掩码并有常驻提醒', $('#tokenInput').type === 'password' && /求助时不要截图外传/.test(txt($$('.alert-warn')[0])));
      click($('[data-reveal="tokenInput"]'));
      ok('点一下才显示明文', $('#tokenInput').type === 'text');
      // 带参数进来的状态先各验一句，再回到默认状态往下查
      if ($('#demoFirst').classList.contains('is-current')) ok('带 firstrun=1 且按视图触发：直接显示首次运行确认', shown($('#firstRunSec')) && $('#traceOk').hidden);
      if ($$('[data-em="async"]')[0].classList.contains('is-active')) ok('带 exec=async：回执地址显示，请求体带上', shown($('#asyncHookRow')) && /"webhook_url"/.test(pre()));
      if ($('#targetSelect').selectedIndex === 2) ok('带 d4=1：直接进入按值分表的配置', shown($('#dispatchBlock')) && /"dispatch_by"/.test(pre()));
      if ($('#updatedAlert').hidden === false) ok('带 updated=1：提示规则已更新、要重新生成并替换旧参数', /规则已更新/.test(txt($('#updatedAlert'))) && /替换自动化里已经粘贴的旧参数/.test(txt($('#updatedAlert'))));
      // 2026-12-16 第十一轮评审（PRD v2.14）：带 create=1 进来时自动建表已开启。先验这一句，再切回「分发到已有表」，让后面的通用流程从默认状态开始
      if ($$('[data-d4mode="create"]')[0].classList.contains('is-active')) {
        ok('带 create=1：自动建表已开启，顶部有高危提示，没配对的值待新建', !$('#createTopBar').hidden && /单次最多 20 张/.test(txt($('#createTopBar'))) && !$('#unmatchedNote').hidden && /"create_tables": true/.test(pre()));
        click($('[data-d4mode="existing"]'));
      }
      if ($('#demoFirst').classList.contains('is-current')) click($('#demoFirst'));
      trig('record');   // 带参数进来时可能是按视图或整张表，先回到默认的处理范围
      if ($$('[data-em="async"]')[0].classList.contains('is-active')) em('sync');
      if ($('#targetSelect').selectedIndex !== 0) { $('#targetSelect').selectedIndex = 0; change($('#targetSelect')); }
      // 2026-12-15 第二轮评审：按新增记录触发时，请求体要带触发记录的 ID，页面要教怎么取（原版手册的做法）
      ok('按新增记录：请求体带 record_id，页面写明怎么取（公式字段 RECORD_ID，再插入触发记录的值）', /"mode": "record"/.test(pre()) && /"record_id": "〔插入：触发记录的 RECORD_ID〕"/.test(pre()) && /公式字段 RECORD_ID/.test(txt($('[data-for-trig="record"]'))) && /触发记录的 RECORD_ID/.test(txt($('[data-for-trig="record"]'))));
      ok('按新增记录：给出加筛选的指引，并说明拆出的行会跳过', /Source Record ID 为空/.test(txt($('[data-for-trig="record"]'))) && /跳过/.test(txt($('[data-for-trig="record"]'))));
      // 2026-12-15 第二轮评审：「什么时候拆」说的是处理范围，不是时间
      ok('处理范围的标题是「每次拆哪些记录」，不再叫「什么时候拆」', /每次拆哪些记录/.test(txt($('body'))) && !/什么时候拆/.test(txt($('body'))));
      trig('view');
      ok('按视图：出现视图选择，请求体带视图标识、不带 record_id', shown($('[data-for-trig="view"]')) && /"mode": "view"/.test(pre()) && /"view_id"/.test(pre()) && !/"record_id"/.test(pre()));
      ok('按视图下写明配「定时触发」', /定时触发/.test(txt($('[data-for-trig="view"]'))));
      // 2026-12-15 第二轮评审：示例表有溯源字段，首跑保护不该出现；没有溯源字段的表才要确认
      ok('示例表有溯源字段：不出现首次运行确认，请求体不带首跑标志', $('#firstRunSec').hidden && shown($('#traceOk')) && !/first_run_ack/.test(pre()));
      click($('#demoFirst'));
      ok('换成没有溯源字段的表：出现首次运行确认，要显式勾选，参数里带首跑标志', shown($('#firstRunSec')) && $('#traceOk').hidden && /拒绝执行/.test(txt($('#firstRunSec'))) && /首次运行确认/.test(txt($('#firstRunSec'))) && !$('#firstRunAck').classList.contains('is-checked') && /"first_run_ack": false/.test(pre()));
      click($('#firstRunAck'));
      ok('勾选确认后，参数里的首跑标志变为 true', /"first_run_ack": true/.test(pre()));
      trig('record');
      ok('按新增记录触发不需要首跑确认（逐条点查）', $('#firstRunSec').hidden && !/first_run_ack/.test(pre()));
      trig('all');
      ok('整张表触发且没有溯源字段：同样要首次运行确认', shown($('#firstRunSec')) && /"mode": "table"/.test(pre()));
      click($('#demoFirst'));
      trig('record');
      // 2026-12-15 第二轮评审：服务端只拿到请求体，拆分规则要带全
      ok('请求体带全拆分规则：值个数不一致、空的段按位置保留、映射、保存形式', /"mismatch_policy": "pad_short"/.test(pre()) && /"empty_segment": "keep_position"/.test(pre()) && /"value_mappings": \{ "标签": "标签", "负责人": "负责人" \}/.test(pre()) && /"save_as": "independent"/.test(pre()) && /"sync_single_value": true/.test(pre()));
      // 2026-12-16 第十一轮评审（PRD v2.14）：按位置配对时空段按位置保留；只换请求地址的老用户原来加的两个参数照样可用
      ok('摘要把「空的段」写成按位置保留；写明只换请求地址的老用户原来的两个参数照样可用', /按位置保留，当作空值/.test(txt($('body'))) && /record_id、record_id_field 两个参数照样可用/.test(txt($('[data-for-trig="record"]'))));
      ok('「拆什么」摘要把规则列全，并说明和手动共用同一份', $$('.summary-row').length === 7 && /按位置配对（短的留空）/.test(txt($('body'))) && /独立记录/.test(txt($('body'))) && /共用同一份/.test(txt($('body'))) && /结果和手动预览的一致/.test(txt($('body'))));
      ok('「修改规则」去配规则页，回来时提示重新生成参数', $$('a[href="split-config.html?step=2&from=params"]').length === 1);
      ok('「只有一个值的记录」写明了两个选项各自的结果', /照常拆出一行：/.test(txt($('body'))) && /跳过不处理：/.test(txt($('body'))) && /不会删它/.test(txt($('body'))));
      ok('授权码说明用用户话（创建任务管理凭据）', /创建任务管理凭据/.test(txt($('body'))) && !/签发/.test(txt($('body'))));
      ok('拆分的参数页自带群机器人回执配置，默认折叠；请求体带机器人地址', $('#d6Body').hidden && /"bot_webhook"/.test(pre()));
      ok('折叠标题行有样式：独占一行、有内边距', (function () { const b = $('.coll-btn'); const cs = getComputedStyle(b); return cs.display === 'flex' && b.getBoundingClientRect().width > 300 && parseFloat(cs.paddingLeft) > 0; })());
      click($('[data-collapse="d6Body"]'));
      ok('展开后能填机器人地址；推送时机的叫法和回执里的状态一致；发消息到个人的指引写明回执从哪里来', shown($('#d6Body')) && /发送飞书消息/.test(txt($('#d6Body'))) && /仅异常时/.test(txt($('#d6Body'))) && /「失败」「授权失效」或「已终止」/.test(txt($('#d6Body'))) && !/仅失败\/失效\/终止/.test(txt($('body'))) && /异步回执地址/.test(txt($('#d6Body'))) && !/merge-params/.test(txt($('#d6Body'))));
      em('async');
      ok('异步执行：出现回执地址，请求体带上', shown($('#asyncHookRow')) && /"webhook_url"/.test(pre()));
      em('sync');
      ok('改回同步：回执地址收起，请求体不带', $('#asyncHookRow').hidden && !/"webhook_url"/.test(pre()));
      $$('#targetSelect option')[2].selected = true;
      change($('#targetSelect'));
      // 2026-12-15 第二轮评审：自动化下的按值分表缺自动建表、写入字段，配对不能增删，示例表和手动那边对不上
      ok('写入位置选「按值分表」：出现分发方式、可增删的配对、写入字段；请求体带分发配置', shown($('#dispatchBlock')) && /"dispatch_by": "部门"/.test(pre()) && /"value_targets": \{ "华东": "tblOrderEast", "华南": "tblOrderSouth" \}/.test(pre()) && /"create_tables": false/.test(pre()) && /"target_table_id": null/.test(pre()) && $$('#dispatchMap .val-row').length === 3 && /拆出的记录写入哪些字段/.test(txt($('#dispatchBlock'))));
      ok('按值分表的示例用的是订单自己的目标表，不和手动那边的员工花名册混用', /华东订单表/.test(txt($('#dispatchBlock'))) && !/华东分表/.test(txt($('#dispatchBlock'))));
      click($('#addValue'));
      ok('配对行可以添加', $$('#dispatchMap .val-row').length === 4 && txt($$('#dispatchMap .val-row')[3].querySelector('.val-tag')) === '西北' && $$('#dispatchMap [id="unmatchedNote"]').length === 1);
      // 2026-12-16 第十一轮评审（PRD v2.14）：自动化下选「自动建表」要先确认——只能确认「以后遇到没配对的值就会建表，单次最多 20 张」，并列出眼下会新建的表
      click($('[data-d4mode="create"]'));
      ok('自动化下选「自动建表」先弹阻断式确认：写明以后遇到没配对的值就会建表、单次最多 20 张，并列出眼下会新建的表；没勾选不能开启', $('#createModal').classList.contains('is-open') && !$('[data-d4mode="create"]').classList.contains('is-active') && /单次最多 20 张/.test(txt($('#createModal'))) && /「华北」/.test(txt($('#createModal'))) && /回执里列出这次新建了哪些表/.test(txt($('#createModal'))) && $('#btnCreateConfirm').classList.contains('is-disabled'));
      await closeByEsc();
      ok('取消后「自动建表」保持关闭', !$('#createModal').classList.contains('is-open') && !$('[data-d4mode="create"]').classList.contains('is-active') && /"create_tables": false/.test(pre()));
      click($('[data-d4mode="create"]'));
      click($('#createAck'));
      click($('#btnCreateConfirm'));
      ok('确认后才开启自动建表：未配对的值改成待新建，顶部常驻高危提示', $('[data-d4mode="create"]').classList.contains('is-active') && !$('#createModal').classList.contains('is-open') && !$('#unmatchedNote').hidden && $('#unmatchedSelect').hidden && /"create_tables": true/.test(pre()) && /"华北": "__new__"/.test(pre()) && !$('#createTopBar').hidden && /单次最多 20 张/.test(txt($('#createTopBar'))));
      click($('[data-d4mode="existing"]'));
      ok('切回「分发到已有表」不用确认，高危提示消失', !$('[data-d4mode="create"]').classList.contains('is-active') && $('#createTopBar').hidden && /"create_tables": false/.test(pre()));
      $$('#targetSelect option')[0].selected = true;
      change($('#targetSelect'));
      ok('改回写回本表后，分发配置去掉', $('#dispatchBlock').hidden && !/"dispatch_by"/.test(pre()));
      $$('#singleSelect option')[1].selected = true;
      change($('#singleSelect'));
      ok('选「跳过不处理」后，参数沿用原版键名 sync_single_value: false', /"sync_single_value": false/.test(pre()));
      const sw = $('#delSwitch');
      click(sw);
      ok('开启删除原始记录先弹阻断式确认', $('#delModal').classList.contains('is-open') && !sw.classList.contains('is-on') && $('#btnDelConfirm').classList.contains('is-disabled'));
      // 2026-12-15 第二轮评审：删除的范围按触发方式讲清楚
      ok('按新增记录触发：确认里写明每次只删触发的那一条', /每次只删触发的那一条/.test(txt($('#delScope'))));
      click($('#btnDelCancel'));
      trig('all');
      click(sw);
      ok('整张表触发：确认里写明第一次运行会删掉还没拆的原始记录（示例里 126 条）', /第一次运行就会删掉/.test(txt($('#delScope'))) && /126 条/.test(txt($('#delScope'))));
      click($('#delAck'));
      click($('#btnDelConfirm'));
      ok('确认后开启，并在顶部常驻高危警示', sw.classList.contains('is-on') && shown($('#dangerTopBar')) && /"delete_source": true/.test(pre()));
      trig('record');
      await wait(20);
      click(sw);
      click(sw);
      await wait(20);
      ok('关掉再开，同样要重新勾选', $('#delModal').classList.contains('is-open') && !$('#delAck').classList.contains('is-checked'));
      await closeByEsc();
      // 2026-12-15 第二轮评审：「生成参数」之前请求体已经在了，说不清复制了什么
      ok('请求参数一节写明地址和请求体要分别填，有两个复制按钮', /要填两处/.test(txt($('#paramsSec'))) && $$('#paramsSec [data-tip]').map((b) => txt(b)).join('|') === '复制请求地址|复制请求体');
      click($('#btnGen'));
      ok('「生成参数」提示分两步复制', /依次复制/.test(txt($('#toast'))));
      ok('向管理员要授权码的话术用的是同一份示例（订单明细）', /《订单明细》/.test(txt($('#adminGuideModal'))) && !/门店月度台账/.test(txt($('body'))));
      ok('请求体整框看得全，不用在框里滚动', $('#paramsPre').scrollHeight <= $('#paramsPre').clientHeight + 1, $('#paramsPre').scrollHeight + '>' + $('#paramsPre').clientHeight);
      ok('底栏不再放「回首页」', !$('.footbar [href="split-rows.html"]'));
    },

  };

  /* 顶部菜单的固定分组（两个插件的每个页面都一样）：三个固定入口、本机配置导入导出、本插件自己的首页入口。
     2026-12-15 第二轮评审：这些入口原来只在首次打开的那一页上有，之后找不到了 */
  if (zh && q.get('tests') === '1' && $('.menu')) {
    // 按 Esc 会关掉页面上所有弹窗；进页面时就开着的（例如从迁移页进参数页）查完菜单要恢复，留给各页自己的检查
    const openedBefore = $$('.overlay.is-open');
    try {
      const items = $$('.menu .menu-item').map(txt);
      const home = /^split-/.test(file) ? '选择拆分方式' : '选择合并方式';
      ok('菜单里有三个固定入口和本机配置的导入、导出', ['使用指引', '加入支持群', '更新日志与已知问题', '导入本机配置', '导出本机配置'].every((t) => items.indexOf(t) >= 0), items.join('|'));
      ok('本插件自己的首页入口在菜单里、不标原型演示；跳到另一个插件的入口标了原型演示', items.indexOf(home) >= 0 && !items.some((t) => t.indexOf(home) === 0 && /（原型演示）$/.test(t)) && items.some((t) => /（原型演示）$/.test(t)), items.join('|'));
      click($('[data-menu-toggle]'));
      await wait(20);
      ok('点开菜单', $('.menu').classList.contains('is-open'));
      click($$('.menu .menu-item[data-modal-open="cfgExportModal"]')[0]);
      await wait(30);
      ok('菜单里的「导出本机配置」在当前页弹出，菜单随之收起；样例标明已剔除凭据', $('#cfgExportModal').classList.contains('is-open') && !$('.menu').classList.contains('is-open') && /"secretsStripped": true/.test(txt($('#cfgExportModal pre'))) && !/DEMO-TOKEN|hook\/|webhook/i.test(txt($('#cfgExportModal pre'))));
      await closeByEsc();
      click($('[data-menu-toggle]'));
      await wait(20);
      click($$('.menu .menu-item[data-modal-open="cfgImportModal"]')[0]);
      await wait(30);
      ok('菜单里的「导入本机配置」在当前页弹出，写明识别出什么、没有失效字段', $('#cfgImportModal').classList.contains('is-open') && /识别出/.test(txt($('#cfgImportModal'))) && /没有失效的字段/.test(txt($('#cfgImportModal'))));
      await closeByEsc();
    } catch (e) { ok('菜单检查没有中途抛错', false, e.message); }
    openedBefore.forEach((o) => o.classList.add('is-open'));
  }

  const test = T[file];
  if (test && zh && q.get('tests') === '1') {
    try { await test(); } catch (e) { ok('交互检查没有中途抛错', false, e.message); }
  }

  return JSON.stringify({ file, query: location.search.replace(/^\?/, ''), w: vw, theme, lang, ellipsis: dots, total: R.length, fail: R.filter((r) => !r.ok).length, results: R });
})()
