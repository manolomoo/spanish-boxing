(function(){
"use strict";
const E=window.SalonEngine,G=window.SalonGen;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const hasA=k=>!!(k&&window.UNIT_C&&window.UNIT_C[k]);
const unlock=()=>{try{window.TTS&&TTS.unlock()}catch(e){}};
const stopAudio=()=>{try{TTS.cancel()}catch(e){}};
const RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let main,run,orderR=null;

/* ===== 提示、特效與拳手 ===== */
function toast(m){let t=$("slToast");if(!t){t=document.createElement("div");t.id="slToast";t.className="sl-toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=m;t.classList.remove("on");void t.offsetWidth;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("on"),2200)}
function burst(el,n,set){if(!el||RM())return;const r=el.getBoundingClientRect();const box=document.createElement("div");box.className="sl-burst";box.style.left=(r.left+r.width/2)+"px";box.style.top=(r.top+r.height/2)+"px";
 const S=set||["💥","🥊","⭐","🔥","💥"];for(let i=0;i<(n||14);i++){const s=document.createElement("span");s.textContent=S[i%S.length];const a=Math.random()*Math.PI*2,d=50+Math.random()*90;s.style.setProperty("--dx",Math.cos(a)*d+"px");s.style.setProperty("--dy",Math.sin(a)*d-30+"px");s.style.animationDelay=Math.random()*.12+"s";box.appendChild(s)}
 document.body.appendChild(box);setTimeout(()=>box.remove(),1300)}
function floatXP(el,txt){if(!el)return;const r=el.getBoundingClientRect();const f=document.createElement("div");f.className="sl-fxp";f.textContent=txt;f.style.left=(r.left+r.width/2)+"px";f.style.top=(r.top+12)+"px";document.body.appendChild(f);setTimeout(()=>f.remove(),1500)}
const XS=[50,76,50,24],GAP=126,TOP=64;
function renderMap(p){const d=E.ld(),st=E.states(p,d),pc=E.pct(p,d),cr=E.crowned(p,d),r=E.getResume();
 const pts=st.map((x,i)=>({x:XS[i%4],y:TOP+i*GAP}));const H=TOP*2+(st.length-1)*GAP+30;
 const path=pts.map((q,i)=>{if(!i)return`M${q.x} ${q.y}`;const a=pts[i-1],m=(a.y+q.y)/2;return`C${a.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`}).join(" ");
 let ci=st.findIndex(x=>x.s==="current");const lastDone=st.map(x=>x.s==="done"||x.s==="opened").lastIndexOf(true);if(ci<0)ci=lastDone>=0?lastDone:0;
 const prog=pts.slice(0,ci+1).map((q,i,a)=>{if(!i)return`M${q.x} ${q.y}`;const b=a[i-1],m=(b.y+q.y)/2;return`C${b.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`}).join(" ");
 const nodes=st.map((x,i)=>{const n=x.n,q=pts[i];let ico,cls="sl-node ty-"+n.type+" st-"+x.s,extra="";
  if(n.type==="chest"){ico=x.s==="opened"?"💥":x.s==="ready"?"🎁":"🎁"}else if(n.type==="hidden"){ico=x.s==="opened"?"🏅":x.s==="ready"?"🥊":"❔"}
  else{ico=x.s==="locked"?"🔒":n.type==="boss"?"🏆":n.ico;if(x.c)extra=`<span class="sl-stars">${"★".repeat(x.c.stars)}${"☆".repeat(3-x.c.stars)}${x.c.perfect?" 🥊":""}</span>`}
  const resumeHere=r&&r.articleKey===p.ak&&r.stageId===n.id;
  return`<button type="button" class="${cls}" style="left:${q.x}%;top:${q.y}px" data-i="${i}" aria-label="${esc(n.title)}（${{done:"已通過",current:"目前關卡",open:"可挑戰",locked:"未解鎖",ready:"可開啟",opened:"已開啟"}[x.s]}）">
   <span class="sl-nc">${ico}</span><span class="sl-nl">${esc(n.title)}</span>${extra}${resumeHere?'<span class="sl-rs">續玩</span>':""}</button>`}).join("");
 const lq=pts[ci],side=lq.x>=50?-1:1;
 main.innerHTML=`<div class="sl-maphd ${p.theme.cls}"><a class="sl-back2" href="#map">‹ 大廳</a><div class="sl-mx"><span class="sl-ivb">${p.theme.ico} ${esc(p.theme.name)}</span><h2>${esc(p.title)}</h2>
  <div class="sl-mm"><span class="sl-pb"><i style="width:${pc}%"></i></span><span>${pc}%</span>${cr?'<span class="sl-crownb">🏆 已精通</span>':'<span class="sl-crownb off">🏆 擊敗 BOSS 解鎖冠軍腰帶</span>'}</div></div></div>
  ${r&&r.articleKey===p.ak?`<button type="button" class="sl-resbar" id="slMapRes">▶ 繼續「${r.boss?"擂台 BOSS":esc(r.stageTitle)}」第 ${r.qIndex+1} / ${r.questions.length} 題</button>`:""}
  <div class="sl-map" style="height:${H}px"><svg class="sl-path" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" class="base"/><path d="${prog}" class="gold"/></svg>
  ${nodes}<div class="sl-mapboxer" style="left:calc(${lq.x}% + ${side*58}px);top:${lq.y-44}px">${boxerHTML("map")}</div></div>
  <p class="sl-foot">${esc(p.tag||"")}｜題目全部來自本單元的單字、句子與文法</p>`;
 boxerInit(main);
 if($("slMapRes"))$("slMapRes").onclick=()=>resumeRun();
 main.querySelectorAll(".sl-node").forEach(b=>b.onclick=()=>{const x=st[+b.dataset.i];nodeTap(p,x,b)});
 const cur=main.querySelector(".sl-node.st-current")||main.querySelector(".sl-node.st-ready");if(cur&&cur.scrollIntoView&&window.scrollY<10&&ci>1)setTimeout(()=>{if(!cur.isConnected)return;try{cur.scrollIntoView({block:"center",behavior:RM()?"auto":"smooth"})}catch(e){}},120)}
const P=SalonP2;
function boxerHTML(cls){
 return `<div class="sl-boxer ${cls}"><button class="gm-bd sway" aria-label="向拳手打招呼">
 <svg viewBox="0 0 100 130" aria-hidden="true">
 <ellipse cx="50" cy="123" rx="38" ry="5" fill="#09112644"/>
 <g stroke="#101c34" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <path fill="#e99a60" d="M34 92h35l6 24H58l-8-18-9 18H24z"/>
 <path fill="#14213d" d="M23 109h19v12H12q0-9 11-12m35 0h19q11 3 11 12H58z"/>
 <path fill="#fff" d="M28 82V64q21-14 44 0v18z"/>
 <path fill="#1b2a4a" d="M29 78h42l5 23H55l-5-8-5 8H24z"/>
 <rect x="28" y="77" width="44" height="10" rx="3" fill="#f5b301"/>
 <circle cx="50" cy="82" r="7" fill="#ffdd73"/>
 <path fill="#d7263d" d="M19 45V30C19-4 81-4 81 30v15L68 61H32z"/>
 <path fill="#ffd093" d="M26 31Q50 24 74 31v14a24 21 0 0 1-48 0z"/>
 <path fill="#f5b301" stroke="none" d="M50 8l3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1z"/>
 <path d="M34 36l9 3m14 0 9-3M40 43v3m20-3v3"/>
 <path class="smile" d="M44 53q6 7 12 0" fill="none"/>
 ${[false,true].map(right=>`<g transform="${right?"translate(100 0) scale(-1 1)":""}"><g class="glove ${right?"lead":"rear"}">
 <rect x="11" y="65" width="21" height="14" rx="4" fill="#fff"/>
 <path fill="#d7263d" d="M9 67Q-2 44 17 42q14-2 14 12c9-4 10 11 0 14z"/>
 <path stroke="#ff9481" d="M10 54q0-6 8-6" fill="none"/></g></g>`).join("")}
 </g></svg></button><span class="sl-bub"></span></div>`;
}
function boxerDo(k,ms=1200,b=main.querySelector(".gm-bd")){
 if(!b)return;
 clearTimeout(b.timer);b.className="gm-bd";void b.offsetWidth;
 b.classList.add(k==="big"?"combo":k);
 b.timer=setTimeout(()=>b.className="gm-bd sway",ms);
}
function boxerInit(root){root.querySelectorAll(".gm-bd").forEach(b=>b.onclick=()=>{boxerDo("cheer",900,b);burst(b);})}
function audioBar(k){
 return hasA(k)?'<div class="sl-au">'+["🔊 正常","🐢 慢速 0.75x","🔁 重播"].map((t,i)=>`<button data-say="${esc(k)}" data-r="${i===1?.75:1}">${t}</button>`).join("")+"</div>":"";
}
function hub(){
 const d=E.ld(),plans=G.units().map(u=>G.plan(u.n)),r=E.getResume();
 main.innerHTML=P.tabsHTML("map")+`<section class="sl-hero">${boxerHTML("hero")}<div class="sl-hx"><div class="sl-hk">西語拳王訓練營</div><div class="sl-ht">挑戰八座擂台</div><div class="sl-hs">從暖身到冠軍戰，贏下八條冠軍腰帶。</div><div class="sl-chips"><span>🏆 ${E.crownCount(d)} / 8</span><span>闖關進度 ${Math.round(plans.reduce((a,p)=>a+E.pct(p,d),0)/8)}%</span></div></div></section>
 <div class="sl-quick">${r?`<button class="sl-qb resume"><span class="i">▶</span><span class="x"><b>繼續上次挑戰</b>單元 ${r.n} ・ ${r.boss?"擂台 BOSS":esc(r.stageTitle)} ・ 第 ${r.qIndex+1} 題</span></button>`:""}
 <button class="sl-qb rev"><span class="i">⚔️</span><b>錯題復仇 (${E.wrongList().length})</b></button></div>
 <div class="sl-weeks">${plans.map(p=>`<a class="sl-wk" href="#a/${p.n}"><b>單元 ${p.n}</b><small>${E.pct(p,d)}%</small><i style="width:${E.pct(p,d)}%"></i></a>`).join("")}</div>
 <div class="sl-invs">${plans.map(p=>`<a class="sl-inv ${E.crowned(p,d)?"crowned":""}" href="#a/${p.n}"><span class="sl-ivi">${p.title.split(" ")[0]}</span><span class="sl-ivx"><span class="sl-ivb">擂台挑戰書 ・ 單元 ${p.n}</span><b>${p.title.split(" ")[1]}</b><small>${p.stages} 關 ・ ${E.pct(p,d)}% ${E.crowned(p,d)?"🏆":""}</small><span class="sl-pb"><i style="width:${E.pct(p,d)}%"></i></span></span><span class="sl-go">›</span></a>`).join("")}</div>`;
 P.bindTabs(main);boxerInit(main);
 main.querySelector(".rev").onclick=revenge;
 if(r)main.querySelector(".resume").onclick=resumeRun;
}
function nodeTap(p,{s,n},b){
 if(s==="locked"||s==="opened")return toast(s==="locked"?"先通過上一關吧！":"已領取寶箱");
 if(n.type==="chest"){
  E.setChest(p.ak,n.id);const xp=E.awardOnce(p.ak+n.id,p.uid);
  burst(b);toast("🎁 寶箱 +"+xp+" XP");return renderMap(p);
 }
 const r=E.getResume();
 if(r&&r.articleKey===p.ak&&r.stageId===n.id)return resumeRun();
 E.noteTotal(p);
 start({articleKey:p.ak,n:p.n,stageId:n.id,stageTitle:n.title,boss:n.type==="boss",questions:G.generate(p,n)});
}
function start(o){
 unlock();run={qIndex:0,tries:0,combo:0,miss:0,xp:0,...o};save();play();
}
function save(){if(!run.review)E.saveResume(run)}
function upgradeQ(q){
 if(!q||q.kind!=="order"||!G.isReorderEligible||G.isReorderEligible(q.it||q.en))return q;
 try{
  const D=G.pool(q.uid||"all"),it=q.it||{uid:q.uid||"all",w:q.en,zh:q.zh,au:q.au};
  return G.question(D,"trans",it)||G.question(D,"listen_sentence",it)||q;
 }catch(e){return q}
}
function resumeRun(){const r=E.getResume();if(r){if(Array.isArray(r.questions))r.questions=r.questions.map(upgradeQ);start(r)}else route()}
function revenge(){if(location.hash==="#revenge")route();else location.hash="revenge"}
function play(){
 P.util.cancelAuto();stopAudio();document.body.classList.add("sl-playing");scrollTo(0,0);
 const r=run,q=r.questions[r.qIndex];
 main.innerHTML=`<div class="sl-play ${r.boss?"boss":""}"><div class="sl-top"><button class="sl-x" aria-label="返回">‹</button><div class="sl-tt"><small>${r.review?"錯題復仇":"單元 "+r.n}</small><b>${r.boss?"擂台 BOSS":esc(r.stageTitle)}</b></div></div>
 ${r.boss?'<div class="sl-bossban">🏆 冠軍魔王 ・ '+"❤️".repeat(Math.max(0,3-r.miss))+'</div>':""}
 <div class="p2-hud"><b>第 ${r.qIndex+1} / ${r.questions.length} 題</b><span class="p2-chip">🔥 ${r.combo} 連擊</span>${boxerHTML("p2")}</div>
 <span class="sl-pb"><i style="width:${100*r.qIndex/r.questions.length}%"></i></span>
 <div class="sl-card" id="task"></div><div id="feedback" aria-live="polite"></div></div>`;
 main.querySelector(".sl-x").onclick=()=>go(r.review?"map":"a/"+r.n);
 boxerInit(main);
 if(q.kind==="pairs")pairs(q);
 else if(q.kind==="order")orderR=P.renderQ($("task"),q,answer,{assist:true,onHint:orderHint,onPass:orderPass});
 else P.renderQ($("task"),q,answer);
 if(q.kind==="order"&&orderR&&orderR.api){
  orderR.api.showPass(r.tries>=2);
  if(r.hintMsg)orderR.api.setHintText(r.hintMsg);
 }
 if(r.tries){
  const clue=q.kind==="order"?orderClue(q,r.tries):r.tries>=3?"正解・"+q.ans:hint(q,r.tries);
  $("feedback").innerHTML=`<div class="p2-fb bad on">💡 ${esc(clue)}${r.tries>=3?detail(q):q.kind==="missing"?audioBar(q.au):""}</div>`;
  P.bindSay($("feedback"));
  $("feedback").scrollIntoView({block:"nearest"});
  if(r.tries>=2&&q.opts)[...main.querySelectorAll(".sl-opt")].filter(b=>b.textContent!==q.ans).slice(0,r.tries>=3?4:Math.min(2,q.opts.length-2)).forEach(b=>b.disabled=true);
  boxerDo("hit");
 }
}
function pairs(q){
 const box=$("task");
 box.innerHTML='<b>西中配對 ・ 點選相對應的兩張卡</b><div class="p2-mgrid">'+[[0,1,2],q.right].map((arr,j)=>'<div class="p2-mcol">'+arr.map(i=>`<button class="p2-glove" data-side="${j}" data-id="${i}">${esc(q.pairs[i][j?"zh":"w"])}</button>`).join("")+'</div>').join("")+'</div>';
 let a,left=3;
 box.querySelectorAll("button").forEach(b=>b.onclick=()=>{
  unlock();if(b.dataset.side==="0")P.util.tapSay(q.pairs[+b.dataset.id].au);
  if(!a||a.dataset.side===b.dataset.side){a?.classList.remove("sel");a=b;b.classList.add("sel");return}
  if(a.dataset.id!==b.dataset.id)return answer(false);
  a.disabled=b.disabled=true;a.classList.add("gone");b.classList.add("gone");a=null;
  if(!--left)answer(true);
 });
}
/* ===== v38：句子重組的提示／跳過 ===== */
function orderClue(q,tries){
 const T=String(q.ans).trim().split(/\s+/);
 if(tries<=1)return "還沒對喔～可以再試一次，或點「💡 提示」幫你排下一個字！（已試 1 次）句首是「"+T[0]+"」。";
 return "還沒對喔～已試 "+tries+" 次。可以繼續用「💡 提示」一字一字排，或按「⏭️ 先跳過 / Pass」看答案和解釋。";
}
function orderHint(info,api){
 const r=run,q=r&&r.questions[r.qIndex];if(!q||!info)return;
 try{E.hintUsedInc()}catch(e){}
 let msg;
 if(info.complete&&!info.word)msg="💡 已經全部排好了，按「確認 ✓」送出看看！";
 else{
  msg="💡 提示：已幫你放好第 "+info.pos+" 個字「"+esc(info.word)+"」"+(info.trimmed?"（排錯的字已退回）":"");
  const c=window.SalonExplain&&SalonExplain.chunkAt(q.en,info.pos-1);
  if(c&&c.chunk&&c.chunk[1])msg+="<br>這一段「"+esc(c.chunk[0])+"」＝"+esc(c.chunk[1]);
  if(info.complete)msg+="<br>句子排好了，按「確認 ✓」送出。";
 }
 api.setHintText(msg);
 const bar=document.querySelector("#task .sl-hintbar");if(bar&&bar.scrollIntoView)bar.scrollIntoView({block:"nearest"});
}
function orderPass(api){
 const r=run;if(!r)return;const q=r.questions[r.qIndex];if(!q||q.kind!=="order")return;
 const clean=!r.tries;
 if(clean){E.record(q,false);E.awardAnswer(q,false);r.combo=0;r.miss++}
 if(!r.review&&r.tries<3)E.wrongAdd(q);
 if(r.review)E.wrongResolve(r.keys[r.qIndex],false);
 if(api&&api.fill)api.fill();
 r.tries=0;r.hintMsg=null;r.qIndex++;
 const last=r.qIndex===r.questions.length||r.boss&&r.miss>=3;
 if(last)settle(r);else save();
 $("task").inert=true;
 $("feedback").innerHTML=`<div class="p2-fb info on"><b>⏭️ 已跳過這題，先看懂再繼續！</b>${detail(q)}<button class="sl-btn go" id="next">${last?"查看成績":"下一題 →"}</button></div>`;
 P.bindSay($("feedback"));$("next").onclick=()=>last?result(r):play();
 if(q.au&&hasA(q.au))P.util.autoSay(q.au);
 $("feedback").scrollIntoView({block:"nearest"});
}
function hint(q,step){
 if(q.pairs)return step===1?"先找出「"+q.en+"」的中文。":"第一對是 "+q.en+" ＝ "+q.zh;
 if(q.chips)return "句首是「"+q.ans.split(/\s+/).slice(0,step).join(" ")+"」";
 if(step===2)return "已排除兩個選項，再試一次！";
 if(q.kind==="missing")return "聽聽發音，留意母音和重音。";
 if(q.kind==="grammar")return "先看主詞「"+q.text.split(" + ")[0]+"」，再選符合人稱的變化。";
 if(q.kind==="cloze")return "留意上下文，核對人稱、陰陽性與單複數。";
 return "提示・答案開頭是「"+q.ans.slice(0,1)+"」";
}
function detail(q){
 if(q.pairs)return q.pairs.map(x=>"<p>"+esc(x.w)+" ・ "+esc(x.zh)+"</p>"+audioBar(x.au)).join("");
 const isSen=["order","trans","listen_sentence"].includes(q.kind);
 const note=q.kind==="missing"?"缺少的字母是「"+esc(q.ans)+"」。":isSen&&window.SalonExplain?SalonExplain.html(q.en,q.zh):q.chips?"句子從「"+esc(q.en.split(" ")[0])+"」開始，照順序排下去。":"";
 return `<p>${esc(q.en)} ・ ${esc(q.zh)}</p>${note}${q.it.o?"<p>"+esc(q.text)+" → "+esc(q.ans)+"</p>":""}${audioBar(q.au)}`}
function answer(ok){
 const r=run,q=r.questions[r.qIndex],clean=!r.tries;
 let xp=0;
 if(clean){
  E.record(q,ok);xp=E.awardAnswer(q,ok).xp;r.xp+=xp;
  if(!ok){r.combo=0;r.miss++;floatXP($("task"),"+"+xp+" XP")}
 }
 if(!ok){
  if(++r.tries===3&&!r.review)E.wrongAdd(q);
  save();
  if(q.kind==="order"&&orderR&&orderR.api){
   orderR.api.unlock();
   orderR.api.showPass(r.tries>=2);
   $("feedback").innerHTML=`<div class="p2-fb bad on">💡 ${esc(orderClue(q,r.tries))}</div>`;
   $("feedback").scrollIntoView({block:"nearest"});boxerDo("hit");
   return;
  }
  const tk=$("task")&&$("task")._tapped;if($("task"))$("task")._tapped=null;
  if(tk){setTimeout(()=>{if(run===r&&r.questions[r.qIndex]===q&&$("task")&&document.body.classList.contains("sl-playing"))play()},Math.min(2600,700+tk.split(/\s+/).length*380))}
  else play();
  return;
 }
 if(r.review)E.wrongResolve(r.keys[r.qIndex],clean);
 if(clean)r.combo++;
 r.tries=0;r.hintMsg=null;r.qIndex++;
 const last=r.qIndex===r.questions.length||r.boss&&r.miss>=3;
 if(last)settle(r);else save();
 $("task").inert=true;
 $("feedback").innerHTML=`<div class="p2-fb ok on"><b>💥 答對了！ 🔥 ${r.combo} 連擊</b>${detail(q)}<button class="sl-btn go" id="next">${last?"查看成績":"下一題 →"}</button></div>`;
 P.bindSay($("feedback"));$("next").onclick=()=>last?result(r):play();
 if(q.au&&hasA(q.au)&&!P.util.promptAu(q)&&!$("task")._tapped)P.util.autoSay(q.au);
 $("feedback").scrollIntoView({block:"nearest"});boxerDo(r.combo>1?"combo":"cheer");burst($("feedback"));if(xp)floatXP($("feedback"),"+"+xp+" XP");
}
function settle(r){
 r.failed=r.boss&&r.miss>=3;r.stars=r.failed?0:Math.max(1,3-r.miss);
 if(r.review)return;
 E.clearResume();
 if(!r.failed){
  E.clearStage(r.articleKey,r.stageId,{stars:r.stars,perfect:!r.miss,acc:1-r.miss/r.questions.length});
  r.xp+=E.awardOnce("stage|"+r.articleKey+"|"+r.stageId,r.articleKey);
 }
}
function result(r){
 scrollTo(0,0);
 main.innerHTML=`<div class="sl-result ${r.boss&&!r.failed?"crown":""}">${boxerHTML("res")}<b class="sl-ivb">西語拳王訓練營</b><h2>${r.failed?"再挑戰一次吧！":r.review?"復仇練習完成":r.boss?"🏆 單元精通":"挑戰成功"}</h2><div class="sl-rstars"><span class="on">${"★".repeat(r.stars)}</span>${"☆".repeat(3-r.stars)}</div><p>${!r.miss?"🥊 完美通關 ・ ":""}首次答對 ${r.qIndex-r.miss} / ${r.qIndex} ・ +${r.xp} XP</p><div class="sl-rbt"><button class="sl-btn" id="back">回到地圖</button>${r.review||r.boss&&!r.failed?"":'<button class="sl-btn go" id="advance">'+(r.failed?"再挑戰":"挑戰下一關 →")+'</button>'}</div></div>`;
 boxerInit(main);boxerDo(r.failed?"hit":"combo",2000);
 $("back").onclick=()=>go(r.review?"map":"a/"+r.n);
 if($("advance"))$("advance").onclick=()=>{
  const p=G.plan(r.n),x=E.states(p).find(x=>x.n.id===(r.failed?"boss":r.stageId+1===p.stages?"boss":r.stageId+1));
  nodeTap(p,x);
 };
}
function go(h){if(location.hash==="#"+h)route();else location.hash=h}
function route(){
 P.stop();P.util.cancelAuto();stopAudio();document.body.classList.remove("sl-playing","p2-on");scrollTo(0,0);
 const h=location.hash.slice(1)||P.prefTab();
 if(P.handles(h))return P.route(h,main);
 if(h==="revenge"){
  const items=E.wrongList().slice(0,8);
  if(items.length)return start({review:true,stageTitle:"錯題復仇",questions:items.map(x=>upgradeQ(x.q)),keys:items.map(x=>x.key)});
  toast("目前沒有待複習的錯題");return go("map");
 }
 P.setPref("tab","map");
 if(/^a\/[0-7]$/.test(h))return renderMap(G.plan(+h.slice(2)));
 hub();
}
window.SalonUI={route,fx:{boxerHTML,boxerInit,boxerDo,burst,floatXP,toast,audioBar}};
main=$("slMain");RPG.page();
$("slRevH").onclick=revenge;
function mute(){ $("slMute").textContent=E.muted()?"🔕":"🔔";$("slMute").setAttribute("aria-pressed",E.muted()) }
$("slMute").onclick=()=>{E.setMute(!E.muted());mute();if(E.muted()){P.util.cancelAuto();stopAudio()}toast(E.muted()?"已關閉自動播放，可點喇叭重聽":"已開啟自動播放")};mute();
addEventListener("hashchange",route);route();
})();
