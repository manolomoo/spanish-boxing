#!/usr/bin/env node
/* node tools/build_pages.js
   依 version.txt 產生 index.html、week00–07.html 與 exam00.html（頁面殼），並同步 salon.html 的 ?v=。升版：改 version.txt 後重跑，PAGEVER／version.txt／所有 ?v= 就會一致。 */
const fs=require("fs"),path=require("path"),ROOT=path.resolve(__dirname,"..");
const V=fs.readFileSync(path.join(ROOT,"version.txt"),"utf8").trim();
const SITE="西班牙文-拳王之路";
const ICON=`<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E🥊%3C/text%3E%3C/svg%3E">`;
const HEAD=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta http-equiv="Cache-Control" content="no-cache"><meta name="viewport" content="width=device-width,initial-scale=1">`;
/* 每單元：名稱、小測驗標題、口說標題、是否有吊人遊戲、extra＝多載 weekNN-extra.js（並在 body 加 class uN） */
const U=[
 {n:0,name:"文法術語 Gramática",quiz:"小測驗：西 ↔ 中 ↔ 英・判斷詞類",speak:"口說練習：術語與例句"},
 {n:1,name:"冠詞",quiz:"小測驗：選出正確的冠詞・單字中文",speak:"口說練習：Hay ________ en la foto."},
 {n:2,name:"冠詞＋單字",quiz:"小測驗：選出正確的冠詞・單字中文",speak:"口說練習：Hay ________ en la foto.",hang:1},
 {n:3,name:"動詞 Verbos 1",quiz:"小測驗：選出正確的動詞變化",speak:"口說練習：替換主詞說動詞"},
 {n:4,name:"Estar + Gerundio",quiz:"小測驗：填入 estar 或現在分詞",speak:"口說練習：看圖說兩句"},
 {n:5,name:"Ser + 形容詞・顏色",quiz:"小測驗：性數一致・Ser 變位・Escribe",speak:"口說練習：Ser + 形容詞"},
 {n:6,name:"指示詞 Demostrativos",quiz:"小測驗：選出正確的指示詞",speak:"口說練習：看情境說指示詞",extra:1},
 {n:7,name:"動詞 Verbos 2",quiz:"小測驗：選出正確的動詞變化",speak:"口說練習：看情境說動詞與描述",extra:1}];
const index=`${HEAD}
<title>${SITE}</title>${ICON}<style>
:root{--bg:#f6f7fb;--fg:#1b1d24;--mu:#6b7080;--cd:#fff;--ln:#e3e5ec;--ac:#2f6fed}
@media(prefers-color-scheme:dark){:root{--bg:#121318;--fg:#eceef4;--mu:#9aa0b0;--cd:#1d1f27;--ln:#2c2f3a;--ac:#6ea0ff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif;padding-bottom:70px}
.w{max-width:560px;margin:0 auto;padding:28px 16px 40px}h1{font-size:28px;margin:0 0 6px}.sub{color:var(--mu);font-size:16px;margin:0 0 22px;line-height:1.5}
a.card,.card{display:block;background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:20px;margin-bottom:14px;color:inherit;text-decoration:none;min-height:88px}
a.card:active{transform:scale(.98)}.t{display:flex;justify-content:space-between;align-items:center}.wk{font-size:22px;font-weight:800}.s{color:var(--mu);margin-top:10px;font-size:16px}.go{color:var(--ac);margin-top:10px;font-weight:600}

/* v10 響應式（≥768px；手機不變） */
@media (min-width:768px){.w{max-width:760px}#list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}#list .card{margin-bottom:0}}
@media (min-width:1024px){.w{max-width:1000px}h1{font-size:32px}}
@media (min-width:1280px){.w{max-width:1200px}#list{grid-template-columns:repeat(3,minmax(0,1fr))}}
#ukiyoe{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#f6eedc,#efe3c8 62%,#f7d6ce);border:2px solid #1d3557;border-left:6px solid #c83e37;color:#1b1d24;box-shadow:0 6px 20px #1d355722}#ukiyoe b{color:#c83e37;font-size:19px}#ukiyoe small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#2c3a4f}#ukiyoe i{font:32px sans-serif}@media(prefers-color-scheme:dark){#ukiyoe{background:linear-gradient(120deg,#252136,#1d273b 65%,#4a1e24);color:#f6eedc;border-color:#dfa43a}#ukiyoe b{color:#ffd166}#ukiyoe small{color:#e2d8c5}}
#ukiyoe3d{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#1d2d44,#2b3d59 55%,#7c2d2a);border:2px solid #dfa43a;border-left:6px solid #e05a3f;color:#f8efe0;box-shadow:0 6px 20px #1d2d4430}#ukiyoe3d b{color:#ffd166;font-size:19px}#ukiyoe3d small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#eadfce}#ukiyoe3d i{font:32px sans-serif}
#salonc{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#14213d,#1b2a4a 75%,#b4232c);border:1px solid #c78a00;border-left:6px solid #d7263d;color:#fff;box-shadow:0 5px 18px #14213d24}#salonc b{color:#ffcf52;font-size:19px}#salonc small{display:block;line-height:1.6;margin-top:6px;font-size:14px}#salonc i{font:32px sans-serif}#salonclaude{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#1a1033,#2a1a4a 70%,#c2410c);border:1px solid #a78bfa;border-left:6px solid #f59e0b;color:#fff;box-shadow:0 5px 18px #1a103324}#salonclaude b{color:#fcd34d;font-size:19px}#salonclaude small{display:block;line-height:1.6;margin-top:6px;font-size:14px}#salonclaude i{font:32px sans-serif}@media(prefers-color-scheme:dark){#salonc{background:linear-gradient(120deg,#0d172e,#1b2a4a 75%,#891a29);color:#fff;border-color:#f5b301}}
#examc{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#fff8e6,#fff 60%,#fde8ea);border:1px solid #c78a00;border-left:6px solid #d7263d;color:#1b1d24}#examc b{color:#b4232c;font-size:19px}#examc small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#4a4f5e}#examc i{font:32px sans-serif}@media(prefers-color-scheme:dark){#examc{background:linear-gradient(120deg,#2a2414,#1d1f27 60%,#3a1a20);color:#eceef4;border-color:#f5b301}#examc b{color:#ffcf52}#examc small{color:#c3c7d4}}
#examcx{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#14213d,#1b2a4a 70%,#2b4a7a);border:1px solid #c78a00;border-left:6px solid #f5b301;color:#fff}#examcx b{color:#ffcf52;font-size:19px}#examcx small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#e3e8f5}#examcx i{font:32px sans-serif}@media(prefers-color-scheme:dark){#examcx{background:linear-gradient(120deg,#0d172e,#1b2a4a 70%,#22395f);border-color:#f5b301}}
#exam3d{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#0f172a,#1e293b 65%,#7c2d12);border:1px solid #f59e0b;border-left:6px solid #ef4444;color:#fff;box-shadow:0 6px 20px #0f172a30}#exam3d b{color:#fde047;font-size:19px}#exam3d small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#e2e8f0}#exam3d i{font:32px sans-serif}@media(prefers-color-scheme:dark){#exam3d{background:linear-gradient(120deg,#090f1d,#172033 65%,#5c1d0c);border-color:#fbbf24}}
#w63d{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#0f172a,#1e293b 65%,#1d4ed8);border:1px solid #38bdf8;border-left:6px solid #fbbf24;color:#fff;box-shadow:0 6px 20px #0f172a30}#w63d b{color:#fde047;font-size:19px}#w63d small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#e2e8f0}#w63d i{font:32px sans-serif}@media(prefers-color-scheme:dark){#w63d{background:linear-gradient(120deg,#090f1d,#172033 65%,#1e3a8a);border-color:#38bdf8}}
#w53d{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#1e1b4b,#312e81 65%,#be185d);border:1px solid #f472b6;border-left:6px solid #fbbf24;color:#fff;box-shadow:0 6px 20px #0f172a30}#w53d b{color:#fde047;font-size:19px}#w53d small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#e2e8f0}#w53d i{font:32px sans-serif}@media(prefers-color-scheme:dark){#w53d{background:linear-gradient(120deg,#17143b,#26236b 65%,#9d174d);border-color:#f472b6}}
#w73d{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#1b1938,#2d235a 65%,#7c3aed);border:1px solid #a78bfa;border-left:6px solid #fbbf24;color:#fff;box-shadow:0 6px 20px #0f172a30}#w73d b{color:#fde047;font-size:19px}#w73d small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#e2e8f0}#w73d i{font:32px sans-serif}@media(prefers-color-scheme:dark){#w73d{background:linear-gradient(120deg,#13112b,#221a47 65%,#6d28d9);border-color:#a78bfa}}
#w43d{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#0f2922,#134e4a 65%,#0d9488);border:1px solid #2dd4bf;border-left:6px solid #fbbf24;color:#fff;box-shadow:0 6px 20px #0f172a30}#w43d b{color:#fde047;font-size:19px}#w43d small{display:block;line-height:1.6;margin-top:6px;font-size:14px;color:#e2e8f0}#w43d i{font:32px sans-serif}@media(prefers-color-scheme:dark){#w43d{background:linear-gradient(120deg,#091e19,#0f3d39 65%,#0f766e);border-color:#2dd4bf}}
</style></head><body><div class="w"><h1 style="margin-top:12px">🥊 ${SITE}</h1><p class="sub">依學習順序的單元（新的在上）｜單字 → 課文 → 其他｜自然語音（西文 Alvaro／英文 Jenny）＋回音法：先聽、心裡回音、再大聲跟讀</p><a id="ukiyoe" class="card" href="ukiyoe.html"><i>🐱</i><span><b>歌川國芳浮世繪｜西語 2D 互動繪卷（單元 4・5・6・7＋總複習考 0）</b><small>無 3D 秒開！日系可愛浮世繪貓咪與江戶角色・3 種和紙／藍染／夜櫻畫風即時切換・遠近繪卷・動作劇場・變色染坊・花札猜猜我是誰＋全部真人預錄西文語音</small></span></a><a id="ukiyoe3d" class="card" href="ukiyoe-3d/index.html"><i>📖</i><span><b>歌川國芳 3D 立體書｜ChatGPT 原畫 × Astra 3D 紙雕繪卷</b><small>HD-2D 立體紙雕舞台！可旋轉 3D 富士山青海波折本・8 位 ChatGPT 歌川國芳原畫立牌《猜猜我是誰》・燭光《El Monstruo》妖怪繪卷・單元 6 柳池遠近 3D 實驗室＋全部真人預錄西文語音</small></span></a><a id="salonc" class="card" href="salon.html"><i>🥊</i><span><b>西語拳王訓練營｜遊戲闖關</b><small>把 8 個單元變成闖關地圖・BOSS 戰・9 款拳館遊戲・連動拳王 XP</small></span></a><a id="salonclaude" class="card" href="salon-claude.html"><i>🥊</i><span><b>西語拳王訓練營（Claude Opus 重製版）｜節奏特訓</b><small>Claude Opus 5.5 重做的闖關節奏與介面・每一場由快拳連發・關燈聽力・動詞重訓・組合拳・場邊故事・沙包配對・閃避反應等不同回合組成・三階段 BOSS 戰＋幸運拳套獎勵・全部真人預錄西文語音</small></span></a><a id="examc" class="card" href="exam00.html"><i>📝</i><span><b>總複習考 0｜EXAMEN DE ESPAÑOL - 0</b><small>先教規則文法（指示詞・性數一致・SER／ESTAR／TENER・外貌單字），再做 24 題互動考題，選完答案立刻講解</small></span></a><a id="examcx" class="card" href="exam00-codex.html"><i>🎨</i><span><b>總複習考 0（Codex 圖解版）｜EXAMEN DE ESPAÑOL - 0</b><small>Codex 另外做的圖解版：遠近距離圖・性數一致連鎖圖・SER／ESTAR 對照圖・《猜猜我是誰》外貌圖卡，再做同樣的 24 題，選完答案立刻看圖解講解</small></span></a><a id="exam3d" class="card" href="exam00-3d/index.html"><i>🕹️</i><span><b>總複習考 0（3D 互動拳館版）｜EXAMEN DE ESPAÑOL - 0</b><small>Three.js 3D 拳擊館舞台：可旋轉 3D 遠近距離・性數積木・SER／ESTAR 雙舞台・角色展示，24 題出拳闖關＋真人西文語音講解</small></span></a><a id="w73d" class="card" href="week07-3d/index.html"><i>🎲</i><span><b>單元 7｜3D《猜猜我是誰》翻牌桌遊＋怪獸劇場</b><small>8 位精緻 3D 公仔立體翻牌桌遊・《El Monstruo》3D 怪獸故事・35 題角色與動詞闖關＋真人預錄西文語音</small></span></a><a id="w63d" class="card" href="week06-3d/index.html"><i>🥊</i><span><b>單元 6｜指示詞 3D 互動拳館版（精緻角色＋16 題闖關）</b><small>Three.js 精緻 3D 角色與道具（女孩・男孩・老師・搖尾巴小狗・發光問號箱・玻璃燈泡），自由切換近／遠與單／複數＋16 題講義出拳闖關＋真人預錄西文語音</small></span></a><a id="w53d" class="card" href="week05-3d/index.html"><i>🎨</i><span><b>單元 5｜Ser＋形容詞・顏色 3D 變色變形室</b><small>精緻公仔與 21 種 3D 道具即時變色、變大變高、單複數切換＋52 題互動闖關＋真人預錄西文語音</small></span></a><a id="w43d" class="card" href="week04-3d/index.html"><i>🎬</i><span><b>單元 4｜Estar＋Gerundio 3D 動作劇場</b><small>精緻 3D 關節公仔即時演出跑步・吃飯・看書・玩球・睡覺等動作＋看動作猜西文闖關＋真人預錄西文語音</small></span></a><div id="rpgc"></div><div id="list"></div></div>
<script>window.PAGEVER="${V}"</script><script src="rw.js?v=${V}"></script><script src="rpg.js?v=${V}"></script><script>RW.home(document.getElementById("list"));RPG.home(document.getElementById("rpgc"))</script></body></html>
`;
const week=u=>{const wk="week0"+u.n;return `${HEAD}<title>單元 ${u.n}｜${u.name}・${SITE}</title>${ICON}<link rel="stylesheet" href="style.css?v=${V}"></head><body${u.extra?` class="u${u.n}"`:""}><div class="w">
<header class="wk">
<div class="wk-top"><a class="nav" href="index.html">← 西班牙文首頁</a>
<h1>單元 ${u.n}<span class="wk-date">${u.name}</span></h1></div>
<nav class="jump" id="jump" aria-label="本單元內容">
<div class="jump-bar">
<button type="button" class="on" data-sec="v">單字</button>
<button type="button" data-sec="t">課文</button>
<button type="button" data-sec="o">其他</button>
</div>
</nav>
</header>
${u.n===7?'<a href="week07-3d/index.html" style="display:flex;gap:12px;align-items:center;margin:10px 0 12px;padding:12px 16px;background:linear-gradient(120deg,#1b1938,#2d235a 65%,#7c3aed);border:1px solid #a78bfa;border-left:5px solid #fbbf24;color:#fff;text-decoration:none;border-radius:14px;box-shadow:0 4px 14px #0f172a24"><span style="font-size:24px">🎲</span><span><b style="color:#fde047;font-size:16px;display:block">開啟單元 7｜3D《猜猜我是誰》翻牌桌遊＋怪獸劇場</b><small style="color:#e2e8f0;font-size:13px">用 3D 立體翻牌問線索猜角色、看《El Monstruo》3D 怪獸故事＋真人語音 →</small></span></a>':""}
${u.n===4?'<a href="week04-3d/index.html" style="display:flex;gap:12px;align-items:center;margin:10px 0 12px;padding:12px 16px;background:linear-gradient(120deg,#0f2922,#134e4a 65%,#0d9488);border:1px solid #2dd4bf;border-left:5px solid #fbbf24;color:#fff;text-decoration:none;border-radius:14px;box-shadow:0 4px 14px #0f172a24"><span style="font-size:24px">🎬</span><span><b style="color:#fde047;font-size:16px;display:block">開啟單元 4｜3D 動作劇場（Estar＋Gerundio）</b><small style="color:#e2e8f0;font-size:13px">看精緻 3D 公仔現場演出動作學進行式＋看動作猜西文闖關＋真人語音 →</small></span></a>':""}
${u.n===5?'<a href="week05-3d/index.html" style="display:flex;gap:12px;align-items:center;margin:10px 0 12px;padding:12px 16px;background:linear-gradient(120deg,#1e1b4b,#312e81 65%,#be185d);border:1px solid #f472b6;border-left:5px solid #fbbf24;color:#fff;text-decoration:none;border-radius:14px;box-shadow:0 4px 14px #0f172a24"><span style="font-size:24px">🎨</span><span><b style="color:#fde047;font-size:16px;display:block">開啟單元 5｜3D 變色變形室（精緻公仔＋52 題闖關）</b><small style="color:#e2e8f0;font-size:13px">即時切換顏色、大小高矮與單複數，看 3D 變化學 Ser＋形容詞 →</small></span></a>':""}
${u.n===6?'<a href="week06-3d/index.html" style="display:flex;gap:12px;align-items:center;margin:10px 0 12px;padding:12px 16px;background:linear-gradient(120deg,#0f172a,#1e293b 65%,#1d4ed8);border:1px solid #38bdf8;border-left:5px solid #fbbf24;color:#fff;text-decoration:none;border-radius:14px;box-shadow:0 4px 14px #0f172a24"><span style="font-size:24px">🕹️</span><span><b style="color:#fde047;font-size:16px;display:block">開啟單元 6｜3D 互動拳館版（精緻角色＋16 題闖關）</b><small style="color:#e2e8f0;font-size:13px">用 3D 遠近跑道互動學 Este / Ese / Esto / Eso ＋ 真人預錄西文語音 →</small></span></a>':""}
<div id="nov" style="display:none;color:var(--bad);font-size:14px">⚠️ 這個瀏覽器不支援音訊播放，請改用 Chrome／Safari／Edge。</div>

<section id="sec-v" class="panel">
<div class="seg" id="grp"></div>
<div class="box c bc"><div class="ic" id="ic"></div><div class="big" id="w"></div><div style="font-size:22px;font-weight:700;color:var(--ac)" id="zh"></div><div class="mu" id="tag"></div><div id="en"></div><div id="ex"></div><div class="cue" id="cue"></div></div>
<div class="row" style="flex-wrap:nowrap"><button class="b" id="o1">念單字</button><button class="b" id="o2">念例句</button></div>
<div class="row"><button class="b" id="pv">‹ 上一個</button><button class="b p" id="pl">▶ 回音法播放</button><button class="b" id="nx">下一個 ›</button></div>
<div class="mu">語速</div><div class="seg" id="rate"></div>
<div class="box"><b>單字卡</b><div class="mu" style="font-size:14px">點卡聽發音（單字→例句），並切換到這張卡練習。</div><div class="ga" id="ga"></div></div>
</section>

<section id="sec-t" class="panel" hidden>
<div id="texts" style="display:flex;flex-direction:column;gap:14px"></div>
</section>

<section id="sec-o" class="panel" hidden>
<div class="box c"><b>${u.quiz}</b><div class="mu" id="sc"></div><div class="sen" id="qw"></div><div class="mu" id="qz"></div><div class="row" id="qo"></div><div id="qr" style="font-weight:700;font-size:18px"></div><button class="b p" id="qn" style="display:none">下一題 ›</button></div>
<div class="box c"><b>${u.speak}</b><div class="seg" id="dkseg"></div><div class="mu" id="dpos"></div><div class="mu" id="dlab"></div><div class="dic" id="dic"></div><div class="sen" id="dq" style="cursor:pointer"></div><div class="sen hl" id="da" style="visibility:hidden"></div><div class="mu" id="dnote" style="font-size:14px"></div><div class="mu" style="font-size:13px">先大聲說，再按「看答案＋聽」聽示範、跟讀。</div><div class="row"><button class="b p" id="dr">看答案＋聽</button><button class="b" id="dn">換一題 ›</button></div></div>
${u.hang?`<div class="box"><b class="c">吊人遊戲 Ahorcado：猜單字</b><div class="mu c" id="hz"></div><div class="big c" style="font-size:30px;letter-spacing:4px" id="hw"></div><div class="mu c" id="hm"></div><div class="row" id="hk"></div><div class="c" id="hr" style="font-weight:700;font-size:18px"></div><div class="row"><button class="b" id="hh">聽提示</button><button class="b p" id="hn">換一個字</button></div></div>
`:""}<div id="rw"></div>
<div class="ft">發音：西班牙文 Alvaro（es-ES）、英文 Jenny（en-US），皆為預錄自然語音。單元 0–5 西文沿用原版課程音檔。圖示：Twemoji（CC-BY 4.0）；顏色用色塊。</div>
</section>
</div>
<script>window.PAGEVER="${V}"</script><script src="rw.js?v=${V}"></script><script src="rpg.js?v=${V}"></script><script src="${wk}-audio.js?v=${V}"></script><script src="speech.js?v=${V}"></script><script src="${wk}-data.js?v=${V}"></script><script src="${wk}-icons.js?v=${V}"></script><script src="unit.js?v=${V}"></script>${u.extra?`<script src="${wk}-extra.js?v=${V}"></script>`:""}
<script>
(function(){
  const nav=document.getElementById("jump");
  if(!nav)return;
  function show(id,scroll){
    ["v","t","o"].forEach(s=>{
      const el=document.getElementById("sec-"+s);
      if(el)el.hidden=s!==id;
    });
    nav.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.sec===id));
    try{TTS&&TTS.cancel&&TTS.cancel()}catch(e){}
    if(id==="v"&&typeof pickStart==="function")pickStart();
    if(scroll)window.scrollTo({top:0,behavior:"instant"});
  }
  nav.addEventListener("click",e=>{
    const b=e.target.closest("button[data-sec]");
    if(!b)return;
    history.replaceState(null,"","#"+b.dataset.sec);
    show(b.dataset.sec,true);
  });
  const init=(location.hash||"").replace("#","").replace("sec-","");
  if(["v","t","o"].includes(init))show(init,false);
})();
</script>
</body></html>
`};
fs.writeFileSync(path.join(ROOT,"index.html"),index);
U.forEach(u=>fs.writeFileSync(path.join(ROOT,"week0"+u.n+".html"),week(u)));
const exam=`${HEAD}<title>總複習考 0｜EXAMEN DE ESPAÑOL - 0・${SITE}</title>${ICON}<link rel="stylesheet" href="style.css?v=${V}"><link rel="stylesheet" href="exam00.css?v=${V}"></head><body class="ex-body"><div class="w">
<header class="ex-top"><a class="nav" href="index.html">← 西班牙文首頁</a>
<h1>📝 總複習考 0<small>EXAMEN DE ESPAÑOL - 0｜先學規則文法，再做 24 題考題，選完答案立刻講解</small></h1></header>
<div class="ex-jump">
<nav class="ex-tabs" aria-label="快速跳頁"><a href="#gram" class="on">📖 規則文法教學</a><a href="#quiz">✍️ 互動考題 24 題</a></nav>
<div class="ex-score"><span class="sc" id="score"></span><button type="button" class="ex-mini on" id="fAll">全部</button><button type="button" class="ex-mini" id="fWrong">只看錯題</button><button type="button" class="ex-mini" id="reset">🔄 重新作答</button></div>
</div>
<section class="ex-sec ex-grammar" id="grammar"></section>
<section class="ex-sec ex-qs" id="quizbox"></section>
<div class="ex-ft">發音：西班牙文 Alvaro（es-ES），皆為預錄自然語音，沒有合成語音。</div>
</div>
<script>window.PAGEVER="${V}"</script><script src="rw.js?v=${V}"></script><script src="exam00-audio.js?v=${V}"></script><script src="speech.js?v=${V}"></script><script src="exam00-data.js?v=${V}"></script><script src="exam00.js?v=${V}"></script>
</body></html>
`;
fs.writeFileSync(path.join(ROOT,"exam00.html"),exam);
/* exam00-codex.html（Codex 圖解版）也不是這裡產生的，升版時同步 ?v=／PAGEVER */
/* exam00-codex.html（Codex 圖解版）也不是這裡產生的，升版時同步 ?v=／PAGEVER */
{const cp=path.join(ROOT,"exam00-codex.html");if(fs.existsSync(cp)){let t=fs.readFileSync(cp,"utf8");t=t.replace(/\?v=\d+/g,"?v="+V).replace(/PAGEVER="\d+"/,"PAGEVER=\""+V+"\"");fs.writeFileSync(cp,t)}}
{const e3=path.join(ROOT,"exam00-3d","index.html");if(fs.existsSync(e3)){let t=fs.readFileSync(e3,"utf8");t=t.replace(/\?v=\d+/g,"?v="+V).replace(/PAGEVER="\d+"/,"PAGEVER=\""+V+"\"");fs.writeFileSync(e3,t)}}
{const w6=path.join(ROOT,"week06-3d","index.html");if(fs.existsSync(w6)){let t=fs.readFileSync(w6,"utf8");t=t.replace(/\?v=\d+/g,"?v="+V).replace(/PAGEVER\s*=\s*"\d+"/,"PAGEVER = \""+V+"\"");fs.writeFileSync(w6,t)}}
/* salon-claude.html（Claude Opus 重製版）也不是這裡產生的，升版時同步 ?v=／PAGEVER */
{const sc=path.join(ROOT,"salon-claude.html");if(fs.existsSync(sc)){let t=fs.readFileSync(sc,"utf8");t=t.replace(/\?v=\d+/g,"?v="+V).replace(/PAGEVER="\d+"/,"PAGEVER=\""+V+"\"");fs.writeFileSync(sc,t)}}
{const sp=path.join(ROOT,"salon.html");let t=fs.readFileSync(sp,"utf8");t=t.replace(/\?v=\d+/g,"?v="+V).replace(/PAGEVER="\d+"/,"PAGEVER=\""+V+"\"");fs.writeFileSync(sp,t)}
console.log("version "+V+"：index.html + "+U.length+" 個單元頁 + exam00.html + exam00-codex.html");
