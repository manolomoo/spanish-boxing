/* 單元 7｜動詞 Verbos 2（不規則動詞）＋ Adivina Quién（描述角色）（內容來自課堂講義 Verbos 2、Verbos 2 - Lista、Adivina Quién (Describe)；音檔由 tools/gen_week07_audio.js 用 edge-tts 產生）
   卡片欄位：w 顯示的字、say 這張卡的音檔 key（預設同 w；也是練習紀錄的 key）、lang "en"＝英文卡（Jenny），其餘西文（Alvaro）、
   zh 中文、pos 標籤、tg 小卡標籤（預設同 pos）、parts 回音法要分開各走一輪的每一段（預設只有 say）、exs 顯示用的例字、
   alt「只念名詞」等第二顆按鈕念的字（不進回音週期）、ex 例句、exen 例句英文翻譯、en 這張卡本身的英文翻譯（英文翻譯只顯示＋單次念，不進回音週期）
   quiz＝26 題（由 lab.ej 產生，和階段 2 課文「句子擂台」同一份）；autoQuiz＝另外自動出「西文↔中文」題。decks 口說練習；texts 課文分頁的跟讀（paras＝可跟讀的句子，[[…]]＝只顯示不念）；
   lab 課文分頁的資料（階段 2 的 week07-extra.js 用）：verbs 9 個動詞、pers 人稱、ej 26 題、adj 形容詞表、body 身體詞、aq 問句與回答句型、say 會念到的所有西文。
   講義筆誤：Ir／Dar 的 vosotros 講義寫 váis／dáis，現行拼法（RAE）沒有重音，網站一律用 vais／dais；de pié→de pie、enmedio→en medio。 */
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
 /* 小測驗／句子擂台：26 題。type conj＝動詞變位、ger＝現在分詞、aq＝Adivina Quién；v 動詞索引（-1＝非這 9 個動詞）、p 人稱索引 0–5、why＝解說用類別。
    qSay＝題幹去掉空格（不含答案），句子擂台題目旁 🔊 念這句。選項裡的錯誤形式（oyo、oiendo…）只顯示、不念。 */
 const qs=q=>q.replace(/_{2,}/g,"").replace(/\s+([?.!,])/g,"$1").replace(/\s+/g," ").trim();
 const E=(q,a,o,zh,type,v,p,why)=>({q,a,o,say:q.replace(/_{2,}/,a),zh,qSay:qs(q),type,v,p,why});
 const ej=[
  E("Yo ______ un perro.","tengo",["tengo","tienes","tiene","tenemos"],"我有一隻狗。","conj",0,0,"go"),
  E("Ella ______ una familia grande.","tiene",["tiene","tienes","tengo","tienen"],"她有一個大家庭。","conj",0,2,"boot"),
  E("Tú ______ hablar español.","puedes",["puedes","puede","podemos","pueden"],"你會說西班牙文。","conj",1,1,"boot"),
  E("Nosotros ______ ir allí.","podemos",["podemos","puedo","pueden","podéis"],"我們可以去那裡。","conj",1,3,"nos"),
  E("Yo ______ hola.","digo",["digo","dices","dice","decimos"],"我說哈囉。","conj",2,0,"go"),
  E("Ellos ______ que sí.","dicen",["dicen","dice","decimos","dices"],"他們說好。","conj",2,5,"boot"),
  E("Yo ______ música.","oigo",["oigo","oyo","oye","oyes"],"我聽到音樂。","conj",3,0,"go"),
  E("¿Tú ______ eso?","oyes",["oyes","oye","oís","oímos"],"你聽到那個嗎？","conj",3,1,"y"),
  E("Yo ______ a la escuela.","voy",["voy","vas","va","vamos"],"我去學校。","conj",4,0,"oy"),
  E("Nosotros ______ al parque.","vamos",["vamos","vais","van","voy"],"我們去公園。","conj",4,3,"irreg"),
  E("Yo ______ de Taiwán.","vengo",["vengo","vienes","viene","vienen"],"我來自台灣。","conj",5,0,"go"),
  E("Ella ______ aquí.","viene",["viene","vienes","vengo","venimos"],"她來這裡。","conj",5,2,"boot"),
  E("Yo ______ una fruta a mi amigo.","doy",["doy","das","da","damos"],"我給朋友一個水果。","conj",6,0,"oy"),
  E("Ellos ______ un libro.","dan",["dan","da","damos","das"],"他們給一本書。","conj",6,5,"reg"),
  E("Yo ______ agua.","quiero",["quiero","quieres","quiere","queremos"],"我要水。","conj",7,0,"boot"),
  E("Nosotros ______ comer.","queremos",["queremos","quieren","quiero","queréis"],"我們想吃東西。","conj",7,3,"nos"),
  E("Yo ______ el teléfono aquí.","pongo",["pongo","pones","pone","ponemos"],"我把電話放在這裡。","conj",8,0,"go"),
  E("Ella ______ la fruta en la mesa.","pone",["pone","pones","pongo","ponen"],"她把水果放在桌上。","conj",8,2,"reg"),
  E("Yo estoy ______ música.","oyendo",["oyendo","oiendo","oyiendo","oyando"],"我正在聽音樂。","ger",3,0,"ger-y"),
  E("Nosotros estamos ______ a la escuela.","yendo",["yendo","iendo","ando","vendo"],"我們正在去學校。","ger",4,3,"ger-ir"),
  E("¿Tu personaje ______ la cabeza grande?","tiene",["tiene","es","está","tienes"],"你的角色有大大的頭嗎？","aq",0,2,"tiene"),
  E("¿Tu personaje ______ alto?","es",["es","tiene","está","son"],"你的角色很高嗎？","aq",-1,2,"es"),
  E("¿Tu personaje ______ sentado?","está",["está","es","tiene","están"],"你的角色坐著嗎？","aq",-1,2,"está"),
  E("Ella es ______.","baja",["baja","bajo","bajas","bajos"],"她很矮。","aq",-1,2,"adj"),
  E("Tiene las piernas ______.","cortas",["cortas","corto","cortos","corta"],"他有短短的腿。","aq",-1,2,"adj"),
  E("Tiene los brazos ______.","gordos",["gordos","gordo","gordas","gorda"],"他有粗粗的手臂。","aq",-1,2,"adj")];
 /* 形容詞表（講義那張）：每列 forms＝[陽單,陰單,陽複,陰複]、ex＝講義例句 */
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
 ej.forEach(q=>{put(q.say);put(q.qSay)});
 adj.forEach(c=>c.rows.forEach(r=>{r.forms.forEach(put);put(r.ex)}));
 body.forEach(b=>put(b.es));aq.kinds.forEach(k=>k.ex.forEach(put));aq.ans.forEach(put);aq.qs.forEach(put);
 ["Yo voy allí.","Yo vengo aquí.","Quiero comer.","Puedo ir."].forEach(put);
 return {verbs,pers,ej,adj,body,aq,say};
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
/* 小測驗：直接由 LAB.ej（課文「句子擂台」同一份）產生，題目／答案完全一致；選項順序固定但依題號輪轉，答案不會都在第一個 */
const PN=["Yo","Tú","Ella／Él","Nosotros","Vosotros","Ellos"];
const ZL=q=>q.type==="conj"?PN[q.p]+"・"+V[q.v].inf.toLowerCase():q.type==="ger"?"現在分詞・"+V[q.v].inf.toLowerCase():"Adivina Quién・"+({tiene:"tener 擁有",es:"ser 本質",está:"estar 狀態／位置",adj:"形容詞性數一致"}[q.why]||"");
const QZ=LAB.ej.map((q,i)=>{const r=i%4;return {q:q.q,z:ZL(q)+"｜"+q.zh,o:q.o.slice(r).concat(q.o.slice(0,r)),a:q.a,say:q.say,show:q.say}});
/* 口說：動詞 12 句＋Adivina Quién 8 句 */
const D=(q,a,pic,tag)=>({q,a:[a],pic,tag});
const DK=[
 D("你家有一隻狗，說：我有一隻狗。","Yo tengo un perro.",["1f415",1],"動詞・tener"),
 D("你想請朋友過來，問：你可以來這裡嗎？","¿Puedes venir aquí?",["1f3c3",1],"動詞・poder／venir"),
 D("你聽到有人在放音樂，說：我聽到音樂。","Yo oigo música.",["1f3b5",1],"動詞・oír"),
 D("早上要出門了，說：我去學校。","Yo voy a la escuela.",["1f3eb",1],"動詞・ir"),
 D("你和朋友要一起去公園，說：我們去公園。","Nosotros vamos al parque.",["1f333",1],"動詞・ir"),
 D("別人問你從哪裡來，說：我來自台灣。","Yo vengo de Taiwán.",["1f30f",1],"動詞・venir"),
 D("你把一個水果拿給朋友，說：我給朋友一個水果。","Yo doy una fruta a mi amigo.",["1f34e",1],"動詞・dar"),
 D("你口渴了，說：我要水。","Yo quiero agua.",["1f4a7",1],"動詞・querer"),
 D("你把手機放到桌上，說：我把電話放在這裡。","Yo pongo el teléfono aquí.",["1f4f1",1],"動詞・poner"),
 D("大家都同意，你說：他們說好。","Ellos dicen que sí.",["1f44d",1],"動詞・decir"),
 D("你介紹朋友，說：她有一個大家庭。","Ella tiene una familia grande.",["1f46a",1],"動詞・tener"),
 D("你和朋友都有空，說：我們可以去那裡。","Nosotros podemos ir allí.",["1f6b6",2],"動詞・poder／ir"),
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
 G("角色 Personajes","角色",chars)],
quiz:QZ,
decks:[{name:"看情境說動詞與描述",kind:"say",lab:"看到情境，先自己用西班牙文說說看：",items:DK}],
texts:[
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
