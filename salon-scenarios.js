(()=>{
"use strict";
const P=SalonP2,G=SalonGen;
const people=["教練","裁判","對手","西語記者","教練","西語記者"];
const icons={zapato:"👟",sombrero:"🎩",camisa:"👕",pelota:"⚽",ropa:"🎽"};
const travelIcons={...icons,teléfono:"📱",reloj:"⌚",linterna:"🔦",agua:"💧"};
const colors=[["roj","紅","#d64452"],["azul","藍","#367ada"],["verde","綠","#429766"],["amarill","黃","#f1d055"],["negr","黑","#26202b"],["blanc","白","#fff"]];
function catalog(D,pack){
 const gear=pack?travelIcons:icons;
 return D.V.filter(v=>v.au&&v.category==="w").map(v=>{
  const noun=v.w.split(" ")[1]?.toLowerCase();
  const id=Object.keys(gear).find(k=>noun?.startsWith(k));
  return {...v,icon:gear[id],color:colors.findIndex(x=>v.w.split(" ")[2]?.startsWith(x[0]))};
 }).filter(v=>v.icon);
}
const defs=[
 ["shop","🎽","拳館裝備補給","依西文清單領取拳館裝備。","選擇物品、指定顏色、尺寸和數量，裝袋後確認。",5],
 ["party","🎙️","賽後記者會／拳壇交流","聽懂教練、裁判、對手與西語記者的話，累積聲望值。","選出對方話中的意思，每題 20 點，聲望值達 80 點就過關。",6],
 ["suitcase","🧳","遠征行李打包","前往西班牙與拉丁美洲爭奪拳王頭銜。","點選或拖曳清單上的兩件物品，點行李箱內的物品即可取出。",4],
 ["auction","🏆","冠軍腰帶爭奪戰","看中文釋義，出拳搶答對應的西文。","每題限時 15 秒，越快答對得分越高。",6]
];
for(const [id,ico,name,desc,rule,count] of defs)P.reg({
 id,ico,name,desc,tab:"scenario",cls:"c-"+id,rules:[rule,"共 "+count+" 輪，答錯的內容會收入錯題復仇。"],
 bestText:b=>b?b.score+" 分 ・ "+b.ok+" 輪成功":"",
 start(c){
  const {el,s,D,esc,shuf}=c,pack=id==="suitcase",party=id==="party",bid=id==="auction";
  // 第三單元只有動詞題，使用題目已錄製的完整變化與對應中文。
  const dialogue=D.S.length?D.S:D.Q.map(x=>D.V.find(v=>v.w===x.w)).filter(Boolean);
  let list=party?dialogue:bid?D.V:catalog(D,pack);
  const fallback=list.length<4;
  const choices=fallback?catalog(G.pool("all"),pack):list;
  if(!list.length)list=choices;
  let deck=G.distinct(list,list.length),round=0,score=0,ok=0;
  if(id==="shop"&&deck.some(x=>x.color>=0))deck.unshift(...deck.splice(deck.findIndex(x=>x.color>=0),1));
  const $=sel=>el.querySelector(sel);
  function next(){
   if(round===count)return c.finish({fail:party&&score<80,title:ico+" "+name+(party?(score>=80?"過關":"・聲望未達 80 點"):"完成"),sub:"成功 "+ok+" / "+count+" 輪",score,rec:{score,ok},spec:{score:"max",ok:"max"},kpi:[[party?"聲望值":"成功輪數",party?score:ok]]});
   const v=deck[round%deck.length];
   const cards=shuf([v,...G.distinct(choices.filter(x=>x.w!==v.w&&x.zh!==v.zh),pack?5:3)]);
   const target=pack?[v,cards.find(x=>x!==v)]:[v];
   round++;let done=false;
   el.innerHTML=`<div class="p2-hud"><span class="p2-chip">第 ${round} / ${count} 輪</span><span class="p2-chip gold" id="score">${party?"聲望值 ":"🥊 "}${score}</span>${c.boxerHTML("p2")}</div>
    ${fallback?"<small>本單元可選物品不足，從全部單元補充物品。</small>":""}<section id="scene"></section><div class="p2-fb" aria-live="polite"></div>`;
   c.initBoxer();const scene=$("#scene");
   function finish(good,points,hint=""){
    if(done)return;done=true;s.noraf();
    if(good){ok++;score+=points;c.burst($("#score"));$("#score").textContent=(party?"聲望值 ":"🥊 ")+score}
    for(const x of target){
     s.award(x,good,"vocab");
     if(!good){
      if(party&&D.S.length)c.wrongQ(G.question(D,"trans",x));
      else c.wrongV(x);
     }
    }
    c.boxer(good?"combo":"hit");
    scene.inert=true;
    const f=$(".p2-fb");f.className="p2-fb on "+(good?"ok":"bad");
    f.innerHTML=`<b>${good?"💥 成功 +"+points:"💡 "+hint}</b>${target.map(x=>esc(x.w)+" ・ "+esc(x.zh)+c.audioBar(x.au)).join("")}<button class="sl-btn go" id="continue">${round===count?"查看成績":"下一輪 →"}</button>`;
    P.bindSay(f);$("#continue").onclick=next;f.scrollIntoView({block:"nearest"});
   }
   if(party||bid){
    scene.innerHTML=bid?`<div class="p2-stagea"><b>冠軍擂台 <span class="p2-gavel">🥊</span></b><p>${esc(v.zh)}</p></div><div class="p2-tbar"><i></i><span>15</span></div>`:
    `<div class="p2-chat"><b>💬 ${people[round-1]}</b><strong>${esc(v.w)}</strong>${c.audioBar(v.au)}</div><p>對方說的是什麼意思？</p>`;
    scene.innerHTML+=`<div class="${bid?"p2-paddles":"sl-opts long"}">${cards.map((x,i)=>`<button class="${bid?"p2-paddle":"sl-opt"}">${bid?'<span class="n">'+(i+1)+'</span><span class="p2w">'+esc(x.w)+'<br><small>出拳搶答</small></span>':esc(x.zh)}</button>`).join("")}</div>`;
    const end=performance.now()+15000;
    function settle(i){
     if(done)return;
     const left=Math.max(0,end-performance.now());
     if(bid){$(".p2-gavel").classList.add("hit");if(!left)i=-1}
     scene.querySelectorAll(".p2-paddle,.sl-opt").forEach((b,j)=>{if(cards[j]===v)b.classList.add("right");else if(i===j)b.classList.add("wrong")});
     finish(cards[i]===v,bid?100+Math.ceil(left/100):20,i<0?"時間到，本輪未得分":"看看正確的配對");
    }
    scene.querySelectorAll(".p2-paddle,.sl-opt").forEach((b,i)=>b.onclick=()=>{if(bid)c.tapSay(c.auFor(cards[i].w));settle(i)});
    if(bid){
     function tick(){
      const left=end-performance.now();if(left<=0)return settle(-1);
      $(".p2-tbar i").style.width=left/150+"%";$(".p2-tbar span").textContent=Math.ceil(left/1000);s.raf(tick);
     }
     tick();
    }else c.autoLater(v.au);
   }else if(pack){
    scene.innerHTML=`<div class="p2-order"><b>✈️ ${round%2?"西班牙":"拉丁美洲"}冠軍賽 ・ 裝入兩件物品</b>${target.map(x=>"<p>"+esc(x.zh)+"</p>"+c.audioBar(x.au)).join("")}</div>
     <div class="p2-case"><div class="p2-lid"></div><div class="p2-in"></div></div><div class="p2-shelf"></div><button class="sl-btn go" id="check">檢查行李</button>`;
    const packed=new Set();
    function draw(){
     for(const inside of [false,true]){
      const box=$(inside?".p2-in":".p2-shelf");
      box.innerHTML=cards.map((x,i)=>packed.has(x)===inside?`<button class="p2-thing ${inside?"in":""}" data-i="${i}"><span class="e">${x.icon}</span>${esc(x.w)}</button>`:"").join("");
      box.querySelectorAll("button").forEach(b=>{
       const x=cards[b.dataset.i];
       function toggle(){if(inside)packed.delete(x);else packed.add(x);draw();c.autoSay(x.au)}
       b.onclick=toggle;
       b.onpointerdown=e=>{
        if(e.button!==0)return;
        b.setPointerCapture(e.pointerId);
        let ghost;
        b.onpointermove=m=>{
         if(!ghost&&Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<7)return;
         if(!ghost){ghost=b.cloneNode(true);ghost.classList.add("p2-ghost");document.body.append(ghost)}
         ghost.style.left=m.clientX+"px";ghost.style.top=m.clientY+"px";
        };
        b.onpointerup=b.onpointercancel=m=>{
         b.onpointermove=null;
         if(!ghost)return;
         ghost.remove();b.onclick=null;
         if(m.type==="pointerup"&&document.elementFromPoint(m.clientX,m.clientY)?.closest(inside?".p2-shelf":".p2-case"))toggle();
         else draw();
        };
       };
      });
     }
    }
    draw();c.autoLater(target[0].au);$("#check").onclick=()=>finish(packed.size===2&&target.every(x=>packed.has(x)),100,"請對照清單，只裝入指定的兩件物品。");
   }else{
    const qty=1+Math.floor(Math.random()*4);
    const sizes=["S","M","L","XL"],size=shuf(sizes)[0];
    let item=null,color=-1,num=1,selectedSize=null;
    scene.innerHTML=`<div class="p2-order"><b>${round%2?"馬德里":"巴塞隆納"}拳館 ・ 裝備清單</b><p>${esc(v.w)} ・ Talla ${size} ・ Cantidad ${qty}</p>${c.audioBar(v.au)}</div>
     <div class="p2-items">${cards.map(x=>`<button class="p2-thing"><span class="e">${x.icon}</span>${esc(x.w)}</button>`).join("")}</div>
     ${v.color<0?"":'<div class="p2-sw">'+colors.map(x=>`<button class="p2-swb"><span style="background:${x[2]}"></span>${x[1]}</button>`).join("")+'</div>'}
     <div class="p2-pills" aria-label="尺寸">${sizes.map(x=>`<button class="p2-pill">${x}</button>`).join("")}</div>
     <div class="p2-row2"><div class="p2-qty"><button id="minus">−</button><b>1</b><button id="plus">＋</button></div><button class="sl-btn" id="bag" disabled>加入裝備袋</button></div>
     <div class="p2-bag">🎒 裝備袋是空的</div><button class="sl-btn go" id="checkout" disabled>確認領取</button>`;
    function update(){
     $(".p2-qty b").textContent=num;$("#minus").disabled=num===1;$("#plus").disabled=num===5;
     $("#bag").disabled=!selectedSize||!item||v.color>=0&&color<0;$("#checkout").disabled=true;$(".p2-bag").textContent="🎒 請加入裝備袋";
    }
    for(const sel of [".p2-thing",".p2-swb",".p2-pill"])scene.querySelectorAll(sel).forEach((b,i)=>b.onclick=()=>{
     scene.querySelectorAll(sel).forEach(x=>x.classList.toggle("on",x===b));
     if(sel===".p2-thing"){item=cards[i];c.tapSay(cards[i].au)}else if(sel===".p2-pill")selectedSize=sizes[i];else color=i;update();
    });
    $("#minus").onclick=()=>{num--;update()};$("#plus").onclick=()=>{num++;update()};update();
    $("#bag").onclick=()=>{$(".p2-bag").textContent="🎒 "+item.w+" "+(colors[color]?.[1]||"")+" "+selectedSize+" × "+num;$("#checkout").disabled=false;};
    c.autoLater(v.au);
    $("#checkout").onclick=()=>finish(item===v&&color===v.color&&selectedSize===size&&num===qty,100,item!==v?"裝備不符，請留意冠詞和名詞。":color!==v.color?"看看名詞後面的顏色詞。":selectedSize!==size?"請選擇尺寸 "+size+"。":"清單需要 "+qty+" 份。");
   }
   P.bindSay(scene);scrollTo(0,0);
  }
  next();
 }
});
})();
