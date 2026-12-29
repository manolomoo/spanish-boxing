(function(){
"use strict";
const E=window.SalonEngine,G=window.SalonGen;
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const shuf=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
const nk=s=>String(s==null?"":s).toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g," ").trim();
const hasA=k=>!!(k&&window.UNIT_C&&window.UNIT_C[k]);
const RM=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const FX=()=>(window.SalonUI&&SalonUI.fx)||{};
const words=s=>String(s||"").split(/\s+/).filter(Boolean);
function unlock(){try{window.TTS&&TTS.unlock()}catch(e){}}
function say(k,r){if(!hasA(k))return Promise.resolve(null);unlock();BUSY_UNTIL=Date.now()+Math.max(.8,String(k).trim().split(/\s+/).length/(2.5*(r||1))+.3)*1000+150;try{return TTS.play(k,r||1)}catch(e){return Promise.resolve(null)}}
function autoSay(k){cancelAuto();if(!E.muted())return say(k)}
function sayIfIdle(k){if(!k||!hasA(k)||E.muted()||Date.now()<BUSY_UNTIL)return;say(k)}
function stopAudio(){try{window.TTS&&TTS.cancel()}catch(e){}}
/* ===== v19：遊戲自動唸（一律用原本預錄真人 mp3；只播 UNIT_C 裡有的文字）=====
   auFor(text,q)：選項／字卡上的西文 → 有預錄音檔的文字。本身有音檔就用本身；
   克漏字的冠詞／動詞變化沒有單獨錄音 → 用「填入該選項後的完整句子」的錄音（若有錄）；
   動詞變化題的選項 → 該變化的「主詞＋動詞」錄音。找不到就不播（不會出現找不到音檔的警告）。 */
let NIDX=null;
const nrm=s=>String(s==null?"":s).toLowerCase().replace(/[.,!?¿¡;:«»"()]/g,"").replace(/\s+/g," ").trim();
function nidx(){if(NIDX)return NIDX;NIDX={};const C=window.UNIT_C||{};Object.keys(C).forEach(k=>{const n=nrm(k);if(n&&!NIDX[n])NIDX[n]=k});return NIDX}
const findA=t=>{const n=nrm(t);return n&&nidx()[n]||null};
let FORMS=null;
function forms(){if(FORMS)return FORMS;FORMS={};try{(SALON_DATA.verb||[]).forEach(v=>(v.forms||[]).forEach(f=>{if(hasA(f.say))FORMS[nrm(f.f)]=f.say}))}catch(e){}return FORMS}
function auFor(text,q){
 if(text==null)return null;const t=String(text).trim();if(!t)return null;
 if(hasA(t))return t;let k=findA(t);if(k)return k;
 if(q&&q.kind==="cloze"&&q.it&&q.it.q){
  k=findA(String(q.it.q).replace("___",t));if(k)return k;
  if(q.it.show&&q.it.a){const i=String(q.it.show).toLowerCase().indexOf(String(q.it.a).toLowerCase());if(i>=0){k=findA(q.it.show.slice(0,i)+t+q.it.show.slice(i+String(q.it.a).length));if(k)return k}}
  return null;
 }
 if(q&&q.kind==="grammar"){k=forms()[nrm(t)];if(k)return k}
 return null;
}
/* 題目出現時要唸的西文：聽力題、西文選中文、選翻譯、缺少字母（聽發音拼字）。
   中文選西文／克漏字／動詞變化／句子重組不先唸答案，改成點選項時唸。 */
const PROMPT_KINDS=["listen_word","listen_zh","listen_sentence","en2zh","trans","missing"];
function promptAu(q){if(!q||q.pairs)return null;if(PROMPT_KINDS.indexOf(q.kind)<0)return null;return q.au&&hasA(q.au)?q.au:auFor(q.en,q)}
let AUTO_T=0,AUTO_TOK=0;
function cancelAuto(){AUTO_TOK++;if(AUTO_T){clearTimeout(AUTO_T);AUTO_T=0}}
/* 延遲一點點再唸：若使用者馬上點了選項，選項的發音優先，舊的自動播放不會蓋過去 */
function autoLater(k,ms){cancelAuto();if(!k||!hasA(k)||E.muted())return;const tok=AUTO_TOK;
 AUTO_T=setTimeout(()=>{AUTO_T=0;if(tok!==AUTO_TOK||E.muted())return;say(k)},ms==null?220:ms)}
function tapSay(k){cancelAuto();if(!k||!hasA(k)||E.muted())return null;return say(k)}
let BUSY_UNTIL=0;/* 單字雨：估計目前這段音檔播到什麼時候，空檔才唸新落下的單字 */

function toast(m){const f=FX();if(f.toast)f.toast(m)}

/* ===== 存檔（d.p2）===== */
function p2of(d){let p=d.p2;if(!p||typeof p!=="object"||Array.isArray(p))p=d.p2={};
 if(!p.best||typeof p.best!=="object"||Array.isArray(p.best))p.best={};if(!p.prefs||typeof p.prefs!=="object"||Array.isArray(p.prefs))p.prefs={};return p}
function upd(fn){const d=E.ld();const r=fn(p2of(d),d);E.sv(d);return r}
const getP2=()=>p2of(E.ld());
const tabList=()=>["map","arcade","scenario"];
function prefs(){const p=getP2().prefs;const U=G.units();return{tab:tabList().indexOf(p.tab)>=0?p.tab:"map",week:(p.week==="all"||U.some(u=>u.id===p.week))?p.week:"all",memDiff:p.memDiff===8?8:6}}
function setPref(k,v){upd(p=>{p.prefs[k]=v})}
function best(id){const b=getP2().best[id];return b&&typeof b==="object"?b:null}
/* spec：{score:"max",moves:"min"}；第一個欄位是主要紀錄。sub＝子分類（例如翻牌難度）。回傳 {isBest,prev} */
function saveBest(id,o,spec,sub){let res={isBest:false,prev:null};upd(p=>{const B=p.best[id]&&typeof p.best[id]==="object"?p.best[id]:(p.best[id]={});
 B.plays=(B.plays||0)+1;B.last=Date.now();const T=sub?(B[sub]&&typeof B[sub]==="object"?B[sub]:(B[sub]={})):B;res.prev=Object.assign({},T);
 Object.keys(spec).forEach((k,i)=>{const v=o[k];if(typeof v!=="number"||!isFinite(v))return;const old=T[k];const better=typeof old!=="number"||(spec[k]==="min"?v<old:v>old);
  if(better){T[k]=v;if(i===0)res.isBest=true}});if(res.isBest)T.at=Date.now()});return res}
/* 只清掉「不是今天」的 p2 每日帳本，避免 claimed 無限長大；其他帳本一律不碰 */
function pruneClaims(){try{const d=E.ld(),t="p2|"+E.today()+"|",t2="p2end|"+E.today()+"|";let n=0;
 Object.keys(d.claimed).forEach(k=>{if((k.indexOf("p2|")===0&&k.indexOf(t)!==0)||(k.indexOf("p2end|")===0&&k.indexOf(t2)!==0)){delete d.claimed[k];n++}});if(n)E.sv(d)}catch(e){}}


// 長句只作聽力與認意思。短語（如 El niño）仍可練習冠詞。
function shortCloze(x){return x.w.trim().split(/\s+/).length<=6&&!G.hasPastTense(x.w)}
function trainingPool(sel){
 const D=G.pool(sel);
 D.Q=D.Q.filter(shortCloze);
 return D;
}
const data=async sel=>trainingPool(sel);
const {key,makeQ,names:TYN}=G;
function wrongV(v){E.wrongAdd(G.question(G.pool(v.uid),"en2zh",v))}
function wrongQ(q){E.wrongAdd(q)}
let CUR=null,MAIN=null;const CAP=40;
function session(g){stop();const s={g,id:g.id,alive:true,T:new Set(),I:new Set(),R:0,L:[],ends:[],awarded:new Set(),okN:0,nGain:0,settled:false,finished:false,xp0:E.xpNow(),t0:Date.now()};
 s.after=(ms,fn)=>{const t=setTimeout(()=>{s.T.delete(t);if(s.alive)fn()},ms);s.T.add(t);return t};
 s.every=(ms,fn)=>{const t=setInterval(()=>{if(s.alive)fn()},ms);s.I.add(t);return t};
 s.clear=t=>{if(!t)return;clearTimeout(t);clearInterval(t);s.T.delete(t);s.I.delete(t)};
 s.raf=fn=>{if(s.R)cancelAnimationFrame(s.R);s.R=requestAnimationFrame(ts=>{s.R=0;if(s.alive)fn(ts)})};
 s.noraf=()=>{if(s.R)cancelAnimationFrame(s.R);s.R=0};
 s.on=(tg,ev,fn,o)=>{tg.addEventListener(ev,fn,o);s.L.push([tg,ev,fn,o])};
 s.onEnd=fn=>s.ends.push(fn);
 /* 每題 XP：同一局同一項目只算第一次；isNew＝今天第一次（salon 帳本） */
 s.award=(it,ok,sk,ms)=>{if(!s.alive||!it)return 0;const k=key(it);if(s.awarded.has(k))return 0;s.awarded.add(k);if(ok)s.okN++;
  const isNew=E.claim("p2|"+E.today()+"|"+k);try{E.record({sk:sk||"vocab"},ok,ms||0)}catch(e){}
  /* 防刷：今天答錯過的舊題再答錯不給 XP；每局最多 40 題給 XP */
  if((!ok&&!isNew)||s.nGain>=CAP)return 0;s.nGain++;const t=sk==="listen"?"story":"quiz";const o=!ok?{t:"quiz",ok:false,uid:it.uid,isNew}:t==="quiz"?{t:"quiz",ok:true,uid:it.uid,isNew}:{t:"story",uid:it.uid,isNew};
  if(g.id==="survival"){(s.pending??=[]).push(o);return 0}return gain(o)};
 CUR=s;return s}
function gain(o){const x0=E.xpNow();try{window.RPG&&RPG.gain(o)}catch(e){console.warn("[salon-p2] RPG.gain",e)}return Math.max(0,E.xpNow()-x0)}
function stop(){cancelAuto();const s=CUR;if(!s)return;CUR=null;s.alive=false;s.T.forEach(clearTimeout);s.I.forEach(clearInterval);if(s.R)cancelAnimationFrame(s.R);
 s.L.forEach(([t,e,f,o])=>{try{t.removeEventListener(e,f,o)}catch(x){}});s.ends.forEach(f=>{try{f()}catch(e){}});stopAudio();
 document.querySelectorAll(".p2-ghost").forEach(x=>x.remove());document.body.classList.remove("sl-playing","p2-on")}

/* ===== 遊戲註冊 ===== */
const GAMES={},ORDER={arcade:[],scenario:[]};
function reg(def){GAMES[def.id]=def;(ORDER[def.tab]||(ORDER[def.tab]=[])).push(def.id)}
const TABN={map:"🗺️ 闖關地圖",arcade:"🥊 拳館遊樂場",scenario:"🏆 拳王情境"};
const TABS2={arcade:"拳館遊樂場",scenario:"拳王情境"};

/* ===== 分頁列（大廳三個頁籤）===== */
function tabsHTML(active){const L=tabList();return`<nav class="p2-tabs${L.length>3?" p3-tabs6":""}" role="tablist" aria-label="訓練營分頁">${L.map(t=>`<button type="button" role="tab" class="p2-tab${t===active?" on":""}" data-tab="${t}" aria-selected="${t===active}">${TABN[t]}</button>`).join("")}</nav>`}
function bindTabs(root,curUid){root.querySelectorAll(".p2-tab").forEach(b=>b.onclick=()=>{const t=b.dataset.tab;setPref("tab",t);const h=t;
 if(location.hash.slice(1)===h){if(window.SalonUI)SalonUI.route()}else location.hash=h})}
function weekLabel(w){if(w==="all")return"全部單元";const u=G.units().find(x=>x.id===w);return u?u.name:w}

/* ===== 遊樂場／情境 分頁 ===== */
function drawTab(tab,curUid){stop();window.scrollTo(0,0);const pf=prefs();const U=G.units();const ids=ORDER[tab]||[];
 MAIN.innerHTML=tabsHTML(tab)+`<section class="p2-head">${boxerHTML("hero")}<div class="p2-hk">${tab==="arcade"?"💥 連擊挑戰":"🏆 拳王遠征"}</div><h2>${tab==="arcade"?"拳館遊樂場":"拳王情境"}</h2>
  <p>${tab==="arcade"?"五款快節奏小遊戲，單字、聽力、句子全部來自課文。":"從裝備補給、遠征打包到賽後訪談，用西語爭奪冠軍腰帶。"}</p></section>
  <div class="p2-wf" role="group" aria-label="單元篩選"><span class="p2-wfl">素材單元</span><div class="p2-wfs">${[{id:"all",name:"全部單元"}].concat(U).map(u=>`<button type="button" class="p2-wb${u.id===pf.week?" on":""}" data-w="${u.id}" aria-pressed="${u.id===pf.week}">${esc(u.name)}</button>`).join("")}</div></div>
  <div class="p2-cards">${ids.map(id=>{const g=GAMES[id];const b=best(id);const bt=g.bestText?g.bestText(b):"";return`<a class="p2-card ${g.cls||""}" href="#g/${id}"><span class="p2-ci" aria-hidden="true">${g.ico}</span><span class="p2-cx"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small><span class="p2-cb">${bt?"🏆 "+esc(bt):"尚未挑戰"}</span></span><span class="sl-go">›</span></a>`}).join("")}</div>
  <p class="sl-foot">每一題都來自課文的真實單字、句子與音檔｜答錯的單字會進「⚔️ 錯題復仇」</p>`;
 bindTabs(MAIN,curUid);FX().boxerInit(MAIN);
 MAIN.querySelectorAll(".p2-wb").forEach(b=>b.onclick=()=>{setPref("week",b.dataset.w);drawTab(tab,curUid)});
 const on=MAIN.querySelector(".p2-wb.on");if(on&&on.scrollIntoView)try{on.scrollIntoView({block:"nearest",inline:"center"})}catch(e){}}

/* ===== 遊戲外殼：開場 → 遊戲 → 結算 ===== */
function boxerHTML(cls){const f=FX();return f.boxerHTML?f.boxerHTML(cls):""}
function shell(g,inner){document.body.classList.add("sl-playing","p2-on");window.scrollTo(0,0);
 MAIN.innerHTML=`<div class="sl-play p2-g p2-${g.id}"><div class="sl-top"><button type="button" class="sl-x p2-back" aria-label="回到${TABS2[g.tab]}">‹</button><div class="sl-tt"><small>${TABS2[g.tab]}</small><b>${g.ico} ${esc(g.name)}</b></div></div><div class="p2-body" id="p2Body">${inner}</div></div>`;
 MAIN.querySelector(".p2-back").onclick=()=>{location.hash=g.tab};const f=FX();if(f.boxerInit)f.boxerInit(MAIN);return MAIN.querySelector("#p2Body")}
function intro(g){const pf=prefs();const b=best(g.id);const bt=g.bestText?g.bestText(b):"";
 const el=shell(g,`<div class="p2-intro">${boxerHTML("p2i")}<div class="p2-ii" aria-hidden="true">${g.ico}</div><h2>${esc(g.name)}</h2><p class="p2-idesc">${esc(g.desc)}</p>
  <ul class="p2-rules">${(g.rules||[]).map(r=>`<li>${esc(r)}</li>`).join("")}</ul>${g.introOpts?g.introOpts(pf):""}
  <div class="p2-imeta"><span>📚 ${esc(weekLabel(pf.week))}</span><span>🏆 ${bt?esc(bt):"尚未挑戰"}</span></div>
  <button type="button" class="sl-btn go p2-start" id="p2Start">開始遊戲 💥</button></div>`);
 if(g.bindIntro)g.bindIntro(el);
 el.querySelector("#p2Start").onclick=()=>{unlock();const btn=el.querySelector("#p2Start");btn.disabled=true;btn.textContent="🥊 西語拳王訓練營準備中…";
  data(prefs().week).then(D=>{if(!document.body.contains(btn))return;if(D.V.length<6){btn.disabled=false;btn.textContent="開始遊戲 💥";toast("這個單元素材不足，換成「全部單元」試試");return}start(g,D)})
  .catch(e=>{btn.disabled=false;btn.textContent="開始遊戲 💥";toast("資料載入失敗："+(e&&e.message||e))})}}
function start(g,D){const s=session(g);const el=shell(g,"");const c=ctx(s,g,D,el);try{g.start(c)}catch(e){console.error("[salon-p2]",g.id,e);el.innerHTML=`<div class="sl-load">遊戲載入失敗：${esc(e.message)}</div>`}}
function ctx(s,g,D,el){const f=FX();return{s,g,D,el,esc,shuf,nk,hasA,say,autoSay,sayIfIdle,auFor,promptAu,autoLater,tapSay,cancelAuto,stopAudio,toast,RM,makeQ,TYN,wrongV,wrongQ,key,words,prefs,setPref,
 boxer(k,ms){const b=el.querySelector(".sl-boxer .gm-bd");if(b&&f.boxerDo)f.boxerDo(k,ms,b)},
 bub(t,bad){const b=el.querySelector(".sl-boxer .sl-bub");if(!b)return;b.textContent=t;b.classList.toggle("bad",!!bad);b.classList.add("on");s.clear(b._t);b._t=s.after(1600,()=>b.classList.remove("on"))},
 boxerHTML,burst(e,n,set){if(f.burst&&e)f.burst(e,n,set)},floatXP(e,t){if(f.floatXP&&e)f.floatXP(e,t)},
 audioBar(k,l){return f.audioBar?f.audioBar(k,l):""},initBoxer(){if(f.boxerInit)f.boxerInit(el)},
 finish(o){finish(s,g,D,o)}}}
/* 結算：主要紀錄存 best、每局只發一次小獎勵 */
function finish(s,g,D,o){if(!s.alive||s.finished)return;cancelAuto();s.finished=true;s.noraf();s.T.forEach(clearTimeout);s.T.clear();s.I.forEach(clearInterval);s.I.clear();stopAudio();
 const r=saveBest(g.id,o.rec||{},o.spec||{score:"max"},o.bestSub);let bonus=0;
 if(!s.settled){s.settled=true;(s.pending||[]).forEach(gain);if(s.okN>=3){const isNew=E.claim("p2end|"+E.today()+"|"+g.id);bonus=gain({t:"story",uid:(D.wks.length===1?D.wks[0]:G.units().slice(-1)[0].id),isNew})}}
 const xp=Math.max(0,E.xpNow()-s.xp0);const fail=!!o.fail;
 const el=shell(g,`<div class="sl-result p2-res${fail?" fail":""}">${boxerHTML("res")}<b class="sl-ivb">西語拳王訓練營</b><h2>${esc(o.title||"🎉 遊戲結束")}</h2><p class="sl-rsub">${esc(o.sub||"")}</p>
  ${o.stars?`<div class="sl-rstars">${[1,2,3].map(i=>`<span class="${i<=o.stars?"on":""}" style="animation-delay:${i*.18}s">★</span>`).join("")}</div>`:""}
  <div class="p2-score"><small>${esc(o.scoreLabel||"本局分數")}</small><b>${esc(o.scoreText!=null?o.scoreText:o.score)}</b>${r.isBest?'<span class="p2-nb">🏆 新紀錄！</span>':""}</div>
  <div class="sl-rkpi">${(o.kpi||[]).map(k=>`<div><b>${esc(k[1])}</b><small>${esc(k[0])}</small></div>`).join("")}<div><b>+${xp}</b><small>本局 XP${bonus?"（含結算 "+bonus+"）":""}</small></div></div>
  <p class="p2-bestl">🏆 個人最佳：${esc(g.bestText?g.bestText(best(g.id)):"—")}</p>
  ${o.extra||""}
  <div class="sl-rbt"><button type="button" class="sl-btn go" id="p2Again">再玩一次</button><button type="button" class="sl-btn" id="p2Back">回到${TABS2[g.tab]}</button></div></div>`);
 el.querySelector("#p2Again").onclick=()=>{unlock();start(g,D)};el.querySelector("#p2Back").onclick=()=>{location.hash=g.tab};
 el.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say));
 const L=el.querySelector(".sl-boxer .gm-bd"),f=FX();
 if(!fail){s.after(300,()=>{f.boxerDo&&f.boxerDo(r.isBest?"big":"combo",1800,L)});s.after(250,()=>{f.burst&&f.burst(el.querySelector(".p2-score"),24,["🥊","💥","⭐","🏆","🔥"])})}else s.after(300,()=>{f.boxerDo&&f.boxerDo("hit",1000,L)})}

/* ===== 共用：MCQ 題卡渲染（60 秒挑戰、無限車輪戰用）===== */
function qHead(q){
 const title='<div class="p2-qt">'+TYN[q.kind]+'</div>';
 const listening=q.kind.startsWith("listen");
 const text=listening?"":q.kind==="order"||q.kind==="zh2en"?q.zh:q.kind==="missing"?q.shown+" ・ "+q.zh:q.text;
 return title+'<div class="p2-qw">'+esc(text)+'</div>'+((listening||["en2zh","trans"].includes(q.kind))?FX().audioBar(q.au):"");
}
/* onAns(ok,val)；回傳 {reveal()} */
function renderQ(box,q,onAns,opt){let done=false;box._tapped=null;
 if(q.kind==="order"){const seq=[];const assist=!!(opt&&opt.assist);let hintIdx=-1;
  box.innerHTML=`<div class="p2-q">${qHead(q)}<div class="sl-ans2 p2-oa"></div><div class="p2-chips">${q.chips.map((c,i)=>`<button type="button" class="sl-chip" data-i="${i}">${esc(c)}</button>`).join("")}</div><div class="p2-orow"><button type="button" class="sl-btn" data-act="undo">↶ 退一個</button>${assist?'<button type="button" class="sl-btn sl-hintb" data-act="hint">💡 提示</button>':""}<button type="button" class="sl-btn go" data-act="ok" disabled>確認 ✓</button></div>${assist?'<div class="sl-hintbar" hidden></div><div class="sl-passrow" hidden><button type="button" class="sl-btn sl-passb" data-act="pass">⏭️ 先跳過 / Pass（看答案）</button></div>':""}</div>`;
  const A=box.querySelector(".p2-oa"),okb=box.querySelector('[data-act="ok"]'),hintb=box.querySelector('[data-act="hint"]'),undob=box.querySelector('[data-act="undo"]'),bar=box.querySelector(".sl-hintbar"),passRow=box.querySelector(".sl-passrow"),passb=box.querySelector('[data-act="pass"]');
  const target=()=>String(q.ans).trim().split(/\s+/);
  const draw=()=>{A.innerHTML=seq.map((i,k)=>`<button type="button" class="sl-chip in${k===hintIdx?" hint-new":""}" data-k="${k}">${esc(q.chips[i])}</button>`).join("")||'<span class="sl-ph">點下面的單字，依序組成句子</span>';
   box.querySelectorAll(".p2-chips .sl-chip").forEach(b=>b.disabled=done||seq.indexOf(+b.dataset.i)>=0);okb.disabled=done||seq.length<q.chips.length;undob.disabled=done||!seq.length;if(hintb)hintb.disabled=done;if(passb)passb.disabled=done;
   A.querySelectorAll(".sl-chip").forEach(b=>b.onclick=()=>{if(done)return;seq.splice(+b.dataset.k,1);hintIdx=-1;draw()})};
  box.querySelectorAll(".p2-chips .sl-chip").forEach(b=>b.onclick=()=>{if(done||seq.indexOf(+b.dataset.i)>=0)return;unlock();tapSay(auFor(q.chips[+b.dataset.i],q));hintIdx=-1;seq.push(+b.dataset.i);draw()});
  undob.onclick=()=>{if(done)return;seq.pop();hintIdx=-1;draw()};
  okb.onclick=()=>{if(done||seq.length<q.chips.length)return;done=true;unlock();if(q.au)tapSay(q.au);const v=seq.map(i=>q.chips[i]).join(" ");const ok=E.norm(v)===E.norm(q.ans);A.classList.add(ok?"ok":"bad");box.querySelectorAll("button").forEach(b=>b.disabled=true);onAns(ok,v)};
  const api={};
  /* 提示：先把排錯的部分退回（保留從句首開始正確的那一段），再幫你放好下一個正確的字 */
  api.hint=()=>{if(done)return null;const T=target();let k=0;while(k<seq.length&&q.chips[seq[k]]===T[k])k++;const trimmed=seq.length-k;seq.length=k;
   if(k>=T.length){hintIdx=-1;draw();return {complete:true,trimmed}};/* 已排好但還沒按確認：不自動送出 */
   const need=T[k];const idx=q.chips.findIndex((c,i)=>c===need&&seq.indexOf(i)<0);
   if(idx<0){draw();return null}
   seq.push(idx);hintIdx=k;draw();unlock();tapSay(auFor(need,q));
   return {word:need,pos:k+1,total:T.length,trimmed,complete:seq.length>=T.length}};
  api.showPass=on=>{if(passRow)passRow.hidden=!on};
  api.setHintText=h=>{if(!bar)return;if(!h){bar.hidden=true;bar.innerHTML="";return}bar.hidden=false;bar.innerHTML=h};
  api.fill=()=>{const T=target(),used=[];seq.length=0;T.forEach(w=>{const i=q.chips.findIndex((c,j)=>c===w&&used.indexOf(j)<0);if(i>=0){used.push(i);seq.push(i)}});done=true;hintIdx=-1;draw();A.classList.remove("bad");A.classList.add("ok");box.querySelectorAll("button").forEach(b=>b.disabled=true);if(passRow)passRow.hidden=true;if(bar)bar.hidden=true};
  api.words=()=>seq.map(i=>q.chips[i]);
  /* 答錯後解鎖，保留使用者排的順序讓他修改再試 */
  api.unlock=()=>{done=false;A.classList.remove("bad");A.classList.remove("shake");void A.offsetWidth;A.classList.add("shake");draw()};
  if(hintb)hintb.onclick=()=>{if(done)return;unlock();opt.onHint&&opt.onHint(api.hint(),api)};
  if(passb)passb.onclick=()=>{unlock();opt.onPass&&opt.onPass(api)};
  draw();
  bindSay(box);autoLater(promptAu(q));return{api,reveal(){A.innerHTML=`<span class="p2-revans">${esc(q.ans)}</span>`}}}
 box.innerHTML=`<div class="p2-q">${qHead(q)}<div class="sl-opts p2-opts${q.long||q.opts.some(o=>String(o).length>16)?" long":""}">${q.opts.map((o,i)=>`<button type="button" class="sl-opt" data-i="${i}">${esc(o)}</button>`).join("")}</div></div>`;
 box.querySelectorAll(".sl-opt").forEach(b=>b.onclick=()=>{if(done)return;done=true;unlock();const v=q.opts[+b.dataset.i];const ok=v===q.ans;b.classList.add(ok?"right":"wrong");box.querySelectorAll(".sl-opt").forEach(x=>x.disabled=true);
  const ka=auFor(v,q);if(ka){tapSay(ka);box._tapped=ka}
  onAns(ok,v)});
 bindSay(box);autoLater(promptAu(q));
 return{reveal(){box.querySelectorAll(".sl-opt").forEach(b=>{if(q.opts[+b.dataset.i]===q.ans){b.classList.add("right");b.disabled=true}})}}}
function bindSay(root){root.querySelectorAll("[data-say]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();say(b.dataset.say,+(b.dataset.r||1));b.classList.remove("ping");void b.offsetWidth;b.classList.add("ping")}))}

/* ===== 路由 ===== */
function handles(h){return h==="arcade"||h==="scenario"||h.indexOf("g/")===0}
function route(h,main,curUid){MAIN=main;stop();
 if(h==="arcade"||h==="scenario"){setPref("tab",h);drawTab(h,curUid);return}
 const id=h.slice(2),g=GAMES[id];if(!Object.hasOwn(GAMES,id)){drawTab("arcade",curUid);return}intro(g)}
function prefTab(){return prefs().tab}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&CUR&&CUR.onHide)try{CUR.onHide()}catch(e){}});
pruneClaims();

window.SalonP2={reg,route,handles,stop,tabsHTML,bindTabs,prefTab,prefs,setPref,best,saveBest,data,games:()=>GAMES,renderQ,bindSay,cur:()=>CUR,
 util:{trainingPool,shortCloze,esc,shuf,nk,hasA,say,autoSay,stopAudio,toast,RM,makeQ,TYN,wrongV,wrongQ,key,words,auFor,promptAu,autoLater,tapSay,cancelAuto,sayIfIdle}};
})();
