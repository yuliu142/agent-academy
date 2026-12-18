// Local-only, fixed fixtures. A new Worker runs on every press.
// No code is executed when a saved draft is opened.
function cases(day, catalog) {
 const row=(label,input,expect,opts={})=>({label,input,expect,reads:[],writes:[],...opts});
 const course=id=>catalog[id]?.title;
 if(day===1)return [
 row("查第 5 课",5,course(5),{reads:[5]}),row("换成第 7 课",7,course(7),{reads:[7]}),
 row("课号不存在",99,"未收录",{reads:[99]}),row("同号课程更名",5,"MCP 新版导读",{reads:[5],override:{5:{title:"MCP 新版导读"}}}),
 row("调整目录顺序",2,course(11),{reads:[2],override:{2:catalog[11]}})];
 if(day===2)return [row('边界 1',{id:1},course(1),{reads:[1]}),row('边界 12',{id:12},course(12),{reads:[12]}),row('字符串',{id:'5'},'参数错误'),row('小数',{id:2.5},'参数错误'),row('空值',null,'参数错误'),row('缺失字段',{},'参数错误'),row('越界',{id:13},'参数错误'),row('零',{id:0},'参数错误')];
 if(day===3)return [row('跳转一次',1,course(3),{reads:[1,3],override:{1:{next:3}}}),row('直接命中',5,course(5),{reads:[5]}),row('第三次命中',2,course(8),{reads:[2,4,8],override:{2:{next:4},4:{next:8}}}),row('循环跳转',3,'达到上限',{reads:[3,4,3],override:{3:{next:4},4:{next:3}}}),row('跳转后无结果',2,'未收录',{reads:[2,81],override:{2:{next:81}}})];
 if(day===4){
 const c=(id,score,active=true)=>({id,score,active,text:({A:'审批',B:'工具',C:'查询'})[id]});
 return [row('旧版优先的陷阱',[c('A',.98,false),c('B',.82)],'工具 [B]'),row('空结果',[],'证据不足'),row('分数不足',[c('A',.69)],'证据不足'),row('恰好达标',[c('C',.70)],'查询 [C]'),row('同分保序',[c('A',.80),c('C',.88),c('B',.88)],'查询 [C]')];
 }
 if(day===5)return [row('未批准',{approved:false,requestId:'a'},'待确认'),row('已经保存',{approved:true,requestId:'b'},'已存在',{existing:['b']}),row('首次写入',{approved:true,requestId:'c'},'已保存',{writes:['c']}),row('字符串不算批准',{approved:'true',requestId:'d'},'待确认'),row('只有其他记录',{approved:true,requestId:'z'},'已保存',{existing:['q'],writes:['z']})];
 if(day===6)return [
 ['超时后恢复',['timeout','ok'],'工具调用'],['查无记录',['missing'],'未收录'],['没有权限',['denied'],'无权限'],['一直超时',['timeout','timeout'],'稍后重试'],['重试无结果',['timeout','missing'],'未收录'],['直接成功',['ok'],'工具调用']].map(([label,seq,e])=>row(label,seq,e,{reads:seq}));
 const req=(id,approved,requestId='r5')=>({id,approved,requestId});
 return [row('先展示，等确认',req(5,false),course(5)+' [5] · 待确认',{reads:[5]}),row('确认后首次保存',req(5,true),course(5)+' [5] · 已保存',{reads:[5],writes:['r5']}),row('重复请求',req(5,true),course(5)+' [5] · 已存在',{reads:[5],existing:['r5']}),row('不存在时禁止保存',req(42,true),'未收录',{reads:[42]}),row('查询失败时禁止保存',req(7,true),'稍后重试',{reads:[7],fail:true}),row('换课号与请求号',req(9,true,'r9'),'状态管理 [9] · 已保存',{reads:[9],writes:['r9'],override:{9:{title:'状态管理'}}}),row('缺少授权',req(2,'yes'),course(2)+' [2] · 待确认',{reads:[2]})];
}

function execute(selfSolve,day,t,db){
 const reads=[],writes=[],logs=[],seen=new Set(t.existing||[]);
 const show=x=>String(JSON.stringify(x)).slice(0,250);
 const log=s=>{if(logs.length<10)logs.push(s)};
 const lookup=id=>{
  if(reads.length>=12)throw Error('查询次数超出练习限制');
  reads.push(id);
  if(t.fail){log('lookup('+show(id)+') → 超时');throw Error('timeout')}
  const hit=(t.override||{})[id]??db[id]??null;
  log('lookup('+show(id)+') → '+(hit?.title||show(hit)));return hit;
 };
 const read=()=>{const status=t.input[reads.length];if(!status)throw Error('发生了额外的读取');reads.push(status);log('read() → '+status);return status==='ok'?{status,title:'工具调用'}:{status}};
 const exists=k=>{log('exists('+show(k)+') → '+seen.has(k));return seen.has(k)};
 const save=k=>{if(writes.length>=10)throw Error('写入过多');writes.push(k);seen.add(k);log('save('+show(k)+')')};
 const args=day===6?[read]:day===7?[t.input,lookup,exists,save]:day===5?[t.input,exists,save]:day===4?[t.input]:[t.input,lookup];
 let value,error;
 try{value=selfSolve(...args);if(typeof value!=='string')value='〈'+show(value)+'〉'}
 catch(e){error=String(e?.message||e).slice(0,160)}
 return {value:value?.slice(0,400),error,reads:show(reads),writes:show(writes),logs};
}

export function tasks(day,catalog){return cases(day,catalog)}
export function runChecks(day,catalog,signature,body,customId){
 const group=day===1&&Number.isInteger(customId)?[{label:'自由查课',input:customId,expect:catalog[customId]?.title||'未收录',reads:[customId],writes:[]}]:cases(day,catalog);
 const source='"use strict";\nfunction solve('+signature+') {\n'+body+'\n}\nconst run = '+execute.toString()+';\nself.onmessage = e => {const {day,group,db}=e.data; postMessage(group.map(item=>run(solve,day,item,db)))}';
 return new Promise((resolve,reject)=>{
  let worker,uri,timer;
  const finish=()=>{clearTimeout(timer);if(worker)worker.terminate();if(uri)URL.revokeObjectURL(uri)};
  try{
   uri=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   worker=new Worker(uri);
   timer=setTimeout(()=>{finish();reject(Error('运行超过 2 秒，已停止。检查循环有没有推进或退出。'))},2000);
   worker.onerror=e=>{e.preventDefault();finish();reject(Error((e.lineno>2?'函数体第 '+(e.lineno-2)+' 行附近 · ':'')+(e.message||'运行失败，请检查括号和引号。')))};
   worker.onmessage=e=>{
    finish();
    try{
     if(!Array.isArray(e.data)||e.data.length!==group.length)throw Error();
     resolve(group.map((t,i)=>{
      const r=e.data[i],wrongRead=r.reads!==JSON.stringify(t.reads),wrongWrite=r.writes!==JSON.stringify(t.writes);
      let reason=r.error?'运行错误 · '+r.error:wrongWrite?'写入不符，应写入 '+JSON.stringify(t.writes)+'，实际为 '+r.writes:wrongRead?'调用轨迹应为 '+JSON.stringify(t.reads)+'，实际为 '+r.reads:r.value!==t.expect?'返回值还不符合要求':'';
      return {...t,...r,reason,ok:!reason}
     }))
    }catch{reject(Error('返回格式无效。请只用 return 返回结果。'))}
   };
   worker.postMessage({day,group,db:catalog});
  }catch{finish();reject(Error('当前预览无法启动本地运行器。请用 Chrome 或 Safari 直接打开本地 HTML 文件。'))}
 })
}
