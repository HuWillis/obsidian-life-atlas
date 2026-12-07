// Life Atlas: self-contained Obsidian plugin. Sources are shipped alongside this file.
(function(externalRequire){
const modules={"./schema":function(module,exports,require){
const field=(key,label,type='text',required=false,options=null)=>({key,label,type,required,options});
const F=field;
const schemas={
project:{name:'项目',add:'新建项目',folder:'10 工作 / 01 项目',fields:[F('title','项目名称','text',true),F('goal','项目目标','textarea',true),F('next','下一步行动'),F('status','项目状态','select',true,['进行中','暂停','已完成','未设置']),F('due','目标日期','date')]},
schedule:{name:'排期任务',add:'新增任务',folder:'排期与分工',project:true,fields:[F('title','任务名称','text',true),F('requirement','关联需求'),F('owner','负责人'),F('collaborators','协作人'),F('start','计划开始','date'),F('end','计划结束','date'),F('hours','预计工时（小时）','decimal'),F('status','状态','select',true,['未开始','进行中','待验证','已完成','阻塞']),F('note','备注','textarea')]},
requirements:{name:'需求文档',folder:'需求',project:true,fields:[F('title','文档标题','text',true),F('goal','背景与目标','textarea',true),F('scope','需求范围','textarea'),F('accept','验收标准','textarea',true),F('status','状态','select',true,['草稿','待确认','已确认'])]},
decisions:{name:'方案决策',folder:'设计与决策',project:true,fields:[F('title','方案名称','text',true),F('options','备选方案与取舍','textarea',true),F('decision','选定方案与原因','textarea'),F('constraints','约束与待验证点','textarea')]},
development:{name:'开发排障记录',folder:'开发与排障',project:true,fields:[F('title','问题或实现主题','text',true),F('repro','现象与复现条件','textarea',true),F('cause','定位过程与根因','textarea'),F('fix','修复方案与验证结果','textarea')]},
validation:{name:'验证交付记录',folder:'验证与交付',project:true,fields:[F('title','验证主题','text',true),F('cases','验收用例与执行结果','textarea',true),F('result','结论','select',true,['待验证','通过','未通过']),F('links','交付物位置与待处理事项','textarea')]},
business:{name:'业务知识',folder:'10 工作 / 02 业务知识',fields:[F('title','知识标题','text',true),F('rules','业务概念与规则','textarea',true),F('boundary','适用边界','textarea'),F('source','来源与依据','textarea')]},
methods:{name:'工作方法',folder:'10 工作 / 03 工作方法',fields:[F('title','方法名称','text',true),F('scene','适用场景','textarea',true),F('steps','操作步骤','textarea',true),F('check','检查清单','textarea')]},
task:{name:'安排',add:'新增安排',fields:[F('title','安排内容','text',true),F('date','日期','date',true),F('time','开始时间','time'),F('area','所属领域','select',true,['工作','生活','学习']),F('priority','优先级','select',true,['普通','重要']),F('note','补充说明','textarea')]},
exercise:{name:'运动记录',add:'记录一次运动',folder:'20 生活 / 02 健康与运动',fields:[F('title','运动项目','text',true),F('date','运动日期','date',true),F('minutes','时长（分钟）','number',true),F('feeling','感受与身体状态','textarea')]},
trip:{name:'行程',add:'新建行程',folder:'20 生活 / 04 兴趣与出行',fields:[F('title','行程名称','text',true),F('destination','目的地','text',true),F('start','出发日期','date',true),F('end','返回日期','date',true),F('budget','预算（元）','money'),F('transport','往返交通与预订信息','textarea'),F('stay','住宿与预订信息','textarea')]},
stop:{name:'行程安排',add:'添加每日安排',fields:[F('date','行程日期','date',true),F('time','时间','time'),F('title','地点或活动','text',true),F('transport','交通方式'),F('note','预约与注意事项','textarea')]},
interest:{name:'兴趣活动',add:'计划兴趣活动',folder:'20 生活 / 04 兴趣与出行',fields:[F('title','活动名称','text',true),F('date','计划日期','date',true),F('plan','活动安排','textarea',true),F('takeaway','体验与收获','textarea')]},
study:{name:'学习笔记',add:'新增学习笔记',fields:[F('title','笔记标题','text',true),F('question','想解决的问题','textarea'),F('takeaway','学到了什么','textarea',true),F('evidence','实践或验证结果','textarea'),F('source','资料来源'),F('next','下一步实践')]},
experiment:{name:'实验记录',add:'新建实验',fields:[F('title','实验名称','text',true),F('hypothesis','目标与假设','textarea',true),F('setup','输入、基线与实验条件','textarea',true),F('result','结果与结论','textarea'),F('next','下一步')]},
course:{name:'阅读课程',add:'添加书籍或课程',folder:'30 学习 / 03 阅读与课程',fields:[F('title','书籍或课程名称','text',true),F('format','类型','select',true,['书籍','课程','专题']),F('total','总章节数（可暂不填写）','number'),F('completed','已完成章节数（可暂不填写）','number'),F('goal','学习目标','textarea'),F('next','下一章节或练习')]},
diary:{name:'日记',add:'写今日日记',folder:'40 日志 / 2026 / 日记',fields:[F('date','记录日期','date',true),F('title','日记标题','text',true),F('events','今天发生了什么','textarea',true),F('takeaway','今天的收获','textarea'),F('tomorrow','明天关注什么','textarea')]},
weekly:{name:'周回顾',add:'写周回顾',folder:'40 日志 / 2026 / 周月复盘',fields:[F('title','回顾标题','text',true),F('start','开始日期','date',true),F('end','结束日期','date',true),F('progress','本周进展','textarea',true),F('blocks','卡点与原因','textarea'),F('next','下周重点','textarea',true)]},
monthly:{name:'月回顾',add:'写月回顾',folder:'40 日志 / 2026 / 周月复盘',fields:[F('title','回顾标题','text',true),F('month','月份','month',true),F('progress','工作、生活、学习的变化','textarea',true),F('adjust','需要调整的方向','textarea'),F('next','下月重点','textarea',true)]},
cash:{name:'收支',add:'记一笔',folder:'20 生活 / 03 家庭与财务',fields:[F('date','日期','date',true),F('type','收支类型','select',true,['支出','收入']),F('amount','金额（元）','money',true),F('category','分类','text',true),F('account','账户','text',true),F('title','备注')]},
invest:{name:'投资流水',add:'记录投资交易',folder:'20 生活 / 03 家庭与财务',fields:[F('date','交易日期','date',true),F('title','资产名称','text',true),F('assetType','资产类别','select',true,['基金','股票','债券','其他']),F('type','交易类型','select',true,['买入','卖出','分红']),F('amount','成交总额或分红（元）','money',true),F('fee','手续费（元）','money'),F('units','份额或数量','decimal'),F('account','投资账户','text',true),F('note','备注','textarea')]}
};

schemas.healthNote={name:'健康笔记',add:'新增健康笔记',folder:'20 生活 / 02 健康与运动',fields:[F('title','笔记标题','text',true)]};
schemas.familyNote={name:'家庭事务',add:'新增家庭事务',folder:'20 生活 / 03 家庭与财务',fields:[F('title','事务标题','text',true)]};
schemas.inbox={name:'收件箱',fields:[F('type','记录类型','select',true,['随手记','学习收获','待解决问题']),F('text','记录内容','textarea',true)]};
for(const kind of ['business','methods','study','experiment','requirements','decisions','development','validation','healthNote','familyNote'])schemas[kind].document=true;
module.exports={schemas};

},
"./store":function(module,exports,require){
'use strict';
const {schemas}=require('./schema');
const crypto=require('node:crypto');
const topics={models:'30 学习/01 AI工程/模型与提示词',rag:'30 学习/01 AI工程/RAG',agent:'30 学习/01 AI工程/Agent',evaluation:'30 学习/01 AI工程/评测与优化',software:'30 学习/02 软件工程'};
const paths={healthNote:'20 生活/02 健康与运动',familyNote:'20 生活/03 家庭与财务',business:'10 工作/02 业务知识',methods:'10 工作/03 工作方法',task:'20 生活/01 日常事务',exercise:'20 生活/02 健康与运动',interest:'20 生活/04 兴趣与出行',cash:'20 生活/03 家庭与财务/收支',invest:'20 生活/03 家庭与财务/投资',inbox:'00 收件箱'};
const projectFolders={schedule:'排期与分工',requirements:'需求',decisions:'设计与决策',development:'开发与排障',validation:'验证与交付'};
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const validMonth=s=>/^\d{4}-(0[1-9]|1[0-2])$/.test(s);
function safeName(s,label='名称'){if(typeof s!=='string'||!s.trim()||s!==s.trim()||s==='.'||s==='..'||/[\\/:*?"<>|\u0000-\u001f]/.test(s)||s.startsWith('.')||s.endsWith('.')||Buffer.byteLength(s)>180)throw new Error(label+'无效：请勿使用路径字符、隐藏名称或过长名称');return s.normalize('NFC');}
function assertPath(p){if(!p||p.startsWith('/')||p.split('/').some(x=>x==='.'||x==='..'||!x)||p.split('/').length>5)throw new Error('文件路径或目录层级无效');return p;}
function parseDoc(text,parseYaml=JSON.parse){const original=text;text=text.replace(/\r\n/g,"\n");const m=text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);if(!m)return null;let meta;try{meta=parseYaml(m[1])}catch(e){if(/atlas_kind/.test(m[1]))throw new Error('工作台属性格式无效');return null;}if(!meta?.atlas_kind)return null;if(!schemas[meta.atlas_kind]||typeof meta.atlas_id!=='string')throw new Error('工作台记录类型或 ID 无效');const r={...meta,kind:meta.atlas_kind,id:meta.atlas_id,_folder:meta.atlas_folder,_raw:original};const body=text.slice(m[0].length);if(schemas[r.kind].document)r._body=body;for(const f of schemas[r.kind].fields.filter(f=>f.type==='textarea')){const re=new RegExp('<!-- atlas:'+f.key+' -->\\n([\\s\\S]*?)\\n<!-- /atlas:'+f.key+' -->');const match=body.match(re);if(!match&&!schemas[r.kind].document)throw new Error('缺少正文字段 '+f.label+'，请恢复字段标记后重试');r[f.key]=match?match[1]:'';}r.done=meta.done===true;return r;}
function encode(r,old,parseYaml){if(old)old=old.replace(/\r\n/g,"\n");let meta={},body='';if(old){const m=old.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);meta=parseYaml(m[1]);body=old.slice(m[0].length);}else body='# '+(r.title||'收件箱记录')+'\n\n';
if(schemas[r.kind].document&&r.atlas_editor==='native'){Object.assign(meta,{atlas_kind:r.kind,atlas_id:r.id,context:r.context||'',atlas_editor:'native',title:r.title});const content=Object.hasOwn(r,'body')?r.body:old?body:'# '+r.title+'\n\n';return '---\n'+JSON.stringify(meta,null,2)+'\n---\n'+content;}
Object.assign(meta,{atlas_kind:r.kind,atlas_id:r.id,context:r.context||'',atlas_folder:r._folder||'',done:r.done===true});
for(const f of schemas[r.kind].fields){const v=r[f.key]??'';if(f.type==='textarea'){const block='<!-- atlas:'+f.key+' -->\n'+v+'\n<!-- /atlas:'+f.key+' -->';const re=new RegExp('<!-- atlas:'+f.key+' -->\\n[\\s\\S]*?\\n<!-- /atlas:'+f.key+' -->');if(re.test(body))body=body.replace(re,()=>block);else body+='## '+f.label+'\n\n'+block+'\n\n';delete meta[f.key];}else meta[f.key]=v;}
body=body.replace(/^# .*\n/,()=> '# '+(r.title||'收件箱记录')+'\n');
return '---\n'+JSON.stringify(meta,null,2)+'\n---\n'+body;}
function validate(input,all,reading=false,existingFile=false){const s=schemas[input.kind];if(!s)throw new Error('未知记录类型');const r={...input};if(s.document&&Object.hasOwn(r,'body')&&typeof r.body!=='string')throw new Error('正文必须为文本');if(r.id&&!/^[a-zA-Z0-9_-]{1,80}$/.test(r.id))throw new Error('记录 ID 格式无效');for(const f of s.fields){if(reading&&r[f.key]!=null&&typeof r[f.key]!=='string'&&!(['number','decimal','money'].includes(f.type)&&typeof r[f.key]==='number'))throw new Error(f.label+'字段类型无效');const v=String(r[f.key]??'').trim();r[f.key]=v;if(f.required&&(!s.document||f.key==='title')&&!v)throw new Error('请填写'+f.label);if(v&&f.type==='select'&&!f.options.includes(v))throw new Error(f.label+'选项无效');if(v&&f.type==='date'&&!validDate(v))throw new Error('请填写有效日期');if(v&&f.type==='month'&&!validMonth(v))throw new Error('请填写有效月份');if(v&&f.type==='time'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))throw new Error('时间无效');if(v&&f.type==='money'&&!/^\d{1,9}(\.\d{1,2})?$/.test(v))throw new Error(f.label+'需为非负金额，最多两位小数');if(v&&['number','decimal'].includes(f.type)&&(!/^\d+(\.\d+)?$/.test(v)||!Number.isFinite(Number(v))))throw new Error(f.label+'需为非负数字');if(v.includes('<!-- atlas:')||v.includes('<!-- /atlas:'))throw new Error('正文不能包含保留的工作台字段标记');}
if(r.title&&!(s.document&&existingFile)&&!['task','cash','invest','inbox','schedule'].includes(r.kind))safeName(r.title,'标题');
if(r.kind==='schedule'&&r.requirement&&!reading){const req=all.find(x=>x.id===r.requirement),previous=all.find(x=>x.id===r.id);if(req?(req.kind!=='requirements'||req.context!==r.context):(!previous||previous.requirement!==r.requirement))throw new Error('关联需求必须属于当前项目；原需求已移除时可保留原关联或重新选择');}
if(r.context!=null&&typeof r.context!=='string')throw new Error('所属分类格式无效');const parent=all.find(x=>x.id===r.context);if(!reading&&s.project&&parent?.kind!=='project')throw new Error('所属项目不存在');if(!reading&&['study','experiment'].includes(r.kind)&&!Object.hasOwn(topics,r.context)&&parent?.kind!=='course')throw new Error('学习专题或课程不存在');if(!reading&&r.kind==='stop'&&parent?.kind!=='trip')throw new Error('所属行程不存在');if(r.start&&r.end&&r.end<r.start)throw new Error('结束日期不能早于开始日期');if(!reading&&r.kind==='stop'&&(r.date<parent.start||r.date>parent.end))throw new Error('安排日期须在行程范围内');if(r.kind==='trip'&&all.some(x=>x.kind==='stop'&&x.context===r.id&&(x.date<r.start||x.date>r.end)))throw new Error('已有行程安排超出新的日期范围');if(r.kind==='exercise'&&Number(r.minutes)<=0)throw new Error('运动时长须大于0');if(r.kind==='course'&&(r.total!==''||r.completed!=='')&&(!r.total||r.completed===''||!Number.isInteger(Number(r.total))||!Number.isInteger(Number(r.completed))||Number(r.total)<1||Number(r.completed)>Number(r.total)))throw new Error('总章节须为正整数，已完成章节不能超过总章节');if(['cash','invest'].includes(r.kind)&&Number(r.amount)<=0)throw new Error('金额须大于0');if(r.kind==='invest'&&r.type!=='买入'&&Number(r.fee)>Number(r.amount))throw new Error('手续费不能超过本次回款');
if(!['cash','invest','task','exercise','stop','inbox','schedule'].includes(r.kind)&&all.some(x=>x.kind===r.kind&&(x.context||'')===(r.context||'')&&x.title?.normalize('NFC').toLowerCase()===r.title?.normalize('NFC').toLowerCase()&&x.id!==r.id&&!(s.document&&existingFile&&r._path&&x._path&&r._path.split('/').slice(0,-1).join('/')!==x._path.split('/').slice(0,-1).join('/'))))throw new Error('当前分类已有同名记录');return r;}
class Store{
 constructor(io,parseYaml=JSON.parse){this.io=io;this.parseYaml=parseYaml;this.pending=Promise.resolve();}
 queue(fn){const p=this.pending.then(fn);this.pending=p.catch(()=>{});return p;}
 async load(){const out=[],warnings=[];for(const f of await this.io.list()){if(!f.path.endsWith('.md'))continue;try{const row=parseDoc(await this.io.read(f.path),this.parseYaml);if(row){if(schemas[row.kind].document)row.title=f.path.split('/').pop().slice(0,-3);out.push({...validate(row,[],true,true),_path:f.path,_mtime:Number(f.mtime)||0});}}catch(e){warnings.push({path:f.path,message:e.message});}}const counts=new Map();for(const r of out)counts.set(r.id,(counts.get(r.id)||0)+1);const valid=out.filter(r=>{if(counts.get(r.id)>1){warnings.push({path:r._path,message:'重复的记录 ID，请从栏目新建独立记录'});return false;}try{validate(r,out,false,true);return true}catch(e){warnings.push({path:r._path,message:e.message});return false}});valid.warnings=warnings;return valid;}

 folder(r,all){if(r.context!=null&&typeof r.context!=='string')throw new Error('所属分类格式无效');const parent=all.find(x=>x.id===r.context);if(projectFolders[r.kind])return '10 工作/01 项目/'+safeName(parent._folder||parent.title)+'/'+projectFolders[r.kind];if(r.kind==='project')return '10 工作/01 项目/'+safeName(r._folder||r.title);if(['study','experiment'].includes(r.kind))return topics[r.context]||'30 学习/03 阅读与课程/'+safeName(parent._folder||parent.title);if(r.kind==='course')return '30 学习/03 阅读与课程/'+safeName(r._folder||r.title);if(r.kind==='trip')return '20 生活/04 兴趣与出行/'+safeName(r._folder||r.title);if(r.kind==='stop')return '20 生活/04 兴趣与出行/'+safeName(parent._folder||parent.title)+'/每日安排';if(['diary','weekly','monthly'].includes(r.kind))return '40 日志/'+(r.date||r.start||r.month).slice(0,4)+'/'+(r.kind==='diary'?'日记':'周月复盘');return paths[r.kind];}
 async createDocument({kind,title,context='',body}={}){if(!schemas[kind]?.document)throw new Error('该类型不是自由正文文档');return this.save({kind,title,context,atlas_editor:'native',...(body===undefined?{}:{body:'# '+title+'\n\n'+body})});}
 save(input){return this.queue(async()=>{const all=await this.load(),r=validate(input,all,false,all.some(x=>x.id===input.id)),existing=r.id?all.find(x=>x.id===r.id):null;if(r.id&&!existing)throw new Error('原记录已被删除或移动，请刷新后重试');if(existing&&r._raw!==existing._raw)throw new Error('文件已被修改，请重新打开后保存');r.id=r.id||crypto.randomUUID();if(['project','trip','course'].includes(r.kind))r._folder=existing?existing._folder||existing.title:r.title;
const folder=this.folder(r,all);const repeat=['task','cash','invest','exercise','stop','inbox','schedule'].includes(r.kind);const short=(r.title||r.text||r.kind).replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').slice(0,36).trim()||r.kind;const filename=r.kind==='project'?'项目':r.kind==='course'?'阅读课程':r.kind==='trip'?'行程':repeat?(r.date||new Date().toISOString().slice(0,10))+' '+short+' '+r.id.slice(0,8):r.title;const target=existing?existing._path:assertPath(folder+'/'+safeName(filename)+'.md');const text=encode(r,existing?existing._raw:null,this.parseYaml);await this.io.mkdir(folder);if(existing)await this.io.update(target,existing._raw,text);else await this.io.create(target,text);return {...parseDoc(text,this.parseYaml),_path:target};});}
 remove(row){return this.queue(async()=>{assertPath(row._path);if(row._raw&&(await this.io.read(row._path))!==row._raw)throw new Error('文件已被修改，请刷新后删除');const target='.trash/life-atlas/'+crypto.randomUUID()+'-'+row._path.split('/').pop();await this.io.mkdir('.trash/life-atlas');await this.io.move(row._path,target);return {original:row._path,trash:target};});}
 restore(token){return this.queue(async()=>{assertPath(token.original);if(!token.trash.startsWith('.trash/life-atlas/'))throw new Error('恢复位置无效');await this.io.mkdir(token.original.split('/').slice(0,-1).join('/'));await this.io.move(token.trash,token.original);});}
 async receiptFolder(projectId,month){if(!validMonth(month))throw new Error('月份无效');const p=(await this.load()).find(x=>x.kind==='project'&&x.id===projectId);if(!p)throw new Error('所属项目不存在');return '90 附件/工作报销/'+safeName(p._folder||p.title)+'/'+month;}
 async listReceipts(projectId,month){const folder=await this.receiptFolder(projectId,month);return (await this.io.list()).filter(f=>f.path.startsWith(folder+'/')&&f.path.split('/').length===5&&!/\.(md|markdown)$/i.test(f.path)).map(f=>({id:f.path,_path:f.path,project:projectId,month,_mtime:Number(f.mtime)||0,file:{name:f.path.split('/').pop(),size:f.size}}));}
 importReceipts(projectId,month,files){return this.queue(async()=>{const folder=await this.receiptFolder(projectId,month);for(const f of files)safeName(f.name,'文件名');const result={added:0,duplicate:0,markdown:0};await this.io.mkdir(folder);for(const f of files){if(/\.(md|markdown)$/i.test(f.name)){result.markdown++;continue;}const p=assertPath(folder+'/'+f.name);if(await this.io.exists(p)){result.duplicate++;continue;}await this.io.create(p,f.data);result.added++;}return result;});}
}
module.exports={Store,validDate,validMonth,safeName,parseDoc,validate};

},
"./io":function(module,exports,require){
const {TFile}=require('obsidian');
function ioFor(app){const v=app.vault,a=v.adapter;return {
 async list(){async function walk(folder=''){const items=await a.list(folder),out=[];for(const p of items.files){if(p.split('/').some(x=>x.startsWith('.')))continue;const stat=await a.stat(p);if(stat)out.push({path:p,size:stat.size,mtime:stat.mtime});}for(const p of items.folders){if(p.split('/').some(x=>x.startsWith('.')))continue;out.push(...await walk(p));}return out;}return walk();},
 exists:p=>a.exists(p),
 async mkdir(p){let current='';for(const part of p.split('/')){current=current?current+'/'+part:part;if(!await a.exists(current)){try{await v.createFolder(current)}catch(e){if(!await a.exists(current))throw e;}}}},
 async read(p){const f=v.getAbstractFileByPath(p);return f instanceof TFile?v.read(f):a.read(p)},
 async create(p,data){if(typeof data==='string')await v.create(p,data);else await v.createBinary(p,data)},
 async update(p,expected,text){const f=v.getAbstractFileByPath(p);if(!(f instanceof TFile))throw new Error('文件已移动或不存在');await v.process(f,old=>{if(old!==expected)throw new Error('文件已被修改，请重新打开后保存');return text})},
 async move(from,to){if(await a.exists(to))throw new Error('目标已存在，未覆盖');const f=v.getAbstractFileByPath(from);if(f)await v.rename(f,to);else await a.rename(from,to)}
};}
module.exports={ioFor};

},
"./shell":function(module,exports,require){
module.exports="<header class=\"la-top\"><div class=\"la-brand\"><i data-lucide=\"map\" aria-hidden=\"true\"></i> Life Atlas <small>人生地图</small></div><div class=\"la-demo\">本地实时保存 · Git 自动同步</div></header>\n<div class=\"la-shell\"><aside class=\"la-side\"><nav class=\"la-nav\" aria-label=\"工作台主菜单\"></nav><div class=\"la-side-note\">从今天出发<br>让记录连接行动</div></aside><main class=\"la-main\"><nav class=\"la-breadcrumb\" aria-label=\"当前位置\"></nav><div class=\"la-content\"></div><footer class=\"la-bottom\"><span>Life Atlas · 工作 / 生活 / 学习</span><span>目录最多四层 · 内容只维护一份</span></footer></main></div>";

},
"./lists":function(module,exports,require){
'use strict';
const SIZE=20;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=v=>String(v??'').normalize('NFKC').toLocaleLowerCase();
const date=r=>r.date||r.start||(r.month?r.month+'-01':'');
const end=r=>r.end||r.date||(r.month?r.month+'-31':date(r));
const identity=r=>String(r._path||r.id||r.title||r.file?.name||'');
function compare(sort='modified'){
 return (a,b)=>{
  let n=0;
  if(sort==='date-desc')n=date(b).localeCompare(date(a));
  else if(sort==='date-asc')n=(date(a)+(a.time||'99')).localeCompare(date(b)+(b.time||'99'));
  else if(sort==='time')n=(a.time||'99').localeCompare(b.time||'99');
  else n=(Number(b._mtime)||0)-(Number(a._mtime)||0);
  return n||identity(a).localeCompare(identity(b));
 };
}
function select(rows,state,options={}){
 const q=text(state.query).trim();let error='',from='',to='';
 if(options.dates&&state.period==='month'&&state.month){from=state.month+'-01';to=state.month+'-31';}
 if(options.dates&&state.period==='range'){from=state.from||'';to=state.to||'';if(from&&to&&from>to)error='开始日期不能晚于结束日期。';}
 const matched=rows.filter(r=>!error&&(!q||text(options.search?options.search(r):r.title||r.text||r.file?.name).includes(q))&&(!from||end(r)>=from)&&(!to||date(r)&&date(r)<=to)&&(options.filters||[]).every(f=>{const value=state[f.key];if(!value)return true;const actual=f.value?f.value(r):r[f.key];return f.key==='status'&&value==='__unfinished'?actual!=='已完成':String(actual??'')===value;})).slice().sort(options.compare||compare(options.sort));
 const pages=Math.max(1,Math.ceil(matched.length/SIZE));state.page=Math.min(pages,Math.max(1,Math.trunc(Number(state.page)||1)));
 return {items:matched.slice((state.page-1)*SIZE,state.page*SIZE),matched,total:matched.length,page:state.page,pages,error};
}
function controls(key,state,options={}){
 const attrs=field=>`data-list-key="${esc(key)}" data-list-filter="${field}"`;
 const input=(field,label,type='text')=>`<label>${label}<input class="la-input" type="${type}" ${attrs(field)} value="${esc(state[field])}"${field==='query'?' placeholder="'+esc(options.searchLabel||'搜索标题')+'"':''}></label>`;
 const selectField=(field,label,items)=>{const choices=items.slice();if(state[field]&&!choices.some(([v])=>v===state[field]))choices.push([state[field],state[field]]);return `<label>${label}<select class="la-input" ${attrs(field)}>${choices.map(([v,t])=>`<option value="${esc(v)}"${String(state[field]||'')===v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;};
 return `<div class="la-list-controls" data-list-controls="${esc(key)}">${input('query','搜索')}${options.dates?selectField('period','时间范围',[['all','全部时间'],['month','按月'],['range','自定日期']])+(state.period==='month'?input('month','月份','month'):state.period==='range'?input('from','开始日期','date')+input('to','结束日期','date'):''):''}${(options.filters||[]).map(f=>selectField(f.key,f.label,[['','全部'],...f.options])).join('')}<button type="button" class="la-button secondary" data-act="list-clear" data-list-key="${esc(key)}">清除筛选</button></div>`;
}
function pager(key,result){
 const button=(label,p,disabled)=>`<button type="button" class="la-button secondary" data-act="list-page" data-list-key="${esc(key)}" data-value="${p}"${disabled?' disabled':''}>${label}</button>`;
 return `${result.error?`<p class="la-feedback" role="alert">${esc(result.error)}</p>`:''}<div class="la-pagination" data-pagination="${esc(key)}"><span class="la-small la-muted" aria-live="polite">共 ${result.total} 条 · 第 ${result.page} / ${result.pages} 页 · 每页 ${SIZE} 条</span><div>${button('上一页',result.page-1,result.page<=1)}${button('下一页',result.page+1,result.page>=result.pages)}</div></div>`;
}
module.exports={select,controls,pager,compare};

},
"./schedule":function(module,exports,require){
'use strict';
const {schemas}=require('./schema');
const lists=require('./lists');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(act,label,value='',cls='la-button')=>`<button type="button" class="${cls}" data-act="${act}" data-value="${esc(value)}">${label}</button>`;
const options=(items,value)=>items.map(([v,label])=>`<option value="${esc(v)}"${v===value?' selected':''}>${esc(label)}</option>`).join('');
function requirementOptions(rows,requirements){const items=requirements.map(r=>[r.id,r.title]);for(const r of rows)if(r.requirement&&!items.some(([id])=>id===r.requirement))items.push([r.requirement,'原需求已移除']);return items;}
function table(rows,requirements,filters,key='schedule'){
 const reqs=requirementOptions(rows,requirements),owners=[...new Set(rows.map(r=>r.owner).filter(Boolean))].sort();
 if(filters.owner&&!owners.includes(filters.owner))owners.push(filters.owner);
 if(filters.requirement&&!reqs.some(([id])=>id===filters.requirement))reqs.push([filters.requirement,'原需求已移除']);
 const result=lists.select(rows,filters,{sort:'date-asc',filters:[{key:'requirement'},{key:'owner'},{key:'status'}]}),visible=result.items;
 const filter=(id,label,items,value)=>`<label>${label}<select class="la-input" id="schedule-${id}">${options([['','全部'],...items],value)}</select></label>`;
 return `<div class="finance-toolbar"><div class="finance-filters">${filter('requirement','关联需求',reqs,filters.requirement)}${filter('owner','负责人',owners.map(x=>[x,x]),filters.owner)}${filter('status','状态',[['__unfinished','未完成'],...schemas.schedule.fields.find(f=>f.key==='status').options.map(x=>[x,x])],filters.status)}</div>${button('new','＋ 新增任务','schedule')}</div>
 <section class="la-box"><div class="la-box-head"><h2>排期与分工</h2><span class="la-small la-muted">显示 ${result.total} / ${rows.length} 项任务</span></div>${lists.controls(key,filters)}<div class="ledger-scroll"><table class="ledger-table la-schedule-table"><thead><tr>${['任务 / 关联需求','负责人 / 协作人','计划开始','计划结束','预计工时','状态','备注','操作'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${visible.length?visible.map(r=>`<tr data-schedule-row="${esc(r.id)}"><td><strong>${esc(r.title)}</strong><div class="la-small la-muted">${esc(r.requirement?(reqs.find(([id])=>id===r.requirement)?.[1]||'原需求已移除'):'未关联需求')}</div></td><td>${esc(r.owner||'待分配')}<div class="la-small la-muted">${r.collaborators?'协作：'+esc(r.collaborators):'—'}</div></td><td>${esc(r.start||'待排期')}</td><td>${esc(r.end||'待排期')}</td><td>${r.hours!==''&&r.hours!=null?esc(r.hours)+' 小时':'—'}</td><td><span class="la-tag">${esc(r.status)}</span></td><td class="la-schedule-note">${esc(r.note||'—')}</td><td><div class="ledger-actions">${button('edit','编辑',r.id,'la-link')}${button('delete','删除',r.id,'la-link')}</div></td></tr>`).join(''):`<tr><td colspan="8">${rows.length?'没有符合筛选条件的任务。':'还没有排期任务，点击「新增任务」开始拆分需求。'}</td></tr>`}</tbody></table></div>${lists.pager(key,result)}</section><p class="la-caption">可先拆任务，再填写负责人和排期。预计工时按小时记录；任务独立于今日行动安排。</p>`;
}
function editor(data,requirements,message){
 const reqs=requirementOptions([data],requirements);
 const fields=schemas.schedule.fields.map(f=>{
  const val=data[f.key]??'';let control;
  if(f.key==='requirement')control=`<select class="la-input" data-field="requirement">${options([['','暂不关联'],...reqs],val)}</select>`;
  else if(f.type==='select')control=`<select class="la-input" data-field="${f.key}">${options(f.options.map(x=>[x,x]),val)}</select>`;
  else if(f.type==='textarea')control=`<textarea class="la-input" data-field="${f.key}" rows="4">${esc(val)}</textarea>`;
  else control=`<input class="la-input" data-field="${f.key}" type="${f.type==='decimal'?'text':f.type}"${f.type==='decimal'?' inputmode="decimal"':''} value="${esc(val)}"${f.required?' required':''}>`;
  return `<label class="${['title','requirement','note'].includes(f.key)?'field-wide':''}">${f.label}${f.required?' *':''}${control}</label>`;
 }).join('');
 const title=data.id?'编辑排期任务':'新增排期任务';
 return `<dialog class="la-schedule-dialog" aria-label="${title}"><div class="la-box-head"><h2>${title}</h2>${button('cancel','取消','','la-button secondary')}</div><div class="edit-grid">${fields}</div><p class="la-caption">任务名称必填；负责人和日期可以稍后补充。</p><p class="la-feedback" role="alert">${esc(message)}</p><div class="edit-actions">${button('save','保存任务')}</div></dialog>`;
}
module.exports={table,editor};

},
"./expenses":function(module,exports,require){
'use strict';
const {randomUUID}=require('node:crypto');
const {safeName}=require('./store');

const states=['待整理','待提交','待到账','已到账'];
const looseId=name=>'file:'+name;
function amountInCents(input){
 const value=String(input??'').trim();
 if(!value)return null;
 if(!/^\d{1,9}(\.\d{1,2})?$/.test(value)||Number(value)<=0)throw new Error('金额须大于零，最多两位小数');
 return Math.round(Number(value)*100);
}
function validateLedger(rows){
 if(!Array.isArray(rows))throw new Error('报销台账格式无效');
 const ids=new Set(),files=new Set();
 for(const row of rows){
  if(!row||typeof row.id!=='string'||!row.id||row.id.startsWith('file:')||ids.has(row.id)||typeof row.title!=='string'||!Array.isArray(row.files)||!row.files.length||!states.includes(row.status))throw new Error('报销台账记录无效');
  if(row.status==='待整理'?row.cents!==null:!Number.isSafeInteger(row.cents)||row.cents<=0)throw new Error('金额与报销状态不一致');
  ids.add(row.id);
  for(const name of row.files){
   if(safeName(name)!==name||files.has(name))throw new Error('单据文件名无效或已被重复关联');
   files.add(name);
  }
 }
}
async function snapshot(store,project,month){
 const folder=await store.receiptFolder(project,month),path=folder+'.报销.json';
 const raw=await store.io.exists(path)?await store.io.read(path):null;
 const rows=raw===null?[]:JSON.parse(raw);
 validateLedger(rows);
 return {folder,path,raw,rows};
}
async function readExpenses(store,project,month){
 const {raw,rows}=await snapshot(store,project,month);
 return {raw,rows};
}
function expenseRows(records,receipts){
 const found=new Map(receipts.map(r=>[r.file.name,r])),linked=new Set(records.flatMap(r=>r.files));
 const loose=receipts.filter(r=>!linked.has(r.file.name)).map(r=>({id:looseId(r.file.name),title:r.file.name,files:[r.file.name],status:'待整理',cents:null}));
 return [...records,...loose].map(r=>({...r,_mtime:Math.max(...r.files.map(n=>found.get(n)?._mtime||0))}));
}
function writeExpense(store,project,month,expected,change){
 return store.queue(async()=>{
  const {folder,path,raw,rows}=await snapshot(store,project,month);
  if(raw!==expected)throw new Error('台账已变化，请关闭弹窗并刷新后重试');
  const receipts=await store.listReceipts(project,month),all=expenseRows(rows,receipts);
  const uploads=change.uploads||[];
  if(change.action==='advance'){
   const ids=new Set(change.ids),source=change.target==='待到账'?'待提交':change.target==='已到账'?'待到账':null;
   const picked=rows.filter(r=>ids.has(r.id));
   if(!source||!ids.size||picked.length!==ids.size||picked.some(r=>r.status!==source))throw new Error('请选择同一报销状态的费用');
   for(const row of picked)row.status=change.target;
  }else{
   const old=change.id?all.find(r=>r.id===change.id):null;
   if(change.id&&!old)throw new Error('费用已变更，请刷新');
   const cents=amountInCents(change.amount);
   if(old&&states.indexOf(old.status)>=2&&cents!==old.cents)throw new Error('已提交费用的金额不可更改');
   const files=[...(old?.files||[])],linked=new Set(rows.flatMap(r=>r.files));
   for(const name of change.attach||[]){
    if(linked.has(name)||!receipts.some(r=>r.file.name===name))throw new Error('所选单据已变更');
    if(!files.includes(name))files.push(name);
   }
   for(const upload of uploads){
    const name=safeName(upload.name,'文件名');
    if(/\.(md|markdown)$/i.test(name)||files.includes(name)||linked.has(name)||await store.io.exists(folder+'/'+name))throw new Error('文件名重复或格式无效：'+name);
    files.push(name);
   }
   if(!files.length)throw new Error('请至少选择一份单据');
   const row={id:old&&!old.id.startsWith('file:')?old.id:randomUUID(),title:String(change.title||'').trim()||files[0],files,cents,status:cents===null?'待整理':old&&states.indexOf(old.status)>=2?old.status:'待提交'};
   const index=rows.findIndex(r=>r.id===row.id);
   if(index<0)rows.push(row);else rows[index]=row;
  }
  validateLedger(rows);
  await store.io.mkdir(folder);
  // Originals are written first. If the index write fails they remain discoverable as loose receipts.
  const written=[];
  try{
   for(const upload of uploads){
    await store.io.create(folder+'/'+safeName(upload.name),upload.data);
    written.push(upload.name);
   }
   const next=JSON.stringify(rows,null,2)+'\n';
   if(raw===null)await store.io.create(path,next);else await store.io.update(path,raw,next);
  }catch(error){
   if(!written.length)throw error;
   throw new Error('台账未保存。已归档的原件：'+written.join('、')+'。请关闭弹窗并重新进入本月，从待整理单据中选择。原因：'+error.message);
  }
 });
}
module.exports={states,expenseRows,readExpenses,writeExpense};

},
"./expense-ui":function(module,exports,require){
'use strict';

function monthOffset(month, offset) {
 const [year, number] = month.split('-').map(Number);
 const index = year * 12 + number - 1 + offset;
 return Math.floor(index / 12) + '-' + String((index % 12) + 1).padStart(2, '0');
}

module.exports = function expenseDesk({root, api, esc, btn, box, money, listView, render, operation, reload, scope}) {
 let loaded, version, records = [], receipts = [], archive = false, dialog;
 // Store exceptions so newly received files are selected without losing manual choices on refresh.
 const excluded = new Set();
 const scopeKey = () => JSON.stringify(scope());
 const action = (name, label, value = '', css = 'la-button secondary') => btn('expense-' + name, label, value, css);
 const current = () => loaded === scopeKey();
 function reset() {
  archive = false;
  excluded.clear();
  loaded = null;
 }
 function set(project, month, ledger, files) {
  const key = JSON.stringify([project, month]);
  if (key !== scopeKey()) return;
  if (loaded !== key) excluded.clear();
  loaded = key;
  version = ledger.raw;
  records = ledger.rows;
  receipts = files;
  const available = new Set(pending().map(r => r.file.name));
  for (const name of excluded) if (!available.has(name)) excluded.delete(name);
 }
 function pending() {
  if (!current()) return [];
  const linked = new Set(records.flatMap(r => r.files));
  return receipts.filter(r => !linked.has(r.file.name));
 }
 function monthRail(month) {
  const now = new Date(), thisMonth = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0');
  const periods = [...new Set([thisMonth, monthOffset(thisMonth,-1), monthOffset(thisMonth,-2), month])].sort().reverse();
  const buttons = periods.map(value => {
   return btn('receipt-period', (value.slice(0,4) === thisMonth.slice(0,4) ? '' : value.slice(0,4) + ' 年 ') + Number(value.slice(5)) + ' 月', value, 'la-pill' + (value === month ? ' active' : ''));
  });
  return '<nav class="expense-months" aria-label="切换报销月份">' + buttons.join('') + '</nav>';
 }
 function claims(month) {
  const v = listView('claims:' + scopeKey(), current() ? records : []);
  const rows = v.items.map(row => {
   const status = row.status === '待整理' ? '待补金额' : row.status;
   const next = row.status === '待提交' ? '标记已提交' : row.status === '待到账' ? '确认到账' : '';
   return '<tr><td>' + action('edit',esc(row.title),row.id,'la-link') + '</td><td>' + row.files.length +
    ' 份附件</td><td>' + (row.cents === null ? '—' : money(row.cents)) + '</td><td>' + esc(status) +
    '</td><td>' + (next ? action('advance',next,row.id) : '') + '</td></tr>';
  });
  const table = '<div class="ledger-scroll"><table class="ledger-table"><thead><tr><th>报销单</th><th>附件</th><th>金额</th><th>状态</th><th>操作</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  return box('本月报销单', rows.length ? table + (v.pages > 1 ? v.pager : '') : '<p class="la-empty">本月还没有报销单。</p>',
   btn('receipt-period','查看上月',monthOffset(month,-1),'la-link'));
 }
 function page(feedback = '') {
  const month = scope()[1], files = pending(), count = files.filter(r => !excluded.has(r.file.name)).length;
  const v = listView('pending:' + scopeKey(), files);
  const drop = '<section class="receipt-drop expense-drop"><label class="receipt-picker">拖入本月单据，或选择文件<input id="receipt-files" type="file" multiple aria-label="选择本月单据"></label></section>';
  const items = v.items.map(r => '<div class="expense-file"><input type="checkbox" data-pick="' + esc(r.file.name) +
   '" aria-label="选择 ' + esc(r.file.name) + '"' + (excluded.has(r.file.name) ? '' : ' checked') + '>' +
   btn('receipt-open',esc(r.file.name),r.id,'la-link') + '</div>');
  const head = files.length ? '<label class="expense-file"><input type="checkbox" data-pick-all ' +
   (count === files.length ? 'checked' : '') + ' aria-checked="' + (count && count < files.length ? 'mixed' : String(count > 0)) + '">全选本月待报单据（' + files.length + ' 份）</label>' : '';
  const footer = '<div class="expense-selection"><span aria-live="polite">已选 ' + count + ' 份</span><button type="button" data-act="expense-generate" class="la-button"' +
   (count ? '' : ' disabled') + '>生成本月报销单</button></div>';
  const body = drop + feedback + head + (items.join('') || '<p class="la-empty">本月没有待报单据。</p>') + (v.pages > 1 ? v.pager : '') + footer;
  return '<div class="expense-layout">' + monthRail(month) + '<div class="expense-main">' + box(Number(month.slice(5)) + ' 月待报单据',body) + claims(month) + '</div></div>';
 }
 function close() { dialog?.remove(); dialog = null; }
 function form(row, names) {
  const [project, month] = scope(), expected = version;
  const defaultTitle = Number(month.slice(5)) + ' 月报销单';
  const locked = row && ['待到账','已到账'].includes(row.status);
  const originals = new Map(receipts.map(r => [r.file.name,r]));
  const links = names.map(name => originals.has(name)
   ? '<button type="button" class="la-link" data-original="' + esc(originals.get(name)._path) + '">' + esc(name) + '</button>'
   : '<span>' + esc(name) + '（文件缺失）</span>');
  const heading = row ? '报销单详情' : '生成本月报销单';
  dialog = root.ownerDocument.createElement('dialog');
  dialog.className = 'la-editor-dialog';
  dialog.setAttribute('aria-label', heading);
  dialog.innerHTML = box(heading,'<form class="expense-form"><p class="la-caption">' + esc(month) + ' · ' + names.length + ' 份原始单据</p><details><summary>查看附件</summary><div class="expense-originals">' + links.join('') +
   '</div></details><label>报销单名称<input name="title" class="la-input" maxlength="160" required value="' + esc(row?.title || defaultTitle) +
   '"></label><label>报销总额（元）<input type="number" name="amount" class="la-input" min="0.01" max="999999999.99" step="0.01" placeholder="可稍后填写" value="' +
   (row?.cents != null ? (row.cents/100).toFixed(2) : '') + '"' + (locked ? ' readonly' : '') + '></label><p class="la-feedback" role="alert"></p><div class="edit-actions"><button type="button" data-dismiss class="la-button secondary">取消</button><button type="submit" class="la-button">' +
   (row ? '保存' : '生成报销单') + '</button></div></form>');
  root.append(dialog);
  const field = selector => dialog.querySelector(selector), feedback = field('[role=alert]');
  let saving = false;
  dialog.querySelectorAll('[data-original]').forEach(b => b.onclick = () => api.open(b.dataset.original).catch(e => feedback.textContent = e.message));
  field('[data-dismiss]').onclick = () => { if (!saving) close(); };
  dialog.oncancel = e => { e.preventDefault(); if (!saving) close(); };
  field('form').onsubmit = async e => {
   e.preventDefault();
   if (saving) return;
   const title = field('[name=title]').value.trim();
   if (!title) { feedback.textContent = '请填写报销单名称'; return; }
   saving = true;
   const controls = [...dialog.querySelectorAll('button,input')];
   controls.forEach(c => c.disabled = true);
   try {
    await api.writeExpense(project,month,expected,{id:row?.id,title,amount:field('[name=amount]').value,attach:row ? [] : names});
   } catch (err) {
    feedback.textContent = err.message;
    controls.forEach(c => c.disabled = false);
    saving = false;
    return;
   }
   close();
   await operation(reload);
  };
  if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open','');
 }
 root.addEventListener('change',e => {
  if (e.target.hasAttribute('data-pick-all')) {
   excluded.clear();
   if (!e.target.checked) for (const file of pending()) excluded.add(file.file.name);
  } else if (e.target.hasAttribute('data-pick')) {
   const name = e.target.dataset.pick;
   if (e.target.checked) excluded.delete(name); else excluded.add(name);
  } else return;
  render();
 });
 async function handle(act,value) {
  if (act === 'expense-view') { archive = value === 'archive'; render(); return; }
  if (!current()) return;
  if (act === 'expense-generate') {
   const names = pending().map(r => r.file.name).filter(n => !excluded.has(n));
   if (names.length) form(null,names);
   return;
  }
  const row = records.find(r => r.id === value);
  if (!row) return;
  if (act === 'expense-edit') form(row,row.files);
  if (act === 'expense-advance') {
   const target = row.status === '待提交' ? '待到账' : row.status === '待到账' ? '已到账' : null;
   if (target) await operation(async () => { await api.writeExpense(...scope(),version,{action:'advance',target,ids:[row.id]}); await reload(); });
  }
 }
 return {set,page,reset,handle,close,editing:()=>!!dialog,archive:()=>archive,linked:name=>current()&&records.some(r=>r.files.includes(name)),
  tabs:()=>'<div class="la-pills">'+action('view','月度报销夹','ledger','la-pill '+(!archive?'active':''))+action('view','原始文件','archive','la-pill '+(archive?'active':''))+'</div>'};
};

},
"./ui":function(module,exports,require){

'use strict';
const {schemas}=require('./schema');
const scheduleUI=require('./schedule');
const lists=require('./lists');
module.exports=function mount(root,api,initial){
const nav=root.querySelector('.la-nav'),content=root.querySelector('.la-content'),crumb=root.querySelector('.la-breadcrumb');
const dateString=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
let TODAY=dateString(new Date());
let composing=false,busy=false,disposed=false,warnings=initial.warnings||[];
const report=e=>{message='操作未完成：'+e.message;render();api.error(e);};
async function operation(fn){if(busy)return;busy=true;root.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=true);try{await fn()}catch(e){report(e)}finally{busy=false;if(!disposed)render();}}
function replaceAll(all){warnings=all.warnings||[];records.splice(0,records.length,...all.filter(r=>!['task','inbox'].includes(r.kind)));tasks.splice(0,tasks.length,...all.filter(r=>r.kind==='task'));inbox.splice(0,inbox.length,...all.filter(r=>r.kind==='inbox'));}

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<i data-lucide="${n}" aria-hidden="true"></i>`;
const btn=(act,label,value='',cls='la-button')=>`<button type="button" class="${cls} cursor-interaction" data-act="${act}" data-value="${esc(value)}">${label}</button>`;
const go=(p,label,cls='la-link')=>btn('go',label,p,cls);
const box=(title,body,act='')=>`<section class="la-box"><div class="la-box-head"><h2>${title}</h2>${act}</div>${body}</section>`;
const hero=(title,sub,action='')=>`<div class="la-hero"><div><div class="la-eyebrow">LIFE ATLAS / DAILY WORKSPACE</div><h1>${esc(title)}</h1><p class="la-subtitle">${esc(sub)}</p></div>${action}</div>`;
const empty=(text)=>`<p class="la-empty">${text}</p>`;
const money=n=>new Intl.NumberFormat('zh-CN',{style:'currency',currency:'CNY'}).format(n/100);
const records=initial.filter(r=>!['task','inbox'].includes(r.kind)),tasks=initial.filter(r=>r.kind==='task'),inbox=initial.filter(r=>r.kind==='inbox');
let page='home',projectId='',tripId='',courseId='',tab='',editor=null,selected='',message='',planDate=TODAY,month=TODAY.slice(0,7),draft='',draftType='学习收获',deleted=null;
let pendingOpen=null;
const listStates=new Map();
function listState(key,defaults={}){if(!listStates.has(key))listStates.set(key,{page:1,query:'',...defaults});return listStates.get(key);}
function listView(key,rows,options={},defaults={}){const state=listState(key,defaults),result=lists.select(rows,state,options);return {...result,controls:lists.controls(key,state,options),pager:lists.pager(key,result)};}
const choices=(rows,key)=>[...new Set(rows.map(r=>r[key]).filter(Boolean))].sort().map(v=>[v,v]);
function scheduleState(){return listState('schedule:'+projectId,{requirement:'',owner:'',status:'__unfinished'});}
function taskList(rows,key){const v=listView(key,rows,{sort:'time',filters:[{key:'completion',label:'完成状态',options:[['no','未完成'],['yes','已完成']],value:r=>r.done?'yes':'no'}]});return v.controls+taskRows(v.items)+v.pager;}
const names={home:'总览',work:'工作',life:'生活',learn:'学习',inbox:'收件箱',review:'日志与回顾'};
const icons={home:'layout-dashboard',work:'briefcase-business',life:'coffee',learn:'book-open',inbox:'inbox',review:'calendar-days'};
const labels={schedule:'排期与分工',reimbursement:'工作报销',projects:'项目中心',project:'项目首页',requirements:'需求',decisions:'设计与决策',development:'开发与排障',validation:'验证与交付',business:'业务知识',methods:'工作方法',dailyplan:'日常事务',health:'健康与运动',finance:'家庭与财务',travel:'行程规划',trip:'行程详情',interests:'兴趣活动',ai:'AI工程',models:'模型与提示词',rag:'RAG',agent:'Agent',evaluation:'评测与优化',software:'软件工程',reading:'阅读与课程',course:'阅读课程详情',daily:'今日记录',weekly:'周回顾',monthly:'月回顾',captured:'收件箱记录'};
const topics=['models','rag','agent','evaluation','software'];
const projectKinds=['requirements','decisions','development','validation'];
const workPages=['schedule','reimbursement','projects','project',...projectKinds,'business','methods'];
const lifePages=['dailyplan','health','finance','travel','trip','interests'];
const learnPages=['ai',...topics,'reading','course'];
const owner=p=>names[p]?p:workPages.includes(p)?'work':lifePages.includes(p)?'life':learnPages.includes(p)?'learn':['daily','weekly','monthly'].includes(p)?'review':p==='captured'?'inbox':'home';
const get=id=>records.find(r=>r.id===id);
const amount=v=>Math.round(Number(v||0)*100);
const currentProject=()=>get(projectId);
const topicTitle=k=>labels[k]||get(k)?.title||k;
const contextFor=kind=>schemas[kind].project?projectId:['study','experiment'].includes(kind)?(page==='course'?courseId:page):kind==='stop'?tripId:'';
function navigate(p){pendingOpen=null;page=p;tab='';editor=null;selected='';message='';render();api.scrollTop?.();}
function cards(items,cls=''){return `<div class="la-entry-grid ${cls}">${items.map(([p,t,d,i])=>go(p,`${icon(i)}<h3>${t}</h3><span>${d}</span>`,'la-entry')).join('')}</div>`;}
function scoped(kind,context=contextFor(kind)){return records.filter(r=>r.kind===kind&&(!context||r.context===context));}
function listActions(kind){return btn('new', '＋ '+(schemas[kind].add||'新增'+schemas[kind].name),kind);}
function recordRows(kind,context,summary=false){
 const rows=scoped(kind,context),key=kind+':'+(context||''),dates=['diary','weekly','monthly','exercise','interest'].includes(kind);
 const status=schemas[kind].fields.find(f=>f.key==='status'&&f.options);
 const options={dates,sort:dates?'date-desc':'modified',filters:[...(status?[{key:'status',label:'状态',options:status.options.map(v=>[v,v])}]:[]),...(rows.some(r=>r.atlas_section)?[{key:'atlas_section',label:'专题分类',options:choices(rows,'atlas_section')}]:[])]};
 const v=summary?{items:rows.filter(r=>kind!=='project'||r.status==='进行中').sort(lists.compare()).slice(0,5),controls:'',pager:''}:listView(key,rows,options,{period:dates?'month':'all',month:TODAY.slice(0,7),status:''});
 return v.controls+(v.items.length?v.items.map(r=>`<div class="la-row"><div>${btn('open-record',esc(r.title||r.date),r.id,'la-link')}<p class="la-small la-muted">${esc(r.atlas_section||r.status||r.date||r.month||(schemas[kind].document?'笔记':'本次记录'))}${kind==='course'?' · '+esc(courseProgress(r)):''}</p></div><div class="edit-actions">${schemas[kind].document?'':btn('open-file','原文',r.id,'la-link')}${btn('edit',schemas[kind].document?'编辑正文':'编辑',r.id,'la-button secondary')}</div></div>`).join(''):empty(rows.length?'没有符合筛选条件的记录，可调整或清除筛选。':'还没有'+schemas[kind].name+'，可使用上方按钮新增。'))+v.pager;
}
function editorUI(){if(!editor)return '';const {kind,data}=editor,s=schemas[kind];const form=`<div class="la-section">${box((data.id?'编辑':'新增')+s.name,`<div class="edit-grid">${(s.document?s.fields.filter(f=>f.key==='title'):s.fields).map(f=>`<label class="${f.type==='textarea'?'field-wide':''}">${f.label}${f.required?' *':''}${f.type==='textarea'?`<textarea class="la-input" data-field="${f.key}">${esc(data[f.key])}</textarea>`:f.type==='select'?`<select class="la-input" data-field="${f.key}">${f.options.map(v=>`<option${data[f.key]===v?' selected':''}>${v}</option>`).join('')}</select>`:`<input class="la-input" data-field="${f.key}" type="${['money','decimal'].includes(f.type)?'text':f.type}" ${['money','decimal','number'].includes(f.type)?'inputmode="decimal"':''} value="${esc(data[f.key])}">`}</label>`).join('')}</div><p class="la-caption">${s.document?'只需填写标题，创建后进入 Obsidian 原生编辑器。':'* 必填 · 保存到本地笔记库 · 支持打开原文继续编辑'}</p><div class="edit-actions">${btn('save',s.document?'创建并开始写':'保存'+s.name)}${btn('cancel','取消','','la-button secondary')}</div><p class="la-feedback" role="alert">${esc(message)}</p>`)}</div>`;return `<dialog class="la-editor-dialog" aria-label="${data.id?'编辑':'新增'}${esc(s.name)}">${form}</dialog>`;}
function detailUI(kind){const r=get(selected);if(schemas[kind].document||!r||r.kind!==kind||editor)return '';return `<section class="la-section">${box(esc(r.title||r.date),schemas[kind].fields.filter(f=>f.key!=='title').map(f=>`<div class="detail-field"><h3>${f.label}</h3><p>${esc(r[f.key])||'尚未填写'}</p></div>`).join(''),btn('open-file','打开原文',r.id,'la-button secondary')+' '+btn('edit','编辑',r.id))}</section>`;}
function center(kind,context){return box(schemas[kind].name+'列表',recordRows(kind,context),listActions(kind))+detailUI(kind);}
function notice(){return message&&!editor?`<p class="la-feedback" role="status">${esc(message)} ${pendingOpen?btn('retry-open','重新打开正文','','la-link'):''} ${deleted?btn('undo','撤销删除','','la-link'):''}</p>`:'';}
function taskRows(rows){return rows.length?rows.map(t=>`<div class="la-task ${t.done?'done':''}"><input type="checkbox" aria-label="完成：${esc(t.title)}" data-check="${esc(t.id)}" ${t.done?'checked':''}><div class="la-task-text"><span class="la-task-title">${esc(t.title)}</span><div class="la-task-meta"><span>${esc(t.date)} ${esc(t.time||'待定时间')}</span><span>${esc(t.area)} · ${esc(t.priority)}</span></div></div>${btn('edit-task','编辑',t.id,'la-link la-small')}</div>`).join(''):empty('还没有安排，可点击上方按钮新增。');}
function planner(context='',area='',summary=false){const rows=tasks.filter(t=>t.date===planDate&&(!context||t.context===context)&&(!area||t.area===area));return box(context==='health'?'运动计划':context?'行动安排':'今日安排',`<div class="finance-toolbar"><label class="la-small">查看日期<input class="la-input" type="date" id="plan-date" value="${esc(planDate)}"></label>${btn('new-task','＋ '+(context==='health'?'安排运动':context?'新增行动':'新增安排'),context||area)}</div>${summary?taskRows(rows.slice().sort(lists.compare('time')).slice(0,5))+go('dailyplan','全部安排 ↗'):taskList(rows,'tasks:'+context+':'+area+':'+planDate)}`);}
function documentSummary(r){return (r._body??r.takeaway??'').replace(/<!--[^]*?-->/g,'').replace(/^#{1,6} .*$/gm,'').replace(/```[^\n]*\n/g,'').replace(/!\[\[[^]*?\]\]/g,'').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(_,target,label)=>label||target).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().slice(0,180)||'尚未填写正文，点击标题开始写。';}
function learned(){const rows=[...records.filter(r=>r.kind==='study'),...inbox.filter(i=>i.type==='学习收获')].sort(lists.compare()).slice(0,5);return rows.length?rows.map(n=>n.kind==='inbox'?`<div class="la-note">${btn('open-capture',esc(n.text),n.id,'la-link la-note-title')}<p>收件箱 · 待整理</p></div>`:`<div class="la-note">${btn('open-study',esc(n.title),n.id,'la-link la-note-title')}<p>${esc(documentSummary(n))}</p><div class="la-note-foot"><span>${esc(topicTitle(n.context))}</span><span>学习笔记</span></div></div>`).join(''):empty('还没有学习记录。可以进入学习首页，或先记入右侧收件箱。');}
function capture(){return box('快速收件箱',`<label class="la-small">记录类型<select id="capture-kind" class="la-input">${['随手记','学习收获','待解决问题'].map(t=>`<option${t===draftType?' selected':''}>${t}</option>`).join('')}</select></label><label class="edit-field">记录内容<textarea id="capture-text" class="la-input" placeholder="暂时不知道放哪里，就先记在这里。">${esc(draft)}</textarea></label><div class="edit-actions">${btn('capture','存入收件箱')}</div><p class="la-caption">临时想法先接住，正式文档在对应栏目创建。</p>`);}
function home(){const today=tasks.filter(t=>t.date===TODAY),done=today.filter(t=>t.done).length;return hero('你好，今天想推进什么？',new Intl.DateTimeFormat('zh-CN',{dateStyle:'full'}).format(new Date()),go('dailyplan','＋ 安排今天','la-button'))+`<div class="la-grid"><div class="la-stack"><div class="studio-cards">${[['work','工作',scoped('project','').filter(p=>p.status==='进行中').length,'进行中的项目','folder-kanban'],['learn','学习',scoped('study','').length,'学习笔记','book-open'],['life','生活',today.filter(t=>t.area==='生活'&&!t.done).length,'今日待办','coffee']].map(([p,t,n,s,i])=>go(p,`<span class="studio-name">${t}</span><span class="studio-arrow">↗</span><span class="studio-num">${String(n).padStart(2,'0')}</span><span class="studio-desc">${s}</span>${icon(i)}`,'studio-card '+(p==='work'?'work':p==='learn'?'learn':'life'))).join('')}</div>${box('今天关注',taskRows(today.slice().sort(lists.compare('time')).slice(0,5))+`<div class="studio-complete">完成 ${done} / ${today.length}</div>`,go('dailyplan','全部安排 ↗'))}${box('最近，学到了什么',learned(),go('learn','学习首页 ↗'))}${box('继续推进',recordRows('project','',true),go('projects','项目中心 ↗'))}</div><aside class="la-stack"><section class="studio-weather">${api.weatherHTML()}</section>${box('常用入口',`<div class="quick-links">${go('dailyplan','今日安排 →')}${go('travel','规划一次出行 →')}${go('finance','记账与投资 →')}${go('daily','写今日日记 →')}</div>`)}${capture()}${box('收件箱',`<span class="la-muted">${inbox.length} 条待整理</span>`,go('inbox','整理 ↗'))}</aside></div>`;}
const workItems=[['projects','项目中心','目标、需求、开发与交付','folder-kanban'],['business','业务知识','业务规则、术语与边界','notebook-text'],['methods','工作方法','场景、步骤与检查清单','list-checks']];
const lifeItems=[['dailyplan','日常事务','安排今天、时间与完成状态','calendar-check'],['health','健康与运动','健康笔记、运动计划与记录','heart-pulse'],['finance','家庭与财务','家庭事务、收支与投资','wallet'],['travel','行程规划','路线、交通住宿与出发清单','map'],['interests','兴趣活动','安排活动、记录体验','palette']];
const learnItems=[['interview','面试技术路线图','按方向与阶段学习，阅读原文并推演验证','library'],['reading','阅读与课程','进度、章节与学习记录','library']];
function domain(p){const items=p==='work'?workItems:p==='life'?lifeItems:learnItems;return hero(names[p]+'首页',p==='work'?'推进项目，沉淀业务与方法。':p==='life'?'安排日常，也为生活体验留出位置。':'带着问题学习，通过实践留下结论。')+cards(items,p==='learn'?'la-learning-entries':'')+`<section class="la-section">${p==='learn'?box('最近的学习收获',learned(),go('software','查看学习笔记 ↗')+go('inbox','学习收件箱 ↗')):planner('',p==='work'?'工作':'生活',true)}</section>`;}
function projectPage(){const p=currentProject();return hero(p.title,p.goal,btn('edit','编辑项目',p.id))+`<div class="la-notice">${esc(p.status)} · 下一步：${esc(p.next||'待明确')} · 目标日期：${esc(p.due||'未设置')}</div>`+cards(projectKinds.map(k=>[k,labels[k],{requirements:'新增需求与验收标准',decisions:'比较方案，记录决策',development:'记录实现、复现与修复',validation:'执行验收，记录交付'}[k],{requirements:'file-check',decisions:'git-branch',development:'code-2',validation:'check-check'}[k]]).concat([['schedule','排期与分工','拆分需求，安排时间与负责人','calendar-range'],['reimbursement','工作报销','收单据，跟进提交与到账','files']]))+`<section class="la-section">${planner(projectId)}</section>`;}
function travelPage(){const rows=scoped('trip',''),v=listView('trip:',rows,{dates:true,sort:'date-desc'},{period:'all',month:TODAY.slice(0,7)});return hero('行程规划','先安排去哪里、哪天去，再规划每天怎么走。',listActions('trip'))+box('我的行程',v.controls+(v.items.length?v.items.map(t=>`<div class="la-row"><div>${btn('open-trip',esc(t.title),t.id,'la-link')}<p class="la-small la-muted">${esc(t.destination)} · ${esc(t.start)} 至 ${esc(t.end)}</p></div>${btn('open-trip','规划每日路线',t.id,'la-button secondary')}</div>`).join(''):empty('没有符合条件的行程。新建行程后，可继续添加每日路线与出发前待办。'))+v.pager);}
function tripPage(){const t=get(tripId),v=listView('stop:'+tripId,scoped('stop',tripId),{dates:true,sort:'date-asc'},{period:'all',month:TODAY.slice(0,7)});return hero(t.title,`${esc(t.destination)} · ${esc(t.start)} 至 ${esc(t.end)}`,btn('edit','编辑行程',t.id))+`<div class="finance-summary">${box('往返交通',`<p class="la-small">${esc(t.transport||'尚未安排')}</p>`)}${box('住宿',`<p class="la-small">${esc(t.stay||'尚未安排')}</p>`)}${box('预算',`<strong>${t.budget?money(amount(t.budget)):'未设置'}</strong>`)}</div><section class="la-section">${box('每日路线',v.controls+(v.items.length?`<div class="trip-timeline">${v.items.map(s=>`<div class="la-row"><div><span class="la-tag">${esc(s.date)} ${esc(s.time)}</span><h3>${esc(s.title)}</h3><p class="la-small la-muted">${esc(s.transport)} ${esc(s.note)}</p></div>${btn('edit','编辑',s.id,'la-link')}</div>`).join('')}</div>`:empty('没有符合条件的路线。可添加每日安排，规划地点、时间和交通。'))+v.pager,listActions('stop'))}</section><section class="la-section">${box('出发前待办',taskList(tasks.filter(x=>x.context===tripId),'departure:'+tripId),btn('new-task','＋ 添加出发待办',tripId))}</section>`;}
function topicPage(p){return hero(labels[p],{models:'记录提示词、模型表现与验证依据。',rag:'从检索问题到可复现的对照实验。',agent:'记录工具调用、规划与失败处理。',evaluation:'明确基线、指标与验收结果。',software:'把工程问题整理为可复用的实践。'}[p],p==='software'?go('interview','打开面试技术路线图 →','la-button'):'')+`<div class="la-pills">${['学习笔记','实践实验','学习安排'].map((t,i)=>btn('tab',t,String(i),'la-pill '+((tab||'0')===String(i)?'active':''))).join('')}</div>`+((tab||'0')==='0'?center('study',p):tab==='1'?center('experiment',p):planner(p));}
function readingPage(){return hero('阅读与课程','管理阅读进度，留下章节收获。')+center('course','');}
function courseProgress(c){return c.total!==''&&c.completed!==''?`已完成 ${c.completed}/${c.total} 章`:'进度未设置';}
function coursePage(){const c=get(courseId);return hero(c.title,`${esc(c.format)} · ${courseProgress(c)}`,btn('edit','更新学习进度',c.id))+`<div class="la-notice">学习目标：${esc(c.goal||'未设置')}<br>下一步：${esc(c.next||'未设置')}</div>`+center('study',courseId);}
function journal(p){if(p==='daily')return hero('今日记录','先回看今天的安排，再写下经历与收获。')+box('今日行动',taskRows(tasks.filter(t=>t.date===TODAY).sort(lists.compare('time')).slice(0,5)),go('dailyplan','调整安排 ↗'))+`<section class="la-section">${center('diary','')}</section>`;return hero(labels[p],'回看进展、梳理卡点、确定下一阶段重点。')+center(p,'');}
function familyTabs(active){return `<div class="la-pills">${[['family','家庭事务'],['cash','日常收支'],['invest','投资记录']].map(([key,title])=>btn('tab',title,key,'la-pill '+(active===key?'active':''))).join('')}</div>`;}
function finances(){const active=tab||(scoped('familyNote','').length&&!scoped('cash','').length&&!scoped('invest','').length?'family':'cash');if(active==='family')return hero('家庭与财务','家庭事务、日常收支与投资分别管理。')+familyTabs(active)+center('familyNote','');const investment=active==='invest';const kind=investment?'invest':'cash';const base=scoped(kind,'').filter(r=>r.date.startsWith(month));const options={sort:'date-desc',filters:[{key:'type',label:'交易类型',options:schemas[kind].fields.find(f=>f.key==='type').options.map(v=>[v,v])},{key:investment?'assetType':'category',label:investment?'资产类型':'分类',options:choices(base,investment?'assetType':'category')},{key:'account',label:'账户',options:choices(base,'account')}]};const v=listView(kind,base,options),rows=v.matched,visible=v.items;
const income=rows.filter(r=>r.type==='收入').reduce((s,r)=>s+amount(r.amount),0),expense=rows.filter(r=>r.type==='支出').reduce((s,r)=>s+amount(r.amount),0);
const buy=rows.filter(r=>r.type==='买入').reduce((s,r)=>s+amount(r.amount)+amount(r.fee),0),sell=rows.filter(r=>r.type==='卖出').reduce((s,r)=>s+amount(r.amount)-amount(r.fee),0),dividend=rows.filter(r=>r.type==='分红').reduce((s,r)=>s+amount(r.amount)-amount(r.fee),0);
return hero('家庭与财务','日常收支、投资交易分别管理。')+`${familyTabs(active)}<div class="finance-toolbar"><div class="finance-filters"><label>月份<input type="month" class="la-input" id="finance-month" value="${esc(month)}"></label></div>${listActions(kind)}</div>${v.controls}<div class="finance-summary">${(investment?[['买入支出（含费用）',buy],['卖出回款（扣费用）',sell],['分红入账（扣费用）',dividend]]:[['筛选收入',income],['筛选支出',expense],['筛选结余',income-expense]]).map(([l,n])=>box(l,`<strong>${money(n)}</strong>`)).join('')}</div><p class="la-caption">${investment?`筛选范围净现金投入 ${money(buy-sell-dividend)}。流水反映资金进出，不代表持仓市值或投资收益；尚未接入行情。`:'汇总所选月份内符合筛选条件的全部记录，包含其他分页；结余不等于账户余额。'}</p><section class="la-section">${box(investment?'投资交易流水':'收支明细',`<div class="ledger-scroll"><table class="ledger-table"><thead><tr>${(investment?['日期','资产 / 类型','交易额','费用','份额','账户','操作']:['日期','收支 / 分类','金额','账户','备注','操作']).map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${visible.length?visible.map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(investment?r.title:r.type)}<div class="la-small la-muted">${esc(investment?r.type+' · '+r.assetType:r.category)}</div></td><td class="ledger-money">${money(amount(r.amount))}</td>${investment?`<td>${money(amount(r.fee))}</td><td>${esc(r.units)||'—'}</td>`:''}<td>${esc(r.account)}</td>${investment?'':`<td>${esc(r.title)||'—'}</td>`}<td><div class="ledger-actions">${btn('edit','编辑',r.id,'la-link')}${btn('delete','删除',r.id,'la-link')}</div></td></tr>`).join(''):`<tr><td colspan="7">没有符合筛选条件的记录，可调整筛选或新增。</td></tr>`}</tbody></table></div>`+v.pager)}</section><p class="la-caption">投资流水独立保存，不自动重复计入日常收支。</p>`;}
function inboxPage(){const v=listView('inbox',inbox,{searchLabel:'搜索记录内容',filters:[{key:'type',label:'类型',options:['随手记','学习收获','待解决问题'].map(x=>[x,x])}]});return hero('收件箱','先接住，再转成行动或正式笔记。')+`<div class="la-grid"><div>${box('待整理 · '+inbox.length,v.controls+(v.items.length?v.items.map(i=>`<div class="la-note">${btn('open-capture',esc(i.text),i.id,'la-link la-note-title')}<p class="la-small la-muted">${esc(i.type)}</p></div>`).join(''):empty(inbox.length?'没有符合筛选条件的记录。':'收件箱已清空。'))+v.pager)}</div><div>${capture()}</div></div>`;}
function captured(){const r=inbox.find(i=>i.id===selected);if(!r)return inboxPage();return hero('整理收件箱记录',r.type)+box('原始记录',`<p>${esc(r.text)}</p><label class="edit-field">整理为<select id="organize-target" class="la-input"><option value="task">今日安排</option><option value="business">业务知识</option><option value="methods">工作方法</option><option value="study">学习笔记（软件工程）</option></select></label><div class="edit-actions">${btn('organize','转为正式记录',r.id)}${go('inbox','返回收件箱','la-button secondary')}</div>`);}
function pageBody(){
if(page==='home')return home();if(['work','life','learn'].includes(page))return domain(page);if(page==='projects')return hero('项目中心','每个项目有自己的目标、需求、设计、开发与验收。')+center('project','');if(page==='project')return projectPage();if(page==='reimbursement')return reimbursement();if(page==='schedule')return hero('排期与分工',currentProject().title+' / 需求拆分与交付安排',go('project','返回项目','la-button secondary'))+scheduleUI.table(scoped('schedule',projectId),scoped('requirements',projectId),scheduleState(),'schedule:'+projectId);
if(projectKinds.includes(page))return hero(labels[page],currentProject().title+' / '+labels[page],go('project','返回项目','la-button secondary'))+center(page,projectId);
if(['business','methods'].includes(page))return hero(labels[page],schemas[page].folder)+center(page,'');
if(page==='dailyplan')return hero('日常事务','按日期规划工作、生活与学习，完成后勾选。')+planner();
if(page==='health'){const active=tab||(scoped('healthNote','').length?'notes':'plan');return hero('健康与运动','保存健康资料，安排运动，记录实际完成情况。')+`<div class="la-pills">${[['notes','健康笔记'],['plan','运动计划'],['exercise','运动记录']].map(([key,title])=>btn('tab',title,key,'la-pill '+(active===key?'active':''))).join('')}</div>`+(active==='notes'?center('healthNote',''):active==='exercise'?center('exercise',''):planner('health'));}
if(page==='travel')return travelPage();if(page==='trip')return tripPage();if(page==='interests')return hero('兴趣活动','为爱好安排时间，活动后留下体验。')+center('interest','');if(page==='finance')return finances();
if(page==='ai')return hero('AI工程','按专题学习，每个专题都有笔记、实验和行动安排。')+cards([['models','模型与提示词','提示词设计、模型能力与边界','sparkles'],['rag','RAG','检索、排序与生成链路','search'],['agent','Agent','规划、工具与人工介入','workflow'],['evaluation','评测与优化','基线、指标与失败分析','flask-conical']]);
if(topics.includes(page))return topicPage(page);if(page==='reading')return readingPage();if(page==='course')return coursePage();
if(page==='review')return hero('日志与回顾','记录每天，按周与月调整方向。')+cards([['daily','今日记录','行动回看与日记','calendar-days'],['weekly','周回顾','进展、卡点与下周重点','calendar-range'],['monthly','月回顾','阶段变化与方向调整','calendar']]);
if(['daily','weekly','monthly'].includes(page))return journal(page);if(page==='inbox')return inboxPage();if(page==='captured')return captured();return '';
}
function render(){if(disposed||composing)return;const scroll=api.getScroll?.(),focused=root.ownerDocument.activeElement;const focus=focused&&root.contains(focused)&&focused.dataset.listFilter?{key:focused.dataset.listKey,field:focused.dataset.listFilter,start:focused.selectionStart,end:focused.selectionEnd}:null;TODAY=dateString(new Date());if((page==='project'||projectKinds.includes(page)||page==='reimbursement'||page==='schedule')&&!currentProject()){page='projects';editor=null;}if(page==='trip'&&!get(tripId))page='travel';if(page==='course'&&!get(courseId))page='reading';const active=owner(page);nav.innerHTML=Object.entries(names).map(([p,t])=>`<button class="cursor-interaction" type="button" data-act="go" data-value="${p}" ${active===p?'aria-current="page"':''}>${icon(icons[p])}${t}${p==='inbox'?`<span class="la-tag">${inbox.length}</span>`:''}</button>`).join('');crumb.innerHTML=go('home','人生地图')+'<span>/</span>'+(active!==page?go(active,names[active])+'<span>/</span>':'')+`<span>${esc(names[page]||labels[page])}</span>`;content.innerHTML=(warnings.length?'<div class="la-notice" role="alert"><strong>有 '+warnings.length+' 份笔记需要修复，其他内容可正常使用</strong>'+warnings.map(w=>'<p>'+btn('open-path',esc(w.path),w.path,'la-link')+'：'+esc(w.message)+'</p>').join('')+'</div>':'')+pageBody()+notice()+(editor?.kind==='schedule'?scheduleUI.editor(editor.data,scoped('requirements',projectId),message):editorUI());api.icons(root);if(scroll!==undefined)api.setScroll?.(scroll);if(focus){const input=[...root.querySelectorAll('[data-list-filter]')].find(x=>x.dataset.listKey===focus.key&&x.dataset.listFilter===focus.field);input?.focus?.({preventScroll:true});if(input&&input.type==='text'&&focus.start!=null)input.setSelectionRange?.(focus.start,focus.end);}if(busy)root.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=true);const dialog=root.querySelector('.la-schedule-dialog, .la-editor-dialog');if(dialog){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy){selected='';editor=null;message='';render();}});dialog.querySelector('[data-field=title]')?.focus?.({preventScroll:true});if(scroll!==undefined)api.setScroll?.(scroll);}}
function startEdit(kind,r=null,context){const data=r?{...r}:schemas[kind].document?{title:''}:Object.fromEntries(schemas[kind].fields.map(f=>[f.key,f.type==='select'?f.options[0]:f.type==='date'?TODAY:f.type==='month'?TODAY.slice(0,7):'']));if(!r){data.context=context===undefined?contextFor(kind):context;if(kind==='schedule'){data.start='';data.end='';data.requirement=scheduleState().requirement||'';}if(kind==='course'){data.total='1';data.completed='0';}if(kind==='diary')data.title=TODAY+' 日记';if(kind==='weekly'){const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));data.start=dateString(d);d.setDate(d.getDate()+6);data.end=dateString(d);data.title=data.start+' 至 '+data.end+' 周回顾';}if(kind==='monthly')data.title=TODAY.slice(0,7)+' 月回顾';if(kind==='stop')data.date=get(tripId).start;if(['cash','invest'].includes(kind))data.date=month===TODAY.slice(0,7)?TODAY:month+'-01';if(kind==='invest')data.fee='0.00';}editor={kind,data};message='';render();}
function upsert(row){const target=row.kind==='task'?tasks:row.kind==='inbox'?inbox:records;const i=target.findIndex(x=>x.id===row.id);if(i<0)target.push(row);else target[i]=row;}
async function syncAfterWrite(success){message=success;try{replaceAll(await api.load())}catch(e){message=success+' 列表刷新失败，记录已经写入，请稍后重新打开：'+e.message;api.error(e);}}
async function save(){const {kind,data}=editor,s=schemas[kind];await operation(async()=>{const row=s.document?await api.createDocument({...data,kind}):await api.save({...data,kind});upsert(row);editor=null;selected='';let success='已保存'+s.name+'。';if(kind==='task')planDate=row.date;if(['cash','invest'].includes(kind))month=row.date.slice(0,7);if(kind==='trip'&&!data.id){tripId=row.id;page='trip';}if(kind==='project'&&!data.id){projectId=row.id;page='project';}if(kind==='course'&&!data.id){courseId=row.id;page='course';}if(data.fromInbox){const source=inbox.find(x=>x.id===data.fromInbox);if(source){try{await api.remove(data.fromInboxSource||source);inbox.splice(inbox.indexOf(source),1);}catch(e){success+=' 原收件箱未移除，可稍后整理：'+e.message;}}}await syncAfterWrite(success);if(s.document){try{await openDocument(row)}catch(e){pendingOpen=row;message+=' 原生编辑器打开失败，笔记已保存，可重新打开正文：'+e.message;api.error(e);}}});}
async function openDocument(r){await api.open(r._path,{edit:true});pendingOpen=null;}
function openRecord(id,edit=false){const r=get(id);if(!r)return;if(edit){startEdit(r.kind,r);return;}if(['project','trip','course'].includes(r.kind))api.scrollTop?.();if(r.kind==='project'){projectId=id;page='project';}else if(r.kind==='trip'){tripId=id;page='trip';}else if(r.kind==='course'){courseId=id;page='course';}selected=id;editor=null;message='';if(edit)startEdit(r.kind,r);else render();}
root.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const {act,value}=b.dataset;
if(busy)return;
if(b.disabled)return;
if(act==='list-page'){listState(b.dataset.listKey).page=Number(value);render();return;}
if(act==='list-clear'){const state=listState(b.dataset.listKey);for(const key of Object.keys(state))if(!['page','month'].includes(key))state[key]=key==='period'?'all':'';state.page=1;render();return;}
if(act==='open-path'){await operation(()=>api.open(value));return;}
if(act==='open-file'){const r=[...records,...tasks,...inbox].find(x=>x.id===value);if(r)await operation(()=>api.open(r._path,{edit:!!schemas[r.kind]?.document}));return;}
if(act==='retry-open'&&pendingOpen){await operation(async()=>{await openDocument(pendingOpen);message='已打开正文。';});return;}
if(act==='receipt-period'){if(value!==receiptMonth){receiptMonth=value;receiptRemoved=null;receiptStatus='';await operation(reloadReceipts);}return;}
if(act.startsWith('expense-')){await expenses.handle(act,value);return;}
if(act==='receipt-open'){await operation(()=>api.open(value));return;}
if(act==='receipt-remove'){await operation(async()=>{const r=receipts.find(x=>x.id===value);receiptRemoved=await api.remove(r);receiptStatus='已移入本地回收站，可撤销。';await reloadReceipts();});return;}
if(act==='receipt-undo'&&receiptRemoved){await operation(async()=>{await api.restore(receiptRemoved);receiptRemoved=null;receiptStatus='已恢复单据。';await reloadReceipts();});return;}
if(act==='go'){if(value==='interview'){await api.openInterview();return;}if(value==='reimbursement'){receiptMonth=dateString(new Date()).slice(0,7);receiptStatus='';receiptRemoved=null;expenses.reset();}navigate(value);if(value==='reimbursement')await operation(reloadReceipts);return;}if(act==='tab'){tab=value;editor=null;selected='';message='';render();return;}
if(act==='new'){startEdit(value);return;}if(act==='edit'||act==='open-record'){const r=get(value);if(r&&schemas[r.kind].document)await operation(()=>openDocument(r));else openRecord(value,act==='edit');return;}if(act==='save'){save();return;}if(act==='cancel'){selected='';editor=null;message='';render();return;}
if(act==='open-trip'){tripId=value;navigate('trip');return;}
if(act==='new-task'){startEdit('task',null,value);editor.data.date=planDate;editor.data.area=['工作','生活','学习'].includes(value)?value:topics.includes(value)?'学习':get(value)?.kind==='project'?'工作':'生活';if(['工作','生活','学习'].includes(value))editor.data.context='';render();return;}
if(act==='edit-task'){startEdit('task',tasks.find(x=>x.id===value));return;}
if(act==='open-study'){const n=get(value);if(n)await operation(()=>openDocument(n));return;}
if(act==='capture'){if(!draft.trim()){message='请先填写记录内容。';render();return;}await operation(async()=>{const row=await api.save({kind:'inbox',type:draftType,text:draft.trim()});upsert(row);draft='';await syncAfterWrite('已存入收件箱。');});return;}
if(act==='open-capture'){api.scrollTop?.();page='captured';selected=value;message='';render();return;}
if(act==='organize'){const kind=root.querySelector('#organize-target').value,r=inbox.find(i=>i.id===value);if(kind==='task')page='dailyplan';else page=kind==='study'?'software':kind;startEdit(kind,null,kind==='study'?'software':'');editor.data.title=r.text.slice(0,60);editor.data.fromInbox=value;editor.data.fromInboxSource={...r};if(kind==='task'){editor.data.area='生活';editor.data.date=TODAY;}else editor.data.body=r.text;render();return;}
if(act==='delete'){await operation(async()=>{const r=records.find(x=>x.id===value);deleted=await api.remove(r);replaceAll(await api.load());if(editor?.data.id===value)editor=null;message='已移入本地回收站，可撤销。';});return;}
if(act==='undo'&&deleted){await operation(async()=>{await api.restore(deleted);deleted=null;replaceAll(await api.load());message='已恢复。';});}

});
function updateList(t){if(!t.dataset.listFilter)return false;const state=listState(t.dataset.listKey);state[t.dataset.listFilter]=t.value;state.page=1;render();return true;}
root.addEventListener('compositionstart',e=>{if(e.target.dataset.listFilter)composing=true;});
root.addEventListener('compositionend',e=>{if(e.target.dataset.listFilter){composing=false;updateList(e.target);}});
root.addEventListener('input',e=>{const t=e.target;if(t.dataset.listFilter){if(!e.isComposing)updateList(t);return;}if(t.dataset.field&&editor)editor.data[t.dataset.field]=t.value;if(t.id==='capture-text')draft=t.value;if(t.id?.startsWith('schedule-')){const key=t.id.slice(9);if(Object.hasOwn(scheduleState(),key)){scheduleState()[key]=t.value;scheduleState().page=1;render();}}});
root.addEventListener('change',async e=>{const t=e.target;if(updateList(t))return;if(t.id?.startsWith('schedule-')){const key=t.id.slice(9);if(Object.hasOwn(scheduleState(),key)){scheduleState()[key]=t.value;scheduleState().page=1;render();return;}}if(t.dataset.field&&editor)editor.data[t.dataset.field]=t.value;if(t.id==='capture-kind')draftType=t.value;if(t.dataset.check){const r=tasks.find(x=>x.id===t.dataset.check);await operation(async()=>{await api.save({...r,done:t.checked});replaceAll(await api.load());});}if(t.id==='plan-date'&&t.value){planDate=t.value;render();}if(t.id==='finance-month'&&t.value){month=t.value;listState(tab==='invest'?'invest':'cash').page=1;message='';render();}});
const receipts=[];
let receiptMonth=TODAY.slice(0,7),receiptRemoved=null,receiptStatus='';
const expenses=require('./expense-ui')({root,api,esc,btn,box,money,listView,render,operation,reload:reloadReceipts,scope:()=>[projectId,receiptMonth]});
const fileSize=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?(n/1024).toFixed(1)+' KB':n+' B';
function reimbursement(){const p=currentProject(),base=receipts.filter(r=>r.project===projectId&&r.month===receiptMonth),format=r=>r.file.name.includes('.')?r.file.name.split('.').pop().toUpperCase():'文件',v=listView('receipts:'+projectId+':'+receiptMonth,base,{searchLabel:'搜索文件名',filters:[{key:'format',label:'文件格式',options:[...new Set(base.map(format))].sort().map(x=>[x,x]),value:format}]}),rows=v.matched;return hero('工作报销',p.title+' / '+receiptMonth+' · 月度报销夹',go('project','返回项目','la-button secondary'))+`<div class="finance-toolbar"><div class="finance-filters"><label>所属项目<select class="la-input" id="receipt-project">${scoped('project','').map(r=>`<option value="${esc(r.id)}"${r.id===projectId?' selected':''}>${esc(r.title)}</option>`).join('')}</select></label><label>报销月份<input class="la-input" id="receipt-month" type="month" value="${esc(receiptMonth)}"></label></div></div>${expenses.tabs()}`+(expenses.archive()?`<span class="la-tag">${rows.length} 份单据 · ${fileSize(rows.reduce((n,r)=>n+r.file.size,0))}</span><section class="receipt-drop" aria-label="添加报销单据"><div>${icon('files')}<h2>把这个月的单据放在这里</h2><p>PDF、照片、OFD、表格等原始文件，可一次选择多个。</p></div><label class="receipt-picker">选择单据文件<input id="receipt-files" type="file" multiple aria-label="选择单据文件"></label><p class="la-caption">也可拖入文件 · 保留文件名和格式 · 同名文件不覆盖</p></section><p class="la-feedback" role="status">${esc(receiptStatus)} ${receiptRemoved?btn('receipt-undo','撤销移除','','la-link'):''}</p><section class="la-section">${box(receiptMonth+' 单据',v.controls+(v.items.length?`<div class="ledger-scroll"><table class="ledger-table"><thead><tr><th>文件名</th><th>格式</th><th>大小</th><th>归属月份</th><th>操作</th></tr></thead><tbody>${v.items.map(r=>`<tr><td class="receipt-name">${esc(r.file.name)}</td><td>${esc(r.file.name.includes('.')?r.file.name.split('.').pop().toUpperCase():'文件')}</td><td>${fileSize(r.file.size)}</td><td>${esc(r.month)}</td><td>${btn('receipt-open','打开',r.id,'la-link')}${expenses.linked(r.file.name)?'': ' · '+btn('receipt-remove','移除',r.id,'la-link')}</td></tr>`).join('')}</tbody></table></div>`:empty(base.length?'没有符合筛选条件的单据。':'这个项目本月还没有单据，直接选择文件即可。'))+v.pager)}</section><div class="la-notice">单据归档位置：90 附件 / 工作报销 / ${esc(p._folder||p.title)} / ${esc(receiptMonth)} / 原始文件<br>单据已保存在本地笔记库，沿用既有 Git 自动同步。重名文件跳过，不覆盖。</div>`:expenses.page(receiptStatus?'<p class="la-feedback" role="status">'+esc(receiptStatus)+'</p>':''));}
async function reloadReceipts(){const project=projectId,period=receiptMonth;const [rows,ledger]=await Promise.all([api.listReceipts(project,period),api.readExpenses(project,period)]);if(project!==projectId||period!==receiptMonth)return;receipts.splice(0,receipts.length,...rows);expenses.set(project,period,ledger,rows);}
async function addReceipts(files){const selectedFiles=Array.from(files);await operation(async()=>{const data=[];for(const f of selectedFiles)data.push({name:f.name,data:await f.arrayBuffer()});const result=await api.importReceipts(projectId,receiptMonth,data);receiptStatus=`已保存 ${result.added} 份单据。`+(result.duplicate?` ${result.duplicate} 个同名文件已跳过。`:'')+(result.markdown?` ${result.markdown} 个 Markdown 文件未添加，请使用原始单据。`:'');await reloadReceipts();});}
root.addEventListener('change',async e=>{const t=e.target;if(t.id==='receipt-files'){addReceipts(t.files);}if(t.id==='receipt-month'&&t.value){receiptMonth=t.value;receiptRemoved=null;receiptStatus='';await operation(reloadReceipts);}if(t.id==='receipt-project'){projectId=t.value;receiptRemoved=null;receiptStatus='';await operation(reloadReceipts);}});
root.addEventListener('dragover',e=>{if(e.target.closest('.receipt-drop'))e.preventDefault();});
root.addEventListener('drop',e=>{if(e.target.closest('.receipt-drop')){e.preventDefault();addReceipts(e.dataTransfer.files);}});

render();
return {async refresh(){if(disposed||busy||expenses.editing())return;replaceAll(await api.load());if(page==='reimbursement'&&currentProject())await reloadReceipts();if(!editor&&!draft.trim())render();},dispose(){disposed=true;expenses.close();},refreshWeather(){const el=root.querySelector('.studio-weather');if(el){el.innerHTML=api.weatherHTML();api.icons(el);}}};
};

},
"./interview-catalog":function(module,exports,require){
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

},
"./interview-roadmap":function(module,exports,require){
'use strict';
const {counts} = require('./interview-catalog');

// These are suggested study groupings of existing topics, not prerequisite gates
// or assertions that a reader has completed or validated any question.
function topicProfile(bank) {
  const name = bank.name.replace(/面试题/g, '').trim();
  const frontend = /前端|全栈|浏览器|HTML|CSS|JavaScript|TypeScript|ES6|Vue|React|Node\.js|Koa|Express|Webpack|WebAssembly|Electron|Flutter|Dart|Next\.js|GraphQL|H5/i.test(name);
  const ai = /\bAI\b|RAG|Agent|模型|LangChain|LangGraph|Prompt|LLMOps|Transformer|Python|机器学习|深度学习|自然语言|计算机视觉|强化学习|向量|Claude|Codex|DeepSeek/i.test(name);
  let focus = frontend || ai ? 'specialist' : 'practice';
  if (/面经|合集|热门|热题|最全|^Java$/.test(name)) focus = 'practice';
  else if (/Git|Nginx|Docker|Kubernetes|Linux|Shell|CI[_/]CD|Iac|云原生|排障|故障|可观测|部署|运维|交付|构建|供应链/i.test(name)) focus = 'delivery';
  else if (/场景|项目|商城|薪酬|物资|审批|业务|系统设计|微服务|分布式|安全|平台|流程|规则|一致性/.test(name)) focus = 'business';
  else if (/Java|JVM|Spring|MyBatis|SQL|Redis|缓存|数据库|消息|MQ|Kafka|Dubbo|ZooKeeper|Netty|Elastic|搜索|设计模式|算法|华为 OD|操作系统|计算机网络|网络与接口|公共组件|并发/i.test(name)) focus = 'mechanism';
  // Specialist subjects get a specialist stage even when their title says
  // “场景” or “交付”; their source text and scope remain visible in the reader.
  return {frontend, ai, focus};
}

const ROUTES = [
  {id:'java', name:'资深 Java', icon:'layers', description:'从语言与中间件机制，走到业务推演和生产排障。', stages:[
    {id:'mechanism', name:'夯实机制', goal:'讲清语言、并发、存储与通信机制的适用条件和边界。'},
    {id:'business', name:'推演业务', goal:'把业务不变量落到事务、状态迁移与失败恢复。'},
    {id:'delivery', name:'排障与交付', goal:'依据指标识别瓶颈，说明部署、协作与恢复方法。'},
    {id:'practice', name:'综合演练与拓展', goal:'用综合题、真实面经和待细分专题检验知识连接。'}
  ]},
  {id:'fullstack', name:'后端全栈', icon:'panels-top-left', description:'从交互状态出发，把前端、服务与交付串成完整链路。', stages:[
    {id:'interaction', name:'交互正确', goal:'解释页面状态、组件、请求与业务实体如何保持一致。'},
    {id:'endtoend', name:'端到端一致', goal:'从页面提交追到服务端效果，覆盖并发、数据与失败边界。'},
    {id:'delivery', name:'路由与交付', goal:'讲清请求路由、版本协作、发布与线上问题定位。'},
    {id:'practice', name:'综合演练与拓展', goal:'通过综合专题与面经检查端到端解释是否完整。'}
  ]},
  {id:'java-ai', name:'Java + AI', icon:'sparkles', description:'先守住工程边界，再连接检索、智能体与可交付服务。', stages:[
    {id:'boundary', name:'守住工程边界', goal:'分清并发、事务、消息与外部工具副作用的保障范围。'},
    {id:'intelligence', name:'检索与智能体', goal:'学习模型基础、检索、工具调用、评测与 AI 运行边界。'},
    {id:'delivery', name:'让服务可交付', goal:'用吞吐、可观测性、版本管理与恢复方案说明运行能力。'},
    {id:'practice', name:'综合演练与拓展', goal:'将综合题和面经串成完整方案，指出仍待验证的部分。'}
  ]}
];

function stageFor(route, bank) {
  const p = topicProfile(bank);
  if (route.id === 'java' && (p.frontend || p.ai)) return null;
  if (route.id === 'fullstack' && p.ai && !p.frontend) return null;
  if (route.id === 'java-ai' && p.frontend && !p.ai) return null;
  if (p.focus === 'practice') return 'practice';
  if (route.id === 'fullstack' && p.frontend) return 'interaction';
  if (route.id === 'java-ai' && p.ai) return 'intelligence';
  if (p.focus === 'delivery') return 'delivery';
  if (route.id === 'fullstack') return 'endtoend';
  if (route.id === 'java-ai') return 'boundary';
  return p.focus;
}

function buildRoadmaps(catalog) {
  return ROUTES.map(def => {
    const stages = def.stages.map(s => ({...s, banks:[]}));
    for (const bank of catalog.banks) {
      const stage = stages.find(s => s.id === stageFor(def, bank));
      if (stage) stage.banks.push(bank);
    }
    for (const stage of stages) {
      stage.ids = [...new Set(stage.banks.flatMap(b => b.ids))];
      stage.counts = counts(stage.ids.map(id => catalog.byId.get(id)));
    }
    const ids = [...new Set(stages.flatMap(s => s.ids))];
    return {...def, stages, ids, counts:counts(ids.map(id => catalog.byId.get(id)))};
  });
}

module.exports = {buildRoadmaps};

},
"./interview-ui":function(module,exports,require){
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

},
"./interview":function(module,exports,require){
'use strict';
const {ItemView, Component, MarkdownRenderer, Notice, TFile, parseYaml, setIcon} = require('obsidian');
const {InterviewCatalog, ROOT} = require('./interview-catalog');
const mount = require('./interview-ui');
const TYPE = 'life-atlas-interview';

class InterviewView extends ItemView {
  constructor(leaf, plugin, catalog) { super(leaf); this.plugin = plugin; this.catalog = catalog; }
  getViewType() { return TYPE; }
  getDisplayText() { return '面试 · 技术路线图'; }
  getIcon() { return 'route'; }
  async onOpen() {
    this.contentEl.empty();
    const root = this.contentEl.createDiv({cls:'iq-app', attr:{'aria-label':'面试复习技术路线图'}});
    this.ui = mount(root, {
      load: () => this.catalog.load(),
      readAnswer: q => this.catalog.readAnswer(q),
      scrollTop: () => { this.contentEl.scrollTop = 0; },
      workbench: () => this.plugin.activate(),
      open: (path, heading) => this.openOriginal(path, heading),
      error: e => new Notice('面试题库：' + e.message, 8000),
      icons: el => { for (const icon of el.querySelectorAll('[data-lucide]')) setIcon(icon, icon.dataset.lucide); },
      disposeMarkdown: () => this.disposeMarkdown(),
      renderMarkdown: async (markdown, el, path) => {
        this.markdown = this.addChild(new Component());
        this.sourcePath = path;
        await MarkdownRenderer.render(this.app, markdown, el, path, this.markdown);
      }
    });
    this.registerDomEvent(root, 'click', e => {
      const link = e.target.closest('a.internal-link');
      if (!link) return;
      e.preventDefault(); e.stopPropagation();
      const text = link.getAttribute('data-href') || link.getAttribute('href');
      const path = text?.split('#')[0] || this.sourcePath;
      if (!text || !this.app.metadataCache.getFirstLinkpathDest(path, this.sourcePath)) {
        new Notice('原笔记链接目标不存在，未新建空白笔记。'); return;
      }
      this.app.workspace.openLinkText(text, this.sourcePath, 'tab', {active:true}).catch(e => new Notice(e.message, 8000));
    });
  }
  async openOriginal(path, heading = '') {
    if (!(this.app.vault.getAbstractFileByPath(path) instanceof TFile)) throw new Error('原笔记已移动或删除，请刷新题库');
    await this.app.workspace.openLinkText(path + (heading ? '#' + heading : ''), '', 'tab', {active:true, state:{mode:'preview'}});
  }
  disposeMarkdown() {
    if (this.markdown) { this.removeChild(this.markdown); this.markdown = null; }
  }
  async onClose() { this.ui?.dispose(); this.ui = null; }
}

module.exports = function registerInterview(plugin) {
  const app = plugin.app;
  const catalog = new InterviewCatalog({
    list: async () => app.vault.getMarkdownFiles().map(f => ({path:f.path, mtime:f.stat.mtime, size:f.stat.size})),
    read: async path => {
      const file = app.vault.getAbstractFileByPath(path);
      if (!(file instanceof TFile)) throw new Error('笔记不存在：' + path);
      return app.vault.cachedRead(file);
    }
  }, parseYaml);
  plugin.registerView(TYPE, leaf => new InterviewView(leaf, plugin, catalog));
  const open = async (view = 'roadmap') => {
    try {
      let leaf = app.workspace.getLeavesOfType(TYPE)[0];
      if (!leaf) { leaf = app.workspace.getLeaf('tab'); await leaf.setViewState({type:TYPE, active:true}); }
      await leaf.view.ui?.show(view);
      await app.workspace.revealLeaf(leaf);
    } catch (e) { new Notice('题库打开失败：' + e.message, 8000); }
  };
  plugin.openInterview = open;
  plugin.addCommand({id:'open-interview-roadmap', name:'打开面试技术路线图', callback:() => open()});
  plugin.addCommand({id:'open-interview-library', name:'打开面试题库广场', callback:() => open('home')});
  plugin.addRibbonIcon('route', '打开面试技术路线图', () => open());
  plugin.registerObsidianProtocolHandler('life-atlas-interview-roadmap', () => open());
  plugin.registerObsidianProtocolHandler('life-atlas-interview', () => open('home'));
  let timer;
  const changed = (file, oldPath = '') => {
    if (![file.path, oldPath].some(p => p === ROOT || p.startsWith(ROOT + '/'))) return;
    catalog.invalidate(file.path);
    if (oldPath) catalog.invalidate(oldPath);
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (const leaf of app.workspace.getLeavesOfType(TYPE)) leaf.view.ui?.refresh();
    }, 800);
  };
  for (const event of ['create','modify','delete','rename']) plugin.registerEvent(app.vault.on(event, changed));
  plugin.register(() => { clearTimeout(timer); app.workspace.detachLeavesOfType(TYPE); });
};

},
"./plugin":function(module,exports,require){
'use strict';
const {Plugin,ItemView,Notice,parseYaml,requestUrl,setIcon,TFile}=require('obsidian');
const {Store}=require('./store');
const mount=require('./ui');
const {readExpenses,writeExpense}=require('./expenses');
const shell=require('./shell');
const TYPE='life-atlas-workbench';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {ioFor}=require('./io');
function weatherLabel(code){if(code===0)return '晴';if([1,2,3].includes(code))return '多云';if([45,48].includes(code))return '雾';if([51,53,55,56,57].includes(code))return '毛毛雨';if([61,63,65,66,67,80,81,82].includes(code))return '雨';if([71,73,75,77,85,86].includes(code))return '雪';if([95,96,99].includes(code))return '雷雨';return '天气数据';}
class AtlasView extends ItemView{
 constructor(leaf,plugin){super(leaf);this.plugin=plugin;}
 getViewType(){return TYPE}getDisplayText(){return '人生地图 · 工作台'}getIcon(){return 'layout-dashboard'}
 async onOpen(){this.contentEl.empty();const root=this.contentEl.createDiv({attr:{id:'life-atlas-studio','aria-label':'人生地图工作台'}});root.innerHTML=shell;this.root=root;try{const all=await this.plugin.store.load();this.ui=mount(root,{load:()=>this.plugin.store.load(),openInterview:()=>this.plugin.openInterview(),getScroll:()=>this.contentEl.scrollTop,setScroll:y=>{this.contentEl.scrollTop=y;},scrollTop:()=>{this.contentEl.scrollTop=0;},save:r=>this.plugin.store.save(r),createDocument:r=>this.plugin.store.createDocument(r),remove:r=>this.plugin.store.remove(r),restore:t=>this.plugin.store.restore(t),readExpenses:(...a)=>readExpenses(this.plugin.store,...a),writeExpense:(...a)=>writeExpense(this.plugin.store,...a),importReceipts:(...a)=>this.plugin.store.importReceipts(...a),listReceipts:(...a)=>this.plugin.store.listReceipts(...a),open:(p,options)=>this.plugin.openNoteFile(p,options),icons:el=>{for(const i of el.querySelectorAll('[data-lucide]')){setIcon(i,i.dataset.lucide);if(i.firstElementChild)i.replaceWith(i.firstElementChild)}},error:e=>new Notice('工作台：'+e.message,8000),weatherHTML:()=>this.plugin.weatherHTML()},all);}catch(e){root.querySelector('.la-content').textContent='暂时无法读取笔记库：'+e.message;new Notice(e.message,10000)}}
 async onClose(){this.ui?.dispose();}
}
module.exports=class AtlasPlugin extends Plugin{
 async onload(){require('./interview')(this);this.store=new Store(ioFor(this.app),parseYaml);this.settings=(await this.loadData())||{};this.registerView(TYPE,leaf=>new AtlasView(leaf,this));this.addRibbonIcon('layout-dashboard','打开人生地图工作台',()=>this.activate());this.addCommand({id:'open',name:'打开人生地图工作台',callback:()=>this.activate()});this.registerObsidianProtocolHandler('life-atlas',()=>this.activate());let timer;const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{for(const leaf of this.app.workspace.getLeavesOfType(TYPE))leaf.view.ui?.refresh().catch(e=>new Notice('工作台刷新失败：'+e.message,8000));},500)};for(const name of ['create','modify','delete','rename'])this.registerEvent(this.app.vault.on(name,refresh));this.register(()=>clearTimeout(timer));this.registerInterval(window.setInterval(refresh,60000));this.registerInterval(window.setInterval(()=>this.fetchWeather(),30*60*1000));this.app.workspace.onLayoutReady(()=>{this.activate();this.fetchWeather()});}
 async openNoteFile(p,{edit=false}={}){const f=this.app.vault.getAbstractFileByPath(p);if(!(f instanceof TFile))throw new Error('文件不存在，请刷新');const leaf=this.app.workspace.getLeavesOfType('markdown').find(l=>l.view.file?.path===p)||this.app.workspace.getLeaf('tab');await leaf.openFile(f,edit&&f.extension==='md'?{active:true,state:{mode:'source'}}:{active:true});await this.app.workspace.revealLeaf(leaf);if(edit&&f.extension==='md')leaf.view.editor?.focus();}
 async activate(){try{let leaf=this.app.workspace.getLeavesOfType(TYPE)[0];if(!leaf){leaf=this.app.workspace.getLeaf('tab');await leaf.setViewState({type:TYPE,active:true});}this.app.workspace.revealLeaf(leaf)}catch(e){new Notice('工作台打开失败：'+e.message,8000)}}
 weatherHTML(){const w=this.settings.weather;const stale=this.weatherError||!w||Date.now()-w.fetchedAt>3600000;if(!w)return '<div class="studio-weather-label"><span>合肥 · 今天</span><span class="la-tag">'+(this.weatherError?'暂不可用':'正在获取')+'</span></div><div class="studio-weather-temp"><strong>—°</strong></div><p class="la-caption">'+(this.weatherError?'天气服务暂时无法连接，下次自动重试。':'正在连接天气服务。')+'</p>';
return '<div class="studio-weather-label"><span>合肥 · 今天</span><span class="la-tag">'+(stale?'缓存天气':'实时天气')+'</span></div><div class="studio-weather-temp"><strong>'+Math.round(w.temperature)+'°</strong><i data-lucide="cloud-sun"></i></div><p>'+esc(weatherLabel(w.code))+' · '+Math.round(w.low)+'°–'+Math.round(w.high)+'°</p><p class="la-caption">Open-Meteo · '+new Date(w.fetchedAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 更新'+(stale?' · 当前数据可能已过时':'')+'</p>';}
 async fetchWeather(){try{const r=await requestUrl({url:'https://api.open-meteo.com/v1/forecast?latitude=31.82&longitude=117.23&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FShanghai&forecast_days=1',method:'GET',throw:true});const d=r.json,w={temperature:d.current?.temperature_2m,code:d.current?.weather_code,low:d.daily?.temperature_2m_min?.[0],high:d.daily?.temperature_2m_max?.[0],fetchedAt:Date.now()};if(![w.temperature,w.code,w.low,w.high].every(Number.isFinite))throw new Error('天气字段不完整');this.settings.weather=w;this.weatherError=false;await this.saveData(this.settings)}catch(e){this.weatherError=true;}for(const leaf of this.app.workspace.getLeavesOfType(TYPE))leaf.view.ui?.refreshWeather();}
 onunload(){this.app.workspace.detachLeavesOfType(TYPE);}
};

}};
const cache={};
function localRequire(id){if(!modules[id])return externalRequire(id);if(!cache[id]){const m={exports:{}};cache[id]=m;modules[id](m,m.exports,localRequire);}return cache[id].exports;}
module.exports=localRequire('./plugin');
})(require);
