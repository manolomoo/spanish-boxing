/* 西語拳王・節奏特訓（salon-claude.js）── salon.html 闖關的節奏／介面重製版，題庫完全沿用 SALON_DATA + SalonGen。

   ▸ 一場（bout）＝ 4–5 個「不同玩法的回合」，回合之間只有約 1 秒的鈴聲轉場：
       ⚡ 快拳連發 jab     ── 2×2 大按鈕，答對自動下一題、速度加分、連擊火焰；答錯的題目回合尾端再出一次
       🎧 關燈聽力 shadow  ── 燈光變暗、大喇叭，聽音選西文／選中文／補字母
       🏋️ 動詞重訓 lift    ── 槓鈴版面：主詞＋動詞變化、句子填空（答對時空格被填滿）
       🧩 組合拳 combo     ── 句子重組（只出 SalonGen.isReorderEligible 的短句），💡提示、2 次錯後 ⏭️ Pass
       📖 場邊故事 corner  ── 聊天室版面：教練說一句（長句／過去式故事句只在這裡和 BOSS 終局出現），選意思 → 句型拆解
       🥊 沙包配對 bag     ── 5 組西中配對計時
       💨 閃避反應 dodge   ── 20 秒判斷「西文＝中文」對或錯，壓軸小遊戲
   ▸ BOSS 戰：三階段（刺拳試探 → 重拳交鋒 → 必殺組合）＋ 體力條 / 4 顆心，沒擊倒就進「加時賽」。
   ▸ 結算：星等、每回合成績、選一個幸運拳套拿獎勵分。

   語音：只用預錄 mp3（window.TTS）。題目載入時自動播放西文（第一次點擊解鎖後）；點西文選項／字塊也會播；🔊 重播、🔔 靜音切換。
   存檔：localStorage "es_salon_claude_v1"（不讀寫 salon.html 的 es_salon_v1）。

   ── 測試用 debug hook ──
   window.SalonClaude = {
     state()         → { screen:"home"|"map"|"bell"|"play"|"result", unit, bout, boss, roundType, roundName, roundIndex, roundCount,
                         qIndex, qCount, kind, ans, opts, chips, sentence, eligible, pairs:[{es,zh}], dodge:{es,zh,truth},
                         hearts, bossHP, score, combo, mute, sheet:boolean, answered:boolean }
     start(unit, bout)  → 直接開打（bout = 1..N 或 "boss"，不檢查解鎖）
     skipBell()      → 立刻結束回合轉場
     home() / map(unit)
     plan(unit)      → 該單元每一場的回合安排
     dodgeMs         → （測試用）設定後可縮短閃避反應的秒數（毫秒）
   }
   互動元素：選項 [data-opt]（文字即選項）、重組字塊 [data-chip]（尚未放入）/ [data-slot]（已放入）、配對卡 [data-side][data-opt]、
   按鈕 [data-act]：start / continue / bout / next / replay / slow / hint / undo / pass / yes / no / quit / mute / glove / retry / next-bout / map。 */
(()=>{
"use strict";
const G=window.SalonGen,X=window.SalonExplain,DATA=window.SALON_DATA;
const KEY="es_salon_claude_v1";
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const RM=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];

/* ================= 存檔 ================= */
function fresh(){return{v:1,mute:false,units:{},xp:0,bestCombo:0,plays:0,last:null}}
let S=(()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&typeof d==="object"&&d.v===1){const f=fresh();Object.keys(f).forEach(k=>{if(typeof d[k]!==typeof f[k]||d[k]===null&&k!=="last")d[k]=f[k]});return d}}catch(e){}return fresh()})();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function U(n){const k="u"+n;let u=S.units[k];if(!u||typeof u!=="object"||!u.bouts||typeof u.bouts!=="object")u=S.units[k]={bouts:{},boss:0};return u}

/* ================= 語音（只用預錄 mp3） ================= */
const C=()=>window.UNIT_C||{};
const hasA=k=>!!(k&&C()[k]);
let unlocked=false,curPlay=Promise.resolve(null),autoTok=0;
function unlock(){if(unlocked)return;unlocked=true;try{window.TTS&&TTS.unlock()}catch(e){}}
["pointerdown","keydown","touchstart"].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
let NIDX=null;
const nrm=s=>String(s==null?"":s).toLowerCase().replace(/[.,!?¿¡;:«»"()—]/g,"").replace(/\s+/g," ").trim();
function findA(t){if(!NIDX){NIDX={};Object.keys(C()).forEach(k=>{const n=nrm(k);if(n&&!NIDX[n])NIDX[n]=k})}const n=nrm(t);return n&&NIDX[n]||null}
let FORMS=null;
function forms(){if(FORMS)return FORMS;FORMS={};(DATA.verb||[]).forEach(v=>(v.forms||[]).forEach(f=>{if(hasA(f.say))FORMS[nrm(f.f)]=f.say}));return FORMS}
/* 選項／字塊上的西文 → 有錄音的文字（克漏字選項 → 填入後的整句；動詞變化 → 主詞＋動詞） */
function auFor(text,q){
 if(text==null)return null;const t=String(text).trim();if(!t)return null;
 if(q&&q.kind==="cloze"&&q.it){
  const it=q.it;let k=it.q?findA(String(it.q).replace(/_{2,}/,t)):null;if(k)return k;
  if(it.show&&it.a){const i=it.show.toLowerCase().indexOf(String(it.a).toLowerCase());if(i>=0){k=findA(it.show.slice(0,i)+t+it.show.slice(i+String(it.a).length));if(k)return k}}
  return null;
 }
 if(q&&q.kind==="grammar"){const k=forms()[nrm(t)];if(k)return k}
 if(hasA(t))return t;
 return findA(t);
}
function say(k,rate){const a=hasA(k)?k:findA(k);if(!a)return Promise.resolve(null);let p;try{p=TTS.play(a,rate||1)}catch(e){p=Promise.resolve(null)}curPlay=p;return p}
function tapSay(k){autoTok++;if(S.mute||!k)return;say(k)}
/* 題目載入時自動播放：若上一段還在播（例如剛點的選項），等它播完（最多 2.2 秒）再播，避免截斷 */
function autoSay(k,wait){autoTok++;if(S.mute||!unlocked||!k)return;const tok=autoTok;const go=()=>{if(tok===autoTok&&!S.mute)say(k)};
 if(wait)Promise.race([curPlay,sleep(2200)]).then(go);else go()}
const verbOf=inf=>(DATA.verb||[]).find(v=>v.inf===inf);
/* 題目一出現就唸的西文。中文選西文／克漏字不先唸（會洩漏答案），答完再唸；動詞變化先唸原形動詞；句子重組先唸整句（聽寫式排句）。 */
function promptAu(q){
 if(!q)return null;const k=q.kind;
 if(["listen_word","listen_zh","listen_sentence","en2zh","trans","missing","order"].includes(k))return q.au&&hasA(q.au)?q.au:auFor(q.en,q);
 if(k==="grammar"){const v=verbOf(q.pat);return v&&hasA(v.infSay)?v.infSay:null}
 return null;
}
const revealAu=q=>q&&(q.au&&hasA(q.au)?q.au:auFor(q.en,q));

/* ================= 回合定義 ================= */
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
function pool(n){return POOLS[n]||(POOLS[n]=G.pool("u"+n))}
function avail(n){if(AVAIL[n])return AVAIL[n];const D=pool(n),a={};KINDS.forEach(k=>a[k]=!!G.makeQ(D,[k]));return AVAIL[n]=a}
function roundOk(type,A){if(type==="dodge")return true;return RT[type].kinds.some(k=>A[k])}
function boutCount(n){const D=pool(n);return Math.max(3,Math.min(6,Math.ceil((D.V.length+D.S.length+D.Q.length+D.G.length)/45)))}
function boutPlan(n,b){
 const A=avail(n),out=[];
 for(const t of TEMPLATES[(b-1)%TEMPLATES.length]){
  let pick=roundOk(t,A)?t:null;
  if(!pick)pick=(FALLBACK[t]||[]).find(f=>roundOk(f,A)&&!out.includes(f))||(FALLBACK[t]||[]).find(f=>roundOk(f,A))||"jab";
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
 if(type==="bag"){r.items=G.distinct(D.V.filter(v=>v.w.length<=22&&v.zh.length<=14),5);if(r.items.length<3)r.items=G.distinct(D.V,5);return r}
 if(type==="dodge")return r;
 let kinds=def.kinds.filter(k=>A[k]);
 if(!kinds.length)kinds=(type==="boss3"?["listen_zh","en2zh"]:["en2zh","zh2en"]).filter(k=>A[k]);
 for(let i=0;i<def.n;i++){
  const q=safeQ(D,[kinds[i%kinds.length]],recent)||safeQ(D,kinds,recent);
  if(q){r.qs.push(q);recent.push(q.item)}
 }
 return r;
}

/* ================= 共用 UI ================= */
const main=()=>$("#scMain");
let screen="home",run=null,bellCb=null,bellT=0;
const T=new Set();
function later(fn,ms){const tok=run&&run.tok;const t=setTimeout(()=>{T.delete(t);if(run&&run.tok===tok)fn()},ms);T.add(t);return t}
function clearTimers(){T.forEach(clearTimeout);T.clear();if(run&&run.iv){clearInterval(run.iv);run.iv=0}}
function toast(m){let t=$("#scToast");if(!t){t=document.createElement("div");t.id="scToast";t.className="sc-toast";t.setAttribute("role","status");document.body.appendChild(t)}
 t.textContent=m;t.classList.remove("on");void t.offsetWidth;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("on"),1800)}
function floatPts(el,txt,cls){if(!el)return;const r=el.getBoundingClientRect();const f=document.createElement("div");f.className="sc-float "+(cls||"");f.textContent=txt;
 f.style.left=Math.min(innerWidth-40,Math.max(10,r.left+r.width/2))+"px";f.style.top=Math.max(10,r.top+8)+"px";document.body.appendChild(f);setTimeout(()=>f.remove(),1100)}
function sparks(el,set){if(!el||RM())return;const r=el.getBoundingClientRect();const box=document.createElement("div");box.className="sc-burst";box.style.left=(r.left+r.width/2)+"px";box.style.top=(r.top+r.height/2)+"px";
 const E=set||["💥","⭐","✨","🔥"];for(let i=0;i<10;i++){const s=document.createElement("span");s.textContent=E[i%E.length];const a=Math.random()*Math.PI*2,d=36+Math.random()*60;
  s.style.setProperty("--dx",Math.cos(a)*d+"px");s.style.setProperty("--dy",Math.sin(a)*d+"px");box.appendChild(s)}document.body.appendChild(box);setTimeout(()=>box.remove(),800)}
function setMuteBtn(){const b=$("#scMute");if(!b)return;b.textContent=S.mute?"🔕":"🔔";b.setAttribute("aria-pressed",S.mute?"true":"false");b.title=S.mute?"自動播放：關":"自動播放：開"}
function stars(n,max){max=max||3;return "★".repeat(n)+"☆".repeat(Math.max(0,max-n))}
function unitTitle(n){const u=G.units()[n];return u?u.title:""}
function unitName(n){const u=(DATA.units||[])[n];return u?u.name:"單元 "+n}

/* ================= 首頁 ================= */
function home(){
 stopRun();screen="home";document.body.classList.remove("sc-ingame");
 const units=G.units();
 const crowns=units.filter(u=>U(u.n).boss).length;
 const last=S.last&&typeof S.last.n==="number"?S.last:null;
 const legend=["jab","shadow","lift","combo","corner","bag","dodge"].map(t=>`<span class="sc-lg"><i>${RT[t].ico}</i>${RT[t].name}</span>`).join("");
 main().innerHTML=`<section class="sc-hero">
  <div class="sc-hero-x"><div class="sc-kick">ROUND BY ROUND</div><h2>每一場，都是不同的回合</h2>
  <p>快拳、關燈聽力、組合拳、場邊故事、閃避反應……每場 5 個節奏不同的回合，最後挑戰 BOSS 拿冠軍腰帶。</p>
  <div class="sc-hero-b">${last?`<button class="sc-btn go" data-act="continue">▶ 繼續：單元 ${last.n}</button>`:`<button class="sc-btn go" data-act="continue">🥊 從單元 1 開打</button>`}<span class="sc-tag">🏆 ${crowns}/8</span><span class="sc-tag">⭐ ${S.xp}</span></div></div>
  <div class="sc-legend">${legend}</div></section>
  <div class="sc-units">${units.map(u=>{const P=U(u.n),nb=boutCount(u.n);let got=0;for(let b=1;b<=nb;b++)got+=P.bouts[b]||0;const pct=Math.round(got/(nb*3)*100);
   return `<a class="sc-unit ${P.boss?"crown":""}" href="#u/${u.n}" data-unit="${u.n}"><span class="sc-ui">${u.title.split(" ")[0]}</span><span class="sc-ux"><small>單元 ${u.n}・${esc(unitName(u.n))}</small><b>${esc(u.title.split(" ").slice(1).join(" "))}</b><span class="sc-ubar"><i style="width:${pct}%"></i></span></span><span class="sc-us">${P.boss?"🏆":pct+"%"}</span></a>`}).join("")}</div>
  <p class="sc-foot">題目全部來自課本單字、句子與預錄真人發音｜想玩原本的版本？<a href="salon.html">原版闖關</a></p>`;
}

/* ================= 單元賽程表 ================= */
function unlockedBout(n,b){if(b===1)return true;return !!U(n).bouts[b-1]}
function bossOpen(n){const P=U(n),nb=boutCount(n);let c=0;for(let b=1;b<=nb;b++)if(P.bouts[b])c++;return c>=Math.min(3,nb)}
function mapView(n){
 stopRun();screen="map";document.body.classList.remove("sc-ingame");
 const P=U(n),nb=boutCount(n),[bi,bn]=BOSSES[n];
 let cards="";
 for(let b=1;b<=nb;b++){const pl=boutPlan(n,b),st=P.bouts[b]||0,open=unlockedBout(n,b);const cur=open&&!st;
  cards+=`<button class="sc-bout ${st?"done":""} ${cur?"cur":""} ${open?"":"lock"}" data-act="bout" data-b="${b}" ${open?"":'aria-disabled="true"'}>
   <span class="sc-bno">第 ${b} 場</span><span class="sc-brt">${pl.map(t=>`<i title="${RT[t].name}">${RT[t].ico}</i>`).join("")}</span>
   <span class="sc-bst">${open?stars(st):"🔒"}</span></button>`}
 const bo=bossOpen(n);
 main().innerHTML=`<div class="sc-mhd"><a class="sc-back" href="#">‹ 全部單元</a><div><small>單元 ${n}・${esc(unitName(n))}</small><h2>${esc(unitTitle(n))}</h2></div></div>
  <div class="sc-bouts">${cards}
  <button class="sc-bout boss ${P.boss?"done":""} ${bo?"":"lock"}" data-act="bout" data-b="boss" ${bo?"":'aria-disabled="true"'}><span class="sc-bava">${bi}</span><span class="sc-bx"><span class="sc-bno">BOSS 冠軍戰</span><b>${bn}</b><small>${bo?"三階段＋加時賽":"先贏下 "+Math.min(3,nb)+" 場解鎖"}</small></span><span class="sc-bst">${P.boss?"🏆 "+stars(P.boss):bo?"挑戰！":"🔒"}</span></button></div>
  <p class="sc-foot">每場的圖示就是回合順序：${["jab","shadow","lift","combo","corner","bag","dodge"].map(t=>RT[t].ico+RT[t].name).join("・")}</p>`;
 const cur=$(".sc-bout.cur",main());if(cur&&cur.scrollIntoView&&nb>3)try{cur.scrollIntoView({block:"nearest"})}catch(e){}
}

/* ================= 一場比賽 ================= */
function stopRun(){clearTimers();try{TTS.cancel()}catch(e){}autoTok++;closeSheet();closeBell();if(run)run.tok=-1;run=null}
function startBout(n,b){
 stopRun();unlock();
 const D=pool(n),A=avail(n),boss=b==="boss",recent=[];
 const types=boss?["boss1","boss2","boss3"]:boutPlan(n,b);
 const rounds=types.map(t=>genRound(t,D,A,recent));
 run={tok:Math.random(),n,b,boss,D,A,recent,rounds,ri:0,qi:0,score:0,combo:0,maxCombo:0,ok:0,tot:0,t0:Date.now(),iv:0,answered:false};
 if(boss){run.hpMax=rounds.reduce((a,r)=>a+r.qs.length,0);run.hp=run.hpMax;run.hearts=4}
 S.last={n,b};S.plays++;save();
 screen="play";document.body.classList.add("sc-ingame");
 main().innerHTML=`<div class="sc-game ${boss?"is-boss":""}" id="scGame"><div class="sc-hud" id="scHud"></div>${boss?'<div class="sc-bossbar" id="scBoss"></div>':""}<div class="sc-stage" id="scStage"></div></div>`;
 enterRound(0);
}
const round=()=>run&&run.rounds[run.ri];
const curQ=()=>{const r=round();return r&&r.qs?r.qs[run.qi]:null};
const stage=()=>$("#scStage");
function hud(){
 const h=$("#scHud");if(!h||!run)return;const r=round();
 const qn=r.type==="bag"||r.type==="dodge"?0:r.qs.length;
 h.innerHTML=`<button class="sc-x" data-act="quit" aria-label="離開這場">✕</button>
  <div class="sc-pips">${run.rounds.map((x,i)=>`<span class="sc-pip ${i<run.ri?"done":i===run.ri?"on":""}" title="${RT[x.type].name}">${RT[x.type].ico}</span>`).join("")}</div>
  <div class="sc-rname"><b>${RT[r.type].name}</b>${qn?`<small>${Math.min(run.qi+1,qn)}/${qn}</small>`:""}</div>
  <div class="sc-combo ${run.combo>=3?"hot":""} ${run.combo>=8?"blaze":""}">🔥<b>${run.combo}</b></div>
  <div class="sc-score">⭐<b>${run.score}</b></div>
  <button class="sc-rep" data-act="replay" aria-label="重播西文">🔊</button>
  <div class="sc-qbar"><i style="width:${qn?100*run.qi/qn:0}%"></i></div>`;
 if(run.boss){const bb=$("#scBoss"),[bi,bn]=BOSSES[run.n],pct=Math.round(100*run.hp/run.hpMax);
  bb.innerHTML=`<span class="sc-bav" id="scBav">${bi}</span><div class="sc-bhp"><div class="sc-bhn"><b>${bn}</b><span>${pct}%</span></div><div class="sc-hpbar"><i style="width:${pct}%"></i></div></div><div class="sc-hearts">${[0,1,2,3].map(i=>i<run.hearts?"❤️":"🖤").join("")}</div>`}
}
function enterRound(i){
 run.ri=i;run.qi=0;run.answered=false;closeSheet();
 const r=round();hud();stage().innerHTML="";
 const prev=i>0?run.rounds[i-1]:null;
 bell(r,i,prev,()=>renderCurrent());
}
function bell(r,i,prev,cb){
 closeBell();screen="bell";const def=RT[r.type];
 const el=document.createElement("div");el.className="sc-bell t-"+r.type;el.id="scBell";
 const label=run.boss?(r.type==="sudden"?"OVERTIME":"BOSS PHASE "+(i+1)):"ROUND "+(i+1)+" / "+run.rounds.length;
 const pv=prev&&prev.n?`<div class="sc-bell-p">上一回合 ${RT[prev.type].ico} ${prev.ok}/${prev.n} 首答正確</div>`:prev&&prev.type==="dodge"?"":"";
 el.innerHTML=`<div class="sc-bell-in"><div class="sc-bell-n">${label}</div><div class="sc-bell-i">${def.ico}</div><div class="sc-bell-t">${def.name}</div><div class="sc-bell-d">${def.desc}</div>${pv}<div class="sc-bell-tap">點一下直接開始</div></div>`;
 el.addEventListener("click",()=>skipBell());
 $("#scGame").appendChild(el);bellCb=cb;
 bellT=setTimeout(skipBell,i===0?1500:1200);
}
function closeBell(){clearTimeout(bellT);const b=$("#scBell");if(b)b.remove();bellCb=null}
function skipBell(){const cb=bellCb;closeBell();if(cb&&run){screen="play";cb()}}
function renderCurrent(){
 if(!run)return;const r=round();run.answered=false;closeSheet();hud();
 if(r.type==="bag")return renderPairs(r);
 if(r.type==="dodge")return renderDodge();
 const q=curQ();if(!q)return next(true);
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
 let fx=null;
 if(ok){
  if(clean)run.combo++;run.maxCombo=Math.max(run.maxCombo,run.combo);
  const pts=(o.retry?5:10)+Math.min(20,Math.max(0,run.combo-1)*2)+(o.fast?5:0);run.score+=pts;
  floatPts(o.el,"+"+pts+(o.fast?" ⚡":""));
  if(run.combo>=3&&run.combo%5===0){toast("🔥 "+run.combo+" 連擊！");sparks(o.el,["🔥","💥","⭐"])}
  if(run.boss){run.hp=Math.max(0,run.hp-1);fx="ouch"}
 }else{
  run.combo=0;
  if(run.boss&&!o.noHeart){run.hearts=Math.max(0,run.hearts-1);fx="hurt"}
 }
 hud();
 if(fx==="ouch"){const a=$("#scBav");if(a){a.classList.add("ouch");floatPts(a,"-HP","dmg")}}
 if(fx==="hurt"){const g=$("#scGame");if(g){g.classList.remove("hurt");void g.offsetWidth;g.classList.add("hurt")}}
 hud();
}

/* ---------- 選擇題（每種題型不同版面） ---------- */
const ES_OPTS=["zh2en","listen_word","grammar","cloze"];
const SEN=["trans","listen_sentence"];
function clozeParts(q){const it=q.it||{};const raw=String(it.q||q.text||"");const m=raw.match(/_{2,}/);const zh=String(q.zh||"");const bar=zh.split("｜");
 return{pre:m?raw.slice(0,m.index):raw,post:m?raw.slice(m.index+m[0].length):"",hint:bar.length>1?bar[0]:"",mean:bar[bar.length-1]}}
function promptHTML(q){
 const k=q.kind;
 if(k==="en2zh")return `<div class="sc-lab">這個西文是什麼意思？</div><button class="sc-big es" data-act="replay">${esc(q.en)}<span class="sc-spk">🔊</span></button>`;
 if(k==="zh2en")return `<div class="sc-lab">西文怎麼說？</div><div class="sc-big zh">${esc(q.zh)}</div>`;
 if(k==="listen_word"||k==="listen_zh"||k==="listen_sentence")return `<div class="sc-lab">${k==="listen_word"?"聽到哪個西文？":"聽到的意思是？"}</div>
  <div class="sc-earw"><button class="sc-ear" data-act="replay" aria-label="再聽一次"><span class="sc-ring"></span><span class="sc-ring r2"></span>🔊</button><button class="sc-mini" data-act="slow">🐢 慢速</button></div>`;
 if(k==="missing"){const s=esc(q.shown).replace("_",'<u class="sc-gap">?</u>');return `<div class="sc-lab">聽發音，補上缺少的字母</div><button class="sc-big es mono" data-act="replay">${s}<span class="sc-spk">🔊</span></button><div class="sc-sub">${esc(q.zh)}</div>`}
 if(k==="grammar"){const subj=String(q.text||"").split(" + ")[0];const v=verbOf(q.pat);
  return `<div class="sc-lab">${esc(q.pat)}（${esc(v&&v.mean||"")}）的變化</div><div class="sc-barbell"><span class="sc-plate">${esc(subj)}</span><span class="sc-rod"></span><span class="sc-plate q" id="scFill">?</span></div><div class="sc-sub">${esc(q.zh)}</div>`}
 if(k==="cloze"){const c=clozeParts(q);return `<div class="sc-lab">填空${c.hint?`・<span class="sc-hint">${esc(c.hint)}</span>`:""}</div><div class="sc-big es sen">${esc(c.pre)}<span class="sc-blank" id="scFill">？</span>${esc(c.post)}</div><div class="sc-sub">${esc(c.mean)}</div>`}
 if(k==="trans")return `<div class="sc-lab">選出正確的中文意思</div><button class="sc-big es sen" data-act="replay">${esc(q.en)}<span class="sc-spk">🔊</span></button>`;
 return `<div class="sc-big">${esc(q.en)}</div>`;
}
function renderChoice(q){
 const r=round(),k=q.kind;
 const long=q.opts.some(o=>String(o).length>14)||SEN.includes(k);
 const cls=k==="missing"?"letters":long?"list":"grid";
 stage().innerHTML=`<div class="sc-q k-${k} r-${r.type}${q._retry?" retry":""}">
  ${q._retry?'<div class="sc-again">🔁 再來一次</div>':""}
  <div class="sc-prompt">${promptHTML(q)}</div>
  <div class="sc-opts ${cls}">${q.opts.map((o,i)=>`<button class="sc-opt" data-opt="${esc(o)}"><kbd>${i+1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>
  ${r.type==="jab"&&!q._retry?'<div class="sc-speed" aria-hidden="true"><i></i></div>':""}
 </div>`;
 run.qStart=Date.now();
 autoSay(promptAu(q),true);
}
function choose(btn){
 if(!run||run.answered)return;const q=curQ();if(!q)return;run.answered=true;
 const opt=btn.dataset.opt,ok=opt===q.ans,r=round();
 $$(".sc-opt",stage()).forEach(b=>{b.disabled=true;if(b.dataset.opt===q.ans)b.classList.add("ok");else if(b!==btn)b.classList.add("dim")});
 if(!ok)btn.classList.add("bad");
 const fill=$("#scFill");if(fill){fill.textContent=q.ans;fill.classList.add(ok?"good":"fixed")}
 if(ES_OPTS.includes(q.kind))tapSay(auFor(ok?opt:q.ans,q)||revealAu(q));
 else if(!ok||!promptAu(q))tapSay(revealAu(q));
 const fast=r.type==="jab"&&Date.now()-run.qStart<3500;
 hit(ok,{el:btn,fast,retry:!!q._retry});
 if(ok)sparks(btn,run.combo>=5?["🔥","💥","⭐"]:["💥","✨"]);
 if(!ok&&!q._retry&&!run.boss&&["jab","shadow","lift"].includes(r.type))r.qs.push({...q,_retry:true,opts:shuffle(q.opts)});
 if(SEN.includes(q.kind))return sentenceSheet(q,ok);
 if(ok)return later(next,["cloze","grammar"].includes(q.kind)?1100:650);
 const es=q.kind==="missing"?q.en:q.kind==="cloze"?q.en:q.kind==="grammar"?q.en:q.kind==="zh2en"||q.kind==="listen_word"?q.ans:q.en;
 const zh=q.kind==="cloze"?clozeParts(q).mean:q.zh;
 const bar=document.createElement("div");bar.className="sc-fbar bad";
 bar.innerHTML=`<div class="sc-fbt"><b>正解</b><span class="es">${esc(es)}</span><span class="zh">＝ ${esc(zh)}</span>${q.kind==="missing"?`<span class="zh">（缺的是「${esc(q.ans)}」）</span>`:""}</div><button class="sc-btn go" data-act="next">繼續 ▶</button>`;
 stage().appendChild(bar);if(run.boss&&run.hearts<=0)$("[data-act=next]",bar).textContent="被擊倒了… ▶";
 setTimeout(()=>{const b=$("[data-act=next]",bar);if(b)try{b.focus({preventScroll:true})}catch(e){}},50);
}
/* ---------- 解釋抽屜（句子題） ---------- */
function sentenceSheet(q,ok,head){
 const body=`<div class="sc-sh-es"><button class="sc-mini" data-act="replay-ans">🔊</button>${esc(q.en)}</div><div class="sc-sh-zh">${esc(q.zh)}</div>${X?X.html(q.en,q.zh):""}`;
 openSheet(head||(ok?"💥 答對了！":"❌ 差一點！看看這句怎麼拆"),body,ok);
}
function openSheet(head,body,ok){
 closeSheet();const el=document.createElement("div");el.className="sc-sheet "+(ok?"ok":"bad");el.id="scSheet";
 el.innerHTML=`<div class="sc-sh-in" role="dialog" aria-label="解說"><div class="sc-sh-hd">${head}</div><div class="sc-sh-bd">${body}</div>
  <div class="sc-sh-ft"><button class="sc-btn" data-act="replay-ans">🔊 再聽一次</button><button class="sc-btn go" data-act="next">${run&&run.boss&&run.hearts<=0?"被擊倒了… ▶":"繼續 ▶"}</button></div></div>`;
 $("#scGame").appendChild(el);
 setTimeout(()=>{const b=$("[data-act=next]",el);if(b)try{b.focus({preventScroll:true})}catch(e){}},60);
}
function closeSheet(){const s=$("#scSheet");if(s)s.remove()}

/* ---------- 🧩 組合拳（句子重組） ---------- */
function renderOrder(q){
 if(!G.isReorderEligible(q.en)){const t=G.question(run.D,"trans",q.it);if(t){round().qs[run.qi]=t;return renderChoice(t)}}
 const Tk=q.en.trim().split(/\s+/);
 run.ord={q,T:Tk,placed:[],chips:q.chips.map((w,i)=>({w,id:i,used:false})),tries:0,hinted:false,done:false,lost:false};
 stage().innerHTML=`<div class="sc-q k-order r-${round().type}">
  <div class="sc-prompt"><div class="sc-lab">🧩 聽句子，依序點字排好</div><div class="sc-big zh">${esc(q.zh)}</div><button class="sc-mini" data-act="replay">🔊 重聽</button></div>
  <div class="sc-line" id="scLine"></div><div class="sc-pool" id="scPool"></div>
  <div class="sc-otools"><button class="sc-btn" data-act="hint">💡 提示</button><button class="sc-btn" data-act="undo">↩︎ 退一格</button><button class="sc-btn warn" data-act="pass" hidden>⏭️ 先跳過 Pass</button></div>
  <div class="sc-omsg" id="scMsg" aria-live="polite"></div></div>`;
 drawOrder();autoSay(promptAu(q),true);
}
function drawOrder(bad){
 const o=run.ord;
 $("#scLine").innerHTML=o.placed.map((id,i)=>`<button class="sc-chip in ${bad===i?"wrong":""} ${o.done?"locked":""}" data-slot="${i}">${esc(o.chips[id].w)}</button>`).join("")+
  Array.from({length:o.T.length-o.placed.length},()=>'<span class="sc-slot"></span>').join("");
 $("#scPool").innerHTML=o.chips.map(c=>c.used?`<span class="sc-chip ghost">${esc(c.w)}</span>`:`<button class="sc-chip" data-chip="${esc(c.w)}" data-id="${c.id}">${esc(c.w)}</button>`).join("");
 const p=$("[data-act=pass]",stage());if(p)p.hidden=o.tries<2||o.done;
}
function tapChip(btn){
 const o=run.ord;if(!o||o.done)return;const c=o.chips[+btn.dataset.id];if(!c||c.used)return;
 c.used=true;o.placed.push(c.id);tapSay(auFor(c.w));drawOrder();
 if(o.placed.length===o.T.length)later(checkOrder,180);
}
function unSlot(btn){const o=run.ord;if(!o||o.done)return;const i=+btn.dataset.slot;const id=o.placed[i];if(id==null)return;o.placed.splice(i,1);o.chips[id].used=false;drawOrder()}
function undo(){const o=run.ord;if(!o||o.done||!o.placed.length)return;const id=o.placed.pop();o.chips[id].used=false;drawOrder()}
const words=()=>run.ord.placed.map(id=>run.ord.chips[id].w);
function checkOrder(){
 const o=run.ord;if(!o||o.done||o.placed.length!==o.T.length)return;
 const W=words();
 if(W.join(" ")===o.T.join(" ")){
  o.done=true;drawOrder();const clean=!o.tries&&!o.hinted;
  hit(true,{el:$("#scLine"),clean});sparks($("#scLine"));
  tapSay(revealAu(o.q));
  return sentenceSheet(o.q,true,clean?"💥 一次就排對！":"✅ 排好了！");
 }
 o.tries++;const bad=W.findIndex((w,i)=>w!==o.T[i]);
 if(run.boss&&!o.lost){o.lost=true;hit(false,{retry:true});if(run.hearts<=0)return passOrder()}
 else run.combo=0,hud();
 drawOrder(bad);
 const line=$("#scLine");line.classList.remove("shake");void line.offsetWidth;line.classList.add("shake");
 $("#scMsg").innerHTML=o.tries>=2?`還沒對喔～已試 ${o.tries} 次。可以用「💡 提示」一字一字排，或按「⏭️ 先跳過 Pass」看答案和解釋。`:`還沒對喔～第 ${bad+1} 個字開始不對，點已排的字可以退回。句首是「${esc(o.T[0])}」。`;
}
function hintOrder(){
 const o=run.ord;if(!o||o.done)return;o.hinted=true;
 const W=words();let idx=W.findIndex((w,i)=>w!==o.T[i]);if(idx<0)idx=W.length;
 const trimmed=o.placed.length>idx;
 while(o.placed.length>idx){const id=o.placed.pop();o.chips[id].used=false}
 if(idx>=o.T.length){drawOrder();return checkOrder()}
 const want=o.T[idx],c=o.chips.find(x=>!x.used&&x.w===want);
 if(c){c.used=true;o.placed.push(c.id);tapSay(auFor(c.w))}
 drawOrder();
 let msg=`💡 已幫你放好第 ${idx+1} 個字「${esc(want)}」${trimmed?"（排錯的字已退回）":""}`;
 const ch=X&&X.chunkAt?X.chunkAt(o.q.en,idx):null;if(ch&&ch.chunk&&ch.chunk[1])msg+=`<br>這一段「${esc(ch.chunk[0])}」＝${esc(ch.chunk[1])}`;
 $("#scMsg").innerHTML=msg;
 if(o.placed.length===o.T.length)later(checkOrder,250);
}
function passOrder(){
 const o=run.ord;if(!o||o.done)return;o.done=true;
 o.chips.forEach(c=>c.used=false);o.placed=[];
 o.T.forEach(w=>{const c=o.chips.find(x=>!x.used&&x.w===w);if(c){c.used=true;o.placed.push(c.id)}});
 drawOrder();hit(false,{noHeart:o.lost});
 tapSay(revealAu(o.q));
 sentenceSheet(o.q,false,"⏭️ 已跳過這題，先看懂再繼續！");
}

/* ---------- 📖 場邊故事（聊天室） ---------- */
function bubble(chat,who,html,cls){const d=document.createElement("div");d.className="sc-bub "+who+" "+(cls||"");d.innerHTML=(who==="coach"?'<span class="sc-ava">🧢</span>':"")+`<div class="sc-bt">${html}</div>`;chat.appendChild(d);
 requestAnimationFrame(()=>{chat.scrollTop=chat.scrollHeight});return d}
function renderStory(q){
 let chat=$("#scChat");
 if(!chat||chat.dataset.round!==String(run.ri)){
  stage().innerHTML=`<div class="sc-q k-story"><div class="sc-chat" id="scChat" data-round="${run.ri}"></div><div class="sc-reply" id="scReply"></div></div>`;
  chat=$("#scChat");bubble(chat,"coach",run.boss?"最後一擊！聽好這句：":"喘口氣～ 聽我說一句西文 👂");
 }
 const listen=q.kind==="listen_sentence";
 bubble(chat,"coach",listen?`<button class="sc-wave" data-act="replay" aria-label="再聽一次">🎧<i></i><i></i><i></i><i></i><i></i><span>點我再聽</span></button>`:`<button class="sc-bes" data-act="replay">${esc(q.en)} 🔊</button>`,"say");
 $("#scReply").innerHTML=`<div class="sc-lab">這句話的意思是？</div><div class="sc-opts list">${q.opts.map((o,i)=>`<button class="sc-opt" data-opt="${esc(o)}"><kbd>${i+1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>`;
 run.qStart=Date.now();autoSay(promptAu(q),true);
}
function chooseStory(btn){
 if(!run||run.answered)return;const q=curQ();run.answered=true;const ok=btn.dataset.opt===q.ans;const chat=$("#scChat");
 bubble(chat,"me",esc(btn.dataset.opt),ok?"ok":"bad");
 hit(ok,{el:btn});
 bubble(chat,"coach",(ok?"✅ 完全正確！":`❌ 不是喔，意思是「${esc(q.zh)}」`)+`<div class="sc-reveal">${esc(q.en)}</div>${X?X.html(q.en,q.zh):""}`,"exp");
 if(!ok)tapSay(revealAu(q));
 $("#scReply").innerHTML=`<div class="sc-rbtns"><button class="sc-btn" data-act="replay-ans">🔊 再聽一次</button><button class="sc-btn go" data-act="next">${run.boss&&run.hearts<=0?"被擊倒了… ▶":"繼續 ▶"}</button></div>`;
 setTimeout(()=>{const b=$("#scReply [data-act=next]");if(b)try{b.focus({preventScroll:true})}catch(e){}},50);
}

/* ---------- 🥊 沙包配對 ---------- */
function renderPairs(r){
 const it=r.items,L=shuffle(it.map((_,i)=>i)),R=shuffle(it.map((_,i)=>i));
 run.pr={sel:{es:null,zh:null},missed:new Set(),t0:Date.now(),done:0,n:it.length};
 stage().innerHTML=`<div class="sc-q k-pairs"><div class="sc-lab">點西文，再點同樣意思的中文 <span class="sc-ptime" id="scPT">0.0 秒</span></div>
  <div class="sc-pgrid"><div class="sc-pcol">${L.map(i=>`<button class="sc-pc es" data-side="es" data-pi="${i}" data-opt="${esc(it[i].w)}">${esc(it[i].w)}</button>`).join("")}</div>
  <div class="sc-pcol">${R.map(i=>`<button class="sc-pc zh" data-side="zh" data-pi="${i}" data-opt="${esc(it[i].zh)}">${esc(it[i].zh)}</button>`).join("")}</div></div></div>`;
 run.iv=setInterval(()=>{const t=$("#scPT");if(t&&run&&run.pr)t.textContent=((Date.now()-run.pr.t0)/1000).toFixed(1)+" 秒"},100);
}
function tapPair(btn){
 const p=run.pr;if(!p||btn.classList.contains("gone"))return;const side=btn.dataset.side,it=round().items[+btn.dataset.pi];
 if(side==="es")tapSay(it.au||auFor(it.w));
 $$(`.sc-pc.${side}`,stage()).forEach(b=>b.classList.remove("sel"));
 if(p.sel[side]===btn){p.sel[side]=null;return}
 p.sel[side]=btn;btn.classList.add("sel");
 if(!(p.sel.es&&p.sel.zh))return;
 const a=p.sel.es,b=p.sel.zh;p.sel={es:null,zh:null};
 if(a.dataset.pi===b.dataset.pi){
  const pi=+a.dataset.pi;[a,b].forEach(x=>{x.classList.remove("sel");x.classList.add("pop")});
  hit(true,{el:b,clean:!p.missed.has(pi)});sparks(b,["🥊","💥"]);
  setTimeout(()=>{a.classList.add("gone");b.classList.add("gone")},260);
  if(++p.done===p.n){clearInterval(run.iv);run.iv=0;const secs=(Date.now()-p.t0)/1000;const bonus=Math.max(0,Math.round(40-secs))*2;run.score+=bonus;hud();
   if(bonus)floatPts($("#scPT"),"速度獎勵 +"+bonus);later(()=>{run.qi=0;endRound()},900)}
 }else{
  const pi=+a.dataset.pi;if(!p.missed.has(pi)){p.missed.add(pi);}run.combo=0;hud();
  [a,b].forEach(x=>{x.classList.remove("sel","shake");void x.offsetWidth;x.classList.add("shake")});
 }
}

/* ---------- 💨 閃避反應 ---------- */
function renderDodge(){
 const V=run.D.V.filter(v=>v.w.length<=24);
 run.dg={V,t0:Date.now(),dur:+window.SalonClaude.dodgeMs||20000,hits:0,miss:0,streak:0,card:null,lock:false,over:false};
 stage().innerHTML=`<div class="sc-q k-dodge"><div class="sc-dtop"><div class="sc-dtimer"><i id="scDT"></i></div><div class="sc-dscore">💨 閃過 <b id="scDH">0</b></div></div>
  <div class="sc-dcard" id="scDC"></div>
  <div class="sc-dbtns"><button class="sc-btn no" data-act="no">✗ 不對 <kbd>←</kbd></button><button class="sc-btn yes" data-act="yes">✓ 對 <kbd>→</kbd></button></div></div>`;
 dodgeCard();
 run.iv=setInterval(()=>{if(!run||!run.dg)return;const d=run.dg,left=Math.max(0,d.dur-(Date.now()-d.t0));const t=$("#scDT");if(t)t.style.width=(100*left/d.dur)+"%";if(!left&&!d.over)dodgeEnd()},100);
}
function dodgeCard(){
 const d=run.dg,v=d.V[Math.floor(Math.random()*d.V.length)];const truth=Math.random()<.5;
 let zh=v.zh;if(!truth){const others=d.V.filter(x=>x.zh!==v.zh&&x.w!==v.w);zh=others.length?others[Math.floor(Math.random()*others.length)].zh:v.zh}
 d.card={v,es:v.w,zh,truth:truth||zh===v.zh};d.lock=false;
 const c=$("#scDC");c.className="sc-dcard in";c.innerHTML=`<div class="es">${esc(v.w)}</div><div class="eq">＝ ？</div><div class="zh">${esc(zh)}</div>`;
 autoSay(v.au||auFor(v.w));
}
function judge(yes){
 const d=run&&run.dg;if(!d||d.lock||d.over)return;const ok=yes===d.card.truth;const c=$("#scDC");
 if(ok){d.hits++;d.streak++;const pts=5+Math.min(10,d.streak);run.score+=pts;floatPts(c,"+"+pts);$("#scDH").textContent=d.hits;hud();
  d.lock=true;c.className="sc-dcard out-"+(yes?"r":"l");later(()=>{if(!d.over)dodgeCard()},RM()?60:200);
 }else{d.miss++;d.streak=0;d.lock=true;c.className="sc-dcard bad";c.querySelector(".eq").textContent=d.card.truth?"＝ 對！":"≠ 其實是";
  if(!d.card.truth)c.querySelector(".zh").innerHTML=`<s>${esc(d.card.zh)}</s> ${esc(d.card.v.zh)}`;
  later(()=>{if(!d.over)dodgeCard()},900)}
}
function dodgeEnd(){
 const d=run.dg;d.over=true;clearInterval(run.iv);run.iv=0;autoTok++;
 const c=$("#scDC");c.className="sc-dcard end";c.innerHTML=`<div class="zh">⏱️ 時間到！</div><div class="es">閃過 ${d.hits} 拳</div><div class="eq">${d.miss?"被打中 "+d.miss+" 次":"一拳都沒被打到！"}</div>`;
 $$(".sc-dbtns button",stage()).forEach(b=>b.disabled=true);
 later(()=>{run.qi=0;endRound()},1300);
}

/* ================= 結算 ================= */
function finish(){
 if(!run)return;clearTimers();closeSheet();const r=run;
 const acc=r.tot?r.ok/r.tot:1;let st,title,won=true;
 if(r.boss){won=r.hearts>0&&r.hp<=0;st=won?Math.max(1,Math.min(3,r.hearts-1)):0;title=won?"🏆 KO 勝利！冠軍腰帶到手":"💫 被擊倒了…再挑戰一次！"}
 else{st=acc>=.9?3:acc>=.7?2:1;title=st===3?"🔥 完美的一場！":st===2?"💪 打得漂亮！":"✅ 訓練完成！"}
 const P=U(r.n);
 if(r.boss){if(won)P.boss=Math.max(P.boss||0,st)}else P.bouts[r.b]=Math.max(P.bouts[r.b]||0,st);
 S.xp+=r.score;S.bestCombo=Math.max(S.bestCombo,r.maxCombo);save();
 screen="result";
 const secs=Math.round((Date.now()-r.t0)/1000);
 const nb=boutCount(r.n);const hasNext=!r.boss&&(r.b<nb||bossOpen(r.n));
 main().innerHTML=`<div class="sc-res ${r.boss?(won?"win":"lose"):""}">
  <div class="sc-res-top"><div class="sc-res-st">${r.boss&&!won?"🥊":stars(st)}</div><h2>${title}</h2>
  <div class="sc-res-k"><span>首答正確 <b>${r.ok}/${r.tot}</b></span><span>最高連擊 <b>${r.maxCombo}</b></span><span>得分 <b>${r.score}</b></span><span>用時 <b>${Math.floor(secs/60)}:${String(secs%60).padStart(2,"0")}</b></span></div></div>
  <div class="sc-res-rd">${r.rounds.map(x=>`<span class="sc-rr"><i>${RT[x.type].ico}</i>${RT[x.type].name}<b>${x.type==="dodge"?"🎉":x.n?x.ok+"/"+x.n:"—"}</b></span>`).join("")}</div>
  ${won?`<div class="sc-gloves"><div class="sc-lab">🎁 選一個幸運拳套</div>${[0,1,2].map(i=>`<button class="sc-glove" data-act="glove" data-g="${i}">🥊</button>`).join("")}</div>`:""}
  <div class="sc-res-b"><button class="sc-btn" data-act="map">回到賽程</button><button class="sc-btn" data-act="retry">↻ 再打一次</button>${hasNext?`<button class="sc-btn go" data-act="next-bout">${r.b<nb?"下一場 →":"挑戰 BOSS →"}</button>`:""}</div></div>`;
 run={...r,tok:-1,done:true};
}
function glove(btn){
 const box=btn.closest(".sc-gloves");if(!box||box.dataset.done)return;box.dataset.done=1;
 const prizes=shuffle([10,20,50]);$$(".sc-glove",box).forEach((b,i)=>{b.disabled=true;b.innerHTML=`<span>+${prizes[i]}</span>`;b.classList.add(b===btn?"pick":"dim")});
 const v=prizes[+btn.dataset.g];S.xp+=v;save();sparks(btn,["⭐","✨","🎉"]);toast("🎁 幸運拳套 +"+v+" ⭐");
}

/* ================= 事件 ================= */
function replay(slow){
 if(!run)return;const r=round();let k=null;
 if(r&&r.type==="dodge"&&run.dg&&run.dg.card)k=run.dg.card.v.au||auFor(run.dg.card.es);
 else{const q=curQ();if(q)k=promptAu(q)||(run.answered||run.ord&&run.ord.done?revealAu(q):null)}
 if(!k){toast(r&&r.type==="bag"?"點西文卡片就會發音":"這題答完才會播放西文喔");return}
 autoTok++;say(k,slow?.75:1);
}
function act(a,el){
 switch(a){
  case "mute":S.mute=!S.mute;save();setMuteBtn();if(S.mute){try{TTS.cancel()}catch(e){}autoTok++}toast(S.mute?"🔕 已關閉自動播放（🔊 仍可重播）":"🔔 已開啟自動播放");return;
  case "continue":{const l=S.last&&typeof S.last.n==="number"?S.last.n:1;go("u/"+l);return}
  case "bout":{const n=curUnit();if(n==null)return;const b=el.dataset.b==="boss"?"boss":+el.dataset.b;
   if(el.getAttribute("aria-disabled")==="true")return toast(b==="boss"?"先贏下前面幾場才能挑戰 BOSS！":"先打完上一場吧！");return startBout(n,b)}
  case "quit":return go("u/"+run.n);
  case "replay":return replay(false);
  case "slow":return replay(true);
  case "replay-ans":{const q=run&&curQ();if(q){autoTok++;say(revealAu(q))}return}
  case "next":return next();
  case "hint":return hintOrder();
  case "undo":return undo();
  case "pass":return passOrder();
  case "yes":return judge(true);
  case "no":return judge(false);
  case "glove":return glove(el);
  case "map":return go("u/"+run.n);
  case "retry":return startBout(run.n,run.b);
  case "next-bout":{const n=run.n,nb=boutCount(n);return startBout(n,run.b<nb?run.b+1:"boss")}
 }
}
function curUnit(){const m=location.hash.match(/^#u\/([0-7])/);return m?+m[1]:null}
document.addEventListener("click",e=>{
 const t=e.target;
 const opt=t.closest(".sc-opt");if(opt&&!opt.disabled){if(opt.closest("#scReply"))chooseStory(opt);else choose(opt);return}
 const chip=t.closest("[data-chip]");if(chip)return tapChip(chip);
 const slot=t.closest("[data-slot]");if(slot)return unSlot(slot);
 const pc=t.closest(".sc-pc");if(pc)return tapPair(pc);
 const a=t.closest("[data-act]");if(a&&!a.disabled){if(a.tagName==="A")return;e.preventDefault();act(a.dataset.act,a)}
});
document.addEventListener("keydown",e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(screen==="bell"&&(e.key==="Enter"||e.key===" ")){e.preventDefault();return skipBell()}
 if(screen!=="play"||!run)return;
 const sh=$("#scSheet [data-act=next]")||$("#scStage [data-act=next]")||$("#scReply [data-act=next]");
 if(sh&&(e.key==="Enter"||e.key===" ")){if(document.activeElement!==sh){e.preventDefault();next()}return}
 const r=round();
 if(r&&r.type==="dodge"){if(e.key==="ArrowRight"){e.preventDefault();judge(true)}else if(e.key==="ArrowLeft"){e.preventDefault();judge(false)}return}
 if(/^[1-6]$/.test(e.key)){const b=$$(".sc-opt",stage())[+e.key-1];if(b&&!b.disabled){b.click()}return}
 if(e.key==="r"||e.key==="R")return replay(false);
 if((e.key==="h"||e.key==="H")&&run.ord&&!run.ord.done)return hintOrder();
});

/* ================= 路由 ================= */
function go(h){h=h?"#"+h:"";if(location.hash===h||(!h&&!location.hash))route();else location.hash=h}
function route(){
 const h=location.hash;
 const m=h.match(/^#u\/([0-7])$/);
 if(m)return mapView(+m[1]);
 home();
}
addEventListener("hashchange",route);

/* ================= Debug hook ================= */
window.SalonClaude={
 version:"claude-1",
 state(){
  const r=run&&!run.done?round():null,q=r&&r.qs?curQ():null;
  const o={screen,unit:run?run.n:curUnit(),bout:run?run.b:null,boss:!!(run&&run.boss),score:run?run.score:0,combo:run?run.combo:0,mute:S.mute,
   sheet:!!$("#scSheet"),answered:!!(run&&run.answered)};
  if(r){Object.assign(o,{roundType:r.type,roundName:RT[r.type].name,roundIndex:run.ri,roundCount:run.rounds.length,qIndex:run.qi,qCount:r.qs?r.qs.length:0});
   if(r.type==="bag")Object.assign(o,{kind:"pairs",pairs:(r.items||[]).map(x=>({es:x.w,zh:x.zh}))});
   else if(r.type==="dodge"&&run.dg&&run.dg.card)Object.assign(o,{kind:"dodge",dodge:{es:run.dg.card.es,zh:run.dg.card.zh,truth:run.dg.card.truth},ans:run.dg.card.truth?"yes":"no"});
   else if(q)Object.assign(o,{kind:q.kind,ans:q.ans,opts:q.opts||null,chips:q.chips||null,sentence:q.en,zh:q.zh,retry:!!q._retry,
    eligible:q.kind==="order"?G.isReorderEligible(q.en):undefined,placed:run.ord&&run.ord.q===q?words():undefined});
   if(run.boss)Object.assign(o,{hearts:run.hearts,bossHP:run.hp,bossHPMax:run.hpMax});
  }else if(run&&run.done)Object.assign(o,{score:run.score,ok:run.ok,tot:run.tot});
  return o;
 },
 start(n,b){if(curUnit()!==n)history.replaceState(null,"","#u/"+n);startBout(n,b==="boss"?"boss":+b||1)},
 skipBell,home:()=>go(""),map:n=>go("u/"+n),plan:n=>{const nb=boutCount(n),out=[];for(let b=1;b<=nb;b++)out.push(boutPlan(n,b));return out}
};
setMuteBtn();route();
})();
