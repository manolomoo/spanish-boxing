/* 放學後的西語社（v16：題目頁一頁不用滑——角色列改成精簡單列、空白對話框不再顯示、連擊移進頂列、短選項 2×2；v15：加上當關答錯關尾重考＋1→3→7→14→30 天記憶曲線複習）：同級生風格視覺小說 × 西語社式闖關複習。題庫 vn-data.js（tools/build_vn_data.js）。
   西文發音一律播放站上既有預錄 mp3（UNIT_C←VN_DATA.aud，speech.js TTS.play）。
   角色：莉娜 Nadia（抱法鬥）、美咲、小雪、玲奈（全女角）。進度 localStorage esBoxerVn1。 */
(function(){
"use strict";
const D=window.VN_DATA||{units:[],voc:[],sen:[],verb:[],quiz:[],aud:{}};
window.UNIT_C=Object.assign({},D.aud||{});
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- 儲存 ---------- */
const KEY="esBoxerVn1";let LSOK=true;try{localStorage.setItem("__d","1");localStorage.removeItem("__d")}catch(e){LSOK=false}
const DEF=()=>({xp:0,streak:0,last:null,hearts:5,mute:false,filter:"u7",stages:{},mist:{},srs:{},badges:{},st:{stages:0,perfect:0,turtle:0,boss:0,match:0,grad:0,days:0,best:0}});
let S=DEF();
try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&typeof o==="object")S=Object.assign(DEF(),o,{st:Object.assign(DEF().st,o.st||{}),mist:(o.mist&&typeof o.mist==="object"&&!Array.isArray(o.mist))?o.mist:{},srs:(o.srs&&typeof o.srs==="object"&&!Array.isArray(o.srs))?o.srs:{}})}catch(e){}
const save=()=>{if(LSOK)try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const dayKey=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function touchDay(){const t=dayKey();if(S.last===t)return;const y=dayKey(new Date(Date.now()-864e5));S.streak=(S.last===y)?S.streak+1:1;S.last=t;S.st.days=Math.max(S.st.days,S.streak);save()}
function liveStreak(){if(!S.last)return 0;const t=dayKey(),y=dayKey(new Date(Date.now()-864e5));return (S.last===t||S.last===y)?S.streak:0}

/* ---------- 音效（Web Audio 合成） ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume().catch(()=>{});return AC}
function tone(f,t0,dur,type,vol,f2){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,c.currentTime+t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,c.currentTime+t0+dur);
 g.gain.setValueAtTime(0.0001,c.currentTime+t0);g.gain.exponentialRampToValueAtTime(vol||.25,c.currentTime+t0+.01);g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+dur);o.connect(g).connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+dur+.05)}
function noise(t0,dur,vol){const c=ac();if(!c)return;const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
 const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=900;s.buffer=b;g.gain.value=vol||.5;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+t0)}
const SFX={
 ding(){if(S.mute)return;tone(880,0,.12,"sine",.25);tone(1318,.09,.28,"sine",.25)},
 combo(n){if(S.mute)return;const base=660*Math.pow(1.06,Math.min(n,10));[0,1,2].forEach((k,i)=>tone(base*Math.pow(1.26,k),.0+i*.07,.16,"triangle",.22))},
 miss(){if(S.mute)return;tone(160,0,.25,"sawtooth",.22,70);noise(0,.18,.35)},
 tick(){if(S.mute)return;tone(520,0,.05,"square",.08)},
 bell(){if(S.mute)return;[0,.28,.56].forEach(t=>{tone(1180,t,.9,"sine",.22);tone(2360,t,.5,"sine",.08);tone(590,t,.9,"triangle",.08)})},
 win(){if(S.mute)return;[523,659,784,1046].forEach((f,i)=>tone(f,i*.12,.35,"triangle",.25));tone(1318,.5,.6,"sine",.2)},
 lose(){if(S.mute)return;[392,330,262,196].forEach((f,i)=>tone(f,i*.18,.3,"sawtooth",.12))},
 punch(){if(S.mute)return;noise(0,.12,.6);tone(110,0,.15,"sine",.4,50)},
 match(){if(S.mute)return;tone(988,0,.08,"sine",.2);tone(1480,.06,.18,"sine",.2)}
};

/* ---------- 西文發音（預錄 mp3） ---------- */
const played=[];
function unlock(){try{ac()}catch(e){}try{window.TTS&&TTS.unlock()}catch(e){}}
function say(text,rate){if(!text)return Promise.resolve(0);played.push(text);try{return TTS.play(text,rate||1)}catch(e){return Promise.resolve(0)}}
function stopSay(){try{TTS.cancel()}catch(e){}}

/* ---------- 同級生角色 ---------- */
const CAST={
 nadia:{name:"莉娜",role:"學姊／教練",img:{normal:"vn-img/nadia-normal.jpg",happy:"vn-img/nadia-happy.jpg",worry:"vn-img/nadia-worry.jpg",celebrate:"vn-img/nadia-happy.jpg",hype:"vn-img/nadia-happy.jpg",angry:"vn-img/nadia-worry.jpg",panicked:"vn-img/nadia-worry.jpg",ko:"vn-img/nadia-worry.jpg",sunglasses:"vn-img/nadia-happy.jpg"}},
 misaki:{name:"美咲",role:"競爭同學",img:{normal:"vn-img/misaki-normal.jpg",happy:"vn-img/misaki-normal.jpg",worry:"vn-img/misaki-normal.jpg",celebrate:"vn-img/misaki-normal.jpg",hype:"vn-img/misaki-normal.jpg",angry:"vn-img/misaki-normal.jpg",panicked:"vn-img/misaki-normal.jpg",ko:"vn-img/misaki-normal.jpg",sunglasses:"vn-img/misaki-normal.jpg"}},
 yuki:{name:"小雪",role:"溫柔聽者",img:{normal:"vn-img/yuki-normal.jpg",happy:"vn-img/yuki-normal.jpg",worry:"vn-img/yuki-normal.jpg",celebrate:"vn-img/yuki-normal.jpg",hype:"vn-img/yuki-normal.jpg",angry:"vn-img/yuki-normal.jpg",panicked:"vn-img/yuki-normal.jpg",ko:"vn-img/yuki-normal.jpg",sunglasses:"vn-img/yuki-normal.jpg"}},
 reina:{name:"玲奈",role:"魔王・學生會長學姊",img:{normal:"vn-img/reina-normal.jpg",happy:"vn-img/reina-normal.jpg",worry:"vn-img/reina-normal.jpg",celebrate:"vn-img/reina-normal.jpg",hype:"vn-img/reina-normal.jpg",angry:"vn-img/reina-normal.jpg",panicked:"vn-img/reina-normal.jpg",ko:"vn-img/reina-normal.jpg",sunglasses:"vn-img/reina-normal.jpg"}}
};
function whoFor(kind){
 kind=kind||"home";
 if(/boss|angry|ko|sunglasses/.test(kind)&&kind!=="wrong"&&kind!=="wrong1") {
   if(kind==="angry"||kind==="ko"||kind==="sunglasses"){
     /* boss-ish expressions default to reina when in boss mode later; keep nadia for wrong via explicit who */
   }
 }
 if(/boss/.test(kind)) return "reina";
 if(kind==="listen"||kind==="turtle") return "yuki";
 if(kind==="wrong"||kind==="wrong1"||kind==="combo5"||kind==="combo8"||kind==="match"||kind==="angry"||kind==="panicked") return (Math.random()<.4?"misaki":"nadia");
 if(kind==="ko"||kind==="sunglasses") return "reina";
 return "nadia";
}
function portrait(who,exp,cls){
 const c=CAST[who]||CAST.nadia; exp=exp||"normal";
 const src=c.img[exp]||c.img.normal;
 return '<div class="portrait '+(cls||"")+'" data-who="'+who+'" data-exp="'+exp+'"><img src="'+src+'" alt="'+esc(c.name)+'" decoding="async"></div>';
}
function setPortrait(root,who,exp){
 const box=root||document;
 const o=box.querySelector(".portrait");
 if(!o)return;
 who=who||o.dataset.who||"nadia"; exp=exp||o.dataset.exp||"normal";
 const c=CAST[who]||CAST.nadia; const src=c.img[exp]||c.img.normal;
 o.dataset.who=who; o.dataset.exp=exp;
 const img=o.querySelector("img"); if(img){img.src=src;img.alt=c.name}
 const nm=box.querySelector(".vn-name"); if(nm)nm.textContent=c.name;
}
function speakerHTML(line,who,exp){
 who=who||"nadia"; const c=CAST[who]||CAST.nadia;
 const empty=!String(line||"").trim();
 return '<div class="coach'+(empty?" empty":"")+'" id="coach">'+portrait(who,exp||"normal")
  +'<div class="bubble-wrap"><div class="vn-name">'+esc(c.name)+'</div><div class="bubble'+(empty?" hide":"")+'" id="bubble">'+esc(line||"")+'</div></div></div>';
}

/* ---------- 角色台詞（繁體中文） ---------- */
const LINES={
 home:["歡迎來到放學後的西語社～今天至少闖一關再走喔。","我是學姊莉娜，旁邊這隻法鬥叫小白。答對加 XP，答錯扣愛心。","聽不懂沒關係，按 🐢 會放慢給你聽。","別太鬆懈，排行榜上我可不想被你超車。"],
 start:["叮！第一回合，暖身開始。","哼，看你能撐幾題。"],
 combo3:["三連擊！節奏很好。","…運氣好而已吧。"],
 combo5:["五連擊！小白都豎起耳朵了。","等等，你是不是開外掛？"],
 combo8:["八連擊！今天社辦要掛你的照片了。","我承認…有點強。"],
 wrong1:["揮空了，沒關係，下一題再來。","哈，被我抓到破綻了。"],
 wrong:["這題先記在錯題本，等等急救室見。","慢慢來，錯了也能學到東西。","又揮空？別讓玲奈學姊看到。"],
 lowhp:["只剩一顆愛心！穩住。","深呼吸，下一題一定可以。"],
 turtle:["沒關係，慢速聽也一樣帥。","烏龜模式：西文界的慢動作回放。"],
 bossIntro:["敢挑戰我？今天不背完不准離開社辦。","魔王戰開始。我是學生會長玲奈——準備好了嗎？"],
 bossHit:["…有兩下子。","痛！你今天吃飽了是不是？","好拳，但學姊不會這麼容易倒。"],
 bossHurt:["哈哈，揮空了吧。","這一題我早就料到了。"],
 bossLow:["等等！我還有下一題可以整你！","別得意太早…"],
 bossWin:["…KO。今天算你厲害，明天繼續來。","會長倒下了！你今天可以驕傲地回家。"],
 bossLose:["倒地讀秒。去急救室打 3 題就滿血，不用等五小時。","沒關係，急救室幫你復活，我們再戰一次。"],
 clear:["過關！小白給你一個飛撲獎勵（想像的）。","漂亮！這一關被你打趴了。","…行吧，這關算你贏。"],
 fail:["愛心用完了！直接送你去急救室，不用等五小時。"],
 rescue:["錯題急救室：答對 3 題立刻滿血。","復仇時間！把揮空的題一支一支打回去。"],
 match:["消消樂！左邊西文、右邊中文，配對就消。","手速時間！配對越快連擊越高。"],
 wordbank:["組句：把字磚排成正確西班牙文。小心陷阱字！","字磚在下面，點一下放上去，點上面可以拿回來。"],
 verb:["變位閃電！看到主詞和原形，選正確變化。","動詞變位是西文腹肌，每天練才有線條。"],
 listen:["聽力時間！🔊 正常速，🐢 慢速。","先聽，再選你聽到的句子。"]
};
const L=k=>pick(LINES[k]||LINES.home);

/* ---------- 題庫與篩選 ---------- */
const FILTERS=[{id:"all",label:"全單元 U0–U7",us:[0,1,2,3,4,5,6,7]},{id:"u7",label:"單元 7（最新）",us:[7]},{id:"u6",label:"單元 6",us:[6]},{id:"base",label:"基礎 U0–U5",us:[0,1,2,3,4,5]}]
 .concat([5,4,3,2,1,0].map(n=>({id:"u"+n,label:"單元 "+n,us:[n]})));
const F=()=>FILTERS.find(f=>f.id===S.filter)||FILTERS[0];
const inF=(x,f)=>f.us.includes(x.u);
const verbUnits=v=>[v.u].concat(v.us||[]);
const verbsIn=f=>D.verb.filter(v=>verbUnits(v).some(u=>f.us.includes(u)));
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N} ]/gu,"").trim();
const tokens=es=>String(es).replace(/[«»“”"¿?¡!.,;:()]/g," ").replace(/—/g," ").split(/\s+/).filter(Boolean);
const zhKey=z=>norm(String(z).replace(/（[^）]*）/g,"").replace(/[「」『』]/g,""));

/* 錯題庫：id 形式 v|u|say、s|u|say、b|inf|p、q|u|q */
function mistAdd(id,item){const m=S.mist[id]=S.mist[id]||Object.assign({ok:0,n:0},item);m.n++;m.ok=0;save()}
function mistOk(id){const m=S.mist[id];if(!m)return false;m.ok=(m.ok||0)+1;let grad=false;if(m.ok>=2){delete S.mist[id];S.st.grad++;grad=true}save();return grad}
const mistList=f=>Object.entries(S.mist).filter(([id,m])=>!f||f.us.includes(m.u)).map(([id,m])=>Object.assign({id},m));

/* ---------- 記憶曲線（間隔重複 SRS）：1 → 3 → 7 → 14 → 30 天，用本地日曆日計算 ---------- */
const SRS_DAYS=[1,3,7,14,30], SRS_SESSION=10;
function addDays(key,n){const [y,m,d]=String(key).split("-").map(Number);return dayKey(new Date(y,m-1,d+n))}
function dayDiff(a,b){const [y1,m1,d1]=String(a).split("-").map(Number),[y2,m2,d2]=String(b).split("-").map(Number);return Math.round((Date.UTC(y2,m2-1,d2)-Date.UTC(y1,m1-1,d1))/864e5)}
function mdLabel(key){const p=String(key).split("-").map(Number);return p[1]+"/"+p[2]}
const srsAll=()=>Object.entries(S.srs||{}).filter(([id,m])=>m&&typeof m==="object"&&typeof m.due==="string");
function srsDueList(){const t=dayKey();return srsAll().filter(([id,m])=>m.due<=t).map(([id,m])=>Object.assign({id},m)).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0)}
function srsStats(){const t=dayKey(),tm=addDays(t,1),all=srsAll();let due=0,tom=0,next=null;
 for(const [id,m] of all){if(m.due<=t)due++;else{if(m.due===tm)tom++;if(!next||m.due<next)next=m.due}}
 return {total:all.length,due,tom,next}}
function srsRec(id,info){let m=S.srs[id];if(!m||typeof m!=="object"){m=S.srs[id]=Object.assign({step:0,ok:0,ng:0},info||{})}else if(info){for(const k of ["kind","u","inf","p"])if(info[k]!=null&&m[k]==null)m[k]=info[k]}
 m.step=clamp(m.step|0,0,SRS_DAYS.length-1);m.ok=m.ok|0;m.ng=m.ng|0;return m}
/* 答對：retry＝這一關稍早答錯過（關尾重考答對）→ 回到第 1 階、明天再複習 */
function srsOk(id,info,retry){if(!id)return null;const t=dayKey(),had=!!(S.srs[id]&&typeof S.srs[id]==="object"),m=srsRec(id,info);
 if(retry){m.step=0;m.due=addDays(t,1)}
 else if(!had){m.step=0;m.due=addDays(t,1)}
 else if(m.last===t&&m.due>t&&G&&G.mode!=="srs"){/* 今天已複習過、還沒到期：同一天不連跳好幾階 */}
 else if(m.due<=t||(G&&G.mode==="srs")){m.step=Math.min(SRS_DAYS.length-1,(m.step|0)+1);m.due=addDays(t,SRS_DAYS[m.step])}
 m.ok=(m.ok|0)+1;m.last=t;save();return m}
function srsNg(id,info){if(!id)return null;const t=dayKey(),m=srsRec(id,info);m.step=0;m.due=addDays(t,1);m.ng=(m.ng|0)+1;m.last=t;save();return m}
function srsNextText(id){const m=S.srs[id];if(!m||!m.due)return "";const n=dayDiff(dayKey(),m.due);
 if(n<=0)return "🧠 今天還要再複習一次";
 if(n===1)return "🧠 明天（1 天後）再複習";
 return "🧠 下次複習："+n+" 天後（"+mdLabel(m.due)+"）"}

/* ---------- 徽章 ---------- */
const BADGES=[
 {id:"first",ic:"💌",name:"初入西語社",d:"完成第一關"},
 {id:"combo",ic:"🔥",name:"連擊拳王",d:"單關達成 8 連擊"},
 {id:"turtle",ic:"🐢",name:"烏龜之友",d:"用慢速烏龜聽 5 次"},
 {id:"owl",ic:"👹",name:"會長終結者",d:"打敗魔王玲奈"},
 {id:"clean",ic:"🚑",name:"錯題清道夫",d:"讓 5 個錯題畢業"},
 {id:"perfect",ic:"💯",name:"完美回合",d:"一關零失誤"},
 {id:"streak3",ic:"📅",name:"三日打卡",d:"連續 3 天練習"},
 {id:"match",ic:"⚡",name:"消消樂高手",d:"完成一次消消樂"},
 {id:"xp500",ic:"⚡",name:"XP 五百斬",d:"累積 500 XP"},
 {id:"all",ic:"👑",name:"西語社社長",d:"同一範圍 6 關全破"}];
let newBadges=[];
function badge(id){if(S.badges[id])return;S.badges[id]=Date.now();newBadges.push(BADGES.find(b=>b.id===id));save()}
function checkBadges(){if(S.st.stages>=1)badge("first");if(S.st.turtle>=5)badge("turtle");if(S.st.boss>=1)badge("owl");if(S.st.grad>=5)badge("clean");if(S.st.perfect>=1)badge("perfect");if(S.streak>=3)badge("streak3");if(S.st.match>=1)badge("match");if(S.xp>=500)badge("xp500");
 for(const f of FILTERS){if([1,2,3,4,5,6].every(i=>(S.stages[f.id+":"+i]||0)>0)){badge("all");break}}}

/* ---------- 排行榜（假想聯賽） ---------- */
const NPC=[{n:"總是提早到社辦的莉娜",ic:"💌",o:35},{n:"隔壁阿姨",ic:"👩",o:18},{n:"佛系拳手",ic:"🧘",o:-12},{n:"背完就忘妹",ic:"🐟",o:-30},{n:"美咲（自稱）",ic:"😎",o:60},{n:"珍奶續命妹",ic:"🧋",o:-55},{n:"早八遲到妹",ic:"⏰",o:5},{n:"阿嬤的乖孫",ic:"👵",o:-80},{n:"夜市套圈圈冠軍",ic:"🎯",o:90}];
const LEAGUES=[{n:"青銅",ic:"🥉",min:0},{n:"白銀",ic:"🥈",min:200},{n:"黃金",ic:"🥇",min:500},{n:"鑽石",ic:"💎",min:1000},{n:"拳王聯賽",ic:"👑",min:2000}];
function league(){let i=0;LEAGUES.forEach((l,k)=>{if(S.xp>=l.min)i=k});return i}
/* NPC 的 XP：起始分數固定，之後每得 1 XP 只慢慢增加 0.45，所以使用者練越多就會一個個超越他們 */
const NPCBASE={"美咲（自稱）":60,"隔壁阿姨":40,"佛系拳手":25,"背完就忘妹":15,"西文小霸主":120,"珍奶續命妹":5,"早八遲到妹":85,"阿嬤的乖孫":0,"夜市套圈圈冠軍":170};
function leaderboard(){const rows=NPC.map(p=>({n:p.n,ic:p.ic,xp:Math.max(0,Math.round((NPCBASE[p.n]||0)+S.xp*0.45))}));rows.push({n:"你（挑戰者）",ic:"🥊",xp:S.xp,me:true});rows.sort((a,b)=>b.xp-a.xp||(a.me?-1:1));return rows}
let lastRank=null;
function rankNow(){return leaderboard().findIndex(r=>r.me)+1}
function checkOvertake(){const rows=leaderboard(),r=rows.findIndex(x=>x.me)+1;if(lastRank!=null&&r<lastRank){const passed=rows[r];toast("🏆 你超越了「"+(passed?passed.n:"對手")+"」！目前第 "+r+" 名")}lastRank=r}

/* ---------- 小工具 ---------- */
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2700)}
function heartsHTML(){return "❤️".repeat(S.hearts)+'<span style="opacity:.35">🖤</span>'.repeat(5-S.hearts)}

/* ---------- 首頁：地圖 ---------- */
const STAGES=[
 {i:1,ic:"💌",name:"第 1 關：下課後的單字",sub:"單字快選（聽音選意思）・莉娜帶路"},
 {i:2,ic:"🎧",name:"第 2 關：小雪的聽力教室",sub:"聽音辨句・正常速＋慢速"},
 {i:3,ic:"🧩",name:"第 3 關：組句傳紙條",sub:"字磚拼句 Word Bank"},
 {i:4,ic:"⚡",name:"第 4 關：美咲的消消樂",sub:"西文 ↔ 中文配對"},
 {i:5,ic:"🔥",name:"第 5 關：變位閃電考",sub:"動詞變位快打"},
 {i:6,ic:"👹",name:"第 6 關：魔王戰・玲奈會長",sub:"60 秒魔王對決"}];
const ZIG=[0,5,6,7,0,1,2];
function stageAvail(i,f){
 if(i===1)return D.voc.filter(x=>inF(x,f)).length>=4;
 if(i===2||i===3)return D.sen.filter(x=>inF(x,f)).length>=4;
 if(i===4)return D.voc.filter(x=>inF(x,f)).length>=5||D.sen.filter(x=>inF(x,f)).length>=5;
 if(i===5)return verbsIn(f).length>=1||D.quiz.filter(x=>inF(x,f)).length>=4;
 return true}
function renderHome(){
 stopSay();document.body.classList.remove("playing");
 const f=F(),app=$("#app"); if(app) app.className="club";
 const mist=mistList(null).length;
 const lg=league();
 const ss=srsStats();
 let srsMain,srsSub;
 if(!ss.total){srsMain="目前沒有排程題目";srsSub="先玩任一關就會開始幫你排記憶曲線"}
 else if(ss.due){srsMain="今日到期 "+ss.due+" 題";srsSub="1→3→7→14→30 天｜已排程 "+ss.total+" 題・明天到期 "+ss.tom+" 題"}
 else{srsMain="目前沒有到期題目";srsSub=ss.next===addDays(dayKey(),1)?"下次複習：明天（"+ss.tom+" 題）":"下次複習："+mdLabel(ss.next)+"（"+srsAll().filter(([id,m])=>m.due===ss.next).length+" 題）"}
 const srsCard='<button type="button" class="qc srs'+(ss.due?" due":"")+'" id="srsBtn"><span class="qi">🧠</span><span class="qt"><b>記憶曲線複習｜<span class="dueN">'+esc(srsMain)+'</span></b><span class="qs">'+esc(srsSub)+'</span></span><span class="tag">'+ss.due+'</span></button>';
 let path='<div class="sect"><div style="font-size:30px">💌</div><div><h2>'+esc(f.label)+'</h2><p>六西語社關卡・由上往下闖・'+esc(unitDesc(f))+'</p></div></div><div class="path">';
 let cur=-1;for(const s of STAGES){if(cur<0&&stageAvail(s.i,f)&&!((S.stages[f.id+":"+s.i]||0)>0))cur=s.i}
 STAGES.forEach((s,k)=>{
  const st=S.stages[f.id+":"+s.i]||0,av=stageAvail(s.i,f);
  let sub=s.sub;if(s.i===5&&!verbsIn(f).length)sub="填空快打（本單元沒有動詞變位）";
  if(!av)sub="這個範圍沒有這類題目";
  path+='<div class="node"><div class="zig'+ZIG[k]+'" style="position:relative;display:flex;flex-direction:column;align-items:center">'
   +(cur===s.i?'<div class="start-tag">開始 ▶</div>':"")
   +'<button type="button" class="nb'+(s.i===6?" boss":"")+(st?" done":"")+(!av?" lock":"")+'" data-stage="'+s.i+'" '+(av?"":"disabled")+' aria-label="'+esc(s.name)+'">'
   +(cur===s.i?'<span class="ring"></span>':"")+(st>=3?'<span class="crown">👑</span>':"")
   +'<span>'+(av?s.ic:"🔒")+'</span>'+(st?'<span class="stars">'+"⭐".repeat(Math.min(st,3))+'</span>':"")+'</button>'
   +'<div class="nl">'+esc(s.name)+'</div><div class="ns">'+esc(sub)+'</div></div></div>';
 });
 path+="</div>";
 const nb=BADGES.map(b=>'<div class="bd'+(S.badges[b.id]?"":" off")+'" title="'+esc(b.d)+'"><span class="bi">'+b.ic+'</span><span>'+esc(b.name)+'</span></div>').join("");
 const rows=leaderboard().map((r,i)=>'<div class="lb-row'+(r.me?" me":"")+'"><span class="rk">'+(i<3?["🥇","🥈","🥉"][i]:i+1)+'</span><span>'+r.ic+'</span><span class="nm">'+esc(r.n)+'</span><span class="xp">'+r.xp+' XP</span></div>').join("");
 app.innerHTML='<header class="top"><div class="top-row"><a class="back" href="index.html">← 首頁</a><div class="stats">'
  +'<span class="st fire" title="連勝天數">🔥 '+liveStreak()+'</span><span class="st xp" title="總 XP">⚡ '+S.xp+'</span>'
  +'<span class="st hp" id="hpTop" title="愛心血量">'+heartsHTML()+'</span>'
  +'<button type="button" class="st snd" id="mute" aria-label="音效開關">'+(S.mute?"🔇":"🔊")+'</button></div></div></header>'
  +'<section class="title coach" id="homeCoach">'+portrait("nadia","normal")
  +'<div class="bubble-wrap"><h1>放學後的西語社</h1><div class="vn-name">莉娜</div><div class="bubble">'+esc(L("home"))+'</div></div></section>'
  +srsCard
  +'<div class="pills" id="pills">'+FILTERS.map(x=>'<button type="button" class="pill'+(x.id===f.id?" on":"")+'" data-f="'+x.id+'">'+esc(x.label)+'</button>').join("")+'</div>'
  +'<div class="mapwrap"><div>'+path+'</div><aside class="side">'
  +'<button type="button" class="qc" id="rescue"><span class="qi">🚑</span><span><b>錯題急救室｜弱點復仇戰</b><span>只練你錯過的題目，答對 2 次就畢業。愛心歸零也不用等 5 小時！</span></span><span class="tag">'+mist+'</span></button>'
  +'<button type="button" class="qc" id="lbBtn"><span class="qi">🏆</span><span><b>西語社排行榜｜'+LEAGUES[lg].n+'聯賽</b><span>假想對手，但被你超越是真的會通知你</span></span><span class="tag">#'+rankNow()+'</span></button>'
  +'<div class="panel" id="lbp"><h3>🏆 '+LEAGUES[lg].ic+' '+LEAGUES[lg].n+'聯賽・本週排名</h3><div class="lb-league">'+LEAGUES.map((l,i)=>'<span class="'+(i===lg?"on":"")+'">'+l.ic+'</span>').join("")+'</div>'+rows+'<div class="lb-note">對手是西語社虛構的 NPC（美咲、隔壁阿姨…），分數會跟著你的 XP 浮動。</div></div>'
  +'<div class="panel"><h3>🎖️ 稱號勳章 '+Object.keys(S.badges).length+' / '+BADGES.length+'</h3><div class="badges">'+nb+'</div></div>'
  +'<div class="panel"><h3>⌨️ 電腦快捷鍵</h3><div class="lb-note">1–4 選答案｜Enter 檢查／繼續｜R 重播發音｜T 慢速烏龜</div></div>'
  +'</aside></div>'
  +'<div class="foot">西文發音：站上既有的預錄 mp3（單元 0–5 原版課程音檔、單元 6–7 Alvaro）。音效用瀏覽器即時合成。進度只存在這台裝置的瀏覽器裡。'+(LSOK?"":"<br>⚠️ 這個瀏覽器無法儲存進度（可能是私密瀏覽）。")+'</div>';
 $("#mute").onclick=()=>{unlock();S.mute=!S.mute;save();renderHome()};
 $("#pills").onclick=e=>{const b=e.target.closest(".pill");if(!b)return;unlock();S.filter=b.dataset.f;save();renderHome()};
 app.querySelectorAll(".nb").forEach(b=>b.onclick=()=>{unlock();const i=+b.dataset.stage;if(i===6)bossIntro();else startStage(i)});
 $("#rescue").onclick=()=>{unlock();rescueIntro()};
 $("#srsBtn").onclick=()=>{unlock();srsIntro()};
 $("#lbBtn").onclick=()=>{$("#lbp").scrollIntoView({behavior:"smooth",block:"center"})};
 $("#hpTop").onclick=()=>{unlock();if(S.hearts<5)rescueIntro();else toast("❤️ 愛心滿滿！玲奈會長暫時找不到理由按你家電鈴")};

 if(lastRank==null)lastRank=rankNow();
}
function unitDesc(f){return f.us.map(n=>{const u=D.units.find(x=>x.n===n);return u?"U"+n+" "+u.name:""}).join("・")}

/* ---------- 出題 ---------- */
function sample(arr,n,exclude){const ex=new Set(exclude||[]);return shuffle(arr.filter(x=>!ex.has(x))).slice(0,n)}
function distract(pool,correct,n,keyf){const seen=new Set([keyf(correct)]),out=[];for(const x of shuffle(pool)){const k=keyf(x);if(seen.has(k))continue;seen.add(k);out.push(x);if(out.length>=n)break}return out}
const vid=x=>"v|"+x.u+"|"+x.say, sid=x=>"s|"+x.u+"|"+x.say, bid=(v,fm)=>"b|"+v.inf+"|"+fm.p, qid=x=>"q|"+x.u+"|"+x.q;

function qVocab(f,item){
 const pool=D.voc.filter(x=>inF(x,f));const it=item||pick(pool);if(!it)return null;
 const dir=Math.random()<.7?"l":"r";   // l：聽西文選中文；r：看中文選西文
 if(dir==="l"){const ds=distract(pool,it,3,x=>zhKey(x.zh));if(ds.length<3)return null;
  return {t:"choice",kind:"vocab",id:vid(it),u:it.u,title:"聽發音，選出正確的意思",audio:it.say,turtle:true,opts:shuffle([it.zh].concat(ds.map(x=>x.zh))),ans:it.zh,say:it.say,show:it.es,zh:it.zh}}
 const ds=distract(pool,it,3,x=>norm(x.es));if(ds.length<3)return null;
 return {t:"choice",kind:"vocab",id:vid(it),u:it.u,title:"選出正確的西班牙文",promptZh:it.zh,opts:shuffle([it.es].concat(ds.map(x=>x.es))),ans:it.es,es:true,say:it.say,show:it.es,zh:it.zh,optSay:true,sayMap:Object.fromEntries([it].concat(ds).map(x=>[x.es,x.say]))}}
function qListen(f,item){
 const pool=D.sen.filter(x=>inF(x,f));const it=item||pick(pool);if(!it)return null;
 const ds=distract(pool,it,3,x=>norm(x.es));if(ds.length<3)return null;
 return {t:"choice",kind:"listen",id:sid(it),u:it.u,title:"聽句子，選出你聽到的那一句",audio:it.say,turtle:true,opts:shuffle([it.es].concat(ds.map(x=>x.es))),ans:it.es,es:true,say:it.say,show:it.es,zh:it.zh,optSay:true,sayMap:Object.fromEntries([it].concat(ds).map(x=>[x.es,x.say]))}}
function qBank(f,item){
 let pool=D.sen.filter(x=>inF(x,f));const ok=x=>{const n=tokens(x.es).length;return n>=2&&n<=12};
 let cand=pool.filter(ok);const it=item||pick(cand.length?cand:pool);if(!it)return null;
 const tk=tokens(it.es);const words=new Set(tk.map(norm));
 const decoyPool=[...new Set(D.voc.filter(x=>inF(x,f)).concat(D.voc).flatMap(x=>tokens(x.say)).concat(pool.flatMap(x=>tokens(x.es))))].filter(w=>!words.has(norm(w))&&w.length>1);
 const decoys=sample(decoyPool,tk.length>=6?2:1);
 return {t:"bank",kind:"bank",id:sid(it),u:it.u,title:"把字磚排成西班牙文",zh:it.zh,es:it.es,say:it.say,tokens:tk,tiles:shuffle(tk.concat(decoys)),show:it.es}}
function qVerb(f,item){
 const vs=verbsIn(f);
 if(!vs.length)return qCloze(f,item);
 let v,fm;
 if(item&&item.inf){v=D.verb.find(x=>x.inf===item.inf);fm=v&&v.forms.find(x=>x.p===item.p)}
 if(!v||!fm){v=pick(vs);fm=pick(v.forms)}
 const same=v.forms.filter(x=>x.f!==fm.f).map(x=>x.f);
 const others=D.verb.filter(x=>x!==v).flatMap(x=>x.forms.map(y=>y.f)).filter(x=>x!==fm.f);
 const ds=distract(same.concat(shuffle(others)).map(x=>({f:x})),{f:fm.f},3,x=>x.f).map(x=>x.f);
 return {t:"choice",kind:"verb",id:bid(v,fm),u:v.u,title:"選出正確的動詞變位",verb:{p:fm.p,inf:v.inf,mean:v.mean},opts:shuffle([fm.f].concat(ds)),ans:fm.f,es:true,say:fm.say,show:fm.p+" "+fm.f,zh:fm.zh,optSay:false}}
function qCloze(f,item){
 const pool=D.quiz.filter(x=>inF(x,f));const it=item||pick(pool);if(!it)return null;
 return {t:"choice",kind:"cloze",id:qid(it),u:it.u,title:"填入正確的字",cloze:it.q,promptZh:it.zh,opts:shuffle(it.o),ans:it.a,es:true,say:it.say,show:it.show,zh:it.zh}}
function qMatch(f){
 const useSen=Math.random()<.35&&D.sen.filter(x=>inF(x,f)).length>=5;
 let pool=(useSen?D.sen:D.voc).filter(x=>inF(x,f));
 const items=[],zs=new Set(),es=new Set();
 for(const x of shuffle(pool)){const z=zhKey(x.zh),e=norm(x.say);if(zs.has(z)||es.has(e))continue;zs.add(z);es.add(e);items.push(x);if(items.length>=5)break}
 if(items.length<5){pool=D.voc.filter(x=>inF(x,f));for(const x of shuffle(pool)){const z=zhKey(x.zh),e=norm(x.say);if(zs.has(z)||es.has(e))continue;zs.add(z);es.add(e);items.push(x);if(items.length>=5)break}}
 if(items.length<5)return null;
 return {t:"match",kind:"match",title:"配對：西文 ↔ 中文",items:items.map(x=>({es:x.es,say:x.say,zh:x.zh,id:(useSen?sid:vid)(x),u:x.u}))}}
function qFromMist(m,f){
 if(m.kind==="vocab"){const it=D.voc.find(x=>vid(x)===m.id);return it&&qVocab({us:[0,1,2,3,4,5,6,7]},it)}
 if(m.kind==="listen"||m.kind==="bank"||m.kind==="sen"){const it=D.sen.find(x=>sid(x)===m.id);return it&&qListen({us:[0,1,2,3,4,5,6,7]},it)}
 if(m.kind==="verb"){return qVerb(f,{inf:m.inf,p:m.p})}
 if(m.kind==="cloze"){const it=D.quiz.find(x=>qid(x)===m.id);return it&&qCloze({us:[0,1,2,3,4,5,6,7]},it)}
 return null}
function mistInfo(q){const o={kind:q.kind==="match"?"vocab":q.kind,u:q.u};if(q.kind==="verb"){const p=q.id.split("|");o.inf=p[1];o.p=p[2]}return o}
/* 由 SRS 紀錄重建題目：組句題用字磚重出，其餘沿用錯題重建方式 */
function qFromSrs(m,f){
 if(m.kind==="bank"){const it=D.sen.find(x=>sid(x)===m.id);const q=it&&qBank({us:[0,1,2,3,4,5,6,7]},it);if(q)return q}
 return qFromMist(m,f)}
function matchInfo(it){const o={kind:String(it.id||"").startsWith("s|")?"listen":"vocab",u:it.u};return o}

/* ---------- 當關答錯 → 關尾重考 ---------- */
const canRequeue=()=>!!G&&!G.boss&&(G.mode==="srs"||(G.mode==="stage"&&[1,2,3,5].includes(G.stage)));
function freshQ(q){const c=Object.assign({},q,{requeue:true,tries:(q.tries||0)+1});
 if(c.t==="choice"&&Array.isArray(c.opts))c.opts=shuffle(c.opts);
 if(c.t==="bank"&&Array.isArray(c.tiles))c.tiles=shuffle(c.tiles);
 if(c.verb)c.verb=Object.assign({},c.verb);
 return c}
function requeueWrong(q){if(!canRequeue()||!q||q.t==="match")return false;
 if((q.tries||0)>=6)return false;   // 安全上限：同一題最多重考 6 次，避免無限循環
 G.queue.push(freshQ(q));G.requeued=(G.requeued||0)+1;return true}

/* ---------- 關卡流程 ---------- */
let G=null;
function buildQueue(stage,f){
 const Q=[],used=new Set();
 const add=q=>{if(!q)return;const k=q.id||q.title+Q.length;if(q.id&&used.has(q.id))return;if(q.id)used.add(q.id);Q.push(q)};
 if(stage===1){for(let i=0;i<30&&Q.length<8;i++)add(qVocab(f))}
 if(stage===2){for(let i=0;i<30&&Q.length<6;i++)add(qListen(f))}
 if(stage===3){for(let i=0;i<30&&Q.length<5;i++)add(qBank(f))}
 if(stage===4){for(let r=0;r<2;r++){const m=qMatch(f);if(m)Q.push(m)}}
 if(stage===5){for(let i=0;i<40&&Q.length<8;i++)add(qVerb(f))}
 return Q}
function startStage(stage,mode){
 const f=F();
 G={stage,mode:mode||"stage",f,queue:[],qi:0,combo:0,best:0,wrong:0,right:0,xp:0,t0:Date.now(),answered:false,rounds:1,turtleUsed:false,heartsLost:0,rescueOk:0,boss:null,mistGrad:0,requeued:0,retryOk:0,srsSeen:new Set()};
 if(mode==="rescue"){const ms=shuffle(mistList(null));for(const m of ms){const q=qFromMist(m,f);if(q)G.queue.push(q);if(G.queue.length>=8)break}
  if(G.queue.length<3){ // 錯題不夠就補一般題目
   for(let i=0;i<20&&G.queue.length<5;i++){const q=Math.random()<.5?qVocab(f):qListen(f);if(q&&!G.queue.some(x=>x.id===q.id))G.queue.push(q)}}}
 else if(mode==="srs"){for(const m of srsDueList()){const q=qFromSrs(m,f);if(q&&!G.queue.some(x=>x.id===q.id))G.queue.push(q);if(G.queue.length>=SRS_SESSION)break}
  if(!G.queue.length){G=null;toast("今天沒有到期的複習題目");renderHome();return}}
 else G.queue=buildQueue(stage,f);
 if(!G.queue.length){toast("這個範圍沒有可以出的題目，換個單元試試");return}
 newBadges=[];
 openPlay();SFX.bell();
 renderQ();
}
function openPlay(){
 document.body.classList.add("playing");
 let p=$("#play");if(!p){p=document.createElement("div");p.id="play";p.className="play";document.body.appendChild(p)}
 p.innerHTML='<div class="ph"><button type="button" class="x" id="quit" aria-label="離開">✕</button><div class="pbar" id="pbar"><i></i></div><span class="combo" id="combo" aria-live="polite"></span><span class="hp" id="hpP"></span></div><div class="pbody" id="pbody"></div>'
  +'<div class="pfoot" id="pfoot"><div class="in"><button type="button" class="d3 skip" id="skip">跳過</button><button type="button" class="d3 pri chk" id="chk" disabled>檢查</button></div></div>';
 $("#quit").onclick=()=>{unlock();confirmQuit()};
 $("#skip").onclick=()=>{unlock();if(!G||G.answered)return;skipQ()};
 $("#chk").onclick=()=>{unlock();checkAnswer()};
 updateBar();
}
function closePlay(){stopSay();clearTimers();const p=$("#play");if(p)p.remove();document.querySelectorAll(".modal").forEach(m=>m.remove());G=null;renderHome()}
function confirmQuit(){
 if(!G){closePlay();return}
 if(G.done){closePlay();return}
 modal('<h2>要離開這一關嗎？</h2><p>這一關的進度不會保存，但已經拿到的 XP 會保留。</p><button type="button" class="d3 pri" id="mStay">繼續練習</button><button type="button" class="d3" id="mQuit">離開</button>');
 $("#mStay").onclick=()=>{unlock();closeModal()};$("#mQuit").onclick=()=>{unlock();closePlay()};
}
function modal(html){closeModal();const m=document.createElement("div");m.className="modal";m.innerHTML='<div class="mbox">'+html+'</div>';document.body.appendChild(m);return m}
function closeModal(){document.querySelectorAll(".modal").forEach(m=>m.remove())}
let timers=[];const clearTimers=()=>{timers.forEach(t=>clearInterval(t));timers=[]};

function updateBar(){
 if(!G)return;const pb=$("#pbar");if(!pb)return;
 let frac=clamp(G.qi/Math.max(1,G.queue.length),0,1);if(G.boss)frac=1-G.boss.hp/G.boss.max;
 pb.querySelector("i").style.width=Math.round(frac*100)+"%";
 pb.className="pbar"+(G.combo>=8?" c8":G.combo>=5?" c5":G.combo>=3?" c3":"");
 $("#hpP").innerHTML=G.boss?'<span class="timer" id="btimer">⏱ '+G.boss.left+'</span>':heartsHTML();
 const c=$("#combo");c.textContent=G.combo>=2?"🔥 "+G.combo+" 連擊":"";c.className="combo"+(G.combo>=2?" on":"");
}
function coachLine(q){
 if(G.mode==="rescue")return L("rescue");
 if(G.mode==="srs"&&G.qi===0)return "記憶曲線複習：今天到期的題目來了，答對就排到更後面的日子。";
 if(q&&q.requeue)return "剛剛那題再來一次，這次把它拿下！";
 if(G.boss)return G.qi===0?L("bossIntro"):null;
 if(G.qi===0)return {1:L("start"),2:L("listen"),3:L("wordbank"),4:L("match"),5:L("verb")}[G.stage]||L("start");
 return null}
function coachHTML(line,exp,who){return speakerHTML(line,who||whoFor(exp||'home'),exp||'normal')}
function coachSay(line,exp,who){const b=$("#bubble");if(b&&line){b.textContent=line;b.classList.remove("hide");const c0=$("#coach");if(c0&&c0.closest("#pbody"))c0.classList.remove("empty")}const w=who||whoFor(exp||"home");setPortrait($("#pbody")||document,w,exp||"normal");const nm=$("#coach .vn-name");if(nm){const c=CAST[w]||CAST.nadia;nm.textContent=c.name}}

/* 回饋抽屜固定在底部：把抽屜高度記到 --drw，讓題目區底部留白，捲到底也看得到最後一個選項 */
function fitDrawer(){const b=$("#pbody"),d=$("#drawer");if(!b)return;b.style.setProperty("--drw",(d&&d.classList.contains("on")?Math.ceil(d.getBoundingClientRect().height):0)+"px");b.scrollTop=0}
let cur=null;   // 目前題目的作答狀態
function renderQ(){
 if(!G)return;clearTimers();G.answered=false;cur={sel:null,bank:[],match:null};
 const q=G.queue[G.qi];if(!q){return finishStage(true)}
 fitDrawer(); const body=$("#pbody");const line=coachLine(q);
 let h=coachHTML(line,G.boss?"angry":"normal",G.boss?"reina":whoFor("start"))+'<div class="question">';
 if(q.requeue)h+='<div class="rq" id="rqBadge">🔁 剛剛答錯・再挑戰一次</div>';
 const foot=$("#pfoot");foot.classList.remove("hide");
 if(G.boss)h+=bossHTML();
 if(q.t==="choice"){
  h+='<div class="q-title">'+esc(q.title)+'</div>';
  if(q.audio)h+='<div class="prompt"><button type="button" class="spk" id="spk" aria-label="播放發音">🔊</button>'+(q.turtle?'<button type="button" class="spk turtle" id="turtle" aria-label="慢速烏龜">🐢</button>':"")+'</div>';
  if(q.promptZh)h+='<div class="prompt"><div class="zh-prompt">'+esc(q.promptZh)+'</div></div>';
  if(q.verb)h+='<div class="vprompt"><div class="pron">'+esc(q.verb.p)+'</div><div class="inf">'+esc(q.verb.inf)+(q.verb.mean?"（"+esc(q.verb.mean)+"）":"")+'</div><div class="mean">這個主詞要用哪一個變化？</div></div>';
  if(q.cloze)h+='<div class="prompt"><div class="es-prompt">'+esc(q.cloze.replace(/_{2,}/g,"＿＿＿"))+'</div></div>';
  const grid2=q.opts.length===4&&q.opts.every(o=>String(o).trim().length<=14);   // 4 個短選項 → 2×2，省一半高度
  h+='<div class="opts'+(grid2?" grid2":"")+(q.opts.length===4&&!q.es?" two":"")+'">'+q.opts.map((o,i)=>'<button type="button" class="d3 opt'+(q.es?" es":"")+'" data-i="'+i+'"><span class="k">'+(i+1)+'</span><span>'+esc(o)+'</span></button>').join("")+'</div>';
 } else if(q.t==="bank"){
  h+='<div class="q-title">'+esc(q.title)+'</div><div class="prompt"><div class="zh-prompt">'+esc(q.zh)+'</div></div>'
   +'<div class="ans" id="ans"></div><div class="bank" id="bank">'+q.tiles.map((w,i)=>'<button type="button" class="tile" data-i="'+i+'">'+esc(w)+'</button>').join("")+'</div>';
 } else if(q.t==="match"){
  h+='<div class="q-title">'+esc(q.title)+'</div><div class="mtimer"><span>⏱</span><div class="tb"><i id="mtb"></i></div><span class="mcombo" id="mc">連擊 0</span></div>'
   +'<div class="match" id="match"></div>';
 }
 body.innerHTML=h+'</div><div class="drawer" id="drawer" aria-live="polite"></div>';
 body.scrollTop=0;
 if(q.t==="choice"){
  body.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{unlock();selectOpt(+b.dataset.i)});
  const sp=$("#spk");if(sp)sp.onclick=()=>{unlock();playPrompt(1)};
  const tb=$("#turtle");if(tb)tb.onclick=()=>{unlock();turtle()};
  if(q.audio)setTimeout(()=>{if(G&&!G.answered)playPrompt(1)},250);
 }
 if(q.t==="bank"){
  $("#bank").onclick=e=>{const b=e.target.closest(".tile");if(!b||b.classList.contains("used")||G.answered)return;unlock();SFX.tick();cur.bank.push(+b.dataset.i);drawBank()};
  $("#ans").onclick=e=>{const b=e.target.closest(".tile");if(!b||G.answered)return;unlock();SFX.tick();cur.bank=cur.bank.filter(i=>i!==+b.dataset.i);drawBank()};
  drawBank();
 }
 if(q.t==="match")startMatch(q);
 $("#chk").disabled=true;$("#chk").textContent="檢查";
 $("#skip").classList.toggle("hide",!!G.boss||G.mode==="rescue");
 updateBar();
}
function drawBank(){const q=G.queue[G.qi];
 $("#ans").innerHTML=cur.bank.map(i=>'<button type="button" class="tile" data-i="'+i+'">'+esc(q.tiles[i])+'</button>').join("");
 [...$("#bank").children].forEach((b,i)=>b.classList.toggle("used",cur.bank.includes(i)));
 $("#chk").disabled=cur.bank.length===0;
}
function selectOpt(i){if(!G||G.answered)return;const q=G.queue[G.qi];const bs=[...document.querySelectorAll("#pbody .opt")];if(!bs[i])return;
 bs.forEach(b=>b.classList.remove("sel"));bs[i].classList.add("sel");cur.sel=i;$("#chk").disabled=false;SFX.tick();
 if(q.optSay)say((q.sayMap&&q.sayMap[q.opts[i]])||q.opts[i]);}
function playPrompt(rate){const q=G&&G.queue[G.qi];if(!q||!q.audio)return;const sp=$("#spk");if(sp)sp.classList.add("playing");say(q.audio,rate).then(()=>{if(sp)sp.classList.remove("playing")})}
function turtle(){const q=G&&G.queue[G.qi];if(!q||!q.audio)return;S.st.turtle++;save();checkBadges();coachSay(L("turtle"),"normal");const tb=$("#turtle");if(tb)tb.classList.add("playing");say(q.audio,0.72).then(()=>{if(tb)tb.classList.remove("playing")})}

/* 檢查 */
function checkAnswer(){
 if(!G||G.answered)return;const q=G.queue[G.qi];let ok=false,given="";
 if(q.t==="choice"){if(cur.sel==null)return;given=q.opts[cur.sel];ok=given===q.ans;
  document.querySelectorAll("#pbody .opt").forEach((b,i)=>{if(q.opts[i]===q.ans)b.classList.add("ok");else if(i===cur.sel)b.classList.add("bad")});
 } else if(q.t==="bank"){if(!cur.bank.length)return;const arr=cur.bank.map(i=>q.tiles[i]);given=arr.join(" ");ok=norm(given)===norm(q.tokens.join(" "));}
 else return;
 G.answered=true;judge(ok,q,given);
}
function skipQ(){const q=G.queue[G.qi];G.answered=true;G.combo=0;G.wrong++;if(q.id){mistAdd(q.id,mistInfo(q));srsNg(q.id,mistInfo(q))}
 if(q.t==="match"){matchEnd(false);return}
 q.rqAdded=requeueWrong(q);
 showDrawer(false,q,"（跳過）",true)}
function loseHeart(){if(G.boss||G.mode==="rescue"||G.mode==="srs")return;S.hearts=Math.max(0,S.hearts-1);G.heartsLost++;save()}
function judge(ok,q,given){
 if(ok){G.right++;G.combo++;G.best=Math.max(G.best,G.combo);const xp=q.requeue?5:(G.boss?15:10)+(G.combo>=5?5:G.combo>=3?2:0);G.xp+=xp;S.xp+=xp;G.lastXp=xp;
  if(q.requeue)G.retryOk=(G.retryOk||0)+1;
  if(q.id)srsOk(q.id,mistInfo(q),!!q.requeue);
  if(G.combo>=8)badge("combo");
  if(G.mode==="rescue"||q.id&&S.mist[q.id]){if(q.id&&mistOk(q.id))G.mistGrad++}
  if(G.mode==="rescue")G.rescueOk++;
  if(G.boss)bossHit(true);
  if(G.combo>=3)SFX.combo(G.combo);else SFX.ding();
  if(q.say)say(q.say);
 } else {G.wrong++;G.combo=0;loseHeart();if(q.id){mistAdd(q.id,mistInfo(q));srsNg(q.id,mistInfo(q))}q.rqAdded=requeueWrong(q);if(G.boss)bossHit(false);SFX.miss();if(q.say)say(q.say)}
 save();updateBar();
 if(!G.boss&&G.mode!=="rescue"&&G.mode!=="srs"&&S.hearts<=0){G.pendingFail=true}
 let line=null,exp="normal";
 if(ok){if(G.boss){exp=G.boss.hp<=G.boss.max*.3?"panicked":"angry";line=G.boss.hp<=G.boss.max*.3?L("bossLow"):L("bossHit")}
  else if(G.combo>=8){line=L("combo8");exp="sunglasses"}else if(G.combo>=5){line=L("combo5");exp="sunglasses"}else if(G.combo>=3){line=L("combo3");exp="hype"}else{exp="hype"}}
 else {if(G.boss){line=L("bossHurt");exp="hype"}else if(S.hearts===1){line=L("lowhp");exp="panicked"}else if(G.wrong===1){line=L("wrong1");exp="angry"}else{line=L("wrong");exp="angry"}}
 if(line)coachSay(line,exp);else setPortrait($("#pbody")||document,whoFor(exp||"home"),exp||"normal");
 showDrawer(ok,q,given);
}
function showDrawer(ok,q,given,skipped){
 const d=$("#drawer");d.className="drawer on "+(ok?"ok":"bad");
 const title=ok?pick(["✅ 太神啦！","✅ 漂亮的一拳！","✅ 正解！學姊點頭了","✅ 答對！這題被你 KO"]):skipped?"⏭️ 跳過了，這題記到錯題本":pick(["❌ 哎呀揮空了！","❌ 差一點！再看一次","❌ 學姊搖頭了"]);
 let ans="";
 if(!ok){ans='<div class="ans-t">正確答案：<b>'+esc(q.show||q.ans)+'</b>'+(q.zh&&q.zh!==q.show?'<br>'+esc(q.zh):"")+(q.verb&&q.verb.mean?'<br>'+esc(q.verb.p)+' ＋ '+esc(q.verb.inf)+'（'+esc(q.verb.mean)+'）→ '+esc(q.ans):"")+'</div>'}
 else ans='<div class="ans-t"><b>'+esc(q.show||q.ans)+'</b>'+(q.zh&&q.kind!=="vocab"?'　'+esc(q.zh):"")+'</div>';
 d.innerHTML='<div class="in"><div class="hd"><span>'+title+'</span>'+(ok?'<span class="xp">+'+(G.lastXp||10)+' XP</span>':"")+'</div>'+ans
  +(q.rqAdded?'<div class="rq-note">🔁 這題會在最後再出現一次</div>':"")
  +(q.id&&S.srs[q.id]&&(G.mode==="srs"||q.requeue||!ok)?'<div class="srs-next" id="srsNext">'+esc(srsNextText(q.id))+'</div>':"")
  +'<div class="row">'+(q.say?'<button type="button" class="d3 rep" id="dRep">🔊 '+(ok?"再聽一次":"聽正確發音")+'</button>':"")+'<button type="button" class="d3 cont" id="dCont">繼續</button></div></div>';
 const r=$("#dRep");if(r)r.onclick=()=>{unlock();say(q.say)};
 $("#dCont").onclick=()=>{unlock();nextQ()};
 $("#pfoot").classList.add("hide");
 fitDrawer();
 setTimeout(()=>{const c=$("#dCont");if(c)c.focus({preventScroll:true})},50);
}
function nextQ(){
 if(!G)return;stopSay();$("#drawer").className="drawer";
 if(G.pendingFail){G.pendingFail=false;return outOfHearts()}
 if(G.boss){ if(G.boss.hp<=0)return bossEnd(true); if(G.boss.php<=0)return bossEnd(false); if(G.boss.left<=0)return bossEnd(G.boss.hp<=G.boss.max*.5); G.qi++; G.queue[G.qi]=bossQuestion(); return renderQ()}
 if(!G.boss&&G.mode!=="rescue"&&G.mode!=="srs"&&S.hearts<=0)return outOfHearts();
 G.qi++;
 if(G.mode==="rescue"&&G.rescueOk>=3&&S.hearts<5){S.hearts=5;save();toast("❤️ 滿血復活！急救室 3 題搞定，五小時懲罰？我們不玩那套")}
 if(G.qi>=G.queue.length&&G.mode==="rescue"&&G.rounds<3){const ms=shuffle(mistList(null));const add=[];for(const m of ms){const q=qFromMist(m,G.f);if(q)add.push(q)}
  if(add.length){G.queue=G.queue.concat(add);G.rounds=(G.rounds||1)+1;return renderQ()}}
 if(G.qi>=G.queue.length)return finishStage(true);
 renderQ();
}
function outOfHearts(){
 SFX.lose();
 modal(portrait("reina","ko")+ '<h2>💔 愛心用完了</h2><p>'+esc(L("fail"))+'</p><button type="button" class="d3 pri" id="mRes">🚑 去錯題急救室（答對 3 題滿血）</button><button type="button" class="d3" id="mHome">回西語社地圖</button>');
 $("#mRes").onclick=()=>{unlock();closeModal();closePlay();startStage(0,"rescue")};
 $("#mHome").onclick=()=>{unlock();closePlay()};
}

/* ---------- 消消樂 ---------- */
let M=null;
function startMatch(q){
 M={q,sel:null,left:q.items.length,combo:0,miss:0,t:45,timer:null,lock:false};
 const L1=shuffle(q.items.map((x,i)=>i)),R1=shuffle(q.items.map((x,i)=>i));
 let h="";for(let r=0;r<q.items.length;r++){const a=L1[r],b=R1[r];
  h+='<button type="button" class="mt es" data-s="l" data-i="'+a+'">'+esc(q.items[a].es)+'</button><button type="button" class="mt zh" data-s="r" data-i="'+b+'">'+esc(q.items[b].zh)+'</button>'}
 $("#match").innerHTML=h;
 $("#match").onclick=e=>{const b=e.target.closest(".mt");if(!b||G.answered||M.lock||b.classList.contains("gone"))return;unlock();tapMatch(b)};
 $("#pfoot").classList.add("hide");
 M.timer=setInterval(()=>{if(!M||!G)return;M.t-=.25;const tb=$("#mtb");if(tb)tb.style.width=Math.max(0,M.t/45*100)+"%";if(M.t<=0){clearInterval(M.timer);if(!G.answered){G.answered=true;G.wrong++;matchEnd(false,true)}}},250);
 timers.push(M.timer);
}
function tapMatch(b){
 const s=b.dataset.s,i=+b.dataset.i;
 if(s==="l")say(M.q.items[i].say);
 if(!M.sel){M.sel={s,i,b};b.classList.add("sel");SFX.tick();return}
 if(M.sel.b===b){b.classList.remove("sel");M.sel=null;return}
 if(M.sel.s===s){M.sel.b.classList.remove("sel");M.sel={s,i,b};b.classList.add("sel");SFX.tick();return}
 const a=M.sel;M.sel=null;a.b.classList.remove("sel");
 if(a.i===i){M.combo++;M.left--;const mit=M.q.items[i];if(mit&&mit.id)srsOk(mit.id,matchInfo(mit),false);[a.b,b].forEach(x=>{x.classList.add("ok")});SFX.match();$("#mc").textContent="連擊 "+M.combo;
  if(M.combo>=3)coachSay(M.combo>=5?L("combo5"):L("combo3"),M.combo>=5?"sunglasses":"hype");
  setTimeout(()=>{[a.b,b].forEach(x=>{x.classList.remove("ok");x.classList.add("gone")})},420);
  if(s==="r")say(M.q.items[i].say);
  if(M.left===0){G.answered=true;clearInterval(M.timer);setTimeout(()=>matchEnd(true),500)}
 } else {M.miss++;M.combo=0;M.lock=true;[a.b,b].forEach(x=>x.classList.add("bad"));SFX.miss();$("#mc").textContent="連擊 0";coachSay(L("wrong"),"angry");
  const it=M.q.items[a.s==="l"?a.i:i];mistAdd(it.id,{kind:"vocab",u:it.u});if(it.id)srsNg(it.id,matchInfo(it));
  setTimeout(()=>{[a.b,b].forEach(x=>x.classList.remove("bad"));M.lock=false},450)}
}
function matchEnd(win,timeout){
 const q=M.q;clearInterval(M.timer);
 if(win){const xp=20+(M.miss===0?10:0);G.xp+=xp;S.xp+=xp;G.lastXp=xp;G.right++;S.st.match++;if(M.miss===0)G.combo+=5;G.best=Math.max(G.best,M.combo);if(G.best>=8)badge("combo");SFX.win();coachSay(M.miss===0?"⚡ 全對！消消樂被你清空，美咲懷疑你開外掛。":"⚡ 清空！雖然撞到幾次，但還是全部配對成功。","celebrate")}
 else {G.combo=0;loseHeart();SFX.miss();coachSay(timeout?"⏱ 時間到！消消樂的磚塊逃走了，錯題已經記下來。":"⏭️ 跳過消消樂。","panicked")}
 save();updateBar();
 const d=$("#drawer");d.className="drawer on "+(win?"ok":"bad");
 d.innerHTML='<div class="in"><div class="hd"><span>'+(win?"✅ 配對完成！":timeout?"⏱ 時間到！":"⏭️ 跳過了")+'</span>'+(win?'<span class="xp">+'+G.lastXp+' XP</span>':"")+'</div><div class="ans-t">'+q.items.map(x=>esc(x.es)+'＝'+esc(x.zh)).join("<br>")+'</div><div class="row"><button type="button" class="d3 cont" id="dCont">繼續</button></div></div>';
 $("#dCont").onclick=()=>{unlock();nextQ()};
 fitDrawer();
}

/* ---------- 魔王戰 ---------- */
function bossHTML(){const b=G.boss;return '<div class="bossbox" id="bossbox"><div class="hpbar"><div class="lab"><span>👹 魔王・玲奈</span><span id="bhp">'+b.hp+'/'+b.max+'</span></div><div class="hb"><i id="bhb" style="width:'+(b.hp/b.max*100)+'%"></i></div></div>'
 +'<div class="hpbar me"><div class="lab"><span>🥊 你</span><span id="php">'+b.php+'/'+b.pmax+'</span></div><div class="hb"><i id="phb" style="width:'+(b.php/b.pmax*100)+'%"></i></div></div></div>'}
function bossIntro(){
 newBadges=[];
 modal(portrait("reina","angry")+ '<h2>👹 魔王・玲奈戰：KO 會長</h2><p>'+esc(L("bossIntro"))+'</p><p>60 秒內把魔王血量打到 0 就贏！答對扣魔王 20 HP，答錯你自己扣 25 HP。題目混合所有關卡類型。</p><button type="button" class="d3 pri" id="mGo">🔔 開戰！</button><button type="button" class="d3" id="mNo">先不要，我還沒暖身</button>');
 $("#mGo").onclick=()=>{unlock();closeModal();startBoss()};
 $("#mNo").onclick=()=>{unlock();closeModal()};
}
function bossQuestion(){
 const f=F(),kinds=shuffle(["vocab","listen","verb","bank","cloze"]);
 for(const k of kinds){let q=null;
  if(k==="vocab")q=qVocab(f);else if(k==="listen")q=D.sen.filter(x=>inF(x,f)).length>=4?qListen(f):null;else if(k==="verb")q=qVerb(f);else if(k==="bank")q=D.sen.filter(x=>inF(x,f)).length>=4?qBank(f):null;else q=qCloze(f);
  if(q)return q}
 return qVocab(f)}
function startBoss(){
 const f=F();
 G={stage:6,mode:"boss",f,queue:[],qi:0,combo:0,best:0,wrong:0,right:0,xp:0,t0:Date.now(),answered:false,heartsLost:0,rescueOk:0,mistGrad:0,boss:{hp:100,max:100,php:100,pmax:100,left:60}};
 G.queue=[bossQuestion()];
 openPlay();SFX.bell();renderQ();
 const t=setInterval(()=>{if(!G||!G.boss)return;G.boss.left--;const e=$("#btimer");if(e)e.textContent="⏱ "+Math.max(0,G.boss.left);if(G.boss.left<=0){clearInterval(t);if(!G.done)bossEnd(G.boss.hp<=G.boss.max*.5,"time")}},1000);
 timers.push(t);
}
function bossHit(ok){
 const b=G.boss;if(ok){b.hp=Math.max(0,b.hp-20);SFX.punch();const bb=$("#bossbox");if(bb){bb.classList.remove("hit");void bb.offsetWidth;}}
 else {b.php=Math.max(0,b.php-25)}
 const set=(id,v,m)=>{const e=$("#"+id);if(e)e.style.width=(v/m*100)+"%"},tx=(id,v,m)=>{const e=$("#"+id);if(e)e.textContent=v+" / "+m};
 set("bhb",b.hp,b.max);tx("bhp",b.hp,b.max);set("phb",b.php,b.pmax);tx("php",b.php,b.pmax);
 const box=$("#bossbox");if(box){const d=document.createElement("div");d.className="dmg";d.textContent=ok?"-20":"-25";d.style.left=ok?"20%":"70%";d.style.top="0";box.style.position="relative";box.appendChild(d);setTimeout(()=>d.remove(),900);
  if(ok){box.classList.add("hit");setTimeout(()=>box.classList.remove("hit"),420)}}
}
function bossEnd(win,why){
 if(!G||G.done)return;G.done=true;clearTimers();stopSay();$("#drawer").className="drawer";$("#pfoot").classList.add("hide");
 touchDay();const secs=Math.round((Date.now()-G.t0)/1000);
 let bonus=0;if(win){bonus=50;S.xp+=bonus;G.xp+=bonus;S.st.boss++;const k=G.f.id+":6";S.stages[k]=Math.max(S.stages[k]||0,G.wrong===0?3:2)}
 S.st.stages++;save();checkBadges();
 if(win)SFX.win();else SFX.lose();if(win)SFX.bell();
 const body=$("#pbody");
 body.innerHTML='<div class="result">'+portrait("nadia","normal")+ '<h2>'+(win?"🏆 KO！魔王倒下了":why==="time"?"⏱ 時間到！魔王還站著":"💀 你被玲奈會長 KO 了")+'</h2>'
  +'<div class="bubble" style="max-width:520px">'+esc(win?L("bossWin"):L("bossLose"))+'</div>'
  +(win?'<div class="newbd"><span>💀 稱號：會長終結者候補</span></div>':"")
  +'<div class="rstats"><div class="rs a"><div class="h">XP</div><div class="v">+'+G.xp+'</div></div><div class="rs b"><div class="h">答對</div><div class="v">'+G.right+'</div></div><div class="rs c"><div class="h">時間</div><div class="v">'+secs+' 秒</div></div></div>'
  +badgeHTML()
  +'<div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:420px;margin-top:8px">'
  +(win?'<button type="button" class="d3 pri" id="rHome">回西語社地圖</button>':'<button type="button" class="d3 pri" id="rAgain">🔔 再挑戰一次</button><button type="button" class="d3 blue" id="rRes">🚑 去錯題急救室</button><button type="button" class="d3" id="rHome">回西語社地圖</button>')+'</div></div>';
 const a=$("#rAgain");if(a)a.onclick=()=>{unlock();closePlay();startBoss()};
 const r=$("#rRes");if(r)r.onclick=()=>{unlock();closePlay();startStage(0,"rescue")};
 $("#rHome").onclick=()=>{unlock();closePlay();checkOvertake()};
}
function badgeHTML(){return newBadges.length?'<div class="newbd">'+newBadges.map(b=>'<span>'+b.ic+' 新稱號：'+esc(b.name)+'</span>').join("")+'</div>':""}

/* ---------- 錯題急救室 ---------- */
function rescueIntro(){
 const n=mistList(null).length;
 modal(portrait("nadia","normal")+ '<h2>🚑 錯題急救室</h2><p>'+esc(L("rescue"))+'</p><p>'+(n?"目前錯題本有 <b>"+n+"</b> 題。同一題答對 2 次就從錯題本畢業。":"錯題本目前是空的！先來幾題暖身，順便把愛心補滿。")+'</p><p>愛心：'+heartsHTML()+'</p><button type="button" class="d3 pri" id="mGo">開始急救</button><button type="button" class="d3" id="mNo">回地圖</button>');
 $("#mGo").onclick=()=>{unlock();closeModal();startStage(0,"rescue")};
 $("#mNo").onclick=()=>{unlock();closeModal()};
}

/* ---------- 記憶曲線複習 ---------- */
function srsIntro(){
 const ss=srsStats(),n=Math.min(ss.due,SRS_SESSION);
 if(!ss.due){toast(!ss.total?"先玩任一關，就會開始幫你排記憶曲線 🧠":ss.next===addDays(dayKey(),1)?"今天沒有到期題目，明天有 "+ss.tom+" 題要複習":"今天沒有到期題目，下次複習："+mdLabel(ss.next));return}
 modal(portrait("nadia","normal")+'<h2>🧠 記憶曲線複習</h2><p>今天到期 <b>'+ss.due+'</b> 題，這一輪最多複習 '+n+' 題（最早到期的先出）。</p><p>間隔：1 → 3 → 7 → 14 → 30 天。答對排到下一階；答錯或跳過回到 1 天，並在這一輪最後再出現一次。複習不扣愛心。</p><button type="button" class="d3 pri" id="mGo">開始複習</button><button type="button" class="d3" id="mNo">回地圖</button>');
 $("#mGo").onclick=()=>{unlock();closeModal();startStage(0,"srs")};
 $("#mNo").onclick=()=>{unlock();closeModal()};
}

/* ---------- 結算 ---------- */
function finishStage(){
 if(!G||G.done)return;G.done=true;clearTimers();stopSay();$("#drawer").className="drawer";$("#pfoot").classList.add("hide");
 touchDay();const secs=Math.round((Date.now()-G.t0)/1000);
 const total=G.right+G.wrong,acc=total?Math.round(G.right/total*100):100;
 const rescue=G.mode==="rescue",srs=G.mode==="srs",practice=rescue||srs;
 if(rescue&&G.rescueOk>=3){S.hearts=5}
 let stars=0;
 if(!practice){stars=G.wrong===0?3:acc>=70?2:1;const k=G.f.id+":"+G.stage;S.stages[k]=Math.max(S.stages[k]||0,stars);S.st.stages++;if(G.wrong===0)S.st.perfect++}
 else S.st.stages++;
 const bonus=(!practice&&G.wrong===0)?5:0;if(bonus){S.xp+=bonus;G.xp+=bonus}
 save();checkBadges();SFX.win();
 const body=$("#pbody");
 body.innerHTML='<div class="result">'+portrait("nadia","celebrate")+'<h2>'+(srs?"🧠 記憶曲線複習完成！":rescue?"🚑 急救完成！":"🎉 關卡完成！")+'</h2>'
  +(practice?"":'<div style="font-size:34px;letter-spacing:4px">'+"⭐".repeat(stars)+'<span style="opacity:.25">'+"⭐".repeat(3-stars)+'</span></div>')
  +'<div class="bubble" style="max-width:520px">'+esc(srs?(()=>{const ss=srsStats();return ss.due?"還有 "+ss.due+" 題到期，可以再複習一輪。":ss.total?"今天到期的都複習完了！"+(ss.tom?"明天有 "+ss.tom+" 題要複習。":""):"繼續加油！"})():rescue?(S.hearts>=5?"❤️ 愛心補滿！西語社要你等 5 小時，這裡只要 3 題。":"🚑 再多答對幾題就能滿血！"):L("clear"))+'</div>'
  +'<div class="rstats"><div class="rs a"><div class="h">XP</div><div class="v">+'+G.xp+'</div></div><div class="rs b"><div class="h">正確率</div><div class="v">'+acc+'%</div></div><div class="rs c"><div class="h">時間</div><div class="v">'+secs+' 秒</div></div></div>'
  +(G.mistGrad?'<div class="newbd"><span>🚑 '+G.mistGrad+' 個錯題畢業了！</span></div>':"")
  +(G.retryOk?'<div class="newbd"><span>🔁 關尾重考答對 '+G.retryOk+' 題（明天會再排回來）</span></div>':"")
  +(bonus?'<div class="newbd"><span>💯 零失誤獎勵 +5 XP</span></div>':"")
  +badgeHTML()
  +'<div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:420px;margin-top:8px"><button type="button" class="d3 pri" id="rHome">繼續</button>'
  +(srs&&srsStats().due?'<button type="button" class="d3 blue" id="rSrs">🧠 繼續複習到期題目</button>':"")
  +(practice?"":'<button type="button" class="d3" id="rAgain">再打一次這一關</button>')+'</div></div>';
 const st=G.stage;
 $("#rHome").onclick=()=>{unlock();closePlay();checkOvertake()};
 const a=$("#rAgain");if(a)a.onclick=()=>{unlock();closePlay();startStage(st)};
 const rs=$("#rSrs");if(rs)rs.onclick=()=>{unlock();closePlay();startStage(0,"srs")};
}

/* ---------- 鍵盤 ---------- */
document.addEventListener("keydown",e=>{
 if(!G||e.metaKey||e.ctrlKey||e.altKey)return;
 const modalOpen=!!document.querySelector(".modal");
 if(e.key==="Escape"){if(modalOpen)closeModal();else confirmQuit();return}
 if(modalOpen)return;
 const drawerOpen=$("#drawer")&&$("#drawer").classList.contains("on");
 if(e.key==="Enter"){e.preventDefault();unlock();if(drawerOpen){const c=$("#dCont");if(c)c.click()}else if(!$("#chk").disabled)checkAnswer();return}
 if(drawerOpen){if(e.key==="r"||e.key==="R"){unlock();const r=$("#dRep");if(r)r.click()}return}
 if(/^[1-4]$/.test(e.key)){const i=+e.key-1;const q=G.queue[G.qi];if(q&&q.t==="choice"){unlock();selectOpt(i)}return}
 if(e.key==="r"||e.key==="R"){unlock();const q=G.queue[G.qi];if(q&&q.audio)playPrompt(1);return}
 if(e.key==="t"||e.key==="T"){unlock();turtle();return}
});
document.addEventListener("pointerdown",()=>{unlock()},{passive:true});

/* ---------- 啟動 ---------- */
const m=(location.hash||"").match(/f=(all|base|u[0-7])/);if(m&&FILTERS.some(f=>f.id===m[1]))S.filter=m[1];
renderHome();
window.VN={say,played,state:()=>S,game:()=>G,renderHome,version:window.PAGEVER};
})();
