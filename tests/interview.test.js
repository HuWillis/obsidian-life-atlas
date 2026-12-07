'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {ROOT, SOURCE, SECTIONS, buildCatalog, browseBanks, select, answerBody, document, headings, InterviewCatalog} = require('../interview-catalog');
const catalogPath = SOURCE + '/题目目录/Java题目 001.md';
const answerPath = SOURCE + '/答案/M100.md';
const originalPath = ROOT + '/06 商城与一致性场景.md';
const wrap = (body, meta = {}) => '---\n' + JSON.stringify(meta) + '\n---\n' + body;
const answer = status => ({path: answerPath, text: wrap('# 并发问题\n\n' + SECTIONS.map((s, i) => '## ' + s + '\n\n' + (i === 4 ? '```mermaid\nflowchart LR\nA-->B\n```' : '教学内容 ' + i)).join('\n\n'), {source_question_id:'100', answer_status:'draft', verification_status:status})});
function fixture() {
  return [
    {path:catalogPath, text:'## M100\n\n**如何限制并发退款？**\n\n## M101\n\n**没有解析的题？**\n\n## M102\n\n**来源场景题？**'},
    {path:SOURCE + '/题库目录/B1 Java.md', text:'# Java · 题目目录\n\n来源分类：Java、后端。\n\n[[x#M100|退款]]\n[[x#M100|重复归属]]\n[[x#M101|题名]]\n[[x#M102|场景]]'},
    {path:SOURCE + '/题库目录/B2 后端.md', text:'# 后端 · 题目目录\n\n来源分类：后端。\n\n[[x#M100|退款]]'},
    {path:originalPath, text:'## Q61 P0 重复下单\n\n### 面试题\n\n三个请求同时到达。\n\n### 问题剖析\n\n唯一约束。\n\n### 追问与验证\n\n待演练。\n\n```md\n## Q999 不是真题\n```\n\n## Q62 P0 第二题\n\n### 问题剖析\n\n原理。'},
    {path:SOURCE + '/01 后端场景核心设计解析.md', text:'## MS场景001 原有解析\n\nsource ID `102`\n\n### 问题与考察点\n\n明确业务约束。\n\n### 追问与验证\n\n待演练。'},
    answer('isolated_contract_checks')
  ];
}

test('跨库同 ID 只计一次，MS 解析映射来源题，编号与原文定位保留', () => {
  const c = buildCatalog(fixture());
  assert.equal(c.questions.length, 5);
  assert.equal(c.sourceCount, 3); assert.equal(c.originalCount, 2);
  assert.deepEqual(c.byId.get('M100').bankIds, ['B1','B2']);
  assert.equal(c.byId.get('M102').alias, 'MS场景001');
  assert.equal(c.byId.get('M102').hasAnswer, true);
  assert.equal(c.byId.get('Q61').answerHeading, 'Q61 P0 重复下单');
  assert.equal(c.byId.has('Q999'), false);
  assert.equal(c.warnings.length, 0);
});

test('无答案链接也读取实际文件；draft 和局部验证不能当成完整验证', () => {
  const c = buildCatalog(fixture()), q = c.byId.get('M100');
  assert.equal(q.hasAnswer, true); assert.equal(q.partial, true); assert.equal(q.pending, true);
  assert.equal(q.sixSections, true);
  assert.equal(c.byId.get('M101').hasAnswer, false);
  assert.equal(c.byId.get('M101').pending, false);
  const syntax = buildCatalog([...fixture().slice(0,-1),answer('syntax_only')]).byId.get('M100');
  assert.equal(syntax.pending, true); assert.equal(syntax.partial, false);
  const empty = buildCatalog([...fixture().slice(0,-1),{path:answerPath,text:wrap(SECTIONS.map(s=>'## '+s+'\n').join('\n'))}]);
  assert.equal(empty.byId.get('M100').hasAnswer, false);
});

test('单独的口述段落不能冒充完整解析或实操验证', () => {
  const files=fixture().filter(f=>f.path!==answerPath);
  files.push({path:answerPath,text:wrap('## 面试回答\n\n先核对业务约束。')});
  const q=buildCatalog(files).byId.get('M100');
  assert.equal(q.hasAnswer,false);
  assert.equal(q.sixSections,false);
  assert.equal(q.partial,false);
});

test('阅读器优先定位口述回答，兼容旧六项解析和仅题名记录', async t => {
  const {parseHTML}=require('linkedom');
  const mount=require('../interview-ui');
  const {document:dom,window}=parseHTML('<html><body><div class="iq-app"></div></body></html>');
  const previous=global.document;global.document=dom;
  t.after(()=>{global.document=previous;});
  const root=dom.querySelector('.iq-app'),errors=[];
  let spoken=true,lastTarget='';
  window.HTMLElement.prototype.scrollIntoView=function(){lastTarget=this.textContent;};
  const content=()=> (spoken?'## 面试回答\n\n先说明退款额度与并发条件。\n\n':'')+answerBody(document(answer('method_only').text));
  const ui=mount(root,{
    load:async()=>buildCatalog(fixture()),readAnswer:async()=>content(),
    renderMarkdown:async(text,el)=>{
      for(const h of headings(text)){const node=dom.createElement('h'+h.level);node.textContent=h.text;el.append(node);}
    },
    disposeMarkdown(){},scrollTop(){},icons(){},error:e=>errors.push(e),open:async()=>{}
  });
  t.after(()=>ui.dispose());
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  async function click(selector){const el=root.querySelector(selector);assert.ok(el,selector);el.dispatchEvent(new window.Event('click',{bubbles:true}));await settle();}
  await settle();await ui.show('home');await click('[data-iq="all"]');await click('[data-iq="question"][data-value="M100"]');
  let buttons=[...root.querySelectorAll('[data-iq="chapter"]')];
  assert.equal(buttons.length,7);assert.ok(buttons.every(b=>!b.disabled));
  await click('[data-iq="chapter"][data-value="0"]');assert.equal(lastTarget,'面试回答');
  await click('[data-iq="chapter"][data-value="5"]');assert.equal(lastTarget,'图解');
  await click('[data-iq="chapter"][data-value="6"]');assert.equal(lastTarget,'追问与验证');
  spoken=false;await click('[data-iq="back"]');await click('[data-iq="question"][data-value="M100"]');
  buttons=[...root.querySelectorAll('[data-iq="chapter"]')];
  assert.equal(buttons[0].disabled,true);assert.ok(buttons.slice(1).every(b=>!b.disabled));
  assert.match(buttons[0].title,/尚未补充面试回答/);
  await click('[data-iq="back"]');await click('[data-iq="question"][data-value="M101"]');
  assert.equal(root.querySelector('.iq-reader'),null);assert.match(root.textContent,/本题仅收录题名/);
  assert.deepEqual(errors,[]);
});

test('按分类、答案状态、题名、来源库和 ID 搜索，分页边界可回退', () => {
  const c = buildCatalog(fixture());
  assert.equal(select(c,{query:'M100'}).total,1);
  assert.equal(select(c,{query:'ｍ１００'}).total,1);
  assert.equal(select(c,{query:'Java 退款',category:'Java'}).total,1);
  assert.equal(select(c,{query:'MS场景001'}).items[0].id,'M102');
  assert.deepEqual(select(c,{status:'collected'}).items.map(q=>q.id),['M101']);
  assert.equal(select(c,{status:'pending'}).total,4);
  assert.equal(select(c,{category:'AI'}).total,0);
  assert.equal(select(c,{page:999,size:2}).page,3);
  assert.equal(select(c,{query:'does-not-exist',page:999}).page,1);
});

test('重复 ID 与错误元数据失败可见，缺失题名归属有明确诊断', () => {
  assert.throws(()=>buildCatalog([...fixture(),{path:SOURCE+'/题目目录/重复.md',text:'## M100\n\n**重复题？**'}]),/重复题目 ID/);
  assert.throws(()=>buildCatalog([...fixture().slice(0,-1),{path:answerPath,text:wrap('正文',{source_question_id:'999'})}]),/来源 ID/);
  assert.throws(()=>buildCatalog([{path:catalogPath,text:'---\n{bad\n---\n'}]),/Java题目/);
  const c=buildCatalog([...fixture(),{path:SOURCE+'/题库目录/B3 缺失.md',text:'来源分类：Java。\n[[x#M999|缺失]]'}]);
  assert.equal(c.warnings[0].message,'题名记录不存在：M999');
});

test('原题提取保留代码、图解与追问，遇到改名拒绝读到其他题', () => {
  const doc=document(fixture().find(f=>f.path===originalPath).text);
  const body=answerBody(doc,'Q61 P0 重复下单');
  assert.ok(body.includes('三个请求同时到达。'));
  assert.ok(body.includes('## Q999 不是真题'));
  assert.ok(!body.includes('第二题'));
  assert.throws(()=>answerBody(doc,'Q61 改名'),/标题已更改/);
  const a=answerBody(document(answer('method_only').text));
  assert.equal(SECTIONS.filter(s=>a.includes('## '+s)).length,6);
  assert.ok(a.includes('```mermaid\nflowchart LR\nA-->B\n```'));
});

test('刷新能识别答案新增、移除与同时间戳修改，读失败向上传递', async () => {
  const data=new Map(fixture().filter(f=>f.path!==answerPath).map(f=>[f.path,f.text]));
  const io={list:async()=>[...data].map(([path,text])=>({path,mtime:1,size:text.length})),read:async p=>data.get(p)};
  const c=new InterviewCatalog(io);
  assert.equal((await c.load()).byId.get('M100').hasAnswer,false);
  data.set(answerPath,answer('method_only').text); c.invalidate(answerPath);
  assert.equal((await c.load()).byId.get('M100').hasAnswer,true);
  data.delete(answerPath); c.invalidate(answerPath);
  assert.equal((await c.load()).byId.get('M100').hasAnswer,false);
  data.set(catalogPath,data.get(catalogPath).replace('如何限制并发退款','如何校验退款金额')); c.invalidate(catalogPath);
  assert.equal((await c.load()).byId.get('M100').title,'如何校验退款金额？');
  const failed=new InterviewCatalog({list:io.list,read:async()=>{throw Error('读取失败');}});
  await assert.rejects(failed.load(),/读取失败/);
});

test('读取过程中发生变更会重新汇总，不丢失并发刷新', async () => {
  const data=new Map(fixture().filter(f=>f.path!==answerPath).map(f=>[f.path,f.text]));
  let release, entered;
  const started=new Promise(resolve=>{entered=resolve;});
  const hold=new Promise(resolve=>{release=resolve;});
  let first=true;
  const c=new InterviewCatalog({
    list:async()=>[...data].map(([path,text])=>({path,mtime:1,size:text.length})),
    read:async path=>{const text=data.get(path);if(first){first=false;entered();await hold;}return text;}
  });
  const loading=c.load();await started;
  data.set(answerPath,answer('method_only').text);c.invalidate(answerPath);release();
  const result=await loading;
  assert.equal(result.byId.get('M100').hasAnswer,true);
  assert.equal((await c.load()).byId.get('M100').hasAnswer,true);
});


test('专题搜索优先题库名，题名和 ID 可回退检索，状态与分类取交集', () => {
  const c=buildCatalog(fixture());
  assert.deepEqual(browseBanks(c,{query:'Java'}).items.map(b=>b.id),['B1']);
  assert.deepEqual(new Set(browseBanks(c,{query:'ｍ１００'}).items.map(b=>b.id)),new Set(['B1','B2']));
  assert.equal(browseBanks(c,{query:'退款',status:'collected'}).total,0);
  assert.equal(browseBanks(c,{query:'Java',category:'AI'}).total,0);
  assert.equal(browseBanks(c,{query:'does-not-exist',page:99}).page,1);
  assert.equal(browseBanks(c,{query:'Q61'}).items[0].kind,'original');
});

test('路线按专题语义编排，保留原题对象与跨专题 ID，未知专题可进入综合拓展', () => {
  const {buildRoadmaps} = require('../interview-roadmap');
  const c = buildCatalog([...fixture(),
    {path:SOURCE+'/题库目录/B3 Vue 基础.md',text:'来源分类：全栈前端。\n[[x#M100|题目]]'},
    {path:SOURCE+'/题库目录/B4 RAG 检索增强生成.md',text:'来源分类：AI。\n[[x#M101|题目]]'},
    {path:SOURCE+'/题库目录/B5 新增未知专题.md',text:'来源分类：后端。\n[[x#M102|题目]]'}
  ]);
  const before = JSON.stringify(c.questions);
  const routes = buildRoadmaps(c);
  const find = (route, bank) => routes.find(r=>r.id===route).stages.find(s=>s.banks.some(b=>b.id===bank));
  assert.equal(find('fullstack','B3').id,'interaction');
  assert.equal(find('java-ai','B4').id,'intelligence');
  assert.equal(find('java','B5').id,'practice');
  assert.equal(find('java','B3'),undefined);
  assert.equal(JSON.stringify(c.questions),before);
  const ids = new Set(['M100','M101']);
  const result = select(c,{ids, status:'collected',category:'全部',page:999,size:1});
  assert.deepEqual(result.items.map(q=>q.id),['M101']);
  assert.equal(result.items[0],c.byId.get('M101'));
  assert.equal(select(c,{ids:new Set()}).total,0);
});
