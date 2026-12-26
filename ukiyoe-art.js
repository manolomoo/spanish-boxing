const Uki=(()=>{
const V='?v=35',DIR='ukiyoe-img/';
const AQ=['lucia','mateo','osito','sofia','bruno','diego','emma','mimi'];
const MAP={
  perro:'perro',gato:'gato','niño':'nino','niña':'nina',
  profesor:'profesor',profesora:'profesora',oso:'aq_osito',monstruo:'monster',
  kingyo:'kingyo','teléfono':'telefono',fruta:'fruta',verdura:'verdura',
  esto:'esto',eso:'eso',manzana:'manzana',tomate:'tomate',
  sombrero:'sombrero',flor:'flor',silla:'silla',mesa:'silla',
  libro:'libro',pelota:'pelota',reloj:'reloj',camisa:'camisa',
  casa:'casa',nube:'nube',nieve:'nube',banana:'banana','limón':'banana',
  pizarra:'libro',hoja:'verdura',agua:'kingyo','río':'kingyo',
  playa:'kingyo',cielo:'nube',sol:'eso'
};
const COLOR_FILTERS={
  '#c83e37':'saturate(1.28) hue-rotate(-8deg)',
  '#32639b':'hue-rotate(195deg) saturate(1.22)',
  '#438366':'hue-rotate(95deg) saturate(1.15)',
  '#efb335':'hue-rotate(38deg) saturate(1.32) brightness(1.06)',
  '#fffdf1':'saturate(.18) brightness(1.18) contrast(.95)',
  '#34313a':'saturate(.22) brightness(.52) contrast(1.25)',
  '#e58434':'hue-rotate(18deg) saturate(1.38)',
  '#ef95ad':'hue-rotate(-34deg) saturate(1.15) brightness(1.08)'
};
const src=name=>DIR+(MAP[name]||'gato')+'.webp'+V;
const aqSrc=i=>DIR+'aq_'+(AQ[i]||'mimi')+'.webp'+V;

function icon(n){
  return '<img class="kuni-ico" src="'+src(n)+'" alt="" decoding="async">';
}
function aqIcon(i){
  return '<img class="kuni-ico kuni-aq" src="'+aqSrc(i)+'" alt="" decoding="async">';
}
function landscape(mode){
  const pond=mode==='w6'||mode==='exam';
  return '<img class="kuni-bg '+(pond?'bg-pond':'bg-washi')+'" src="'+DIR+(pond?'bg-pond.webp':'bg-washi.webp')+V+'" alt="" decoding="async">';
}
function scene(n,o={}){
  const far=o.distance==='far',depth=!!o.distance,many=o.count===3;
  const act=o.action||'idle';
  const dye=o.mode==='w5'?o.color:'';
  const filt=dye&&COLOR_FILTERS[dye]?COLOR_FILTERS[dye]:'';
  const sx=(o.flipped?-1:1)*(o.build||1)*(o.size||1);
  const sy=(o.tall||1)*(o.size||1);
  let h=landscape(o.mode)+'<div class="kuni-stage '+(depth?(far?'is-far':'is-near'):'is-center')+(many?' is-many':'')+' mode-'+(o.mode||'w6')+'">';

  if(depth){
    h+='<img class="kuni-guide" src="'+DIR+'gato.webp'+V+'" alt="" decoding="async">';
    h+='<img class="kuni-kingyo" src="'+DIR+'kingyo.webp'+V+'" alt="" decoding="async">';
    if(far){
      h+='<svg class="kuni-sight" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M27 72 Q40 48 56 44" fill="none" stroke="#1d3557" stroke-width="1.3" stroke-dasharray="2.4 2.1" stroke-linecap="round"/><path d="M52.5 41.8 L57.5 43.8 L53.5 47.4" fill="none" stroke="#c83e37" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
  }

  if(dye){
    h+='<div class="kuni-dye-halo" style="--dye:'+dye+'"></div>';
  }

  const propName={leyendo:'libro',jugando:'pelota',vistiendo:'camisa',haciendo:'silla',cogiendo:'pelota',viendo:'pelota',mirando:'flor'}[act];
  const slots=many?[-1,0,1]:[0];
  h+='<div class="kuni-group">';
  for(const slot of slots){
    const cls='kuni-actor-wrap slot-'+(slot<0?'l':slot>0?'r':'c')+' act-'+act+(o.mood==='happy'?' is-happy':'');
    const style='--sx:'+sx+';--sy:'+sy+';'+(filt?'--filt:'+filt+';':'');
    h+='<div class="'+cls+'" style="'+style+'">';
    h+='<div class="kuni-shadow"></div>';
    h+='<img class="kuni-actor" src="'+src(n)+'" alt="" decoding="async">';
    if(slot===0&&propName){
      h+='<img class="kuni-prop prop-'+propName+'" src="'+src(propName)+'" alt="" decoding="async">';
    }
    if(slot===0&&act==='hablando'){
      h+='<div class="kuni-speech" aria-hidden="true"><span>¡Hola!</span></div>';
    }
    h+='</div>';
  }
  h+='</div></div>';
  return h;
}
return {scene,icon,aqIcon,landscape};
})();
