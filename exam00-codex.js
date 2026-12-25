(() => {
'use strict';
const {grammar:[noun,verb,looks,steps],parts,qs}=window.EXAM00;
const $=s=>document.querySelector(s);
const join=(list,fn)=>list.map(fn).join('');
const hear=(key,label=key)=>`<button class="hear" data-say="${key}">🔊 ${label}</button>`;
const example=([key,zh])=>`<div class="example">${hear(key)}<div>${zh}</div></div>`;
const svg=(w,h,art)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><g stroke="#14213d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="#ffcf52">${art}</g></svg>`;
const apple=`<path fill="#dd354b" d="M0 0C-26-12-20 32-5 28Q0 26 5 28C20 32 26-12 0 0Z"/><path fill="#69c798" d="M0 0Q0-14 13-11Q11-1 0 0Z"/><path stroke="white" d="M-10 6l-1 5"/>`;
const distance=svg(330,148,`
<rect width="330" height="148" rx="14" stroke="none" fill="#fff3cc"/>
<path fill="#dfedff" stroke="none" d="M209 0H316Q330 0 330 14V134Q330 148 316 148H168Z"/>
<path d="M9 105H320M78 92H127M159 84L270 56" stroke-dasharray="4 5"/>
<path d="M45 76L29 101H15M50 77L65 101H79" stroke-width="10" fill="none"/>
<path d="M30 49Q43 39 58 51L62 81H26Z" fill="#326bca"/>
<path d="M55 55L83 60" stroke-width="11"/>
<circle cx="45" cy="33" r="19" fill="#ffbf86"/>
<path fill="#14213d" d="M26 39Q15 13 39 12L59 14Q57 27 38 24L34 36Z"/>
<circle cx="54" cy="33" r="1"/><path d="M51 41h5"/>
<g fill="#d7263d"><path d="M77 51Q101 38 103 55Q105 70 78 67Z"/><circle cx="26" cy="54" r="13"/></g>
<g transform="translate(142 69)">${apple}</g><g transform="translate(278 34) scale(.73)">${apple}</g>
<g stroke="none" fill="#14213d" font-size="18" font-weight="bold" text-anchor="middle"><text x="91" y="132">近距離・這邊</text><text x="253" y="132">中距離・那邊</text></g>`);
const chain=svg(330,102,join([['Esta','manzana','roja'],['Esos','perros','negros']],(row,i)=>
 join(row,(word,j)=>`<g transform="translate(${[2,102,240][j]} ${i*51+3})" data-say="${j===1?qs[i].full:word}">
 <rect width="${j===1?111:86}" height="40" rx="9" fill="${['#daebff','#ffdf86','#ffd5de'][j]}"/>
 <text x="${j===1?55:43}" y="27" text-anchor="middle" font-size="19" font-weight="bold" stroke="none" fill="#14213d">${word}</text>
 ${j<2?`<path transform="translate(${j?111:86} 20)" d="M-3-6H5V-11L16 0 5 11V6H-3" />`:''}</g>`)));
const icons=[
 '<rect x="20" y="12" width="80" height="54" rx="8"/><circle cx="42" cy="33" r="9" fill="white"/><path d="M28 55Q42 31 56 55Z" fill="#3271c9"/><path d="M66 29h23M66 41h17M66 53h12"/>',
 '<path fill="#ef5162" d="M48 71Q-6 12 48 7Q102 12 48 71Z"/><circle cx="48" cy="31" r="11" fill="white"/><path fill="white" d="M84 44V16a7 7 0 0 1 14 0V44a13 13 0 1 1-14 0Z"/><path stroke="#d7263d" stroke-width="6" d="M91 28v27"/>'
];
const legs=(x,y)=>`<path stroke-width="8" d="M${x} ${y}V68h-6M${x+17} ${y}V68h6"/><path fill="#3686de" d="M${x-7} ${y-22}h31l3 24H${x+11}l-3-7-3 7H${x-10}Z"/>`;
const person=(x,y)=>`<circle cx="${x}" cy="${y}" r="9"/><path stroke-width="5" d="M${x-6} 54v15m12-15v15"/><path fill="#ef5162" d="M${x-7} ${y+11}h14L${x+15} 58h-30Z"/>`;
const art=[
 '<path fill="#8594a5" d="M31 33L29 5L45 19Q60 14 75 19L91 5L89 33Q118 78 60 75Q2 78 31 33Z"/><ellipse cx="60" cy="57" rx="28" ry="17" fill="#fff5d5"/><path d="M43 52l5-4 5 4m10 0 5-4 5 4M57 33h6"/><path stroke-width="5" d="M44 29h1m30 0h1"/>',
 '<circle cx="60" cy="28" r="22" fill="white"/><path d="M40 17Q24 2 61 3T80 17Z" fill="#3274cb"/><path d="M52 24v4m16-4v4M35 34Q60 29 85 34Q60 54 35 34Z"/><path fill="#2874dc" d="M22 73Q24 32 60 57Q96 32 98 73Z"/><path fill="#e83945" d="M46 48l28 14V48L46 62Z"/>',
 legs(33,51)+legs(85,29),person(35,13)+person(85,29),
 '<path fill="#ffbf86" d="M24 67V44Q6 9 45 8Q68 8 68 32L110 38Q118 46 105 47H68Q68 66 45 61V70Z"/><circle cx="55" cy="26" r="3" fill="#14213d"/><path d="M54 52h9"/>',
 '<path fill="#d7263d" d="M44 11Q60 30 76 11L108 27 96 45 83 39V73H37V39L24 45 12 27Z"/><path fill="#3473c4" d="M41 14h8v34h22V14h8v34h4v25H37V48h4Z"/><circle cx="45" cy="51" r="4"/><circle cx="75" cy="51" r="4"/>'
];
const faces=[
 ['龍貓圓滾滾','gordo'],['唐老鴨穿藍衣','azul','ropa azul'],
 ['短腿和長腿','cortas','piernas cortas','larga','larga'],
 ['高和矮','alta','alta','baja','baja'],['長鼻子','larga','nariz larga'],['瑪利歐穿紅衣','roja','camiseta roja']
];
const lesson=(n,title,body)=>`<article><h2><span>圖解 ${n}</span> ${title}</h2>${body}</article>`;
const conj=verb.conj;
$('#gram').innerHTML=lesson(1,'這個，還是那個？',`
<p>先看東西離你多遠，再看名詞的性別和數量。點 🔊 就能聽發音。</p>
<div class="split"><div>${distance}<p>近的用 ${hear('Este')}，稍遠的用 ${hear('Ese')}。這兩個都是陽性單數。</p></div>
<div class="matrix"><b>數量</b><b class="blue">陽性</b><b class="pink">陰性</b>
${join([0,2],i=>`<b>${i?'複數<br>多個':'單數<br>1 個'}</b>`+join([i,i+1],j=>`<div>${hear(noun.say[j],'近 '+noun.say[j])}${hear(noun.say[j+4],'遠 '+noun.say[j+4])}</div>`))}</div></div>
<b>單數指「這個／那個」，複數指「這些／那些」。</b>`)
+lesson(2,'性數一致，三個詞一起變',`
<p>從中間的名詞開始看。左邊的指示詞、右邊的形容詞，都要跟它配合。</p>
<div class="split"><div><div class="legend"><b class="blue">指示詞</b><b class="gold">名詞</b><b class="pink">形容詞</b></div>${chain}</div>
<div>${join(noun.examples.slice(0,2),example)}</div></div>
<p>名詞以 -o 結尾多半是陽性，-a 多半是陰性。母音後通常加 -s 變複數，子音後通常加 -es。</p>
<p>形容詞如 ${hear('rojo')} 會跟著變成 ${hear('roja')}。像 ${hear('verde')} 這樣以 -e 結尾的形容詞，陰陽同形，複數用 ${hear('verdes')}。</p>
<aside><b>容易看錯的名詞</b><div>${hear('la flor')} 花是陰性　${hear('el tomate')} 番茄是陽性　${hear('la hoja')} 葉子是陰性</div>
${hear('El agua está fría.','el agua fría')} 水是陰性，單數前用 el，形容詞仍用 fría。</aside>`)
+lesson(3,'描述特質，還是當下狀態？',`
<div class="split">${join(['SER｜身分、國籍、特質','ESTAR｜位置、姿勢、狀態'],(title,i)=>`<div class="compare ${i?'pink':'blue'}">${svg(120,80,icons[i])}<h3>${title}</h3>${i?'也能搭配 -ndo，表示正在做的事。':'想像一張身分證，介紹你是誰、有哪些特質。'}${join(verb.examples.slice(i*3,i*3+3),example)}</div>`)}</div>
<h3>找到主詞，聽對應的動詞變化</h3>
<div class="verbs">${join(conj.head.slice(1),(head,i)=>`<div><b data-say="${conj.rows[0][i+1]}">${head.replace('<br>',' ')}</b>${join(conj.rows,r=>`<div><span data-say="${r[i+1]}">${r[0].split(' ')[0]}</span>${hear(r[i+1])}</div>`)}</div>`)}</div>
<aside>主詞小抄<br>${hear(qs[21].full,'Lin y yo')} ＝ nosotros（我們）<br>${hear(qs[10].full,'Tu personaje')} ＝ él / ella（你的角色），不是 tú（你）。</aside>`)
+lesson(4,'《猜猜我是誰》看外貌',`
<div class="faces">${join(faces,([zh,key,label,k2,l2],i)=>`<div><div data-say="${qs[14+i].full}">${svg(120,80,art[i])}<b>${zh}</b></div>${hear(key,label)}${k2?hear(k2,l2):''}</div>`)}</div>
<details><summary>展開外貌和身體單字卡</summary>${join(looks.vocab,([k,z])=>hear(k,k+' '+z))}</details>`)
+`<div class="steps">${join(steps.steps,([h,t])=>`<div><b>${h}</b><br>${t}</div>`)}</div>`;

// 每題只補上閱讀線索，題幹、答案和錄音都取自共用資料。
const clues=[
 '陰性單數','陽性複數','陰性複數','陽性單數','陽性複數','陰性單數','陰性複數',
 '特質用 SER｜擁有用 TENER','姿勢用 ESTAR','主詞 Nosotros｜國籍用 SER',
 '角色是第三人稱單數','正在做用 ESTAR｜第三人稱複數','主詞 Yo｜想要','本質用 SER',
 '體型｜陽性單數','衣服顏色｜陰陽同形','腿不長｜陰性複數','不矮就是高｜陰性單數',
 '鼻子是陰性單數','上衣是陰性單數','陽性單數','包含我就是我們','今天的狀態用 ESTAR','陽性複數｜動詞也用複數'
];
const options=b=>b.o==='bank'?parts[2].bank:b.o;
const state=new Map();
let wrongOnly=false;
function explain(q,s){
 const answers=q.b[0].pair||q.b.map(b=>b.a);
 const words=q.full.match(/[\p{L}]+|[^\p{L}]+/gu);
 // 每題的主詞或名詞在完整句中的位置，從 0 開始。
 const focus=[1,1,1,1,1,1,1,0,1,0,1,1,0,1,0,4,9,6,3,1,1,2,1,1][q.n-1];
 let index=-1;
 const marked=join(words,w=>{
   if(!/\p{L}/u.test(w))return w;
   index++;
   const color=index===focus?'gold':answers.includes(w)?(q.p===2||q.n===22||q.n===23||w==='duermen'?'blue':'pink'):'';
   return `<span class="${color}" data-say="${UNIT_C[w]?w:q.full}">${w}</span>`;
 });
 return `<div class="feedback"><strong>${s.ok?'✅ 答對了！':'❌ 再看一次線索'}</strong>
 ${s.ok?'':`<div>你的答案　${s.pick.join(' / ')}<br>正確答案　${answers.join(' / ')}</div>`}
 <div>${join(clues[q.n-1].split('｜'),c=>`<b class="pill">${c}</b>`)}</div>
 <div class="sentence" lang="es">${marked}</div>
 <div><b class="gold">關鍵詞</b> → ${marked.includes('class="pink"')?'<b class="pink">指示詞或形容詞</b>':''} ${marked.includes('class="blue"')?'<b class="blue">動詞</b>':''}</div>
 <p>${q.ex}</p><b>意思</b>　${q.zh}
 ${q.note?`<aside>${q.note}</aside>`:''}
 <div>${hear(q.full,'再聽一次')}<button data-say="${q.full}" data-rate="0.75">🐢 慢速 0.75x</button></div></div>`;
}
function render(q){
 const s=state.get(q.n);
 const pair=q.b[0].pair;
 const values=pair?(s.pick[0]||'').split(' / '):s.pick;
 const sentence=q.t.replace(/ \([^)]*\/[^)]*\)/g,'').replace(/\{(\d)\}/g,(_,i)=>
   `<u>${values[i]||['①','②'][i]}</u>`);
 const card=$('#q'+q.n);
 card.innerHTML=`<div class="sentence"><b>${q.n}.</b> ${sentence}</div>`+
 join(q.b,(b,i)=>`<div class="choices">${pair?'一組填兩格':q.b.length>1?['①','②'][i]:''} ${b.lab||''}
 ${join(options(b),(o,j)=>{
   const picked=s.pick[i]===o;
   const status=s.done&&o===b.a?'right':picked?s.done?'miss':'selected':'';
   return `<button class="cx-opt ${status}" data-q="${q.n}" data-b="${i}" data-o="${o}" aria-pressed="${picked}">${b.abc?'abc'[j]+') ':''}${o}${status==='right'?' ✓':status==='miss'?' ✗':''}</button>`;
 })}</div>`)+(s.done?explain(q,s):'');
 // 沒有獨立錄音的詞，改用整句示範。
 const walker=document.createTreeWalker(card,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
   if(node.parentElement.closest('button,[data-say]'))continue;
   const bits=node.data.split(/([\p{Script=Latin}]+)/gu);
   if(bits.length===1)continue;
   node.replaceWith(...bits.map((w,i)=>{
     if(i%2===0)return w;
     const el=document.createElement('span');
     /* 作答前只念有自己錄音的單字，避免念出完整答案；作答後才可念完整句子 */
     if(UNIT_C[w])el.dataset.say=w;
     else if(s.done){el.dataset.say=q.full;el.title='聽完整句子'}
     el.textContent=w;
     return el;
   }));
 }
}
function update(){
 const done=[...state.values()].filter(s=>s.done);
 const score=done.filter(s=>s.ok).length;
 $('#score').textContent=`已答 ${done.length} / ${qs.length} 題 · 答對 ${score} 題`;
 $('#all').setAttribute('aria-pressed',!wrongOnly);
 $('#wrong').setAttribute('aria-pressed',wrongOnly);
 $('#result').textContent=(done.length===qs.length?`完成了！成績 ${score} / ${qs.length}（${Math.round(score*100/qs.length)} 分）　`:'')+
   (wrongOnly&&done.length===score?'目前沒有答錯的題目。':'');
 for(const q of qs){
   const s=state.get(q.n);
   $('#q'+q.n).hidden=wrongOnly&&(!s.done||s.ok);
 }
 document.querySelectorAll('.part').forEach(p=>p.hidden=!p.querySelector('article:not([hidden])'));
 mark();
}
function reset(){
 wrongOnly=false;
 $('#papers').innerHTML=join(parts,p=>`<div class="part"><h3>${p.title}</h3><b>${p.zh}</b>　${p.ins}
 ${p.bank?`<aside>字庫　${join(p.bank,k=>hear(k))}<div>${p.bankNote}</div></aside>`:''}
 ${join(qs.filter(q=>q.p===p.n),q=>`<article id="q${q.n}"></article>`)}</div>`);
 for(const q of qs){
   state.set(q.n,{pick:q.b.map(()=>null)});
   render(q);
 }
 update();
}
async function play(key,rate=1,then){
 if(!Object.hasOwn(UNIT_C,key))return;
 TTS.unlock();
 const duration=await TTS.play(key,rate);
 if(duration!==null&&then&&Object.hasOwn(UNIT_C,then))TTS.play(then,1);
}
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-say],.cx-opt');
 if(!el)return;
 const {say,rate,q:n,b,o}=el.dataset;
 if(say)return play(say,Number(rate)||1);
 const q=qs.find(item=>item.n===Number(n)),s=state.get(q.n);
 const key=o.split(' / ')[0];
 if(s.done)return play(q.full);
 s.pick[b]=o;
 s.done=s.pick.every(Boolean);
 s.ok=s.done&&q.b.every((blank,i)=>blank.a===s.pick[i]);
 /* 還沒選完：念剛點的選項；完成一題：直接念完整句子 */
 if(s.done)play(q.full);else play(key);
 render(q);
 update();
});
function mark(){
 const top=$('nav').offsetHeight;
 document.documentElement.style.setProperty('--jump',top+10+'px');
 const quiz=$('#quiz').getBoundingClientRect().top<=top+20||wrongOnly&&window.scrollY+innerHeight>=document.documentElement.scrollHeight-2;
 document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('current',quiz===(a.hash==='#quiz')));
}
for(const id of ['all','wrong','reset']){
 $('#'+id).onclick=()=>{
   if(id==='reset'){TTS.cancel();reset();}
   else{wrongOnly=id==='wrong';update();}
   $('#quiz').scrollIntoView();
 };
}
addEventListener('scroll',mark,{passive:true});
addEventListener('resize',mark);
reset();
})();
