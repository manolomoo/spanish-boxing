/* 單元 7｜動詞 Verbos 2（不規則動詞）＋ Adivina Quién（描述角色）（內容來自課堂講義 Verbos 2、Verbos 2 - Lista、Adivina Quién (Describe)、Verbos 2 - Practice、Verbos 2 - Historia: El Monstruo；音檔由 tools/gen_week07_audio.js 用 edge-tts 產生）
   卡片欄位：w 顯示的字、say 這張卡的音檔 key（預設同 w；也是練習紀錄的 key）、lang "en"＝英文卡（Jenny），其餘西文（Alvaro）、
   zh 中文、pos 標籤、tg 小卡標籤（預設同 pos）、parts 回音法要分開各走一輪的每一段（預設只有 say）、exs 顯示用的例字、
   alt「只念名詞」等第二顆按鈕念的字（不進回音週期）、ex 例句、exen 例句英文翻譯、en 這張卡本身的英文翻譯（英文翻譯只顯示＋單次念，不進回音週期）
   quiz＝講義 Verbos 2 - Practice 26 題（由 lab.ej 產生，和課文「句子擂台」同一份，v9 起改用講義原題）；autoQuiz＝另外自動出「西文↔中文」題。decks 口說練習；texts 課文分頁的跟讀（paras＝可跟讀的句子，[[…]]＝只顯示不念）；
   lab 課文分頁的資料（week07-extra.js 用）：verbs、pers、ej、adj、body、aq、vocab（故事單字）、say。
   講義筆誤：Ir／Dar 的 vosotros 講義寫 váis／dáis，現行拼法（RAE）沒有重音，網站一律用 vais／dais；de pié→de pie、enmedio→en medio；故事裡 éso→eso（不加重音）。 */
window.WEEK=(function(){
const LAB=(function(){
 /* 人稱：show＝顯示用（有斜線）、say＝音檔用（不含斜線） */
 const pers={show:["Yo","Tú","Ella / Él","Nosotros/as","Vosotros/as","Ellos/as"],say:["Yo","Tú","Ella","Nosotros","Vosotros","Ellos"],
  zh:["我","你","她／他","我們","你們","他們"],en:["I","you","she / he","we","you (pl.)","they"]};
 /* 9 個動詞。boot＝哪些人稱是「靴子」會變的格子（e→ie／o→ue／e→i 的詞幹變化；yo 的 -go／-oy 特殊形不算）；type：go＝yo-go、boot＝靴子、oy＝-oy 家族、y＝oír 的 i→y */
 const V=(inf,en,zh,ger,forms,type,boot,ico,bt,enf,exa,exen,gzh,gen)=>({inf,en,zh,ger,forms,type,boot,ico,bt,enf,ex:exa,exen,gzh,gen});
 const T=true,F=false;
 const verbs=[
  V("Tener","To have","有","teniendo",["tengo","tienes","tiene","tenemos","tenéis","tienen"],["go","boot"],[F,T,T,F,F,T],"1f932","e→ie",["have","have","has","have","have","have"],"Yo tengo un perro.","I have a dog.","正在有（tener 的現在分詞）","having"),
  V("Poder","To be able to","能、可以","pudiendo",["puedo","puedes","puede","podemos","podéis","pueden"],["boot"],[T,T,T,F,F,T],"1f4aa","o→ue",["can","can","can","can","can","can"],"Yo puedo ir allí.","I can go there.","正在能夠（poder 的現在分詞，o→u）","being able"),
  V("Decir","To say","說","diciendo",["digo","dices","dice","decimos","decís","dicen"],["go","boot"],[F,T,T,F,F,T],"1f4ac","e→i",["say","say","says","say","say","say"],"Ella dice hola.","She says hello.","正在說（decir 的現在分詞，e→i）","saying"),
  V("Oír","To hear","聽見","oyendo",["oigo","oyes","oye","oímos","oís","oyen"],["go","y"],[F,F,F,F,F,F],"1f442","",["hear","hear","hears","hear","hear","hear"],"Yo oigo música.","I hear music.","正在聽見（oír 的現在分詞，i→y）","hearing"),
  V("Ir","To go","去","yendo",["voy","vas","va","vamos","vais","van"],["oy"],[F,F,F,F,F,F],"1f6b6","",["go","go","goes","go","go","go"],"Yo voy a la escuela.","I go to school.","正在去（ir 的現在分詞，不規則）","going"),
  V("Venir","To come","來","viniendo",["vengo","vienes","viene","venimos","venís","vienen"],["go","boot"],[F,T,T,F,F,T],"1f3c3","e→ie",["come","come","comes","come","come","come"],"Yo vengo de Taiwán.","I come from Taiwan.","正在來（venir 的現在分詞）","coming"),
  V("Dar","To give","給","dando",["doy","das","da","damos","dais","dan"],["oy"],[F,F,F,F,F,F],"1f381","",["give","give","gives","give","give","give"],"Yo doy una fruta.","I give a fruit.","正在給（dar 的現在分詞）","giving"),
  V("Querer","To want","想要","queriendo",["quiero","quieres","quiere","queremos","queréis","quieren"],["boot"],[T,T,T,F,F,T],"2764","e→ie",["want","want","wants","want","want","want"],"Yo quiero agua.","I want water.","正在想要（querer 的現在分詞）","wanting"),
  V("Poner","To put","放","poniendo",["pongo","pones","pone","ponemos","ponéis","ponen"],["go"],[F,F,F,F,F,F],"1f4cc","",["put","put","puts","put","put","put"],"Yo pongo el teléfono aquí.","I put the phone here.","正在放（poner 的現在分詞）","putting")];
 /* 小測驗／句子擂台（v9）：講義 Verbos 2 - Practice 的 26 題。type 皆 conj；v 動詞索引、p 人稱索引（ustedes 用 5、vosotras 用 4）、subj＝題目主詞（給解說）。
    q＝講義原題（含不定詞提示與英文小註）；say＝填好答案、拿掉 (ir) 和英文註的完整句；qSay＝不含答案、保留不定詞當提示、不念英文註。選項裡的錯誤形式只顯示、不念。 */
 const ENGL=/\s*\((from|bark|because|party|buy|grandpa|under|when|now|emergency|inside|about|protect)\)/gi;
 const INF=/(ir|decir|poner|poder|querer|oír|venir|dar|tener)/i;
 const qs=q=>q.replace(/_{2,}/g,"").replace(ENGL,"").replace(new RegExp("\\s*\\("+INF.source+"\\)","gi")," $1").replace(/\s+([?.!,])/g,"$1").replace(/\s+/g," ").trim();
 const fillSay=(q,a)=>q.replace(new RegExp("_{2,}\\s*\\("+INF.source+"\\)","gi"),a).replace(ENGL,"").replace(/\s+([?.!,])/g,"$1").replace(/\s+/g," ").trim();
 const E=(q,a,o,zh,v,p,subj,why)=>({q,a,o,say:fillSay(q,a),zh,qSay:qs(q),type:"conj",v,p,subj,why});
 const ej=[
  E("Mi familia y yo __________ (ir) a la playa.","vamos",["vamos","voy","van","vais"],"我和家人去海邊。",4,3,"Mi familia y yo","irreg"),
  E("El profesor __________ (decir) que el examen es mañana en la escuela.","dice",["dice","digo","dices","dicen"],"老師說考試明天在學校。",2,2,"El profesor","boot"),
  E("Yo __________ (poner) la manzana y el vaso en la mesa.","pongo",["pongo","pones","pone","ponemos"],"我把蘋果和杯子放在桌上。",8,0,"Yo","go"),
  E("¿Tú __________ (poder) ver el sol desde (from) la ventana?","puedes",["puedes","puedo","puede","podemos"],"你從窗戶看得到太陽嗎？",1,1,"Tú","boot"),
  E("Los niños __________ (querer) jugar con las pelotas nuevas.","quieren",["quieren","quiere","queremos","queréis"],"孩子們想玩那些新球。",7,5,"Los niños","boot"),
  E("Nosotros __________ (oír) a los perros ladrar (bark) cerca del río.","oímos",["oímos","oigo","oyes","oyen"],"我們聽見狗在河邊叫。",3,3,"Nosotros","y"),
  E("Mi amigo __________ (venir) a la casa para estudiar conmigo.","viene",["viene","vengo","vienes","vienen"],"我的朋友來家裡跟我一起念書。",5,2,"Mi amigo","boot"),
  E("El papá le __________ (dar) un sombrero a Pepe porque (because) hace mucho sol.","da",["da","doy","das","dan"],"爸爸給 Pepe 一頂帽子，因為太陽很大。",6,2,"El papá","reg"),
  E("Vosotros __________ (tener) unas camisas muy bonitas para la fiesta (party).","tenéis",["tenéis","tienen","tenemos","tienes"],"你們有很漂亮的襯衫要去參加派對。",0,4,"Vosotros","nos"),
  E("¿Ustedes __________ (ir) a comprar (buy) unas latas de Coca-Cola?","van",["van","vais","vamos","voy"],"你們要去買幾罐可口可樂嗎？（ustedes 的變化跟 ellos 一樣）",4,5,"Ustedes","irreg"),
  E("Yo siempre __________ (decir) “¡Hasta luego!” a mis amigos.","digo",["digo","dice","dices","dicen"],"我總是跟朋友說「再見！」",2,0,"Yo","go"),
  E("Nosotros __________ (poner) los zapatos debajo (under) de la cama.","ponemos",["ponemos","pongo","ponen","ponéis"],"我們把鞋子放在床底下。",8,3,"Nosotros","reg"),
  E("¿Tú __________ (tener) el reloj de tu abuelo (grandpa)?","tienes",["tienes","tiene","tengo","tienen"],"你有你爺爺的手錶嗎？",0,1,"Tú","boot"),
  E("Los niños __________ (venir) de la escuela muy cansados.","vienen",["vienen","viene","venimos","vengo"],"孩子們從學校回來，非常累。",5,5,"Los niños","boot"),
  E("Yo no __________ (poder) ver mis zapatos.","puedo",["puedo","puedes","puede","podemos"],"我看不到我的鞋子。",1,0,"Yo","boot"),
  E("Vosotros __________ (querer) ir al río con los perros.","queréis",["queréis","quieren","queremos","quieres"],"你們想帶著狗去河邊。",7,4,"Vosotros","nos"),
  E("Las profesoras siempre __________ (dar) turrones buenos a sus alumnos.","dan",["dan","da","damos","das"],"女老師們總是給學生好吃的杏仁糖（turrón）。",6,5,"Las profesoras","reg"),
  E("¿Qué __________ (decir) vosotras sobre (about) las ventanas de la casa?","decís",["decís","dicen","decimos","dices"],"你們對這間房子的窗戶有什麼看法？（vosotras 的變化跟 vosotros 一樣）",2,4,"Vosotras","nos"),
  E("Nosotros __________ (tener) unas sombrillas para protegernos (protect) del sol.","tenemos",["tenemos","tienen","tenéis","tengo"],"我們有遮陽傘來擋太陽。",0,3,"Nosotros","nos"),
  E("Mi amiga __________ (poner) las pelotas dentro (inside) de la caja.","pone",["pone","pongo","pones","ponen"],"我的朋友（女）把球放進箱子裡。",8,2,"Mi amiga","reg"),
  E("Yo __________ (oír) a los niños jugar cuando (when) estoy en la playa.","oigo",["oigo","oyo","oyes","oímos"],"我在海邊的時候聽見孩子們在玩。",3,0,"Yo","go"),
  E("¿Tú __________ (querer) comer una manzana ahora (now)?","quieres",["quieres","quiere","quiero","quieren"],"你現在想吃一顆蘋果嗎？",7,1,"Tú","boot"),
  E("Las familias __________ (ir) al parque por la tarde.","van",["van","va","vamos","vais"],"那些家庭下午去公園。",4,5,"Las familias","irreg"),
  E("Ustedes __________ (poder) usar el teléfono si es una emergencia (emergency).","pueden",["pueden","podemos","podéis","puede"],"如果是緊急情況，你們可以使用電話。（ustedes 的變化跟 ellos 一樣）",1,5,"Ustedes","boot"),
  E("Yo __________ (dar) un vaso de agua a mi amigo.","doy",["doy","da","das","damos"],"我給朋友一杯水。",6,0,"Yo","oy"),
  E("Nosotros __________ (venir) a la playa felices.","venimos",["venimos","vienen","vengo","venís"],"我們開心地來到海邊。",5,3,"Nosotros","nos")];

 const adj=[
  {cat:"長度",en:"Length",rows:[
   {zh:"短",en:"short",forms:["corto","corta","cortos","cortas"],ex:"Las piernas cortas.",exen:"The short legs.",exzh:"短短的腿"},
   {zh:"長",en:"long",forms:["largo","larga","largos","largas"],ex:"La nariz larga.",exen:"The long nose.",exzh:"長長的鼻子"}]},
  {cat:"高度",en:"Height",rows:[
   {zh:"高",en:"tall",forms:["alto","alta","altos","altas"],ex:"Él es alto.",exen:"He is tall.",exzh:"他很高"},
   {zh:"矮",en:"short",forms:["bajo","baja","bajos","bajas"],ex:"Ella es baja.",exen:"She is short.",exzh:"她很矮"}]},
  {cat:"寬度",en:"Width",rows:[
   {zh:"胖",en:"fat",forms:["gordo","gorda","gordos","gordas"],ex:"Tiene los brazos gordos.",exen:"He has fat arms.",exzh:"他有粗粗的手臂"},
   {zh:"瘦",en:"slim",forms:["delgado","delgada","delgados","delgadas"],ex:"Tiene el torso delgado.",exen:"He has a slim torso.",exzh:"他有纖細的上半身"}]}];
 /* 身體與衣服詞（念的字同單字卡） */
 const body=[["La cabeza","頭"],["La ropa","衣服"],["Las piernas","腿"],["La nariz","鼻子"],["Los brazos","手臂"],["El torso","上半身／軀幹"]].map(([es,zh])=>({es,zh}));
 /* Adivina Quién：三類問句（tiene／es／está）與回答句型 */
 const aq={
  kinds:[
   {v:"tiene",h:"tiene ＋ 名詞（＋形容詞）",zh:"有……（擁有的東西）",ex:["¿Tiene la cabeza grande?","¿Tiene ropa roja?","¿Tiene algo en la cabeza?"],exzh:["有大大的頭嗎？","有穿紅色的衣服嗎？","頭上有東西嗎？"]},
   {v:"es",h:"es ＋ 形容詞／名詞",zh:"是……（本質：高矮、動物或人）",ex:["¿Es alto?","¿Es un animal?","¿Es una persona?"],exzh:["很高嗎？","是動物嗎？","是人嗎？"]},
   {v:"está",h:"está ＋ 形容詞／位置",zh:"在……（狀態、位置）",ex:["¿Está de pie?","¿Está sentado?","¿Está arriba, en medio o abajo?"],exzh:["站著嗎？","坐著嗎？","在上面、中間還是下面？"]}],
  ans:["Sí, mi personaje tiene la cabeza grande.","No, mi personaje no es alto.","Sí, mi personaje es alto.","Sí, mi personaje está sentado.","No, mi personaje no es una persona."],
  ansZh:["是的，我的角色有大大的頭。","不，我的角色不高。","是的，我的角色很高。","是的，我的角色坐著。","不，我的角色不是人。"],
  pat:"Sí / No, mi personaje (no) …",
  qs:["¿Tu personaje tiene la cabeza grande?","¿Tu personaje es alto?","¿Tu personaje está sentado?"]};
 /* 會念到的所有西文（gen_week07_audio.js／check_audio.js 會讀）；階段 2 可再補，gen 腳本可重跑 */
 const say=[];const put=s=>{if(s&&!say.includes(s))say.push(s)};
 verbs.forEach(v=>{put(v.inf.toLowerCase());put(v.ger)});                                         // 9 不定詞（小寫）、9 現在分詞（小寫）
 verbs.forEach(v=>v.forms.forEach((f,p)=>{put(pers.say[p]+" "+f);put(f)}));                         // 54 句「人稱＋動詞」、54 個變化形
 /* 故事 El Monstruo 的 Completa el Vocabulario（講義 12 項）＋故事關鍵名詞 monstruo／linterna */
 const vocab=[
  {es:"Silencioso",forms:["Silencioso","Silenciosa","Silenciosos","Silenciosas"],zh:"安靜的",en:"silent",ex:"La casa es grande y silenciosa.",exen:"The house is big and silent.",cat:"形容詞"},
  {es:"Arriba",forms:["Arriba"],zh:"樓上、上面",en:"upstairs / above",ex:"Mis amigos y yo estamos arriba.",exen:"My friends and I are upstairs.",cat:"位置"},
  {es:"Abajo",forms:["Abajo"],zh:"樓下、下面",en:"downstairs / below",ex:"El ruido viene de abajo.",exen:"The noise comes from downstairs.",cat:"位置"},
  {es:"Encendido",forms:["Encendido","Encendida","Encendidos","Encendidas"],zh:"開著的（燈、電視）",en:"on / turned on",ex:"La televisión está encendida.",exen:"The TV is on.",cat:"形容詞"},
  {es:"Ruido",forms:["Ruido"],zh:"聲音、噪音",en:"noise",ex:"Oímos un ruido grande.",exen:"We hear a loud noise.",cat:"名詞"},
  {es:"Escalera",forms:["Escalera"],zh:"樓梯；也可指梯子",en:"staircase / ladder",ex:"Oímos pasos en la escalera.",exen:"We hear steps on the staircase.",cat:"名詞"},
  {es:"Hacia nosotros",forms:["Hacia nosotros"],zh:"朝我們這邊",en:"towards us",ex:"Está viniendo hacia nosotros.",exen:"It is coming towards us.",cat:"片語"},
  {es:"Hacia la puerta",forms:["Hacia la puerta"],zh:"朝門口",en:"towards the door",ex:"Caminan hacia la puerta.",exen:"They walk towards the door.",cat:"片語"},
  {es:"Mano",forms:["Mano"],zh:"手",en:"hand",ex:"Ana da su mano a Marta.",exen:"Ana gives her hand to Marta.",cat:"名詞"},
  {es:"Habitación",forms:["Habitación"],zh:"房間",en:"room",ex:"Está caminando por la habitación.",exen:"It is walking around the room.",cat:"名詞"},
  {es:"Con cuidado",forms:["Con cuidado"],zh:"小心、謹慎地",en:"carefully",ex:"Vamos hacia la ventana con mucho cuidado.",exen:"We go towards the window very carefully.",cat:"片語"},
  {es:"Jardín",forms:["Jardín"],zh:"花園、庭院",en:"garden",ex:"¿Queréis saltar al jardín?",exen:"Do you want to jump into the garden?",cat:"名詞"},
  {es:"Monstruo",forms:["Monstruo"],zh:"怪物",en:"monster",ex:"El monstruo pone su mano en la puerta.",exen:"The monster puts its hand on the door.",cat:"名詞"},
  {es:"Linterna",forms:["Linterna"],zh:"手電筒、提燈",en:"flashlight / lantern",ex:"¿Tienes la linterna?",exen:"Do you have the flashlight?",cat:"名詞"}];
 ej.forEach(q=>{put(q.say);put(q.qSay)});
 adj.forEach(c=>c.rows.forEach(r=>{r.forms.forEach(put);put(r.ex)}));
 body.forEach(b=>put(b.es));aq.kinds.forEach(k=>k.ex.forEach(put));aq.ans.forEach(put);aq.qs.forEach(put);
 vocab.forEach(w=>{w.forms.forEach(put);put(w.ex)});
 ["Yo voy allí.","Yo vengo aquí.","Quiero comer.","Puedo ir.","No lo sé.","¡Vamos a la ventana!","Oh, es papá."].forEach(put);
 return {verbs,pers,ej,adj,body,aq,vocab,say};
})();
/* ===== 單字卡 ===== */
const V=LAB.verbs,PS=LAB.pers;
const inf=V.map(v=>Object.assign({w:v.inf,zh:v.zh,en:v.en,pos:"不定詞 Infinitivo",ex:v.ex,exen:v.exen}));
const ger=V.map(v=>({w:v.ger[0].toUpperCase()+v.ger.slice(1),zh:v.gzh,en:v.gen,pos:"現在分詞 Gerundio"}));
const ZH=["我","你","她／他","我們","你們","他們"];
const conj=V.map(v=>v.forms.map((f,p)=>({w:PS.show[p]+" "+f,say:PS.say[p]+" "+f,zh:ZH[p]+v.zh.split("、")[0],en:PS.en[p]+" "+v.enf[p],pos:v.inf.toLowerCase()+" → "+f})));
const eng=V.map(v=>({w:v.en,lang:"en",zh:v.zh.split("、")[0]+"（英文，對應 "+v.inf.toLowerCase()+"）",pos:"英文｜不定詞"}));
const Q=(w,zh,en,pos)=>({w,zh,en,pos:pos||"問句"});
const aqc=[
 Q("¿Tiene la cabeza grande?","有大大的頭嗎？","Does it have a big head?","問句・tiene"),
 Q("¿Tiene ropa roja?","有穿紅色的衣服嗎？","Does it have red clothes?","問句・tiene"),
 Q("¿Tiene algo en la cabeza?","頭上有東西嗎？","Does it have something on its head?","問句・tiene"),
 Q("¿Es alto?","很高嗎？","Is it tall?","問句・es"),
 Q("¿Es un animal?","是動物嗎？","Is it an animal?","問句・es"),
 Q("¿Es una persona?","是人嗎？","Is it a person?","問句・es"),
 Q("¿Está de pie?","站著嗎？","Is it standing?","問句・está"),
 Q("¿Está sentado?","坐著嗎？","Is it sitting?","問句・está"),
 Q("¿Está arriba, en medio o abajo?","在上面、中間還是下面？","Is it at the top, in the middle or at the bottom?","問句・está"),
 Q("Sí, mi personaje tiene la cabeza grande.","是的，我的角色有大大的頭。（回答：Sí / No, mi personaje (no) …）","Yes, my character has a big head.","回答句型"),
 Q("No, mi personaje no es alto.","不，我的角色不高。（回答：Sí / No, mi personaje (no) …）","No, my character is not tall.","回答句型")];
const AD=(w,say,parts,zh,ex,exen)=>({w,say,parts,zh,pos:"形容詞・性數四種形式",ex,exen});
const adjc=[
 AD("Corto / a / os / as","Corto",["Corto","Corta","Cortos","Cortas"],"短（長度）","Las piernas cortas.","The short legs."),
 AD("Largo / a / os / as","Largo",["Largo","Larga","Largos","Largas"],"長（長度）","La nariz larga.","The long nose."),
 AD("Alto / a / os / as","Alto",["Alto","Alta","Altos","Altas"],"高","Él es alto.","He is tall."),
 AD("Bajo / a / os / as","Bajo",["Bajo","Baja","Bajos","Bajas"],"矮","Ella es baja.","She is short."),
 AD("Gordo / a / os / as","Gordo",["Gordo","Gorda","Gordos","Gordas"],"胖","Tiene los brazos gordos.","He has fat arms."),
 AD("Delgado / a / os / as","Delgado",["Delgado","Delgada","Delgados","Delgadas"],"瘦","Tiene el torso delgado.","He has a slim torso."),
 {w:"Short",lang:"en",zh:"短／矮（英文；長度 corto、高度 bajo）",pos:"英文｜形容詞"},
 {w:"Long",lang:"en",zh:"長（英文，對應 largo）",pos:"英文｜形容詞"},
 {w:"Tall",lang:"en",zh:"高（英文，對應 alto）",pos:"英文｜形容詞"},
 {w:"Fat",lang:"en",zh:"胖（英文，對應 gordo）",pos:"英文｜形容詞"},
 {w:"Slim",lang:"en",zh:"瘦（英文，對應 delgado）",pos:"英文｜形容詞"}];
const BD=(w,zh,ex,exen)=>({w,zh,pos:"身體與衣服",ex,exen});
const bodyc=[
 BD("La cabeza","頭","Tiene la cabeza grande.","It has a big head."),
 BD("La ropa","衣服","Tiene ropa roja.","It has red clothes."),
 BD("Las piernas","腿","Las piernas son cortas.","The legs are short."),
 BD("La nariz","鼻子","La nariz es larga.","The nose is long."),
 BD("Los brazos","手臂","Los brazos son gordos.","The arms are fat."),
 BD("El torso","上半身／軀幹","El torso es delgado.","The torso is slim.")];
const CH=(w,zh,say)=>Object.assign({w,zh,pos:"角色 Personaje"},say?{say}:{});
const chars=[
 CH("Goku","悟空"),CH("Hola Kitty","凱蒂貓"),CH("El Ratón Mickey","米奇"),CH("La Ratona Minnie","米妮"),CH("Totoro","龍貓"),CH("El Pato Donald","唐老鴨"),
 CH("Winnie the Pooh","小熊維尼"),CH("Anpanman","麵包超人"),CH("La Reina Elsa","艾莎女王"),CH("Los Minions (Esbirro)","小小兵","Los Minions"),CH("Shin-chan","蠟筆小新"),
 CH("Doraemon","哆啦A夢"),CH("Detective Conan","名偵探柯南"),CH("Naruto","鳴人（火影忍者）"),CH("Bob Esponja","海綿寶寶"),CH("Peppa Pig (Pepa Cerdo)","佩佩豬","Peppa Pig"),
 CH("Pikachu","皮卡丘"),CH("Jigglypuff","胖丁"),CH("Squirtle","傑尼龜"),CH("Mario","瑪利歐")];
/* 故事單字卡（講義 Completa el Vocabulario 12 項＋monstruo／linterna）。形容詞四段走回音法；英文翻譯另做獨立卡。 */
const VDISP={Mano:"La mano",Habitación:"La habitación",Escalera:"La escalera",Jardín:"El jardín",Monstruo:"El monstruo",Linterna:"La linterna",Ruido:"El ruido",Silencioso:"Silencioso / a / os / as",Encendido:"Encendido / a / os / as"};
const VC=LAB.vocab.map(w=>{const card={w:VDISP[w.es]||w.es,say:w.es,zh:w.zh,pos:"故事單字・"+w.cat,ex:w.ex,exen:w.exen};if(w.forms.length>1)card.parts=w.forms;return card});
const VE=LAB.vocab.map(w=>({w:w.en[0].toUpperCase()+w.en.slice(1),lang:"en",zh:w.zh+"（英文，對應 "+w.es.toLowerCase()+"）",pos:"英文｜故事單字"}));
/* 小測驗：直接由 LAB.ej（課文「句子擂台」同一份）產生，題目／答案完全一致；選項順序固定但依題號輪轉，答案不會都在第一個 */
const PN=["Yo","Tú","Ella／Él","Nosotros","Vosotros","Ellos"];
const ZL=q=>q.type==="conj"?(q.subj&&q.subj!==PN[q.p]&&q.subj!=="Yo"&&q.subj!=="Tú"&&q.subj!=="Nosotros"&&q.subj!=="Vosotros"?q.subj+"（"+PN[q.p]+"）":PN[q.p])+"・"+V[q.v].inf.toLowerCase():q.type==="ger"?"現在分詞・"+V[q.v].inf.toLowerCase():"Adivina Quién・"+({tiene:"tener 擁有",es:"ser 本質",está:"estar 狀態／位置",adj:"形容詞性數一致"}[q.why]||"");
const QZ=LAB.ej.map((q,i)=>{const r=i%4;return {q:q.q,z:ZL(q)+"｜"+q.zh,o:q.o.slice(r).concat(q.o.slice(0,r)),a:q.a,say:q.say,show:q.say}});
/* 口說（v9）：講義 Practice 26 句＋故事 8 句＋Adivina Quién 8 句 */
const D=(q,a,pic,tag)=>({q,a:[a],pic,tag});
const DK=LAB.ej.map((q,i)=>D(q.zh+" 用 "+V[q.v].inf.toLowerCase()+" 說完整句。",q.say,[["1f3e0","1f3eb","1f34e","2600","26bd","1f415","1f465","1f454","1f455","1f379","1f44b","1f45e","231a","1f3eb","1f45e","1f415","1f36c","1f3e0","2600","26bd","1f3d6","1f34e","1f333","1f4f1","1f4a7","1f3d6"][i],1],"講義練習 "+(i+1)));
const DKST=[
 D("我們聽見很大的聲響，說：我們聽見一個很大的聲音。","Oímos un ruido grande.",["1f50a",1],"故事 El Monstruo"),
 D("Marta 聽到怪聲，問：那是什麼？","¿Qué es eso?",["1f914",1],"故事 El Monstruo"),
 D("你不知道那是什麼，說：我不知道。","No lo sé.",["1f937",1],"故事 El Monstruo"),
 D("Luis 問 Marta：你有手電筒嗎？","¿Tienes la linterna?",["1f526",1],"故事 El Monstruo"),
 D("你害怕，鑽到床底下，說：我到床底下去。","Voy debajo de la cama.",["1f6cf",1],"故事 El Monstruo"),
 D("Luis 喊：我們去窗戶那邊！","¡Vamos a la ventana!",["1f6aa",1],"故事 El Monstruo"),
 D("Ana 問大家：你們想跳到花園裡嗎？","¿Vosotros queréis saltar al jardín?",["1f33f",1],"故事 El Monstruo"),
 D("最後發現那是爸爸，Ana 說：噢，是爸爸。","Oh, es papá.",["1f468",1],"故事 El Monstruo")];
const DKAQ=[
 D("玩猜角色遊戲，問對方：你的角色有大大的頭嗎？","¿Tu personaje tiene la cabeza grande?",["1f464",1],"Adivina Quién"),
 D("玩猜角色遊戲，問對方：你的角色很高嗎？","¿Tu personaje es alto?",["1f4cf",1],"Adivina Quién"),
 D("玩猜角色遊戲，問對方：你的角色坐著嗎？","¿Tu personaje está sentado?",["1fa91",1],"Adivina Quién"),
 D("對方問你的角色高不高，你的角色很高，回答：是的，我的角色很高。","Sí, mi personaje es alto.",["2705",1],"Adivina Quién"),
 D("對方問你的角色是不是人，不是，回答：不，我的角色不是人。","No, mi personaje no es una persona.",["274c",1],"Adivina Quién"),
 D("你的角色是女生，個子矮，說：她很矮。","Ella es baja.",["2b07",1],"Adivina Quién・形容詞"),
 D("描述角色的腿，說：他有短短的腿。","Tiene las piernas cortas.",["1f9b5",1],"Adivina Quién・形容詞"),
 D("描述角色的手臂，說：他有粗粗的手臂。","Él tiene los brazos gordos.",["1f4aa",1],"Adivina Quién・形容詞")];
const G=(name,short,cards)=>({name,short,cards});
return {uid:"u7",n:7,name:"動詞 Verbos 2",autoQuiz:true,
groups:[
 G("動詞（不定詞）","不定詞",inf),
 G("現在分詞 Gerundio","現在分詞",ger),
 ...V.map((v,k)=>G(v.inf+" 變位",v.inf.toLowerCase(),conj[k])),
 G("英文 To have / To go…","英文動詞",eng),
 G("Adivina Quién 問句與回答","問句",aqc),
 G("形容詞（長度・高度・寬度）","形容詞",adjc),
 G("身體與衣服","身體",bodyc),
 G("角色 Personajes","角色",chars),
 G("故事單字 El Monstruo","故事單字",VC),
 G("故事英文 silent / noise…","故事英文",VE)],
quiz:QZ,
decks:[
 {name:"講義練習句",kind:"say",lab:"看到中文情境，先自己用西班牙文把講義練習句說出來：",items:DK},
 {name:"故事 El Monstruo",kind:"say",lab:"看到情境，先自己用西班牙文說說看：",items:DKST},
 {name:"Adivina Quién",kind:"say",lab:"看到情境，先自己用西班牙文說說看：",items:DKAQ}],
texts:[
 {id:"st",
  title:"講義故事：El Monstruo",
  tag:"可跟讀・點任一句可單獨聽（灰字是中文翻譯）。講義把 eso 寫成 éso（多了重音），這裡用正確拼法 eso。",
  paras:[
   ["La casa es grande y silenciosa.","Mis amigos y yo estamos arriba.","La televisión está encendida, pero nadie la mira.","Oímos un ruido grande.","El ruido viene de abajo."],
   ["¿Qué es eso? —dice Marta.","No lo sé —digo yo."],
   ["Queremos saber qué pasa, pero no podemos ir abajo.","De repente, oímos pasos lentos en la escalera: ¡está viniendo hacia nosotros!"],
   ["Marta, ¿tienes la linterna? —pregunta Luis.","No, no la tengo —dice ella."],
   ["Luis y Ana caminan hacia la puerta, pero yo voy debajo de la cama."],
   ["El monstruo pone su mano en la puerta. Es muy grande.","Yo pongo mis manos en mis ojos porque no quiero mirar.","Está caminando por la habitación."],
   ["¡Rápido! —dice Luis— ¡Vamos a la ventana!","Estamos yendo hacia la ventana con mucho cuidado.","Mis amigos dicen que el monstruo es grande y negro.","¿Vosotros queréis saltar al jardín? —pregunta Ana.","¡Sí! —dicen ellos."],
   ["Ellos ponen una escalera en la ventana.","Ana da su mano a Marta.","Todos vamos fuera de la casa y miramos hacia la casa.","El monstruo está en la casa, él mira desde la ventana enfadado."],
   ["Oh, es papá —dice Ana."]],
  zh:[
   ["房子又大又安靜。","我和朋友在樓上。","電視開著，可是沒有人在看。","我們聽見很大的聲響。","聲音從樓下傳來。"],
   ["「那是什麼？」Marta 說。","「我不知道。」我說。"],
   ["我們想知道發生什麼事，可是沒辦法下樓。","突然，我們聽見樓梯上緩慢的腳步聲：它正朝我們走來！"],
   ["「Marta，你有手電筒嗎？」Luis 問。","「沒有，我沒有。」她說。"],
   ["Luis 和 Ana 走向門口，可是我鑽到床底下。"],
   ["怪物把手放在門上。它非常大。","我用手遮住眼睛，因為我不想看。","它正在房間裡走。"],
   ["「快！」Luis 說：「我們去窗戶那邊！」","我們小心翼翼地走向窗戶。","我的朋友們說怪物又大又黑。","「你們想跳到花園裡嗎？」Ana 問。","「要！」他們說。"],
   ["他們把梯子架在窗戶上。（這裡的 escalera 是梯子）","Ana 把手伸給 Marta。","我們全部走到屋外，回頭看房子。","怪物還在屋裡，它從窗戶生氣地看著。"],
   ["「噢，是爸爸。」Ana 說。"]]},
 {id:"vb",
  title:"動詞例句",
  tag:"可跟讀・每個動詞兩句（灰字是中文翻譯）",
  paras:[
   ["Yo tengo un perro.","Ella tiene una familia grande."],["Tú puedes hablar español.","Nosotros podemos ir allí."],["Yo digo hola.","Ellos dicen que sí."],
   ["Yo oigo música.","¿Tú oyes eso?"],["Yo voy a la escuela.","Nosotros vamos al parque."],["Yo vengo de Taiwán.","Ella viene aquí."],
   ["Yo doy una fruta a mi amigo.","Ellos dan un libro."],["Yo quiero agua.","Nosotros queremos comer."],["Yo pongo el teléfono aquí.","Ella pone la fruta en la mesa."]],
  zh:[["我有一隻狗。","她有一個大家庭。"],["你會說西班牙文。","我們可以去那裡。"],["我說哈囉。","他們說好。"],["我聽到音樂。","你聽到那個嗎？"],["我去學校。","我們去公園。"],
   ["我來自台灣。","她來這裡。"],["我給朋友一個水果。","他們給一本書。"],["我要水。","我們想吃東西。"],["我把電話放在這裡。","她把水果放在桌上。"]]},
 {id:"adj",
  title:"講義形容詞例句",
  tag:"可跟讀・形容詞要和名詞的性別、單複數一致",
  paras:[["Las piernas cortas.","La nariz larga.","Él es alto.","Ella es baja.","Tiene los brazos gordos.","Tiene el torso delgado."]],
  zh:[["短短的腿。","長長的鼻子。","他很高。","她很矮。","他有粗粗的手臂。","他有纖細的上半身。"]]},
 {id:"aq",
  title:"Adivina Quién 問與答",
  tag:"可跟讀・猜角色遊戲：一人問、一人答",
  paras:[["¿Tu personaje tiene la cabeza grande?","Sí, mi personaje tiene la cabeza grande.","¿Tu personaje es alto?","No, mi personaje no es alto.","¿Tu personaje está sentado?","Sí, mi personaje está sentado."]],
  zh:[["你的角色有大大的頭嗎？","是的，我的角色有大大的頭。","你的角色很高嗎？","不，我的角色不高。","你的角色坐著嗎？","是的，我的角色坐著。"]]}],
lab:LAB};
})();
