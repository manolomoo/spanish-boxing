'use strict';
const data = window.VN_DATA;
window.UNIT_C = Object.assign({}, data.aud || {});
const main = document.querySelector('main');
const key = 'esBoxerVnCodex1';
const save = {unit:7, xp:0, combo:0, streak:0, cards:{}, wrong:{}};
try { Object.assign(save, JSON.parse(localStorage.getItem(key))); } catch {}
function persist() {
  try { localStorage.setItem(key, JSON.stringify(save)); } catch {}
}
function day(offset=0) {
  const d=new Date();
  d.setDate(d.getDate()+offset);
  return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
}
const intervals=[1,3,7,14,30];
const cast=[
 ['nadia','莉娜','社團學姊','窗邊的位子替妳留著呢。趁夕陽還沒落下，一起讀點西語吧！','把今天的單字，寫進我們的筆記吧。','嗯，這個音念起來很美呢。','沒關係，我陪妳再讀一次。'],
 ['yuki','小雪','聽力搭檔','風把窗簾吹起來了……閉上眼，仔細聽。','連尾音都聽見了呢。','把速度放慢一點，試試看？'],
 ['reina','玲奈','學生會長','鐘響之前，讓我看看妳的實力吧。','漂亮。這一題算妳贏。','別急，留意一下人稱和字尾。'],
 ['misaki','美咲','同班好友','操場還亮著呢，來比比誰先答完！','好快！我可要追上妳囉。','差一點點！再來一回吧。']
];
const modes=[
 ['單字','西中互譯','單字教室',0,'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 6v15'],
 ['聽力','聽音選義','聽力教室',1,'M3 15v-3a9 9 0 0 1 18 0v3 M3 13h4v7H5q-2 0-2-2z M21 13h-4v7h2q2 0 2-2z'],
 ['動詞變位','人稱練習','文法教室',2,'M4 18l1-5L16 2l5 5-11 11-6 1z M13 5l5 5 M4 22h16'],
 ['句子填空','補全句子','圖書室',3,'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h3'],
 ['配對消消樂','四組配對','中庭',3,'M3 3h7v7H3z M14 14h7v7h-7z M3 14h7v7H3z M17 2l5 5-5 5-5-5z'],
 ['錯題急救室','重新練習','保健室',0,'M3 7h18v14H3z M9 7V4h6v3 M9 14h6 M12 11v6'],
 ['魔王戰・玲奈會長','綜合挑戰','學生會室',2,'M4 17L2 6l6 5 4-8 4 8 6-5-2 11z M5 21h14'],
 ['記憶曲線複習','今日到期','夕陽西語社',0,'M3 10a9 9 0 1 1 2 8 M3 4v6h6 M12 7v6l4 2']
];
function icon(i) {
 return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+modes[i][4]+'"/></svg>';
}
for(let i=0;i<22;i++){
 const petal=document.createElement('i');
 petal.style.cssText=`left:${(i*37)%100}%;top:${(i*61)%100}%;rotate:${i*47}deg;animation-delay:-${i}s`;
 document.querySelector('.sky').append(petal);
}
function shuffle(arr) {
 const a=[...arr];
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
const items={};
function add(id,type,x,extra={}) {
 items[id]={...x,...extra,id,type};
}
data.voc.forEach((x,i)=>{
 add('v'+i,0,x);
 add('l'+i,1,x);
});
data.verb.forEach((v,i)=>v.forms.forEach((f,j)=>{
 add('f'+i+'-'+j,2,f,{u:v.u,us:v.us,q:v.inf+'  ·  '+f.p,a:f.f,o:v.forms.map(t=>t.f)});
}));
data.quiz.forEach((x,i)=>add('q'+i,3,x));
data.sen.forEach((x,i)=>{
 if(data.quiz.some(q=>q.u===x.u)) return;
 const a=x.es.match(/[a-záéíóúñü]+/gi)?.sort((a,b)=>b.length-a.length)[0];
 if(a) add('s'+i,3,x,{q:x.es.replace(a,'___'),a,o:data.sen.flatMap(s=>s.es.match(/[a-záéíóúñü]+/gi)||[])});
});
const all=Object.values(items);
function inUnit(x){return save.unit===-1||x.u===save.unit||x.us?.includes(save.unit)}
function due(){
 return Object.keys(save.cards).filter(id=>items[id]&&save.cards[id].due<=day())
 .sort((a,b)=>save.cards[a].due-save.cards[b].due);
}
function errors(){return Object.keys(save.wrong).filter(id=>items[id]&&inUnit(items[id]))}
let game;
function stats(){
 const hearts=Math.min(5,1+Math.floor(save.xp/100));
 return `<div class="stats"><span aria-label="羈絆 ${hearts}">♥${'♥'.repeat(hearts-1)}${'♡'.repeat(5-hearts)}</span><b>${save.xp} XP</b><b>🔥 ${save.combo} <small>COMBO</small></b><b>連續 ${save.streak} 天</b></div>`;
}
function place(s){return `<span class="place">☀　放學後・${s}</span>`}
function girl(i,line,state='normal'){
 const [id,name,role]=cast[i];
 return `<aside><div class="portrait"><img src="vn-img/${id}-${i===0?state:'normal'}.jpg" alt="${name}"></div>
 <div class="dialog frame"><strong>${name}</strong><small>${role}</small><p>${line}</p></div></aside>`;
}
function home(){
 TTS.cancel();
 game=null;
 main.className='home';
 const count=due().length;
 const verbs=all.some(x=>x.type===2&&inUnit(x));
 function card(i){
  const [name,desc]=modes[i];
  const sub=i===5?errors().length+' 題待複習':i===7?'今日到期 '+count+' 題':i===2&&!verbs?'本單元無變位':desc;
  return `<button data-mode="${i}" class="mode m${i}" ${(i===5&&!errors().length)||(i===7&&!count)||(i===2&&!verbs)?'disabled':''}><em>${icon(i)}</em><span>${name}<small>${sub}</small></span><b>${i===7&&!count?'✓':'›'}</b></button>`;
 }
 main.innerHTML=`<nav>${place('夕陽西語社')}<div><a href="./index.html">回課程首頁</a>　│　<a href="./vn.html">切換原版</a></div></nav>
 <header><div><h1>放學後的西語社</h1><div class="edition">同級生2 風格・Codex 版</div></div>${stats()}</header>
 <div class="columns">${girl(0,cast[0][3])}
 <section><label>今日課程<select aria-label="選擇單元">${[...data.units].reverse().map(u=>`<option value="${u.n}">單元 ${u.n}${u.n===7?' 最新':''} ・ ${u.name}</option>`).join('')}<option value="-1">全部單元</option></select></label>
 <div class="menu">${[7,0,1,2,3,4,5,6].map(card).join('')}</div></section></div>`;
 const select=main.querySelector('select');
 select.value=save.unit;
 select.onchange=()=>{save.unit=Number(select.value);persist();home()};
}
function distinct(arr){
 const result=[];
 for(const x of shuffle(arr)){
  if(!result.some(y=>x.zh===y.zh||x.es===y.es)) result.push(x);
 }
 return result;
}
function start(mode){
 const pool=all.filter(inUnit);
 let list;
 if(mode===7) list=due().slice(0,10).map(id=>items[id]);
 else if(mode===5) list=shuffle(errors()).slice(0,10).map(id=>items[id]);
 else if(mode===6) list=shuffle([0,1,2,3].flatMap(t=>shuffle(pool.filter(x=>x.type===t)).slice(0,2)));
 else list=distinctOrShuffle(pool.filter(x=>x.type===mode||(mode===4&&x.type===0)),mode);
 if(!list.length) return home();
 game={mode,queue:list.map(x=>({x})),total:list.length,done:0,miss:0,xp:save.xp,person:modes[mode][3]};
 if(mode===4) Object.assign(game,{left:list,right:shuffle(list),matched:new Set()});
 next();
}
function distinctOrShuffle(pool,mode){
 return mode===4?distinct(pool).slice(0,4):shuffle(pool).slice(0,8);
}
function next(){
 TTS.cancel();
 const g=game;
 if(!g.queue.length||g.done===g.total) return result();
 g.feedback=null;
 g.pick=null;
 const entry=g.queue[0], x=entry.x;
 if(!entry.options&&g.mode!==4){
  const reverse=x.type===0&&Math.random()<.5;
  const field=reverse?'es':'zh';
  entry.prompt=x.type===1?'聽錄音，選出中文意思':x.type===0?x[reverse?'zh':'es']:x.q.replace(/_{3,}/g,'___');
  entry.answer=x.type<2?x[field]:x.a;
  const candidates=x.o||all.filter(y=>y.type===0&&y.u===x.u&&y.es!==x.es&&y.zh!==x.zh).map(y=>y[field]);
  entry.options=shuffle([entry.answer,...shuffle([...new Set(candidates)].filter(a=>a!==entry.answer)).slice(0,3)]);
 }
 render();
 if(x.type===1&&g.mode!==4) play(1);
}
function play(rate){
 TTS.cancel();
 TTS.play(game.queue[0].x.say,rate).catch(()=>{});
}
function record(x,ok,retry){
 const g=game;
 if(save.last!==day()){
  save.streak=save.last===day(-1)?save.streak+1:1;
  save.last=day();
 }
 if(ok){
  save.xp+=10;save.combo++;g.done++;
  delete save.wrong[x.id];
 }else{
  g.miss++;save.combo=0;save.wrong[x.id]=true;
 }
 let card=save.cards[x.id];
 if(!card||!ok||g.mode===7){
  const level=ok&&card&&g.mode===7&&!retry?Math.min(4,card.level+1):0;
  card=save.cards[x.id]={level,due:day(intervals[level])};
 }
 persist();
 return card;
}
function answer(skip){
 const g=game,e=g.queue[0];
 const ok=!skip&&e.options[g.pick]===e.answer;
 const card=record(e.x,ok,e.retry);
 if(!ok) g.queue.push({...e,retry:true});
 g.feedback={ok,card};
 render();
}
function pair(side,index){
 const g=game,x=g[side][index];
 if(g.matched.has(x.id)) return;
 if(!g.pick||g.pick.side===side){
  g.pick={side,x};g.feedback=null;
 }else{
  const ok=g.pick.x===x;
  const target=side==='left'?x:g.pick.x;
  const card=record(target,ok,false);
  if(ok) g.matched.add(x.id);
  g.feedback={ok,card};g.pick=null;
  g.queue[0]={x:target,answer:target.zh};
 }
 render();
}
function audio(){
 return '<button data-rate="1" aria-label="正常速度">🔊</button><button data-rate=".72" aria-label="慢速">🐢</button>';
}
function render(){
 const g=game,e=g.queue[0],f=g.feedback,match=g.mode===4;
 const actor=cast[g.person],line=actor[actor.length-(f?f.ok?2:1:3)];
 const progress=g.mode===6?`<div class="hp">HP <progress max="${g.total}" value="${g.total-g.done}"></progress></div>`:`<b>${Math.min(g.done+(!f||!f.ok?1:0),g.total)} / ${g.total}</b>`;
 const heading=e.retry?'🔁 剛剛答錯・再挑戰一次':modes[g.mode][0];
 const options=match?['left','right'].map(side=>'<div>'+g[side].map((x,i)=>`<button data-side="${side}" data-index="${i}" class="${g.pick?.x===x&&g.pick.side===side?'chosen':''}" ${g.matched.has(x.id)?'disabled':''}>${side==='left'?x.es:x.zh}</button>`).join('')+'</div>').join(''):
 e.options.map((a,i)=>`<button data-option="${i}" class="${f&&a===e.answer?'correct':g.pick===i?f?'incorrect':'chosen':''}" ${f?'disabled':''}><small>${'ABCD'[i]}</small>${a}</button>`).join('');
 let info='';
 if(f){
  const d=f.card.due;
  info=`<div class="notice" role="status"><b>${f.ok?'答對了！ +10 XP':'答案：'+e.answer}</b><small>下次複習：${Math.floor(d/100)%100}/${d%100}${g.mode===7?'（'+intervals[f.card.level]+' 天後）':''}</small></div>`;
 }
 main.className='stage';
 main.innerHTML=`<nav><button data-home>‹ 返回</button>${place(modes[g.mode][2])}${stats()}</nav>
 <div class="columns">${girl(g.person,line,f?f.ok?'happy':'worry':'normal')}
 <section class="question frame"><div class="progress"><span>${heading}</span>${progress}</div>
 <div class="prompt">${match?'找出相對應的詞義':f&&e.x.type===1?e.x.es:e.prompt}${!match&&e.x.type===1&&!f?'<div>'+audio()+'</div>':''}</div>
 <div class="options ${match?'match':''}">${options}</div>
 <footer>${info}${f?audio():''}${match?g.done===g.total?'<button class="primary" data-next>結算</button>':!f?'<button data-reset>重新選擇</button>':'':f?'<button class="primary" data-next>繼續 ›</button>':`<button data-skip>跳過</button><button class="primary" data-check ${g.pick===null?'disabled':''}>檢查答案</button>`}</footer>
 </section></div>`;
 fit();
}
function fit(){
 for(const el of main.querySelectorAll('.prompt,.options button,.notice,.dialog p')){
  el.style.fontSize='';
  let size=parseFloat(getComputedStyle(el).fontSize);
  while(size>10&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)) el.style.fontSize=--size+'px';
 }
}
function result(){
 const g=game;
 main.className='home result';
 main.innerHTML=`<nav>${place(modes[g.mode][2])}${stats()}</nav><div class="columns">${girl(g.person,'今天的練習結束了。明天放學後，還在這裡見吧！','happy')}<section class="frame"><div>✦　${modes[g.mode][0]}　✦</div><h1>${g.mode===6?'挑戰成功':'今日練習完成'}</h1><p>完成 ${g.done} 題　・　失誤 ${g.miss} 次</p><strong>＋${save.xp-g.xp} XP</strong><button class="primary" data-home>回到西語社</button></section></div>`;
}
document.addEventListener('click',()=>TTS.unlock(),{once:true,capture:true});
main.onclick=event=>{
 const btn=event.target.closest('button');
 if(!btn||btn.disabled)return;
 const d=btn.dataset;
 if('home'in d)home();
 else if('mode'in d)start(+d.mode);
 else if('rate'in d)play(+d.rate);
 else if('side'in d)pair(d.side,+d.index);
 else if('reset'in d){game.pick=null;render()}
 else if('option'in d){game.pick=+d.option;render()}
 else if('check'in d||'skip'in d)answer('skip'in d);
 else if('next'in d){game.queue.shift();next()}
};
window.addEventListener('resize',fit);
home();
