// =====================================================================
// MUDANÇA 1 — a primeira hora: arma na mão, relógio parado em diálogos,
// HUD enxuto (≤12% da tela), saque garantido, números de dano e anel no
// inimigo que vem atrás de você. Só visual e conforto: saves e regras iguais.
// =====================================================================
(function(){
const TX={ coins:n=>`+${n} moeda${n>1?'s':''}`, hud:'Interface enxuta' };

// ---- arma do ofício já na mão ----
const _sg=startGame; startGame=function(){ const r=_sg.apply(this,arguments);
  try{ if(player&&player.weapon==='fists'){ const i=inv.findIndex(s=>s&&WEAPONS[s.id]&&s.id!=='fists'&&(!WEAPONS[s.id].ranged||countItem(WEAPONS[s.id].ammo||'arrows')>0)); if(i>=0) useSlot(i); } }catch(e){}
  try{ leanOnce(true); }catch(e){}
  return r; };

// ---- relógio parado enquanto um diálogo, loja ou missão nova está aberta ----
const _upd=update; update=function(dt){ const t0=time, d0=typeof day!=='undefined'?day:0; const r=_upd.apply(this,arguments);
  if(running&&(actOpen||tradeWith||document.getElementById('tut-offer'))){ time=t0; if(typeof day!=='undefined') day=d0; }
  return r; };

// ---- HUD enxuto: menu, chat e mochila começam recolhidos; status compacto ----
const st=document.createElement('style'); st.textContent=`
body.hud-lean #hud #stats #mini-body, body.hud-lean #hud #stats #weap{display:none!important}
body.hud-lean #hud #stats.panel{min-width:0!important;width:auto!important;padding:4px 8px 6px!important}
body.hud-lean #hud #stats .stats-bars{min-width:170px}
body.hud-lean #hud #stats .bar{height:11px!important}
body.hud-lean #hud #stats #who small{display:none}
body.hud-lean #hud-toggle{writing-mode:horizontal-tb!important;height:auto!important;width:auto!important;padding:3px 10px!important;font-size:11px!important}
@media (max-height:520px) and (orientation:landscape){
  #journal.hw-min{width:auto!important;min-width:0!important;max-width:120px}
  #tut-box{top:32px!important;bottom:auto!important;width:min(400px,52vw)!important;font-size:12px!important;padding:4px 8px 5px!important}
  #tut-box .bar{display:none}
  body.hud-lean #hud #stats .stat:not([style*="none"]){display:flex!important;align-items:center;gap:6px;font-size:10px!important}
  body.hud-lean #hud #stats .stat .bar{flex:1;margin:0!important}
  body.hud-lean #hud #stats .stats-bars{min-width:130px}
  body.hud-lean #hud #stats .stat{font-size:12px!important;letter-spacing:0!important}
  body.hud-lean #hud #stats .stat .bar{height:9px!important}
  body.hud-lean #hud #stats #who{display:none!important}
  body.hud-lean #hotbar .slot{width:31px!important;height:31px!important;min-width:0!important}
  body.hud-lean #hotbar .slot img{width:22px!important;height:22px!important}
  body.hud-lean #hotbar .slot .k{font-size:12px!important}
  body.hud-lean #hotbar .slot .q{font-size:12px!important}
  body.hud-lean #hotbar{padding:3px 5px!important;gap:2px!important}
  body.hud-lean #hud-toggle{font-size:0!important;padding:2px 9px!important}
  body.hud-lean #hud-toggle::after{content:'◫';font-size:15px}
}
.dmgf{position:absolute;pointer-events:none;font:700 15px 'Cinzel',Georgia,serif;text-shadow:0 0 3px #000,1px 1px 0 #000;z-index:30;white-space:nowrap;transform:translate(-50%,-50%)}`;
document.head.appendChild(st);
document.body.classList.add('hud-lean');
function leanOnce(force){ let done=false; try{ done=localStorage.getItem('outremer_hud_lean_v1')==='1'; }catch(e){}
  if(done&&!force) return; if(done&&force) return;
  for(const id of ['clock','journal','bag-gump']){ const el=document.getElementById(id); if(el&&el._setMin&&!el.classList.contains('hw-min')) el._setMin(true); }
  try{ localStorage.setItem('outremer_hud_lean_v1','1'); }catch(e){} }
setTimeout(()=>{ try{ leanOnce(false); }catch(e){} },1500);

// ---- números de dano (sobem e somem) ----
const layer=document.createElement('div'); layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:29'; document.body.appendChild(layer);
const FL=[];
function float(wx,wy,txt,col){ const d=document.createElement('div'); d.className='dmgf'; d.textContent=txt; d.style.color=col; layer.appendChild(d); FL.push({d,wx,wy,t:0}); if(FL.length>24){ const o=FL.shift(); o.d.remove(); } }
window.OUT_FLOAT=float;
function toScreen(wx,wy){ const cv=document.getElementById('game')||document.querySelector('canvas'); if(!cv) return null; const r=cv.getBoundingClientRect();
  if(window.isoOn&&isoOn()&&window.isoWorldToScreen){ const [x,y]=isoWorldToScreen(wx,wy); const k=r.width/((cv.width||r.width)/(typeof isoZ!=='undefined'&&isoZ?isoZ:1)); return [r.left+x*k, r.top+y*k]; }
  if(typeof camX!=='undefined'){ const k=r.width/(cv.width||r.width), z=(typeof zoom!=='undefined'?zoom:1); return [r.left+(wx-camX)*z*k, r.top+(wy-camY)*z*k]; } return null; }
let lastT=performance.now();
(function tick(now){ const dt=Math.min(.1,(now-lastT)/1000); lastT=now;
  for(let i=FL.length-1;i>=0;i--){ const f=FL[i]; f.t+=dt; const p=toScreen(f.wx,f.wy); if(!p||f.t>1){ f.d.remove(); FL.splice(i,1); continue; }
    f.d.style.left=p[0]+'px'; f.d.style.top=(p[1]-40-f.t*34)+'px'; f.d.style.opacity=String(Math.min(1,2-f.t*2)); }
  requestAnimationFrame(tick); })(lastT);
const _dr=damageRaider; damageRaider=function(r,dmg,ang,knock,src){ const hp0=r&&r.hp; const res=_dr.apply(this,arguments);
  try{ if(r&&(src||player)===player){ const lost=Math.max(1,Math.round(hp0-Math.max(0,r.hp))); float(r.x,r.y,String(lost),'#ffe08a'); } }catch(e){} return res; };
const _hp=hurtPlayer; hurtPlayer=function(dmg){ const h0=player&&player.health; const res=_hp.apply(this,arguments);
  try{ const lost=Math.round(h0-player.health); if(lost>0) float(player.x,player.y,'-'+lost,'#ff6a5a'); }catch(e){} return res; };

// ---- saque garantido ao matar (sem precisar revistar o corpo) ----
const _kr=killRaider; killRaider=function(r,ang){ const near=r&&player&&Math.hypot(r.x-player.x,r.y-player.y)<10*T; const M=r&&MONS[r.mon];
  const res=_kr.apply(this,arguments);
  try{ if(near&&M&&(r.byPlayer||near)&&!r.tut_noloot){ const lv=M.lvl||1; let g=Math.round((M.gold&&M.gold[1]?M.gold[0]+Math.random()*(M.gold[1]-M.gold[0]):0)); g=Math.max(g,1+Math.floor(Math.random()*(2+lv*2)));
      const got=[]; addItem('cash',g); got.push(TX.coins(g));
      const L=(M.loot||[]).filter(x=>ITEMS[x[0]]); if(L.length){ const [id]=L[0]; addItem(id,1); got.push('+1 '+ITEMS[id].name); }
      float(r.x,r.y-10,got.join('  '),'#f0c040');
      const tx=Math.floor(r.x/T), ty=Math.floor((r.y-3)/T); for(const o of objs) if(o.type==='remains'&&Math.abs(o.x-tx)<=1&&Math.abs(o.y-ty)<=1&&!o.searched){ o.gold=0; o.searched=true; break; } } }catch(e){}
  return res; };

// ---- anel vermelho em quem está vindo atrás de você ----
window.ISO_POST=window.ISO_POST||[];
ISO_POST.push((g,W2S,now)=>{ if(!player) return; g.save(); g.lineWidth=2;
  for(const r of raiders){ if(r.hp<=0||r.foe!==player||r.state!=='chase') continue; if(Math.hypot(r.x-player.x,r.y-player.y)>12*T) continue;
    const [x,y]=W2S(r.x,r.y), p=.6+.4*Math.sin(now/160); g.strokeStyle=`rgba(230,50,40,${.55+.35*p})`; g.beginPath(); g.ellipse(x,y-(r.ev||0),15,7,0,0,Math.PI*2); g.stroke(); }
  // seta dourada no alvo da missão (falar com alguém / lutar)
  const T0=window.TUT; let tg=null;
  if(T0&&T0.ativo){ if(T0.id==='lutar'&&T0.s&&T0.s.alvo&&T0.s.alvo.hp>0) tg=T0.s.alvo;
    else if(T0.id==='usar'){ let bd=1e9; for(const n of npcs){ if(n.sim||n.gone||n.hp<=0) continue; const d=Math.hypot(n.x-player.x,n.y-player.y); if(d<bd&&d<20*T){ bd=d; tg=n; } } } }
  if(tg){ const [x,y]=W2S(tg.x,tg.y), b=Math.sin(now/180)*4, yy=y-(tg.ev||0)-62+b; g.fillStyle='#f0c040'; g.strokeStyle='#2a1a08'; g.lineWidth=2;
    g.beginPath(); g.moveTo(x,yy+12); g.lineTo(x-8,yy); g.lineTo(x-3,yy); g.lineTo(x-3,yy-9); g.lineTo(x+3,yy-9); g.lineTo(x+3,yy); g.lineTo(x+8,yy); g.closePath(); g.fill(); g.stroke(); }
  g.restore(); });
})();
