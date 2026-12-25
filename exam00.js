/* 總複習考 0｜EXAMEN DE ESPAÑOL - 0：上半部規則文法教學、下半部 24 題互動考題（選完答案立刻批改、念完整句子、顯示繁中講解）。
   語音一律走 speech.js 的 TTS.play（預錄 mp3，對照表 window.UNIT_C 由 exam00-audio.js 提供），不使用合成語音。 */
(function(){
const E=window.EXAM00,$=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ABC=["a","b","c","d"];
function say(t,rate){try{TTS.unlock()}catch(e){}return TTS.play(t,rate||1)}
const playBtn=(t,cls)=>'<button type="button" class="'+(cls||"pl")+'" data-say="'+esc(t)+'" aria-label="播放 '+esc(t)+'">🔊</button>';

/* ---------- 文法教學 ---------- */
function line(es,zh){return '<div class="ex-line">'+playBtn(es)+'<div class="tx"><div class="es" data-say="'+esc(es)+'">'+esc(es)+'</div><div class="zh">'+esc(zh)+'</div></div></div>'}
function renderGrammar(){
 const out=['<h2 class="ex-h" id="gram">📖 規則文法教學（先讀懂規則再寫題）</h2>'];
 E.grammar.forEach(g=>{
  let h='<article class="ex-card" id="'+g.id+'"><h3>'+esc(g.title)+'</h3>';
  if(g.lead)h+='<p>'+g.lead+'</p>';
  if(g.table){h+='<div class="ex-tw"><table class="ex-tb"><thead><tr>'+g.table.head.map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+
   g.table.rows.map(r=>'<tr>'+r.map((c,i)=>i?'<td><button type="button" class="ex-say" data-say="'+esc(c)+'">'+esc(c)+'</button></td>':'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}
  if(g.conj){[[0,1,2,3],[0,4,5]].forEach(cols=>{h+='<div class="ex-tw"><table class="ex-tb ex-conj"><thead><tr>'+cols.map(k=>'<th>'+g.conj.head[k]+'</th>').join("")+'</tr></thead><tbody>'+
   g.conj.rows.map(r=>'<tr>'+cols.map(k=>k?'<td><button type="button" class="ex-say" data-say="'+esc(r[k])+'">'+esc(r[k])+'</button></td>':'<td>'+esc(r[k])+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'})}
  (g.blocks||[]).forEach(b=>{
   h+='<div class="ex-sub">'+esc(b.h)+'</div>';
   if(b.items)h+='<ul class="ex-list">'+b.items.map(x=>'<li>'+x+'</li>').join("")+'</ul>';
   if(b.chips)h+='<div class="ex-chips">'+b.chips.map(c=>'<button type="button" class="ex-chip" data-say="'+esc(c[0])+'"><b>'+esc(c[0])+'</b><small>'+esc(c[1])+'</small></button>').join("")+'</div>';
  });
  if(g.vocab)h+='<div class="ex-chips">'+g.vocab.map(c=>'<button type="button" class="ex-chip" data-say="'+esc(c[0])+'"><b>'+esc(c[0])+'</b><small>'+esc(c[1])+'</small></button>').join("")+'</div>';
  if(g.steps)h+='<div class="ex-steps">'+g.steps.map(s=>'<div class="ex-step"><b class="n">'+esc(s[0])+'</b>'+s[1]+'</div>').join("")+'</div>';
  if(g.examples)h+='<div class="ex-sub">例句（點 🔊 聽）</div><div class="ex-ex">'+g.examples.map(e=>line(e[0],e[1])).join("")+'</div>';
  out.push(h+'</article>');
 });
 out.push('<a class="ex-go" href="#quiz">✍️ 讀完了！往下做 24 題考題 ↓</a>');
 $("#grammar").innerHTML=out.join("");
}

/* ---------- 考題 ---------- */
const optsOf=b=>b.o==="bank"?E.parts[2].bank:b.o;
const state={};E.qs.forEach(q=>state[q.n]={pick:q.b.map(()=>null),done:false,ok:false});
let filter="all";
function sentence(q,st){
 let k=0;
 return esc(q.t).replace(/\{(\d)\}/g,(m,i)=>{
  i=+i;const pair=!!q.b[0].pair;const b=pair?q.b[0]:q.b[i],p=pair?st.pick[0]:st.pick[i];
  let txt=p==null?"＿＿＿":esc(p),cls="ex-blank"+(p!=null?" filled":"");
  if(st.done){const good=p===b.a;cls+=" good";if(!good){cls=cls.replace(" good"," wrong");txt=esc(p)+' → '+esc(b.a)}else txt=esc(p)}
  if(b&&b.pair){txt=p==null?"＿＿＿":esc(b.pair[i]);if(st.done){const good=p===b.a;cls="ex-blank filled "+(good?"good":"wrong");txt=good?esc(b.pair[i]):esc(p?p.split(" / ")[i]:"＿＿＿")+" → "+esc(b.pair[i])}}
  const tag=q.b.length>1&&!(b&&b.pair)?'<small>'+(i+1)+'</small>':"";
  return '<span class="'+cls+'" data-b="'+i+'">'+tag+txt+'</span>';
 });
}
function optLabel(b,o,j){return (b.abc?'<span class="ab">'+ABC[j]+')</span>':"")+esc(o)}
function renderQ(q){
 const st=state[q.n];
 let h='<div class="ex-qn"><span>第 '+q.n+' 題</span><span class="res">'+(st.done?(st.ok?"✅ 答對了！":"❌ 再看看講解"):(q.b.length>1&&!q.b[0].pair?"兩個空格都選好就批改":""))+'</span></div>';
 h+='<div class="ex-sent">'+sentence(q,st)+'</div>';
 q.b.forEach((b,i)=>{
  const o=optsOf(b);
  if(q.b.length>1)h+='<div class="ex-bg">';
  if(q.b.length>1)h+='<div class="ex-bl">空格 '+(i+1)+(b.lab?"（"+esc(b.lab)+"）":"")+'</div>';
  h+='<div class="ex-opts" data-b="'+i+'">'+o.map((x,j)=>{
   let c="ex-opt";const p=st.pick[i];
   if(!st.done&&p===x)c+=" sel";
   if(st.done){if(x===b.a)c+=" ans";else if(p===x)c+=" miss"}
   return '<button type="button" class="'+c+'" data-q="'+q.n+'" data-b="'+i+'" data-o="'+esc(x)+'"'+(st.done?' aria-disabled="true"':"")+(p===x?' aria-pressed="true"':'')+'>'+optLabel(b,x,j)+'</button>'}).join("")+'</div>';
  if(q.b.length>1)h+='</div>';
 });
 if(st.done){
  h+='<div class="ex-after"><div class="ex-full"><span class="es">'+esc(q.full)+'</span><button type="button" class="ex-ab" data-say="'+esc(q.full)+'">🔊 再聽一次</button><button type="button" class="ex-ab" data-say="'+esc(q.full)+'" data-rate="0.75">🐢 慢速</button></div>'+
   '<div class="ex-explain"><div class="hd">📘 講解</div>'+(st.ok?"":'<div>你的答案：'+st.pick.map(esc).join("、")+'　✔ 正確答案：<b>'+q.b.map(b=>esc(b.a)).join("、")+'</b></div>')+'<div>'+q.ex+'</div><div class="tz">意思：'+esc(q.zh)+'</div>'+
   (q.note?'<div class="note">'+esc(q.note)+'</div>':"")+'</div></div>';
 }
 const el=$("#q"+q.n);el.innerHTML=h;el.className="ex-q"+(st.done?(st.ok?" ok done":" bad done"):"");
}
function renderAll(){
 const out=['<h2 class="ex-h" id="quiz">✍️ 互動考題（全部 24 題）</h2>'];
 let cur=0;
 E.qs.forEach(q=>{
  if(q.p!==cur){cur=q.p;const p=E.parts[cur-1];
   out.push('<div class="ex-part" data-part="'+cur+'"><b>'+esc(p.title)+'</b><span>'+esc(p.zh)+'</span><small>'+esc(p.ins)+'</small></div>');
   if(p.bank)out.push('<div class="ex-bank" data-part="3"><span class="ex-bl">字庫：</span>'+p.bank.map(w=>'<button type="button" class="bk-w" data-say="'+esc(w)+'">'+esc(w)+' 🔊</button>').join("")+'</div><div class="ex-hint" data-part="3">'+esc(p.bankNote)+'。點字庫的字可以聽發音。</div>');
  }
  out.push('<div class="ex-q" id="q'+q.n+'" data-q="'+q.n+'" data-part="'+q.p+'"></div>');
 });
 out.push('<div class="ex-empty" id="empty" hidden>目前沒有錯題 🎉</div><div class="ex-final" id="final" hidden></div>');
 $("#quizbox").innerHTML=out.join("");
 E.qs.forEach(renderQ);updateScore();applyFilter();
}
function updateScore(){
 const done=E.qs.filter(q=>state[q.n].done).length,ok=E.qs.filter(q=>state[q.n].done&&state[q.n].ok).length;
 $("#score").innerHTML='已答 <b>'+done+'</b> / 24 題 · 答對 <b>'+ok+'</b> 題';
 const f=$("#final");
 if(done===24){f.hidden=false;f.textContent=(ok===24?"🏆 滿分！24 題全部答對，太強了！":"🥊 完成！答對 "+ok+" / 24 題"+(ok>=20?"，很棒！":"，看看錯題的講解，再按「重新作答」挑戰一次！"))}
 else f.hidden=true;
}
function applyFilter(){
 let shown=0;
 E.qs.forEach(q=>{const st=state[q.n];const show=filter==="all"||(st.done&&!st.ok);$("#q"+q.n).hidden=!show;if(show)shown++});
 document.querySelectorAll("[data-part]").forEach(el=>{
  if(el.classList.contains("ex-q"))return;
  const p=el.dataset.part;const any=E.qs.some(q=>String(q.p)===p&&!$("#q"+q.n).hidden);el.hidden=!any});
 $("#empty").hidden=!(filter==="wrong"&&shown===0);
 $("#fAll").classList.toggle("on",filter==="all");$("#fWrong").classList.toggle("on",filter==="wrong");
}
function choose(btn){
 const n=+btn.dataset.q,i=+btn.dataset.b,o=btn.dataset.o,q=E.qs.find(x=>x.n===n),st=state[n];
 if(st.done){say(q.full);return}
 st.pick[i]=o;
 const b=q.b[i];
 if(st.pick.every(x=>x!=null)){
  st.done=true;st.ok=q.b.every((bb,k)=>st.pick[k]===bb.a);
  renderQ(q);updateScore();say(q.full);
 }else{
  renderQ(q);
  /* 還沒選完：先念剛點的選項（兩個空格的配對題不會走到這裡） */
  say(o.split(" / ")[0]);
 }
}
function reset(){
 E.qs.forEach(q=>state[q.n]={pick:q.b.map(()=>null),done:false,ok:false});
 filter="all";try{TTS.cancel()}catch(e){}
 E.qs.forEach(renderQ);updateScore();applyFilter();
 $("#quiz").scrollIntoView({behavior:"instant",block:"start"});
}

renderGrammar();renderAll();
document.addEventListener("click",e=>{
 const s=e.target.closest("[data-say]");
 if(s){say(s.dataset.say,s.dataset.rate?+s.dataset.rate:1);return}
 const o=e.target.closest(".ex-opt");
 if(o){choose(o);return}
});
$("#reset").addEventListener("click",reset);
$("#fAll").addEventListener("click",()=>{filter="all";applyFilter()});
$("#fWrong").addEventListener("click",()=>{filter="wrong";applyFilter()});
/* 上方分頁：捲到文法／考題，並標示目前位置 */
const tabs=[...document.querySelectorAll(".ex-tabs a")];
function mark(){const q=$("#quiz").getBoundingClientRect().top;const on=q<160?1:0;tabs.forEach((a,i)=>a.classList.toggle("on",i===on))}
window.addEventListener("scroll",mark,{passive:true});mark();
tabs.forEach(a=>a.addEventListener("click",ev=>{ev.preventDefault();const t=$(a.getAttribute("href"));t.scrollIntoView({behavior:"instant",block:"start"});history.replaceState(null,"",a.getAttribute("href"));setTimeout(mark,50)}));
if(location.hash==="#quiz")setTimeout(()=>{$("#quiz").scrollIntoView({behavior:"instant",block:"start"});mark()},0);
window.EXAM_STATE=state;
})();
