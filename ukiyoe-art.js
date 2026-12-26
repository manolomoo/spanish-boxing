const Uki=(()=>{
const ink='#1b1d24',cream='#fff2d4',red='#cc4032',blue='#264c69',gold='#efb347',green='#40735a',orange='#df893d';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const p=(d,c='none',w=3)=>`<path d="${d}" fill="${c}" stroke-width="${w}"/>`,
e=(x,y,r,h,c,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke-width="${w}"/>`,
g=(t,s,cl='')=>`<g transform="${t}" class="${cl}">${s}</g>`,
at=(x,y,k,s)=>g('translate('+x+' '+y+') scale('+k+')',s),
pair=f=>f()+g('translate(200 0) scale(-1 1)',f()),
flower=c=>repeat(5,i=>g('rotate('+72*i+')',p('M0 0Q-17 -12 -5 -21L0 -18L5 -21Q17 -12 0 0',c,1.3)))+e(0,0,4,4,gold,1);
const defs=`<defs>
<pattern id="waves" width="60" height="30" patternUnits="userSpaceOnUse">${[-30,0,30,60,90].map(x=>at(x,x%60?30:45,1,repeat(5,i=>e(0,0,30-i*6,30-i*6,'var(--sea)',1.4)))).join('')}</pattern>
<pattern id="cloth" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 0L24 24M0 24L24 0M12 0V24M0 12H24M0 12L12 0L24 12L12 24Z" stroke="#fff3ce" opacity=".53" stroke-width=".9" fill="none"/></pattern>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset=".48" stop-color="var(--haze)"/><stop offset="1" stop-color="#efbd83"/></linearGradient>
<filter id="paper"><feTurbulence baseFrequency=".53" numOctaves="3" stitchTiles="stitch"/></filter></defs>`;
function figure(name,o={}){
const dog=name=='perro',cat=name=='gato',bear=name=='oso',monster=name=='monstruo',animal=dog||cat||bear||monster,teacher=name.startsWith('profesor'),girl=name.endsWith('a'),hair=o.hair||ink,
fur=dog?o.color||orange:monster?'#63928a':bear?'#ad6842':o.color&&cat?o.color:cream,
coat=o.coat||o.color||(girl?red:blue),face=animal?fur:'#ffdaaa',
robe='M75 117Q34 119 23 173L51 187L57 172L51 201Q100 212 149 201L143 172L149 187L177 173Q166 119 125 117Z';
let body=pair(()=>e(73,201,21,10,cream))+p(robe,coat)+p(robe,'url(#cloth)',0)+p('M70 125L115 173H96L56 134M129 124L86 174H104L144 134',cream)+p('M54 165Q100 173 146 165V185Q100 192 54 185Z',gold)+pair(()=>e(41,173,12,11,face));
if(dog)body=p('M132 186C211 181 194 94 155 126C126 150 174 163 170 138Q184 160 138 162Z',fur)+p('M55 104Q43 134 48 162Q15 200 71 201H136Q181 195 153 160L142 108Z',fur)+e(100,161,37,39,cream,0)+pair(()=>p('M57 158L61 188Q43 210 79 209Q92 208 87 184L87 170',fur)+p('M59 194Q46 211 80 209Q91 208 88 194Q71 186 59 194',cream,1.7)+p('M69 203L68 208M77 203V208','none',1.6))+p('M41 111L52 141L99 164L150 139L160 111Z',o.coat||red)+p('M41 111L52 141L99 164L150 139L160 111Z','url(#cloth)',0)+e(100,154,11,11,gold)+p('M92 153H108M100 155V163');
const ear=dog||cat?pair(()=>p('M30 68Q22 12 33 7Q45 2 79 37Z',cat?orange:fur)+p('M39 48L38 21L61 38Z','#f19c87',1.6)):bear?pair(()=>e(40,40,25,25,fur)+e(40,40,14,14,'#f3b68b')):monster?pair(()=>p('M50 48Q24 30 43 4Q45 23 78 25Z',gold)):e(100,33,40,29,hair);
if(cat)body=p('M63 191Q-3 196 18 130Q24 114 32 124Q35 128 31 141Q26 164 61 162Z',orange)+body;
let head=ear+p('M31 66C44 9 153 8 169 66Q203 133 100 135Q-3 133 31 66Z',face);
if(dog||cat)head+=p('M26 85Q48 76 71 96Q100 79 129 96Q152 76 174 85C180 148 20 148 26 85',cream,0)+pair(()=>e(69,60,9,4,cream,0));
if(dog)head+=pair(()=>p('M40 30L48 40M49 49L55 44M32 75L40 70M34 80L40 76','none',1.6));
if(cat)head+=p('M41 49Q63 21 96 26Q95 52 41 49',orange,0)+p('M96 26Q134 20 158 50Q119 57 96 26',ink,0)+pair(()=>p('M42 98L13 93M43 105L16 110M46 111L25 123','none',2));
if(!animal)head+=p('M28 78Q15 19 100 20Q184 18 172 78Q140 74 112 39Q98 62 57 59L72 48Q43 70 28 78',hair)+pair(()=>p('M51 67Q62 61 76 64','none',2));
head+=pair(()=>e(49,99,12,6,'#ed8c7b',0)+(o.mood=='happy'?p('M55 84Q65 68 75 84'):e(65,81,10,12,monster?gold:ink,1)+e(63,78,3.6,4,'white',0)));
head+=(animal?p('M92 95Q100 90 108 95Q104 103 100 103Q96 103 92 95',ink)+p('M100 102Q94 112 85 105M100 102Q106 112 115 105'):'')+(o.mood=='surprised'?e(100,113,6,6,red):p(animal?'M91 108Q100 129 109 108Q104 109 100 104Q96 109 91 108Z':'M89 101Q100 118 111 101Z','#ee8076',2));
if(teacher||o.glasses)head+=pair(()=>e(65,82,25,23,'none')+p('M90 82H100'));
if(o.nose)head+=p('M97 84Q120 82 123 92Q124 100 98 97',face);
if(girl&&!animal)head+=at(157,46,.8,flower(gold));
if(o.cap)head+=p('M35 42Q71 -28 151 26L174 43H35Z',o.cap);
if(o.curly)head+=repeat(8,i=>e(39+i*17,29+Math.pow(i-3.5,2)*2,14,14,hair,2));
if(o.seated)body=prop('silla','#85452a')+body+pair(()=>e(71,190,29,19,coat)+e(72,203,18,8,cream));
if(monster)head+=pair(()=>p('M32 63L14 73L24 78L9 98L29 96L21 116L48 111',fur)+p('M43 69L55 64L67 66','none',4));
if(o.bow)head+=p('M100 24Q47 -16 55 40L100 29Q148 51 145 3Z','#985299');
if(o.point)body+=p('M126 147L158 133Q175 110 180 126L194 121Q211 130 177 146Q181 162 158 161L138 177Z',cream)+p('M120 140L152 129L163 171L127 189',coat);
if(teacher)body+=g('rotate(-18 47 161)',p('M34 132H59V191H34Z',cream)+p('M31 132H62M31 191H62M40 145H53M40 153H53'));
return body+g(o.big?'translate(-10 -2) scale(1.1)':'',head,'head')+(monster?at(124,116,.44,prop('eso')):'')
}
function prop(n,c){
let a=c||red;
switch(n){
case 'manzana':case 'tomate':return p('M100 57C-3 6 9 214 100 182C191 214 203 6 100 57Z',a)+p('M99 58Q97 30 111 16','none',7)+p(n=='tomate'?'M100 45L147 38L125 52L141 76L99 59L64 76L77 51L52 42Z':'M99 48Q58 57 53 21Q90 15 99 48',green)+p('M48 104Q48 80 66 74', 'none',6);
case 'fruta':case 'verdura':return [26,93,61].map((x,i)=>at(x,34-i%2*30,.51,prop(n=='fruta'?'manzana':'hoja',[red,gold,green][i]))).join('')+p('M17 105H183L159 178H41Z','#bb773b')+p('M17 105H183L159 178H41Z','url(#cloth)');
case 'hoja':return p('M44 168Q-4 51 167 22Q196 197 44 168L22 191L149 49',c||green);
case 'teléfono':return p('M50 20H150V199H50Z',ink)+p('M56 38H144V175H56Z','#93c6c5')+e(100,187,7,7,cream)+at(100,105,1.6,flower(red));
case 'esto':return p('M21 90Q20 31 61 31H139Q180 31 179 90V178H21Z','#a64b30')+p('M40 34V177H55V32M145 32V177H160V34M21 85H179V101H21Z',gold)+e(100,103,21,21,gold)+p('M100 95V113','none',7);
case 'eso':return p('M72 31V8H128V31M72 172V204H128V172',ink)+e(100,103,64,83,c||gold)+repeat(8,i=>p('M45 '+(55+i*14)+'h110','none',1))+at(100,105,1.55,flower(red));
case 'sombrero':return e(100,140,93,30,a)+p('M43 133Q51 -53 157 133Z',a)+p('M47 109H151L158 133H42Z',gold);
case 'flor':return p('M100 90V201Q99 140 166 133Q157 172 100 178',green)+at(100,82,3,flower(a));
case 'silla':case 'mesa':return (n=='silla'?p('M36 123V28H164V123Z',a):'')+p('M23 110H177V133H163V201H144V133H56V201H37V133H23Z',a);
case 'libro':return p('M12 44Q54 24 100 52Q146 24 188 44V174Q141 157 100 186Q54 157 12 174ZM100 52V186',a)+repeat(4,i=>p('M27 '+(66+i*22)+'l57 7m32 0l57 -7'));
case 'camisa':return p('M67 27L10 70L35 112L57 97V193H143V97L165 112L190 70L133 27Q100 71 67 27Z',a);
case 'casa':return p('M39 91H161V187H39Z',cream)+p('M8 101L100 18L192 101ZM80 186V120H120V186',a);
case 'pizarra':return p('M10 44H190V176H10Z',c||green);
case 'nube':case 'nieve':return p('M42 152C-20 152 9 81 51 91C51 15 149 15 149 91C191 81 220 152 158 152Z',c||'white');
case 'agua':case 'río':case 'playa':case 'cielo':return e(100,105,83,83,c||'#83bec9')+p('M18 110Q60 80 100 110T182 110Q170 190 100 188Q30 185 18 110','url(#waves)');
case 'banana':return p('M25 40Q70 176 175 65Q129 245 25 40',c||gold);
default:return e(100,110,76,n=='limón'?57:76,c||gold)+(n=='reloj'?p('M100 51V110L141 128','none',7):n=='pelota'?p('M30 80Q100 126 170 80M100 34V186M30 140Q100 95 170 140'):'')
}}
function draw(n,o={}){
let s=['perro','gato','niña','niño','profesor','profesora','oso','monstruo'].includes(n)?figure(n,o):prop(n,o.color);
let item={leyendo:'libro',jugando:'pelota',vistiendo:'camisa',haciendo:'mesa',cogiendo:'pelota',viendo:'pelota',mirando:'flor'}[o.action];
if(o.action=='haciendo')s+=g('',p('M153 105L180 185','none',8)+p('M129 101L170 87L176 104L135 118Z',gold),'hammer');
if(item)s+=at(item=='pelota'?131:49,115,.53,g('',prop(item,item=='libro'?gold:red),'item'));
if(o.action=='hablando')s+=g('',p('M146 60Q122 13 174 12Q221 17 194 54L154 70L162 54Z',cream)+p('M155 35H184'),'item');
return g('translate(100 210) scale('+((o.flipped?-1:1)*(o.build||1))+' '+(o.tall||1)+') translate(-100 -210)',s)
}
const outline='stroke="#1b1d24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
function icon(n,o={}){return `<svg viewBox="0 0 200 220" ${outline}>${draw(n,o)}</svg>`}
const cloud=p('M0 40H62Q32 25 77 23H99Q122 -15 163 17H220Q242 17 228 30H310Q337 36 310 40H202Q225 55 195 56H62Q58 51 89 48H0Q-18 45 0 40Z',cream,1.3);
const pine=repeat(12,i=>g('rotate('+(i*13-85)+')',p('M0 0Q-15 -27 0 -45Q16 -26 0 0','#315d50',1.5)+p('M0 0V-38M0 -7L-6 -29M0 -8L6 -29','none',1)));
const wave=repeat(5,i=>p('M0 '+(i*6)+'Q45 '+(i*6-32)+' 95 '+(i*6)+'T190 '+(i*6),'none',1.4));
const boat=p('M0 0Q61 9 116 -5L99 10H21Z','#875438')+p('M52 0V-105M54 -97Q68 -53 55 -12L108 -19Q90 -59 88 -94ZM48 -85L15 -15H48Z',cream,2)+repeat(5,i=>p('M58 '+(-23-i*14)+'l32 -4','none',1));
function landscape(mode){
return `<svg viewBox="0 0 760 760" preserveAspectRatio="none" ${outline}>${defs}
<rect width="760" height="760" fill="url(#sky)"/>
${e(507,204,105,105,'var(--sun)',0)}
${at(119,119,.83,cloud)+at(455,198,1.2,cloud)+at(-73,241,1,cloud)}
${p('M-30 381Q166 331 305 189L358 187Q455 301 744 383Z','#527d91',2)}
${p('M204 277L305 189L358 187L466 275L398 244L426 276L355 225L369 253L331 218L277 271L292 238Z',cream,1.4)}
${repeat(22,i=>p('M'+(306+i*2.6)+' '+(216+i%4*10)+'l'+((i-10)*12)+' '+(80+i%5*12),'#0000',.7))}
${p('M0 309Q101 296 189 350Q260 320 370 368Q556 345 606 304Q703 265 760 305V411H0Z','#416d65',2)}
<rect y="371" width="760" height="277" fill="var(--sea)"/>
<rect y="385" width="760" height="263" fill="url(#waves)" stroke="#eee0b3" opacity=".62"/>
${repeat(47,i=>p('M'+(i*137%760)+' '+(373+i*23%142)+'h'+(11+i%7*8),cream,1.5)).replaceAll('<path','<path stroke="#ffeac2"')}
<g stroke="#ffe9bd" opacity=".68">${repeat(8,i=>at(i*117%760,480+i*41%95,.85,wave))}</g>
${at(64,421,.86,boat)+at(565,402,.58,boat)+at(639,431,.82,boat)}
${p('M0 600L760 555V760H0Z','#d5975e')+repeat(6,i=>p('M0 '+(607+i*37)+'l760 -45','none',i%2?1:3))+repeat(17,i=>p('M'+i*49+' '+(600-i*2.9)+'l'+((i-8)*23)+' 210','none',1.6))}
${p('M-20 313Q68 222 80 131L242 76L314 3L224 54L105 80L147 -10H62L-20 147Z','#6a4531')+repeat(7,i=>p('M0 '+(156+i*19)+'Q56 152 72 '+(55+i*9)+'L240 63','none',1.4))}
${repeat(19,i=>at(i*79%306,17+i*37%98-(i*79%306)*.21,1+i%4*.28,pine))}
${p('M775 12L680 84L557 106L673 99L607 149L701 102L775 64Z','#533831')+repeat(23,i=>at(570+i*73%200,85+i*37%77-(i*73%200)*.45,.49+i%4*.19,flower(i%3?'#f2aaa3':'#ffdfc8')))}
${repeat(4,i=>at(385+i*34,106+i%3*13,.72,p('M0 0Q12 -4 17 7Q24 -6 35 -5')))}
${mode=='w4'||mode=='w5'?repeat(9,i=>at(84*i,0,1,p('M0 0H85V'+(mode=='w4'&&[0,8].includes(i)?587:170+i%2*30)+'h-85Z',[blue,red,green][i%3])+at(42,112,1.2,flower(cream)))):''}
</svg>`
}
function scene(n,o={}){
const far=o.distance=='far',depth=!!o.distance,k=(far?.66:1.58)*(o.size||1),x=depth?462:380,y=far?441:658;
let s=far?p('M256 441Q367 408 607 437L566 456H291Z','#bd934e')+p('M250 574Q222 413 350 388L313 376M350 388L324 416','none',7):'';
if(depth)s+=at(19,419,1.29,figure('gato',{point:true,coat:blue,mood:o.mood}));
const many=o.count==3;
s+=repeat(many?3:1,i=>{
let scale=many?k*.62:k,cx=x+(many?(i-1)*scale*146:0),cy=y-(many&&i==1?113*scale:0);
return at(cx-100*scale,cy-210*scale,scale,e(100,204,86,11,'#43271c55',0)+g('',draw(n,o),o.action||'actor'))
});
return landscape(o.mode)+`<svg class="actors" viewBox="0 0 760 760" ${outline}>${s}</svg>`
}
return {scene,icon,landscape}
})();
