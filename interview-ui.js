'use strict';
const {ROOT, READER_SECTIONS, CATEGORIES, browseBanks, select, counts} = require('./interview-catalog');
const {buildRoadmaps} = require('./interview-roadmap');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const button = (action, text, value = '', cls = '', attrs = '') => `<button type="button" class="iq-button ${cls}" data-iq="${action}" data-value="${esc(value)}" ${attrs}>${text}</button>`;
const badges = q => `<span class="iq-badge ${q.hasAnswer ? 'iq-answered' : ''}">${q.hasAnswer ? '已有解析' : '仅收录'}</span>${q.pending ? '<span class="iq-badge iq-pending">待验证</span>' : ''}${q.partial ? '<span class="iq-badge">有局部验证</span>' : ''}`;
const fmt = n => n.toLocaleString('zh-CN');
const STATUS = [['', '全部状态'], ['collected', '仅收录'], ['answered', '已有解析'], ['pending', '待验证'], ['partial', '有局部验证']];
const categoryLabel = category => ({AI:'AI应用开发', 全栈前端:'前端', 原创专题:'原创补充'}[category] || category);
// Icons distinguish cards visually; source categories remain unchanged.
function bankVisual(bank) {
  const n = bank.name;
  if (bank.kind === 'original') return ['notebook-pen', 'violet'];
  if (/Spring|MyBatis/i.test(n)) return ['leaf', 'green'];
  if (/Redis|缓存/i.test(n)) return ['layers', 'coral'];
  if (/SQL|数据库|存储/i.test(n)) return ['database', 'blue'];
  if (/虚拟机|JVM|Transformer|模型/i.test(n)) return ['cpu', 'violet'];
  if (/并发|线程/i.test(n)) return ['git-fork', 'blue'];
  if (/集合/i.test(n)) return ['layers', 'coral'];
  if (/Java(?!Script)/i.test(n)) return ['coffee', 'coral'];
  if (/AI|RAG|Agent|Lang|Prompt|Claude|Codex|DeepSeek|学习/i.test(n)) return ['sparkles', 'teal'];
  if (/Vue|React|前端|HTML|CSS|Script|ES6|Node|Koa|Express|Webpack|H5|GraphQL/i.test(n)) return ['code-xml', 'blue'];
  if (/消息|MQ|Kafka/i.test(n)) return ['messages-square', 'amber'];
  if (/项目|场景|系统设计/i.test(n)) return ['blocks', 'violet'];
  if (/Docker|Kubernetes|云|微服务|分布式|Netty|Dubbo|ZooKeeper/i.test(n)) return ['network', 'blue'];
  if (/Git|Linux|Shell|Nginx|CI/i.test(n)) return ['terminal', 'teal'];
  return ['book-open', 'blue'];
}
const matchesSection = [
  /^面试回答(?:[（(].*[）)])?$/,
  /^(问题与考察点|面试题|题目与考察点)$/,
  /^(原理与问题剖析|问题剖析|原理剖析)$/,
  /具体例子|场景推演|逐步推演/,
  /方案与代价|方案取舍|代价与边界/,
  /图解|原理图|时序图|状态图/,
  /追问与验证|追问及验证|验证方法/
];

module.exports = function mountInterview(root, api) {
  let catalog, routes = [], disposed = false, revision = 0, composing = false, searchTimer, busy = false;
  let state = {view:'roadmap', route:'java', stage:'mechanism', query:'', category:'全部', status:'', bank:'', page:1, bankPage:1, question:'', previous:'roadmap'};
  const on = (event, handler) => { root.addEventListener(event, handler); return () => root.removeEventListener(event, handler); };
  const cleanup = [];
  function report(error) {
    if (disposed) return;
    const host = root.querySelector('.iq-feedback');
    if (host) { host.hidden = false; host.textContent = '操作未完成：' + error.message; }
    api.error(error);
  }
  function stats(c) {
    return `<span><b>${fmt(c.total)}</b> 道题</span><span><b>${fmt(c.answered)}</b> 已有解析</span><span><b>${fmt(c.collected)}</b> 仅收录</span>`;
  }
  function pager(type, page, pages, total) {
    return `<div class="iq-pager">${button(type, '上一页', String(page - 1), '', page <= 1 ? 'disabled' : '')}<span>第 ${page} / ${pages} 页 · ${fmt(total)} 项</span>${button(type, '下一页', String(page + 1), '', page >= pages ? 'disabled' : '')}</div>`;
  }
  function filters() {
    return `<section class="iq-filter-panel"><div class="iq-toolbar"><label class="iq-search">${icon('search')}<input type="search" aria-label="搜索题库、题目或 ID" placeholder="${state.view === 'roadmap' ? '搜索当前路线中的专题、题目或 ID' : '输入专题名直达题库，如 MySQL、Java 基础、RAG'}" value="${esc(state.query)}" data-iq-search></label><label class="iq-status-label">状态<select aria-label="答案与验证状态" data-iq-status>${STATUS.map(([value, text]) => `<option value="${value}" ${value === state.status ? 'selected' : ''}>${text}</option>`).join('')}</select></label></div>${state.view === 'roadmap' ? '' : `<nav class="iq-filters" aria-label="题库分类"><span class="iq-filter-label">题库分类</span>${CATEGORIES.map(c => button('category', `${esc(categoryLabel(c))}<small>${c === '全部' ? catalog.banks.length : catalog.banks.filter(b => b.categories.includes(c)).length}</small>`, c, 'iq-filter', `aria-pressed="${state.category === c}"`)).join('')}</nav>`}</section>`;
  }
  function routeContext() {
    const route = routes.find(r => r.id === state.route) || routes[0];
    const stage = route.stages.find(s => s.id === state.stage) || route.stages[0];
    state.route = route.id; state.stage = stage.id;
    if (state.bank && !stage.banks.some(b => b.id === state.bank)) state.bank = '';
    return {route, stage};
  }
  function routeSelection() {
    const {stage} = routeContext();
    return select(catalog, {...state, category:'全部', ids:new Set(stage.ids), size:8});
  }
  function roadmap(host) {
    const {route, stage} = routeContext();
    const result = routeSelection();
    state.page = result.page;
    const matching = new Set(select(catalog, {query:state.query, status:state.status, ids:new Set(route.ids)}).all.map(q => q.id));
    host.innerHTML = `<nav class="iq-route-tabs" aria-label="复习方向">${routes.map(r => button('route', icon(r.icon) + ' ' + esc(r.name), r.id, 'iq-route-tab', `aria-pressed="${r.id === route.id}"`)).join('')}</nav><div class="iq-section-head"><h2>${esc(route.name)}</h2><span>${fmt(matching.size)} 道匹配 / ${fmt(route.counts.total)} 道路线题</span></div><p class="iq-subtitle">${esc(route.description)}</p><div class="iq-roadmap"><div class="iq-route-board"><ol class="iq-route-stages">${route.stages.map((s, i) => `<li>${button('stage', `<span class="iq-stage-number">${i + 1}</span><span class="iq-stage-copy"><strong>${esc(s.name)}</strong><span>${esc(s.goal)}</span><small>${s.banks.length} 个专题 · ${fmt(s.ids.filter(id => matching.has(id)).length)} 道匹配</small><small>${esc(s.banks.slice(0, 3).map(b => b.name).join(' · '))}${s.banks.length > 3 ? '…' : ''}</small></span>${icon('chevron-right')}`, s.id, 'iq-stage', `aria-pressed="${s.id === stage.id}"`)}</li>`).join('')}</ol><p class="iq-count-note">阶段顺序是复习建议，可自由跳学。按现有专题名称组织；综合题和未细分专题放在最后一站。同题可关联多个阶段，路线总数按 ID 去重。</p></div><section class="iq-route-detail" aria-label="阶段题目"><div class="iq-section-head"><h2>${esc(stage.name)}</h2><span>${fmt(result.total)} 道匹配</span></div><p class="iq-stage-goal"><strong>这一站要能讲清</strong><br>${esc(stage.goal)}</p><label class="iq-topic-label">专题<select data-iq-topic aria-label="阶段专题"><option value="" ${state.bank ? "" : "selected"}>全部 ${stage.banks.length} 个专题</option>${stage.banks.map(b => `<option value="${esc(b.id)}" ${state.bank === b.id ? 'selected' : ''}>${esc(b.name)}（${b.ids.length} 题）</option>`).join('')}</select></label><div class="iq-bank-counts">${stats(counts(result.all))}</div>${rows(result)}</section></div>`;
    api.icons(host);
  }
  function rows(result) {
    if (!result.total) return `<div class="iq-empty">没有符合条件的题目。${button('clear', '清除筛选')}</div>`;
    return `<div class="iq-questions">${result.items.map(q => button('question', `<span class="iq-question-id">${esc(q.id)}${q.priority ? '<small>' + q.priority + '</small>' : ''}</span><span class="iq-question-main"><strong>${esc(q.title)}</strong><small>${esc(q.bankIds.slice(0, 2).map(id => catalog.bankMap.get(id).name).join(' · '))}${q.bankIds.length > 2 ? ` 等 ${q.bankIds.length} 个题库` : ''}</small></span><span class="iq-badges">${badges(q)}</span>${icon('chevron-right')}`, q.id, 'iq-question')).join('')}</div>${pager('page', result.page, result.pages, result.total)}`;
  }
  function results() {
    const host = root.querySelector('.iq-results');
    if (!host || !catalog) return;
    if (state.view === 'roadmap') { roadmap(host); return; }
    const browse = browseBanks(catalog, {...state, page:state.bankPage});
    const result = select(catalog, {...state, bank: state.view === 'bank' ? state.bank : '', ids:state.view === 'home' && browse.mode === 'topic' ? browse.ids : null});
    state.page = result.page;
    if (state.view !== 'home') {
      const bank = catalog.bankMap.get(state.bank);
      host.innerHTML = `<div class="iq-section-head"><h2>${esc(state.view === 'bank' ? bank?.name || '题库已移除' : '全部题目')}</h2><span>${fmt(result.total)} 道匹配</span></div>${rows(result)}`;
    } else {
      state.bankPage = browse.page;
      host.innerHTML = `<div class="iq-section-head"><h2>${state.category === '全部' ? '全部专题' : esc(categoryLabel(state.category)) + '题库'}</h2><span>${browse.total} 个专题 · 每页 60 个${browse.mode ? browse.mode === 'topic' ? ' · 专题名称匹配' : ' · 题目匹配' : ''}</span>${button('all', '查看题目列表 →', '', 'iq-link')}</div><div class="iq-pager-top">${pager('bank-page', browse.page, browse.pages, browse.total)}</div><div class="iq-bank-grid">${browse.items.map(bank => {
        const c = counts(bank.ids.filter(id => browse.matches.has(id)).map(id => catalog.byId.get(id)));
        const [bankIcon, tone] = bankVisual(bank);
        return button('bank', `<span class="iq-bank-top"><span class="iq-bank-icon">${icon(bankIcon)}</span><span class="iq-bank-title"><strong>${esc(bank.name)}</strong><small>${bank.kind === 'original' ? '个人场景与补充练习' : esc(bank.categories.map(categoryLabel).join(' · '))}</small></span>${icon('chevron-right')}</span><span class="iq-bank-counts"><b>${fmt(c.total)} 题</b><span>${fmt(c.answered)} 已有解析</span><span>${fmt(c.collected)} 仅收录</span></span>`, bank.id, 'iq-bank', `data-tone="${tone}" title="${esc(bank.name)}"`);
      }).join('') || `<div class="iq-empty">没有匹配的专题。${button('clear', '清除筛选')}</div>`}</div>${pager('bank-page', browse.page, browse.pages, browse.total)}${state.query.trim() ? `<section class="iq-search-results"><div class="iq-section-head"><h2>匹配题目</h2><span>${fmt(result.total)} 道 · 按 ID 去重</span></div>${rows(result)}</section>` : ''}`;
    }
    api.icons(host);
  }
  function shell() {
    api.disposeMarkdown();
    root.dataset.iqView = state.view;
    const inRoute = state.view === 'roadmap' || (state.view === 'question' && state.previous === 'roadmap');
    root.innerHTML = `<header class="iq-chrome"><span class="iq-brand">${icon('notebook-tabs')} 人生地图</span><span>学习 / 面试准备</span>${button('workbench', '返回工作台', '', 'iq-link')}${button('refresh', icon('refresh-cw') + ' 刷新题库', '', 'iq-link')}</header><div class="iq-layout"><aside class="iq-sidebar"><span class="iq-side-label">面试复习</span>${button('roadmap', icon('route') + ' 技术路线图', '', inRoute ? 'iq-current' : '')}${button('home', icon('library') + ' 题库广场', '', inRoute ? '' : 'iq-current')}<p class="iq-side-tip">按分类，找专题。<br>从一道题开始复习。</p>${button('overview', '原题库总览 →', '', 'iq-link')}<p class="iq-side-bottom">${icon('files')} 本地笔记 · 随时查阅</p></aside><main class="iq-main"><div class="iq-feedback" role="alert" hidden></div><div class="iq-content"></div></main></div>`;
    api.icons(root);
  }
  async function render() {
    const token = ++revision;
    if (disposed || !catalog) return;
    shell();
    const content = root.querySelector('.iq-content');
    if (state.view === 'question') {
      const q = catalog.byId.get(state.question);
      if (!q) { state.view = state.previous; return render(); }
      content.innerHTML = `<div class="iq-section-head">${button('back', '← 返回题目', '', 'iq-link')}<span>${esc(q.id)}${q.alias ? ' · ' + esc(q.alias) : ''}</span></div><div class="iq-reader-heading"><div class="iq-badges">${badges(q)}</div><h1>${esc(q.title)}</h1><p>${esc(q.bankIds.map(id => catalog.bankMap.get(id).name).join(' · '))}</p><div class="iq-reader-actions">${button('original', q.hasAnswer ? '打开原笔记' : '打开题名记录', q.id)}${q.sourceUrl ? `<a class="iq-button" href="${esc(q.sourceUrl)}" target="_blank" rel="noopener noreferrer">原站题目 ↗</a>` : ''}</div></div>${q.hasAnswer ? `<p class="iq-verification">${q.partial ? '原笔记有局部验证记录，仍需完成其余演练；这不代表完整链路已验证。' : '已有解析不等于已掌握或已实测。请按文末方法演练，并补充自己的证据。'}</p><nav class="iq-chapters" aria-label="七项答案导航">${READER_SECTIONS.map((name, i) => button('chapter', `<small>0${i + 1}</small> ${name}`, String(i), '', 'disabled')).join('')}</nav><p class="iq-reader-hint"></p><article class="iq-reader markdown-rendered" aria-label="题目原文解析"><p>正在读取原笔记……</p></article>` : '<div class="iq-empty"><h2>本题仅收录题名</h2><p>尚未找到本地解析。可以打开题名记录查看来源；当前不展示占位答案，也不计入已有解析。</p></div>'}`;
      api.icons(content);
      if (state.previous === 'roadmap') {
        const {route, stage} = routeContext();
        const sequence = routeSelection().all, index = sequence.findIndex(item => item.id === q.id);
        content.querySelector('[data-iq="back"]').textContent = '← 返回技术路线';
        const navigation = document.createElement('nav');
        navigation.className = 'iq-reader-route'; navigation.setAttribute('aria-label', '路线内题目导航');
        navigation.innerHTML = `<span>${esc(route.name)} / ${esc(stage.name)}${state.bank ? ' / ' + esc(catalog.bankMap.get(state.bank)?.name) : ''}</span>${button('route-question', '← 上一题', sequence[index - 1]?.id || '', '', index <= 0 ? 'disabled' : '')}${button('route-question', '下一题 →', sequence[index + 1]?.id || '', '', index < 0 || index >= sequence.length - 1 ? 'disabled' : '')}`;
        content.querySelector('.iq-reader-heading').before(navigation);
      }
      if (q.hasAnswer) {
        try {
          const body = await api.readAnswer(q);
          if (disposed || token !== revision) return;
          const reader = content.querySelector('.iq-reader');
          reader.textContent = '';
          await api.renderMarkdown(body, reader, q.answerPath);
          if (disposed || token !== revision) return;
          const hs = [...reader.querySelectorAll('h1,h2,h3,h4,h5,h6')];
          let missing = false;
          content.querySelectorAll('[data-iq="chapter"]').forEach((b, i) => {
            const target = hs.find(h => matchesSection[i].test(h.textContent.trim())) || (i === 5 ? reader.querySelector('.mermaid, pre:has(code.language-mermaid)') : null);
            if (target) { target.dataset.iqChapter = String(i); b.disabled = false; }
            else { missing = true; b.title = i === 0 ? '本题尚未补充面试回答' : '原文未单列该项标题，请阅读全文中的相关内容'; }
          });
          content.querySelector('.iq-reader-hint').textContent = missing ? '原有小标题和顺序完整保留；未单列的项请在全文中阅读。' : '点击七项导航定位正文；原文、代码与图解均保留。';
        } catch (e) { if (token === revision) { content.querySelector('.iq-reader').textContent = '解析读取失败，请刷新题库重试。'; report(e); } }
      }
    } else {
      const isRoute = state.view === 'roadmap';
      content.innerHTML = `<nav class="iq-view-tabs" aria-label="面试复习入口">${button('roadmap', '技术路线图', '', '', `aria-pressed="${isRoute}"`)}${button('home', '题库广场', '', '', `aria-pressed="${!isRoute}"`)}</nav>${state.view === 'bank' || state.view === 'list' ? button('home', '← 返回题库广场', '', 'iq-link') : ''}<div class="iq-overview"><div><div class="iq-eyebrow">${isRoute ? 'LEARNING PATH' : 'QUESTION BANK'}</div><h1>${isRoute ? '先选方向，再逐层练透。' : '题库广场'}</h1><p class="iq-subtitle">${isRoute ? '选择阶段，循序渐进。' : '按面试鸭分类查找专题，点击卡片开始复习。'}</p></div><div class="iq-inventory">${stats(catalog.counts)}<span><b>${catalog.banks.length}</b> 个专题</span></div></div><details class="iq-summary-note"><summary>数据与状态说明</summary><p>${fmt(catalog.sourceCount)} 个来源 ID + ${fmt(catalog.originalCount)} 道原有题；跨体系相近题保留各自编号。${fmt(catalog.counts.pending)} 道解析仍待完整验证，其中 ${fmt(catalog.counts.partial)} 道有局部记录。</p><p>仅收录：已有题名，暂无本地解析。已有解析：可阅读原文。待验证：尚需个人演练与完整验证，可与已有解析同时出现，不代表已掌握。</p></details>${filters()}<div class="iq-results" aria-live="polite"></div>${catalog.warnings.length ? `<details class="iq-warnings"><summary>发现 ${catalog.warnings.length} 项目录问题</summary>${catalog.warnings.map(w => `<p>${esc(w.message)} · ${esc(w.path)}</p>`).join('')}</details>` : ''}`;
      api.icons(content); results();
    }
  }
  async function refresh() {
    if (disposed || busy) return;
    busy = true;
    const token = ++revision;
    const refreshButton = root.querySelector('[data-iq="refresh"]');
    if (refreshButton) refreshButton.disabled = true;
    if (!catalog) root.innerHTML = '<div class="iq-loading" role="status">正在读取本地题库与答案状态……</div>';
    try {
      const next = await api.load();
      if (disposed) return;
      catalog = next;
      routes = buildRoadmaps(catalog);
      if (token === revision) await render();
    } catch (e) {
      if (!disposed) {
        root.innerHTML = `<div class="iq-loading" role="alert"><h2>题库暂时无法加载</h2><p>${esc(e.message)}</p>${button('refresh', '重试读取')}</div>`;
        api.error(e);
      }
    } finally { busy = false; const b = root.querySelector('[data-iq="refresh"]'); if (b) b.disabled = false; }
  }
  async function navigate(view) { state.view = view; await render(); api.scrollTop(); }
  cleanup.push(on('click', async event => {
    const b = event.target.closest('[data-iq]');
    if (!b || b.disabled || disposed) return;
    const {iq: action, value} = b.dataset;
    try {
      if (action === 'refresh') return refresh();
      if (!catalog) return;
      if (action === 'workbench') return await api.workbench();
      if (action === 'overview') return await api.open(ROOT + '/README.md');
      if (action === 'roadmap') { state.bank = ''; state.page = 1; return await navigate('roadmap'); }
      if (action === 'route') { state.route = value; state.stage = ''; state.bank = ''; state.page = 1; results(); return; }
      if (action === 'stage') { state.stage = value; state.bank = ''; state.page = 1; results(); return; }
      if (action === 'route-question') { state.question = value; return await navigate('question'); }
      if (action === 'home') { state.bank = ''; state.page = 1; return await navigate('home'); }
      if (action === 'all') { state.bank = ''; state.page = 1; return await navigate('list'); }
      if (action === 'bank') { state.bank = value; state.page = 1; return await navigate('bank'); }
      if (action === 'question') { state.previous = state.view; state.question = value; return await navigate('question'); }
      if (action === 'back') return await navigate(state.previous);
      if (action === 'original') {
        const q = catalog.byId.get(value);
        if (q) await api.open(q.hasAnswer ? q.answerPath : q.catalogPath, q.hasAnswer ? q.answerHeading : q.catalogHeading);
        return;
      }
      if (action === 'chapter') { root.querySelector(`[data-iq-chapter="${value}"]`)?.scrollIntoView({block:'start'}); return; }
      if (action === 'category') {
        state.category = value; state.page = state.bankPage = 1;
        if (state.view === 'bank') { state.bank = ''; return await navigate('home'); }
        root.querySelectorAll('[data-iq="category"]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.value === value)));
      }
      if (action === 'clear') {
        state.query = state.status = ''; state.category = '全部'; state.page = state.bankPage = 1;
        if (state.view === 'roadmap') state.bank = '';
        return await render();
      }
      if (action === 'page') state.page = Number(value);
      if (action === 'bank-page') state.bankPage = Number(value);
      results();
      if (action === 'page' || action === 'bank-page') root.querySelector(action === 'page' ? '.iq-questions' : '.iq-bank-grid')?.scrollIntoView({block:'start'});
    } catch (e) { report(e); }
  }));
  function updateSearch(input) {
    state.query = input.value; state.page = state.bankPage = 1;
    clearTimeout(searchTimer); searchTimer = setTimeout(results, 120);
  }
  cleanup.push(on('compositionstart', e => { if (e.target.matches('[data-iq-search]')) composing = true; }));
  cleanup.push(on('compositionend', e => { if (e.target.matches('[data-iq-search]')) { composing = false; updateSearch(e.target); } }));
  cleanup.push(on('input', e => { if (e.target.matches('[data-iq-search]') && !composing && !e.isComposing) updateSearch(e.target); }));
  cleanup.push(on('change', e => {
    if (e.target.matches('[data-iq-status]')) { state.status = e.target.value; state.page = state.bankPage = 1; results(); }
    if (e.target.matches('[data-iq-topic]')) { state.bank = e.target.value; state.page = 1; results(); }
  }));
  refresh();
  return {refresh, show(view) {
    state.view = view === 'home' ? 'home' : 'roadmap'; state.bank = ''; state.page = 1;
    if (catalog) return navigate(state.view);
  }, dispose() { disposed = true; revision++; clearTimeout(searchTimer); cleanup.forEach(fn => fn()); api.disposeMarkdown(); }};
};
