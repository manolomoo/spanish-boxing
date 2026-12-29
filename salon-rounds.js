(()=>{
"use strict";
const E=SalonEngine,G=SalonGen,X=window.SalonExplain,DATA=SALON_DATA,P=SalonP2;
const {esc,shuf:shuffle,RM,auFor,say}=P.util;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const main=()=>$("#slMain"),fx=()=>SalonUI.fx;
const toast=m=>fx().toast(m),sparks=(el,set)=>fx().burst(el,10,set),floatPts=(el,t)=>fx().floatXP(el,t);
const verbOf=inf=>DATA.verb.find(v=>v.inf===inf);
function promptAu(q){
 if(q.kind==="grammar")return verbOf(q.pat)?.infSay;
 if(q.kind==="order")return revealAu(q);
 return P.util.promptAu(q);
}
const revealAu=q=>q.au||auFor(q.en,q);
// 保留點選時播放的錄音。切題、靜音或離場後取消待播內容。
let clip=Promise.resolve(),generation=0;
function cancelAudio(){generation++;P.util.cancelAuto()}
function tapSay(k){cancelAudio();clip=P.util.tapSay(k)||Promise.resolve()}
function autoSay(k,wait){
 cancelAudio();
 if(!k||E.muted())return;
 const token=generation;
 const play=()=>{if(token===generation&&!E.muted())clip=say(k)};
 if(wait)Promise.race([clip,new Promise(resolve=>later(resolve,2200))]).then(play);
 else play();
}
const stars=n=>"★".repeat(n)+"☆".repeat(3-n);
const KINDS=["en2zh","zh2en","listen_word","listen_zh","listen_sentence","missing","grammar","cloze","order","trans","pairs"];
const RT={
 jab:{ico:"⚡",name:"快拳連發",desc:"看字秒答！答對自動下一題，越快分數越高",kinds:["en2zh","zh2en"],n:6},
 shadow:{ico:"🎧",name:"關燈聽力",desc:"燈關了，只靠耳朵！聽聲音選答案",kinds:["listen_word","listen_zh","missing","listen_zh"],n:4},
 lift:{ico:"🏋️",name:"動詞重訓",desc:"主詞配動詞、句子填空，一下一下舉起來",kinds:["grammar","cloze"],n:4},
 combo:{ico:"🧩",name:"組合拳",desc:"聽句子，把字依序排好",kinds:["order"],n:2},
 corner:{ico:"📖",name:"場邊故事",desc:"喘口氣，聽教練說一句西文",kinds:["listen_sentence","trans"],n:2},
 bag:{ico:"🥊",name:"沙包配對",desc:"西文和中文配成對，越快越好",kinds:["pairs"],n:1},
 dodge:{ico:"💨",name:"閃避反應",desc:"20 秒判斷配對對不對，能閃幾拳？",kinds:[],n:1},
 boss1:{ico:"👊",name:"第一階段・刺拳試探",desc:"快速認字，削減 BOSS 體力",kinds:["en2zh","zh2en","listen_word"],n:4},
 boss2:{ico:"💪",name:"第二階段・重拳交鋒",desc:"文法和聽力，小心 BOSS 反擊！",kinds:["grammar","cloze","missing","listen_zh"],n:3},
 boss3:{ico:"🔥",name:"終局・必殺組合",desc:"用句子決勝負！",kinds:["order","listen_sentence","trans"],n:3},
 sudden:{ico:"⏱️",name:"加時賽",desc:"BOSS 還站著！答對一題就打一拳",kinds:["en2zh","zh2en","listen_word"],n:6}
};
const TEMPLATES=[
 ["jab","shadow","bag","corner","dodge"],
 ["jab","lift","combo","shadow","dodge"],
 ["shadow","jab","corner","bag","dodge"],
 ["lift","jab","combo","corner","dodge"],
 ["jab","bag","shadow","lift","dodge"],
 ["shadow","combo","jab","corner","dodge"]
];
const FALLBACK={lift:["shadow","jab"],combo:["corner","lift","jab"],corner:["lift","shadow"],shadow:["jab"],bag:["jab"],jab:[]};
const BOSSES=[["🗿","術語魔像"],["🦍","冠詞巨人"],["🐉","冠詞雙頭龍"],["🐻","動詞拳霸"],["🌪️","進行式疾風"],["🦚","彩虹鐵拳"],["🎯","指示詞狙擊手"],["👑","動詞冠軍王"]];
const POOLS={},AVAIL={};
function pool(n){return POOLS[n]||(POOLS[n]=P.util.trainingPool("u"+n))}
function avail(n){if(AVAIL[n])return AVAIL[n];const D=pool(n),a={};KINDS.forEach(k=>a[k]=!!G.makeQ(D,[k]));return AVAIL[n]=a}
function roundOk(type,A){if(type==="dodge")return true;return RT[type].kinds.some(k=>A[k])}
function boutCount(n){const D=G.pool("u"+n);return Math.max(3,Math.min(6,Math.ceil((D.V.length+D.S.length+D.Q.length+D.G.length)/45)))}
function boutPlan(n,b){
 const A=avail(n),out=[];
 for(const t of TEMPLATES[(b-1)%TEMPLATES.length]){
  let pick=roundOk(t,A)?t:null;
  if(!pick)pick=(FALLBACK[t]||[]).find(f=>roundOk(f,A)&&!out.includes(f))||(FALLBACK[t]||[]).find(f=>roundOk(f,A))||"jab";
  if(out.includes(pick))pick=["bag","combo","corner","shadow","lift","jab"].find(f=>!out.includes(f)&&roundOk(f,A))||pick;
  out.push(pick);
 }
 return out;
}
function safeQ(D,kinds,recent){
 let q=null;try{q=G.makeQ(D,kinds,recent)}catch(e){q=null}
 if(q&&q.kind==="order"&&!G.isReorderEligible(q.en))q=G.question(D,"trans",q.it)||null;   // 句子重組只出短句
 return q;
}
function genRound(type,D,A,recent){
 const def=RT[type],r={type,qs:[],ok:0,n:0};
 if(type==="bag"){r.items=G.distinct(D.V.filter(v=>v.w.length<=22&&v.zh.length<=14),5);if(r.items.length<5)r.items=G.distinct(D.V,5);return r}
 if(type==="dodge")return r;
 let kinds=def.kinds.filter(k=>A[k]);
 if(!kinds.length)kinds=(type==="boss3"?["listen_zh","en2zh"]:["en2zh","zh2en"]).filter(k=>A[k]);
 for(let i=0;i<def.n;i++){
  const q=safeQ(D,[kinds[i%kinds.length]],recent)||safeQ(D,kinds,recent);
  if(q){r.qs.push(q);recent.push(q.item)}
 }
 return r;
}


function plan(n){
 const p=G.plan(n),legacyCount=p.stages-1,count=boutCount(n),nodes=[];
 for(let id=1;id<=count;id++){
  const types=boutPlan(n,id);
  nodes.push({type:"stage",id,title:"第 "+id+" 場",ico:RT[types[0]].ico,preview:types.map(t=>RT[t].ico).join("")});
  for(const chest of p.nodes.filter(x=>x.type==="chest")){
   if(Math.ceil(+chest.id.slice(4)*count/legacyCount)===id)nodes.push(chest);
  }
 }
 nodes.push({type:"boss",id:"boss",title:"BOSS 冠軍戰"});
 return {...p,nodes,legacyCount,stages:count+1,tag:"贏 3 場就能挑戰冠軍戰"};
}
function resume(){
 const r=E.ld().boutResume;
 if(r?.v!==1||!Number.isInteger(r.n)||!G.units()[r.n]||!Number.isInteger(r.ri)||r.ri<0||
 !Array.isArray(r.completed)||r.completed.length!==r.ri)return null;
 const boss=r.stageId==="boss";
 if(!boss&&!(Number.isInteger(r.stageId)&&r.stageId>=1&&r.stageId<=boutCount(r.n)))return null;
 if(r.ri>=(boss?4:boutPlan(r.n,r.stageId).length)||r.completed.some(x=>!x||!Number.isInteger(x.ok)||!Number.isInteger(x.n)))return null;
 if(boss&&(!Number.isInteger(r.hearts)||r.hearts<1||r.hearts>4||!Number.isInteger(r.hp)||r.hp<1||r.hp>10))return null;
 return r;
}
function checkpoint(){
 const {n,b,boss,ri,score,combo,maxCombo,ok,tot,hearts,hp,xp}=run;

 const completed=run.rounds.slice(0,ri).map(({ok,n})=>({ok,n}));
 E.upd(d=>d.boutResume={v:1,n,stageId:b,stageTitle:"第 "+b+" 場",articleKey:"u"+n,boss,ri,score,combo,maxCombo,ok,tot,hearts,hp,xp,completed});
}
let screen="home",run=null,bellCb=null,bellT=0;
const T=new Set();
function later(fn,ms){const tok=run&&run.tok;const t=setTimeout(()=>{T.delete(t);if(run&&run.tok===tok)fn()},ms);T.add(t);return t}
function clearTimers(){T.forEach(clearTimeout);T.clear();if(run&&run.iv){clearInterval(run.iv);run.iv=0}}

function stopRun(){
 clearTimers();cancelAudio();clip=Promise.resolve();P.util.stopAudio();closeSheet();closeBell();
 run=null;screen=curUnit()==null?"home":"map";document.body.classList.remove("sl-rounding");
}
let audio;
// 僅鈴聲音效使用振盪器，所有西語錄音皆經 SalonP2 → TTS。
function ring(){
 if(E.muted())return;
 try{
  audio??=new AudioContext();
  const t=audio.currentTime;
  for(const hz of [880,1320,2210]){
   const osc=audio.createOscillator(),gain=audio.createGain();
   osc.frequency.value=hz;gain.gain.value=.045;gain.gain.exponentialRampToValueAtTime(.0001,t+.8);
   osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+.8);
  }
 }catch{}
}
function startBout(n,b,saved){
 if(!Number.isInteger(n)||!G.units()[n]||!(b==="boss"||Number.isInteger(b)&&b>=1&&b<=boutCount(n)))return;
 P.stop();stopRun();window.TTS?.unlock();scrollTo(0,0);
 const D=pool(n),A=avail(n),boss=b==="boss",recent=[];
 const types=boss?["boss1","boss2","boss3"]:boutPlan(n,b);
 if(saved?.ri===3&&boss)types.push("sudden");
 const rounds=types.map(t=>genRound(t,D,A,recent));
 run={tok:Math.random(),n,b,boss,D,A,recent,rounds,ri:0,qi:0,score:0,combo:0,maxCombo:0,ok:0,tot:0,t0:Date.now(),iv:0,answered:false};
 if(boss){run.hpMax=rounds.slice(0,3).reduce((a,r)=>a+r.qs.length,0);run.hp=run.hpMax;run.hearts=4}

 run.xp=0;
 if(saved){
  for(const k of ["ri","score","combo","maxCombo","ok","tot","hearts","hp","xp"])if(Number.isFinite(saved[k]))run[k]=saved[k];
  saved.completed.forEach((x,i)=>Object.assign(rounds[i],{ok:x.ok,n:x.n}));
 }
 document.body.classList.remove("p2-on");
 document.body.classList.add("sl-playing","sl-rounding");
 main().innerHTML=`<div class="sl-play ${boss?"boss":""}" id="slBout">
 <div class="sl-top"><button class="sl-x" data-act="quit" aria-label="回地圖">‹</button><div class="sl-tt"><small>單元 ${n} ・ ${boss?"冠軍戰":"第 "+b+" 場"}</small><b id="roundTitle"></b></div>
 <button class="sl-mini" data-act="mute" aria-label="自動播放">${E.muted()?"🔕":"🔔"}</button></div>
 <div class="p2-hud"><div id="scHud"></div>${fx().boxerHTML("p2")}</div>
 <div id="scBoss"></div><div class="sl-card" id="scStage"></div></div>`;
 fx().boxerInit(main());enterRound(run.ri);
}
const round=()=>run&&run.rounds[run.ri];
const curQ=()=>{const r=round();return r&&r.qs?r.qs[run.qi]:null};
const stage=()=>$("#scStage");

function hud(){
 const r=round(),def=RT[r.type],qn=r.qs.length;
 $("#roundTitle").textContent=def.ico+" "+def.name;
 $("#scHud").innerHTML=`<b>${run.ri+1}/${run.rounds.length} 回合</b> ${qn?(run.qi+1)+"/"+qn+" 題":""}
 <span class="p2-chip">🔥 ${run.combo}</span> <span class="p2-chip">⭐ ${run.score}</span>
 ${qn?'<button class="sl-mini" data-act="replay" aria-label="重播">🔊</button>':""}`;
 if(run.boss){
  const [icon,name]=BOSSES[run.n];
  $("#scBoss").innerHTML=`<b>${icon} ${name} ・ ${run.hp}/${run.hpMax}</b><span>${"❤️".repeat(run.hearts)+"🖤".repeat(4-run.hearts)}</span><div class="sl-pb"><i style="width:${100*run.hp/run.hpMax}%"></i></div>`;
 }
}
function enterRound(i){
 scrollTo(0,0);run.ri=i;checkpoint();ring();run.qi=0;run.answered=false;closeSheet();
 const r=round();hud();stage().innerHTML="";
 const prev=i>0?run.rounds[i-1]:null;
 bell(r,i,prev,()=>renderCurrent());
}
function bell(r,i,prev,cb){
 closeBell();screen="bell";const def=RT[r.type];
 const el=document.createElement("div");el.className="sl-card sr-bell t-"+r.type;el.id="scBell";
 const label=run.boss?(r.type==="sudden"?"加時賽":"冠軍戰 第 "+(i+1)+" 階段"):"第 "+(i+1)+" / "+run.rounds.length+" 回合";
 const pv=prev&&prev.n?`<div class="sr-bell-p">上一回合 ${RT[prev.type].ico} ${prev.ok}/${prev.n} 首答正確</div>`:prev&&prev.type==="dodge"?"":"";
 el.innerHTML=`<div class="sr-bell-in"><div class="sr-bell-n">${label}</div><div class="sr-bell-i">${def.ico}</div><div class="sr-bell-t">${def.name}</div><div class="sr-bell-d">${def.desc}</div>${pv}<div class="sr-bell-tap">點一下直接開始</div></div>`;
 el.setAttribute("role","button");el.tabIndex=0;el.addEventListener("click",skipBell);
 $("#slBout").appendChild(el);bellCb=cb;
 bellT=setTimeout(skipBell,1100);
}
function closeBell(){clearTimeout(bellT);const b=$("#scBell");if(b)b.remove();bellCb=null}
function skipBell(){const cb=bellCb;closeBell();if(cb&&run){screen="play";cb()}}
function renderCurrent(){
 if(!run)return;run.ord=null;scrollTo(0,0);run.qStart=Date.now();const r=round();run.answered=false;closeSheet();hud();
 if(r.type==="bag")return renderPairs(r);
 if(r.type==="dodge")return renderDodge();
 const q=curQ();if(!q)return next();
 if(q.kind==="order")return renderOrder(q);
 if(r.type==="corner")return renderStory(q);
 renderChoice(q);
}
function next(){
 if(!run)return;closeSheet();
 if(run.boss&&run.hearts<=0)return finish();
 if(run.boss&&run.hp<=0&&(run.ri>=2))return finish();
 const r=round();run.qi++;
 if(r.qs&&run.qi<r.qs.length&&r.type!=="bag"&&r.type!=="dodge")return renderCurrent();
 endRound();
}
function endRound(){
 if(run.ri+1<run.rounds.length)return enterRound(run.ri+1);
 if(run.boss&&run.hp>0&&run.hearts>0&&run.rounds[run.ri].type!=="sudden"){
  const r=genRound("sudden",run.D,run.A,run.recent);run.rounds.push(r);return enterRound(run.ri+1);
 }
 if(run.boss&&run.hp>0&&run.hearts>0){const r=round();const more=genRound("sudden",run.D,run.A,run.recent);if(more.qs.length){r.qs.push(...more.qs);run.qi--;return next()}}
 finish();
}
/* 計分：ok＝答對；clean＝第一次就對（沒提示、沒錯）；retry＝回合尾端的補強題（不算正確率） */
function hit(ok,o){
 o=o||{};const r=round(),clean=o.clean!==false;
 if(!o.retry){run.tot++;r.n++;if(ok&&clean){run.ok++;r.ok++}}
 if(!o.retry&&curQ()&&!curQ().graded)grade(curQ(),ok);
 fx().boxerDo(ok?"combo":"hit",500);
 if(ok){
  if(clean)run.combo++;run.maxCombo=Math.max(run.maxCombo,run.combo);
  const pts=(o.retry?5:10)+Math.min(20,Math.max(0,run.combo-1)*2)+(o.fast?5:0);run.score+=pts;
  floatPts(o.el,"+"+pts+(o.fast?" ⚡":""));
  if(run.combo>=3&&run.combo%5===0){toast("🔥 "+run.combo+" 連擊！");sparks(o.el,["🔥","💥","⭐"])}
  if(run.boss){run.hp=Math.max(0,run.hp-1)}
 }else{
  run.combo=0;
  if(run.boss&&!o.noHeart){run.hearts=Math.max(0,run.hearts-1)}
 }
 hud();
}
function grade(q,ok){
 if(!q||q.graded)return;
 E.record(q,ok,Date.now()-run.qStart);
 run.xp+=E.awardAnswer(q,ok).xp;
 if(!ok)E.wrongAdd(q);
 q.graded=true;
}
function gradeWord(it,ok){grade(G.question(run.D,"en2zh",it),ok)}

/* ---------- 選擇題（每種題型不同版面） ---------- */
const ES_OPTS=["zh2en","listen_word","grammar","cloze"];
const SEN=["trans","listen_sentence"];
function clozeParts(q){const it=q.it||{};const raw=String(it.q||q.text||"");const m=raw.match(/_{2,}/);const zh=String(q.zh||"");const bar=zh.split("｜");
 return{pre:m?raw.slice(0,m.index):raw,post:m?raw.slice(m.index+m[0].length):"",hint:bar.length>1?bar[0]:"",mean:bar[bar.length-1]}}
function promptHTML(q){
 const k=q.kind;
 if(k==="en2zh")return `<div class="sr-lab">這個西文是什麼意思？</div><button class="sr-big es" data-act="replay">${esc(q.en)}<span class="sr-spk">🔊</span></button>`;
 if(k==="zh2en")return `<div class="sr-lab">西文怎麼說？</div><div class="sr-big zh">${esc(q.zh)}</div>`;
 if(k==="listen_word"||k==="listen_zh"||k==="listen_sentence")return `<div class="sr-lab">${k==="listen_word"?"聽到哪個西文？":"聽到的意思是？"}</div>
  <div class="sr-earw"><button class="sl-btn sr-ear" data-act="replay" aria-label="再聽一次"><span class="sr-ring"></span><span class="sr-ring r2"></span>🔊</button><button class="sl-btn sr-mini" data-act="slow">🐢 慢速</button></div>`;
 if(k==="missing"){const s=esc(q.shown).replace("_",'<u class="sr-gap">?</u>');return `<div class="sr-lab">聽發音，補上缺少的字母</div><button class="sr-big es mono" data-act="replay">${s}<span class="sr-spk">🔊</span></button><div class="sr-sub">${esc(q.zh)}</div>`}
 if(k==="grammar"){const subj=String(q.text||"").split(" + ")[0];const v=verbOf(q.pat);
  return `<div class="sr-lab">${esc(q.pat)}（${esc(v&&v.mean||"")}）的變化</div><div class="sr-barbell"><span class="sr-plate">${esc(subj)}</span><span class="sr-rod"></span><span class="sr-plate q" id="scFill">?</span></div><div class="sr-sub">${esc(q.zh)}</div>`}
 if(k==="cloze"){const c=clozeParts(q);return `<div class="sr-lab">填空${c.hint?`・<span class="sr-hint">${esc(c.hint)}</span>`:""}</div><div class="sr-big es sen">${esc(c.pre)}<span class="sr-blank" id="scFill">？</span>${esc(c.post)}</div><div class="sr-sub">${esc(c.mean)}</div>`}
 if(k==="trans")return `<div class="sr-lab">選出正確的中文意思</div><button class="sr-big es sen" data-act="replay">${esc(q.en)}<span class="sr-spk">🔊</span></button>`;
 return `<div class="sr-big">${esc(q.en)}</div>`;
}
function renderChoice(q){
 const r=round(),k=q.kind;
 const long=q.opts.some(o=>String(o).length>14)||SEN.includes(k);
 const cls=r.type==="jab"?"grid":k==="missing"?"letters":long?"list":"grid";
 stage().innerHTML=`<div class="sr-q k-${k} r-${r.type}${q._retry?" retry":""}">
  ${q._retry?'<div class="sr-again">🔁 再來一次</div>':""}
  <div class="sr-prompt">${promptHTML(q)}</div>
  <div class="sl-opts ${cls}">${q.opts.map((o,i)=>`<button class="sl-opt" data-opt="${esc(o)}"><span>${esc(o)}</span></button>`).join("")}</div>
  ${r.type==="jab"&&!q._retry?'<div class="sr-speed" aria-hidden="true"><i></i></div>':""}
 </div>`;
 run.qStart=Date.now();
 autoSay(promptAu(q),true);
}
function choose(btn){
 if(!run||run.answered)return;const q=curQ();if(!q)return;run.answered=true;
 const opt=btn.dataset.opt,ok=opt===q.ans,r=round();
 $$(".sl-opt",stage()).forEach(b=>{b.disabled=true;if(b.dataset.opt===q.ans)b.classList.add("right");else if(b!==btn)b.classList.add("dim")});
 if(!ok)btn.classList.add("wrong");
 const fill=$("#scFill");if(fill){fill.textContent=q.ans;fill.classList.add(ok?"good":"fixed")}
 if(ES_OPTS.includes(q.kind))tapSay(auFor(opt,q)||revealAu(q));
 else if(!ok||!promptAu(q))tapSay(revealAu(q));
 const fast=r.type==="jab"&&Date.now()-run.qStart<3500;
 hit(ok,{el:btn,fast,retry:!!q._retry});
 if(ok)sparks(btn,run.combo>=5?["🔥","💥","⭐"]:["💥","✨"]);
 if(!ok&&!q._retry&&!run.boss&&["jab","shadow","lift"].includes(r.type))r.qs.push({...q,_retry:true,opts:shuffle(q.opts)});
 if(SEN.includes(q.kind))return sentenceSheet(q,ok);
 if(ok)return later(next,["cloze","grammar"].includes(q.kind)?1100:650);
 const es=q.en;
 const zh=q.kind==="cloze"?clozeParts(q).mean:q.zh;
 const bar=document.createElement("div");bar.className="p2-fb on sr-fbar bad";
 bar.innerHTML=`<div class="sr-fbt"><b>正解</b><span class="es">${esc(es)}</span><span class="zh">＝ ${esc(zh)}</span>${q.kind==="missing"?`<span class="zh">（缺的是「${esc(q.ans)}」）</span>`:""}</div><button class="sl-btn go" data-act="next">繼續 ▶</button>`;
 stage().appendChild(bar);bar.scrollIntoView({block:"nearest"});if(run.boss&&run.hearts<=0)$("[data-act=next]",bar).textContent="被擊倒了… ▶";
 setTimeout(()=>{const b=$("[data-act=next]",bar);if(b)try{b.focus({preventScroll:true})}catch(e){}},50);
}
/* ---------- 解釋抽屜（句子題） ---------- */
function sentenceSheet(q,ok,head){
 const body=`<div class="sr-sh-es"><button class="sl-btn sr-mini" data-act="replay-ans">🔊</button>${esc(q.en)}</div><div class="sr-sh-zh">${esc(q.zh)}</div>${X?X.html(q.en,q.zh):""}`;
 openSheet(head||(ok?"💥 答對了！":"❌ 差一點！看看這句怎麼拆"),body,ok);
}
function openSheet(head,body,ok){
 closeSheet();const el=document.createElement("div");el.className="sl-sheet on "+(ok?"ok":"bad");el.id="scSheet";
 el.innerHTML=`<div class="sr-sh-in" role="dialog" aria-label="解說"><div class="sr-sh-hd">${head}</div><div class="sr-sh-bd">${body}</div>
  <div class="sr-sh-ft"><button class="sl-btn" data-act="replay-ans">🔊 再聽一次</button><button class="sl-btn go" data-act="next">${run&&run.boss&&run.hearts<=0?"被擊倒了… ▶":"繼續 ▶"}</button></div></div>`;
 $("#slBout").appendChild(el);
 setTimeout(()=>{const b=$("[data-act=next]",el);if(b)try{b.focus({preventScroll:true})}catch(e){}},60);
}
function closeSheet(){const s=$("#scSheet");if(s)s.remove()}

/* ---------- 🧩 組合拳（句子重組） ---------- */
function renderOrder(q){
 if(!G.isReorderEligible(q.en)){const t=G.question(run.D,"trans",q.it);if(t){round().qs[run.qi]=t;return renderChoice(t)}}
 const Tk=q.en.trim().split(/\s+/);
 run.ord={q,T:Tk,placed:[],chips:q.chips.map((w,i)=>({w,id:i,used:false})),tries:0,hinted:false,done:false,lost:false};
 stage().innerHTML=`<div class="sr-q k-order r-${round().type}">
  <div class="sr-prompt"><div class="sr-lab">🧩 聽句子，依序點字排好</div><div class="sr-big zh">${esc(q.zh)}</div><button class="sl-btn sr-mini" data-act="replay">🔊 重聽</button></div>
  <div class="sl-chips2 sr-line" id="scLine"></div><div class="sl-chips2 sr-pool" id="scPool"></div>
  <div class="sr-otools"><button class="sl-btn" data-act="hint">💡 提示</button><button class="sl-btn" data-act="undo">↩︎ 退一格</button><button class="sl-btn warn" data-act="pass" hidden>⏭️ 先跳過 Pass</button></div>
  <div class="sr-omsg" id="scMsg" aria-live="polite"></div></div>`;
 drawOrder();autoSay(promptAu(q),true);
}
function drawOrder(bad){
 const o=run.ord;
 $("#scLine").innerHTML=o.placed.map((id,i)=>`<button class="sl-chip in ${bad===i?"wrong":""} ${o.done?"locked":""}" data-slot="${i}">${esc(o.chips[id].w)}</button>`).join("")+
  Array.from({length:o.T.length-o.placed.length},()=>'<span class="sl-slot"></span>').join("");
 $("#scPool").innerHTML=o.chips.map(c=>c.used?`<span class="sl-chip ghost">${esc(c.w)}</span>`:`<button class="sl-chip" data-chip="${esc(c.w)}" data-id="${c.id}">${esc(c.w)}</button>`).join("");
 const p=$("[data-act=pass]",stage());if(p)p.hidden=o.tries<2||o.done;
}
function tapChip(btn){
 const o=run.ord;if(!o||o.done)return;const c=o.chips[+btn.dataset.id];if(!c||c.used)return;
 c.used=true;o.placed.push(c.id);tapSay(auFor(c.w));drawOrder();
 if(o.placed.length===o.T.length)scheduleOrder(o);
}
function unSlot(btn){const o=run.ord;if(!o||o.done)return;const i=+btn.dataset.slot;const id=o.placed[i];if(id==null)return;o.placed.splice(i,1);o.chips[id].used=false;drawOrder()}
function undo(){const o=run.ord;if(!o||o.done||!o.placed.length)return;const id=o.placed.pop();o.chips[id].used=false;drawOrder()}
const words=()=>run.ord.placed.map(id=>run.ord.chips[id].w);
function scheduleOrder(o){
 clearTimeout(o.pending);
 o.pending=later(()=>{if(run.ord===o)checkOrder()},180);
}
function checkOrder(){
 const o=run.ord;if(!o||o.done||o.placed.length!==o.T.length)return;
 const W=words();
 if(W.join(" ")===o.T.join(" ")){
  o.done=true;run.answered=true;drawOrder();const clean=!o.tries&&!o.hinted;
  hit(true,{el:$("#scLine"),clean});sparks($("#scLine"));
  tapSay(revealAu(o.q));
  return sentenceSheet(o.q,true,clean?"💥 一次就排對！":"✅ 排好了！");
 }
 grade(o.q,false);o.tries++;const bad=W.findIndex((w,i)=>w!==o.T[i]);
 if(run.boss&&!o.lost){o.lost=true;hit(false,{retry:true});if(run.hearts<=0)return passOrder()}
 else run.combo=0,hud();
 drawOrder(bad);
 const line=$("#scLine");line.classList.remove("shake");void line.offsetWidth;line.classList.add("shake");
 $("#scMsg").innerHTML=o.tries>=2?`還沒對喔～已試 ${o.tries} 次。可以用「💡 提示」一字一字排，或按「⏭️ 先跳過 Pass」看答案和解釋。`:`還沒對喔～第 ${bad+1} 個字開始不對，點已排的字可以退回。句首是「${esc(o.T[0])}」。`;
}
function hintOrder(){
 const o=run.ord;if(!o||o.done)return;E.hintUsedInc();o.hinted=true;
 const W=words();let idx=W.findIndex((w,i)=>w!==o.T[i]);if(idx<0)idx=W.length;
 const trimmed=o.placed.length>idx;
 while(o.placed.length>idx){const id=o.placed.pop();o.chips[id].used=false}
 if(idx>=o.T.length){clearTimeout(o.pending);drawOrder();return checkOrder()}
 const want=o.T[idx],c=o.chips.find(x=>!x.used&&x.w===want);
 if(c){c.used=true;o.placed.push(c.id);tapSay(auFor(c.w))}
 drawOrder();
 let msg=`💡 已幫你放好第 ${idx+1} 個字「${esc(want)}」${trimmed?"（排錯的字已退回）":""}`;
 const ch=X&&X.chunkAt?X.chunkAt(o.q.en,idx):null;if(ch&&ch.chunk&&ch.chunk[1])msg+=`<br>這一段「${esc(ch.chunk[0])}」＝${esc(ch.chunk[1])}`;
 $("#scMsg").innerHTML=msg;
 if(o.placed.length===o.T.length)scheduleOrder(o);
}
function passOrder(){
 const o=run.ord;if(!o||o.done)return;o.done=true;run.answered=true;
 o.chips.forEach(c=>c.used=false);o.placed=[];
 o.T.forEach(w=>{const c=o.chips.find(x=>!x.used&&x.w===w);if(c){c.used=true;o.placed.push(c.id)}});
 drawOrder();hit(false,{noHeart:o.lost});
 tapSay(revealAu(o.q));
 sentenceSheet(o.q,false,"⏭️ 已跳過這題，先看懂再繼續！");
}

/* ---------- 📖 場邊故事（聊天室） ---------- */
function bubble(chat,who,html,cls){const d=document.createElement("div");d.className="sr-bub "+who+" "+(cls||"");d.innerHTML=(who==="coach"?'<span class="sr-ava">🧢</span>':"")+`<div class="sr-bt">${html}</div>`;chat.appendChild(d);
 requestAnimationFrame(()=>{chat.scrollTop=cls==="exp"?d.offsetTop:chat.scrollHeight});return d}
function renderStory(q){
 let chat=$("#scChat");
 if(!chat||chat.dataset.round!==String(run.ri)){
  stage().innerHTML=`<div class="sr-q k-story"><div class="sr-chat" id="scChat" data-round="${run.ri}"></div><div class="sr-reply" id="scReply"></div></div>`;
  chat=$("#scChat");bubble(chat,"coach",run.boss?"最後一擊！聽好這句：":"喘口氣～ 聽我說一句西文 👂");
 }
 const listen=q.kind==="listen_sentence";
 const message=bubble(chat,"coach",listen?`<button class="sl-btn sr-wave" data-act="replay" aria-label="再聽一次">🎧<i></i><i></i><i></i><i></i><i></i><span>點我再聽</span></button>`:`<button class="sl-btn sr-bes" data-act="replay">${esc(q.en)} 🔊</button>`,"say");
 $("button",message).dataset.audio=revealAu(q)||"";
 $("#scReply").innerHTML=`<div class="sr-lab">這句話的意思是？</div><div class="sl-opts list">${q.opts.map((o,i)=>`<button class="sl-opt" data-opt="${esc(o)}"><span>${esc(o)}</span></button>`).join("")}</div>`;
 run.qStart=Date.now();autoSay(promptAu(q),true);
}
function chooseStory(btn){
 if(!run||run.answered)return;const q=curQ();run.answered=true;const ok=btn.dataset.opt===q.ans;const chat=$("#scChat");
 bubble(chat,"me",esc(btn.dataset.opt),ok?"ok":"bad");
 hit(ok,{el:btn});
 bubble(chat,"coach",(ok?"✅ 完全正確！":`❌ 不是喔，意思是「${esc(q.zh)}」`)+`<div class="sr-reveal">${esc(q.en)}</div>${X?X.html(q.en,q.zh):""}`,"exp");
 if(!ok)tapSay(revealAu(q));
 $("#scReply").innerHTML=`<div class="sr-rbtns"><button class="sl-btn" data-act="replay-ans">🔊 再聽一次</button><button class="sl-btn go" data-act="next">${run.boss&&run.hearts<=0?"被擊倒了… ▶":"繼續 ▶"}</button></div>`;
 setTimeout(()=>{const b=$("#scReply [data-act=next]");if(b)try{b.focus({preventScroll:true})}catch(e){}},50);
}

/* ---------- 🥊 沙包配對 ---------- */
function renderPairs(r){
 const it=r.items,L=shuffle(it.map((_,i)=>i)),R=shuffle(it.map((_,i)=>i));
 run.pr={sel:{es:null,zh:null},missed:new Set(),t0:Date.now(),done:0,n:it.length};
 run.qStart=Date.now();
 stage().innerHTML=`<div class="sr-q k-pairs"><div class="sr-lab">點西文，再點同樣意思的中文 <span class="sr-ptime" id="scPT">0.0 秒</span></div>
  <div class="p2-mgrid"><div class="p2-mcol">${L.map(i=>`<button class="p2-glove sr-pc es" data-side="es" data-pi="${i}" data-opt="${esc(it[i].w)}">${esc(it[i].w)}</button>`).join("")}</div>
  <div class="p2-mcol">${R.map(i=>`<button class="p2-glove sr-pc zh" data-side="zh" data-pi="${i}" data-opt="${esc(it[i].zh)}">${esc(it[i].zh)}</button>`).join("")}</div></div></div>`;
 run.iv=setInterval(()=>{const t=$("#scPT");if(t&&run&&run.pr)t.textContent=((Date.now()-run.pr.t0)/1000).toFixed(1)+" 秒"},100);
}
function tapPair(btn){
 const p=run.pr;if(!p||btn.disabled||btn.classList.contains("gone"))return;const side=btn.dataset.side,it=round().items[+btn.dataset.pi];
 if(side==="es")tapSay(it.au||auFor(it.w));
 $$(`.sr-pc.${side}`,stage()).forEach(b=>b.classList.remove("sel"));
 if(p.sel[side]===btn){p.sel[side]=null;return}
 p.sel[side]=btn;btn.classList.add("sel");
 if(!(p.sel.es&&p.sel.zh))return;
 const a=p.sel.es,b=p.sel.zh;p.sel={es:null,zh:null};
 if(a.dataset.pi===b.dataset.pi){
  const pi=+a.dataset.pi;[a,b].forEach(x=>{x.classList.remove("sel");x.disabled=true;x.classList.add("pop")});
  if(!p.missed.has(pi))gradeWord(round().items[pi],true);
  hit(true,{el:b,clean:!p.missed.has(pi)});sparks(b,["🥊","💥"]);
  setTimeout(()=>{a.classList.add("gone");b.classList.add("gone")},260);
  if(++p.done===p.n){run.answered=true;clearInterval(run.iv);run.iv=0;const secs=(Date.now()-p.t0)/1000;const bonus=Math.max(0,Math.round(40-secs))*2;run.score+=bonus;hud();
   if(bonus)floatPts($("#scPT"),"速度獎勵 +"+bonus);later(()=>{run.qi=0;endRound()},900)}
 }else{
  const pi=+a.dataset.pi;if(!p.missed.has(pi)){p.missed.add(pi);gradeWord(round().items[pi],false);fx().boxerDo("hit",400);}run.combo=0;hud();
  [a,b].forEach(x=>{x.classList.remove("sel","shake");void x.offsetWidth;x.classList.add("shake")});
 }
}

/* ---------- 💨 閃避反應 ---------- */
function renderDodge(){
 const V=run.D.V.filter(v=>v.w.length<=24);
 run.dg={V,t0:Date.now(),dur:+window.SalonDebug.dodgeMs||20000,hits:0,miss:0,streak:0,card:null,lock:false,over:false};
 stage().innerHTML=`<div class="sr-q k-dodge"><div class="sr-dtop"><div class="sr-dtimer"><i id="scDT"></i></div><div class="sr-dscore"><b id="srSeconds">20</b> 秒 ・ 💨 閃過 <b id="scDH">0</b></div></div>
  <div class="sr-dcard" id="scDC"></div>
  <div class="sr-dbtns"><button class="sl-btn no" data-act="no">✗ 不對 <kbd>←</kbd></button><button class="sl-btn go yes" data-act="yes">✓ 對 <kbd>→</kbd></button></div></div>`;
 dodgeCard();
 run.iv=setInterval(()=>{if(!run||!run.dg)return;const d=run.dg,left=Math.max(0,d.dur-(Date.now()-d.t0));$("#srSeconds").textContent=Math.ceil(left/1000);const t=$("#scDT");if(t)t.style.width=(100*left/d.dur)+"%";if(!left&&!d.over)dodgeEnd()},100);
}
function dodgeCard(){
 const d=run.dg,v=d.V[Math.floor(Math.random()*d.V.length)];const truth=Math.random()<.5;
 let zh=v.zh;if(!truth){const others=d.V.filter(x=>x.zh!==v.zh&&x.w!==v.w);zh=others.length?others[Math.floor(Math.random()*others.length)].zh:v.zh}
 run.qStart=Date.now();d.card={v,es:v.w,zh,truth:truth||zh===v.zh};d.lock=false;
 const c=$("#scDC");c.className="sr-dcard in";c.innerHTML=`<div class="es">${esc(v.w)}</div><div class="eq">＝ ？</div><div class="zh">${esc(zh)}</div>`;
 autoSay(v.au||auFor(v.w));
}
function judge(yes){
 const d=run&&run.dg;if(!d||d.lock||d.over)return;const ok=yes===d.card.truth;const c=$("#scDC");
 gradeWord(d.card.v,ok);round().n++;fx().boxerDo(ok?"combo":"hit",300);
 if(ok){round().ok++;d.hits++;d.streak++;const pts=5+Math.min(10,d.streak);run.score+=pts;floatPts(c,"+"+pts);$("#scDH").textContent=d.hits;hud();
  d.lock=true;c.className="sr-dcard out-"+(yes?"r":"l");later(()=>{if(!d.over)dodgeCard()},RM()?60:200);
 }else{d.miss++;d.streak=0;d.lock=true;c.className="sr-dcard bad";c.querySelector(".eq").textContent=d.card.truth?"＝ 對！":"≠ 其實是";
  if(!d.card.truth)c.querySelector(".zh").innerHTML=`<s>${esc(d.card.zh)}</s> ${esc(d.card.v.zh)}`;
  later(()=>{if(!d.over)dodgeCard()},900)}
}
function dodgeEnd(){
 const d=run.dg;d.over=true;clearInterval(run.iv);run.iv=0;P.util.cancelAuto();
 const c=$("#scDC");c.className="sr-dcard end";c.innerHTML=`<div class="zh">⏱️ 時間到！</div><div class="es">閃過 ${d.hits} 拳</div><div class="eq">${d.miss?"被打中 "+d.miss+" 次":"一拳都沒被打到！"}</div>`;
 $$(".sr-dbtns button",stage()).forEach(b=>b.disabled=true);
 later(()=>{run.qi=0;endRound()},1300);
}

/* ================= 結算 ================= */
function finish(){
 if(!run||run.done)return;clearTimers();cancelAudio();closeSheet();const r=run;
 const acc=r.tot?r.ok/r.tot:1;let st,title,won=true;
 if(r.boss){won=r.hearts>0&&r.hp<=0;st=won?Math.max(1,Math.min(3,r.hearts-1)):0;title=won?"🏆 KO 勝利！冠軍腰帶到手":"💫 被擊倒了…再挑戰一次！"}
 else{st=acc>=.9?3:acc>=.7?2:1;title=st===3?"🔥 完美的一場！":st===2?"💪 打得漂亮！":"✅ 訓練完成！"}

 const ak="u"+r.n;
 E.finishBout(ak,r.b,st,acc,r.score);
 if(won)r.xp+=E.awardOnce((r.boss?"stage|":"bout|")+ak+"|"+r.b,ak);
 scrollTo(0,0);
 screen="result";
 const secs=Math.round((Date.now()-r.t0)/1000);
 const nb=boutCount(r.n);const hasNext=!r.boss&&(r.b<nb||E.states(plan(r.n)).some(x=>x.n.type==="boss"&&x.s!=="locked"));
 main().innerHTML=`<div class="sl-result sr-res ${r.boss?(won?"win":"lose"):""}">
  <div class="sr-res-top">${fx().boxerHTML("res")}<div class="sl-rstars sr-res-st">${r.boss&&!won?"🥊":stars(st)}</div><h2>${title}</h2>
  <div class="sr-res-k"><span>首答正確 <b>${r.ok}/${r.tot}</b></span><span>最高連擊 <b>${r.maxCombo}</b></span><span>+${r.xp} XP</span><span>得分 <b id="roundScore">${r.score}</b></span><span>用時 <b>${Math.floor(secs/60)}:${String(secs%60).padStart(2,"0")}</b></span></div></div>
  <div class="sr-res-rd">${r.rounds.map(x=>`<span class="sr-rr"><i>${RT[x.type].ico}</i>${RT[x.type].name}<b>${x.n?x.ok+"/"+x.n:"—"}</b></span>`).join("")}</div>
  ${won?`<div class="sr-gloves"><div class="sr-lab">🎁 選一個幸運拳套</div>${[0,1,2].map(i=>`<button class="sl-btn sr-glove" data-act="glove" data-g="${i}">🥊</button>`).join("")}</div>`:""}
  <div class="sr-res-b"><button class="sl-btn" data-act="map">回到賽程</button><button class="sl-btn" data-act="retry">↻ 再打一次</button>${hasNext?`<button class="sl-btn go" data-act="next-bout">${r.b<nb?"下一場 →":"挑戰 BOSS →"}</button>`:""}</div></div>`;
 fx().boxerInit(main());fx().boxerDo(won?"combo":"hit");run={...r,tok:-1,done:true};
}
function glove(btn){
 const box=btn.closest(".sr-gloves");if(!box||box.dataset.done)return;box.dataset.done=1;
 const prizes=shuffle([10,20,50]);$$(".sr-glove",box).forEach((b,i)=>{b.disabled=true;b.innerHTML=`<span>+${prizes[i]}</span>`;b.classList.add(b===btn?"pick":"dim")});
 const v=prizes[+btn.dataset.g];run.score+=v;$("#roundScore").textContent=run.score;E.upd(d=>d.boutScore+=v);sparks(btn,["⭐","✨","🎉"]);toast("🎁 幸運拳套 +"+v+" ⭐");
}

/* ================= 事件 ================= */
function replay(slow){
 if(!run)return;const r=round();let k=null;
 if(r&&r.type==="dodge"&&run.dg&&run.dg.card)k=run.dg.card.v.au||auFor(run.dg.card.es);
 else{const q=curQ();if(q)k=promptAu(q)||(run.answered?revealAu(q):null)}
 if(!k){toast(r&&r.type==="bag"?"點西文卡片就會發音":"這題答完才會播放西文喔");return}
 cancelAudio();say(k,slow?.75:1);
}
function act(a,el){
 switch(a){

  case "mute":cancelAudio();$("#slMute").click();el.textContent=$("#slMute").textContent;return;
  case "quit":return go("a/"+run.n);
  case "replay":if(el.dataset.audio){cancelAudio();return say(el.dataset.audio)}return replay(false);
  case "slow":return replay(true);
  case "replay-ans":{const q=run&&curQ();if(q){cancelAudio();say(revealAu(q))}return}
  case "next":return next();
  case "hint":return hintOrder();
  case "undo":return undo();
  case "pass":return passOrder();
  case "yes":return judge(true);
  case "no":return judge(false);
  case "glove":return glove(el);
  case "map":return go("a/"+run.n);
  case "retry":return startBout(run.n,run.b);
  case "next-bout":{const n=run.n,nb=boutCount(n);return startBout(n,run.b<nb?run.b+1:"boss")}
 }
}
function curUnit(){const m=location.hash.match(/^#a\/([0-7])/);return m?+m[1]:null}
document.addEventListener("click",e=>{
 if(!run||!main().contains(e.target))return;
 if(screen==="bell"&&!e.target.closest(".sl-top"))return;
 const t=e.target;
 const opt=t.closest(".sl-opt");if(opt&&!opt.disabled){if(opt.closest("#scReply"))chooseStory(opt);else choose(opt);return}
 const chip=t.closest("[data-chip]");if(chip)return tapChip(chip);
 const slot=t.closest("[data-slot]");if(slot)return unSlot(slot);
 const pc=t.closest(".sr-pc");if(pc)return tapPair(pc);
 const a=t.closest("[data-act]");if(a&&!a.disabled){if(a.tagName==="A")return;e.preventDefault();act(a.dataset.act,a)}
});
document.addEventListener("keydown",e=>{
 if(!run||e.altKey||e.ctrlKey||e.metaKey)return;
 if(screen==="bell"&&(e.key==="Enter"||e.key===" ")){e.preventDefault();return skipBell()}
 if(screen!=="play"||!run)return;
 const sh=$("#scSheet [data-act=next]")||$("#scStage [data-act=next]")||$("#scReply [data-act=next]");
 if(sh&&(e.key==="Enter"||e.key===" ")){if(document.activeElement!==sh){e.preventDefault();next()}return}
 const r=round();
 if(r&&r.type==="dodge"){if(e.key==="ArrowRight"){e.preventDefault();judge(true)}else if(e.key==="ArrowLeft"){e.preventDefault();judge(false)}return}
 if(/^[1-6]$/.test(e.key)){const b=$$(".sl-opt",stage())[+e.key-1];if(b&&!b.disabled){b.click()}return}
 if(e.key==="r"||e.key==="R")return replay(false);
 if((e.key==="h"||e.key==="H")&&run.ord&&!run.ord.done)return hintOrder();
});


function go(h){if(location.hash==="#"+h)SalonUI.route();else location.hash=h}
window.SalonRounds={init(){G.units().forEach(u=>E.migrate(plan(u.n)))},plan,start:startBout,stop:stopRun,resume};
window.SalonDebug={
 
 state(){
  const r=run&&!run.done?round():null,q=r&&r.qs?curQ():null;
  const o={roundType:null,roundIndex:null,roundCount:run?.rounds.length||0,qIndex:null,kind:null,ans:null,opts:null,chips:null,sentence:null,pairs:[],dodge:null,hearts:run?.hearts??null,bossHP:run?.hp??null,screen,unit:run?run.n:curUnit(),bout:run?run.b:null,boss:!!(run&&run.boss),score:run?run.score:0,combo:run?run.combo:0,mute:E.muted(),
   sheet:!!$("#scSheet"),answered:!!(run?.answered||run?.dg?.lock||run?.dg?.over)};
  if(r){Object.assign(o,{roundType:r.type,roundName:RT[r.type].name,roundIndex:run.ri,roundCount:run.rounds.length,qIndex:run.qi,qCount:r.qs?r.qs.length:0});
   if(r.type==="bag")Object.assign(o,{kind:"pairs",pairs:(r.items||[]).map(x=>({es:x.w,zh:x.zh}))});
   else if(r.type==="dodge"&&run.dg&&run.dg.card)Object.assign(o,{kind:"dodge",dodge:{es:run.dg.card.es,zh:run.dg.card.zh,truth:run.dg.card.truth},ans:run.dg.card.truth?"yes":"no"});
   else if(q)Object.assign(o,{kind:q.kind,ans:q.ans,opts:q.opts||null,chips:q.chips||null,sentence:q.en,zh:q.zh,retry:!!q._retry,
    eligible:q.kind==="order"?G.isReorderEligible(q.en):undefined,placed:run.ord&&run.ord.q===q?words():undefined});
   if(run.boss)Object.assign(o,{hearts:run.hearts,bossHP:run.hp,bossHPMax:run.hpMax});
  }else if(run&&run.done)Object.assign(o,{score:run.score,ok:run.ok,tot:run.tot});
  return o;
 },
 start(n,b){if(curUnit()!==n)history.replaceState(null,"","#a/"+n);startBout(n,b==="boss"?"boss":+b||1)},
 skipBell,home:()=>go(""),map:n=>go("a/"+n),plan:n=>{const nb=boutCount(n),out=[];for(let b=1;b<=nb;b++)out.push(boutPlan(n,b));return out}
};
})();
