/* 單元 7 課文分頁加強版（v9）：目錄＋總覽＋規律＋變位大表＋Adivina Quién＋故事 El Monstruo＋故事單字＋常見錯誤・口訣＋3 個有語音的記憶遊戲，插在 #texts（跟讀）前面。
   只在 week07.html 載入（tools/build_pages.js 的 extra 旗標），CSS 全部限定在 body.u7，不影響其他單元。
   資料：window.WEEK.lab（week07-data.js）；會念到的字都列在 lab.say（或卡片／測驗），由 tools/gen_week07_audio.js 產生 mp3（Alvaro／Jenny）。
   播音：每個按鈕一開頭同步呼叫 TTS.unlock()，再 stop()（unit.js 全域）→ await play1(k)（null＝被中斷）。
   遊戲 1 變位擂台：出題念不定詞（點擊觸發才自動播）、作答後念「人稱＋動詞」；遊戲 2 變位拼圖：點字卡念該變化形、放對念整句、放錯不播；
   遊戲 3 句子擂台：題目旁 🔊 念 qSay（不含答案）、作答後念完整句。答案在作答前不會被念出。
   XP：RW.emit({uid:"u7",t:"quiz",ok,isNew})；「答對過」記在 localStorage esBoxerU7G1（不碰 esBoxerRW1／esBoxerRPG1）。 */
(function(){
const W=window.WEEK,L=W&&W.lab,sec=document.getElementById("sec-t"),texts=document.getElementById("texts");
if(!L||!sec||!texts)return;
document.body.classList.add("u7");
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const V=L.verbs,PS=L.pers,NV=V.length;
const KEYS=new Set();const K=k=>{KEYS.add(k);return k};          // 這支檔會念的字（測試用 window.U7X.keys 核對音檔）
const lc=s=>s.toLowerCase();

/* ===== 存檔：esBoxerU7G1 ===== */
const SK="esBoxerU7G1";let mem={};
const ld=()=>{try{return JSON.parse(localStorage.getItem(SK))||{}}catch(e){return mem}};
const sv=d=>{mem=d;try{localStorage.setItem(SK,JSON.stringify(d))}catch(e){}};
function xp(key,ok){let isNew=false;if(ok){const d=ld();d.ok=d.ok||{};isNew=!d.ok[key];d.ok[key]=1;sv(d)}try{RW.emit({uid:"u7",t:"quiz",ok:!!ok,isNew})}catch(e){}}

/* ===== 播音 ===== */
const U=()=>{try{TTS.unlock()}catch(e){}};
async function say(keys,el){if(typeof stop==="function")stop();if(el)el.classList.add("u7-on");
 try{for(const k of keys){const d=await play1(k);if(d==null)break}}finally{if(el)el.classList.remove("u7-on")}}
const sp=(k,txt,cls)=>{String(k).split("|").forEach(K);return `<button type="button" class="u7-say${cls?" "+cls:""}" data-say="${esc(k)}">🔊 ${txt||esc(k)}</button>`};
sec.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const b=e.target.closest&&e.target.closest("[data-say][role=\"button\"]");if(!b||b.tagName==="BUTTON")return;e.preventDefault();b.dispatchEvent(new MouseEvent("click",{bubbles:true}))});
sec.addEventListener("click",e=>{const b=e.target.closest("[data-say]");if(!b||!sec.contains(b))return;U();say(b.dataset.say.split("|"),b)});

/* ===== 動詞資料與解說 ===== */
const PN=["Yo","Tú","Ella / Él","Nosotros","Vosotros","Ellos"],PZ=["我","你","她／他","我們","你們","他們"];
const key=(vi,p)=>PS.say[p]+" "+V[vi].forms[p];                       // 「人稱＋動詞」音檔 key（＝變位卡 say）
const hasT=(v,t)=>v.type.includes(t);
const isChg=(v,p)=>v.boot[p]||(hasT(v,"y")&&[1,2,5].includes(p));
/* 常見錯誤形式 [yo 的錯, nosotros 的錯]（只顯示、不念） */
const ER=[["tieno","tienemos"],["podo","puedemos"],["dico","dicemos"],["oyo","oyemos"],["vo","imos"],["veno","vienemos"],["do",null],["quero","quieremos"],["pono","pongemos"]];
const PERS_AT=(vi,pick)=>V[vi].forms.indexOf(pick);
function whyOk(vi,p){const v=V[vi],f=v.forms[p],inf=lc(v.inf),b=v.bt,E=ER[vi],ff=`<b>${esc(f)}</b>`;
 if(p===0){
  if(hasT(v,"y"))return `${inf} 的 yo 是 ${ff}，不是 <s>${E[0]}</s>。（oír 的 yo 也是 -go：oigo）`;
  if(hasT(v,"go"))return `${inf} 是 <b class="u7-red">yo-go</b> 動詞：Yo ${ff}，不是 <s>${E[0]}</s>。（「我 go go go」）`+(hasT(v,"boot")?`　tú／él／ellos 才是靴子（${b}）。`:"");
  if(hasT(v,"oy"))return inf==="ir"?`ir 完全不規則：Yo ${ff}（跟 soy、estoy、doy 同一家，-oy），不是 <s>${E[0]}</s>。`:`dar 是 <b class="u7-grn">-oy 家族</b>：Yo ${ff}（跟 voy、soy、estoy 一家人），不是 <s>${E[0]}</s>。`;
  return `yo 這格也在靴子裡，${b}：Yo ${ff}，不是 <s>${E[0]}</s>。`}
 if(p===3||p===4){const n=p===3?"nosotros":"vosotros";
  if(inf==="ir")return `${n} 的 ${ff} 是 ir 不規則形，要直接背（vamos／vais）。`;
  if(inf==="oír")return `${n} 在靴子外面，不變形：${ff}（i 要有重音 í）。`;
  return `<b>${n}</b> 在靴子外面，不變形：${ff}（回到不定詞的詞幹）`+(E[1]&&p===3?`，不是 <s>${E[1]}</s>`:"")+"。"}
 const per=["","tú","ella／él","","","ellos"][p];
 if(v.boot[p])return `<b>${per}</b> 的格子在靴子裡，${b}：${ff}。`;
 if(hasT(v,"y"))return `${per}：i 夾在兩個母音中間變成 y → ${ff}。`;
 if(inf==="ir")return `ir 完全不規則：${per} 是 ${ff}（要背）。`;
 return `${inf} 這格是規則變化：${ff}。`}
function whyBad(vi,p,pick){const v=V[vi],E=ER[vi],inf=lc(v.inf);
 const q=PERS_AT(vi,pick);
 if(q>=0&&q!==p)return `<b>${esc(pick)}</b> 是 <b>${PN[q]}</b> 的變化（${PN[q]} ${esc(pick)}），不是這題的 ${PN[p]}。`;
 if(E[0]===pick)return p===0?`<b>${esc(pick)}</b> 不存在！`:"";
 if(E[1]===pick)return `<b>${esc(pick)}</b> 是常見錯誤：nosotros 在靴子外面，不變形 → ${v.forms[3]}。`;
 return `<b>${esc(pick)}</b> 不是 ${inf} 的變化。`}

/* ===== 版面 ===== */
const TOC=[["u7-ov","總覽"],["u7-rule","規律"],["u7-tbl","表格"],["u7-aq","Adivina"],["u7-story","故事"],["u7-voc","單字"],["u7-err","錯誤・口訣"],["u7-game","遊戲"],["texts","跟讀"]];
const NOTE=[
 "tener：<b class='u7-red'>yo-go</b>（tengo）＋<b class='u7-or'>靴子 e→ie</b>（tienes, tiene, tienen）。nosotros／vosotros 在靴子外面：tenemos, tenéis。",
 "poder：<b class='u7-or'>靴子 o→ue</b>，連 yo 也在靴子裡（puedo）。nosotros／vosotros 不變：podemos, podéis。現在分詞 pudiendo（o→u）。",
 "decir：<b class='u7-red'>yo-go</b>（digo）＋<b class='u7-or'>靴子 e→i</b>（dices, dice, dicen）。decimos, decís 不變。現在分詞 diciendo（e→i）。",
 "oír：<b class='u7-red'>yo-go</b>（oigo）；oyes, oye, oyen 的 <b class='u7-or'>i 變成 y</b>。oímos, oís 有重音 í。現在分詞 oyendo。",
 "ir：完全不規則，<b class='u7-grn'>-oy 家族</b>（voy）。vas, va, van, vamos, vais 要背。現在分詞 yendo。",
 "venir：<b class='u7-red'>yo-go</b>（vengo）＋<b class='u7-or'>靴子 e→ie</b>（vienes, viene, vienen）。venimos, venís 不變。",
 "dar：<b class='u7-grn'>-oy 家族</b>（doy），其他人稱照規則：das, da, damos, dais, dan。",
 "querer：<b class='u7-or'>靴子 e→ie</b>，連 yo 也在靴子裡（quiero）。queremos, queréis 不變。",
 "poner：只有 yo 是 <b class='u7-red'>-go</b>（pongo），其他照規則：pones, pone, ponemos, ponéis, ponen。"];
const ADJ_ER=["Las piernas cortas.","La nariz larga."];

function tableHTML(vi){const v=V[vi];
 const rows=v.forms.map((f,p)=>{const k=K(key(vi,p)),c=isChg(v,p)?"chg":"st",yo=p===0&&(hasT(v,"go")||hasT(v,"oy"))?" yo":"";
  return `<tr><th>${PN[p]}<small>${PZ[p]}</small></th><td><button type="button" class="u7-cell ${c}${yo}" data-say="${esc(k)}"><b>${esc(f)}</b><small>${esc(PS.en[p]+" "+v.enf[p])}</small></button></td></tr>`}).join("");
 return `<table class="u7-t"><tbody>${rows}</tbody></table>
 <div class="u7-ger">現在分詞 Gerundio：${sp(v.ger,"<b>"+v.ger+"</b>")}<span class="u7-mu">（${esc(v.gen)}）</span></div>
 <div class="u7-ger">英文：${sp(v.en,"<b>"+esc(v.en)+"</b>")}</div>
 <div class="u7-leg"><span class="u7-sw chg"></span>橘色＝變形的格子（靴子／i→y）<span class="u7-sw st"></span>藍色＝不變形<span class="u7-sw yo"></span>紅框＝yo 特殊形</div>
 <div class="u7-note">${NOTE[vi]}</div>`}

const adjCards=L.adj.map(c=>`<div class="u7-adjc"><div class="u7-adjh">${c.cat} ${c.en}</div>`+c.rows.map(r=>`<div class="u7-adjr"><div class="u7-adjt"><b>${r.zh}</b> <span class="u7-mu">${r.en}</span></div>
 <div class="u7-adjg">${r.forms.map((f,i)=>`<button type="button" class="u7-cell ${i%2?"chg":"st"}" data-say="${esc(K(f))}"><b>${f}</b><small>${["陽・單","陰・單","陽・複","陰・複"][i]}</small></button>`).join("")}</div>
 ${sp(r.ex)}<div class="u7-zh">${r.exzh}</div></div>`).join("")+`</div>`).join("");


const STORY_V=[
  ["oímos","Oímos un ruido grande."],
  ["viene","El ruido viene de abajo."],
  ["dice","¿Qué es eso? —dice Marta."],
  ["digo","No lo sé —digo yo."],
  ["queremos / podemos","Queremos saber qué pasa, pero no podemos ir abajo."],
  ["está viniendo","De repente, oímos pasos lentos en la escalera: ¡está viniendo hacia nosotros!"],
  ["tienes","Marta, ¿tienes la linterna? —pregunta Luis."],
  ["tengo","No, no la tengo —dice ella."],
  ["voy","Luis y Ana caminan hacia la puerta, pero yo voy debajo de la cama."],
  ["pone","El monstruo pone su mano en la puerta. Es muy grande."],
  ["pongo","Yo pongo mis manos en mis ojos porque no quiero mirar."],
  ["vamos","¡Rápido! —dice Luis— ¡Vamos a la ventana!"],
  ["yendo","Estamos yendo hacia la ventana con mucho cuidado."],
  ["dicen","Mis amigos dicen que el monstruo es grande y negro."],
  ["queréis","¿Vosotros queréis saltar al jardín? —pregunta Ana."],
  ["ponen","Ellos ponen una escalera en la ventana."],
  ["da","Ana da su mano a Marta."]
];
const storyVerbs=STORY_V.map(([lab,k])=>sp(K(k),lab)).join(" ");
const vocabCards=(L.vocab||[]).map(w=>`<div class="u7-adjc">
  <div class="u7-adjt"><b>${esc(w.es)}</b> <span class="u7-mu">${esc(w.en)}</span></div>
  <div class="u7-zh">${esc(w.zh)}・${esc(w.cat)}</div>
  <div class="u7-adjg">${w.forms.map(f=>`<button type="button" class="u7-cell st" data-say="${esc(K(f))}"><b>${esc(f)}</b></button>`).join("")}</div>
  ${sp(K(w.ex))}<div class="u7-zh">${esc(w.exen)}</div>
 </div>`).join("");

/* ===== v11 講義圖：身體圖、形容詞相反詞、故事插圖（圖來自 A4 講義 PDF） ===== */
const person=o=>`<svg viewBox="0 0 60 120" class="u7-fig" aria-hidden="true"><circle cx="30" cy="${o.headY||14}" r="${o.headR||11}" fill="#ffd9a8" stroke="#333" stroke-width="2"/>`
 +`<rect x="${30-o.w/2}" y="${o.top||27}" width="${o.w}" height="${o.hip-(o.top||27)}" rx="${o.w/3}" fill="${o.c}" stroke="#333" stroke-width="2"/>`
 +`<rect x="${30-o.w/2-7}" y="${(o.top||27)+3}" width="6" height="${o.arm||26}" rx="3" fill="${o.c}" stroke="#333" stroke-width="1.6"/>`
 +`<rect x="${30+o.w/2+1}" y="${(o.top||27)+3}" width="6" height="${o.arm||26}" rx="3" fill="${o.c}" stroke="#333" stroke-width="1.6"/>`
 +`<rect x="21" y="${o.hip}" width="7" height="${112-o.hip}" rx="3" fill="#3b5b8a" stroke="#333" stroke-width="1.6"/>`
 +`<rect x="32" y="${o.hip}" width="7" height="${112-o.hip}" rx="3" fill="#3b5b8a" stroke="#333" stroke-width="1.6"/></svg>`;
const bar=(y1,y2,c)=>`<svg viewBox="0 0 60 120" class="u7-fig" aria-hidden="true"><line x1="30" y1="${y1}" x2="30" y2="${y2}" stroke="${c}" stroke-width="9" stroke-linecap="round"/><line x1="14" y1="${y1}" x2="46" y2="${y1}" stroke="#333" stroke-width="2.5"/><line x1="14" y1="${y2}" x2="46" y2="${y2}" stroke="#333" stroke-width="2.5"/></svg>`;
const OPP=[
 {cat:"高度 Height",a:["alto","高"],b:["bajo","矮"],sa:person({c:"#e57373",top:27,hip:66,w:20}),sb:person({c:"#64b5f6",headY:44,headR:10,top:56,hip:82,w:18,arm:20})},
 {cat:"寬度 Width",a:["gordo","胖"],b:["delgado","瘦"],sa:person({c:"#e57373",top:27,hip:68,w:40,arm:26}),sb:person({c:"#64b5f6",top:27,hip:66,w:13,arm:26})},
 {cat:"長度 Length",a:["largo","長"],b:["corto","短"],sa:bar(6,114,"#e57373"),sb:bar(50,80,"#64b5f6")}];
const oppi=(svg,[w,zh])=>`<button type="button" class="u7-oppi" data-say="${esc(K(w))}" aria-label="${w} ${zh}">${svg}<b>${w}</b><span>${zh}</span></button>`;
const oppHTML=`<div class="u7-k u7-oppk"><b>🖼️ 形容詞相反詞：看圖記</b><p class="u7-s">點圖或單字聽發音。</p><div class="u7-opp">${OPP.map(o=>`<div class="u7-oppc"><div class="u7-opph">${o.cat}</div><div class="u7-oppr">${oppi(o.sa,o.a)}<div class="u7-vs" aria-hidden="true">↔</div>${oppi(o.sb,o.b)}</div></div>`).join("")}</div></div>`;
const bl=(k,x,y,anchor,es,zh,rx,ry,rw,rh)=>`<g class="u7-bl" data-say="${esc(K(k))}" role="button" tabindex="0" aria-label="${es} ${zh}"><rect class="u7-blbg" x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="8"/><text class="u7-ble" x="${x}" y="${y}" text-anchor="${anchor}">${es}</text><text class="u7-blz" x="${x}" y="${y+16}" text-anchor="${anchor}">${zh}</text></g>`;
const bodySVG=`<svg viewBox="0 0 440 300" class="u7-bodysvg" role="group" aria-label="身體部位圖，點標籤聽發音">
<defs><marker id="u7ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#555"/></marker></defs>
<path d="M176 44 Q180 8 220 8 Q260 8 264 44 Z" fill="#c0392b" stroke="#333" stroke-width="2"/><ellipse cx="220" cy="45" rx="62" ry="8" fill="#a5281b" stroke="#333" stroke-width="2"/>
<circle cx="220" cy="70" r="34" fill="#ffd9a8" stroke="#333" stroke-width="2"/>
<circle cx="208" cy="64" r="3.5" fill="#333"/><circle cx="232" cy="64" r="3.5" fill="#333"/>
<path d="M220 68 L214 84 L224 84" fill="none" stroke="#a0673a" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M208 92 Q220 100 232 92" fill="none" stroke="#333" stroke-width="2"/>
<rect x="150" y="112" width="22" height="92" rx="11" fill="#f2b36b" stroke="#333" stroke-width="2"/><rect x="268" y="112" width="22" height="92" rx="11" fill="#f2b36b" stroke="#333" stroke-width="2"/>
<path d="M176 110 L264 110 L270 196 L170 196 Z" fill="#4a90d9" stroke="#333" stroke-width="2"/>
<rect x="184" y="196" width="30" height="92" rx="10" fill="#3b5b8a" stroke="#333" stroke-width="2"/><rect x="226" y="196" width="30" height="92" rx="10" fill="#3b5b8a" stroke="#333" stroke-width="2"/>
<ellipse cx="197" cy="290" rx="19" ry="7" fill="#444"/><ellipse cx="243" cy="290" rx="19" ry="7" fill="#444"/>
<g stroke="#555" stroke-width="1.6" marker-end="url(#u7ar)"><line x1="112" y1="66" x2="182" y2="68"/><line x1="112" y1="152" x2="148" y2="156"/><line x1="112" y1="242" x2="182" y2="240"/><line x1="330" y1="82" x2="226" y2="82"/><line x1="330" y1="146" x2="262" y2="150"/><line x1="330" y1="182" x2="268" y2="176"/></g>
${bl("La cabeza",106,62,"end","La cabeza","頭",4,42,104,40)}
${bl("Los brazos",106,148,"end","Los brazos","手臂",4,128,104,40)}
${bl("Las piernas",106,238,"end","Las piernas","腿",4,218,104,40)}
${bl("La nariz",336,78,"start","La nariz","鼻子",332,58,104,40)}
${bl("El torso",336,142,"start","El torso","上半身",332,122,104,40)}
${bl("La ropa",336,178,"start","La ropa","衣服",332,158,104,40)}
</svg>`;
const bodyHTML=`<div class="u7-bodyfig"><div class="u7-bodycard">${bodySVG}</div><p class="u7-s c">👆 點圖上的西文標籤聽發音（帽子＝algo en la cabeza）</p></div>`;

const html=`
<nav class="u7-toc" aria-label="課文目錄">${TOC.map(([id,t])=>`<button type="button" data-go="${id}">${t}</button>`).join("")}</nav>

<div class="box u7-box" id="u7-ov"><h3>① 總覽：9 個不規則動詞</h3>
 <p>這週學 <b>9 個很常用的動詞</b>。它們都是「<b>不規則動詞</b>」：現在式有些人稱<b>不照</b>平常 -ar／-er／-ir 的規則變。點一張小卡，會念不定詞，並在下面切換成「當前動詞」。</p>
 <div class="u7-vg">${V.map((v,i)=>`<button type="button" class="u7-vc" data-v="${i}">${PIC([v.ico,1])}<b>${v.inf}</b><small>${esc(v.en)}</small><span>${esc(v.zh.split("、")[0])}</span></button>`).join("")}</div>
 <div class="u7-cur" id="u7-cur"></div>
</div>

<div class="box u7-box" id="u7-rule"><h3>② 規律：三個家族＋兩個重點</h3>
 <p>不要一個一個死背！這 9 個動詞可以分成<b>三個家族</b>，記住家族，就知道哪裡會變。</p>
 <div class="u7-k u7-kr"><b>🔴 家族 A｜yo-go 動詞：yo 結尾變 -go</b>
  <p>口訣「我 go go go」。只有 <b>yo（我）</b>這格變成 -go，其他人稱要看有沒有靴子。</p>
  <div class="u7-ex">${["tengo","digo","oigo","vengo","pongo"].map(f=>sp(f)).join("")}</div>
  <p class="u7-s">tener → tengo、decir → digo、oír → oigo、venir → vengo、poner → pongo。</p></div>
 <div class="u7-k u7-ko"><b>🟠 家族 B｜靴子動詞：詞幹裡的母音會變</b>
  <p>e→ie：<b>tener、querer、venir</b>；o→ue：<b>poder</b>；e→i：<b>decir</b>。變的是 <b>yo、tú、él／ella、ellos</b> 四格，畫起來像一隻靴子 🥾；<b>nosotros、vosotros 在靴子外面，不變</b>。</p>
  <div class="u7-boot"><div class="u7-bt">${["tengo","tienes","tiene","tienen"].map((f,i)=>`<button type="button" class="u7-cell ${i?"chg":"yo"}" data-say="${esc(K(key(0,[0,1,2,5][i])))}"><b>${f}</b><small>${["Yo","Tú","Ella / Él","Ellos"][i]}</small></button>`).join("")}</div>
   <div class="u7-bo">${[3,4].map(p=>`<button type="button" class="u7-cell st" data-say="${esc(K(key(0,p)))}"><b>${V[0].forms[p]}</b><small>${PN[p]}</small></button>`).join("")}</div></div>
  <p class="u7-s">左邊橘色＝靴子裡（詞幹 e→ie），右邊藍色＝靴子外（tenemos, tenéis 不變）。</p></div>
 <div class="u7-k u7-kg"><b>🟢 家族 C｜-oy 家族：voy、doy</b>
  <p><b>ir（去）</b>、<b>dar（給）</b>的 yo 是 <b>-oy</b>，跟你學過的 soy、estoy 同一家人。ir 其他人稱完全不規則（vas, va, vamos, vais, van），要直接背；dar 其他人稱照規則。</p>
  <div class="u7-ex">${["voy","doy"].map(f=>sp(f)).join("")}</div></div>
 <div class="u7-k"><b>👥 nosotros／vosotros 永遠回到不定詞</b>
  <p>tenemos, podemos, decimos, queremos, venimos, ponemos；tenéis, podéis…：這兩格<b>不受靴子影響</b>，詞幹和不定詞一樣。看到 nosotros 就別想變形。</p>
  <div class="u7-ex">${["tenemos","podemos","queremos"].map(f=>sp(f)).join("")}</div></div>
 <div class="u7-k"><b>🏃 Gerundio（現在分詞）</b>
  <p>多數照規則（-ando／-iendo）：${sp("teniendo")}${sp("viniendo")}${sp("dando")}${sp("queriendo")}${sp("poniendo")}</p>
  <p>不規則的有四個：${sp("pudiendo")}<span class="u7-s">o→u</span> ${sp("diciendo")}<span class="u7-s">e→i</span> ${sp("oyendo")}<span class="u7-s">i→y</span> ${sp("yendo")}<span class="u7-s">不規則</span></p></div>
 <div class="u7-k"><b>🍽️ querer／poder ＋ 原形</b>
  <p>這兩個動詞後面可以直接接<b>另一個動詞的原形</b>（不用變）：quiero <u>comer</u>（我想吃）、puedo <u>ir</u>（我可以去）。</p>
  <div class="u7-ex">${sp("Quiero comer.")}${sp("Puedo ir.")}</div></div>
</div>

<div class="box u7-box" id="u7-tbl"><h3>③ 變位大表（點格子聽）</h3>
 <p class="u7-s">先選動詞，再點格子：會念「人稱＋動詞」，例如 Yo tengo。</p>
 <div class="u7-vp" id="u7-vp">${V.map((v,i)=>`<button type="button" data-v="${i}">${PIC([v.ico,1])}<span>${lc(v.inf)}</span></button>`).join("")}</div>
 <div id="u7-tb"></div>
</div>

<div class="box u7-box" id="u7-aq"><h3>④ Adivina Quién：猜角色遊戲</h3>
 <p>一個人心裡想一個角色，另一個人用「<b>是／不是</b>」問題去猜。問句主要有三種公式，差別在動詞：<b class="u7-red">tiene</b>、<b class="u7-or">es</b>、<b class="u7-grn">está</b>。</p>
 ${L.aq.kinds.map((k,i)=>`<div class="u7-k u7-ka${i}"><b>${k.h}</b><div class="u7-zh">${k.zh}</div><div class="u7-ex">${k.ex.map((e,j)=>`<div>${sp(e)}<span class="u7-zh">${k.exzh[j]}</span></div>`).join("")}</div></div>`).join("")}
 <div class="u7-k"><b>💬 怎麼回答？句型：</b><div class="u7-formula">Sí / No, mi personaje (no) …</div>
  <div class="u7-ex">${[0,1,3,4].map(i=>`<div>${sp(L.aq.ans[i])}<span class="u7-zh">${L.aq.ansZh[i]}</span></div>`).join("")}</div>
  <p class="u7-s">答 No 時，把 <b>no</b> 放在動詞前面：<i>mi personaje <b>no</b> es alto</i>。</p></div>
 <div class="u7-k"><b>📏 形容詞表（講義那張）</b><p class="u7-s">每個形容詞有四種形式：陽單／陰單／陽複／陰複。點格子聽。</p><div class="u7-adjw">${adjCards}</div>
  <div class="u7-warn">⚠️ 形容詞要和名詞的<b>性別、單複數一致</b>：las piernas <b>cortas</b>（陰性複數），不是 <s>las piernas corto</s>。看名詞的冠詞：el／la／los／las。</div></div>
 ${oppHTML}
 <div class="u7-k"><b>🧍 身體與衣服</b><div class="u7-bodyrow"><div class="u7-ex u7-bd">${L.body.map(b=>`<div>${sp(b.es)}<span class="u7-zh">${b.zh}</span></div>`).join("")}</div>${bodyHTML}</div></div>
 <div class="u7-k"><b>🤔 tener、ser、estar 差在哪？</b>
  <div class="u7-cmp"><div><b class="u7-red">tener 擁有</b>${sp("¿Tiene la cabeza grande?")}<span class="u7-zh">有大大的頭（擁有的東西）</span></div>
  <div><b class="u7-or">ser 本質</b>${sp("¿Es alto?")}<span class="u7-zh">很高（個子高矮、是動物或人，本來就這樣）</span></div>
  <div><b class="u7-grn">estar 狀態／位置</b>${sp("¿Está sentado?")}<span class="u7-zh">坐著（現在的狀態、在哪裡）</span></div></div></div>
 <div class="u7-note">講義寫 <s>de pié</s>、<s>enmedio</s>，網站用標準拼寫 <b>de pie</b>、<b>en medio</b>。</div>
</div>


<div class="box u7-box" id="u7-story"><h3>⑤ 講義故事：El Monstruo（怪物）</h3>
 <p>這是講義裡的小故事，把本課 9 個動詞都用進去了。幾個朋友在樓上聽音樂，忽然聽見樓下有很大的聲響，還有人正走上樓……最後揭曉：那個「怪物」其實是爸爸。</p>
 <p>完整故事在最下面「跟讀」，旁邊有 5 張故事插圖，可以一句一句聽、跟讀。先看幾個寫法上的提醒：</p>
 <ul class="u7-ul">
  <li>講義把「那是什麼？」寫成 ¿Qué es <s>éso</s>?　這個字正確寫法是 <b>eso</b>（不加重音），跟單元 6 的指示詞一樣。</li>
  <li><b>escalera</b> 在故事前半是「樓梯」（聽見樓梯上的腳步聲），後來他們把 escalera 架在窗戶上，這裡是「梯子」。同一個字，兩種意思。</li>
  <li>Ustedes／vosotras 在練習題才出現：<b>ustedes</b> 的動詞變化跟 ellos 一樣（van、pueden）；<b>vosotras</b> 跟 vosotros 一樣（decís）。</li>
 </ul>
 <p>故事裡出現的本課動詞（點了聽那一句）：</p>
 <div class="u7-sv">${storyVerbs}</div>
</div>

<div class="box u7-box" id="u7-voc"><h3>⑥ 故事單字 Completa el Vocabulario</h3>
 <p>講義最後有一張填空單字表。左邊是西班牙文、右邊是英文，點格子可以聽發音。形容詞要記得跟名詞性數一致：una casa <b>silenciosa</b>、la televisión está <b>encendida</b>。</p>
 <div class="u7-vocg">${vocabCards}</div>
</div>

<div class="box u7-box" id="u7-err"><h3>⑦ 常見錯誤・口訣</h3>
 <div class="u7-bad"><s>tieno</s>／<s>teno</s> → ${sp("tengo")}<div class="u7-zh">yo 是 -go：我 go go go。</div></div>
 <div class="u7-bad"><s>puedemos</s> → ${sp("podemos")}<div class="u7-zh">nosotros 在靴子外面，不變形（也不是 <s>tienemos</s>，是 ${sp("tenemos")}）。</div></div>
 <div class="u7-bad"><s>quieremos</s> → ${sp("queremos")}<div class="u7-zh">一樣，nosotros 不變靴子。</div></div>
 <div class="u7-bad"><s>yo dico</s> → ${sp("digo")}<div class="u7-zh">decir 的 yo 是 digo。反過來 ${sp("decimos")} 本來就是對的，別寫成 <s>dicemos</s>。</div></div>
 <div class="u7-bad"><s>oyo</s> → ${sp("oigo")}<div class="u7-zh">oír 的 yo 是 oigo（-go）；oyes, oye, oyen 才用 y。</div></div>
 <div class="u7-bad"><s>yo vo</s> → ${sp("voy")}　<s>yo do</s> → ${sp("doy")}<div class="u7-zh">-oy 一家人：voy, doy（soy, estoy）。</div></div>
 <div class="u7-bad"><s>oiendo</s> → ${sp("oyendo")}　<s>iendo</s> → ${sp("yendo")}<div class="u7-zh">現在分詞：i 夾在母音中間要變 y；ir 的是 yendo。</div></div>
 <div class="u7-bad"><b>ir 和 venir 的方向</b><div class="u7-zh"><b>ir</b>＝離開我這邊，去那邊（allí）；<b>venir</b>＝朝我這邊來（aquí）。</div>${sp("Yo voy allí.")}${sp("Yo vengo aquí.")}</div>
 <div class="u7-tip"><b>🥾 靴子</b><p>e→ie／o→ue／e→i 只發生在 yo、tú、él、ellos 這四格。nosotros、vosotros 在靴子外面。</p></div>
 <div class="u7-tip"><b>🔴 我 go go go</b><p>tengo, digo, oigo, vengo, pongo：yo 這格變 -go。</p></div>
 <div class="u7-tip"><b>🟢 voy doy soy estoy</b><p>-oy 一家人：yo 都是 -oy 結尾。</p></div>
 <div class="u7-note">講義把 ir 的 vosotros 寫成 <s>váis</s>、dar 寫成 <s>dáis</s>；現行拼法（RAE）不加重音，網站一律用 <b>vais</b>、<b>dais</b>。oís、decís、venís 的重音是對的。</div>
</div>

<div class="box u7-box" id="u7-game"><h3>⑧ 記憶遊戲 🥊</h3>
 <div class="seg u7-gseg"><button type="button" data-g="0" class="on">變位擂台</button><button type="button" data-g="1">變位拼圖</button><button type="button" data-g="2">句子擂台</button></div>
 <div id="u7-g"></div>
</div>`;
const root=document.createElement("div");root.id="u7";root.innerHTML=html;texts.before(root);
root.querySelector(".u7-toc").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(!b)return;const t=document.getElementById(b.dataset.go);if(t)t.scrollIntoView({behavior:"smooth",block:"start"})});

/* 當前動詞（總覽小卡與表格選擇鈕同步） */
let cur=0;
function showCur(){const v=V[cur];
 root.querySelectorAll(".u7-vc").forEach(b=>b.classList.toggle("on",+b.dataset.v===cur));
 root.querySelectorAll("#u7-vp button").forEach(b=>b.classList.toggle("on",+b.dataset.v===cur));
 document.getElementById("u7-cur").innerHTML=`<div class="u7-curh">${PIC([v.ico,1])}<div><b>${v.inf}</b>（${esc(v.en)}・${esc(v.zh)}）<br><span class="u7-mu">例：${esc(v.ex)}　${esc(v.exen)}</span></div></div>
  <div class="u7-note">${NOTE[cur]}</div>${sp(v.ex)}<button type="button" class="u7-link" data-go="u7-tbl">看變位大表 ›</button>`;
 document.getElementById("u7-tb").innerHTML=tableHTML(cur)}
K(L.verbs[0].ex);V.forEach(v=>{K(lc(v.inf));K(v.ex)});
root.addEventListener("click",e=>{const g=e.target.closest(".u7-link");if(g){const t=document.getElementById(g.dataset.go);if(t)t.scrollIntoView({behavior:"smooth",block:"start"});return}
 const b=e.target.closest(".u7-vc,#u7-vp button");if(!b)return;U();cur=+b.dataset.v;showCur();if(b.classList.contains("u7-vc")||true)say([lc(V[cur].inf)])});
showCur();

/* 故事 El Monstruo 插圖：依段落分組（第 1–2、3–4、5–6、7–8、9 段），圖在手機放上面、電腦放左邊 */
(function(){
 const box=document.getElementById("tx-st"),story=box&&box.querySelector(".story");if(!story)return;
 const pas=[...story.children].filter(e=>e.classList.contains("pa"));if(pas.length<9)return;
 const G=[[0,1,1,"① 安靜的大房子，朋友們在樓上，電視開著"],[2,3,2,"② 樓梯上傳來腳步聲：它正朝我們走來"],[4,5,3,"③ 怪物把手放在門上，我躲到床底下"],[6,7,4,"④ 大家從窗戶的梯子爬到花園"],[8,8,5,"⑤ 原來是爸爸！"]];
 G.forEach(([a,b,n,cap])=>{
  const grp=document.createElement("div");grp.className="u7-sc";
  grp.innerHTML=`<figure class="u7-scn"><img src="week07-img/story-${n}.webp?v=13" width="720" height="720" loading="lazy" decoding="async" alt="故事插圖 ${cap}"><figcaption>${cap}</figcaption></figure><div class="u7-sct"></div>`;
  story.insertBefore(grp,pas[a]);const t=grp.querySelector(".u7-sct");
  for(let i=a;i<=b;i++)t.appendChild(pas[i]);
 });
})();

/* ===== 遊戲共用 ===== */
const shuf=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
const G=document.getElementById("u7-g");let gi=0,t2=0;
const GAMES=[g1,g2,g3];
root.querySelector(".u7-gseg").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b)return;U();if(typeof stop==="function")stop();gi=+b.dataset.g;
 root.querySelectorAll(".u7-gseg button").forEach(x=>x.classList.toggle("on",x===b));clearInterval(t2);GAMES[gi](true,true)});
const optsHTML=o=>`<div class="u7-opts">${o.map(x=>`<button type="button" class="u7-opt" data-o="${esc(x)}">${esc(x)}</button>`).join("")}</div>`;
function mark(box,pick,ans){box.querySelectorAll(".u7-opt").forEach(b=>{b.disabled=true;if(b.dataset.o===ans)b.classList.add("ok");else if(b.dataset.o===pick)b.classList.add("bad")})}
const fb=(ok,h)=>`<div class="u7-fb ${ok?"ok":"bad"}">${ok?"¡Muy bien! 答對了 👏<br>":"再想想 🤔<br>"}${h}</div>`;
const tmr=s=>{const x=Math.round(s);return String(Math.floor(x/60)).padStart(2,"0")+":"+String(x%60).padStart(2,"0")};

/* ===== 遊戲 1：變位擂台（54 題抽 10 題） ===== */
const P1=[];V.forEach((v,vi)=>v.forms.forEach((f,p)=>P1.push({vi,p,a:f,say:K(key(vi,p)),inf:K(lc(v.inf))})));
function opts1(it){const v=V[it.vi],E=ER[it.vi],pool=[];
 const er=it.p===0?E[0]:it.p===3?E[1]:null;if(er)pool.push(er);
 shuf(v.forms.filter((f,i)=>i!==it.p&&f!==it.a)).forEach(f=>{if(!pool.includes(f))pool.push(f)});
 return shuf([it.a].concat(pool.slice(0,3)))}
let s1=null;
function g1(fresh,play){if(fresh||!s1)s1={q:shuf(P1).slice(0,10),i:0,ok:0,pick:null};const st=s1;
 if(st.i>=st.q.length){const r=st.ok,c=r===10?"完美！一拳 KO 🥊":r>=8?"很強！變位抓到了 💪":r>=5?"不錯，再練一局會更穩 🙂":"先回去看一次大表，再來挑戰！";
  G.innerHTML=`<div class="u7-end"><div class="u7-big">答對 ${r} / 10</div><div>${c}</div><button type="button" class="u7-go" id="u7-g1r">再來一局 ›</button></div>`;
  G.querySelector("#u7-g1r").onclick=()=>{U();g1(true,true)};return}
 const it=st.q[st.i],v=V[it.vi],o=opts1(it);
 G.innerHTML=`<div class="u7-hd"><span>第 ${st.i+1} / 10 題</span><span>答對 ${st.ok}</span></div>
  <div class="u7-mu c">選出正確的變化形：</div>
  <div class="u7-qp">${PIC([v.ico,1])}</div>
  <div class="u7-q">${PN[it.p]} ＋ ${lc(v.inf)}</div><div class="u7-qs">${sp(it.inf,"聽不定詞","u7-qb")}</div>
  <div class="u7-mu c">${PZ[it.p]} ＋ ${esc(v.zh)}（${esc(PS.en[it.p]+" "+v.enf[it.p])}）</div>
  ${optsHTML(o)}<div id="u7-f1"></div>`;
 G.querySelectorAll(".u7-opt").forEach(b=>b.onclick=async()=>{U();if(st.pick)return;const pick=b.dataset.o,ok=pick===it.a;st.pick=pick;if(ok)st.ok++;
  mark(G,pick,it.a);xp("g1|"+it.say,ok);
  G.querySelector("#u7-f1").innerHTML=fb(ok,(ok?"":whyBad(it.vi,it.p,pick)+"<br>")+whyOk(it.vi,it.p)+'<div class="u7-fs">'+sp(it.say)+"</div>")+`<button type="button" class="u7-go" id="u7-n1">${st.i+1<st.q.length?"下一題 ›":"看結果 ›"}</button>`;
  G.querySelector("#u7-n1").onclick=()=>{U();if(typeof stop==="function")stop();st.i++;st.pick=null;g1(false,true)};
  await say([it.say])});
 if(play&&st.i<st.q.length)say([it.inf])}

/* ===== 遊戲 2：變位拼圖（選動詞；先點字卡、再點人稱格；整張完成才給一次 XP） ===== */
let s2=null;
const best2=vi=>{const b=(ld().g2best||{})[vi];return b?"最佳 "+tmr(b.t)+"・錯 "+b.e:"最佳：—"};
function g2(fresh,play,vi){if(vi==null)vi=s2?s2.vi:Math.floor(Math.random()*NV);
 if(fresh||!s2||s2.vi!==vi)s2={vi,left:shuf(V[vi].forms.map((f,p)=>p)),sel:null,err:0,t0:0,done:{}};
 const st=s2,v=V[vi];clearInterval(t2);v.forms.forEach(K);
 G.innerHTML=`<div class="u7-vp u7-vp2">${V.map((x,i)=>`<button type="button" data-v="${i}" class="${i===vi?"on":""}">${lc(x.inf)}</button>`).join("")}<button type="button" data-v="-1">🎲</button></div>
  <div class="u7-hd"><span>⏱ <b id="u7-tm">${tmr(st.t0?(Date.now()-st.t0)/1000:0)}</b></span><span>錯 <b id="u7-er">${st.err}</b> 次</span><span>${best2(vi)}</span></div>
  <div class="u7-mu c">先點一張字卡（會念出來），再點它屬於哪個人稱。</div>
  <div class="u7-pz"><table class="u7-t"><tbody>${v.forms.map((f,p)=>`<tr><th>${PN[p]}<small>${PZ[p]}</small></th><td class="u7-slot" data-p="${p}"><span class="u7-ph">放這裡</span></td></tr>`).join("")}</tbody></table></div>
  <div class="u7-tiles"></div><div id="u7-f2"></div>`;
 G.querySelectorAll(".u7-vp2 button").forEach(b=>b.onclick=()=>{U();if(typeof stop==="function")stop();g2(true,false,+b.dataset.v<0?Math.floor(Math.random()*NV):+b.dataset.v);});
 Object.keys(st.done).forEach(p=>fill(+p));drawTiles();if(st.t0&&st.left.length)tick();
 G.querySelectorAll(".u7-slot").forEach(td=>td.onclick=async()=>{U();const p=+td.dataset.p,f=G.querySelector("#u7-f2");if(st.done[p]){await say([key(vi,p)],td);return}
  if(st.sel==null){f.innerHTML=`<div class="u7-fb">先點下面一張字卡 👇</div>`;return}
  const q=st.sel;if(q===p){st.done[p]=1;st.left=st.left.filter(x=>x!==p);st.sel=null;fill(p);drawTiles();
   f.innerHTML=`<div class="u7-fb ok">✔ ${PN[p]} <b>${esc(v.forms[p])}</b> 放對了！<br>${whyOk(vi,p)}</div>`;
   if(!st.left.length){clearInterval(t2);const secs=(Date.now()-st.t0)/1000,d=ld();d.g2best=d.g2best||{};const b=d.g2best[vi],nb=!b||st.err<b.e||(st.err===b.e&&secs<b.t);if(nb){d.g2best[vi]={t:secs,e:st.err};sv(d)}
    xp("g2|"+v.inf,true);
    f.innerHTML+=`<div class="u7-end"><div class="u7-big">完成！🎉</div><div>用時 ${tmr(secs)}・錯 ${st.err} 次${nb?"・🏆 新紀錄！":""}</div><div class="u7-mu">${best2(vi)}</div><button type="button" class="u7-go" id="u7-g2r">再拼一次 ›</button></div>`;
    f.querySelector("#u7-g2r").onclick=()=>{U();if(typeof stop==="function")stop();g2(true,false,vi)}}
   await say([key(vi,p)],td)}
  else{st.err++;G.querySelector("#u7-er").textContent=st.err;td.classList.remove("u7-shk");void td.offsetWidth;td.classList.add("u7-shk");
   f.innerHTML=`<div class="u7-fb bad">✘ <b>${esc(v.forms[q])}</b> 不是 ${PN[p]}，它是 <b>${PN[q]}</b> 的變化。<br>${whyOk(vi,q)}</div>`}})}
function fill(p){const td=G.querySelector(`.u7-slot[data-p="${p}"]`);if(td){td.classList.add("done");td.innerHTML=`<b>${esc(V[s2.vi].forms[p])}</b>`;td.classList.toggle("chg",isChg(V[s2.vi],p))}}
function tick(){clearInterval(t2);t2=setInterval(()=>{const e=document.getElementById("u7-tm");if(!e||!s2||!s2.t0){clearInterval(t2);return}e.textContent=tmr((Date.now()-s2.t0)/1000)},500)}
function drawTiles(){const st=s2,v=V[st.vi],box=G.querySelector(".u7-tiles");
 box.innerHTML=st.left.map(p=>`<button type="button" class="u7-tile${st.sel===p?" sel":""}" data-p="${p}">${esc(v.forms[p])}</button>`).join("");
 box.querySelectorAll(".u7-tile").forEach(b=>b.onclick=()=>{U();if(!st.t0){st.t0=Date.now();tick()}const p=+b.dataset.p;st.sel=st.sel===p?null:p;drawTiles();
  const f=G.querySelector("#u7-f2");if(f&&!f.querySelector(".u7-end"))f.innerHTML=st.sel!=null?`<div class="u7-fb">選了 <b>${esc(v.forms[p])}</b>，點它屬於哪個人稱 ☝️</div>`:"";
  if(st.sel!=null)say([v.forms[p]]);else if(typeof stop==="function")stop()})}

/* ===== 遊戲 3：句子擂台（ej 26 題抽 12 題；和「其他」分頁小測驗同一份） ===== */
L.ej.forEach(q=>{K(q.say);K(q.qSay)});
const END={o:"陽性單數",a:"陰性單數",os:"陽性複數",as:"陰性複數"},endOf=w=>w.endsWith("os")?"os":w.endsWith("as")?"as":w.endsWith("o")?"o":w.endsWith("a")?"a":"";
const GW={oiendo:"oír 的 i 夾在母音中間要變 y：oyendo，不是 oiendo。",oyiendo:"oyendo 裡已經有 y，不能再加 i。",oyando:"-ando 是 -ar 動詞用的；oír 是 -ir 類，要用 -yendo。",
 iendo:"ir 的現在分詞要寫 yendo，不是 iendo。",ando:"-ando 是 -ar 動詞的結尾；ir 的現在分詞是 yendo。",vendo:"沒有 vendo 這個字；ir 的現在分詞是 yendo。"};
const AQW={tiene:"問「有沒有大頭」是<b>擁有</b> → tener：tiene。",es:"高矮是<b>本質</b> → ser：es。",está:"坐著是<b>狀態／位置</b> → estar：está。"};
function whyEj(q,pick,ok){
 if(q.type==="conj"){const base=whyOk(q.v,q.p);const who=q.subj&&q.subj!==PN[q.p]&&q.subj!=="Yo"&&q.subj!=="Tú"&&q.subj!=="Nosotros"&&q.subj!=="Vosotros"?`<b>${esc(q.subj)}</b> 的動詞變化跟 <b>${PN[q.p]}</b> 一樣。<br>`:"";return (ok?who+base:whyBad(q.v,q.p,pick)+"<br>"+who+base)}
 if(q.type==="ger"){return ok?(q.a==="oyendo"?"oír 的 i 夾在母音中間變 y → <b>oyendo</b>。":"ir 的現在分詞是不規則的 → <b>yendo</b>。"):(GW[pick]||"")+"<br>正確是 <b>"+esc(q.a)+"</b>。"}
 if(q.why==="adj"){const sub=(q.q.match(/Ella|las piernas|los brazos/)||[""])[0],e=END[endOf(q.a)],ok2=`<b>${esc(sub)}</b> 是${e}，形容詞要一致 → <b>${esc(q.a)}</b>（${e}）。`;
  if(ok)return ok2;const pe=END[endOf(pick)];return `<b>${esc(pick)}</b> 是${pe||"別的形式"}，但是這裡要${e}。<br>${ok2}`}
 const m=AQW[q.why];if(ok)return m;
 const wr=pick==="es"?"es 是本質（高矮、是什麼）":pick==="está"?"está 是狀態或位置":pick==="tiene"?"tiene 是擁有":pick==="tienes"?"tienes 是 tú 的形式，這裡主詞是 personaje（他／她）":pick==="son"||pick==="están"?"這題的主詞是單數的 tu personaje，動詞也要單數":"";
 return (wr?wr+"。<br>":"")+m}
let s3=null;
function g3(fresh,play){if(fresh||!s3)s3={q:shuf(L.ej).slice(0,12),i:0,ok:0,cb:0,best:0,pick:null,o:null};const st=s3,N=st.q.length;
 if(st.i>=N){const r=st.ok,t=r===N?"完美 KO！🏆":r>=9?"KO 勝！🥊":r>=6?"判定勝 👍":"這場被對手撐過了，再打一場！";
  G.innerHTML=`<div class="u7-end u7-ko"><div class="u7-kot">K.O.</div><div class="u7-big">${t}</div><div>答對 ${r} / ${N}・最佳連擊 ${st.best}</div><button type="button" class="u7-go" id="u7-g3r">再打一場 ›</button></div>`;
  G.querySelector("#u7-g3r").onclick=()=>{U();g3(true,true)};return}
 const it=st.q[st.i];if(!st.o)st.o=shuf(it.o);const hp=N-st.ok;
 G.innerHTML=`<div class="u7-hd"><span>第 ${st.i+1} / ${N} 回合</span><span>連擊 ${st.cb}</span></div>
  <div class="u7-hp"><span>🥊 對手 HP</span><div class="u7-bar"><i style="width:${hp/N*100}%"></i></div><b>${hp}</b></div>
  <div class="u7-q u7-ql">${esc(it.q).replace(/_{2,}/,'<span class="u7-blank">＿＿</span>')}</div><div class="u7-qs">${sp(it.qSay,"聽題目","u7-qb")}</div><div class="u7-mu c">${esc(it.zh)}</div>
  ${optsHTML(st.o)}<div id="u7-f3"></div>`;
 G.querySelectorAll(".u7-opt").forEach(b=>b.onclick=async()=>{U();if(st.pick)return;const pick=b.dataset.o,ok=pick===it.a;st.pick=pick;
  if(ok){st.ok++;st.cb++;st.best=Math.max(st.best,st.cb)}else st.cb=0;mark(G,pick,it.a);xp("g3|"+it.say,ok);
  const bar=G.querySelector(".u7-bar i");if(bar)bar.style.width=(N-st.ok)/N*100+"%";G.querySelector(".u7-hp b").textContent=N-st.ok;
  if(ok)G.querySelector(".u7-blank").textContent=it.a;
  G.querySelector("#u7-f3").innerHTML=fb(ok,(ok&&st.cb>=3?"🔥 "+st.cb+" 連擊！<br>":"")+whyEj(it,pick,ok)+"<br><b>"+esc(it.say)+"</b>"+'<div class="u7-fs">'+sp(it.say)+"</div>")+
   `<button type="button" class="u7-go" id="u7-n3">${st.i+1<N?"下一回合 ›":"看結果 ›"}</button>`;
  G.querySelector("#u7-n3").onclick=()=>{U();if(typeof stop==="function")stop();st.i++;st.pick=null;st.o=null;g3(false,true)};
  await say([it.say])});
 if(play)say([it.qSay])}

g1(true);
window.U7X={keys:()=>[...KEYS],P1:P1.length,ej:L.ej.length};

/* ===== scoped CSS（只作用 body.u7） ===== */
const css=document.createElement("style");css.textContent=`
body.u7{--u7o:#d9690b;--u7ob:#fff2e4;--u7b:#2f6fed;--u7bb:#e9f0ff;--u7r:#d7263d;--u7g:#1f9d55}
@media(prefers-color-scheme:dark){body.u7{--u7o:#ffa04d;--u7ob:#3a2a1b;--u7b:#7fa8ff;--u7bb:#1d2a45;--u7r:#ff6b7d;--u7g:#4cd08a}}
body.u7 #sec-t{font-size:18px;line-height:1.6}
body.u7 #u7{display:flex;flex-direction:column;gap:14px;margin-bottom:14px}
body.u7 #sec-t .box{scroll-margin-top:64px}body.u7 #texts{scroll-margin-top:64px}
body.u7 #sec-t h3{font-size:22px;margin:0;line-height:1.35}
body.u7 #sec-t p{margin:0}
body.u7 .u7-toc{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:2px 0 4px;scrollbar-width:thin}
body.u7 .u7-toc button{flex:0 0 auto;min-height:48px;padding:8px 16px;font-size:18px;font-weight:700;border-radius:24px;border:1px solid var(--ln);background:var(--cd);color:var(--fg)}
body.u7 .u7-note{font-size:15px;color:var(--mu);line-height:1.55}
body.u7 .u7-s{font-size:15px;color:var(--mu)}
body.u7 .u7-zh{font-size:17px;color:var(--mu);line-height:1.5}
body.u7 .u7-mu{color:var(--mu);font-size:16px}body.u7 .c{text-align:center}
body.u7 .u7-red{color:var(--u7r);font-weight:800}body.u7 .u7-or{color:var(--u7o);font-weight:800}body.u7 .u7-grn{color:var(--u7g);font-weight:800}
body.u7 .u7-k{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;background:var(--bg)}
body.u7 .u7-kr{border-left:5px solid var(--u7r)}body.u7 .u7-ko{background:var(--u7ob);border-left:5px solid var(--u7o)}body.u7 .u7-kg{border-left:5px solid var(--u7g)}
body.u7 .u7-ka0{border-left:5px solid var(--u7r)}body.u7 .u7-ka1{border-left:5px solid var(--u7o)}body.u7 .u7-ka2{border-left:5px solid var(--u7g)}
body.u7 .u7-say{display:inline-block;max-width:100%;text-align:left;font-size:22px;font-weight:700;line-height:1.35;padding:8px 12px;margin:2px 4px 2px 0;border-radius:10px;border:1px solid var(--ln);background:var(--cd);color:var(--fg);overflow-wrap:anywhere;cursor:pointer}
body.u7 .u7-say.u7-on,body.u7 .u7-cell.u7-on,body.u7 .u7-slot.u7-on{outline:3px solid var(--ac);background:var(--tint)}
body.u7 .u7-ex{display:flex;flex-direction:column;gap:6px}
body.u7 .u7-formula{font-size:22px;font-weight:800;text-align:center;line-height:1.4;padding:8px;border-radius:12px;background:var(--cd)}
body.u7 .u7-warn{padding:12px;border-radius:12px;background:#fff6d6;color:#1b1d24}
@media(prefers-color-scheme:dark){body.u7 .u7-warn{background:#3b3416;color:var(--fg)}}
body.u7 .u7-vg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
body.u7 .u7-vc{min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px;border-radius:12px;border:2px solid var(--ln);background:var(--cd);color:var(--fg);cursor:pointer}
body.u7 .u7-vc .im{width:40px;height:40px}body.u7 .u7-vc b{font-size:20px}body.u7 .u7-vc small{font-size:12px;color:var(--mu)}body.u7 .u7-vc span{font-size:15px}
body.u7 .u7-vc.on,body.u7 .u7-vp button.on{border-color:var(--ac);background:var(--ac);color:#fff}body.u7 .u7-vc.on small{color:#fff}
body.u7 .u7-cur{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;background:var(--bg)}
body.u7 .u7-curh{display:flex;gap:10px;align-items:center;font-size:19px}body.u7 .u7-curh .im{width:48px;height:48px;flex:none}
body.u7 .u7-link{align-self:flex-start;min-height:44px;padding:6px 14px;border-radius:22px;border:1px solid var(--ac);background:var(--cd);color:var(--ac);font-weight:700;font-size:17px}
body.u7 .u7-vp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
body.u7 .u7-vp button{min-width:0;min-height:48px;font-size:19px;font-weight:700;border-radius:12px;border:2px solid var(--ln);background:var(--cd);color:var(--fg);padding:4px}
body.u7 .u7-t{width:100%;border-collapse:separate;border-spacing:6px;table-layout:fixed}
body.u7 .u7-t th{font-size:20px;font-weight:800;text-align:left;width:34%;line-height:1.2}body.u7 .u7-t th small{display:block;font-size:14px;color:var(--mu);font-weight:600}
body.u7 .u7-t td{padding:0;height:76px}
body.u7 .u7-cell{width:100%;min-height:72px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:12px;border:2px solid var(--ln);background:var(--cd);color:var(--fg);padding:6px 4px;cursor:pointer}
body.u7 .u7-cell.chg,body.u7 .u7-slot.chg{border-color:var(--u7o);background:var(--u7ob)}body.u7 .u7-cell.st{border-color:var(--u7b);background:var(--u7bb)}
body.u7 .u7-cell.yo{border:3px solid var(--u7r)}
body.u7 .u7-cell b{font-size:26px;font-weight:800;line-height:1.1;overflow-wrap:anywhere}body.u7 .u7-cell small{font-size:14px;color:var(--mu);line-height:1.3}
body.u7 .u7-ger{font-size:18px;display:flex;flex-wrap:wrap;gap:4px;align-items:center}body.u7 .u7-ger b{font-size:24px}
body.u7 .u7-leg{font-size:14px;color:var(--mu);line-height:1.9}
body.u7 .u7-sw{display:inline-block;width:14px;height:14px;border-radius:4px;border:2px solid;vertical-align:-2px;margin:0 4px 0 8px}
body.u7 .u7-sw.chg{border-color:var(--u7o);background:var(--u7ob)}body.u7 .u7-sw.st{border-color:var(--u7b);background:var(--u7bb)}body.u7 .u7-sw.yo{border-color:var(--u7r)}
body.u7 .u7-boot{display:grid;grid-template-columns:2fr 1fr;gap:8px}
body.u7 .u7-bt,body.u7 .u7-bo{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px;border-radius:14px}body.u7 .u7-bo{grid-template-columns:1fr;align-content:start}
body.u7 .u7-bt{border:2px dashed var(--u7o)}body.u7 .u7-bo{border:2px dashed var(--u7b)}
body.u7 .u7-bt .u7-cell b,body.u7 .u7-bo .u7-cell b{font-size:22px}
body.u7 .u7-adjw{display:flex;flex-direction:column;gap:10px}
body.u7 .u7-adjc{padding:10px;border-radius:12px;background:var(--cd);border:1px solid var(--ln);display:flex;flex-direction:column;gap:8px}
body.u7 .u7-adjh{font-size:18px;font-weight:800;color:var(--ac)}
body.u7 .u7-adjr{display:flex;flex-direction:column;gap:4px}body.u7 .u7-adjt{font-size:22px}
body.u7 .u7-adjg{display:grid;grid-template-columns:1fr 1fr;gap:6px}
body.u7 .u7-bd{display:grid;grid-template-columns:1fr 1fr;gap:4px}
body.u7 .u7-cmp{display:flex;flex-direction:column;gap:8px}body.u7 .u7-cmp>div{display:flex;flex-direction:column;gap:2px}
body.u7 .u7-bad{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:var(--bg)}
body.u7 .u7-bad s,body.u7 .u7-k s,body.u7 .u7-warn s,body.u7 .u7-fb s{color:var(--bad)}
body.u7 .u7-bad s{font-size:22px;font-weight:700}
body.u7 .u7-tip{padding:12px;border-radius:12px;border:2px solid var(--ac);display:flex;flex-direction:column;gap:4px}body.u7 .u7-tip b{font-size:20px}
body.u7 .u7-gseg button{font-size:16px;font-weight:700;padding:10px 6px;min-height:48px}
body.u7 #u7-g{display:flex;flex-direction:column;gap:12px}body.u7 #u7-g>*{min-width:0}
body.u7 .u7-hd{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:16px;color:var(--mu);font-weight:700}
body.u7 .u7-qp{display:flex;justify-content:center}body.u7 .u7-qp .im{width:64px;height:64px}
body.u7 .u7-q{font-size:30px;font-weight:800;text-align:center;line-height:1.3;overflow-wrap:anywhere}
body.u7 .u7-ql{font-size:22px;line-height:1.35}
body.u7 .u7-qs{text-align:center;margin-top:-4px}body.u7 .u7-qb{min-height:52px;min-width:120px;text-align:center}
body.u7 .u7-fs{margin-top:8px}
body.u7 .u7-blank{color:var(--ac);border-bottom:3px solid var(--ac);padding:0 4px}
body.u7 .u7-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}
body.u7 .u7-opt,body.u7 .u7-go{flex:none;min-width:0;min-height:60px;font-size:24px;font-weight:800;border-radius:14px;border:2px solid var(--ln);background:var(--cd);color:var(--fg);overflow-wrap:anywhere;padding:8px}
body.u7 .u7-opt.ok{background:var(--ok);border-color:var(--ok);color:#fff}body.u7 .u7-opt.bad{border-color:var(--bad);color:var(--bad)}
body.u7 .u7-opt:disabled{opacity:1}body.u7 .u7-opt:disabled:not(.ok):not(.bad){opacity:.45}
body.u7 .u7-go{width:100%;background:var(--ac);border-color:var(--ac);color:#fff;font-size:22px}
body.u7 .u7-fb{font-size:18px;line-height:1.6;padding:12px;border-radius:12px;background:var(--bg);margin-bottom:10px}
body.u7 .u7-fb.ok{border-left:5px solid var(--ok)}body.u7 .u7-fb.bad{border-left:5px solid var(--bad)}
body.u7 .u7-end{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;font-size:19px;padding:12px 0}
body.u7 .u7-big{font-size:32px;font-weight:800}
body.u7 .u7-kot{font-size:64px;font-weight:900;color:var(--bad);letter-spacing:4px;line-height:1;animation:u7ko .6s ease-out}
@keyframes u7ko{0%{transform:scale(2.4) rotate(-12deg);opacity:0}70%{transform:scale(.9)}100%{transform:scale(1);opacity:1}}
body.u7 .u7-hp{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:700}
body.u7 .u7-bar{flex:1;height:14px;border-radius:7px;background:var(--ln);overflow:hidden}body.u7 .u7-bar i{display:block;height:100%;background:linear-gradient(90deg,#d7263d,#f5b301);transition:width .4s}
body.u7 .u7-slot{border-radius:12px;border:2px dashed var(--ln);text-align:center;cursor:pointer;vertical-align:middle}
body.u7 .u7-ph{font-size:14px;color:var(--mu)}
body.u7 .u7-slot.done{border-style:solid;background:var(--cd)}body.u7 .u7-slot.done:not(.chg){border-color:var(--u7b);background:var(--u7bb)}
body.u7 .u7-slot.done b{font-size:26px;font-weight:800}
body.u7 .u7-shk{animation:u7shk .4s}@keyframes u7shk{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
body.u7 .u7-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
body.u7 .u7-tile{min-width:0;min-height:56px;font-size:21px;font-weight:800;border-radius:12px;border:2px solid var(--ln);background:var(--cd);color:var(--fg);padding:4px;overflow-wrap:anywhere}
body.u7 .u7-tile.sel{border-color:var(--ac);background:var(--ac);color:#fff;transform:scale(1.05)}
body.u7 #sec-t .tx>b{font-size:22px!important}
body.u7 #sec-t .sn{font-size:22px;line-height:1.5}
body.u7 #sec-t .showzh .zhs{font-size:17px}body.u7 #sec-t .gl{font-size:16px}
body.u7 #sec-t .tx .mu{font-size:15px!important}

body.u7 .u7-ul{margin:8px 0 0;padding-left:1.2em;font-size:17px;line-height:1.6}
body.u7 .u7-sv{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
body.u7 .u7-sv .u7-say{font-size:18px;padding:8px 12px;min-height:44px}
body.u7 .u7-vocg{display:flex;flex-direction:column;gap:12px;margin-top:10px}

/* v10 響應式（≥768px；手機不變） */
@media (min-width:768px){
body.u7 .u7-toc{flex-wrap:wrap;overflow-x:visible}
}
@media (min-width:1024px){
body.u7 #u7-game{max-width:860px;width:100%;margin-left:auto;margin-right:auto}
body.u7 .u7-go{max-width:440px;align-self:center}
body.u7 .u7-tiles{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}
body.u7 .u7-cell b{font-size:28px}
}
@media (min-width:1024px){
body.u7 .u7-vg{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}
body.u7 .u7-adjw,body.u7 .u7-vocg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}
}
@media (min-width:1280px){
body.u7 .u7-adjw,body.u7 .u7-vocg{grid-template-columns:repeat(3,minmax(0,1fr))}
}

/* v11 講義圖 */
body.u7 .u7-bodyrow{display:flex;flex-direction:column;gap:10px}
body.u7 .u7-bodyfig{display:flex;flex-direction:column;gap:4px;min-width:0}
body.u7 .u7-bodycard{background:#fff;border:1px solid var(--ln);border-radius:14px;padding:6px 4px}
body.u7 .u7-bodysvg{display:block;width:100%;max-width:520px;height:auto;margin:0 auto;font-family:inherit}
body.u7 .u7-bl{cursor:pointer;outline:none}
body.u7 .u7-blbg{fill:#f3f5fa;stroke:#d5d9e4;stroke-width:1}
body.u7 .u7-ble{font-size:17px;font-weight:800;fill:#1a1a1a}
body.u7 .u7-blz{font-size:13px;fill:#4a4f5c}
body.u7 .u7-bl:hover .u7-blbg,body.u7 .u7-bl:focus .u7-blbg,body.u7 .u7-bl.u7-on .u7-blbg{fill:#e3ecff;stroke:var(--ac);stroke-width:2}
body.u7 .u7-bl.u7-on .u7-ble{fill:#1d4fd1}
body.u7 .u7-opp{display:grid;grid-template-columns:1fr;gap:10px}
body.u7 .u7-oppc{background:var(--cd);border:1px solid var(--ln);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:4px}
body.u7 .u7-opph{font-size:16px;font-weight:800;color:var(--ac);text-align:center}
body.u7 .u7-oppr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end;gap:4px}
body.u7 .u7-oppi{min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--fg);cursor:pointer}
body.u7 .u7-oppi:hover,body.u7 .u7-oppi:focus-visible{border-color:var(--ln)}
body.u7 .u7-oppi.u7-on{outline:3px solid var(--ac);background:var(--tint)}
body.u7 .u7-fig{width:64px;height:128px;display:block}
body.u7 .u7-oppi b{font-size:22px;line-height:1.2}
body.u7 .u7-oppi span{font-size:15px;color:var(--mu)}
body.u7 .u7-vs{font-size:22px;color:var(--mu);padding-bottom:30px}
body.u7 .u7-vp button{display:flex;align-items:center;justify-content:center;gap:6px}
body.u7 .u7-vp button .im{width:26px;height:26px;flex:none}
body.u7 #tx-st .story{display:flex;flex-direction:column;gap:14px}
body.u7 .u7-sc{display:flex;flex-direction:column;gap:8px;padding-top:10px;border-top:1px dashed var(--ln)}
body.u7 .u7-scn{margin:0;display:flex;flex-direction:column;align-items:center;gap:4px}
body.u7 .u7-scn img{display:block;width:100%;max-width:360px;height:auto;aspect-ratio:1/1;border-radius:14px;background:var(--bg)}
body.u7 .u7-scn figcaption{font-size:15px;color:var(--mu);text-align:center;line-height:1.4}
body.u7 .u7-sct{min-width:0}
@media (min-width:640px){
body.u7 .u7-opp{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (min-width:1024px){
body.u7 .u7-bodyrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:16px;align-items:center}
body.u7 .u7-sc{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:20px;align-items:start}
body.u7 .u7-scn img{max-width:300px}
}
`;document.head.appendChild(css);
})();
