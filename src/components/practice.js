import { COURSES } from '../data/courses.js?v=trial2';
import { DAYS, WEEKS } from '../data/practice.js?v=trial2';
import { runChecks, tasks } from './runner.js?v=trial2';

const KEY='af_lab_week_v3';
const catalog=Object.fromEntries(COURSES.map(c=>[c.order,{title:c.title}]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n2=n=>String(n).padStart(2,'0');
const labs=DAYS.map((d,i)=>tasks(i+1,catalog));
let state={days:{},stages:{}},persist=true;
try {const data=JSON.parse(localStorage.getItem(KEY));if(data?.days&&data?.stages)state=data;}catch{persist=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));persist=true}catch{persist=false}
 const s=document.querySelector('#af-persist');if(s)s.textContent=msg();
 document.querySelectorAll('[data-week-score]').forEach(t=>t.textContent=practiceCount()+' / 7');
}
function msg(){return persist?'练习草稿和自评只保存在此浏览器。请只写练习代码，不要粘贴工作资料或密钥。':'浏览器未允许保存，当前页关闭后可能丢失。离开前请导出复盘。'}
const dayAt=i=>state.days[i]||{};
const pass=i=>dayAt(i).passed&&dayAt(i).correct;
const allDays=[1,2,3,4,5,6,7];
export const practiceCount=()=>allDays.filter(pass).length;
const pick=i=>dayAt(i).review;
const mood=['想继续','还不确定','暂时不想'];
const blockers=['没卡住','读不懂概念','不熟悉语法','不会定位失败','题意不清','时间不够','运行器异常'];
function refs(ids){return ids.map(i=>COURSES.find(c=>c.order===i)).filter(Boolean).map(c=>`<a class="af-ref" href="#lesson/${c.id}"><b>${n2(c.order)}</b> ${esc(c.title.split('：')[0])} ↗</a>`).join('')}
function weekStrip(day){return `<nav aria-label="首周七天" class="af-days">${DAYS.map((d,i)=>`<a href="#dashboard/${i+1}" ${day===i+1?'aria-current="step"':''} class="${pass(i+1)?'done':''}"><small>${pass(i+1)?'✓ 已通过':'DAY '+n2(i+1)}</small><span>${d.nav}</span></a>`).join('')}</nav>`}
function art(){return `<svg viewBox="0 0 300 138" class="af-art" aria-hidden="true" fill="none">
<defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle r=".86" cx="1" cy="1" fill="currentColor" opacity=".4"/></pattern>
<linearGradient id="cube" x2="0.7" y2="0.95"><stop stop-color="#bfcaff"/><stop offset="1" stop-color="#6658ff"/></linearGradient></defs>
<path fill="url(#dots)" d="M0 0h300v138H0z"/>
<g stroke-linecap="round" stroke-width="1.4"><path stroke="#9bafff" d="M36 66l76-41 54 28M35 66l104 57 109-57"/><path stroke="#7ddac6" stroke-dasharray="4 5" d="M131 74l64 34 63-34-87-47-59 32"/></g>
<g transform="translate(38 44)"><path d="M-22 16v10L0 38l22-12V16" fill="#4748a6" stroke="#a7b0fb"/><path d="M-22 16 0 4l22 12L0 28z" stroke="#bac3ff" fill="#6871de"/><path d="m-7 17 5-3 5 3 6-4" stroke="white" stroke-width="2"/></g>
<g transform="translate(149 59)"><path d="M-42-3v41L0 61l42-23V-3" fill="#272c76" stroke="#aeb4ff"/><path d="M0 20v41l42-23V-3" fill="#4542b8" stroke="#b9c0ff"/><path d="M-42-3 0-26 42-3 0 20Z" fill="#5e6af4" stroke="#b9c0ff"/><path d="M-42-14 0-37 42-14 0 9z" fill="url(#cube)" stroke="#dbdeff"/><path d="m-12-15 9-4m-9 4 5 5m21-3-9 4m9-4-5-5" stroke="white" stroke-width="2.2"/><path stroke="#cbd7ff" stroke-width="2" d="M-30 16l18 10m-18-2 11 6"/><circle r="3" fill="#5df0d2" cx="29" cy="21"/></g>
<g transform="translate(248 51)"><path d="M-24 0v31a24 11 0 0 0 48 0V0" fill="#167675" stroke="#7ee7ce"/><ellipse rx="24" ry="11" fill="#3cc2ab" stroke="#a4fce7"/><path d="M-24 10a24 11 0 0 0 48 0m-48 10a24 11 0 0 0 48 0" stroke="#94efda"/></g>
<circle cx="83" cy="93" r="3.5" fill="#a5b4fe"/><circle cx="211" cy="84" r="3.5" fill="#77e5ca"/></svg>`}
function intro(day,d){
 return `<section class="af-hero"><div><div class="af-kicker">第 1 周 &nbsp; / &nbsp; 第 ${day} 天 <i></i> ${d.time} 分钟 <i></i> 免安装</div><h1>${d.title}</h1><p>${d.goal}</p></div>${art()}</section>`
}
function labShell(day,d,r,step){
 const rows=['看示例','动手写','做判断','记反馈'];
 return `<div class="af-head"><div><span class="af-tag">AGENTFORGE &nbsp; / &nbsp; 01</span><b>七天试学</b></div><a href="#review">本周复盘 &nbsp; <strong data-week-score>${practiceCount()} / 7</strong> &nbsp;↗</a></div>
 ${weekStrip(day)}${intro(day,d)}
 <div class="af-work">
 <div class="af-tabs">${rows.map((s,i)=>`<button type="button" data-tab="${i}" aria-pressed="${step===i}"><span>${[r.demo,r.passed,r.correct,r.review][i]?'✓':i+1}</span> ${s}</button>`).join('')}</div>
 <div class="af-body"></div></div>
 <details class="af-read"><summary>延伸阅读 · 本站原课程与代码</summary><div>${refs(d.read)}</div></details>
 <div class="af-note"><span id="af-persist">${msg()}</span> <span class="af-archive-links"><a href="./v1/#dashboard">查看初版</a> · <a href="./previous/#dashboard">更新前版本</a> · <a href="#plan">10 周路线 →</a></span></div>`
}
function renderExample(d,day){
 const items=labs[day-1];
 return `<div class="af-example">
 <div class="af-article"><div class="af-eyebrow">今日问题</div><h2>${d.hook}</h2><p>${d.why}</p><p>${d.idea}</p>
 <details><summary>${day===1?'这和普通聊天、固定流程有什么区别？':'再多想一步'}</summary><p>${d.more}</p></details>
 </div>
 <div class="af-example-right"><div class="af-cap"><b>交互示例</b><span>参考效果 · 模型模拟</span></div>
 <label for="af-sample">选择一次输入</label>
 <select id="af-sample">${items.map((x,i)=>`<option value="${i}">${esc(x.label)}</option>`).join('')}</select>
 <div class="af-sample-output" aria-live="polite"></div>
 <button class="af-primary" data-action="demo"><span>▶</span> 运行示例</button></div></div>
 <div class="af-bottom"><span>${day===1?'先跑第 5 课，再试“课号不存在”。通过测试后可选做模型对照实验。':'换一组输入，预测结果，再运行核对。'}</span><button class="af-next" data-tab="1">开始写代码 →</button></div>`
}
function miniTrace(area,t,out){
 let lines=[['输入',JSON.stringify(t.input)]];
 if(!out)lines.push(['观察','点击下方按钮，查看执行记录']);
 else {
  if(!out.logs.length)lines.push(['判断',out.writes==='[]'?'未调用外部工具':'按规则处理']);
  for(const s of out.logs)lines.push(['工具',s]);
  lines.push(['返回',out.error||out.value]);
 }
 area.innerHTML=lines.map(([k,v])=>`<div><span>${k}</span><strong>${esc(v)}</strong></div>`).join('');
}
function renderChecks(g){
 return g.map((t,i)=>`<details class="af-out ${!t.ok?'af-fail':''}" ${!t.ok&&g.findIndex(x=>!x.ok)===i?'open':''}><summary>${t.ok?'✓':'×'} &nbsp; ${esc(t.label)}</summary>
 <div><b>输入</b> ${esc(JSON.stringify(t.input))}</div>
 ${t.override?`<div><b>模拟课表变更</b> ${esc(JSON.stringify(t.override))}</div>`:''}
 ${t.existing?`<div><b>已有请求</b> ${esc(t.existing.join(', '))}</div>`:''}
 ${t.fail?'<div>本次查询模拟超时。</div>':''}
 ${t.logs.map(l=>`<div><b>实际调用</b> ${esc(l)}</div>`).join('')}
 <div><b>预期</b> ${esc(t.expect)}</div><div><b>实际</b> ${esc(t.error||t.value)}</div>
 ${t.reason?`<div class="af-caution">${esc(t.reason)}</div>`:''}</details>`).join('')
}
function tryTool(){
 return `<div id="af-own" class="af-advice"><div class="af-eyebrow">加练 · 用你写的函数</div>
 <h2>自己出一道题，看完整调用过程</h2>
 <p>模拟模型提出查课请求，实际执行你的代码。分别试试 8 和 88，再展开下面的模型对照实验。</p>
 <div class="af-actions"><label>第 <input id="af-id" type="number" value="8" min="1" max="999" step="1" aria-label="自选课号"> 课讲什么？</label><button class="af-primary" data-action="own">用我的代码查询</button></div>
 <div id="af-own-output" aria-live="polite"></div>
 <details class="af-model"><summary>选做 · 花 5 分钟和真实模型对照</summary>
 <p>手动把下面的虚构问题发给你正在使用的聊天模型。这里练的是用文字约定调用格式，正式接入时会通过模型接口注册工具。</p>
 <pre class="af-prompt">你负责课程问答。你不知道课表，但有查询工具 lookup，参数 id 是整数课号。若需要查询，只输出一个 JSON 对象，顶层字段为 name 和 arguments，arguments 内含 id。不要猜课程名称，不要加代码围栏。问题是“我刚学完第七课，下一课讲什么？”</pre>
 <label for="af-proposal">只粘贴模型返回的这条 JSON。也可以用练习样本，不计入验收。</label>
 <textarea id="af-proposal" spellcheck="false" rows="3" maxlength="350" autocomplete="off" placeholder="本栏不保存，不要输入私有信息。"></textarea>
 <div class="af-actions"><button class="af-link" data-action="valid">填入正确样本</button><button class="af-link" data-action="invalid">填入错误样本</button><button class="af-primary" data-action="verify">校验并查课</button></div>
 <div id="af-check" aria-live="polite"></div>
 <p class="af-fine">观察两件事。模型有没有把“下一课”理解正确？如果它请求了不存在的工具，程序能否拒绝？网站不直接连接聊天模型。</p>
 </details></div>`
}
function coding(d,day,r){
 return `<div class="af-req"><h2>修复函数 &nbsp; <small>JavaScript</small></h2><p>${d.recipe}</p>
 <ol>${d.points.map(t=>`<li>${esc(t)}</li>`).join('')}</ol></div>
 <div class="af-codegrid">
 <div><div class="af-editor"><div class="af-caption"><span>day-${n2(day)}.js</span><button data-action="undo">恢复起始代码</button></div>
 <div class="af-code-top"><span>function</span> solve(${d.sig}) {</div>
 <textarea spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="编辑函数体" id="af-code" maxlength="7000" rows="${day===7?12:8}">${esc(r.draft??d.start)}</textarea><div class="af-code-end">}</div></div>
 <div class="af-actions"><button data-action="run" class="af-primary">▶ &nbsp;运行测试</button><button class="af-link" data-action="hint">分步提示</button><button class="af-link" data-action="answer">参考解法</button></div>
 <div id="af-help"></div></div>
 <div class="af-results" aria-live="polite"><div class="af-cap"><b>测试结果</b><span id="af-total">共 ${labs[day-1].length} 项</span></div><div id="af-tests"><p>先运行起始代码。点开未通过项，对照预期与实际返回。</p>
 ${labs[day-1].map(t=>`<div class="af-unrun">○ &nbsp; ${esc(t.label)}</div>`).join('')}</div></div>
 </div>
 ${day===1&&r.passed?tryTool():''}
 <div class="af-bottom"><span id="af-status">${r.passed?'上次测试通过。修改后需要重新测试。':'只写函数体，不要粘贴外来脚本。按 ⌘ / Ctrl + Enter 运行。'}</span><button class="af-next" data-tab="2">做一道判断题 →</button></div>`
}
function quiz(d,day,r){
 return `<h2>${d.q}</h2><div class="af-choices">${d.opts.map((t,i)=>`<button data-choice="${i}" class="${r.choice===i?(i===d.key?'right':'wrong'):''}"><b>${'ABC'[i]}</b>${esc(t)}</button>`).join('')}</div>
 <div aria-live="polite">${r.choice==null?'<p>选一项，看看你的判断能否迁移到另一个场景。</p>':`<p class="${r.correct?'af-good':'af-caution'}">${r.correct?'判断正确。':'再想一想。'}${esc(d.reason)}</p>`}</div>
 <details class="af-question"><summary>面试追问 · ${d.ask}</summary><p>${d.tell}</p></details>
 <div class="af-bottom"><span>${pass(day)?'代码和判断题都已通过。':!r.passed?'代码测试还没通过。可以先记下卡点。':'答对判断题后，本日验收才会通过。'}</span><button class="af-next" data-tab="3">记录今天的体验 →</button></div>`
}
function reviewForm(d,day,r){
 const list=(name,values)=>`<div class="af-options">${values.map((v,i)=>`<label><input type="radio" name="${name}" value="${i}" ${r.review?.[name]===i?'checked':''} required><span>${v}</span></label>`).join('')}</div>`
 return `<h2>今天的练习值得继续吗？</h2><p>不必先通过。记录真实体验，周末再决定要不要投入更多时间。</p>
 <form id="af-feel"><fieldset><legend>明天还想继续动手吗？</legend>${list('interest',mood)}</fieldset>
 <fieldset><legend>主要卡在哪里？</legend>${list('issue',blockers)}</fieldset>
 <fieldset><legend>今天大概花了多久？</legend>${list('time',['不到半小时','30–60 分钟','超过一小时'])}</fieldset>
 <button class="af-primary">保存本日反馈</button></form>
 ${r.review?`<div class="af-bottom"><span class="af-good">已保存 · ${pass(day)?'今日验收通过':'已记录卡点，稍后可重练'}</span><a href="${day===7?'#review':'#dashboard/'+(day+1)}" class="af-next">${day===7?'查看本周复盘':'看看明天的任务'} →</a></div>`:''}`
}
export function renderPractice(root,ctx,params={}){
 const day=allDays.includes(Number(params.day))?Number(params.day):(state.last||1);
 state.last=day;
 const d=DAYS[day-1],r=state.days[day]??={};
 let step=r.step||0, token=0,demoCase=0,report=null,help=0,lastErr='',pending=false,example=null;
 const one = q=>root.querySelector(q);
 const go=(i,scroll=false)=>{
  step=r.step=i;
  token++;pending=false;save();
  root.innerHTML='<div class="af-lab">'+labShell(day,d,r,step)+'</div>';
  one('.af-body').innerHTML=[()=>renderExample(d,day),()=>coding(d,day,r),()=>quiz(d,day,r),()=>reviewForm(d,day,r)][step]();
  if(step===0){
   one('#af-sample').value=demoCase;
   miniTrace(one('.af-sample-output'),labs[day-1][demoCase],example);
   if(example)one('[data-action=demo]').innerHTML='▶ &nbsp;重新运行';
  }
  if(step===1){
   if(report||lastErr)showReport();
   showHelp();
  }
  if(scroll){const target=one('.af-work');if(target.getBoundingClientRect().top<65||target.getBoundingClientRect().top>window.innerHeight*.33)target.scrollIntoView({block:'start',behavior:'instant'})}
 }
 const showHelp=()=>{
  const area=one('#af-help');
  area.innerHTML=(help?'<div class="af-tip">'+d.hint.slice(0,help).map((h,i)=>'<p>提示 '+(i+1)+' · '+esc(h)+'</p>').join('')+'</div>':'')+
   (r.showAnswer?'<div class="af-tip">参考解法 · 仅作对照，试着自己重写<pre>'+esc(d.answer)+'</pre><button class="af-link" data-action="hide">收起解法</button></div>':'');
  one('[data-action=hint]').textContent=help===2?'收起提示':help===1?'再给一点提示':'分步提示';
 }
 function showReport(){
  if(lastErr){one('#af-total').textContent='运行中断';one('#af-tests').innerHTML='<p class="af-caution">'+esc(lastErr)+'</p>';one('#af-status').textContent='请修正后再试。';return}
  const n=report.filter(x=>x.ok).length;
  const good=n===report.length;
  one('#af-total').textContent=n+' / '+report.length+' 通过';
  one('#af-tests').innerHTML='<p class="'+(good?'af-good':'af-caution')+'">'+(good?'测试全部通过。试着解释其中一个边界。':'展开查看输入、预期和调用记录。')+'</p>'+renderChecks(report);
  one('#af-status').textContent=good?'测试通过 · '+(r.answerSeen?'看过参考解法，明天可以再独立写一遍。':'继续挑战情境判断。'):'还差 '+(report.length-n)+' 项。卡住可以看分步提示。';
 }
 async function run(isDemo){
  if(pending)return;
  pending=true;const t=++token;
  const trigger=one(isDemo?'[data-action=demo]':'[data-action=run]');
  trigger.disabled=true;trigger.textContent='运行中…';
  const src=isDemo?d.answer:one('#af-code').value;
  if(!isDemo)r.attempts=(r.attempts||0)+1;
  try{
   const data=await runChecks(day,catalog,d.sig,src);
   if(t!==token)return;
   if(isDemo){
    example=data[demoCase];r.demo=true;go(0);
   }else{
    report=data;lastErr='';r.best=Math.max(r.best||0,data.filter(x=>x.ok).length);r.passed=data.every(x=>x.ok);
    if(r.passed&&!r.answerSeen&&!r.hinted)r.solo=true;
    go(1);
   }
  }catch(e){
   if(t!==token)return;
   if(isDemo){one('.af-sample-output').textContent=e.message;trigger.disabled=false;trigger.textContent='重试示例'}
   else{lastErr=e.message;r.passed=false;report=null;go(1)}
  }finally{if(t===token)pending=false;save()}
  if(!isDemo&&one('.af-results')&&matchMedia('(max-width: 760px)').matches)one('.af-results').scrollIntoView({block:'start',behavior:'instant'});
 }
 async function useMyCode(bt){
  const target=one('#af-own-output'),id=Number(one('#af-id').value);
  if(!Number.isInteger(id)||id<1||id>999){target.textContent='请输入 1 到 999 的整数课号。';return}
  bt.disabled=true;
  try{
   const [out]=await runChecks(1,catalog,d.sig,one('#af-code').value,id);
   const hit=catalog[id]?.title;
   const observation=out.logs.map(line=>esc(line)).join('<br>')||'没有调用工具';
   const response=!out.ok?'未采用这次答复。'+esc(out.reason):hit?'第 '+id+' 课讲「'+esc(out.value)+'」。':'目录里没有第 '+id+' 课，请检查课号。';
   target.innerHTML='<ol><li>模型提出动作（模拟） &nbsp; <code>'+esc(JSON.stringify({name:'lookup',arguments:{id}}))+'</code></li><li>程序执行工具（真实） &nbsp; '+observation+'</li><li>你的函数返回 &nbsp; '+esc(out.error||out.value)+'</li><li>生成对用户的回复（模拟） &nbsp; '+response+'</li></ol><p>参数只代表请求。程序实际执行后，工具返回的信息才是回答的依据。</p>'
  }catch(err){target.textContent=err.message}
  finally{bt.disabled=false}
 }
 async function verify(bt){
  const panel=one('#af-check');let x;
  try{x=JSON.parse(one('#af-proposal').value)}catch{panel.textContent='格式无法解析。检查是否含有解释文字、代码围栏或多余逗号。本次没有执行工具。';return}
  const id=x?.arguments?.id;
  if(x?.name!=='lookup'){panel.textContent='只允许 lookup。未知工具请求已经拦截。';return}
  if(!Number.isInteger(id)||id<=0||id>999||Object.keys(x.arguments).length!==1||Object.keys(x).length!==2){panel.textContent='参数不符合约定。只允许整数 id，且不接受额外字段。工具未执行。';return}
  if(id!==8){panel.textContent='参数格式合格，但第七课的下一课是 8。请求的课号与意图不一致，暂不执行。';return}
  bt.disabled=true;
  try{
    const [out]=await runChecks(1,catalog,d.sig,one('#af-code').value,id);
    panel.innerHTML=out.ok?'<div class="af-good">已调用你实现的函数。现在可以把下方结果发回同一对话，检查它是否忠实引用了课表。</div><pre class="af-prompt">工具返回 '+esc(JSON.stringify({id,title:out.value}))+'。请只依据这次查询用一句话回答原问题，附课号。</pre>':'你的函数和课程目录不一致，请复查查询逻辑。'
  }catch(e){panel.textContent=e.message}finally{bt.disabled=false}
 }
 function click(e){
  const bt=e.target.closest('button');if(!bt)return;
  if(bt.dataset.tab!=null){go(Number(bt.dataset.tab),true);return}
  if(bt.dataset.choice!=null){r.choice=Number(bt.dataset.choice);r.correct=r.choice===d.key;go(2);return}
  switch(bt.dataset.action){
   case 'demo':run(true);break;
   case 'own':useMyCode(bt);break;
   case 'valid':case 'invalid':one('#af-proposal').value=JSON.stringify({name:'lookup',arguments:{id:bt.dataset.action==='valid'?8:'8'}});one('#af-check').textContent='';break;
   case 'verify':verify(bt);break;
   case 'run':run(false);break;
   case 'hint':help=(help+1)%3;r.hinted=true;showHelp();save();break;
   case 'answer':r.showAnswer=!r.showAnswer;r.answerSeen=true;showHelp();save();break;
   case 'hide':r.showAnswer=false;showHelp();save();break;
   case 'undo':
    if((r.draft??d.start)!==d.start&&bt.dataset.confirm!=='1'){bt.dataset.confirm='1';bt.textContent='确认覆盖当前草稿？';return}
    r.draft=d.start;r.passed=false;report=null;lastErr='';go(1);break;
  }
 }
 function change(e){
  if(e.target.id==='af-sample'){demoCase=Number(e.target.value);example=null;go(0)}
 }
 function input(e){
  if(e.target.id==='af-proposal'){one('#af-check').textContent='';return}
  if(e.target.id!=='af-code')return;
  if(pending){token++;pending=false;one('[data-action=run]').disabled=false;one('[data-action=run]').textContent='▶ 运行测试'}
  r.draft=e.target.value;r.passed=false;one('#af-own')?.remove();save();
  report=null;lastErr='';one('#af-total').textContent='待运行';one('#af-tests').innerHTML='<p>代码已更新，重新运行后查看结果。</p>';one('#af-status').textContent='⌘ / Ctrl + Enter 可快速运行';
  const tab=one('[data-tab="1"] span');if(tab)tab.textContent='2';
  const undo=one('[data-action=undo]');undo.dataset.confirm='';undo.textContent='恢复起始代码';
  const current=one('.af-days [aria-current=step]');current.classList.remove('done');current.querySelector('small').textContent='DAY '+n2(day);
 }
 function key(e){if(e.target.id==='af-code'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run(false)}}
 function submit(e){if(e.target.id!=='af-feel')return;e.preventDefault();r.review=Object.fromEntries(Array.from(new FormData(e.target),([k,v])=>[k,Number(v)]));go(3);ctx.toast('反馈已保存在当前浏览器','success')}
 const ev={click,change,input,keydown:key,submit};
 go(step);
 Object.entries(ev).forEach(([k,fn])=>root.addEventListener(k,fn));
 return ()=>{token++;Object.entries(ev).forEach(([k,fn])=>root.removeEventListener(k,fn))}
}
function reportData(){
 const days=allDays.filter(pick),tested=allDays.filter(i=>dayAt(i).attempts),positive=days.filter(i=>pick(i).interest===0).length;
 const flags=blockers.map((_,n)=>days.filter(i=>pick(i).issue===n).length);
 let note='先多试几天，再判断这个方向。',next='至少尝试三天编码，记下有兴趣和最卡的一环。';
 if(days.length>=3&&tested.length>=3){
  if(flags[6]>=2||flags[4]>=2){note='先解决练习环境或题意问题。';next='查看下方重复反馈，先用熟悉的浏览器重试。课程使用障碍不能说明你不适合开发。'}
  else if(practiceCount()>=5&&pass(7)&&positive>=Math.ceil(days.length/2)){note='可以试做第 2 周的小项目。';next=dayAt(7).solo?'接入一个真实模型，比较模拟回复和真实输出。':'先合上参考解法重写最后一题，再接入模型。'}
  else if(positive>=Math.ceil(days.length/2)){note='兴趣还在，把卡住的地方拆小。';next='回到未通过的一天，先写一个最小分支。可以继续走应用集成方向。'}
  else if(days.filter(i=>pick(i).interest===2).length>days.length/2){note='先换一种任务，再决定是否继续。';next='试做课程搜索、流式界面或结果展示。如果更喜欢交互，就优先体验 AI 前端。'}
  else {note='先做一次独立变式。';next='把查课换成查错题，独立写出无结果和超时两个分支，比较投入感。'}
 }
 const lines=allDays.map(i=>{const r=dayAt(i),v=pick(i);return {day:i,name:DAYS[i-1].nav,outcome:pass(i)?'通过':r.passed?'待判断':r.attempts?'待重练':'未测试',tests:(r.best||0)+'/'+labs[i-1].length,attempts:r.attempts||0,support:r.solo?'未用站内提示':r.answerSeen?'看过解法':r.hinted?'看过提示':'—',mood:v?mood[v.interest]:'—',issue:v?blockers[v.issue]:'—',time:v?['<30 分','30–60 分','>60 分'][v.time]:'—'}})
 return {days,tested,positive,flags,lines,note,next}
}
export function renderReview(root,ctx){
 const {days,tested,positive,flags,lines,note,next}=reportData();
 const feedback=blockers.slice(1).map((x,i)=>[x,flags[i+1]]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]+' × '+x[1]).join('　')||'尚无卡点记录';
 const metrics=[['验收通过',practiceCount()+' / 7'],['尝试编码',tested.length+' 天'],['未用站内提示通过',allDays.filter(i=>dayAt(i).solo).length+' 天'],['想继续 / 已反馈',positive+' / '+days.length]];
 root.innerHTML=`<div class="af-lab"><div class="af-head"><h1>首周复盘</h1><a href="#dashboard">返回练习 →</a></div>
 <p>代码测试与情境判断都通过才算验收。兴趣、用时和困难单独记录。</p>
 <div class="af-metrics">${metrics.map(([l,v])=>`<div><small>${l}</small><strong>${v}</strong></div>`).join('')}</div>
 <section class="af-advice"><div class="af-eyebrow">下一步建议</div><h2>${note}</h2><p>${next}</p><p>学习中的困难 &nbsp; ${feedback}</p></section>
 <div class="af-work af-list">${lines.map(x=>`<a href="#dashboard/${x.day}"><b>0${x.day}　${x.name}</b><span class="${pass(x.day)?'af-good':''}">${x.outcome} · 最好 ${x.tests}</span><span>${x.attempts} 次 · ${x.support}</span><span>${x.mood} / ${x.issue}</span><span>${esc(x.time)}　›</span></a>`).join('')}</div>
 <div class="af-actions"><button class="af-primary" id="af-export">导出复盘 .md</button><a href="#plan" class="af-link">看后续项目 →</a></div>
 <p class="af-fine">导出仅包含本周练习统计与选择项，不含草稿和笔记。页面不会自动发送。可自行选择愿意分享的部分，用于改进课程。</p>
 <details class="af-read"><summary>建议如何产生？</summary><p>至少有三天反馈和三天编码尝试才开始给倾向建议。五天以上验收通过、含第七天，且至少一半反馈想继续，就建议尝试真实项目。界面或环境问题重复出现时优先排查。规则只供学习决策，不能预测就业。</p></details></div>`;
 const out=['# AgentForge 七天试学复盘','',...metrics.map(x=>'- '+x.join('　')),'',note+' '+next,feedback,'',...lines.map(x=>'第 '+x.day+' 天 · '+x.name+' ｜ '+x.outcome+' ｜ 最好 '+x.tests+' ｜ '+x.attempts+' 次 ｜ '+x.support+' ｜ '+x.mood+' ｜ '+x.issue+' ｜ '+x.time),'','我最希望改进的一个环节（可以自行补充）',''].join('\n');
 root.querySelector('#af-export').onclick=()=>download('AgentForge-七天复盘.md',out,'text/markdown');
}
function download(name,content,mime){
 const url=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'})),a=document.createElement('a');
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export function renderPlan(root){
 const weeks=[{week:1,title:'七天试学 · 找到最值得练的能力',goal:'用小型查课助手走完一次查询、验证、审批与故障恢复，体验应用开发和调试工作。',lessons:[1,3,4,6,11],tasks:['每天练习约 35–60 分钟，第七天多留一点时间。','运行本地示例，修改代码，对照失败用例，尽量先自己试。','做判断题，记录是否想继续、耗时和主要卡点。'],proof:'能独立解释课表更新、工具超时或重复保存时的行为。第七天完成综合任务，再复盘前六天。',failure:'让查询服务超时。应提示稍后重试，不能猜测标题或继续保存。',hours:6},...WEEKS];
 const current=practiceCount()<7?1:weeks.find(w=>!state.stages[w.week])?.week||10;
 root.innerHTML=`<div class="af-lab"><div class="af-head"><h1>10 周项目路线</h1><a href="#review">首周复盘 ↗</a></div>
 <section class="af-advice"><div class="af-eyebrow">一个作品 · 约 ${weeks.reduce((s,w)=>w.hours+s,0)} 小时</div><h2>课程问答与错题复习助手</h2><p>第一周免费离线练习。第 2–10 周是自行开发的项目任务，每周约 8–10 小时。把查课工具接到真实模型和数据库，最后交付一套可复现的应用。</p>
 <button class="af-link" id="af-corpus">下载 12 课公开语料 .json ↓</button></section>
 <p class="af-fine">首周按实测记录。后续每周的交付由你在自己的项目里验证，勾选仅代表自评。周计划和 12 课主题目录可以交叉学习。</p>
 <div class="af-weeks">${weeks.map(w=>`<details class="af-week" ${w.week===current?'open':''}><summary><b>W${n2(w.week)}</b><strong>${esc(w.title)}</strong><small>${w.hours} h</small></summary>
 <div><p>${esc(w.goal)}</p><ol>${w.tasks.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
 <p><b>验收</b>　${esc(w.proof)}</p><p><b>故障练习</b>　${esc(w.failure)}</p>
 <div>${refs(w.lessons)}</div>
 ${w.week===1?'<a href="#dashboard" class="af-primary">进入七天试学 →</a>':`<label><input data-week="${w.week}" type="checkbox" ${state.stages[w.week]?'checked':''}> 我已按上述要求自行验收</label>`}</div></details>`).join('')}</div></div>`;
 root.querySelectorAll('[data-week]').forEach(el=>el.onchange=()=>{state.stages[el.dataset.week]=el.checked;save()});
 root.querySelector('#af-corpus').onclick=()=>download('AgentForge-courses.json',JSON.stringify(COURSES.map(c=>({id:c.id,order:c.order,title:c.title,sections:c.sections||c.content,objectives:c.objectives,pitfalls:c.pitfalls})),null,2),'application/json')
}
