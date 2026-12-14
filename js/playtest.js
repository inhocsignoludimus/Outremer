// =====================================================================
// Ajustes do teste jogado (dez/2026): diálogos, Esc, quadro de contratos,
// marcador de contrato no mapa, nome na criação, HUD do celular e zoom.
// =====================================================================
(function(){
const TX={ zoom:'Zoom da câmera', near:'Perto', normal:'Normal', far:'Longe', contract:'Contrato', deliver:'entregar aqui' };

// ---- 3) diálogo fecha quando o herói se afasta; Esc fecha o diálogo antes da pausa ----
let dlgAt=null;
const _upd=update; update=function(dt){ const r=_upd.apply(this,arguments);
  if(running&&player){ const open=actOpen||!!tradeWith;
    if(open&&!dlgAt) dlgAt=[player.x,player.y];
    else if(!open) dlgAt=null;
    else if(Math.hypot(player.x-dlgAt[0],player.y-dlgAt[1])>1.6*T){ if(tradeWith&&typeof closeTrade==='function') closeTrade(); if(actOpen) closeActions(); dlgAt=null; } }
  return r; };
addEventListener('keydown',e=>{ if(e.key!=='Escape'||!running) return; const tag=document.activeElement&&document.activeElement.tagName; if(tag==='INPUT'||tag==='TEXTAREA') return;
  if(tradeWith||actOpen){ e.stopImmediatePropagation(); e.preventDefault(); if(tradeWith) closeTrade(); else closeActions(); } }, true);

// ---- 5) quadro de contratos (e outros objetos de usar) por qualquer lado ----
const _ft=findTarget; findTarget=function(){ const t=_ft.apply(this,arguments); if(t) return t;
  const px=player.x, py=player.y-3, cx=Math.floor(px/T), cy=Math.floor(py/T); let best=null, bd=1e9;
  for(let ty=cy-2;ty<=cy+2;ty++) for(let tx=cx-2;tx<=cx+2;tx++){ if(!inB(tx,ty)) continue; const o=objGrid[idx(tx,ty)]; if(!o||o.type!=='board') continue;
    const d=Math.hypot(tx*T+8-px,ty*T+8-py); if(d<26&&d<bd){ bd=d; best={kind:'act',ref:o}; } }
  return best; };

// ---- 6) contrato aceito ganha marcador no mapa (no quadro onde se entrega) ----
const _rm=renderMap; renderMap=function(now){ const r=_rm.apply(this,arguments); try{ if(!player||!player.quests) return r;
  const Q=Object.values(player.quests); if(!Q.length) return r;
  const cw=mapCv.width, chh=mapCv.height, g=mctx, ptx=player.x/T, pty=player.y/T; let s, ox, oy;
  if(mapZoom===0){ s=Math.min((cw-40*dpr)/W,(chh-110*dpr)/H); ox=(cw-W*s)/2; oy=(chh-H*s)/2+20*dpr; } else { s=(mapZoom===1?3:6)*dpr; ox=cw/2-ptx*s; oy=chh/2-pty*s; }
  const cnt={}; for(const q of Q) cnt[q.city]=(cnt[q.city]||0)+1;
  g.save(); g.textAlign='center'; g.font=`600 ${Math.round(11*dpr)}px 'Pixelify Sans', monospace`;
  for(const [sid,n] of Object.entries(cnt)){ const b=objs.find(o=>o.type==='board'&&o.sid===sid); if(!b) continue;
    const x=ox+(b.x+.5)*s, y=oy+(b.y+.5)*s, pulse=1+.15*Math.sin(now/220);
    g.fillStyle='rgba(0,0,0,.55)'; g.beginPath(); g.arc(x,y,9*dpr*pulse,0,7); g.fill();
    g.fillStyle='#f0c040'; g.beginPath(); g.moveTo(x,y-8*dpr*pulse); g.lineTo(x+6*dpr*pulse,y); g.lineTo(x,y+8*dpr*pulse); g.lineTo(x-6*dpr*pulse,y); g.closePath(); g.fill();
    g.fillStyle='#2a1a08'; g.fillText('!',x,y+4*dpr);
    g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.85)'; const lab=`${TX.contract}${n>1?' ×'+n:''} · ${TX.deliver}`; g.strokeText(lab,x,y-13*dpr); g.fillStyle='#ffe08a'; g.fillText(lab,x,y-13*dpr); }
  g.restore(); }catch(e){} return r; };

// ---- 8) nome na criação: o padrão some quando você digita ----
function fixName(){ const el=document.getElementById('char-name'); if(!el||el._fx) return; el._fx=true; const def=el.value;
  let fresh=true; el.addEventListener('beforeinput',e=>{ if(fresh&&el.value===def&&e.inputType&&e.inputType.startsWith('insert')){ el.value=''; } fresh=false; }); }
new MutationObserver(fixName).observe(document.body,{childList:true,subtree:true}); fixName();

// ---- 1) HUD do celular: mais enxuto e com letra maior ----
const st=document.createElement('style'); st.textContent=`
@media (max-height:520px) and (orientation:landscape){
  #hud #stats.panel{padding:3px 6px!important}
  #hud #stats #mini-body,#hud-portrait,#hud #stats #weap{display:none!important}
  #hud #stats #who{font-size:13px!important}
  #hud #stats .stat{font-size:11px!important;line-height:1.1}
  #hud #stats .bar{height:12px!important}
  #act-list button,#act-list .info{font-size:15px!important}
  #act-list button{padding:9px 12px!important;min-height:40px}
  #hud-toggle{font-size:10px!important;padding:2px 8px!important}
}`;
document.head.appendChild(st);

// ---- 4) zoom da câmera (Opções) ----
let z='normal'; try{ z=localStorage.getItem('outremer_zoom')||'normal'; }catch(e){} window.ISO_ZOOM=z;
function addZoomOpt(){ const box=document.querySelector('#front-options .create-box'); if(!box||document.getElementById('o-zoom')) return;
  const d=document.createElement('label'); d.className='opt';
  d.innerHTML=`${TX.zoom} <select id="o-zoom"><option value="near">${TX.near}</option><option value="normal">${TX.normal}</option><option value="far">${TX.far}</option></select>`;
  const ref=box.querySelectorAll('label')[2]||null; box.insertBefore(d,ref);
  const sel=document.getElementById('o-zoom'); sel.value=z; sel.onchange=e=>{ z=e.target.value; window.ISO_ZOOM=z; try{ localStorage.setItem('outremer_zoom',z); }catch(err){} }; }
addZoomOpt();
})();
