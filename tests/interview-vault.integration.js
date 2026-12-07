'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {ROOT,buildCatalog,browseBanks,document,answerBody,headings}=require('../interview-catalog');
test('全量真实笔记：6470 个 ID、204 个专题，所有题名与解析定位存在', () => {
  assert.ok(process.env.LIFE_ATLAS_TEST_VAULT, '请设置 LIFE_ATLAS_TEST_VAULT 指向待验证的笔记仓库');
  const vault=path.resolve(process.env.LIFE_ATLAS_TEST_VAULT);
  const files=fs.readdirSync(path.join(vault,ROOT),{recursive:true}).filter(p=>p.endsWith('.md')).map(p=>({path:ROOT+'/'+p,text:fs.readFileSync(path.join(vault,ROOT,p),'utf8')}));
  const c=buildCatalog(files);
  assert.equal(c.questions.length,6470); assert.equal(c.sourceCount,5654); assert.equal(c.originalCount,816);
  assert.equal(c.banks.filter(b=>b.kind==='source').length,154); assert.equal(c.banks.length,204);
  assert.equal(c.warnings.length,0);
  const beforeBrowse = JSON.stringify(c.banks);
  const java = browseBanks(c,{category:'Java'});
  assert.equal(java.total,66); assert.equal(java.items.length,60); assert.equal(java.pages,2);
  assert.deepEqual(java.items.slice(0,8).map(b=>b.id),[
    'B1860871861809897474','B1983888023644901377','B1787463103423897602','B1788408712975282177',
    'B1789249312885223425','B1789931432793948162','B1791003439968264194','B1791375592078610434'
  ]);
  const last = browseBanks(c,{category:'Java',page:999});
  assert.equal(last.page,2); assert.equal(last.items.length,6);
  const pages = [1,2,3,4].map(page=>browseBanks(c,{page}));
  assert.deepEqual(pages.map(p=>p.items.length),[60,60,60,24]);
  const allBanks = pages.flatMap(p=>p.items);
  assert.equal(new Set(allBanks.map(b=>b.id)).size,204);
  assert.ok(allBanks.slice(0,154).every(b=>b.kind==='source'));
  assert.ok(allBanks.slice(154).every(b=>b.kind==='original'));
  assert.equal(browseBanks(c,{category:'原创专题'}).total,50);
  assert.equal(browseBanks(c,{category:'AI'}).total,36);
  assert.equal(browseBanks(c,{category:'后端'}).total,80);
  assert.equal(browseBanks(c,{category:'全栈前端'}).total,58);
  assert.deepEqual(browseBanks(c,{query:'Java 基础'}).items.map(b=>b.id),['B1787463103423897602']);
  assert.equal(JSON.stringify(c.banks),beforeBrowse,'浏览排序不能改变原始专题和路线数据');
  assert.equal(c.counts.total,c.counts.answered+c.counts.collected);
  assert.equal(c.counts.pending,c.counts.answered);
  assert.equal(c.counts.answered,4013);assert.equal(c.counts.collected,2457);
  assert.equal(new Set(c.questions.map(q=>q.id)).size,c.questions.length);
  const docs=new Map(files.map(f=>[f.path,document(f.text)]));
  for(const q of c.questions){
    assert.ok(docs.has(q.catalogPath),q.id);
    assert.ok(answerBody(docs.get(q.catalogPath),q.catalogHeading),q.id);
    if(q.hasAnswer){
      const body=answerBody(docs.get(q.answerPath),q.answerHeading);
      const hs=headings(body),spoken=hs.filter(h=>h.text==='面试回答');
      assert.equal(spoken.length,1,q.id+' 应有独立口述回答');
      const first=spoken[0],next=hs.find(h=>h.start>first.start&&h.level<=first.level);
      const text=body.slice(first.end+1,next?.start??body.length).trim();
      assert.ok(text.length>=250,q.id+' 不能是占位说明');
      assert.doesNotMatch(text,/```|……|待补充/);
      assert.ok(first.start<hs.find(h=>/问题与考察点|面试题|问题剖析/.test(h.text)).start,q.id+' 应先口述再读解析');
    }
  }
  const graph=c.byId.get('M1815628047647289345');
  assert.equal(graph.partial,true); assert.equal(graph.pending,true);
  assert.ok(answerBody(docs.get(graph.answerPath)).includes('```mermaid'));
  const {buildRoadmaps} = require('../interview-roadmap');
  const routes = buildRoadmaps(c);
  assert.equal(routes.length, 3);
  assert.equal(new Set(routes.flatMap(r=>r.ids)).size, c.questions.length);
  assert.equal(new Set(routes.flatMap(r=>r.stages.flatMap(s=>s.banks.map(b=>b.id)))).size, c.banks.length);
  for (const route of routes) {
    assert.equal(new Set(route.ids).size, route.ids.length);
    for (const stage of route.stages) {
      assert.equal(new Set(stage.ids).size, stage.ids.length);
      for (const id of stage.ids) assert.ok(c.byId.has(id));
    }
  }
});
