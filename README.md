# 西班牙文-拳王之路

西班牙文課的練習網站（單元 0–7）：單字圖卡、回音法跟讀、課文與文法重點、小測驗、口說練習、吊人遊戲，加上「拳王系統」（等級、稱號、藏品）。純靜態、無框架，直接用 GitHub Pages 或任何靜態主機就能跑。

- 發音全部是預錄 mp3：西班牙文 Alvaro（es-ES）、英文 Jenny（en-US）。找不到音檔只會在 console 警告並跳過。單元 0–5 的西文沿用原版課程音檔，不重新產生。
- 每個單元：`weekNN.html` ＋ `weekNN-data.js`（`window.WEEK`）＋ `weekNN-audio.js`（文字→mp3）＋ `weekNN-icons.js`；共用 `unit.js`、`speech.js`、`rw.js`、`rpg.js`、`style.css`。
- 單元 0–5 的音檔取自原版站（真人／原版課程音檔，保持不動）；單元 6、7 的音檔用 edge-tts（Alvaro／Jenny）產生，檔名 `es_<sha1 16 位>.mp3`／`en_<sha1 16 位>.mp3`（雜湊只依文字，不含語音名稱）。
- 單元 6 的課文分頁另外載入 `week06-extra.js`（`build_pages.js` 的 `extra` 旗標，body 加 class `u6`）：解說、指示詞表格、esto／eso、常見錯誤與口訣、3 個記憶遊戲；資料在 `week06-data.js` 的 `lab`，會念的字列在 `lab.say`。遊戲答對紀錄存在 localStorage `esBoxerU6G1`。
- 單元 7 的課文分頁載入 `week07-extra.js`（body class `u7`）：目錄、9 個動詞總覽、規律（yo-go／靴子／-oy 家族）、變位大表（可點播、靴子格子著色）、Adivina Quién（問句公式、形容詞表、身體詞）、講義故事 El Monstruo、故事單字表、常見錯誤・口訣、3 個有語音的記憶遊戲（變位擂台、變位拼圖、句子擂台＝講義 Practice 26 題）。會念的字在 `week07-data.js` 的 `lab.say`（`node tools/gen_week07_audio.js` 補 mp3）。遊戲答對紀錄存在 localStorage `esBoxerU7G1`，XP 為 `RW.emit({uid:"u7",t:"quiz",…})`。
- 單元 7｜動詞 Verbos 2（tener・poder・decir・oír・ir・venir・dar・querer・poner 的現在式、現在分詞）＋ Adivina Quién（描述角色）＋講義練習與故事 El Monstruo：單字卡 157 張、跟讀 4 組（故事 25 句＋動詞例句 18＋形容詞 6＋問與答 6）、小測驗用講義 Practice 26 題、口說 42 題。資料在 `week07-data.js`（`lab` 含 verbs、pers、ej、adj、body、aq、vocab、say）。講義的 váis／dáis 筆誤一律用現行拼法 vais／dais；故事裡的 éso 改為 eso。
- 圖示：Twemoji（CC-BY 4.0）。

## 工具（node，無相依套件）

```
node tools/build_pages.js    # 依 version.txt 重新產生 index.html 與 weekNN.html（升版：先改 version.txt）
node tools/check_audio.js    # 檢查所有要念的文字都有 mp3（目標 0 缺漏）
node tools/gen_week06_audio.js  # 用 edge-tts 產生單元 6 缺的 mp3 並重寫 week06-audio.js（可重跑；--force-es 重產全部西文）
node tools/gen_week07_audio.js  # 同上，單元 7（lab.say 也會讀；可重跑）
node tools/extract_audio.js <原版站目錄>   # 從原版內嵌音檔解出 mp3（bytes 不變）
node tools/build_data.js <原版站目錄>      # 從原版課程資料轉出 weekNN-data.js / weekNN-icons.js
```

本機預覽：`python3 -m http.server 8000`，開 http://localhost:8000/

## 多鄰國拳王道館（v12）

`duo.html`：多鄰國風格的闖關複習（首頁有入口橫幅，各單元頁頂端有「🦉🥊 道館複習」）。蜿蜒地圖 6 關：暖身刺拳（單字快選）、烏龜聽力（🔊 正常速＋🐢 慢速 0.72）、組句重拳（字磚拼句）、消消樂連擊（配對）、變位閃電拳（動詞變位；沒有變位的單元改出填空題）、魔王戰 KO 貓頭鷹（60 秒）。另有錯題急救室（愛心用完答對 3 題立刻滿血）、假想聯賽排行榜、連勝天數、XP、稱號勳章。範圍可選全部／單元 7／單元 6／基礎 U0–U5／單一單元。進度存在 localStorage `esBoxerDuo1`。
題庫 `duo-data.js` 由 `node tools/build_duo_data.js` 從 week00–07 的資料產生，只收有現成 mp3 的西文；發音全部播放既有預錄 mp3，音效用 Web Audio 合成。

```
node tools/build_duo_data.js   # 重新產生 duo-data.js（單元資料更新後重跑）
```
