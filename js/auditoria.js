// Auditoria (dawn-12): salvamento automático, versão na tela, teto de venda de itens fabricados
// e uma visão de depuração do alcance do golpe (F9). © Rodrigo Torquato Mazzoli.
(function(){
const VERSAO='2.4-dawn-12'; window.OUTREMER_VERSAO=VERSAO;
const SRC=(document.currentScript||{}).src||''; const isEN=()=>/js_en\//.test(SRC)||(()=>{ try{ return localStorage.getItem('outremer_lang')==='en'; }catch(e){ return false; } })();

// ---------- 1. salvamento automático (a cada 2 min e ao sair da aba) ----------
function podeSalvar(){ return typeof running!=='undefined'&&running&&typeof player!=='undefined'&&player&&!player.dead
  &&!(typeof actOpen!=='undefined'&&actOpen)&&!(typeof tradeWith!=='undefined'&&tradeWith)&&!document.getElementById('tut-offer'); }
let ult=Date.now();
function auto(){ if(!podeSalvar()) return; ult=Date.now(); try{ saveGame(true); }catch(e){} }
setInterval(()=>{ if(Date.now()-ult>=120000) auto(); },5000);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) auto(); });
window.addEventListener('pagehide',auto);

// ---------- 2. versão na tela de título e no menu de pausa ----------
function marca(el,id,css){ if(!el||document.getElementById(id)) return; const d=document.createElement('div'); d.id=id; d.textContent='v'+VERSAO; d.style.cssText=css; el.appendChild(d); }
function poeVersao(){
  marca(document.getElementById('screen-title'),'ver-title','position:absolute;right:10px;bottom:8px;font:11px monospace;color:rgba(230,215,170,.75);pointer-events:none;z-index:5');
  const mp=document.querySelector('#menu-panel .gbox'); marca(mp,'ver-menu','margin-top:8px;text-align:center;font:11px monospace;opacity:.6'); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',poeVersao); else poeVersao();

// ---------- 3. economia: item fabricado vende por no máximo 90% do custo dos materiais na loja ----------
let CAP=null;
function montaCap(){ CAP={}; if(typeof RECIPES==='undefined'||typeof priceOf!=='function') return;
  for(const r of RECIPES){ const [out,n]=r.out; let c=0, ok=true;
    for(const [id,q] of Object.entries(r.cost||{})){ if(!ITEMS[id]){ ok=false; break; } c+=Math.ceil(priceOf(id))*q; }
    if(!ok||c<=0) continue; const cap=Math.max(1,Math.floor(.9*c/(n||1)));
    CAP[out]=CAP[out]==null?cap:Math.min(CAP[out],cap); } }
window.sellCap=function(id){ if(!CAP) montaCap(); return CAP[id]!=null?CAP[id]:1e9; };

// ---------- 8. depuração: F9 mostra o alcance do golpe e o corpo dos alvos ----------
let dbg=false;
window.addEventListener('keydown',e=>{ if(e.key==='F9'){ dbg=!dbg; e.preventDefault(); try{ toast(dbg?(isEN()?'Debug: attack reach ON':'Depuração: alcance do golpe LIGADO'):(isEN()?'Debug: OFF':'Depuração: DESLIGADA')); }catch(_){} } });
window.ISO_POST=window.ISO_POST||[];
ISO_POST.push((g,W2S)=>{ if(!dbg||!player) return;
  const w=(typeof WEAPONS!=='undefined'&&WEAPONS[player.weapon])||{range:15}, R=w.ranged?Math.min(w.range,12*T):w.range;
  g.save(); g.lineWidth=1.5; g.strokeStyle='rgba(80,200,255,.9)'; g.beginPath();
  for(let i=0;i<=40;i++){ const a=i/40*Math.PI*2, [x,y]=W2S(player.x+Math.cos(a)*R,player.y+Math.sin(a)*R); i?g.lineTo(x,y):g.moveTo(x,y); } g.stroke();
  if(w.arc&&player.aimAng!=null){ const [px,py]=W2S(player.x,player.y); g.fillStyle='rgba(80,200,255,.18)'; g.beginPath(); g.moveTo(px,py);
    for(let i=0;i<=12;i++){ const a=player.aimAng-w.arc/2+w.arc*i/12, [x,y]=W2S(player.x+Math.cos(a)*R,player.y+Math.sin(a)*R); g.lineTo(x,y); } g.closePath(); g.fill(); }
  g.strokeStyle='rgba(255,90,60,.9)';
  for(const r of (typeof raiders!=='undefined'?raiders:[])){ if(r.hp<=0||Math.hypot(r.x-player.x,r.y-player.y)>14*T) continue; const rr=r.r||9; g.beginPath();
    for(let i=0;i<=20;i++){ const a=i/20*Math.PI*2, [x,y]=W2S(r.x+Math.cos(a)*rr,r.y+Math.sin(a)*rr); i?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); }
  g.restore(); });
})();
