const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {parseHTML}=require('linkedom');
const {diskIO}=require('./fs-io'),{Store}=require('../store'),mount=require('../ui'),shell=require('../shell');
test('整理收件箱期间原文被追加时保留最新源文件并报告冲突',async t=>{const a=await app(t);a.set('#capture-text','原始记录');await a.click('capture');const source=(await a.store.load())[0];await a.click('go','inbox');await a.click('open-capture',source.id);a.set('#organize-target','business');await a.click('organize',source.id);await a.store.save({...source,text:'原始记录\n后来追加的内容'});await a.refresh();await a.click('save');const rows=await a.store.load();assert.equal(rows.length,2);assert.match(rows.find(x=>x.kind==='inbox').text,/后来追加的内容/);assert.match(rows.find(x=>x.kind==='business')._body,/原始记录/);assert.match(a.text(),/原收件箱未移除.*修改/s);});
test('文档创建后原生打开失败可重试，不重复创建，标题和编辑都直接打开文件',async t=>{const a=await app(t);await a.click('go','work');await a.click('go','business');await a.click('new','business');a.field('title','原生笔记');a.failNextOpen();await a.click('save');assert.equal((await a.store.load()).length,1);assert.equal(a.root.querySelector('[data-act="save"]'),null);assert.match(a.text(),/已保存.*打开失败/s);assert.ok(a.root.querySelector('[data-act="retry-open"]'));await a.click('retry-open');const r=(await a.store.load())[0];assert.equal(a.opened[0].path,r._path);assert.equal(a.opened[0].options.edit,true);await a.click('open-record',r.id);await a.click('edit',r.id);assert.equal(a.opened.length,3);assert.equal(a.root.querySelector('[data-field]'),null);assert.equal((await a.store.load()).length,1);});
test('收件箱转知识笔记只需标题，全文进入正文，首页摘要和标题打开原生笔记',async t=>{const a=await app(t),text='学习记录：第一段\n\n第二段\n<img data-proof="unsafe" src=x>\n[[关联知识]]';a.set('#capture-text',text);await a.click('capture');const inbox=(await a.store.load())[0];await a.click('go','inbox');await a.click('open-capture',inbox.id);a.set('#organize-target','study');await a.click('organize',inbox.id);assert.equal(a.root.querySelectorAll('[data-field]').length,1);a.field('title','整理后的收获');await a.click('save');const all=await a.store.load();assert.equal(all.length,1);assert.equal(all[0].kind,'study');assert.ok(all[0]._body.includes(text));await a.click('go','home');assert.match(a.text(),/第一段/);assert.equal(a.root.querySelector('[data-proof="unsafe"]'),null);const before=a.opened.length;await a.click('open-study',all[0].id);assert.equal(a.opened.length,before+1);assert.equal(a.opened.at(-1).options.edit,true);});
test('文档已保存但汇总刷新失败仍尝试原生打开且不保留新增表单',async t=>{const a=await app(t);await a.click('go','work');await a.click('go','business');await a.click('new','business');a.field('title','刷新失败时的笔记');a.failNextLoad();await a.click('save');assert.equal((await a.store.load()).length,1);assert.equal(a.opened.length,1);assert.equal(a.root.querySelector('[data-act="save"]'),null);assert.match(a.text(),/已保存.*刷新/s);});
async function app(t,initial=[]){const dir=await fs.mkdtemp(path.join(os.tmpdir(),'atlas-ui-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));const store=new Store(diskIO(dir));const {document,window}=parseHTML('<html><body><div id="life-atlas-studio">'+shell+'</div></body></html>'),root=document.querySelector('#life-atlas-studio');let errors=[],opened=[],interviews=[],failReads=0,failOpens=0,scroll=0;const ui=mount(root,{load:()=>{if(failReads>0){failReads--;throw new Error('读取失败')}return store.load()},save:r=>store.save(r),createDocument:r=>store.createDocument(r),remove:r=>store.remove(r),restore:r=>store.restore(r),listReceipts:(...args)=>store.listReceipts(...args),readExpenses:(...args)=>require("../expenses").readExpenses(store,...args),writeExpense:(...args)=>require("../expenses").writeExpense(store,...args),importReceipts:(...args)=>store.importReceipts(...args),openInterview:async()=>interviews.push('roadmap'),icons:()=>{},getScroll:()=>scroll,setScroll:y=>scroll=y,scrollTop:()=>scroll=0,open:async(p,options)=>{if(failOpens>0){failOpens--;throw new Error('编辑器打开失败')}opened.push({path:p,options})},weatherHTML:()=>'<p>天气暂不可用</p>',error:e=>errors.push(e)},initial);t.after(()=>ui.dispose());return {root,store,errors,opened,interviews,dir,getScroll:()=>scroll,setScroll:y=>scroll=y,failNextOpen(){failOpens++},refresh:()=>ui.refresh(),failNextLoad(){failReads++},async click(act,value){const el=root.querySelector(`[data-act="${act}"]${value===undefined?'':`[data-value="${value}"]`}`);assert.ok(el,`应有操作 ${act} ${value}`);el.dispatchEvent(new window.Event('click',{bubbles:true}));for(let i=0;i<300;i++){await new Promise(r=>setTimeout(r,5));if(!root.querySelector('button:disabled:not([data-act="list-page"])'))break;}for(const field of root.querySelectorAll('[data-field]'))assert.ok(field.closest('dialog'),'所有新增和编辑字段都必须位于弹窗中');assert.ok(root.querySelectorAll('dialog').length<=1,'同一时间只展示一个编辑弹窗');},field(key,value){const el=root.querySelector(`[data-field="${key}"]`);assert.ok(el,key);if(el.tagName==='SELECT'){const option=[...el.options].find(o=>(o.getAttribute('value')??o.textContent)===value);assert.ok(option);option.setAttribute('value',value);option.selected=true;}else el.value=value;el.dispatchEvent(new window.Event('input',{bubbles:true}));},set(selector,value){const el=root.querySelector(selector);if(el.tagName==='SELECT'){const option=[...el.options].find(o=>(o.getAttribute('value')??o.textContent)===value);assert.ok(option);option.setAttribute('value',value);option.selected=true;}else el.value=value;el.dispatchEvent(new window.Event('input',{bubbles:true}));},text(){return root.textContent}};}
test('工作入口能保存项目及需求，原文真实落盘并重新汇总',async t=>{const a=await app(t);await a.click('go','work');await a.click('go','projects');await a.click('new','project');a.field('title','验证项目');a.field('goal','真实目标');await a.click('save');assert.match(a.text(),/工作报销/);await a.click('go','requirements');await a.click('new','requirements');a.field('title','需求文档');assert.equal(a.root.querySelectorAll('[data-field]').length,1);await a.click('save');assert.equal(a.errors.length,0);assert.equal((await a.store.load()).filter(r=>r.kind==='requirements').length,1);});
test('业务知识、工作方法仅填标题，标题无效时保留输入，创建后打开原生编辑',async t=>{const a=await app(t);for(const kind of ['business','methods']){await a.click('go','work');await a.click('go',kind);await a.click('new',kind);assert.equal(a.root.querySelectorAll('[data-field]').length,1);a.field('title','不能/保存');await a.click('save');assert.match(a.text(),/操作未完成/);assert.equal(a.root.querySelector('[data-field="title"]').value,'不能/保存');a.field('title','自由笔记');await a.click('save');}assert.equal((await a.store.load()).length,2);assert.equal(a.opened.length,2);assert.ok(a.opened.every(x=>x.options.edit));});
test('生活全部子入口及独立出行流程可用',async t=>{const a=await app(t);for(const p of ['dailyplan','health','finance','travel','interests']){await a.click('go','life');await a.click('go',p);assert.ok(a.root.querySelector('h1'));}await a.click('go','life');await a.click('go','travel');await a.click('new','trip');a.field('title','验证行程');a.field('destination','合肥');a.field('start','2026-12-01');a.field('end','2026-12-03');await a.click('save');await a.click('new','stop');a.field('title','到达');await a.click('save');assert.match(a.text(),/到达/);assert.equal(a.errors.length,0);});
test('学习首页仅保留面试路线与阅读，旧专题数据及原生笔记入口保留',async t=>{
 const a=await app(t);
 for(const context of ['models','rag','agent','evaluation','software'])for(const kind of ['study','experiment']){
  await a.store.createDocument({kind,context,title:kind+context,body:'保留旧专题正文 '+context});
 }
 await a.refresh(); await a.click('go','learn');
 assert.deepEqual([...a.root.querySelectorAll('.la-learning-entries [data-act="go"]')].map(el=>el.dataset.value),['interview','reading']);
 assert.equal(a.root.querySelector('[data-act="go"][data-value="ai"]'),null);
 await a.click('go','interview');assert.deepEqual(a.interviews,['roadmap']);
 const saved=await a.store.load();assert.equal(saved.length,10);
 for(const row of saved)assert.ok(row._body.includes('保留旧专题正文 '+row.context));
 await a.click('go','software');await a.click('new','study');a.field('title','新增知识');
 assert.equal(a.root.querySelectorAll('[data-field]').length,1);await a.click('save');
 await a.click('tab','1');await a.click('new','experiment');a.field('title','新增实验');await a.click('save');
 assert.equal((await a.store.load()).length,12);assert.equal(a.errors.length,0);
});
test('收件箱转为正式笔记不会只改前端状态',async t=>{const a=await app(t);a.set('#capture-text','今天学到了测试要验证真实写入');await a.click('capture');const r=(await a.store.load())[0];assert.equal(r.kind,'inbox');await a.click('go','inbox');await a.click('open-capture',r.id);a.root.querySelector('#organize-target option').selected=true;await a.click('organize',r.id);await a.click('save');const all=await a.store.load();assert.equal(all.length,1);assert.equal(all[0].kind,'task');});

test('财务表格分别汇总收支与投资，并支持删除撤销',async t=>{const a=await app(t);await a.click('go','life');await a.click('go','finance');await a.click('new','cash');a.field('amount','38.20');a.field('category','餐饮');a.field('account','账户');await a.click('save');assert.match(a.text(),/38.20/);await a.click('tab','invest');await a.click('new','invest');a.field('title','测试资产');a.field('type','分红');a.field('amount','12.34');a.field('fee','0.34');a.field('account','投资账户');await a.click('save');assert.match(a.text(),/12.00/);assert.doesNotMatch(a.text(),/38.20/);const r=(await a.store.load()).find(x=>x.kind==='invest');await a.click('delete',r.id);assert.equal((await a.store.load()).filter(x=>x.kind==='invest').length,0);await a.click('undo');assert.equal((await a.store.load()).filter(x=>x.kind==='invest').length,1);assert.equal(a.errors.length,0);});
test('课程进度、日记、周月复盘以及健康和兴趣表单真实保存',async t=>{const a=await app(t);await a.click('go','learn');await a.click('go','reading');await a.click('new','course');a.field('title','验证课程');a.field('total','10');a.field('completed','2');await a.click('save');assert.match(a.text(),/2\/10/);for(const [page,kind,fields] of [['daily','diary',{events:'今天的经历'}],['weekly','weekly',{progress:'本周进度',next:'下周目标'}],['monthly','monthly',{progress:'阶段进度',next:'下月目标'}]]){await a.click('go','review');await a.click('go',page);if(kind==='exercise'&&require('../schema').schemas.healthNote)await a.click('tab','exercise');await a.click('new',kind);for(const [k,v] of Object.entries(fields))a.field(k,v);await a.click('save');}for(const [page,kind,fields] of [['health','exercise',{title:'步行',minutes:'30'}],['interests','interest',{title:'摄影',plan:'公园散步'}]]){await a.click('go','life');await a.click('go',page);if(kind==='exercise'&&require('../schema').schemas.healthNote)await a.click('tab','exercise');await a.click('new',kind);for(const [k,v] of Object.entries(fields))a.field(k,v);await a.click('save');}assert.equal((await a.store.load()).length,6);assert.equal(a.errors.length,0);});

test('外部属性在首页只显示文本，不生成可执行 HTML',async t=>{const evil='<img src="x" onerror="void 0" data-proof="external-html">';const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const a=await app(t,[{id:'evil" data-injected="yes',kind:'task',title:'外部标题',date:today,area:evil,priority:evil}]);assert.equal(a.root.querySelector('[data-proof="external-html"]')===null,true);assert.equal(a.root.querySelector('[data-injected]')===null,true);assert.ok(a.text().includes(evil));});
test('记账成功后刷新失败不会保留可重复新增的表单',async t=>{const a=await app(t);await a.click('go','life');await a.click('go','finance');await a.click('new','cash');a.field('amount','20');a.field('category','其他');a.field('account','账户');a.failNextLoad();await a.click('save');assert.equal((await a.store.load()).length,1);assert.equal(a.root.querySelector('[data-act="save"]')===null,true);assert.match(a.text(),/已保存/);assert.match(a.text(),/刷新/);});
test('快记成功后刷新失败也清空草稿，避免重试重复记录',async t=>{const a=await app(t);a.set('#capture-text','已提交的记录');a.failNextLoad();await a.click('capture');assert.equal(a.root.querySelector('#capture-text').value,'');assert.equal((await a.store.load()).length,1);await a.click('capture');assert.equal((await a.store.load()).length,1);});

test('项目排期弹窗保存、筛选、编辑、取消及删除撤销形成真实闭环',async t=>{const a=await app(t);await a.click('go','projects');await a.click('new','project');a.field('title','排期项目');a.field('goal','交付');await a.click('save');assert.match(a.text(),/排期与分工/);await a.click('go','requirements');await a.click('new','requirements');a.field('title','需求甲');await a.click('save');const req=(await a.store.load()).find(r=>r.kind==='requirements');await a.click('go','project');await a.click('go','schedule');await a.click('new','schedule');assert.ok(a.root.querySelector('dialog[aria-label="新增排期任务"]'));assert.equal(a.root.querySelector('[data-field="start"]').value,'');a.field('title','任务甲');a.field('requirement',req.id);a.field('owner','甲');a.field('collaborators','乙');a.field('start','2026-11-09');a.field('end','2026-11-10');a.field('hours','8');a.field('note','说明');await a.click('save');assert.equal(a.root.querySelector('dialog'),null);const r=(await a.store.load()).find(x=>x.kind==='schedule');assert.equal(r.owner,'甲');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);await a.click('new','schedule');a.field('title','任务乙');a.field('owner','乙');a.field('status','已完成');await a.click('save');a.set('#schedule-owner','甲');a.set('#schedule-status','未开始');a.set('#schedule-requirement',req.id);assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);assert.ok(a.root.querySelector('[data-schedule-row]').textContent.includes('任务甲'));await a.click('edit',r.id);assert.equal(a.root.querySelector('[data-field="collaborators"]').value,'乙');a.field('title','不应保存');await a.click('cancel');assert.equal((await a.store.load()).find(x=>x.id===r.id).title,'任务甲');await a.click('edit',r.id);a.field('note','更新说明');await a.click('save');assert.equal((await a.store.load()).find(x=>x.id===r.id).note,'更新说明');await a.click('delete',r.id);assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,0);await a.click('undo');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);assert.equal(a.errors.length,0);});
test('排期失败保留弹窗草稿，刷新不中断编辑，项目切换不串数据',async t=>{const a=await app(t);await a.click('go','work');await a.click('go','projects');await a.click('new','project');a.field('title','甲项目');a.field('goal','交付');await a.click('save');const p=(await a.store.load())[0];await a.click('go','schedule');await a.click('new','schedule');a.field('title','保留草稿');a.field('start','2026-11-12');a.field('end','2026-11-11');await a.click('save');assert.ok(a.root.querySelector('dialog'));assert.match(a.text(),/结束日期/);assert.equal(a.root.querySelector('[data-field="title"]').value,'保留草稿');await a.refresh();assert.equal(a.root.querySelector('[data-field="title"]').value,'保留草稿');a.field('end','2026-11-13');await a.click('save');await a.click('go','work');await a.click('go','projects');await a.click('new','project');a.field('title','乙项目');a.field('goal','交付');await a.click('save');await a.click('go','schedule');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,0);await a.click('new','schedule');assert.equal(a.root.querySelector('[data-field="requirement"]').options.length,1);await a.click('cancel');await a.click('go','work');await a.click('go','work');await a.click('go','projects');await a.click('open-record',p.id);await a.click('go','schedule');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);});
test('排期的标题与分工仅显示文本，缺失需求仍显示任务和可编辑关联',async t=>{const a=await app(t,[{kind:'project',id:'p',title:'项目',goal:'目标',status:'进行中'},{kind:'schedule',id:'s',context:'p',requirement:'missing',title:'<img data-injected="yes">',owner:'<b>负责人</b>',status:'未开始'}]);await a.click('go','work');await a.click('go','work');await a.click('go','projects');await a.click('open-record','p');await a.click('go','schedule');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);assert.equal(a.root.querySelector('[data-injected]'),null);assert.match(a.text(),/原需求已移除/);await a.click('edit','s');assert.ok(a.root.querySelector('[data-field="requirement"] option[value="missing"]'));});

test('删除最后一条匹配任务后，当前负责人和失效需求筛选仍明确显示',()=>{const schedule=require('../schedule');const html=schedule.table([{id:'b',title:'乙的任务',owner:'乙',status:'未开始'}],[],{owner:'甲',requirement:'deleted-requirement',status:''});const {document}=parseHTML('<html><body>'+html+'</body></html>');assert.ok(document.querySelector('#schedule-owner option[value="甲"][selected]'));assert.ok(document.querySelector('#schedule-requirement option[value="deleted-requirement"][selected]'));assert.match(document.body.textContent,/0 \/ 1 项任务/);assert.equal(document.querySelectorAll('[data-schedule-row]').length,0);});

const now=new Date(),testMonth=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0')].join('-');
const filter=(key,field)=>`[data-list-key="${key}"][data-list-filter="${field}"]`;
test('日记默认本月倒序20条，翻页与搜索日期筛选独立，清除显示历史',async t=>{
 const rows=Array.from({length:45},(_,i)=>({id:'d'+i,kind:'diary',title:'日报'+i,date:testMonth+'-'+String(i%28+1).padStart(2,'0')}));rows.push({id:'old',kind:'diary',title:'历史日报',date:'2020-01-01'});
 const a=await app(t,rows);await a.click('go','daily');assert.equal(a.root.querySelectorAll('.la-row').length,20);assert.match(a.text(),/共 45 条/);assert.equal(a.root.querySelector('.la-row .la-muted').textContent,testMonth+'-28');
 await a.click('list-page','2');assert.match(a.text(),/第 2 \/ 3 页/);a.set(filter('diary:','query'),'历史');assert.match(a.text(),/共 0 条/);await a.click('list-clear');assert.match(a.text(),/共 46 条/);a.set(filter('diary:','period'),'range');a.set(filter('diary:','from'),'2020-01-01');a.set(filter('diary:','to'),'2020-01-31');assert.match(a.text(),/共 1 条/);assert.match(a.text(),/历史日报/);
});
test('知识按真实修改时间排序，原生打开和返回保留页码搜索与滚动',async t=>{
 const rows=Array.from({length:25},(_,i)=>({id:'b'+i,kind:'business',title:'业务'+i,_path:'b'+i+'.md',_mtime:i}));const a=await app(t,rows);await a.click('go','work');await a.click('go','business');assert.equal(a.root.querySelector('.la-row .la-link').textContent,'业务24');a.set(filter('business:','query'),'业务');await a.click('list-page','2');a.setScroll(800);await a.click('edit','b0');assert.equal(a.opened[0].options.edit,true);assert.equal(a.getScroll(),800);assert.match(a.text(),/第 2 \/ 2 页/);assert.equal(a.root.querySelector(filter('business:','query')).value,'业务');await a.click('go','home');await a.click('go','work');await a.click('go','business');assert.match(a.text(),/第 2 \/ 2 页/);
});
test('首页每块最多5条，统计仍包含全量；财务搜索分类后汇总全部匹配记录',async t=>{
 const rows=Array.from({length:25},(_,i)=>({id:'p'+i,kind:'project',title:'项目'+i,status:'进行中'})).concat(Array.from({length:25},(_,i)=>({id:'t'+i,kind:'task',title:'任务'+i,date:testMonth+'-'+String(now.getDate()).padStart(2,'0'),area:'工作'})),Array.from({length:25},(_,i)=>({id:'s'+i,kind:'study',title:'学习'+i,_mtime:i})),Array.from({length:25},(_,i)=>({id:'c'+i,kind:'cash',title:'餐饮'+i,type:'支出',category:'餐饮',date:testMonth+'-01',amount:'10.00',account:'钱包'})));
 const a=await app(t,rows);assert.equal(a.root.querySelectorAll('.la-task').length,5);assert.equal(a.root.querySelectorAll('.la-row').length,5);assert.equal(a.root.querySelectorAll('.la-note').length,5);assert.match(a.text(),/完成 0 \/ 25/);
 await a.click('go','finance');assert.equal(a.root.querySelectorAll('tbody tr').length,20);assert.match(a.root.querySelector('.finance-summary').textContent,/250.00/);a.set(filter('cash','query'),'餐饮24');assert.equal(a.root.querySelectorAll('tbody tr').length,1);assert.match(a.root.querySelector('.finance-summary').textContent,/10.00/);
});
test('收件箱、行程及行动列表都分页，排期默认未完成且按项目保留筛选',async t=>{
 const rows=[{id:'p',kind:'project',title:'项目P',status:'进行中'},{id:'q',kind:'project',title:'项目Q',status:'进行中'}];for(let i=0;i<25;i++)rows.push({id:'i'+i,kind:'inbox',text:'随记'+i,type:'随手记'},{id:'r'+i,kind:'trip',title:'行程'+i,start:testMonth+'-01',end:testMonth+'-28'},{id:'t'+i,kind:'task',title:'行动'+i,date:testMonth+'-'+String(now.getDate()).padStart(2,'0')},{id:'s'+i,kind:'schedule',context:'p',title:'排期'+i,owner:i===0?'甲':'乙',status:i===24?'已完成':'未开始'});
 const a=await app(t,rows);await a.click('go','inbox');assert.equal(a.root.querySelectorAll('.la-note').length,20);await a.click('go','life');await a.click('go','travel');assert.equal(a.root.querySelectorAll('.la-row').length,20);await a.click('go','life');await a.click('go','dailyplan');assert.equal(a.root.querySelectorAll('.la-task').length,20);
 await a.click('go','work');await a.click('go','projects');await a.click('open-record','p');await a.click('go','schedule');assert.match(a.text(),/共 24 条/);assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,20);a.set('#schedule-owner','甲');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);await a.click('go','work');await a.click('go','projects');await a.click('open-record','q');await a.click('go','schedule');assert.match(a.text(),/共 0 条/);await a.click('go','work');await a.click('go','projects');await a.click('open-record','p');await a.click('go','schedule');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);assert.ok(a.root.querySelector('#schedule-owner option[value="甲"][selected]'));
});
test('末页删除后自动退回有效页，撤销恢复；后台刷新保留搜索和滚动',async t=>{
 const a=await app(t),p=await a.store.save({kind:'project',title:'真实分页项目',goal:'验证',status:'进行中'});
 for(let i=0;i<21;i++)await a.store.save({kind:'schedule',context:p.id,title:'分页任务'+i,status:'未开始',owner:'甲'});
 await a.refresh();await a.click('go','work');await a.click('go','projects');await a.click('open-record',p.id);await a.click('go','schedule');await a.click('list-page','2');assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,1);
 const id=a.root.querySelector('[data-schedule-row]').dataset.scheduleRow;await a.click('delete',id);assert.match(a.text(),/第 1 \/ 1 页/);assert.equal(a.root.querySelectorAll('[data-schedule-row]').length,20);await a.click('undo');assert.match(a.text(),/共 21 条/);
 a.set(filter('schedule:'+p.id,'query'),'分页任务');a.setScroll(420);await a.refresh();assert.equal(a.getScroll(),420);assert.equal(a.root.querySelector(filter('schedule:'+p.id,'query')).value,'分页任务');assert.equal((await a.store.load()).filter(r=>r.kind==='schedule').length,21);
});
test('报销和投资统计覆盖其他分页，文件格式和交易类型筛选正确',async t=>{
 const a=await app(t),p=await a.store.save({kind:'project',title:'报销分页项目',goal:'验证',status:'进行中'});
 await a.store.importReceipts(p.id,testMonth,Array.from({length:25},(_,i)=>({name:'单据'+i+(i===24?'.png':'.pdf'),data:Buffer.alloc(10)})));
 for(let i=0;i<25;i++)await a.store.save({kind:'invest',title:'资产'+i,date:testMonth+'-01',type:'买入',assetType:'基金',amount:'10.00',fee:'1.00',account:'账户'});
 await a.refresh();await a.click('go','work');await a.click('go','projects');await a.click('open-record',p.id);await a.click('go','reimbursement');assert.match(a.text(),/已选 25 份/);await a.click('expense-view','archive');assert.equal(a.root.querySelectorAll('tbody tr').length,20);assert.match(a.text(),/25 份单据 · 250 B/);
 a.set(filter('receipts:'+p.id+':'+testMonth,'format'),'PNG');assert.equal(a.root.querySelectorAll('tbody tr').length,1);assert.match(a.text(),/1 份单据 · 10 B/);assert.match(a.root.querySelector('tbody').textContent,/单据24.png/);
 await a.click('go','life');await a.click('go','finance');await a.click('tab','invest');assert.equal(a.root.querySelectorAll('tbody tr').length,20);assert.match(a.root.querySelector('.finance-summary').textContent,/275.00/);a.set(filter('invest','type'),'卖出');assert.match(a.text(),/共 0 条/);assert.doesNotMatch(a.root.querySelector('.finance-summary').textContent,/275.00/);
});
test('中文组合输入期间后台刷新不替换输入节点，确认后按完整文字搜索',async t=>{
 const a=await app(t,[{id:'b',kind:'business',title:'中文业务',_path:'b.md'}]);await a.click('go','work');await a.click('go','business');const el=a.root.querySelector(filter('business:','query')),Event=a.root.ownerDocument.defaultView.Event;
 el.dispatchEvent(new Event('compositionstart',{bubbles:true}));el.value='zhong';const input=new Event('input',{bubbles:true});input.isComposing=true;el.dispatchEvent(input);await a.refresh();assert.ok(a.root.querySelector(filter('business:','query'))===el,'组合输入期间保留原始输入节点');assert.equal(el.value,'zhong');el.value='中文';el.dispatchEvent(new Event('compositionend',{bubbles:true}));assert.equal(a.root.querySelector(filter('business:','query')).value,'中文');
});
test('内部项目课程和收件箱详情导航回到页首，原生打开仍保留列表位置',async t=>{
 const a=await app(t,[{id:'p',kind:'project',title:'项目',status:'进行中'},{id:'c',kind:'course',title:'课程',total:'10',completed:'0'},{id:'i',kind:'inbox',text:'收件内容',type:'随手记'}]);await a.click('go','work');await a.click('go','projects');a.setScroll(800);await a.click('open-record','p');assert.equal(a.getScroll(),0);await a.click('go','learn');await a.click('go','reading');a.setScroll(800);await a.click('open-record','c');assert.equal(a.getScroll(),0);await a.click('go','inbox');a.setScroll(800);await a.click('open-capture','i');assert.equal(a.getScroll(),0);
});
test('日记编辑以弹窗出现，取消不写入，保存后保留列表筛选与位置',async t=>{
 const a=await app(t);const row=await a.store.save({kind:'diary',date:testMonth+'-10',title:'弹窗日报',events:'原文',tomorrow:'原计划'});await a.refresh();await a.click('go','daily');a.set(filter('diary:','query'),'弹窗');a.setScroll(650);await a.click('edit',row.id);
 assert.ok(a.root.querySelector('dialog.la-editor-dialog[open]'));assert.equal(a.root.querySelector('[data-field=events]').closest('dialog').getAttribute('aria-label'),'编辑日记');a.field('events','不保存');await a.click('cancel');assert.equal(a.root.querySelector('dialog'),null);assert.equal((await a.store.load()).find(x=>x.id===row.id).events,'原文');assert.equal(a.getScroll(),650);
 await a.click('edit',row.id);a.field('events','更新正文');await a.click('save');assert.equal(a.root.querySelector('dialog'),null);assert.equal((await a.store.load()).find(x=>x.id===row.id).events,'更新正文');assert.equal(a.getScroll(),650);assert.equal(a.root.querySelector(filter('diary:','query')).value,'弹窗');assert.equal(a.root.querySelector('.detail-field'),null);
});
test('新增日记弹窗校验失败保留草稿，后台刷新不打断，Escape取消无写入',async t=>{
 const a=await app(t);await a.click('go','daily');await a.click('new','diary');assert.ok(a.root.querySelector('dialog.la-editor-dialog[open]'));a.field('title','保留草稿');await a.click('save');assert.ok(a.root.querySelector('dialog'));assert.match(a.text(),/请填写今天发生了什么/);assert.equal(a.root.querySelector('[data-field=title]').value,'保留草稿');a.field('events','尚未提交');await a.refresh();assert.equal(a.root.querySelector('[data-field=events]').value,'尚未提交');const Event=a.root.ownerDocument.defaultView.Event;a.root.querySelector('dialog').dispatchEvent(new Event('cancel',{cancelable:true}));assert.equal(a.root.querySelector('dialog'),null);assert.equal((await a.store.load()).length,0);
});

test('所有表单编辑在弹窗中打开，取消和保存保持当前页面及列表位置',async t=>{
 const {schemas}=require('../schema');
 const rows=[
  {id:'project-modal',kind:'project',title:'弹窗项目',goal:'目标',status:'进行中'},
  {id:'trip-modal',kind:'trip',title:'弹窗行程',destination:'合肥',start:testMonth+'-01',end:testMonth+'-28'},
  {id:'course-modal',kind:'course',title:'弹窗课程',format:'课程',total:'10',completed:'1'},
  {id:'task-modal',kind:'task',title:'弹窗安排',date:testMonth+'-10',area:'生活',priority:'普通'},
  {id:'exercise-modal',kind:'exercise',title:'弹窗运动',date:testMonth+'-10',minutes:'30'},
  {id:'stop-modal',kind:'stop',title:'弹窗路线',context:'trip-modal',date:testMonth+'-10'},
  {id:'interest-modal',kind:'interest',title:'弹窗兴趣',date:testMonth+'-10',plan:'活动计划'},
  {id:'diary-modal',kind:'diary',title:'弹窗日记',date:testMonth+'-10',events:'今天的记录'},
  {id:'weekly-modal',kind:'weekly',title:'弹窗周回顾',start:testMonth+'-01',end:testMonth+'-07',progress:'进展',next:'计划'},
  {id:'monthly-modal',kind:'monthly',title:'弹窗月回顾',month:testMonth,progress:'进展',next:'计划'},
  {id:'cash-modal',kind:'cash',date:testMonth+'-10',type:'支出',amount:'10.00',category:'餐饮',account:'现金',title:'弹窗收支'},
  {id:'invest-modal',kind:'invest',date:testMonth+'-10',title:'弹窗投资',assetType:'基金',type:'买入',amount:'10.00',fee:'0.00',account:'账户'},
  {id:'schedule-modal',kind:'schedule',title:'弹窗排期',context:'project-modal',status:'未开始'}
 ];
 assert.deepEqual(rows.map(r=>r.kind).sort(),Object.entries(schemas).filter(([kind,s])=>!s.document&&kind!=='inbox').map(([kind])=>kind).sort(),'覆盖所有可编辑表单类型');
 const a=await app(t),ids={};for(const r of rows){const {id,...input}=r;if(input.context)input.context=ids[input.context];const saved=await a.store.save(input);ids[id]=saved.id;Object.assign(r,saved);}await a.refresh();
 const routes={project:'projects',trip:'travel',course:'reading',task:'dailyplan',exercise:'health',stop:'trip',interest:'interests',diary:'daily',weekly:'weekly',monthly:'monthly',cash:'finance',invest:'finance',schedule:'schedule'};
 for(const original of rows){
  if(original.kind==='stop'){await a.click('go','life');await a.click('go','travel');await a.click('open-trip',ids['trip-modal']);}
  else if(original.kind==='schedule'){await a.click('go','work');await a.click('go','projects');await a.click('open-record',ids['project-modal']);await a.click('go','schedule');}
  else {const domain=original.kind==='project'?'work':original.kind==='course'?'learn':['diary','weekly','monthly'].includes(original.kind)?'review':'life';await a.click('go',domain);await a.click('go',routes[original.kind]);}
  if(original.kind==='task'){a.set('#plan-date',original.date);a.root.querySelector('#plan-date').dispatchEvent(new a.root.ownerDocument.defaultView.Event('change',{bubbles:true}));}
  if(original.kind==='invest')await a.click('tab','invest');
  if(original.kind==='exercise'&&!a.root.querySelector('[data-act="new"][data-value="exercise"]'))await a.click('tab','exercise');
  const action=original.kind==='task'?'edit-task':'edit';
  // 行程页入口为标题；进入详情后再编辑。
  if(original.kind==='trip')await a.click('open-trip',original.id);
  const beforeHeading=a.root.querySelector('h1').textContent;
  a.setScroll(650);await a.click(action,original.id);
  assert.equal(a.root.querySelectorAll('dialog[open]').length,1,original.kind+'只显示一个弹窗');
  for(const field of a.root.querySelectorAll('[data-field]'))assert.ok(field.closest('dialog'),original.kind+'字段必须在弹窗里');
  assert.equal(a.root.querySelector('h1').textContent,beforeHeading,original.kind+'编辑不跳页');
  a.field('title','取消的修改');await a.click('cancel');assert.equal(a.getScroll(),650);assert.equal((await a.store.load()).find(r=>r.id===original.id).title,original.title);
  await a.click(action,original.id);a.field('title',original.title+'已编辑');await a.click('save');
  assert.equal(a.root.querySelector('dialog'),null,original.kind+'保存关闭');assert.equal(a.getScroll(),650);assert.equal(a.root.querySelector('h1').textContent,original.kind==='trip'?original.title+'已编辑':beforeHeading);assert.equal((await a.store.load()).find(r=>r.id===original.id).title,original.title+'已编辑');
 }
 assert.equal(a.errors.length,0);
});

test('月度收票跨页默认全选、留票、生成和到账，旧记录保留且不重复入单',async t=>{
 const a=await app(t),p=await a.store.save({kind:'project',title:'报销测试',goal:'测试',status:'进行中'});
 const {readExpenses,writeExpense}=require('../expenses');
 const files=Array.from({length:23},(_,i)=>({name:'车票'+i+'.pdf',data:Buffer.from('A')}));
 await a.store.importReceipts(p.id,testMonth,files);
 await writeExpense(a.store,p.id,testMonth,null,{attach:['车票0.pdf'],amount:'99',title:'旧单'});
 await a.refresh();await a.click('go','projects');await a.click('open-record',p.id);await a.click('go','reimbursement');
 assert.match(a.text(),/已选 22 份/);
 const changeCheck=(selector,value)=>{
  const check=a.root.querySelector(selector);check.checked=value;
  check.dispatchEvent(new a.root.ownerDocument.defaultView.Event('change',{bubbles:true}));
 };
 changeCheck('[data-pick-all]',false);assert.ok(a.root.querySelector('[data-act="expense-generate"]').disabled);
 changeCheck('[data-pick-all]',true);
 const keep=a.root.querySelector('[data-pick]').dataset.pick;
 changeCheck('[data-pick]',false);
 await a.refresh();assert.match(a.text(),/已选 21 份/);
 await a.click('expense-generate');let dialog=a.root.querySelector('dialog');
 assert.equal(dialog.querySelectorAll('[data-original]').length,21);
 dialog.querySelector('[data-dismiss]').click();
 assert.equal((await readExpenses(a.store,p.id,testMonth)).rows.length,1);
 await a.click('expense-generate');dialog=a.root.querySelector('dialog');
 dialog.querySelector('[name=amount]').value='29.50';
 await dialog.querySelector('form').onsubmit({preventDefault(){}});
 const ledger=await readExpenses(a.store,p.id,testMonth),claim=ledger.rows[1];
 assert.equal(claim.files.length,21);assert.ok(!claim.files.includes(keep));assert.equal(ledger.rows[0].cents,9900);
 assert.equal(a.root.querySelectorAll('[data-pick]').length,1);
 assert.equal(a.root.querySelector('[data-pick]').dataset.pick,keep);
 for(const target of ['待到账','已到账']){
  await a.click('expense-advance',claim.id);
  assert.equal((await readExpenses(a.store,p.id,testMonth)).rows[1].status,target);
 }
 const prior=a.root.querySelector('[data-act="receipt-period"]:not(.active)').dataset.value;
 await a.click('receipt-period',prior);assert.equal(a.root.querySelectorAll('[data-pick]').length,0);
 await a.click('receipt-period',testMonth);assert.match(a.text(),/已选 1 份/);assert.match(a.text(),/已到账/);
 assert.equal(a.errors.length,0);
});

test('从月度报销夹直接拖入原件后默认选中且不提前生成报销单',async t=>{
 const a=await app(t),project=await a.store.save({kind:'project',title:'收票测试',goal:'测试',status:'进行中'});
 await a.refresh();await a.click('go','projects');await a.click('open-record',project.id);await a.click('go','reimbursement');
 const drop=a.root.querySelector('.receipt-drop'),event=new a.root.ownerDocument.defaultView.Event('drop',{bubbles:true,cancelable:true});
 event.dataTransfer={files:[{name:'票据.pdf',arrayBuffer:async()=>Uint8Array.of(11,23).buffer}]};
 drop.dispatchEvent(event);
 for(let i=0;i<200&&!a.root.querySelector('[data-pick]');i++)await new Promise(resolve=>setTimeout(resolve,10));
 assert.ok(event.defaultPrevented);
 assert.equal(a.root.querySelector('[data-pick]').dataset.pick,'票据.pdf');
 assert.match(a.text(),/已保存 1 份单据/);assert.match(a.text(),/已选 1 份/);
 const file=(await a.store.listReceipts(project.id,testMonth))[0];assert.equal(file.file.size,2);
 assert.equal((await require('../expenses').readExpenses(a.store,project.id,testMonth)).raw,null);
 assert.equal(a.errors.length,0);
});
