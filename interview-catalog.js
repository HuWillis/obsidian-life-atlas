'use strict';

// Read-only projection of the vault. IDs and Markdown remain authoritative.
const ROOT = '30 学习/02 软件工程/Java面试准备';
const SOURCE = ROOT + '/面试鸭专题';
const SECTIONS = ['问题与考察点', '原理与问题剖析', '具体例子与推演', '方案与代价', '图解', '追问与验证'];
const READER_SECTIONS = ['面试回答', ...SECTIONS];
const CATEGORIES = ['全部', 'Java', 'AI', '后端', '全栈前端', '原创专题'];
// Display order from the supplied Mianshiya reference. Membership always comes
// from each local source bank; this never reclassifies or merges topics.
const SOURCE_ORDER = {
  Java: `1860871861809897474 1983888023644901377 1787463103423897602 1788408712975282177
    1789249312885223425 1789931432793948162 1791003439968264194 1791375592078610434
    1906189461556076546 1790683494127804418 1797452903309508610 1797453053310402561
    1790684063773007874 1790948499480616961 1795650093939204097 1795650132375805954
    1801255316257841153 1850081848441466881 1850081899830079490 1801559627969929217
    1837027669393338369 1804354610222800897 1801424748099739650 1805423815382736897
    1804410872994144257 1824363422328864769 1802628413930151938 1802629262509154306
    1770997945668218882 1772191404424998914 1772444922159407105 1772936455744741378
    1773267946995539969 1773293162043891714 1772506770216951810 1877196240340193282
    1776477775448772610 1772565012490067970 1812067352871829505 1812067408974839809
    1812067560819048449 1801127500832907266 1813047072704741378 1813047122807881729
    1813047253254930434 1813047306893705217 1814979740549779457 1814979506750275585
    1815649049726590977 1815649098609254402 1815649161437683714 1815649222576103426
    1815649344208674817 1828256616509071362 1828313560884174849 1828348675744063489
    1828410961611448321 1861251025897447425 1853990688403431426 1853650122528464898
    1855869583108644865 1861311003874222081 1863475976373452801 1861296382413037569
    1861290961480638466 1966390294162153473`,
  全栈前端: `1860931478862618626 1810644197003362306 1810644318667538433 1810644471159848962
    1810644716832817154 1906189461556076546 1817900864917000193 1817900465338241026
    1843955995837042689 1846179720813404162 1846179823896813569 1846180235148320769
    1820434920244424705 1810644905160396801 1831174767836995585 1831175125723631618
    1810644420521152513 1824748303969992706 1824748170947006466 1831174878121283585
    1810644667913785345 1817900926871064578 1817900573026996225 1801559627969929217
    1817900981241827329 1817901056433115138 1817901329041903618 1818115209181564929
    1817900635140444161 1817900696662495234 1817900752874557442 1991430519371333634
    1991432604456321025 1991432457391439874 1991432024413437953 1991432751865135105
    1991432252206088193 1991432980119158785 1812069049773981698`,
  AI: `2052284728362414082 1906189461556076546 2082027801073975298 1821834636175642625
    1810643851299573761 1810644002890973185 1821834656568348674 1821834668446617601
    1821834679154675713 1821834686117220353 1821834688998707201 1821834692534505473
    1815649049726590977 1815649098609254402 1815649161437683714 1815649222576103426
    1815649344208674817 1790948499480616961 1810643768400019458 1991427331415080961
    1991427562177298434 1991427961462456322 2052284728559546369 2052284728718929922`
};
const SOURCE_RANK = Object.fromEntries(Object.entries(SOURCE_ORDER).map(([key, ids]) =>
  [key, new Map(ids.trim().split(/\s+/).map((id, index) => ['B' + id, index]))]));
const PARTIAL = new Set(['isolated_behavior_checked', 'partial_local_experiment', 'isolated_recovery_checks', 'isolated_contract_checks', 'isolated_log_script_checks', 'isolated_clone_switch_checks', 'partial_socketpair_experiment']);

function document(text, parseYaml = JSON.parse) {
  const normalized = text.replace(/\r\n/g, '\n');
  const front = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  const meta = front ? parseYaml(front[1]) : {};
  if (meta != null && (typeof meta !== 'object' || Array.isArray(meta))) throw new Error('笔记属性必须是对象');
  return {meta: meta || {}, body: front ? normalized.slice(front[0].length) : normalized};
}

// Heading-like lines inside examples must never introduce phantom questions.
function headings(text) {
  let offset = 0, fence = null;
  const result = [];
  for (const line of text.split('\n')) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !line.slice(marker[0].length).trim()) fence = null;
    } else if (!fence) {
      const h = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
      if (h) result.push({level: h[1].length, text: h[2], start: offset, end: offset + line.length});
    }
    offset += line.length + 1;
  }
  return result;
}

function questionBlocks(body, pattern) {
  const hs = headings(body).filter(h => h.level === 2);
  return hs.flatMap((h, i) => {
    const match = h.text.match(pattern);
    return match ? [{id: match[1], title: h.text, text: body.slice(h.end + 1, hs[i + 1]?.start ?? body.length).trim()}] : [];
  });
}

function contentPresent(body) {
  return !!body.replace(/<!--[\s\S]*?-->/g, '').replace(/^#{1,6}\s.*$/gm, '').replace(/\s/g, '');
}

function answerInfo(body, meta) {
  const hs = headings(body);
  const sections = SECTIONS.map(name => {
    const start = hs.findIndex(h => h.text === name);
    if (start < 0) return null;
    const h = hs[start];
    const end = hs.slice(start + 1).find(next => next.level <= h.level)?.start ?? body.length;
    return {name, text: body.slice(h.end + 1, end).trim()};
  });
  const hasAnswer = sections.some(s => s && contentPresent(s.text)) || (hs.some(h => /问题剖析|追问|验证/.test(h.text)) && contentPresent(body));
  const verification = String(meta.verification_status || meta['验证状态'] || '未记录实操验证');
  return {
    hasAnswer, verification,
    // File presence, syntax checks and isolated experiments never establish full validation.
    pending: hasAnswer,
    partial: PARTIAL.has(meta.verification_status) || /本轮已执行的局部验证/.test(body),
    sixSections: sections.every(s => s && contentPresent(s.text)),
    sections,
  };
}

function relevant(path) {
  return path.startsWith(ROOT + '/') && path.endsWith('.md') && (
    path.startsWith(SOURCE + '/题目目录/') || path.startsWith(SOURCE + '/题库目录/') ||
    /^M\d+\.md$/.test(path.slice(path.lastIndexOf('/') + 1)) && path.startsWith(SOURCE + '/答案/') ||
    path === SOURCE + '/01 后端场景核心设计解析.md' ||
    !path.slice(ROOT.length + 1).includes('/')
  );
}

function buildCatalog(files, parseYaml = JSON.parse) {
  const docs = new Map(files.filter(f => relevant(f.path)).map(f => {
    try { return [f.path, document(f.text, parseYaml)]; }
    catch (e) { throw new Error(f.path + '：' + e.message); }
  }));
  const questions = new Map(), banks = [], warnings = [];
  function add(q) {
    if (questions.has(q.id)) throw new Error('重复题目 ID：' + q.id + '；请先检查原目录，未合并覆盖');
    questions.set(q.id, {...q, bankIds: [], categories: [], hasAnswer: false, pending: false, partial: false});
  }
  for (const [path, doc] of docs) {
    if (path.startsWith(SOURCE + '/题目目录/')) {
      for (const block of questionBlocks(doc.body, /^(M\d+)$/)) {
        const title = block.text.match(/^\*\*(.+?)\*\*\s*$/m)?.[1];
        if (!title) throw new Error(block.id + ' 缺少题名');
        add({id: block.id, title, kind: 'source', catalogPath: path, catalogHeading: block.id,
          sourceUrl: block.text.match(/\[原题\]\((https:\/\/www\.mianshiya\.com\/[^)]+)\)/)?.[1] || ''});
      }
    } else if (!path.slice(ROOT.length + 1).includes('/')) {
      const blocks = questionBlocks(doc.body, /^(Q\d+)\b/);
      if (!blocks.length) continue;
      const id = 'original:' + path;
      const name = path.split('/').pop().replace(/^\d+\s*/, '').replace(/\.md$/, '');
      const bank = {id, name, categories: ['原创专题'], path, ids: [], kind: 'original'};
      banks.push(bank);
      for (const block of blocks) {
        add({id: block.id, title: block.title.replace(/^Q\d+\s+(?:P\d\s+)?/, ''), kind: 'original',
          priority: block.title.match(/\bP\d\b/)?.[0] || '', catalogPath: path, catalogHeading: block.title});
        bank.ids.push(block.id);
        Object.assign(questions.get(block.id), answerInfo(block.text, doc.meta), {answerPath: path, answerHeading: block.title});
      }
    }
  }
  for (const [path, doc] of docs) {
    if (!path.startsWith(SOURCE + '/题库目录/')) continue;
    const id = path.split('/').pop().match(/^(B\d+)/)?.[1];
    if (!id) continue;
    const name = doc.meta.title?.replace(/\s*·\s*题目目录$/, '') || path.split('/').pop().replace(/^B\d+\s*/, '').replace(/\.md$/, '');
    const categories = (doc.body.match(/来源分类：(.*?)。/)?.[1] || '').split('、').filter(Boolean);
    const ids = [...new Set([...doc.body.matchAll(/\[\[[^\]\n]+#(M\d+)\|/g)].map(m => m[1]))];
    for (const qid of ids) if (!questions.has(qid)) warnings.push({path, message: '题名记录不存在：' + qid});
    banks.push({id, name, path, categories, ids: ids.filter(qid => questions.has(qid)), kind: 'source'});
  }
  for (const [path, doc] of docs) {
    if (!path.startsWith(SOURCE + '/答案/')) continue;
    const id = path.split('/').pop().replace(/\.md$/, '');
    const q = questions.get(id);
    if (!q) { warnings.push({path, message: '答案 ID 未出现在题名目录：' + id}); continue; }
    if (doc.meta.source_question_id && 'M' + doc.meta.source_question_id !== id) throw new Error(path + '：来源 ID 与文件名不一致');
    Object.assign(q, answerInfo(doc.body, doc.meta), {answerPath: path, answerHeading: ''});
  }
  // The 20 MS scenario explanations map back to source IDs, not 20 new questions.
  const scenarioPath = SOURCE + '/01 后端场景核心设计解析.md';
  const scenario = docs.get(scenarioPath);
  if (scenario) for (const block of questionBlocks(scenario.body, /^(MS场景\d+)\b/)) {
    const id = block.text.match(/source ID\s*`(\d+)`/)?.[1];
    const q = questions.get('M' + id);
    if (!q) { warnings.push({path: scenarioPath, message: '场景解析缺少对应来源题：' + block.id}); continue; }
    q.alias = block.id;
    if (!q.hasAnswer) Object.assign(q, answerInfo(block.text, scenario.meta), {answerPath: scenarioPath, answerHeading: block.title});
  }
  for (const bank of banks) {
    for (const id of bank.ids) {
      const q = questions.get(id);
      q.bankIds.push(bank.id);
      q.categories = [...new Set([...q.categories, ...bank.categories])];
    }
    bank.counts = counts(bank.ids.map(id => questions.get(id)));
  }
  const bankMap = new Map(banks.map(b => [b.id, b]));
  for (const q of questions.values()) {
    q.search = [q.id, q.alias, q.title, ...q.bankIds.map(id => bankMap.get(id).name)].join(' ').normalize('NFKC').toLowerCase();
    if (!q.bankIds.length) warnings.push({path: q.catalogPath, message: q.id + ' 暂无题库归属，可在全部题目中检索'});
  }
  banks.sort((a, b) => a.kind === b.kind ? a.path.localeCompare(b.path, 'zh-CN', {numeric: true}) : a.kind === 'original' ? -1 : 1);
  const rows = [...questions.values()];
  return {questions: rows, byId: questions, banks, bankMap, warnings, counts: counts(rows), sourceCount: rows.filter(q => q.kind === 'source').length, originalCount: rows.filter(q => q.kind === 'original').length};
}

function counts(rows) {
  return {total: rows.length, answered: rows.filter(q => q.hasAnswer).length, collected: rows.filter(q => !q.hasAnswer).length, pending: rows.filter(q => q.pending).length, partial: rows.filter(q => q.partial).length};
}

function select(catalog, {query = '', category = '全部', status = '', bank = '', ids = null, page = 1, size = 30} = {}) {
  const words = query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const all = catalog.questions.filter(q => (!ids || ids.has(q.id)) && (!bank || q.bankIds.includes(bank)) &&
    (category === '全部' || q.categories.includes(category)) &&
    (status !== 'collected' || !q.hasAnswer) && (status !== 'answered' || q.hasAnswer) &&
    (status !== 'pending' || q.pending) && (status !== 'partial' || q.partial) && words.every(w => q.search.includes(w)));
  const pages = Math.max(1, Math.ceil(all.length / size));
  page = Math.max(1, Math.min(pages, Number(page) || 1));
  return {all, items: all.slice((page - 1) * size, page * size), total: all.length, page, pages};
}

function browseBanks(catalog, {query = '', category = '全部', status = '', page = 1} = {}) {
  const words = query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = new Set(select(catalog, {query, category, status}).all.map(q => q.id));
  const candidates = catalog.banks.filter(b => (category === '全部' || b.categories.includes(category)) && b.ids.some(id => matches.has(id)));
  const named = words.length ? candidates.filter(b => words.every(w => b.name.normalize('NFKC').toLowerCase().includes(w))) : [];
  const exact = named.filter(b => b.name.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ') === words.join(' '));
  // Searching “Java 基础” should lead to that topic, not every anthology that
  // shares a question with it. If no topic name matches, search question content.
  const banks = exact.length ? exact : named.length ? named : candidates;
  const rank = SOURCE_RANK[category] || SOURCE_RANK.Java;
  const selected = banks.slice().sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'source' ? -1 : 1;
    if (a.kind === 'source') {
      const order = (rank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.id) ?? Number.MAX_SAFE_INTEGER);
      if (order) return order;
    }
    return a.path.localeCompare(b.path, 'zh-CN', {numeric:true});
  });
  const pages = Math.max(1, Math.ceil(selected.length / 60));
  page = Math.max(1, Math.min(pages, Number(page) || 1));
  return {items:selected.slice((page - 1) * 60, page * 60), total:selected.length, page, pages,
    ids:new Set(selected.flatMap(b => b.ids.filter(id => matches.has(id)))), matches,
    mode:words.length ? named.length ? 'topic' : 'question' : ''};
}

function answerBody(doc, heading = '') {
  if (!heading) return doc.body.replace(/^# [^\n]*\n/, '').trim();
  const hs = headings(doc.body), i = hs.findIndex(h => h.text === heading && h.level === 2);
  if (i < 0) throw new Error('原题标题已更改，请刷新题库后重试');
  return doc.body.slice(hs[i].end + 1, hs.slice(i + 1).find(h => h.level <= 2)?.start ?? doc.body.length).trim();
}

class InterviewCatalog {
  constructor(io, parseYaml = JSON.parse) { this.io = io; this.parseYaml = parseYaml; this.cache = new Map(); this.generation = 0; }
  invalidate(path) { this.generation++; this.signature = ''; if (path) this.cache.delete(path); }
  async load() {
    if (this.inflight) return this.inflight;
    const task = (async () => {
      let result, generation;
      do { generation = this.generation; result = await this.read(); } while (generation !== this.generation);
      return result;
    })();
    this.inflight = task;
    try { return await task; } finally { if (this.inflight === task) this.inflight = null; }
  }
  async read() {
    const generation = this.generation;
    const files = (await this.io.list()).filter(f => relevant(f.path)).sort((a, b) => a.path.localeCompare(b.path));
    const signature = files.map(f => f.path + ':' + f.mtime + ':' + f.size).join('\n');
    if (this.catalog && signature === this.signature) return this.catalog;
    const live = new Set(files.map(f => f.path));
    for (const path of this.cache.keys()) if (!live.has(path)) this.cache.delete(path);
    let cursor = 0;
    await Promise.all(Array.from({length: Math.min(8, files.length)}, async () => {
      while (cursor < files.length) {
        const file = files[cursor++], cached = this.cache.get(file.path);
        if (!cached || cached.mtime !== file.mtime || cached.size !== file.size) {
          this.cache.set(file.path, {...file, text: await this.io.read(file.path)});
        }
      }
    }));
    const catalog = buildCatalog(files.map(f => this.cache.get(f.path)), this.parseYaml);
    if (generation === this.generation) { this.catalog = catalog; this.signature = signature; }
    return catalog;
  }
  async readAnswer(q) {
    if (!q.hasAnswer || !q.answerPath) throw new Error('本题仅收录题名，尚无本地解析');
    return answerBody(document(await this.io.read(q.answerPath), this.parseYaml), q.answerHeading);
  }
}

module.exports = {ROOT, SOURCE, SECTIONS, READER_SECTIONS, CATEGORIES, browseBanks, document, headings, questionBlocks, answerInfo, answerBody, buildCatalog, counts, select, relevant, InterviewCatalog};
