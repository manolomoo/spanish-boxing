(()=>{
"use strict";
const source=SALON_DATA;
const titles=["📚 術語暖身操","🎩 冠詞基本步法","🍎 賽前營養補給","🥊 動詞組合拳","🏃 進行式移動訓練","🎨 顏色護具","👉 指示詞瞄準","🏰 動詞冠軍戰"];
const units=()=>titles.map((title,n)=>({id:"u"+n,n,name:"單元 "+n,title}));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const names={en2zh:"西文選中文",zh2en:"中文選西文",listen_word:"聽音選西文",listen_zh:"聽音選中文",listen_sentence:"聽句子選中文",missing:"缺少字母",grammar:"動詞變化",cloze:"克漏字",order:"句子重組",trans:"選出正確翻譯",pairs:"西中配對"};
const types={en2zh:"es_to_zh",zh2en:"zh_to_es",listen_word:"listen_es",missing:"missing_letters",order:"word_order",pairs:"match_pairs"};
const key=x=>x.uid+"|"+x.w+"|"+x.zh;
/* v39：句子重組只出當單元基礎短句（3–6 字、單一句、不含超前過去式故事動詞）；
   長句／過去式故事句僅出現在聽力（listen_sentence）與認意思選擇題（trans）。 */
const PAST_WORDS=new Set(["era","eran","eras","éramos","tenía","tenían","tenías","teníamos","había","habían","habías","habíamos","estaba","estaban","estabas","estábamos","iba","iban","ibas","íbamos","fue","fueron","fui","fuiste","fuimos","dijo","dijeron","dije","dijiste","vio","vieron","vi","viste","vimos","oyó","oyeron","oí","puso","pusieron","puse","hizo","hicieron","hice","tuvo","tuvieron","tuve","estuvo","estuvieron","estuve","vino","vinieron","vine","dio","dieron","di","diste","pudo","pudieron","pude","quiso","quisieron","quise","supo","supieron","supe","decía","decían","quería","querían","podía","podían","sentía","sentían","sabía","sabían","vivía","vivían","hacía","hacían","venía","venían","comía","comían"]);
const NON_PAST_IA=new Set(["día","días","tía","tías","fría","frías","mía","mías","guía","vía","todavía","policía","sandía","alegría","energía","panadería","librería","cafetería","farmacia"]);
function hasPastTense(es){
 const words=String(es||"").toLowerCase().match(/[a-záéíóúñü]+/g)||[];
 for(const w of words){
  if(PAST_WORDS.has(w))return true;
  if(/[a-zñáéíóúü]ó$/.test(w)&&w.length>=3)return true;
  if(/(?:aron|ieron|yeron)$/.test(w))return true;
  if(/(?:aba|abas|aban|ábamos)$/.test(w)&&w!=="sábado")return true;
  if(/(?:ía|ías|ían|íamos)$/.test(w)&&!NON_PAST_IA.has(w))return true;
 }
 return false;
}
function isReorderEligible(s){
 const es=typeof s==="string"?s:(s&&(s.w||s.es))||"";
 const t=String(es).trim();
 if(!t)return false;
 if(/[—«»]/.test(t))return false;
 if(/[.!?]\s+\S/.test(t))return false;
 const toks=t.split(/\s+/);
 if(toks.length<3||toks.length>6)return false;
 if(hasPastTense(t))return false;
 return true;
}
function pool(sel){
 const wks=units().filter(x=>sel==="all"||x.id===sel).map(x=>x.id);
 const get=a=>a.filter(x=>wks.includes("u"+x.u)).map(x=>({...x,uid:"u"+x.u,w:x.es||x.show,zs:x.zh,au:UNIT_C[x.say]?x.say:null,category:x.k,k:x.es||x.show}));
 const G=[];
 for(const v of source.verb)for(const u of v.us||[v.u])if(wks.includes("u"+u))
 for(const f of v.forms)G.push({uid:"u"+u,w:f.say,zh:f.zh.replace(v.inf,v.mean||v.inf),au:UNIT_C[f.say]?f.say:null,pat:v.inf,text:f.p+" + "+v.inf+" → ?",a:f.f,o:v.forms.map(x=>x.f)});
 return {wks,V:get(source.voc),S:get(source.sen),Q:get(source.quiz),G};
}
function distinct(list,n){
 const out=[];
 for(const v of shuffle(list)){
  if(!out.some(x=>x.w===v.w||x.zh===v.zh))out.push(v);
  if(out.length===n)break;
 }
 return out;
}
function question(D,kind,it){
 const sen=["trans","order","listen_sentence"].includes(kind);
 const list=sen?D.S:kind==="cloze"?D.Q:kind==="grammar"?D.G:D.V;
 if(!it)return null;
 if(kind==="order"&&!isReorderEligible(it))return null;
 const {w:en,zh,au,uid}=it;
 const q={kind,type:types[kind]||kind,sk:kind.startsWith("listen")?"listen":sen?"sentence":it.o?"grammar":"vocab",uid,item:key(it),it,en,zh,au,text:en};
 if(kind==="order")return {...q,ans:en,chips:shuffle(en.trim().split(/\s+/))};
 if(kind==="pairs"){
  q.pairs=[it,...distinct(list.filter(x=>x.w!==en&&x.zh!==zh),2)];
  q.ans=q.pairs.map(x=>x.w+" ＝ "+x.zh).join("、");q.right=shuffle([0,1,2]);return q;
 }
 const field=["zh2en","listen_word","missing"].includes(kind)?"w":"zh";
 let ans=it[field],others=list.filter(x=>x.w!==en&&x.zh!==zh).map(x=>x[field]);
 if(it.o){ans=it.a;others=it.o;q.text=it.text||it.q+" ・ "+zh;q.pat=it.pat}
 if(kind==="missing"){
  const letters=[...en].map((c,i)=>/[a-záéíóúñü]/i.test(c)?i:-1).filter(i=>i>=0);
  const i=shuffle(letters)[0];if(i==null)return null;
  q.shown=en.slice(0,i)+"_"+en.slice(i+1);ans=en[i];others=[..."aeioubcdrsnt"].map(x=>ans===ans.toUpperCase()?x.toUpperCase():x);
 }
 const opts=shuffle([...new Set(others)].filter(x=>x&&x!==ans)).slice(0,3);
 return opts.length?{...q,ans,opts:shuffle([ans,...opts])}:null;
}
function makeQ(D,kinds,recent=[]){
 for(const k of shuffle(kinds)){
  let list=({order:D.S.filter(isReorderEligible),trans:D.S,listen_sentence:D.S,grammar:D.G,cloze:D.Q})[k]||D.V;
  if(k.startsWith("listen"))list=list.filter(x=>x.au);
  const a=shuffle(list),it=a.find(x=>!recent.includes(key(x)))||a[0];
  const q=question(D,k,it);if(q)return q;
 }
}
function plan(n){
 const u=units()[n],D=pool(u.id),nodes=[];
 const stages=1+Math.ceil((D.V.length+D.S.length+D.Q.length)/10);
 for(let i=1;i<stages;i++){
  nodes.push({type:"stage",id:i,title:"第 "+i+" 關",ico:["🥊","🏋️","🛎️","🏆"][(i-1)%4]});
  if(i%4===0||i===Math.ceil((stages-1)/2))nodes.push({type:"chest",id:"gift"+i,title:"冠軍寶箱"});
 }
 nodes.push({type:"boss",id:"boss",title:"擂台 BOSS"});
 return {ak:u.id,uid:u.id,n,title:u.title,theme:{name:u.name,ico:"🥊",cls:""},nodes,stages,tag:u.name};
}
function generate(p,node){
 const D=pool(p.uid),boss=node.type==="boss",recent=[],qs=[];
 const kinds=["en2zh","listen_word","cloze","zh2en","grammar","listen_zh","order","missing","listen_sentence","pairs","trans"].filter(k=>makeQ(D,[k]));
 if(boss)kinds.unshift(...kinds.splice(-3));
 const offset=boss?0:(node.id-1)*6;
 for(let i=0;i<(boss?8:6);i++){
  const q=makeQ(D,[kinds[(i+offset)%kinds.length]],recent);
  qs.push(q);recent.push(q.item);
 }
 return qs;
}
window.SalonGen={units,pool,plan,generate,question,makeQ,key,names,distinct,isReorderEligible,hasPastTense};
})();
