#!/usr/bin/env node
/* node tools/gen_exam00_audio.js
   總複習考 0（exam00）的音檔：西文 es-ES-AlvaroNeural，檔名 es_<sha1 前 16 位>.mp3（和 tools/lib.js 相同）。
   讀 exam00-data.js，收集所有會念的西班牙文；若 week00–07-audio 已有同一個檔（同文字＝同雜湊）就直接沿用，
   否則用 edge-tts 產生到 exam00-audio/（已存在且 ≥500 bytes 就跳過，可重跑）。最後重寫 exam00-audio.js（文字 → mp3 對照表 window.UNIT_C）。 */
const fs=require("fs"),path=require("path"),vm=require("vm"),crypto=require("crypto"),{execFile}=require("child_process");
const ROOT=path.resolve(__dirname,".."),DIR=path.join(ROOT,"exam00-audio");
const HOME=process.env.HOME||"";const LOCAL=path.join(HOME,".local","bin","edge-tts");
const BIN=process.env.EDGE_TTS||(fs.existsSync(LOCAL)?LOCAL:"edge-tts");
const VOICE="es-ES-AlvaroNeural",PAR=4,TRIES=4,MIN=500;
const sha16=t=>crypto.createHash("sha1").update(t,"utf8").digest("hex").slice(0,16);
const ctx=vm.createContext({});ctx.window=ctx;vm.runInContext(fs.readFileSync(path.join(ROOT,"exam00-data.js"),"utf8"),ctx,{filename:"exam00-data.js"});
const E=ctx.EXAM00,S=new Set();const add=t=>{if(t&&typeof t==="string")S.add(t.trim())};
E.grammar.forEach(g=>{(g.say||[]).forEach(add);(g.blocks||[]).forEach(b=>(b.chips||[]).forEach(c=>add(c[0])));(g.examples||[]).forEach(e=>add(e[0]));(g.vocab||[]).forEach(v=>add(v[0]));
 if(g.conj)g.conj.rows.forEach(r=>r.slice(1).forEach(add));
 if(g.table)g.table.rows.forEach(r=>r.slice(1).forEach(add));});
E.qs.forEach(q=>{add(q.full);q.b.forEach(b=>{const o=b.o==="bank"?E.parts[2].bank:b.o;o.forEach(x=>x.split(" / ").forEach(add))})});
E.parts.forEach(p=>(p.bank||[]).forEach(add));add("alto");
const existing=t=>{const h="es_"+sha16(t)+".mp3";for(let i=0;i<=7;i++){const rel="week0"+i+"-audio/"+h;if(fs.existsSync(path.join(ROOT,rel))&&fs.statSync(path.join(ROOT,rel)).size>=MIN)return rel}return null};
const jobs=[...S].map(t=>({t,rel:existing(t)||("exam00-audio/es_"+sha16(t)+".mp3")}));
const okFile=f=>fs.existsSync(f)&&fs.statSync(f).size>=MIN;
const tts=j=>new Promise((res,rej)=>{const out=path.join(ROOT,j.rel),tmp=out+".part";
 execFile(BIN,["--voice",VOICE,"--text",j.t,"--write-media",tmp],{timeout:60000},(e,so,se)=>{
  if(e||!okFile(tmp)){try{fs.unlinkSync(tmp)}catch(x){}return rej(new Error((e&&e.message)||("檔案太小 "+se)))}
  fs.renameSync(tmp,out);res()})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{fs.mkdirSync(DIR,{recursive:true});
 const todo=jobs.filter(j=>!okFile(path.join(ROOT,j.rel)));let made=0,fail=0,p=0;
 await Promise.all(Array.from({length:PAR},async()=>{while(p<todo.length){const j=todo[p++];let ok=false;
  for(let n=1;n<=TRIES&&!ok;n++){try{await tts(j);ok=true}catch(e){console.log("重試 "+n+"/"+TRIES+"｜"+j.t+"｜"+String(e.message).split("\n")[0]);await sleep(1500*n)}}
  if(ok){made++;console.log("產生 "+j.rel+"｜"+j.t)}else{fail++;console.log("失敗 "+j.t)}}}));
 const map={};jobs.sort((a,b)=>a.t.localeCompare(b.t,"es")).forEach(j=>map[j.t]=j.rel);
 const reused=jobs.filter(j=>!j.rel.startsWith("exam00")).length;
 fs.writeFileSync(path.join(ROOT,"exam00-audio.js"),"/* 總複習考 0 音檔對照表：要念的文字 → mp3（由 tools/gen_exam00_audio.js 產生）。\n   西文 es-ES-AlvaroNeural；已存在於 week00–07-audio 的同文字音檔直接沿用。 */\nwindow.UNIT_C="+JSON.stringify(map,null,0).replace(/","/g,'",\n"')+";\n");
 const missing=jobs.filter(j=>!okFile(path.join(ROOT,j.rel)));
 console.log("共 "+jobs.length+" 句／字，沿用既有 "+reused+"，新產生 "+made+"，失敗 "+fail+"，缺漏 "+missing.length);
 if(fail||missing.length)process.exit(1);
})();
