(function(){
"use strict";
const KEY="es_salon_v1";let MEM=null;
const SKILLS={vocab:"詞彙",listen:"聽力",spell:"拼寫",grammar:"文法",sentence:"句子",reading:"閱讀",speak:"口說"};
function fresh(){return{v:1,reviews:{},progress:{},claimed:{},resume:null,wrongBook:{},stats:{totalAnswered:0,totalCorrect:0,hintUsed:0,avgMs:0,bySkill:{}},settings:{}}}
function ld(){let d=null;try{const r=localStorage.getItem(KEY);if(r)d=JSON.parse(r)}catch(e){}if(!d||typeof d!=="object")d=MEM||fresh();
 const f=fresh();Object.keys(f).forEach(k=>{if(d[k]==null||typeof d[k]!==typeof f[k])d[k]=f[k]});
 const s=d.stats;["totalAnswered","totalCorrect","hintUsed","avgMs"].forEach(k=>{if(typeof s[k]!=="number"||!isFinite(s[k]))s[k]=0});if(!s.bySkill||typeof s.bySkill!=="object")s.bySkill={};
 Object.keys(SKILLS).forEach(k=>{const b=s.bySkill[k];if(!b||typeof b!=="object")s.bySkill[k]={n:0,ok:0}});return d}
let LSOK=true;
function sv(d){MEM=d;try{localStorage.setItem(KEY,JSON.stringify(d));LSOK=true}catch(e){LSOK=false}}
function upd(fn){const d=ld();const r=fn(d);sv(d);return r}

/* ===== 帳本 ===== */
const claimed=id=>!!ld().claimed[id];
function claim(id){return upd(d=>{if(d.claimed[id])return false;d.claimed[id]=1;return true})}

/* ===== 進度 ===== */
function prog(ak,d){d=d||ld();const p=d.progress[ak];return p&&typeof p==="object"?{cleared:p.cleared||{},chests:p.chests||{},hidden:p.hidden||{},total:p.total||0}:{cleared:{},chests:{},hidden:{},total:0}}
function ensureP(d,ak){const p=d.progress[ak]=d.progress[ak]&&typeof d.progress[ak]==="object"?d.progress[ak]:{};p.cleared=p.cleared||{};p.chests=p.chests||{};p.hidden=p.hidden||{};return p}
function noteTotal(plan){const d=ld();const p=d.progress[plan.ak];if(p&&p.total===plan.stages)return;ensureP(d,plan.ak).total=plan.stages;sv(d)}
function clearStage(ak,sid,r){return upd(d=>{const p=ensureP(d,ak);const o=p.cleared[sid];const first=!o;
 p.cleared[sid]={stars:Math.max(r.stars,o?o.stars:0),perfect:!!(r.perfect||(o&&o.perfect)),bestAcc:Math.max(r.acc,o?o.bestAcc||0:0),clearedAt:o?o.clearedAt:Date.now()};return{first,prev:o||null}})}
function setChest(ak,id,kind){upd(d=>{const p=ensureP(d,ak);(kind==="hidden"?p.hidden:p.chests)[id]=true})}
/* 節點狀態：關卡依序解鎖；寶箱在前一關通過後可開；神秘珍寶在任一關全對或過半時出現 */
/* 新賽程另存，舊關卡及寶箱仍保留原始 ID。 */
function migrate(plan){
 const d=ld(),ak=plan.ak;
 if(!d.bouts||typeof d.bouts!=="object"||Array.isArray(d.bouts))d.bouts={};
 if(d.bouts[ak]?.cleared)return;
 const old=prog(ak,d).cleared,cleared={};
 const ids=Object.keys(old).filter(i=>/^\d+$/.test(i)&&old[i]).sort((a,b)=>a-b);
 const count=plan.stages-1;
 const won=old.boss?count:Math.min(count,Math.ceil(ids.length*count/plan.legacyCount));
 function copy(c){
  return {stars:Math.min(3,Math.max(1,Math.round(c?.stars??c)||1)),perfect:!!c?.perfect,bestAcc:c?.bestAcc||0};
 }
 // 合併多關時顯示其中最高星等，舊關卡逐筆紀錄不變。
 for(let i=0;i<won;i++){
  const group=ids.slice(Math.floor(i*ids.length/won),Math.ceil((i+1)*ids.length/won)).map(id=>copy(old[id]));
  cleared[i+1]=group.sort((a,b)=>b.stars-a.stars)[0]||copy();
 }
 if(old.boss)cleared.boss=copy(old.boss);
 d.bouts[ak]={cleared,total:plan.stages};
 sv(d);
}
function boutProgress(plan,d){
 d=d||ld();
 return {...prog(plan.ak,d),cleared:d.bouts?.[plan.ak]?.cleared||{}};
}
function finishBout(ak,id,stars,acc,points){
 upd(d=>{
  const book=d.bouts[ak].cleared,prev=book[id];
  if(stars)book[id]={stars:Math.max(prev?.stars||0,stars),perfect:prev?.perfect||acc===1,bestAcc:Math.max(prev?.bestAcc||0,acc),clearedAt:prev?.clearedAt||Date.now()};
  d.boutScore=(d.boutScore||0)+points;
  d.boutResume=null;
 });
}
function states(plan,d){const p=plan.legacyCount?boutProgress(plan,d):prog(plan.ak,d);const st=[];let prevClear=true,firstOpen=null;const stageNodes=plan.nodes.filter(n=>n.type==="stage"||n.type==="boss");
 const clearedN=stageNodes.filter(n=>p.cleared[n.id]).length,anyPerfect=stageNodes.some(n=>p.cleared[n.id]&&p.cleared[n.id].perfect);
 plan.nodes.forEach(n=>{if(n.type==="chest"){st.push({n,s:p.chests[n.id]?"opened":prevClear?"ready":"locked"});return}
  if(n.type==="hidden"){const reg=stageNodes.filter(x=>x.type==="stage").length;st.push({n,s:p.hidden[n.id]?"opened":(anyPerfect||clearedN>=Math.ceil(reg/2))?"ready":"locked"});return}
  const c=p.cleared[n.id];let s;if(c)s="done";else if(prevClear||(plan.legacyCount&&n.type==="boss"&&clearedN>=3)){s=firstOpen?"open":"current";if(!firstOpen)firstOpen=n.id}else s="locked";
  st.push({n,s,c});prevClear=!!c});return st}
function pct(plan,d){const p=plan.legacyCount?boutProgress(plan,d):prog(plan.ak,d);const ns=plan.nodes.filter(n=>n.type==="stage"||n.type==="boss");if(!ns.length)return 0;return Math.round(ns.filter(n=>p.cleared[n.id]).length/ns.length*100)}
function crowned(plan,d){const p=plan.legacyCount?boutProgress(plan,d):prog(plan.ak,d);return plan.nodes.some(n=>n.type==="boss"&&p.cleared[n.id])}
/* 沒載入的週也能估：用存下來的 total */
function pctByAk(ak,d){d=d||ld();const p=d.progress[ak];if(!p||!p.total)return null;return Math.round(Object.keys(p.cleared||{}).length/p.total*100)}
function crownCount(d){d=d||ld();let n=0;Object.keys({...d.progress,...d.bouts}).forEach(ak=>{const c=(d.progress[ak]||{}).cleared||{};if(d.bouts?.[ak]?.cleared?.boss||c.boss||c.mboss)n++});return n}

/* ===== 續玩 ===== */
const getResume=()=>{const r=ld().resume;return r&&r.articleKey&&Array.isArray(r.questions)&&r.questions.length&&typeof r.qIndex==="number"?r:null};
function saveResume(r){upd(d=>{d.resume=r})}
function clearResume(){upd(d=>{d.resume=null})}

/* ===== 統計 ===== */
function record(q,ok,ms,graded){upd(d=>{const s=d.stats;const b=s.bySkill[q.sk]||(s.bySkill[q.sk]={n:0,ok:0});b.n++;if(ok)b.ok++;
 if(graded!==false){s.totalAnswered++;if(ok)s.totalCorrect++;const m=Math.max(300,Math.min(ms||0,60000));s.avgMs=Math.round(s.avgMs+(m-s.avgMs)/Math.min(s.totalAnswered,50))}})}
function hintUsedInc(){upd(d=>{d.stats.hintUsed++})}

/* ===== XP（只走 RPG.gain）===== */
const RPGT={vocab:"quiz",spell:"quiz",grammar:"quiz",sentence:"quiz",reading:"quiz",listen:"story",speak:"speak"};
function xpNow(){try{return window.RPG?RPG.st().xp:0}catch(e){return 0}}
function gain(o){const x0=xpNow();try{window.RPG&&RPG.gain(o)}catch(e){console.warn("[salon] RPG.gain",e)}return Math.max(0,xpNow()-x0)}
/* 每題第一次作答結果：ok 才給該技能 XP；錯給 quiz ok:false（rpg.js 會歸零拳王連擊）。isNew 由帳本決定。 */
function awardAnswer(q,ok){const ck="q|"+q.uid+"|"+q.type+"|"+q.item;const isNew=claim(ck);
 if(!ok)return{xp:gain({t:"quiz",ok:false,uid:q.uid,isNew}),isNew};
 const t=RPGT[q.sk]||"quiz";return{xp:gain(t==="quiz"?{t,ok:true,uid:q.uid,isNew}:{t,uid:q.uid,isNew}),isNew}}
/* 一次性獎勵（關卡首通／寶箱／珍寶）：帳本有就不給 */
function awardOnce(id,uid){if(!claim(id))return 0;return gain({t:"crown",ok:true,isNew:true,uid})}

const today=()=>new Date().toISOString().slice(0,10);
const intervals=[1,3,7,14,30];
function wrongAdd(q){
 const key=q.uid+"|"+q.type+"|"+q.item;
 upd(d=>{
  delete d.reviews[key];
  d.wrongBook[key]={key,q,step:0,nextReview:Date.now()+86400000};
 });
}
function wrongResolve(key,ok){
 upd(d=>{
  const e=d.wrongBook[key]||d.reviews[key];
  if(!e)return;
  delete d.wrongBook[key];delete d.reviews[key];
  e.step=ok?Math.min(4,e.step+(Date.now()>=e.nextReview?1:0)):0;
  e.nextReview=Date.now()+intervals[e.step]*86400000;
  (ok?d.reviews:d.wrongBook)[key]=e;
 });
}
function wrongList(){
 const d=ld();
 return [...Object.values(d.wrongBook),...Object.values(d.reviews).filter(x=>x.nextReview<=Date.now())].sort((a,b)=>a.nextReview-b.nextReview);
}
const norm=s=>s.trim().replace(/\s+/g," ");
const muted=()=>!!ld().settings.mute;
function setMute(m){upd(d=>{d.settings.mute=!!m})}

window.SalonEngine={KEY,SKILLS,migrate,finishBout,upd,ld,sv,claim,claimed,prog,noteTotal,clearStage,setChest,states,pct,crowned,pctByAk,crownCount,getResume,saveResume,clearResume,
 record,hintUsedInc,awardAnswer,awardOnce,xpNow,wrongAdd,wrongResolve,wrongList,norm,muted,setMute,LSOK:()=>LSOK,today};
})();
