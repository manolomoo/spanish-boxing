/* 放學後的西語社（Claude 勇者鬥惡龍版）
   - 題庫：window.VN_DATA（vn-data.js，唯讀）
   - 語音：window.TTS（speech.js，預錄 mp3；絕不使用 speechSynthesis）
   - 存檔：localStorage "esBoxerVnClaude1"
*/
(function () {
  "use strict";

  /* ================= 基本資料 ================= */
  var D = window.VN_DATA || { units: [], voc: [], sen: [], verb: [], quiz: [], aud: {} };
  ["units", "voc", "sen", "verb", "quiz"].forEach(function (k) { if (!Array.isArray(D[k])) D[k] = []; });
  window.UNIT_C = Object.assign({}, D.aud || {});

  var KEY = "esBoxerVnClaude1";
  var IV = [1, 3, 7, 14, 30];
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pick(a) { return a[rnd(a.length)]; }

  /* ================= 存檔 ================= */
  function defSave() { return { v: 1, lv: 1, exp: 0, mute: false, unit: 7, srs: {}, wrong: {}, best: 0, boss: 0, wins: 0 }; }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && typeof o === "object") {
        var s = Object.assign(defSave(), o);
        if (!s.srs || typeof s.srs !== "object") s.srs = {};
        if (!s.wrong || typeof s.wrong !== "object") s.wrong = {};
        s.lv = Math.max(1, s.lv | 0); s.exp = Math.max(0, s.exp | 0);
        return s;
      }
    } catch (e) { /* 壞檔就重來 */ }
    return defSave();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 私密模式 */ } }

  /* ================= 本地日期（不用 UTC） ================= */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayStr(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return dayStr(new Date()); }
  function addDays(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dayStr(d); }
  function parseDay(s) { var p = String(s).split("-").map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1, 12); }
  function diffDays(s) { return Math.round((parseDay(s) - parseDay(today())) / 86400000); }
  function fmtDay(s) {
    var d = parseDay(s), n = diffDays(s);
    return (d.getMonth() + 1) + "/" + d.getDate() + "（" + (n <= 0 ? "今天" : n + " 天後") + "）";
  }

  /* ================= 題目索引（穩定 id） ================= */
  var ITEMS = {};
  D.voc.forEach(function (v) { v.id = "v:" + v.es; if (!ITEMS[v.id]) ITEMS[v.id] = { t: "v", d: v }; });
  D.sen.forEach(function (s) { s.id = "s:" + s.es; if (!ITEMS[s.id]) ITEMS[s.id] = { t: "s", d: s }; });
  D.verb.forEach(function (vb) {
    (vb.forms || []).forEach(function (f) { f.id = "f:" + vb.inf + "|" + f.p; ITEMS[f.id] = { t: "f", d: f, vb: vb }; });
  });
  D.quiz.forEach(function (q) { q.id = "q:" + q.q + "|" + q.a; if (!ITEMS[q.id]) ITEMS[q.id] = { t: "q", d: q }; });
  var FORMS = [];
  D.verb.forEach(function (vb) { (vb.forms || []).forEach(function (f) { FORMS.push({ f: f, vb: vb, u: vb.u, us: vb.us }); }); });

  function inUnit(x, u) { return u === "all" || x.u === u || (Array.isArray(x.us) && x.us.indexOf(u) >= 0); }
  function pool(arr) { var p = arr.filter(function (x) { return inUnit(x, S.unit); }); return p.length ? p : arr.slice(); }
  function shortSen(s) { var n = s.es.trim().split(/\s+/).length; return n >= 3 && n <= 8; }

  /* ================= 8-bit 音效（WebAudio 振盪器） ================= */
  var AC = null;
  function ac() {
    if (S.mute) return null;
    try {
      if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); }
      if (AC.state === "suspended") AC.resume();
    } catch (e) { return null; }
    return AC;
  }
  function tone(f, t0, dur, type, vol, f2) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (t0 || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || 0.05, t);
    g.gain.setValueAtTime(vol || 0.05, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t0, dur, vol) {
    var c = ac(); if (!c) return;
    var len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = vol || 0.08;
    s.connect(g); g.connect(c.destination); s.start(c.currentTime + (t0 || 0));
  }
  var lastBlip = 0;
  var SFX = {
    blip: function () { var n = Date.now(); if (n - lastBlip < 70) return; lastBlip = n; tone(1480, 0, 0.035, "square", 0.025); },
    sel: function () { tone(988, 0, 0.05, "square", 0.04); tone(1319, 0.05, 0.07, "square", 0.04); },
    hit: function () { noise(0, 0.09, 0.09); tone(520, 0, 0.12, "square", 0.05, 130); },
    crit: function () { noise(0, 0.12, 0.12); tone(1046, 0, 0.06, "square", 0.05); tone(1568, 0.06, 0.08, "square", 0.05); tone(700, 0.12, 0.15, "square", 0.05, 120); },
    dmg: function () { tone(160, 0, 0.28, "triangle", 0.22, 45); noise(0.02, 0.16, 0.1); },
    wrong: function () { tone(196, 0, 0.12, "square", 0.04); tone(147, 0.12, 0.2, "square", 0.04); },
    lvup: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.09, 0.09, "square", 0.045); });
      tone(1047, 0.36, 0.4, "square", 0.045); tone(784, 0.36, 0.4, "triangle", 0.06);
    },
    win: function () {
      [784, 784, 784, 988, 1175, 988, 1175, 1568].forEach(function (f, i) { tone(f, i * 0.11, 0.1, "square", 0.04); });
      tone(392, 0, 0.9, "triangle", 0.06);
    },
    lose: function () { [392, 349, 311, 262].forEach(function (f, i) { tone(f, i * 0.2, 0.22, "triangle", 0.09); }); },
    open: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.05, 0.06, "square", 0.035); }); }
  };

  /* ================= 西語語音（只用預錄 mp3） ================= */
  var unlocked = false;
  function unlockAudio() {
    if (window.TTS && typeof TTS.unlock === "function") { try { TTS.unlock(); } catch (e) { /* ignore */ } }
    unlocked = true;
    ac();
  }
  function say(text, rate) {
    if (!text || !window.TTS || !window.UNIT_C[text]) return;
    try { var p = TTS.play(text, rate || 1); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignore */ }
  }
  function hush() { if (window.TTS && TTS.cancel) { try { TTS.cancel(); } catch (e) { /* ignore */ } } }

  /* ================= 像素怪物（SVG crispEdges） ================= */
  var GRID = {
    slime: [
      ".......o.......", "......oBo......", ".....oBBBo.....", "....oBBBBBo....",
      "...oBWBBBBBo...", "..oBWWBBBBBBo..", ".oBBWBBBBBBBBo.", ".oBBBBBBBBBBBo.",
      "oBBBkkBBBkkBBBo", "oBBBkWBBBkWBBBo", "oBBBkkBBBkkBBBo", "oBBBBBBBBBBBBBo",
      "oBBBkBBBBBkBBBo", "oBBBBkkkkkBBBBo", ".oBBBBBBBBBBBo.", "..ooooooooooo.."
    ],
    draky: [
      ".....o.....o.....", ".....oo...oo.....", ".....oPoooPo.....", "o...oPPPPPPPo...o",
      "oo..oPWkPkWPo..oo", "oPo.oPPPPPPPo.oPo", "oPPooPPRRRPPooPPo", "oPPPPPPWPWPPPPPPo",
      "oPPPPoPPPPPoPPPPo", "oPPPo.oPPPo.oPPPo", "oPPo...oPo...oPPo", "oPo.....o.....oPo",
      "oo.............oo", "o...............o"
    ],
    mimic: [
      "..oooooooooooo..", ".oGBBBBBBBBBBGo.", "oGBBYkBBBBYkBBGo", "oGBBBBBBBBBBBBGo",
      "oGGGGGGGGGGGGGGo", "oWRWRWRWRWRWRWRo", "oRRRRRRTTRRRRRRo", "oRRRRRTTTTRRRRRo",
      "oWRWRWRWRWRWRWRo", "oGGGGGGkkGGGGGGo", "oGBBBBBGGBBBBBGo", "oGBBBBBBBBBBBBGo",
      "oGBBBBBBBBBBBBGo", "oGGGGGGGGGGGGGGo", "oooooooooooooooo"
    ]
  };
  var PAL = {
    blue: { o: "#0c1a4a", B: "#3a8cff", W: "#e8f4ff", k: "#000" },
    orange: { o: "#4a1a00", B: "#ff9a2a", W: "#fff2d0", k: "#000" },
    green: { o: "#063a12", B: "#46d46a", W: "#eaffea", k: "#000" },
    purple: { o: "#250a40", B: "#a86cff", W: "#f4e8ff", k: "#000" },
    metal: { o: "#30384a", B: "#c4ccdc", W: "#ffffff", k: "#101420" },
    bat: { o: "#12001e", P: "#7a3ab8", W: "#ffffff", k: "#000", R: "#e02a3a" },
    chest: { o: "#1a0a00", G: "#f0c030", B: "#8a4a1a", Y: "#ffe860", k: "#000", W: "#ffffff", R: "#a0101a", T: "#ff7a9a" }
  };
  function spriteSVG(rows, pal) {
    var h = rows.length, w = 0, out = "";
    rows.forEach(function (r) { w = Math.max(w, r.length); });
    rows.forEach(function (r, y) {
      for (var x = 0; x < r.length;) {
        var c = r[x];
        if (c === "." || !pal[c]) { x++; continue; }
        var l = 1; while (r[x + l] === c) l++;
        out += '<rect x="' + x + '" y="' + y + '" width="' + l + '" height="1" fill="' + pal[c] + '"/>';
        x += l;
      }
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMax meet" shape-rendering="crispEdges" aria-hidden="true">' + out + "</svg>";
  }

  /* 背景：草原＋城堡／洞窟／魔王城 */
  function bgSVG(theme) {
    var r = [], W = 96, H = 40;
    function R(x, y, w, h, c) { r.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'); }
    if (theme === "boss") {
      R(0, 0, W, 8, "#12021e"); R(0, 8, W, 8, "#1e0634"); R(0, 16, W, 8, "#2c0a4a"); R(0, 24, W, 6, "#3e1060");
      R(10, 4, 6, 6, "#f0d8ff"); R(12, 4, 4, 2, "#2c0a4a"); // 新月
      for (var i = 0; i < 14; i++) R((i * 37) % W, (i * 13) % 14, 1, 1, "#c8a8ff");
      // 魔王城剪影
      R(30, 12, 36, 20, "#08020e"); R(26, 8, 8, 24, "#08020e"); R(62, 8, 8, 24, "#08020e"); R(44, 2, 8, 30, "#08020e");
      R(26, 6, 2, 2, "#08020e"); R(30, 6, 2, 2, "#08020e"); R(32, 6, 2, 2, "#08020e"); R(62, 6, 2, 2, "#08020e"); R(66, 6, 2, 2, "#08020e"); R(68, 6, 2, 2, "#08020e");
      R(46, 0, 4, 2, "#08020e");
      [[29, 14], [65, 14], [47, 8], [38, 18], [56, 18], [47, 18]].forEach(function (p) { R(p[0], p[1], 2, 2, "#ffcc33"); });
      R(44, 24, 8, 8, "#3a0010"); R(45, 25, 6, 7, "#ff3a5a");
      R(0, 30, W, 10, "#1a0626"); R(0, 30, W, 1, "#7a2ab0");
      for (var j = 0; j < 12; j++) R(j * 8 + 2, 33 + (j % 3), 3, 1, "#5a1a88");
    } else if (theme === "cave") {
      R(0, 0, W, H, "#0c1228"); R(0, 0, W, 6, "#050812");
      for (var k = 0; k < 12; k++) { var x = k * 8 + 1; R(x, 6, 5, 2, "#050812"); R(x + 1, 8, 3, 2, "#050812"); R(x + 2, 10, 1, 2, "#050812"); }
      R(0, 30, W, 10, "#1a2244"); R(0, 30, W, 1, "#4a5a90");
      for (var m = 0; m < 10; m++) R(m * 10 + 3, 33 + (m % 2) * 2, 4, 1, "#2c3a6a");
      R(8, 18, 2, 2, "#ffd84a"); R(86, 16, 2, 2, "#ffd84a");
    } else if (theme === "dusk") {
      R(0, 0, W, 8, "#2a1450"); R(0, 8, W, 8, "#5a2a6a"); R(0, 16, W, 6, "#b04a5a"); R(0, 22, W, 6, "#f08a4a");
      R(20, 4, 1, 1, "#fff"); R(60, 6, 1, 1, "#fff"); R(80, 2, 1, 1, "#fff");
      R(0, 22, 14, 6, "#3a1a3a"); R(10, 18, 10, 10, "#3a1a3a"); R(70, 20, 26, 8, "#3a1a3a");
      R(0, 28, W, 12, "#2a5a2a"); R(0, 28, W, 1, "#5aa04a");
      for (var n = 0; n < 12; n++) R(n * 8 + 3, 31 + (n % 3), 2, 1, "#1a3a1a");
    } else {
      R(0, 0, W, 8, "#2a68d0"); R(0, 8, W, 8, "#4a88e8"); R(0, 16, W, 8, "#78b0ff"); R(0, 24, W, 4, "#a8d0ff");
      R(8, 6, 12, 2, "#fff"); R(6, 8, 18, 2, "#fff"); R(62, 3, 10, 2, "#fff"); R(58, 5, 18, 2, "#fff");
      R(0, 20, 16, 8, "#4a6aa8"); R(12, 16, 12, 12, "#4a6aa8"); R(20, 22, 14, 6, "#4a6aa8");
      // 小城堡
      R(72, 14, 16, 14, "#c8ccd8"); R(70, 10, 4, 18, "#a8acbc"); R(86, 10, 4, 18, "#a8acbc");
      R(70, 8, 1, 2, "#a8acbc"); R(73, 8, 1, 2, "#a8acbc"); R(86, 8, 1, 2, "#a8acbc"); R(89, 8, 1, 2, "#a8acbc");
      R(78, 20, 4, 8, "#202430"); R(76, 16, 2, 2, "#202430"); R(82, 16, 2, 2, "#202430");
      R(79, 8, 1, 6, "#202430"); R(80, 8, 3, 2, "#e03a3a");
      R(0, 28, W, 12, "#3aa040"); R(0, 28, W, 1, "#8ae070");
      for (var q = 0; q < 14; q++) R(q * 7 + 2, 31 + (q % 3) * 2, 2, 1, "#24802c");
      R(40, 30, 16, 10, "#c8a860"); R(42, 29, 12, 1, "#c8a860");
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">' + r.join("") + "</svg>";
  }

  var MON = {
    slime: { name: "史萊姆", grid: "slime", pal: "blue", bg: "field", atk: "史萊姆 撞了過來！" },
    she: { name: "橘史萊姆", grid: "slime", pal: "orange", bg: "dusk", atk: "橘史萊姆 彈跳攻擊！" },
    metal: { name: "金屬史萊姆", grid: "slime", pal: "metal", bg: "cave", atk: "金屬史萊姆 施放了火焰咒文！" },
    draky: { name: "德拉奇", grid: "draky", pal: "bat", bg: "cave", atk: "德拉奇 發出了超音波！" },
    mimic: { name: "寶箱怪", grid: "mimic", pal: "chest", bg: "field", atk: "寶箱怪 狠狠咬了一口！" },
    heal: { name: "治癒史萊姆", grid: "slime", pal: "green", bg: "field", atk: "治癒史萊姆 輕輕撞了一下。" },
    time: { name: "時之史萊姆", grid: "slime", pal: "purple", bg: "dusk", atk: "時之史萊姆 扭曲了記憶！" },
    boss: { name: "玲奈大魔王", boss: true, bg: "boss", atk: "" }
  };
  var BOSS_ATK = ["玲奈大魔王 施放了『不規則變化之暗』！", "玲奈大魔王 使出了『陰陽性混亂』！", "玲奈大魔王 詠唱了『重音符號封印』！"];

  /* ================= 角色（全女性） ================= */
  var HEROES = [
    { key: "lina", name: "莉娜", cls: "勇者", img: "vn-img/nadia-normal.jpg" },
    { key: "misaki", name: "美咲", cls: "戰士", img: "vn-img/misaki-normal.jpg" },
    { key: "yuki", name: "小雪", cls: "僧侶", img: "vn-img/yuki-normal.jpg" },
    { key: "reina", name: "玲奈", cls: "會長", img: "vn-img/reina-normal.jpg" }
  ];
  var LINA = { normal: "vn-img/nadia-normal.jpg", happy: "vn-img/nadia-happy.jpg", worry: "vn-img/nadia-worry.jpg" };
  // 預先載入表情圖
  [LINA.happy, LINA.worry].forEach(function (src) { var im = new Image(); im.src = src; });

  var ACT_LINE = [
    function () { return "莉娜 詠唱了西文咒文！"; },
    function () { return "美咲 揮劍砍了過去！"; },
    function () { return "小雪 念出了正確的發音！"; }
  ];

  /* ================= 模式 ================= */
  var MODES = {
    voc: { name: "單字討伐", desc: "西⇄中 四選一", mon: "slime", actor: 0 },
    lis: { name: "聽力迷宮", desc: "聽音檔選答案", mon: "draky", actor: 2 },
    verb: { name: "動詞咒文", desc: "人稱變化四選一", mon: "metal", actor: 0 },
    sen: { name: "句子填空／重組", desc: "克漏字＋字卡", mon: "she", actor: 1 },
    match: { name: "配對寶箱", desc: "西中配對", mon: "mimic", actor: 1 },
    rescue: { name: "錯題急救室", desc: "答對 2 次出院", mon: "heal", actor: 2 },
    boss: { name: "魔王戰・玲奈大魔王", desc: "綜合題・魔王 HP", mon: "boss", actor: 0 },
    srs: { name: "記憶曲線複習", desc: "", mon: "time", actor: 2 }
  };
  var MODE_ORDER = ["voc", "lis", "verb", "sen", "match", "rescue", "boss"];

  /* ================= 題目產生器 ================= */
  // 從 arr 取 n 個不同於 correct 的干擾值
  function distract(arr, get, correct, n, fallback) {
    var out = [], seen = {}; seen[correct] = 1;
    function take(list) {
      shuffle(list).some(function (x) {
        var v = get(x);
        if (v && !seen[v]) { seen[v] = 1; out.push(v); }
        return out.length >= n;
      });
    }
    take(arr);
    if (out.length < n && fallback) take(fallback);
    return out;
  }
  function mcFrom(correct, others) {
    var opts = shuffle([correct].concat(others.slice(0, 3)));
    return { opts: opts, correct: opts.indexOf(correct) };
  }

  function mkVoc(v, dir) {
    dir = dir || (Math.random() < 0.5 ? "es" : "zh");
    var p = pool(D.voc), same = p.filter(function (x) { return x.k === v.k; });
    var base = same.length >= 4 ? same : p;
    var q;
    if (dir === "es") {
      q = mcFrom(v.zh, distract(base, function (x) { return x.zh; }, v.zh, 3, D.voc));
      return {
        id: v.id, kind: "mc", tag: "單字", optEs: false, say: v.say, autoplay: true,
        prompt: '<div class="qk">這個西文是什麼意思？</div><div class="qm es">' + esc(v.es) + "</div>",
        reveal: esc(v.es) + " ＝ " + esc(v.zh), opts: q.opts, correct: q.correct, ans: v.zh
      };
    }
    q = mcFrom(v.es, distract(base, function (x) { return x.es; }, v.es, 3, D.voc));
    return {
      id: v.id, kind: "mc", tag: "單字", optEs: true, say: v.say, autoplay: false,
      prompt: '<div class="qk">選出正確的西文</div><div class="qm">' + esc(v.zh) + "</div>",
      reveal: esc(v.es) + " ＝ " + esc(v.zh), opts: q.opts, correct: q.correct, ans: v.es
    };
  }

  function mkLis(it) {
    var isSen = it.id.charAt(0) === "s";
    var src = isSen ? pool(D.sen) : pool(D.voc).filter(function (x) { return x.k === it.k; });
    if (src.length < 4) src = isSen ? pool(D.sen) : pool(D.voc);
    var all = isSen ? D.sen : D.voc;
    var toZh = Math.random() < 0.6;
    var q = toZh ? mcFrom(it.zh, distract(src, function (x) { return x.zh; }, it.zh, 3, all))
                 : mcFrom(it.es, distract(src, function (x) { return x.es; }, it.es, 3, all));
    return {
      id: it.id, kind: "mc", tag: "聽力", listen: true, optEs: !toZh, say: it.say, autoplay: true,
      prompt: '<div class="qk">🎧 小雪：仔細聽！</div><div class="qm">' + (toZh ? "聽到的是什麼意思？" : "聽到的是哪一個？") + "</div>",
      reveal: '<span class="es">' + esc(it.es) + "</span> ＝ " + esc(it.zh), opts: q.opts, correct: q.correct, ans: toZh ? it.zh : it.es
    };
  }

  function mkVerb(f, vb) {
    var others = distract(vb.forms, function (x) { return x.f; }, f.f, 3,
      FORMS.filter(function (x) { return x.f.p === f.p; }).map(function (x) { return x.f; }));
    var q = mcFrom(f.f, others);
    return {
      id: f.id, kind: "mc", tag: "動詞", optEs: true, say: f.say, autoplay: false,
      prompt: '<div class="qk">動詞咒文：<span class="es">' + esc(vb.inf) + "</span>（" + esc(vb.mean || "") + '）</div><div class="qm"><span class="es">' + esc(f.p) + '</span> <span class="blank">＿＿＿</span></div>',
      reveal: '<span class="es">' + esc(f.p) + " " + esc(f.f) + "</span>　" + esc(vb.inf) + "：" + esc(vb.mean || ""),
      opts: q.opts, correct: q.correct, ans: f.f
    };
  }

  function mkQuiz(z) {
    var opts = shuffle(z.o);
    var qhtml = esc(z.q).replace(/_{2,}/g, '<span class="blank">＿＿</span>');
    return {
      id: z.id, kind: "mc", tag: "填空", optEs: true, say: z.say, autoplay: false,
      prompt: '<div class="qk">' + esc(z.zh) + '</div><div class="qm es">' + qhtml + "</div>",
      reveal: '<span class="es">' + esc(z.show || z.say) + "</span>", opts: opts, correct: opts.indexOf(z.a), ans: z.a
    };
  }

  function mkBank(s) {
    var words = s.es.trim().split(/\s+/), mixed = shuffle(words), guard = 0;
    while (words.length > 1 && mixed.join(" ") === words.join(" ") && guard++ < 8) mixed = shuffle(words);
    return {
      id: s.id, kind: "bank", tag: "重組", say: s.say, autoplay: false,
      prompt: '<div class="qk">🧩 把字卡排成西文句子</div><div class="qm">' + esc(s.zh) + "</div>",
      reveal: '<span class="es">' + esc(s.es) + "</span>", words: mixed, answer: words.join(" ")
    };
  }

  function qFromId(id) {
    var it = ITEMS[id]; if (!it) return null;
    if (it.t === "v") return Math.random() < 0.7 ? mkVoc(it.d) : mkLis(it.d);
    if (it.t === "s") return shortSen(it.d) && Math.random() < 0.5 ? mkBank(it.d) : mkLis(it.d);
    if (it.t === "f") return mkVerb(it.d, it.vb);
    if (it.t === "q") return mkQuiz(it.d);
    return null;
  }
  function rebuild(q) {
    var it = ITEMS[q.id]; if (!it) return q;
    if (q.kind === "bank") return mkBank(it.d);
    if (q.tag === "單字") return mkVoc(it.d, q.optEs ? "zh" : "es");
    if (q.tag === "聽力") return mkLis(it.d);
    if (q.tag === "動詞") return mkVerb(it.d, it.vb);
    if (q.tag === "填空") return mkQuiz(it.d);
    return q;
  }

  function buildStage(mode) {
    var qs = [], N = 8;
    if (mode === "voc") qs = shuffle(pool(D.voc)).slice(0, N).map(function (v) { return mkVoc(v); });
    else if (mode === "lis") {
      var sp = shuffle(pool(D.sen)), vp = shuffle(pool(D.voc));
      var ns = Math.min(sp.length, 3);
      qs = vp.slice(0, N - ns).concat(sp.slice(0, ns)).map(mkLis);
    } else if (mode === "verb") qs = shuffle(pool(FORMS)).slice(0, N).map(function (x) { return mkVerb(x.f, x.vb); });
    else if (mode === "sen") {
      var bank = shuffle(pool(D.sen).filter(shortSen));
      if (!D.sen.some(function (s) { return inUnit(s, S.unit) && shortSen(s); })) bank = [];
      var quiz = shuffle(pool(D.quiz));
      var nb = Math.min(bank.length, 3);
      qs = quiz.slice(0, N - nb).map(mkQuiz).concat(bank.slice(0, nb).map(mkBank));
    } else if (mode === "boss") {
      qs = [].concat(
        shuffle(pool(D.voc)).slice(0, 3).map(function (v) { return mkVoc(v); }),
        shuffle(pool(D.voc)).slice(0, 2).map(mkLis),
        shuffle(pool(FORMS)).slice(0, 3).map(function (x) { return mkVerb(x.f, x.vb); }),
        shuffle(pool(D.quiz)).slice(0, 3).map(mkQuiz),
        shuffle(pool(D.sen)).slice(0, 1).map(mkLis)
      );
    } else if (mode === "rescue") {
      qs = Object.keys(S.wrong).filter(function (id) { return ITEMS[id]; })
        .sort(function (a, b) { return (S.wrong[b].t || 0) - (S.wrong[a].t || 0); })
        .slice(0, 10).map(qFromId);
    } else if (mode === "srs") {
      qs = dueIds().slice(0, 10).map(qFromId);
    } else if (mode === "match") {
      var mp = shuffle(pool(D.voc).filter(function (v) { return v.zh.length <= 14 && v.es.length <= 22; }));
      if (mp.length < 5) mp = shuffle(D.voc);
      var per = (window.innerHeight < 420 ? 4 : 5), boards = [], used = {}, usedZh = {};
      var cur = [];
      mp.forEach(function (v) {
        if (boards.length >= 3) return;
        if (used[v.es] || usedZh[v.zh]) return;
        used[v.es] = 1; usedZh[v.zh] = 1; cur.push(v);
        if (cur.length === per) { boards.push({ kind: "match", pairs: cur }); cur = []; usedZh = {}; }
      });
      if (!boards.length && cur.length >= 2) boards.push({ kind: "match", pairs: cur });
      return boards;
    }
    return qs.filter(Boolean);
  }

  /* ================= 記憶曲線＆錯題 ================= */
  function dueIds() {
    var t = today();
    return Object.keys(S.srs).filter(function (id) { return ITEMS[id] && S.srs[id].due <= t; })
      .sort(function (a, b) { return S.srs[a].due < S.srs[b].due ? -1 : S.srs[a].due > S.srs[b].due ? 1 : 0; });
  }
  function srsRecord(id, ok, first) {
    if (!id || !ITEMS[id]) return;
    var r = S.srs[id];
    if (B && B.mode === "srs") {
      if (!first) return;               // 再挑戰不影響間隔
      if (ok) { var l = Math.min((r ? r.l : 0) + 1, IV.length - 1); S.srs[id] = { l: l, due: addDays(IV[l]) }; }
      else S.srs[id] = { l: 0, due: addDays(IV[0]) };
    } else {
      if (ok) { if (!r) S.srs[id] = { l: 0, due: addDays(IV[0]) }; }
      else S.srs[id] = { l: 0, due: addDays(IV[0]) };
    }
    if (B) B.touched[id] = 1;
  }
  function wrongRecord(id, ok, first) {
    if (!id || !ITEMS[id]) return;
    if (!ok) { S.wrong[id] = { n: 0, t: Date.now() }; return; }
    var w = S.wrong[id];
    if (w && first) { w.n = (w.n || 0) + 1; if (w.n >= 2) { delete S.wrong[id]; if (B) B.healed++; } }
  }

  /* ================= 等級 ================= */
  function need(lv) { return 40 + lv * 20; }
  function hpMax() { return Math.min(40 + (S.lv - 1) * 5, 140); }
  function gainExp(n) {
    S.exp += n; var up = false;
    while (S.exp >= need(S.lv)) { S.exp -= need(S.lv); S.lv++; up = true; }
    return up;
  }

  /* ================= 首頁 ================= */
  function renderHome() {
    var learned = Object.keys(S.srs).filter(function (id) { return ITEMS[id]; }).length;
    var wrongN = Object.keys(S.wrong).filter(function (id) { return ITEMS[id]; }).length;
    $("homeStat").innerHTML =
      '<span>LV <b class="num">' + S.lv + '</b></span>' +
      '<span>EXP <b class="num">' + S.exp + "/" + need(S.lv) + "</b></span>" +
      '<span>❤️ <b class="num">' + hpMax() + "</b></span>" +
      '<span>最高連擊 <b class="num">' + (S.best || 0) + "</b></span>" +
      '<span>已學 <b class="num">' + learned + "</b> 項</span>" +
      '<span>錯題 <b class="num">' + wrongN + "</b></span>" +
      '<span>魔王討伐 <b class="num">' + (S.boss || 0) + "</b></span>";

    var due = dueIds().length;
    $("dueCount").textContent = due;
    $("srsBtn").disabled = due === 0;
    $("srsBtn").textContent = due ? "開始複習（" + Math.min(due, 10) + " 題）" : "今日已完成";
    var future = Object.keys(S.srs).filter(function (id) { return ITEMS[id]; }).map(function (id) { return S.srs[id].due; }).sort()[0];
    $("srsSub").textContent = due ? "1 → 3 → 7 → 14 → 30 天・最舊的先複習" :
      (future ? "下一批：" + fmtDay(future) : "答對新題目後，明天開始複習");

    var ul = $("unitList"), units = D.units.slice().sort(function (a, b) { return b.n - a.n; });
    var maxU = units.length ? units[0].n : 0;
    var h = units.map(function (u) {
      return '<button type="button" class="unit' + (S.unit === u.n ? " sel" : "") + '" data-u="' + u.n + '" role="option" aria-selected="' + (S.unit === u.n) + '">單元 ' + u.n + (u.n === maxU ? " 最新" : "") + "<small>" + esc(u.name) + "</small></button>";
    }).join("");
    h += '<button type="button" class="unit' + (S.unit === "all" ? " sel" : "") + '" data-u="all" role="option">全部單元<small>0–' + maxU + " 混合</small></button>";
    ul.innerHTML = h;
    $("cmdUnit").textContent = "（" + (S.unit === "all" ? "全部單元" : "單元 " + S.unit) + "）";

    $("modeList").innerHTML = MODE_ORDER.map(function (m) {
      var M = MODES[m], extra = "";
      if (m === "rescue") extra = "（" + wrongN + "）";
      return '<button type="button" class="cmd' + (m === "boss" ? " boss" : "") + '" data-m="' + m + '"><span class="ct">' + esc(M.name) + extra + "</span><small>" + esc(M.desc) + "</small></button>";
    }).join("");
    setMuteIcons();
  }

  function setMuteIcons() {
    var t = S.mute ? "🔇" : "🔊";
    $("muteHome").textContent = t; $("muteBattle").textContent = t;
  }
  function toggleMute() { S.mute = !S.mute; save(); setMuteIcons(); if (!S.mute) SFX.sel(); }

  var toastT = 0;
  function toast(t) {
    if ($("battle").classList.contains("active")) return;   // 戰鬥中不顯示，避免蓋住控制鈕
    var el = $("toast"); el.textContent = t; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2200);
  }

  function hideToast() { clearTimeout(toastT); $("toast").hidden = true; }
  function show(id) {
    hideToast();
    ["home", "battle"].forEach(function (s) { $(s).classList.toggle("active", s === id); });
  }

  /* ================= 戰鬥 ================= */
  var B = null;

  function startStage(mode) {
    unlockAudio();
    var qs = buildStage(mode);
    if (!qs.length) {
      if (mode === "rescue") toast("錯題急救室沒有傷患！小雪閒得發慌～");
      else if (mode === "srs") toast("今天沒有要複習的題目！");
      else toast("這個單元沒有題目，換個單元吧！");
      return;
    }
    hideToast();
    SFX.sel();
    var M = MODES[mode];
    B = {
      mode: mode, M: M, mon: MON[M.mon], queue: qs.map(function (q) { return { q: q, retry: false }; }),
      total: qs.length, cleared: 0, firstOk: 0, firstTried: 0, attempts: {}, combo: 0, maxCombo: 0,
      hp: hpMax(), hpMax: hpMax(), gained: 0, touched: {}, healed: 0, cur: null, answered: false, over: false, step: 0, sel: -1
    };
    show("battle");
    $("result").hidden = true;
    $("stMode").textContent = M.name;
    setupArena();
    updateStatus();
    nextQ(true);
  }

  function setupArena() {
    var mon = B.mon;
    $("bg").innerHTML = bgSVG(mon.bg);
    var m = $("monster");
    m.className = "monster" + (mon.boss ? " boss" : "");
    m.innerHTML = mon.boss ? '<div class="boss-pf"><img src="vn-img/reina-normal.jpg" alt="玲奈大魔王"></div>' : spriteSVG(GRID[mon.grid], PAL[mon.pal]);
    $("monName").textContent = mon.name;
    $("pops").innerHTML = "";
    $("party").innerHTML = HEROES.map(function (h, i) {
      var label = h.name, cls = "hero";
      if (h.key === "reina") { label = B.mode === "boss" ? "大魔王" : "玲奈・觀戰"; cls += " watch"; }
      if (i === B.M.actor) cls += " act";
      return '<div class="' + cls + '" data-h="' + h.key + '"><img src="' + (h.key === "lina" ? LINA.normal : h.img) + '" alt="' + h.name + '"><span>' + label + "</span></div>";
    }).join("");
    updateMon();
  }
  function lina(face) { var im = document.querySelector('.hero[data-h="lina"] img'); if (im) im.src = LINA[face] || LINA.normal; }

  function updateMon() {
    var left = Math.max(0, B.total - B.cleared);
    $("monHp").style.width = (B.total ? left / B.total * 100 : 0) + "%";
  }
  function updateStatus() {
    $("stLv").textContent = S.lv;
    $("stHp").textContent = Math.max(0, B.hp);
    $("stHpBar").style.width = Math.max(0, B.hp) / B.hpMax * 100 + "%";
    $("stExp").textContent = S.exp;
    $("stCombo").textContent = B.combo;
    $("stCombo").parentNode.classList.toggle("combo-hot", B.combo >= 3);
    $("stProg").textContent = Math.min(B.cleared, B.total) + "/" + B.total;
  }
  function msg(a, b, tone) {
    $("msg1").textContent = a || "▶ 指令？";
    $("msg2").textContent = b || "　";
    var el = $("msg"); el.classList.toggle("ok", tone === "ok"); el.classList.toggle("ng", tone === "ng");
  }
  function pop(text, cls) {
    var p = document.createElement("div"); p.className = "pop " + (cls || ""); p.textContent = text;
    $("pops").appendChild(p); setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 950);
  }
  function fx(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, ms || 500); }

  function setNext(label, go, disabled) {
    var b = $("nextBtn"); b.textContent = label; b.classList.toggle("go", !!go); b.disabled = !!disabled;
  }

  function nextQ(first) {
    hush();
    if (B.over) return;
    if (B.hp <= 0) return finish(false);
    if (!B.queue.length) return finish(true);
    var ent = B.queue.shift();
    B.cur = ent; B.answered = false; B.sel = -1; B.step++;
    B.replayed = false;
    lina("normal");
    $("retryBadge").hidden = !ent.retry;
    var q = ent.q;
    var intro = first ? "▶ " + B.mon.name + " 出現了！" :
      ent.retry ? "▶ " + B.mon.name + " 又擋住了去路！" : pick(["▶ " + B.mon.name + " 正在觀察你…", "▶ 莉娜 一行人該怎麼辦？", "▶ " + B.mon.name + " 逼近了！"]);
    if (q.kind === "match") renderMatch(q, intro);
    else if (q.kind === "bank") renderBank(q, intro);
    else renderMC(q, intro);
    if (q.autoplay && q.say) setTimeout(function () { if (B && B.cur === ent) say(q.say, 1); }, first ? 350 : 150);
  }

  /* ---------- 四選一 ---------- */
  function renderMC(q, intro) {
    var qw = $("qwin"); qw.classList.remove("slim");
    $("qtext").innerHTML = q.prompt;
    var o = $("opts"); o.className = "opts";
    o.innerHTML = q.opts.map(function (t, i) {
      return '<button type="button" class="opt' + (q.optEs ? " es" : "") + '" data-i="' + i + '"><span class="ot">' + esc(t) + '</span><span class="k">' + (i + 1) + "</span></button>";
    }).join("");
    msg(intro, q.listen ? "按 🔊 再聽一次・🐢 慢速" : "指令？（點選或按 1–4）");
    setNext("跳過", false, false);
    $("playBtn").disabled = !q.say || (!q.listen && !q.autoplay);
    $("slowBtn").disabled = $("playBtn").disabled;
    fitAll();
  }

  function answerMC(i) {
    if (!B || B.answered || B.over) return;
    var q = B.cur.q;
    var ok = i === q.correct;
    var btns = $("opts").querySelectorAll(".opt");
    btns.forEach(function (b, j) {
      b.disabled = true; b.classList.remove("sel");
      if (j === q.correct) b.classList.add("right");
      else if (j === i) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    resolve(ok, i < 0);
    $("qtext").innerHTML = q.prompt + '<div class="qs">' + (ok ? "✔ " : "✘ ") + q.reveal + "</div>";
    $("playBtn").disabled = !q.say; $("slowBtn").disabled = !q.say;
    fitAll();
  }

  /* 共用：答對／答錯的處理 */
  function resolve(ok, skipped) {
    var q = B.cur.q, ent = B.cur;
    B.answered = true;
    var first = !B.attempts[q.id];
    B.attempts[q.id] = (B.attempts[q.id] || 0) + 1;
    if (first && !ent.retry) { B.firstTried++; if (ok) B.firstOk++; }
    var firstTry = first && !ent.retry;
    srsRecord(q.id, ok, firstTry);
    wrongRecord(q.id, ok, firstTry);
    var actor = ACT_LINE[B.M.actor]();
    if (ok) {
      B.combo++; B.maxCombo = Math.max(B.maxCombo, B.combo); if (B.combo > (S.best || 0)) S.best = B.combo;
      B.cleared++;
      var crit = B.combo % 5 === 0 || Math.random() < 0.12;
      var dmg = (crit ? 18 : 8) + rnd(6);
      var e = 5 + Math.min(B.combo, 10) + (crit ? 5 : 0);
      B.gained += e;
      var up = gainExp(e);
      lina("happy");
      fx($("monster"), "hit", 460);
      if (crit) { SFX.crit(); fx($("scene"), "flash", 260); } else SFX.hit();
      pop((crit ? "會心！" : "") + dmg, crit ? "crit" : "");
      var dead = B.cleared >= B.total;
      var line1 = actor + (crit ? " 會心一擊！" : " " + B.mon.name + " 受到 " + dmg + " 點傷害！");
      var line2 = "✔ 正確！獲得 " + e + " 點經驗值！";
      if (B.mode === "boss" && !dead && B.cleared === Math.ceil(B.total / 2)) line1 = "玲奈：哼…還不錯嘛。" + (crit ? "會心一擊！" : "");
      if (dead) { line1 = (crit ? "會心一擊！" : "") + B.mon.name + " 倒下了！"; $("monster").classList.add("dead"); }
      if (up) { line2 = "★ 莉娜 的等級提升到 " + S.lv + " 了！"; setTimeout(SFX.lvup, 250); B.hpMax = hpMax(); B.hp = Math.min(B.hpMax, B.hp + 10); }
      msg(line1, line2, "ok");
      if (B.mode === "srs" && firstTry) {
        var r = S.srs[q.id]; if (r) $("msg2").textContent = "✔ 記住了！下次複習：" + fmtDay(r.due);
      }
      if (!B.cur.q.autoplay || q.kind !== "mc") say(q.say, 1);
      setNext(dead ? "戰鬥結果 ▶" : "下一題 ▶", true);
    } else {
      B.combo = 0;
      B.queue.push({ q: rebuild(q), retry: true });
      lina("worry");
      var noHurt = B.mode === "srs" || B.mode === "rescue";
      var atk = B.mode === "boss" ? pick(BOSS_ATK) : B.mon.atk;
      var line1b, d = 0;
      if (noHurt) { line1b = atk + "小雪 的守護擋下了傷害！"; SFX.wrong(); }
      else {
        d = Math.max(4, Math.round(B.hpMax * (B.mode === "boss" ? 0.22 : 0.17)) + rnd(3));
        B.hp = Math.max(0, B.hp - d);
        line1b = atk + "莉娜 受到 " + d + " 點傷害！";
        SFX.dmg(); fx($("scene"), "shake", 320); pop("-" + d, "dmg");
      }
      if (skipped) line1b = "莉娜 跳過了這回合…" + (noHurt ? "" : "受到 " + d + " 點傷害！");
      var line2b = "✘ 正解：" + (q.ans || "") + "・🔁 稍後再挑戰";
      if (B.hp <= 0) line2b = "莉娜 一行人全滅了…";
      msg(line1b, line2b, "ng");
      if (q.say) say(q.say, 1);
      setNext(B.hp <= 0 ? "戰鬥結果 ▶" : "下一題 ▶", true);
    }
    save();
    updateMon(); updateStatus();
  }

  /* ---------- 字卡重組 ---------- */
  function renderBank(q, intro) {
    $("qwin").classList.add("slim");
    $("qtext").innerHTML = q.prompt;
    var o = $("opts"); o.className = "opts bank";
    o.innerHTML = '<div class="bank-ans" id="bankAns"></div><div class="bank-pool" id="bankPool">' +
      q.words.map(function (w, i) { return '<button type="button" class="chip" data-w="' + i + '">' + esc(w) + "</button>"; }).join("") + "</div>";
    B.bank = [];
    msg(intro, "點字卡排出句子，再按「確定」");
    setNext("跳過", false, false);
    $("playBtn").disabled = true; $("slowBtn").disabled = true;
    fitAll();
  }
  function bankTap(el) {
    if (B.answered) return;
    var q = B.cur.q;
    if (el.closest("#bankPool")) {
      var i = +el.dataset.w; if (B.bank.indexOf(i) >= 0) return;
      B.bank.push(i); el.classList.add("used");
    } else {
      var j = +el.dataset.w; B.bank.splice(B.bank.indexOf(j), 1);
      var src = $("bankPool").querySelector('[data-w="' + j + '"]'); if (src) src.classList.remove("used");
    }
    SFX.blip();
    $("bankAns").innerHTML = B.bank.map(function (k) { return '<button type="button" class="chip" data-w="' + k + '">' + esc(q.words[k]) + "</button>"; }).join("");
    setNext(B.bank.length ? "確定 ▶" : "跳過", B.bank.length === q.words.length, false);
  }
  function bankCheck(skip) {
    var q = B.cur.q;
    var got = B.bank.map(function (k) { return q.words[k]; }).join(" ");
    var ok = !skip && got === q.answer;
    $("bankAns").classList.add(ok ? "right" : "wrong");
    $("bankPool").querySelectorAll(".chip").forEach(function (c) { c.disabled = true; });
    q.ans = q.answer;
    resolve(ok, skip);
    $("qtext").innerHTML = q.prompt + '<div class="qs">' + (ok ? "✔ " : "✘ ") + q.reveal + "</div>";
    $("playBtn").disabled = false; $("slowBtn").disabled = false;
    fitAll();
  }

  /* ---------- 配對寶箱 ---------- */
  function renderMatch(q, intro) {
    $("qwin").classList.add("slim");
    $("retryBadge").hidden = true;
    $("qtext").innerHTML = '<div class="qm">📦 西文與中文配成一對！</div>';
    var L = shuffle(q.pairs), Rr = shuffle(q.pairs), h = "";
    for (var i = 0; i < q.pairs.length; i++) {
      h += '<button type="button" class="tile es" data-id="' + esc(L[i].id) + '" data-s="es">' + esc(L[i].es) + "</button>";
      h += '<button type="button" class="tile" data-id="' + esc(Rr[i].id) + '" data-s="zh">' + esc(Rr[i].zh) + "</button>";
    }
    var o = $("opts"); o.className = "opts board"; o.innerHTML = h;
    B.mSel = null; B.mLeft = q.pairs.length; B.mBad = {}; B.lastSay = null;
    msg(intro === "▶ " + B.mon.name + " 出現了！" ? "▶ 寶箱…動了！寶箱怪 出現了！" : "▶ 又一個寶箱怪！", "先點一邊，再點另一邊配對");
    setNext("配對中…", false, true);
    $("playBtn").disabled = true; $("slowBtn").disabled = true;
    fitAll();
  }
  function matchTap(el) {
    if (B.answered || el.classList.contains("done")) return;
    if (!B.mSel) { B.mSel = el; el.classList.add("sel"); SFX.blip(); return; }
    if (B.mSel === el) { el.classList.remove("sel"); B.mSel = null; return; }
    if (B.mSel.dataset.s === el.dataset.s) { B.mSel.classList.remove("sel"); B.mSel = el; el.classList.add("sel"); SFX.blip(); return; }
    var a = B.mSel, id = a.dataset.id; B.mSel = null; a.classList.remove("sel");
    var it = ITEMS[id] && ITEMS[id].d;
    if (id === el.dataset.id) {
      a.classList.add("done"); el.classList.add("done"); B.mLeft--;
      B.combo++; B.maxCombo = Math.max(B.maxCombo, B.combo); if (B.combo > (S.best || 0)) S.best = B.combo;
      var e = 3 + Math.min(B.combo, 6); B.gained += e; var up = gainExp(e);
      srsRecord(id, true, !B.mBad[id]); wrongRecord(id, true, !B.mBad[id]);
      B.firstTried++; if (!B.mBad[id]) B.firstOk++;
      SFX.hit(); lina("happy"); pop("+" + e + " EXP");
      if (it) { say(it.say, 1); B.lastSay = it.say; $("playBtn").disabled = false; $("slowBtn").disabled = false; }
      msg("美咲 打開了寶箱的鎖！", up ? "★ 莉娜 的等級提升到 " + S.lv + " 了！" : "✔ " + (it ? it.es + " ＝ " + it.zh : "正確！"), "ok");
      if (up) { setTimeout(SFX.lvup, 250); B.hpMax = hpMax(); }
      if (B.mLeft <= 0) {
        B.answered = true; B.cleared++;
        fx($("monster"), "hit", 460); setTimeout(SFX.open, 200);
        var dead = B.cleared >= B.total;
        if (dead) $("monster").classList.add("dead");
        msg(dead ? "寶箱怪 倒下了！寶箱裡閃閃發光…" : "寶箱怪 被擊退了！", "✔ 全部配對完成！", "ok");
        setNext(dead ? "戰鬥結果 ▶" : "下一個寶箱 ▶", true, false);
      }
    } else {
      [a, el].forEach(function (t) { fx(t, "bad", 400); });
      B.combo = 0;
      var wrongId = a.dataset.s === "es" ? id : el.dataset.id;
      B.mBad[wrongId] = 1; srsRecord(wrongId, false, true); wrongRecord(wrongId, false, true);
      var d = Math.max(3, Math.round(B.hpMax * 0.1));
      B.hp = Math.max(0, B.hp - d);
      SFX.dmg(); fx($("scene"), "shake", 320); pop("-" + d, "dmg"); lina("worry");
      var wi = ITEMS[wrongId] && ITEMS[wrongId].d;
      msg("寶箱怪 狠狠咬了一口！莉娜 受到 " + d + " 點傷害！", "✘ " + (wi ? wi.es + " ＝ " + wi.zh : "配錯了"), "ng");
      if (B.hp <= 0) { B.answered = true; msg("莉娜 一行人全滅了…", "✘ 配對失敗", "ng"); setNext("戰鬥結果 ▶", true, false); }
    }
    save(); updateMon(); updateStatus();
  }

  /* ---------- 結果 ---------- */
  function finish(win) {
    if (B.over) return;
    B.over = true; hush();
    var bonus = 0, up = false;
    if (win) {
      bonus = B.mode === "boss" ? 60 : B.mode === "srs" || B.mode === "rescue" ? 15 : 20;
      B.gained += bonus; up = gainExp(bonus);
      S.wins = (S.wins || 0) + 1;
      if (B.mode === "boss") S.boss = (S.boss || 0) + 1;
      SFX.win(); if (up) setTimeout(SFX.lvup, 1000);
    } else SFX.lose();
    save();
    var ids = Object.keys(B.touched).filter(function (id) { return S.srs[id]; });
    var next = ids.map(function (id) { return S.srs[id].due; }).sort()[0];
    var acc = B.firstTried ? Math.round(B.firstOk / B.firstTried * 100) : 0;
    var title = win ? (B.mode === "boss" ? "★ 玲奈大魔王 被打倒了！" : "★ " + B.mon.name + " 倒下了！") : "莉娜 一行人全滅了…";
    var h = "<h2>" + esc(title) + "</h2>" +
      '<div class="rl">' + (win ? "獲得 <b>" + B.gained + "</b> 點經驗值！" : "小雪 用治癒咒文救回了大家。") + "</div>" +
      (B.mode === "boss" && win ? '<div class="rl">玲奈：…算妳們厲害。下次可不會手下留情。</div>' : "") +
      '<div class="rl">一次答對：<b>' + B.firstOk + "/" + B.firstTried + "</b>（" + acc + "%）　最高連擊：<b>" + B.maxCombo + "</b></div>" +
      '<div class="rl">LV <b>' + S.lv + "</b>　EXP <b>" + S.exp + "/" + need(S.lv) + "</b>" + (up ? "　★ 升級了！" : "") + "</div>" +
      (B.healed ? '<div class="rl">🩹 ' + B.healed + " 題錯題已出院！</div>" : "") +
      '<div class="next">🧠 ' + (next ? "下次複習：" + fmtDay(next) + "・本次 " + ids.length + " 項記入記憶曲線" : "本次沒有新的記憶曲線紀錄") + "</div>" +
      '<div class="rl">今日待複習：<b>' + dueIds().length + "</b> 題</div>" +
      '<div class="btns"><button type="button" class="cmd" id="againBtn">再戰一次</button><button type="button" class="cmd" id="homeBtn">回到城鎮</button></div>';
    $("resultBox").innerHTML = h;
    $("result").hidden = false;
    var again = $("againBtn");
    if (B.mode === "srs" && !dueIds().length) again.disabled = true;
    if (B.mode === "rescue" && !Object.keys(S.wrong).some(function (id) { return ITEMS[id]; })) again.disabled = true;
    setTimeout(function () { (again.disabled ? $("homeBtn") : again).focus(); }, 30);
  }

  function goHome() {
    hush(); B = null; $("result").hidden = true; show("home"); renderHome();
  }

  /* ---------- 文字自動縮放（避免捲動） ---------- */
  function fit(el, min) {
    el.style.fontSize = "";
    var s = parseFloat(getComputedStyle(el).fontSize) || 15, g = 24;
    while (g-- > 0 && s > min && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) {
      s -= 1; el.style.fontSize = s + "px";
    }
  }
  function fitAll() {
    if (!B) return;
    fit($("qtext"), 10);
    $("opts").querySelectorAll(".opt,.tile").forEach(function (b) { fit(b, 9); });
    var bo = $("opts");
    if (bo.classList.contains("bank")) {
      ["bankPool", "bankAns"].forEach(function (id) { var e = $(id); e.style.fontSize = ""; });
      var chips = bo.querySelectorAll(".chip"), s = 15, pl = $("bankPool"), g = 10;
      while (g-- > 0 && s > 10 && pl.scrollHeight > pl.clientHeight + 1) {
        s--; chips.forEach(function (c) { c.style.fontSize = s + "px"; });
      }
      B.chipSize = s;
    }
  }
  var rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(fitAll, 80); });

  /* ================= 事件 ================= */
  document.addEventListener("pointerdown", function once() {
    unlockAudio(); document.removeEventListener("pointerdown", once, true);
  }, true);
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var t = e.target.closest && e.target.closest(".cmd,.unit,.opt:not(:disabled)");
    if (t && !t.contains(e.relatedTarget)) SFX.blip();
  });

  $("unitList").addEventListener("click", function (e) {
    var b = e.target.closest(".unit"); if (!b) return;
    var u = b.dataset.u; S.unit = u === "all" ? "all" : +u; save(); SFX.sel(); renderHome();
  });
  $("modeList").addEventListener("click", function (e) {
    var b = e.target.closest(".cmd"); if (!b) return; startStage(b.dataset.m);
  });
  $("srsBtn").addEventListener("click", function () { startStage("srs"); });
  $("muteHome").addEventListener("click", toggleMute);
  $("muteBattle").addEventListener("click", toggleMute);
  $("quitBtn").addEventListener("click", function () { SFX.sel(); goHome(); toast("莉娜 一行人逃跑了！進度已保存。"); });

  $("opts").addEventListener("click", function (e) {
    if (!B) return;
    var t = e.target.closest("button"); if (!t) return;
    if (t.classList.contains("opt")) answerMC(+t.dataset.i);
    else if (t.classList.contains("chip")) bankTap(t);
    else if (t.classList.contains("tile")) matchTap(t);
  });
  function curSay() {
    if (!B || !B.cur) return null;
    if (B.cur.q.kind === "match") return B.lastSay;
    var q = B.cur.q;
    if (!B.answered && !q.listen && !q.autoplay) return null;
    return q.say;
  }
  $("playBtn").addEventListener("click", function () { unlockAudio(); say(curSay(), 1); });
  $("slowBtn").addEventListener("click", function () { unlockAudio(); say(curSay(), 0.72); });
  $("nextBtn").addEventListener("click", onNext);
  function onNext() {
    if (!B || B.over) return;
    if (B.answered) { SFX.blip(); nextQ(false); return; }
    var q = B.cur.q;
    if (q.kind === "mc") answerMC(-1);
    else if (q.kind === "bank") bankCheck(!B.bank.length);
  }
  $("resultBox").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.id === "againBtn") { var m = B.mode; startStage(m); }
    else if (b.id === "homeBtn") { SFX.sel(); goHome(); }
  });

  document.addEventListener("keydown", function (e) {
    if (!unlocked) unlockAudio();
    if (!B || !$("battle").classList.contains("active") || !$("result").hidden) return;
    var q = B.cur && B.cur.q; if (!q) return;
    var k = e.key;
    if (q.kind === "mc" && !B.answered) {
      var btns = $("opts").querySelectorAll(".opt");
      if (/^[1-4]$/.test(k)) { e.preventDefault(); answerMC(+k - 1); return; }
      var mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 }[k];
      if (mv) {
        e.preventDefault();
        B.sel = B.sel < 0 ? 0 : (B.sel + mv + 4) % 4;
        btns.forEach(function (b, i) { b.classList.toggle("sel", i === B.sel); });
        SFX.blip(); return;
      }
      if (k === "Enter" && B.sel >= 0 && document.activeElement && !document.activeElement.classList.contains("opt")) { e.preventDefault(); answerMC(B.sel); return; }
    }
    if (k === " " && document.activeElement && document.activeElement.tagName !== "BUTTON") { e.preventDefault(); say(curSay(), 1); return; }
    if (k === "Enter" && B.answered && (!document.activeElement || document.activeElement.tagName !== "BUTTON")) { e.preventDefault(); onNext(); }
    if (k === "Escape") goHome();
  });

  /* ================= 啟動 ================= */
  $("titleSprite").innerHTML = spriteSVG(GRID.slime, PAL.blue);
  if (S.unit !== "all" && !D.units.some(function (u) { return u.n === S.unit; })) S.unit = D.units.length ? D.units[D.units.length - 1].n : "all";
  renderHome();
})();
