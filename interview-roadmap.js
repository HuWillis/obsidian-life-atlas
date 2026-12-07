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
