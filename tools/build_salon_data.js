#!/usr/bin/env node
/* node tools/build_salon_data.js
   西語拳王訓練營（salon.html）的題庫：從 week00–07-data.js 抽出單字、句子（含中文）、動詞變位，
   並對照 weekNN-audio.js 找出每個西文的預錄 mp3（weekNN-audio/…mp3），寫成 salon-data.js（window.SALON_DATA）。
   只收「有現成 mp3」的西文，所以訓練營不會用到瀏覽器合成語音，也不需要新音檔。
   另外檢查訓練營程式裡用 Salon.say("…") 念的西文都有 mp3（缺就以非 0 結束）。 */
const fs=require("fs"),path=require("path"),vm=require("vm"),ROOT=path.resolve(__dirname,"..");
const load=f=>{const c=vm.createContext({});c.window=c;vm.runInContext(fs.readFileSync(path.join(ROOT,f),"utf8"),c,{filename:f});return c};
const UNITS=[],VOC=[],SEN=[],VERB=[],QUIZ=[],AUD={};
const addAud=(say,n)=>{if(AUD[say])return;AUD[say]="week0"+n+"-audio/"};   // 佔位，下面換成實際路徑
const PATH={};
for(let n=0;n<8;n++){
 const W=load("week0"+n+"-data.js").WEEK,C=load("week0"+n+"-audio.js").UNIT_C;
 UNITS.push({n,name:W.name});
 for(const [k,p] of Object.entries(C)) if(!PATH[k]) PATH[k]=p;
 const has=s=>!!PATH[s];
 const cards=[...new Set(W.groups.flatMap(g=>g.cards))].filter(c=>c.lang!=="en");
 const zhClean=z=>(z||"").split("｜")[0].trim();
 const verbs={};   // inf -> {inf, mean, forms:[]}
 for(const c of cards){
  const say=c.say||c.w, zh=zhClean(c.zh), pos=c.pos||"";
  // 動詞變位卡：「estar → estoy」
  let m=pos.match(/^([A-Za-zÁÉÍÓÚÑáéíóúñü]+) → ([a-záéíóúñü]+)$/);
  const pm=c.w.match(/^(Yo|Tú|Ella \/ Él|Él \/ Ella|Nosotros\/as|Vosotros\/as|Ellos\/as) (.+)$/);
  if(m&&pm&&has(say)){
   const inf=m[1].toLowerCase();verbs[inf]=verbs[inf]||{u:n,inf,forms:[]};
   const p=pm[1].replace("Él / Ella","Ella / Él");
   if(!verbs[inf].forms.some(f=>f.p===p)) verbs[inf].forms.push({p,f:m[2],say,zh});
   VOC.push({u:n,es:c.w,say,zh,k:"v"});continue}
  // 不定詞／現在分詞
  if(/^不定詞/.test(pos)&&has(say)){verbs[c.w.toLowerCase()]=(verbs[c.w.toLowerCase()]||{u:n,inf:c.w.toLowerCase(),forms:[]});verbs[c.w.toLowerCase()].mean=zh;VOC.push({u:n,es:c.w,say,zh,k:"i"});continue}
  if(n===3&&/^現在分詞/.test(pos)){ if(has(c.w)) VOC.push({u:n,es:c.w,say:c.w,zh,k:"i"}); if(c.say&&has(c.say)) VOC.push({u:n,es:c.say,say:c.say,zh:zh+"（現在分詞）",k:"g"}); continue}
  if(/→/.test(c.w)){const g=c.w.split("→").map(s=>s.trim());if(has(g[0]))VOC.push({u:n,es:g[0],say:g[0],zh,k:"i"});if(has(g[1]))VOC.push({u:n,es:g[1],say:g[1],zh:zh+"（現在分詞）",k:"g"});continue}
  // 句子（有句號／問號）
  const isSent=/[.?!]$/.test(c.w.trim())||/[.?!]/.test(c.w);
  if(isSent){
   if(c.parts&&c.parts.length>1){ /* 照片造句：拆成單句，中文稍後由 texts 補 */ continue}
   if(has(say)) SEN.push({u:n,es:c.w,say,zh});
   continue}
  if(/^Ser →/.test(pos)) continue;
  if(has(say)) VOC.push({u:n,es:c.w.replace(/ \/ a \/ os \/ as$/,""),say,zh,k:"w"});
 }
 for(const v of Object.values(verbs)) if(v.forms.length){const old=VERB.find(x=>x.inf===v.inf); if(old){old.us=old.us||[old.u];old.us.push(n)} else VERB.push(v)}
 // 句子：口說 decks
 (W.decks||[]).forEach(d=>d.items.forEach(it=>{
  if(d.name.includes("英文"))return;
  let q=it.q.replace(/^(大聲說|跟讀|說說看)[：:]/,"").replace(/（[^）]*）$/,"").trim();
  if(it.a.length===1){const es=it.a[0];if(!/[.?!]$/.test(es))return; if(!PATH[es])return;
   if(/說說看：|跟讀：/.test(it.q)&&/^跟讀：/.test(it.q)===false&&d.name!=="Ser + 形容詞")return;
   SEN.push({u:n,es,say:es,zh:q});}
  else { it.a.forEach(es=>{ if(PATH[es]) SEN.push({u:n,es,say:es,zh:null,_pair:it.a.join(" ")}) }); }
 }));
 // 句子：課文 texts（paras 與 zh 平行）
 (W.texts||[]).forEach(t=>{ if(!t.paras||!t.zh)return;
  t.paras.forEach((p,i)=>p.forEach((s,j)=>{const es=s.replace(/\s*\[\[[^\]]*\]\]/g,"").trim();const zh=((t.zh[i]||[])[j]||"").trim();
   if(PATH[es]&&zh) SEN.push({u:n,es,say:es,zh})}))});
 // 小測驗：填空選擇（講義原題）
 (W.quiz||[]).forEach(q=>{ if(!q.o||!q.a||!q.say||!PATH[q.say])return; if(!/_|______/.test(q.q))return;
  if(n===0)return; QUIZ.push({u:n,q:q.q,zh:q.z||"",o:q.o,a:q.a,say:q.say,show:q.show||q.say}) });
}
// U5 Ser 例句（課文只有英文翻譯）補中文
const U5ZH={"Yo soy María.":"我是 María。","Tú eres feliz.":"你很快樂。","Él es bueno.":"他很好。","Nosotras somos taiwanesas.":"我們是台灣人。","Vosotros sois españoles.":"你們是西班牙人。","Las nubes son grandes.":"那些雲很大。"};
for(const [es,zh] of Object.entries(U5ZH)) if(PATH[es]) SEN.push({u:5,es,say:es,zh});
// 照片造句的單句中文：用 texts 補（上面 _pair）
// 去重
const dedup=(arr,key)=>{const s=new Set(),o=[];for(const x of arr){const k=key(x);if(s.has(k))continue;s.add(k);o.push(x)}return o};
let voc=dedup(VOC,x=>x.u+"|"+x.say);
let sen=dedup(SEN.filter(x=>x.zh),x=>x.u+"|"+x.say);
// 照片造句：U4 卡 parts 的第二句在 texts.foto 有中文，第一句 "Hay … en la foto." 也有 → 已由 texts 收錄
sen=sen.filter(x=>x.zh&&!/^用 |^看圖/.test(x.zh));
const TXT6={"Este perro es pequeño.":"這隻狗很小。","Esta fruta es buena.":"這個水果很好。","Estos niños están aquí.":"這些孩子在這裡。","Estas verduras son grandes.":"這些蔬菜很大。","Ese teléfono está allí.":"那支電話在那裡。","Esa profesora es buena.":"那位女老師很好。","Esos ríos son grandes.":"那些河很大。","Esas familias están allí.":"那些家庭在那裡。"};
const zhFix=z=>{z=z.trim();const ci=z.lastIndexOf("：");if(ci>0&&/[說問]/.test(z.slice(0,ci)))z=z.slice(ci+1).trim();   // 「…，說：這隻狗很小。」只留冒號後的翻譯
 return z.replace(/\s*用 [a-záéíóúñ]+ 說完整句。?$/,"").replace(/（回答：[^）]*）/g,"").replace(/（[^）]*(件事|東西|想法)[^）]*）/g,"").trim()};
sen.forEach(x=>{if(x.u===6&&TXT6[x.es])x.zh=TXT6[x.es];else x.zh=zhFix(x.zh)});
QUIZ.forEach(q=>{q.zh=(q.zh||"").replace(/^Escribe｜/,"").trim()});
sen.forEach(x=>{delete x._pair});
// estar 變位卡的中文在原資料寫成「我estar」→ 改成「我在」
VOC.forEach(x=>{x.zh=x.zh.replace(/estar$/,'在')});
// 動詞意思
const MEAN={estar:"在、處於（狀態）",hacer:"做",leer:"讀",jugar:"玩",vestir:"穿",hablar:"說、講",mirar:"看",ver:"看見",caminar:"走路",coger:"拿、抓",ser:"是"};
VERB.forEach(v=>{v.mean=v.mean||MEAN[v.inf]||"";v.infSay=[v.inf[0].toUpperCase()+v.inf.slice(1)].find(s=>PATH[s])||null});
const aud={};const use=s=>{if(s&&PATH[s])aud[s]=PATH[s]};
voc.forEach(x=>use(x.say));sen.forEach(x=>use(x.say));VERB.forEach(v=>{v.forms.forEach(f=>use(f.say));use(v.infSay)});QUIZ.forEach(q=>{use(q.say);use(q.show)});
// 貓頭鷹的西文口頭禪：只用站上已經有的 mp3
const CATCH=["¡Vamos a la ventana!","¡Sí! —dicen ellos."].filter(s=>PATH[s]);CATCH.forEach(use);
// vn.js / vn.html 內 VN.say("…") 的檢查
let missSay=0;
for(const f of ["salon-ui.js","salon-arcade.js","salon-scenarios.js"]){const fp=path.join(ROOT,f);if(!fs.existsSync(fp))continue;const t=fs.readFileSync(fp,"utf8");
 for(const m of t.matchAll(/Salon\.say\(\s*"([^"]+)"/g)) if(!aud[m[1]]){console.log("訓練營要念的西文沒有 mp3："+m[1]);missSay++}}
const out={units:UNITS,voc,sen,verb:VERB,quiz:QUIZ,aud,catch:CATCH};
fs.writeFileSync(path.join(ROOT,"salon-data.js"),"/* 西語拳王訓練營題庫（由 tools/build_salon_data.js 從 week00–07 的資料與音檔對照表產生；aud＝西文 → 既有的預錄 mp3） */\nwindow.SALON_DATA="+JSON.stringify(out)+";\n");
const byU=a=>[0,1,2,3,4,5,6,7].map(n=>a.filter(x=>x.u===n).length).join("/");
console.log("單字 "+voc.length+"（U0–7："+byU(voc)+"）・句子 "+sen.length+"（"+byU(sen)+"）・動詞 "+VERB.length+"（"+VERB.map(v=>v.inf+":"+v.forms.length).join(" ")+"）・填空題 "+QUIZ.length+"（"+byU(QUIZ)+"）・音檔 "+Object.keys(aud).length);
const nofile=Object.values(aud).filter(p=>!fs.existsSync(path.join(ROOT,p)));if(nofile.length)console.log("mp3 不存在："+nofile.join(","));
process.exit(missSay||nofile.length?1:0);
