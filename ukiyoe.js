(()=>{
const $=s=>document.querySelector(s),panel=$('aside'),stage=$('section');
const modules={
 w6:['遠近繪卷','遠近舞台',W6.lab.ej],w4:['動作繪卷','動作劇場',W4.quiz],
 w5:['浮世繪染坊','變色染坊',W5.quiz],w7:['猜猜我是誰','猜猜我是誰',W7.lab.ej],exam:['浮世繪道場','總複習考',EXAM00.qs]
};
const subjects='perro niño teléfono profesor fruta niña verdura profesora esto eso'.split(' '),
dyes='niño niña manzana tomate sombrero flor silla libro pelota reloj gato perro'.split(' '),
names=Object.fromEntries('perro 狗狗 niño 男孩 teléfono 電話 profesor 男老師 fruta 水果 niña 女孩 verdura 蔬菜 profesora 女老師 esto 神秘寶箱 eso 想法燈籠 manzana 蘋果 tomate 番茄 sombrero 帽子 flor 花 silla 椅子 libro 書 pelota 球 reloj 時鐘 gato 貓咪'.match(/\S+ \S+/g).map(a=>a.split(' ')));
const colors='rojo azul verde amarillo blanco negro naranja rosa'.split(' '),paints='c83e37 32639b 438366 efb335 fffdf1 34313a e58434 ef95ad'.split(' ').map(x=>'#'+x),
traits='grande pequeño alto bajo gordo delgado'.split(' '),verbs='caminando leyendo jugando vistiendo hablando mirando viendo haciendo cogiendo'.split(' '),
pronouns=['Yo','Tú','Él・Ella','Nosotros','Ellos'],aux=['Yo estoy','Tú estás','Él está','Nosotros estamos','Ellos están'],photos=W4.groups[2].cards;
let mod='w6',tab='lab',subject=0,far=0,multi=0,paint=0,trait=-1,verb=0,person=0,photo=-1,page=0,secret,alive,asked,reply,won,queue,index,chosen,graded,score,clips=[],generation=0;
let errors=[];
try{errors=JSON.parse(localStorage.getItem('ukiyoe-errors')||'[]')}catch{}
const btn=(key,v,label,on=false,cls='')=>`<button data-k="${key}" data-v="${v}" class="${cls} ${on?'on':''}" aria-pressed="${!!on}">${label}</button>`;
const grid=(cols,s,c='')=>`<div class="grid ${c}" style="--cols:${cols}">${s}</div>`;
const row=(key,arr,v,cols=arr.length,c='')=>grid(cols,arr.map((a,i)=>btn(key,i,a,v===i)).join(''),c);
const lookup=new Map(Object.keys(UNIT_C).map(k=>[k.toLowerCase(),k]));
function recording(...strings){return strings.map(s=>UNIT_C[s]?s:lookup.get(s.toLowerCase())).filter(Boolean)}
async function play(list,rate=1){
 const id=++generation;TTS.cancel();TTS.unlock();
 for(const key of list){if(id!==generation)return;await TTS.play(key,rate)}
}
const audio=()=>`<div class="audio">${btn('play',1,'<i>▶</i> 1.0×')}${btn('play',.75,'0.75×')}</div>`;
function phrase(es,zh,keys){
 clips=keys;
 return `<div class="phrase"><div><strong>${es}</strong><small>${zh}</small></div>${audio()}</div>`
}
function show(n,o={},extra=''){
 stage.setAttribute('aria-label',modules[mod][0]+(o.distance?(o.distance=='far'?' 遠景':' 近景'):'')+(names[n]?' '+names[n]:''));
 stage.innerHTML=(n?Uki.scene(n,{mode:mod,...o}):Uki.landscape(mod))+
 '<div class="plaque">'+modules[mod][0]+'<b>國芳</b></div>'+extra+
 Array.from({length:9},(_,i)=>`<i class="petal" style="left:${7+i*11}%;animation-delay:-${i*1.64}s"></i>`).join('');
}
function stamp(){
 stage.insertAdjacentHTML('beforeend','<div class="stamp">'+(mod=='exam'?'合格':'優')+'</div>');
}
function distance(){
 const n=subjects[subject],neutral=subject>7,f=subject>=4;
 const det=neutral?(far?'Eso':'Esto'):[[['Este','Estos'],['Esta','Estas']],[['Ese','Esos'],['Esa','Esas']]][far][+f][multi];
 const noun=neutral?'':n+(multi?(n=='profesor'?'es':'s'):'');
 const es=(det+' '+noun).trim();
 show(n,{count:multi?3:1,distance:far?'far':'near'},'<div class="caption">'+(far?'遠 ・ 那　 ESE / ESA':'近 ・ 這　 ESTE / ESTA')+'</div>');
 return phrase('<em>'+det+'</em> '+noun,neutral?(far?'那件事・中性':'這個東西・中性'):(far?'那':'這')+(multi?'些':({perro:'隻',profesor:'位',profesora:'位',teléfono:'支',verdura:'份'})[n]||'個')+names[n]+'　·　'+(f?'陰':'陽')+'性'+(multi?'複':'單')+'數',recording(es))+
 '<div class="split">'+row('far',['近 ‧ 這','遠 ‧ 那'],far)+row('multi',['1 個','3 個'],multi)+'</div>'+
 '<h3>選擇主題 <span>SUJETO</span></h3>'+grid(5,subjects.map((s,i)=>btn('subject',i,Uki.icon(s)+'<span>'+names[s]+'</span>',subject==i)).join(''),'tiles')
}
function action(){
 const pic=photos[photo],v=verbs[verb],es=aux[person]+' '+v;
 if(pic)illustrate(pic.say);else show(person==1?'gato':person==2?'niña':'niño',{action:v,count:person>2?3:1});
 return (pic?phrase(pic.w,pic.zh,pic.parts):phrase(es+'.', ['我','你','他','我們','他們'][person]+'正在'+['走路','閱讀','玩耍','穿衣','說話','看著','觀看','製作','接球'][verb]+(person>1?' · 聽動詞':''),recording(['Yo estoy','Tú estás','está','estamos','están'][person],v)))+
 row('person',pronouns,pic?-1:person)+row('verb',verbs,pic?-1:verb,3)+
 '<h3>照片造句 <span>FOTOS</span></h3>'+row('photo',photos.map((_,i)=>i+1),photo,11)
}
function dye(){
 const n=dyes[subject],f=['niña','manzana','flor','silla','pelota'].includes(n);
 const noun=n+(multi?(['flor','reloj'].includes(n)?'es':'s'):'');
 let adj=trait<0?colors[paint]:traits[trait],ending=f?adj.replace(/o$/,'a'):adj;
 if(multi)ending+=ending.endsWith('l')?'es':'s';
 const article=f?(multi?'Las':'La'):(multi?'Los':'El');
 const es=article+' '+noun+' '+(multi?'son':'es')+' '+ending+'.';
 show(n,{color:paints[paint],count:multi?3:1,size:[1.3,.66][trait],tall:trait==2?1.27:trait==3?.72:1,build:trait==4?1.32:trait==5?.7:1});
 const sound=recording(es),word=recording(ending)[0]||recording(adj)[0];
 const subjectClip=recording(article+' '+noun)[0];
 if(!sound.length&&subjectClip&&recording(ending).length)sound.push(subjectClip,multi?'son':'es',word);
 return phrase(es,(multi?'這些':'')+names[n]+(trait<0?'是'+'紅藍綠黃白黑橘粉'[paint]+'色':'很'+'大小高矮胖瘦'[trait])+(sound.length?'':' · 聽單字 '+word),sound.length?sound:[word])+
 row('subject',dyes.map(n=>names[n]),subject,6)+row('paint',colors.map((a,i)=>'<i style="background:'+paints[i]+'"></i>'+a),trait<0?paint:-1,4,'swatches')+
 row('trait',traits.map((a,i)=>'大小高矮胖瘦'[i]+' '+a),trait,3)+row('multi',['1 個','3 個'],multi)
}
const people=['Lucía 露西雅','Mateo 馬特奧','Osito 小熊','Sofía 蘇菲亞','Bruno 布魯諾','Diego 迪亞哥','Emma 艾瑪','Mimi 貓咪咪'];
const looks=[{hair:'#edbd58',tall:1.12},{big:true,glasses:true},{coat:'#cc4032',cap:'#498052'},{glasses:true,tall:.79,seated:true},{coat:'#274d7a',big:true},{coat:'#418260',cap:'#efba39',nose:true},{hair:'#db7137',curly:true,bow:true,coat:'#efba39'},{coat:'#cc4032'}];
const clues=W7.lab.aq.kinds.flatMap(k=>k.ex).slice(0,8),sets=['14','0237','256','0','247','01356','0156','2347'];
function resetGame(){secret=Math.floor(Math.random()*8);alive=people.map((_,i)=>i);asked=[];reply='點選線索，再猜一張人物牌';won=false;clips=[]}
function game(){
 show(null,{},'<div class="board">'+people.map((a,i)=>btn('guess',i,alive.includes(i)?Uki.aqIcon(i)+a:'✿',won&&secret==i,alive.includes(i)?'':'back')).join('')+'</div>');
 if(won){
 stamp();
 stage.insertAdjacentHTML('beforeend',Array.from({length:24},(_,i)=>'<i class="burst" style="--angle:'+i*15+'deg"></i>').join(''))
 }
 return '<div class="reply" aria-live="polite">'+reply+(clips.length?audio():'')+'</div>'+grid(2,clues.map((a,i)=>btn('clue',i,a,asked.includes(i))).join(''))+btn('again',0,'重新抽牌 ↻')
}
function story(){
 const t=W7.texts[0],lines=t.paras.flat(),zh=t.zh.flat();
 show('monstruo',{coat:'#446978'});
 clips=[lines[page]];
 return '<h3>El Monstruo　'+(page+1)+' / '+lines.length+'</h3>'+lines.slice(Math.floor(page/3)*3,Math.floor(page/3)*3+3).map((s,i)=>btn('line',lines.indexOf(s),s+'<small>'+zh[lines.indexOf(s)]+'</small>',s==lines[page],'line')).join('')+'<div class="split">'+btn('line',(page+24)%25,'‹ 上一句')+audio()+btn('line',(page+1)%25,'下一句 ›')+'</div>'
}
function illustrate(s,q={}){
 const t=s.toLowerCase(),a=verbs.find(v=>t.includes(v));
 let n=['profesora','profesor','niña','niño','perro','gato',...dyes,...subjects,'camisa','pizarra','nube','nieve','hoja','banana','limón','agua','río','cielo','sol','playa','casa','mesa'].find(n=>new RegExp('(^|[^a-záéíóúñ])'+n+'(es|s)?([^a-záéíóúñ]|$)').test(t))||(/amiga|ella/.test(t)?'niña':'niño');
 if(q.n)n=({8:'niño',9:'niño',11:'niño',14:'libro',15:'gato',16:'camisa',18:'niña',20:'camisa',21:'niño',22:'profesora'})[q.n]||n;
 if(t.includes('amigas'))n='niña';
 if(t.includes('familia')&&mod=='w4')n='niño';
 const d=q.d||((q.n<=7||[21,24].includes(q.n))?(/^es[oa]s/i.test(s)?'m':'c'):null);
 const color=paints[colors.findIndex(c=>t.includes(c.replace(/o$/,'')))];
 show(n,{seated:q.n===9,distance:d?(d=='c'?'near':'far'):null,action:a,count:q.n=='p'||/^(los |las |unas |unos |es[oa]s |est[oa]s )/i.test(s)||q.n==22?3:1,color,mood:graded===true?'happy':'idle',nose:[11,19].includes(q.n),cap:q.n==21?'#efa637':null,build:q.n==15?1.28:1,tall:q.n==18?1.22:1,size:t.includes('pequeñ')?.7:1});
}
function start(wrong=false){
 queue=modules[mod][2].filter(q=>!wrong||errors.includes(q.n));index=score=0;chosen=[];graded=null;
}
function quiz(){
 const q=queue[index];
 if(!q){show('gato',{mood:'happy'});return '<h2>'+(queue.length?'完成！ '+score+' / '+queue.length:'目前沒有錯題')+'</h2>'+btn('restart',0,'再練一次')}
 // The original nube question points to the neighboring flor recording.
 const s=q.q?.includes('"nube"')?'La nube es femenina.':q.full||q.say,b=q.b||[q],i=chosen.length,done=graded!==null;
 illustrate(s,q);
 let body='<h3>第 '+(index+1)+' / '+queue.length+' 題 <span>答對 '+score+' 題</span></h3>';
 if(done){
 if(graded)stamp();
 return body+phrase(s,(graded?'答對了！':'再記一次！')+(q.zh||q.z),[s])+'<div class="notes">'+(q.ex||((q.g?({m:'陽性',f:'陰性',n:'中性'})[q.g]+(q.n=='p'?'複數':'')+' · ':'')+'答案　'+q.a))+(q.note?'<p>'+q.note+'</p>':'')+'</div>'+btn('next',0,index+1==queue.length?'查看成績':'下一題 →',true);
 }
 const prompt=(q.q||q.t.replace(/ *\([^)]*\/[^)]*\)/g,'')).replace(/\{(\d)\}/g,(_,j)=>chosen[j]||'___').replace(/_{3,}/g,'___');
 return body+'<div class="prompt">'+prompt+'</div>'+(b.length>1?'<small>填入第 '+(i+1)+' 格</small>':'')+
 row('answer',b[i].o=='bank'?EXAM00.parts[2].bank:b[i].o,-1,2,'options')+(i?btn('undo',0,'重選上一格'):'');
}
function render(){
 const [title,label,questions]=modules[mod],exam=mod=='exam';
 $('nav').innerHTML=Object.keys(modules).map(k=>btn('mod',k,k=='exam'?'總複習':'單元 '+k[1],mod==k)).join('');
 const tabs=exam?btn('restart',0,'全部 24 題',tab=='quiz')+btn('wrong',0,'只練錯題 '+errors.length,tab=='wrong'):
 btn('tab','lab',label,tab=='lab')+(mod=='w7'?btn('tab','story','妖怪繪卷',tab=='story'):'')+btn('tab','quiz',questions.length+' 題闖關',tab=='quiz');
 panel.dataset.view=tab=='lab'?mod:tab;
 panel.innerHTML='<div class="heading"><span>'+(exam?'EXAMEN 00':'UNIDAD 0'+mod[1])+'</span><h1>'+title+'</h1></div><div class="tabs">'+tabs+'</div><article>'+(tab=='lab'?({w4:action,w5:dye,w6:distance,w7:game})[mod]():tab=='story'?story():quiz())+'</article>';
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.id=='theme'){
 const root=document.documentElement;
 root.dataset.theme=({sakura:'washi',washi:'indigo',indigo:'sakura'})[root.dataset.theme]||'sakura';
 themeLabel();try{localStorage.setItem('ukiyoe_theme',root.dataset.theme)}catch{}return
 }
 const {k,v}=b.dataset,i=+v;
 if(k=='play')return play(clips,i);
 generation++;TTS.cancel();
 let auto=false;
 switch(k){
 case 'mod':mod=v;subject=far=multi=0;photo=-1;tab=v=='exam'?'quiz':'lab';resetGame();start();break;
 case 'tab':tab=v;start();break;
 case 'subject':subject=i;if(mod=='w6'&&i>=8){far=i-8;multi=0}break;
 case 'multi':multi=i;if(mod=='w6'&&subject>=8&&i){multi=0;return}break;
 case 'far':far=i;if(subject>=8)subject=8+i;break;
 case 'paint':paint=i;trait=-1;break;
 case 'trait':trait=i;break;
 case 'person':person=i;photo=-1;break;
 case 'verb':verb=i;photo=-1;break;
 case 'photo':photo=i;auto=true;break;
 case 'line':page=i;auto=true;break;
 case 'again':resetGame();break;
 case 'clue':{
 if(won)return;
 const yes=sets[i].includes(secret);alive=alive.filter(j=>sets[i].includes(j)==yes);
 asked.push(i);reply=(yes?'Sí ・ 是':'No ・ 不是')+'　剩下 '+alive.length+' 位';clips=[clues[i]];auto=true;break}
 case 'guess':if(won||!alive.includes(i))return;
 won=i==secret;reply=won?'猜對了！ '+people[i]:'再猜猜看！';if(!won)alive=alive.filter(j=>j!=i);break;
 case 'wrong':case 'restart':tab=k=='wrong'?'wrong':'quiz';start(tab=='wrong');break;
 case 'undo':chosen.pop();break;
 case 'answer':{
 const q=queue[index],blanks=q.b||[q],opts=blanks[chosen.length].o;
 chosen.push((opts=='bank'?EXAM00.parts[2].bank:opts)[i]);
 if(chosen.length==blanks.length){
 graded=blanks.every((a,j)=>a.a==chosen[j]);if(graded)score++;
 if(mod=='exam'){errors=errors.filter(x=>x!=q.n);if(!graded)errors.push(q.n);try{localStorage.setItem('ukiyoe-errors',JSON.stringify(errors))}catch{}}
 auto=true
 }break}
 case 'next':index++;chosen=[];graded=null;break;
 }
 render();if(auto)play(clips)
});
function themeLabel(){
 const t=document.documentElement.dataset.theme,b=$('#theme');
 b.textContent={sakura:'🌙 暗色',washi:'☀️ 和紙',indigo:'◉ 藍染'}[t]||'🌙 暗色';
 b.title={sakura:'江戶夜櫻暗色',washi:'和紙原色',indigo:'藍染靛青'}[t]||'江戶夜櫻暗色';
}
themeLabel();
resetGame();render()
})();
