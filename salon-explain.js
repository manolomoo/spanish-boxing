/* v38：句子重組（order）的白話分段拆解＋文法重點。key＝SALON_DATA.sen 的西文原句。
   格式：[ [語塊, 中文意思], ... , "文法重點" ]；最後的字串是文法重點。
   查不到的句子由 fallback() 自動拆解，不會只剩「依照課文語序」。 */
(()=>{
"use strict";
const M={
/* ===== 單元 0 ===== */
"La flor roja es bonita.":[["La flor roja","那朵紅花"],["es bonita","很漂亮"],"西文形容詞放在名詞後面：flor（花）＋roja（紅的）。形容詞要跟名詞一致：flor 是陰性，所以用 roja。es 是 ser（是）的第三人稱單數。"],
"El perro grande come.":[["El perro grande","那隻大狗"],["come","在吃"],"形容詞放名詞後面：perro（狗）＋grande（大的）。come 是 comer（吃）的第三人稱單數。"],
"Un gato negro duerme.":[["Un gato negro","一隻黑貓"],["duerme","在睡"],"形容詞放名詞後面：gato（貓）＋negro（黑的）。Un 是「一個／一隻」（陽性單數）。"],
"Yo soy feliz.":[["Yo","我"],["soy feliz","很快樂"],"soy 是 ser（是）的「我」形式：Yo soy＝我是。"],
"Los niños juegan en la playa.":[["Los niños","孩子們"],["juegan","玩"],["en la playa","在海灘"],"en 表示「在……」。地點放在動詞後面。"],
"Ella habla muy bien.":[["Ella","她"],["habla","說"],["muy bien","很好"],"muy（很）放在 bien（好）前面，修飾它。"],
/* ===== 單元 1、2：Hay 句型 ===== */
"Hay un perro en la foto.":[["Hay","有"],["un perro","一隻狗"],["en la foto","在照片裡"],"Hay 表示「有」，單數複數都用 Hay，不會變。un 是陽性單數「一隻」。"],
"Hay un profesor en la foto.":[["Hay","有"],["un profesor","一位男老師"],["en la foto","在照片裡"],"Hay 表示「有」，不會隨單複數改變。profesor 是陽性，所以用 un。"],
"Hay unas profesoras en la foto.":[["Hay","有"],["unas profesoras","一些女老師"],["en la foto","在照片裡"],"複數用 unas（一些，陰性複數）：profesora → profesoras，字尾加 s。"],
"Hay una ventana en la foto.":[["Hay","有"],["una ventana","一扇窗戶"],["en la foto","在照片裡"],"ventana 是陰性，所以用 una。Hay 開頭表示「有」。"],
"Hay unas ventanas en la foto.":[["Hay","有"],["unas ventanas","一些窗戶"],["en la foto","在照片裡"],"複數：una ventana → unas ventanas（一些窗戶）。"],
"Hay unos teléfonos en la foto.":[["Hay","有"],["unos teléfonos","一些電話"],["en la foto","在照片裡"],"複數：un teléfono → unos teléfonos（一些電話）。teléfono 是陽性。"],
"Hay un teléfono en la foto.":[["Hay","有"],["un teléfono","一支電話"],["en la foto","在照片裡"],"teléfono 是陽性單數，用 un。Hay 表示「有」。"],
"Hay unos sombreros en la foto.":[["Hay","有"],["unos sombreros","一些帽子"],["en la foto","在照片裡"],"複數：un sombrero → unos sombreros。sombrero 是陽性。"],
"Hay unas amigas en la foto.":[["Hay","有"],["unas amigas","一些女性朋友"],["en la foto","在照片裡"],"amiga 是女性朋友（陰性），複數用 unas amigas。"],
"Hay unos amigos en la foto.":[["Hay","有"],["unos amigos","一些朋友"],["en la foto","在照片裡"],"amigo 是陽性，複數用 unos amigos。"],
"Hay una familia en la foto.":[["Hay","有"],["una familia","一個家庭"],["en la foto","在照片裡"],"familia 雖然指一家人，文法上是陰性單數，所以用 una。"],
"Hay unas familias en la foto.":[["Hay","有"],["unas familias","一些家庭"],["en la foto","在照片裡"],"字尾是 a 的字變複數也是加 s：familia → familias。"],
"Hay una escuela en la foto.":[["Hay","有"],["una escuela","一所學校"],["en la foto","在照片裡"],"escuela 是陰性，用 una。en la foto＝在照片裡。"],
"Hay unas mesas en la foto.":[["Hay","有"],["unas mesas","一些桌子"],["en la foto","在照片裡"],"mesa 是陰性，複數用 unas mesas。"],
"Hay una manzana en la foto.":[["Hay","有"],["una manzana","一顆蘋果"],["en la foto","在照片裡"],"manzana 是陰性，用 una。"],
"Hay una playa en la foto.":[["Hay","有"],["una playa","一片海灘"],["en la foto","在照片裡"],"playa 是陰性，用 una。"],
"Hay una casa en la foto.":[["Hay","有"],["una casa","一間房子"],["en la foto","在照片裡"],"casa 是陰性，用 una。"],
"Hay unas camisas en la foto.":[["Hay","有"],["unas camisas","一些襯衫"],["en la foto","在照片裡"],"camisa 是陰性，複數用 unas camisas。"],
"Hay un vaso en la foto.":[["Hay","有"],["un vaso","一個杯子"],["en la foto","在照片裡"],"vaso 是陽性，用 un。"],
"Hay unos perros en la foto.":[["Hay","有"],["unos perros","一些狗"],["en la foto","在照片裡"],"perro 是陽性，複數用 unos perros。"],
"Hay un sombrero en la foto.":[["Hay","有"],["un sombrero","一頂帽子"],["en la foto","在照片裡"],"sombrero 是陽性，用 un。"],
"Hay un sol en la foto.":[["Hay","有"],["un sol","一個太陽"],["en la foto","在照片裡"],"sol 是陽性，用 un。"],
"Hay un reloj en la foto.":[["Hay","有"],["un reloj","一個時鐘／手錶"],["en la foto","在照片裡"],"reloj 是陽性，用 un。"],
"Hay una profesora en la foto.":[["Hay","有"],["una profesora","一位女老師"],["en la foto","在照片裡"],"profesora 是女老師（陰性），用 una。"],
"Hay unas sombrillas en la foto.":[["Hay","有"],["unas sombrillas","一些陽傘"],["en la foto","在照片裡"],"sombrilla 是陰性，複數用 unas sombrillas。"],
/* ===== 單元 2：Pepe 的海灘故事 ===== */
"Pepe, un niño muy curioso, se despertó en la cama.":[["Pepe","Pepe"],["un niño muy curioso","一個很好奇的男孩"],["se despertó","醒來了"],["en la cama","在床上"],"兩個逗號中間是補充說明：介紹 Pepe 是個很好奇的男孩。形容詞放名詞後：niño＋curioso。se despertó 是過去式「醒來了」。"],
"El niño miró por la ventana de la casa y vio el sol.":[["El niño","男孩"],["miró por la ventana","從窗戶往外看"],["de la casa","房子的"],["y vio el sol","並看見了太陽"],"mirar por la ventana＝從窗戶往外看。de 表示「……的」：la ventana de la casa＝房子的窗戶。y 連接兩個動作：miró（看了）和 vio（看見了），都是過去式。"],
"¡Era un día perfecto para ir a la playa!":[["¡Era","那是（過去）"],["un día perfecto","完美的一天"],["para ir a la playa!","去海灘的（日子）"],"Era 是 ser 的過去未完成式「那時是」。para＋原形動詞＝用來……／適合……：para ir＝去……的。西文驚嘆句前後都有驚嘆號：¡…!"],
"Preparó una manzana y un vaso.":[["Preparó","他準備了"],["una manzana","一顆蘋果"],["y un vaso","和一個杯子"],"Preparó 是 preparar 的過去式，主詞「他」省略了。y 連接兩個東西。"],
"Luego llamó a sus amigos.":[["Luego","然後"],["llamó a sus amigos","他打電話給朋友們"],"llamar a alguien＝打電話給某人，人當受詞時前面要加 a。sus＝他的（複數）。"],
"Eran unos amigos divertidos que siempre jugaban a la pelota.":[["Eran","他們是（過去）"],["unos amigos divertidos","一群有趣的朋友"],["que siempre jugaban a la pelota","總是在玩球的"],"que 引導說明：「……的朋友」。siempre（總是）放在動詞前。jugar a la pelota＝玩球。divertidos 形容 amigos，陽性複數。"],
"En la playa, había una familia que ya había llegado.":[["En la playa","在海灘上"],["había una familia","有一個家庭"],["que ya había llegado","已經先到了的"],"había 是 Hay 的過去式「那時有」。que 引導說明。ya había llegado＝已經到達了（過去完成）。"],
"Tenía unas sombrillas grandes y unas mesas para comer.":[["Tenía","（那裡）有（tener 的過去未完成式）"],["unas sombrillas grandes","幾把大陽傘"],["y","和"],["unas mesas para comer","幾張吃飯用的桌子"],"西文形容詞放在名詞後面：sombrillas（陽傘）＋grandes（大的）。para＋原形動詞＝用來……：para comer＝吃飯用的。y 連接兩樣東西。"],
"El papá de Pepe puso la sombrilla y sacó una lata de Coca-Cola.":[["El papá de Pepe","Pepe 的爸爸"],["puso la sombrilla","撐起陽傘"],["y sacó","並拿出"],["una lata de Coca-Cola","一罐可口可樂"],"de 表示「……的」：El papá de Pepe。puso（放／撐起）和 sacó（拿出）都是過去式，用 y 連接。una lata de…＝一罐……。"],
"Pepe y sus amigos jugaron con los perros cerca de la orilla.":[["Pepe y sus amigos","Pepe 和朋友們"],["jugaron con los perros","和狗狗玩"],["cerca de la orilla","在岸邊附近"],"主詞是兩個人以上，動詞用複數：jugaron（玩了）。jugar con＝和……玩。cerca de＝在……附近。"],
"De repente, vieron a un profesor que llevaba un sombrero.":[["De repente","突然"],["vieron a un profesor","他們看到一位老師"],["que llevaba un sombrero","戴著帽子的"],"看到「人」時，人前面要加 a：vieron a un profesor。que 引導說明：戴著帽子的（老師）。"],
"El profesor estaba hablando por el teléfono.":[["El profesor","老師"],["estaba hablando","正在說話"],["por el teléfono","透過電話"],"estar＋動詞-ndo＝正在做……：estaba hablando＝正在說話（過去進行）。hablar por teléfono＝講電話。"],
"Mientras jugaban, un gato negro se subió a una de las mesas.":[["Mientras jugaban","他們玩的時候"],["un gato negro","一隻黑貓"],["se subió a","跳上了"],["una de las mesas","其中一張桌子"],"Mientras＝當……的時候。形容詞放名詞後：gato＋negro。una de las mesas＝那些桌子中的一張。"],
"El gato miraba el río que tenía cerca.":[["El gato","貓"],["miraba el río","看著河"],["que tenía cerca","附近的（河）"],"miraba、tenía 是過去未完成式，描述當時持續的狀態。que tenía cerca＝它附近的（那條河）。"],
"La mamá de Pepe se puso una camisa limpia y dijo: «¡Hora de comer! ¿Dónde están los vasos?»":[["La mamá de Pepe","Pepe 的媽媽"],["se puso una camisa limpia","穿上一件乾淨的襯衫"],["y dijo:","並說："],["«¡Hora de comer!","「吃飯囉！"],["¿Dónde están los vasos?»","杯子在哪裡？」"],"ponerse＋衣服＝穿上。形容詞放名詞後：camisa＋limpia。¿Dónde están…?＝……在哪裡？西文問句前後都有問號：¿…?"],
"Un amigo de Pepe se puso los zapatos para ir a buscar algo, y Pepe miró el reloj.":[["Un amigo de Pepe","Pepe 的一個朋友"],["se puso los zapatos","穿上鞋子"],["para ir a buscar algo","為了去找東西"],["y Pepe miró el reloj","Pepe 看了看時鐘"],"para＋原形動詞＝為了……：para ir a buscar＝為了去找。miró 是過去式「看了」。"],
"¡Es tarde! La escuela empieza mañana temprano, dijo Pepe.":[["¡Es tarde!","很晚了！"],["La escuela empieza","學校開始（開學）"],["mañana temprano","明天一早"],["dijo Pepe","Pepe 說"],"dijo 是 decir（說）的過去式。說話的人放在句尾時，動詞在主詞前：dijo Pepe。"],
"Cogió la pelota y se fue.":[["Cogió la pelota","他拿起球"],["y se fue","就走了"],"Cogió 和 se fue 都是過去式。irse＝離開，se fue＝他走了。"],
"Al pasar por la calle principal, vio las ventanas de la escuela.":[["Al pasar","經過時"],["por la calle principal","大街"],["vio las ventanas","他看到窗戶"],["de la escuela","學校的"],"al＋原形動詞＝當……的時候：al pasar＝經過的時候。形容詞放名詞後：calle＋principal（主要的）。"],
"Volvió a casa contento. Fue un día genial en la playa con sus amigos.":[["Volvió a casa","他回家了"],["contento.","開心地"],["Fue un día genial","這是超棒的一天"],["en la playa","在海灘"],["con sus amigos","和朋友們"],"volver a casa＝回家。contento（開心的）形容主詞「他」。Fue 是 ser 的過去式「是」。con＝和……一起。"],
/* ===== 單元 4：Estar＋進行式 ===== */
"Hay un niño en la foto.":[["Hay","有"],["un niño","一個男孩"],["en la foto","在照片裡"],"niño 是陽性，用 un。Hay 表示「有」。"],
"El niño está cogiendo la pelota.":[["El niño","男孩"],["está cogiendo","正在拿"],["la pelota","球"],"estar＋動詞-ndo＝正在做……：está cogiendo＝正在拿。"],
"Hay una niña en la foto.":[["Hay","有"],["una niña","一個女孩"],["en la foto","在照片裡"],"niña 是陰性，用 una。"],
"La niña está leyendo.":[["La niña","女孩"],["está leyendo","正在閱讀"],"estar＋動詞-ndo＝正在做……：está leyendo＝正在閱讀（leer → leyendo）。"],
"Hay unos niños en la foto.":[["Hay","有"],["unos niños","一些小孩"],["en la foto","在照片裡"],"複數：un niño → unos niños。"],
"Los niños están jugando.":[["Los niños","小孩們"],["están jugando","正在玩"],"主詞是複數，estar 用 están：están jugando＝正在玩。"],
"La profesora está hablando.":[["La profesora","女老師"],["está hablando","正在說話"],"está hablando＝正在說話（hablar → hablando）。"],
"El perro está caminando en la playa.":[["El perro","狗"],["está caminando","正在散步"],["en la playa","在海灘上"],"está caminando＝正在走。地點 en la playa 放在句尾。"],
"Las amigas están mirando por la ventana.":[["Las amigas","女性朋友們"],["están mirando","正在看"],["por la ventana","窗外"],"複數主詞用 están。mirar por la ventana＝看窗外。"],
"Hay un gato en la foto.":[["Hay","有"],["un gato","一隻貓"],["en la foto","在照片裡"],"gato 是陽性，用 un。"],
"El gato está viendo la pelota.":[["El gato","貓"],["está viendo","正在看"],["la pelota","球"],"está viendo＝正在看（ver → viendo）。"],
"El profesor está haciendo una mesa.":[["El profesor","男老師"],["está haciendo","正在做"],["una mesa","一張桌子"],"está haciendo＝正在做（hacer → haciendo）。"],
"La familia está caminando a la escuela.":[["La familia","一家人"],["está caminando","正走路"],["a la escuela","去學校"],"familia 是單數，所以用 está。caminar a＝走路去……。"],
"Los amigos están hablando por teléfono.":[["Los amigos","朋友們"],["están hablando","正在說話"],["por teléfono","透過電話"],"複數主詞用 están。hablar por teléfono＝講電話。"],
"La niña está vistiendo una camisa.":[["La niña","女孩"],["está vistiendo","穿著"],["una camisa","一件襯衫"],"está vistiendo＝正在穿（vestir → vistiendo）。"],
/* ===== 單元 5：Ser、性數 ===== */
"El sol es masculino.":[["El sol","太陽（這個字）"],["es masculino","是陽性"],"es 是 ser 的第三人稱單數。masculino＝陽性的。"],
"La nube es femenina.":[["La nube","雲（這個字）"],["es femenina","是陰性"],"femenina＝陰性的。nube 是陰性，所以用 la。"],
"La palabra \"flor\" es femenina.":[["La palabra \"flor\"","「flor」這個詞"],["es femenina","是陰性"],"palabra＝單字／詞。引號裡是被討論的字。"],
"La palabra \"libro\" es masculina.":[["La palabra \"libro\"","「libro」這個詞"],["es masculina","是陽性"],"注意：這裡 masculina 用陰性字尾，因為它形容的是 la palabra（陰性）。"],
"\"Rojo\" es masculino y \"roja\" es femenino.":[["\"Rojo\" es masculino","rojo 是陽性"],["y","而"],["\"roja\" es femenino","roja 是陰性"],"y 連接兩個句子。顏色形容詞會變：rojo（陽性）／roja（陰性）。"],
"El agua es femenina, pero usa \"el\".":[["El agua es femenina","agua 是陰性"],["pero usa \"el\"","但冠詞用 el"],"pero＝但是。agua 是陰性，但因為開頭是重音的 a，單數時改用 el。"],
"Los cielos son masculinos.":[["Los cielos","那些天空"],["son masculinos","是陽性（複數）"],"複數主詞，ser 用 son。形容詞也變複數：masculinos。"],
"Las flores son femeninas.":[["Las flores","那些花"],["son femeninas","是陰性（複數）"],"複數主詞用 son，形容詞複數 femeninas。"],
"Un tomate es masculino.":[["Un tomate","番茄"],["es masculino","是陽性"],"字尾 -e 的字要記性別：tomate 是陽性。"],
"Una manzana es femenina.":[["Una manzana","蘋果"],["es femenina","是陰性"],"字尾 -a 的名詞大多是陰性。"],
"Tú eres bueno.":[["Tú","你"],["eres bueno","很好"],"eres 是 ser 的「你」形式。"],
"El reloj es negro.":[["El reloj","手錶"],["es negro","是黑色的"],"顏色放在動詞後面：es＋negro。"],
"La nube es blanca.":[["La nube","雲"],["es blanca","是白色的"],"顏色要跟名詞一致：nube 陰性 → blanca。"],
"Nosotros somos taiwaneses.":[["Nosotros","我們"],["somos taiwaneses","是台灣人"],"somos 是 ser 的「我們」形式。國籍複數加 -es：taiwanés → taiwaneses。"],
"Vosotros sois españoles.":[["Vosotros","你們"],["sois españoles","是西班牙人"],"sois 是 ser 的「你們（vosotros）」形式。"],
"Los ríos son azules.":[["Los ríos","那些河"],["son azules","是藍色的"],"複數：azul → azules。"],
"Las flores son rosas.":[["Las flores","那些花"],["son rosas","是粉紅色的"],"rosa 當顏色時複數加 s：rosas。"],
"La fruta es roja.":[["La fruta","水果"],["es roja","是紅色的"],"fruta 是陰性，顏色用 roja。"],
"Los lenguajes son difíciles.":[["Los lenguajes","那些語言"],["son difíciles","很難"],"複數：difícil → difíciles。"],
/* ===== 單元 6：指示詞 ===== */
"¿Qué es eso?":[["¿Qué","什麼"],["es eso?","那是"],"疑問詞 Qué 放句首。eso＝那個（不指明性別的「那件事／那個東西」）。"],
"Esto es difícil.":[["Esto","這（個東西）"],["es difícil","很難"],"esto＝這個，靠近說話的人。"],
"Este perro es pequeño.":[["Este perro","這隻狗"],["es pequeño","很小"],"este＝這個（陽性單數），放在名詞前，靠近說話的人。"],
"Esta fruta es buena.":[["Esta fruta","這個水果"],["es buena","很好"],"esta＝這個（陰性單數），fruta 是陰性。"],
"Estos niños están aquí.":[["Estos niños","這些孩子"],["están aquí","在這裡"],"estos＝這些（陽性複數）。aquí＝這裡。表示位置用 estar。"],
"Estas verduras son grandes.":[["Estas verduras","這些蔬菜"],["son grandes","很大"],"estas＝這些（陰性複數）。"],
"Ese teléfono está allí.":[["Ese teléfono","那支電話"],["está allí","在那裡"],"ese＝那個（陽性單數），離說話的人比較遠。allí＝那裡。"],
"Esa profesora es buena.":[["Esa profesora","那位女老師"],["es buena","很好"],"esa＝那個（陰性單數）。"],
"Esos ríos son grandes.":[["Esos ríos","那些河"],["son grandes","很大"],"esos＝那些（陽性複數）。"],
"Esas familias están allí.":[["Esas familias","那些家庭"],["están allí","在那裡"],"esas＝那些（陰性複數）。"],
"Este teléfono es pequeño.":[["Este teléfono","這支電話"],["es pequeño","很小"],"este＝這個（陽性單數），靠近說話的人。"],
"Ese perro es grande.":[["Ese perro","那隻狗"],["es grande","很大"],"ese＝那個（陽性單數），比較遠。"],
"Ese río es grande.":[["Ese río","那條河"],["es grande","很大"],"ese＝那個（陽性單數）。grande 不分陰陽。"],
"¿Qué es esto?":[["¿Qué","什麼"],["es esto?","這是"],"esto＝這個。疑問詞放句首，問號前後都要寫：¿…?"],
"Estas frutas son buenas.":[["Estas frutas","這些水果"],["son buenas","很好"],"estas＝這些（陰性複數），形容詞也複數：buenas。"],
"Eso es fácil.":[["Eso","那（個東西）"],["es fácil","很簡單"],"eso＝那個，不指明性別。"],
/* ===== 單元 7：猜猜我是誰、動詞、怪獸故事 ===== */
"¿Tiene la cabeza grande?":[["¿Tiene","有嗎"],["la cabeza grande?","大大的頭"],"Tiene 是 tener（有）的第三人稱。形容身體部位常用 la／los：la cabeza。形容詞在後：cabeza＋grande。"],
"¿Tiene ropa roja?":[["¿Tiene","有嗎／穿著嗎"],["ropa roja?","紅色的衣服"],"形容詞放名詞後：ropa＋roja。問句用 ¿…? 包起來。"],
"¿Tiene algo en la cabeza?":[["¿Tiene algo","有東西嗎"],["en la cabeza?","在頭上"],"algo＝某樣東西。en＝在……上。"],
"¿Es alto?":[["¿Es","是嗎"],["alto?","高的"],"Es 是 ser 的第三人稱。描述外型特徵用 ser。"],
"¿Es un animal?":[["¿Es","是嗎"],["un animal?","一隻動物"],"問身分用 ser：¿Es…?＝是……嗎？"],
"¿Es una persona?":[["¿Es","是嗎"],["una persona?","一個人"],"persona 是陰性，用 una。"],
"¿Está de pie?":[["¿Está","（他）在嗎"],["de pie?","站著"],"estar de pie＝站著。姿勢、狀態用 estar。"],
"¿Está sentado?":[["¿Está","（他）在嗎"],["sentado?","坐著的"],"estar sentado＝坐著。"],
"¿Está arriba, en medio o abajo?":[["¿Está","在嗎"],["arriba,","上面"],["en medio","中間"],["o abajo?","還是下面"],"o＝或者。arriba＝上面，abajo＝下面。"],
"Sí, mi personaje tiene la cabeza grande.":[["Sí,","是的"],["mi personaje","我的角色"],["tiene la cabeza grande","有大大的頭"],"mi＝我的。tiene＝有。形容詞在後：cabeza＋grande。"],
"No, mi personaje no es alto.":[["No,","不"],["mi personaje","我的角色"],["no es alto","不高"],"否定句在動詞前加 no：no es alto＝不高。開頭的 No 是回答「不」。"],
"Mi familia y yo vamos a la playa.":[["Mi familia y yo","我和家人"],["vamos","去"],["a la playa","海邊"],"「我和……」在西文是「……和我」，而且動詞用「我們」形式 vamos。ir a＝去……。"],
"El profesor dice que el examen es mañana en la escuela.":[["El profesor dice","老師說"],["que el examen es mañana","考試是明天"],["en la escuela","在學校"],"dice que…＝說……。que 連接後面的內容，不能省略。"],
"Yo pongo la manzana y el vaso en la mesa.":[["Yo pongo","我放"],["la manzana y el vaso","蘋果和杯子"],["en la mesa","在桌上"],"pongo 是 poner（放）的「我」形式。en la mesa＝在桌上。"],
"¿Tú puedes ver el sol desde la ventana?":[["¿Tú puedes","你能夠"],["ver el sol","看到太陽"],["desde la ventana?","從窗戶"],"poder＋原形動詞＝能夠……：puedes ver＝看得到。desde＝從……。"],
"Los niños quieren jugar con las pelotas nuevas.":[["Los niños quieren","孩子們想要"],["jugar con las pelotas nuevas","玩那些新球"],"querer＋原形動詞＝想要……：quieren jugar。形容詞在後且複數：pelotas＋nuevas。"],
"Nosotros oímos a los perros ladrar cerca del río.":[["Nosotros oímos","我們聽見"],["a los perros ladrar","狗在叫"],["cerca del río","在河邊附近"],"oír＋a＋人／動物＋原形動詞＝聽見……做……。del＝de＋el：cerca del río＝在河附近。"],
"Mi amigo viene a la casa para estudiar conmigo.":[["Mi amigo viene","我的朋友來"],["a la casa","到家裡"],["para estudiar conmigo","為了跟我一起念書"],"venir a＝來到……。para＋原形動詞＝為了……。conmigo＝和我一起。"],
"El papá le da un sombrero a Pepe porque hace mucho sol.":[["El papá le da","爸爸給（他）"],["un sombrero","一頂帽子"],["a Pepe","給 Pepe"],["porque hace mucho sol","因為太陽很大"],"dar＝給：le…a Pepe＝給 Pepe。porque＝因為。hace sol＝出太陽。"],
"Vosotros tenéis unas camisas muy bonitas para la fiesta.":[["Vosotros tenéis","你們有"],["unas camisas muy bonitas","很漂亮的襯衫"],["para la fiesta","派對用的"],"tenéis 是 tener 的「你們」形式。muy（很）＋形容詞。para＝用於……。"],
"¿Ustedes van a comprar unas latas de Coca-Cola?":[["¿Ustedes van a comprar","你們要去買嗎"],["unas latas de Coca-Cola?","幾罐可口可樂"],"ir a＋原形動詞＝將要……：van a comprar＝要去買。ustedes 的動詞變化跟 ellos 一樣。"],
"Yo siempre digo “¡Hasta luego!” a mis amigos.":[["Yo siempre digo","我總是說"],["“¡Hasta luego!”","「再見！」"],["a mis amigos","對我的朋友們"],"siempre（總是）放在動詞前。digo 是 decir 的「我」形式。decir algo a alguien＝對某人說……。"],
"Nosotros ponemos los zapatos debajo de la cama.":[["Nosotros ponemos","我們放"],["los zapatos","鞋子"],["debajo de la cama","在床底下"],"ponemos 是 poner 的「我們」形式。debajo de＝在……下面。"],
"¿Tú tienes el reloj de tu abuelo?":[["¿Tú tienes","你有嗎"],["el reloj","手錶"],["de tu abuelo?","你爺爺的"],"tienes 是 tener 的「你」形式。de＝……的，tu＝你的。"],
"Los niños vienen de la escuela muy cansados.":[["Los niños vienen","孩子們回來"],["de la escuela","從學校"],["muy cansados","非常累"],"venir de＝從……來。cansados 形容 los niños，陽性複數。"],
"Yo no puedo ver mis zapatos.":[["Yo no puedo","我不能"],["ver mis zapatos","看到我的鞋子"],"否定 no 放在動詞前。poder＋原形動詞＝能夠……。mis＝我的（複數）。"],
"Vosotros queréis ir al río con los perros.":[["Vosotros queréis","你們想要"],["ir al río","去河邊"],["con los perros","帶著狗"],"queréis 是 querer 的「你們」形式。al＝a＋el。con＝和……一起。"],
"Las profesoras siempre dan turrones buenos a sus alumnos.":[["Las profesoras siempre dan","女老師們總是給"],["turrones buenos","好吃的杏仁糖"],["a sus alumnos","給她們的學生"],"dan＝給（ellos 形式）。給的對象前面加 a：a sus alumnos。形容詞在後：turrones＋buenos。"],
"¿Qué decís vosotras sobre las ventanas de la casa?":[["¿Qué decís","你們說什麼"],["vosotras","你們（女性）"],["sobre las ventanas","關於窗戶"],["de la casa?","房子的"],"疑問詞 Qué 放句首。疑問句常把主詞放在動詞後面：decís vosotras。sobre＝關於。"],
"Nosotros tenemos unas sombrillas para protegernos del sol.":[["Nosotros tenemos","我們有"],["unas sombrillas","遮陽傘"],["para protegernos del sol","用來擋太陽"],"para＋原形動詞＝用來……。protegernos＝保護我們自己。del＝de＋el。"],
"Mi amiga pone las pelotas dentro de la caja.":[["Mi amiga pone","我的朋友（女）放"],["las pelotas","那些球"],["dentro de la caja","在箱子裡"],"dentro de＝在……裡面。"],
"Yo oigo a los niños jugar cuando estoy en la playa.":[["Yo oigo","我聽見"],["a los niños jugar","孩子們在玩"],["cuando estoy en la playa","當我在海邊的時候"],"oír a＋人＋原形動詞＝聽見某人做……。cuando＝當……的時候。"],
"¿Tú quieres comer una manzana ahora?":[["¿Tú quieres","你現在想要嗎"],["comer una manzana","吃一顆蘋果"],["ahora?","現在"],"querer＋原形動詞＝想要……。ahora＝現在，放句尾。"],
"Las familias van al parque por la tarde.":[["Las familias van","那些家庭去"],["al parque","公園"],["por la tarde","在下午"],"van 是 ir 的複數形式。al＝a＋el。por la tarde＝在下午。"],
"Ustedes pueden usar el teléfono si es una emergencia.":[["Ustedes pueden usar","你們可以使用"],["el teléfono","電話"],["si es una emergencia","如果是緊急情況"],"poder＋原形動詞＝可以……。si＝如果。"],
"Yo doy un vaso de agua a mi amigo.":[["Yo doy","我給"],["un vaso de agua","一杯水"],["a mi amigo","給我的朋友"],"doy 是 dar（給）的「我」形式。un vaso de agua＝一杯水。接受的人前面加 a。"],
"Nosotros venimos a la playa felices.":[["Nosotros venimos","我們來"],["a la playa","海邊"],["felices","開心地"],"venimos 是 venir 的「我們」形式。felices 形容 nosotros，複數。"],
"Oímos un ruido grande.":[["Oímos","我們聽見"],["un ruido grande","一個很大的聲音"],"形容詞在後：ruido＋grande。"],
"No lo sé.":[["No","不"],["lo sé","知道它"],"saber＝知道，sé＝我知道。lo 代替前面提到的事。否定 no 放最前面。"],
"¿Tienes la linterna?":[["¿Tienes","你有嗎"],["la linterna?","手電筒"],"tienes 是 tener 的「你」形式，主詞 tú 省略了。"],
"Voy debajo de la cama.":[["Voy","我去"],["debajo de la cama","床底下"],"Voy 是 ir（去）的「我」形式。debajo de＝在……下面。"],
"¡Vamos a la ventana!":[["¡Vamos","我們去吧"],["a la ventana!","窗戶那邊"],"Vamos＝我們走吧／我們去。ir a＝去……。"],
"¿Vosotros queréis saltar al jardín?":[["¿Vosotros queréis","你們想要嗎"],["saltar al jardín?","跳到花園裡"],"querer＋原形動詞＝想要……。saltar a＝跳到……。al＝a＋el。"],
"Oh, es papá.":[["Oh,","噢"],["es papá","是爸爸"],"es 是 ser 的第三人稱「是」。家人稱呼前常不加冠詞：es papá。"],
"¿Tu personaje tiene la cabeza grande?":[["¿Tu personaje","你的角色"],["tiene","有嗎"],["la cabeza grande?","大大的頭"],"tu＝你的。形容詞在後：cabeza＋grande。"],
"¿Tu personaje es alto?":[["¿Tu personaje","你的角色"],["es alto?","很高嗎"],"描述外型用 ser：es alto。"],
"¿Tu personaje está sentado?":[["¿Tu personaje","你的角色"],["está sentado?","坐著嗎"],"姿勢、狀態用 estar：está sentado＝坐著。"],
"Sí, mi personaje es alto.":[["Sí,","是的"],["mi personaje","我的角色"],["es alto","很高"],"mi＝我的。es alto＝很高。"],
"No, mi personaje no es una persona.":[["No,","不"],["mi personaje","我的角色"],["no es una persona","不是人"],"否定在動詞前加 no：no es＝不是。"],
"Ella es baja.":[["Ella","她"],["es baja","很矮"],"形容女生，形容詞用陰性：baja。"],
"Tiene las piernas cortas.":[["Tiene","他有"],["las piernas cortas","短短的腿"],"身體部位常用定冠詞 las／los。形容詞在後且複數：piernas＋cortas。"],
"Él tiene los brazos gordos.":[["Él tiene","他有"],["los brazos gordos","粗粗的手臂"],"形容詞在後且複數：brazos＋gordos。"],
"La casa es grande y silenciosa.":[["La casa es","房子是"],["grande","大的"],["y silenciosa","又安靜"],"y 連接兩個形容詞：grande y silenciosa＝又大又安靜。"],
"Mis amigos y yo estamos arriba.":[["Mis amigos y yo","我和朋友們"],["estamos arriba","在樓上"],"「我和……」動詞用「我們」形式 estamos。表示位置用 estar。arriba＝上面／樓上。"],
"La televisión está encendida, pero nadie la mira.":[["La televisión está encendida","電視開著"],["pero","可是"],["nadie la mira","沒有人看它"],"pero＝但是。nadie＝沒有人。la 代替 la televisión（它）。狀態用 estar：está encendida＝開著。"],
"El ruido viene de abajo.":[["El ruido","聲音"],["viene de abajo","從樓下傳來"],"viene 是 venir 的第三人稱。de abajo＝從下面。"],
"¿Qué es eso? —dice Marta.":[["¿Qué es eso?","那是什麼？"],["—dice Marta","Marta 說"],"破折號 — 表示後面是某人說的話。dice＝說（第三人稱）。"],
"No lo sé —digo yo.":[["No lo sé","我不知道"],["—digo yo","我說"],"digo 是 decir 的「我」形式。"],
"Queremos saber qué pasa, pero no podemos ir abajo.":[["Queremos saber","我們想知道"],["qué pasa,","發生什麼事"],["pero","可是"],["no podemos ir abajo","沒辦法下樓"],"querer＋原形動詞＝想要……。qué pasa＝發生什麼事。否定 no 在動詞前：no podemos。"],
"De repente, oímos pasos lentos en la escalera: ¡está viniendo hacia nosotros!":[["De repente,","突然"],["oímos pasos lentos","我們聽見緩慢的腳步聲"],["en la escalera:","在樓梯上"],["¡está viniendo hacia nosotros!","它正朝我們走來！"],"形容詞在後且複數：pasos＋lentos。estar＋動詞-ndo＝正在……：está viniendo。hacia＝朝向。"],
"Marta, ¿tienes la linterna? —pregunta Luis.":[["Marta,","Marta"],["¿tienes la linterna?","你有手電筒嗎？"],["—pregunta Luis","Luis 問"],"叫人的名字放句首，用逗號隔開。pregunta＝問。"],
"No, no la tengo —dice ella.":[["No,","沒有"],["no la tengo","我沒有它"],["—dice ella","她說"],"la 代替 la linterna。否定句：no＋la＋tengo。"],
"Luis y Ana caminan hacia la puerta, pero yo voy debajo de la cama.":[["Luis y Ana caminan","Luis 和 Ana 走"],["hacia la puerta,","朝門口"],["pero","可是"],["yo voy debajo de la cama","我到床底下"],"兩個主詞，動詞用複數 caminan。hacia＝朝向。pero＝但是。"],
"El monstruo pone su mano en la puerta. Es muy grande.":[["El monstruo pone","怪物放"],["su mano","它的手"],["en la puerta.","在門上"],["Es muy grande.","它非常大"],"su＝他的／它的。muy＋形容詞＝非常……。"],
"Yo pongo mis manos en mis ojos porque no quiero mirar.":[["Yo pongo","我放"],["mis manos","我的雙手"],["en mis ojos","在我的眼睛上"],["porque no quiero mirar","因為我不想看"],"porque＝因為。no quiero＋原形動詞＝不想……。"],
"Está caminando por la habitación.":[["Está caminando","它正在走"],["por la habitación","在房間裡"],"estar＋動詞-ndo＝正在……。por＝在……裡（四處）。"],
"¡Rápido! —dice Luis— ¡Vamos a la ventana!":[["¡Rápido!","快！"],["—dice Luis—","Luis 說"],["¡Vamos a la ventana!","我們去窗戶那邊！"],"插入的「某人說」前後都用破折號。Vamos a＝我們去……吧。"],
"Estamos yendo hacia la ventana con mucho cuidado.":[["Estamos yendo","我們正在去"],["hacia la ventana","朝窗戶"],["con mucho cuidado","非常小心地"],"estamos yendo＝正在去（進行式）。con mucho cuidado＝很小心地。"],
"Mis amigos dicen que el monstruo es grande y negro.":[["Mis amigos dicen","我的朋友們說"],["que el monstruo","怪物"],["es grande y negro","又大又黑"],"dicen que…＝說……。y 連接兩個形容詞。"],
"¿Vosotros queréis saltar al jardín? —pregunta Ana.":[["¿Vosotros queréis","你們想要嗎"],["saltar al jardín?","跳到花園裡"],["—pregunta Ana","Ana 問"],"querer＋原形動詞＝想要……。破折號後是發問的人。"],
"¡Sí! —dicen ellos.":[["¡Sí!","要！／是！"],["—dicen ellos","他們說"],"dicen 是 decir 的 ellos 形式。"],
"Ellos ponen una escalera en la ventana.":[["Ellos ponen","他們放"],["una escalera","一個梯子"],["en la ventana","在窗戶上"],"這裡的 escalera 是梯子。ponen 是 poner 的 ellos 形式。"],
"Ana da su mano a Marta.":[["Ana da","Ana 給"],["su mano","她的手"],["a Marta","給 Marta"],"da 是 dar（給）的第三人稱。接受的人前面加 a：a Marta。"],
"Todos vamos fuera de la casa y miramos hacia la casa.":[["Todos vamos","我們全部去"],["fuera de la casa","到房子外面"],["y miramos","並看"],["hacia la casa","朝房子"],"Todos＝全部的人，動詞用「我們」形式 vamos。fuera de＝在……外面。hacia＝朝向。"],
"El monstruo está en la casa, él mira desde la ventana enfadado.":[["El monstruo está en la casa,","怪物在屋裡"],["él mira","它看著"],["desde la ventana","從窗戶"],["enfadado","生氣地"],"位置用 estar：está en la casa。desde＝從……。enfadado（生氣的）形容 él。"],
"Oh, es papá —dice Ana.":[["Oh, es papá","噢，是爸爸"],["—dice Ana","Ana 說"],"破折號後是說話的人。"],
"Yo tengo un perro.":[["Yo tengo","我有"],["un perro","一隻狗"],"tengo 是 tener（有）的「我」形式。"],
"Ella tiene una familia grande.":[["Ella tiene","她有"],["una familia grande","一個大家庭"],"形容詞在後：familia＋grande。"],
"Tú puedes hablar español.":[["Tú puedes","你能夠"],["hablar español","說西班牙文"],"poder＋原形動詞＝能夠／會……。"],
"Nosotros podemos ir allí.":[["Nosotros podemos","我們可以"],["ir allí","去那裡"],"podemos 是 poder 的「我們」形式。allí＝那裡。"],
"Yo digo hola.":[["Yo digo","我說"],["hola","哈囉"],"digo 是 decir（說）的「我」形式。"],
"Ellos dicen que sí.":[["Ellos dicen","他們說"],["que sí","好／是的"],"decir que sí＝說好、答應。"],
"Yo oigo música.":[["Yo oigo","我聽到"],["música","音樂"],"oigo 是 oír（聽見）的「我」形式。"],
"¿Tú oyes eso?":[["¿Tú oyes","你聽到嗎"],["eso?","那個"],"oyes 是 oír 的「你」形式。eso＝那個。"],
"Yo voy a la escuela.":[["Yo voy","我去"],["a la escuela","學校"],"voy 是 ir（去）的「我」形式。ir a＝去……。"],
"Nosotros vamos al parque.":[["Nosotros vamos","我們去"],["al parque","公園"],"al＝a＋el：vamos al parque。"],
"Yo vengo de Taiwán.":[["Yo vengo","我來"],["de Taiwán","從台灣"],"vengo 是 venir 的「我」形式。venir de＝來自……。"],
"Ella viene aquí.":[["Ella viene","她來"],["aquí","這裡"],"viene 是 venir 的第三人稱。"],
"Yo doy una fruta a mi amigo.":[["Yo doy","我給"],["una fruta","一個水果"],["a mi amigo","給我的朋友"],"doy 是 dar 的「我」形式。接受的人前面加 a。"],
"Ellos dan un libro.":[["Ellos dan","他們給"],["un libro","一本書"],"dan 是 dar 的 ellos 形式。"],
"Yo quiero agua.":[["Yo quiero","我要"],["agua","水"],"quiero 是 querer（想要）的「我」形式。"],
"Nosotros queremos comer.":[["Nosotros queremos","我們想要"],["comer","吃東西"],"querer＋原形動詞＝想要……。"],
"Yo pongo el teléfono aquí.":[["Yo pongo","我放"],["el teléfono","電話"],["aquí","在這裡"],"pongo 是 poner 的「我」形式。"],
"Ella pone la fruta en la mesa.":[["Ella pone","她放"],["la fruta","水果"],["en la mesa","在桌上"],"en la mesa＝在桌上。"],
"Las piernas cortas.":[["Las piernas","腿"],["cortas","短短的"],"這是名詞片語，沒有動詞。形容詞在後且複數：piernas＋cortas。"],
"La nariz larga.":[["La nariz","鼻子"],["larga","長長的"],"名詞片語。形容詞在後：nariz＋larga。"],
"Él es alto.":[["Él","他"],["es alto","很高"],"描述外型用 ser。"],
"Tiene los brazos gordos.":[["Tiene","他有"],["los brazos gordos","粗粗的手臂"],"身體部位用 los。形容詞在後：brazos＋gordos。"],
"Tiene el torso delgado.":[["Tiene","他有"],["el torso delgado","纖細的上半身"],"形容詞在後：torso＋delgado。"],
"Sí, mi personaje está sentado.":[["Sí,","是的"],["mi personaje","我的角色"],["está sentado","坐著"],"姿勢用 estar：está sentado＝坐著。"]
};
const norm=s=>String(s||"").replace(/\s+/g," ").trim();
const IDX={};Object.keys(M).forEach(k=>{IDX[norm(k)]=M[k]});

/* ===== 自動拆解（後備）：查不到的句子也能給逐字意思與語序提示 ===== */
const G={
"yo":"我","tú":"你","él":"他","ella":"她","nosotros":"我們","vosotros":"你們","ustedes":"你們","ellos":"他們","ellas":"她們",
"el":"這／那（陽性）","la":"這／那（陰性）","los":"這些／那些","las":"這些／那些","un":"一個（陽性）","una":"一個（陰性）","unos":"一些（陽性）","unas":"一些（陰性）",
"mi":"我的","mis":"我的","tu":"你的","su":"他的","sus":"他們的","y":"和","o":"或","pero":"但是","porque":"因為","que":"……的／（連接）",
"en":"在","de":"的／從","del":"的（de＋el）","al":"到（a＋el）","a":"到／向","con":"和……一起","para":"為了／用來","por":"經由／因為","desde":"從",
"hay":"有","es":"是","son":"是","soy":"我是","está":"在／正在","están":"在／正在","tiene":"有","tengo":"我有","muy":"很","no":"不",
"sí":"是的","qué":"什麼","dónde":"哪裡","aquí":"這裡","allí":"那裡","arriba":"上面","abajo":"下面","grande":"大的","grandes":"大的"
};
const clean=w=>String(w).toLowerCase().replace(/^[¿¡«"“(—-]+/,"").replace(/[.,!?¿¡;:»"”)—]+$/,"");
function fallback(es,zh){
 const ws=norm(es).split(" ").filter(Boolean);
 const chunks=ws.map(w=>[w,G[clean(w)]||""]);
 const tips=["西文句子通常是「主詞＋動詞＋其他」，形容詞放在名詞後面。"];
 const low=ws.map(clean);
 if(low.includes("para"))tips.push("para＋原形動詞＝用來……／為了……。");
 if(low.includes("y"))tips.push("y＝和，用來連接兩個東西或兩件事。");
 if(/^[¿]/.test(norm(es)))tips.push("疑問詞放在句首，問句前後都有問號 ¿…?。");
 if(low.some(w=>/ndo$/.test(w))&&low.some(w=>/^(estoy|estás|está|estamos|estáis|están|estaba|estaban)$/.test(w)))tips.push("estar＋動詞-ndo＝正在做……。");
 return {chunks,tip:tips.join(""),auto:true,zh};
}
function lookup(es,zh){
 const hit=IDX[norm(es)];
 if(hit){const chunks=hit.filter(x=>Array.isArray(x)),tip=hit.filter(x=>typeof x==="string").join(" ");return {chunks,tip,auto:false,zh}}
 return fallback(es,zh);
}
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
/* 回傳可直接放進回饋卡的 HTML */
function html(es,zh){
 const x=lookup(es,zh);
 const lis=x.chunks.map(c=>`<li><b>${esc(c[0])}</b>${c[1]?` <span>＝ ${esc(c[1])}</span>`:""}</li>`).join("");
 return `<div class="sl-exp"><div class="sl-exp-h">📌 句型拆解</div><ul class="sl-exp-l">${lis}</ul>${x.tip?`<div class="sl-exp-t"><b>✏️ 文法重點：</b>${esc(x.tip)}</div>`:""}</div>`;
}
/* 提示用：第 idx 個字（0 起算）屬於哪個語塊 → {chunk:[西文,中文], start:是否語塊開頭} */
function chunkAt(es,idx){
 const x=lookup(es);let pos=0;
 for(const c of x.chunks){const n=norm(c[0]).split(" ").filter(Boolean).length;if(idx<pos+n)return {chunk:c,start:idx===pos,auto:x.auto};pos+=n}
 return null;
}
window.SalonExplain={map:M,lookup,html,fallback,chunkAt,count:Object.keys(M).length};
})();
