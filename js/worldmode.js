// =====================================================================
// MODO DO MUNDO — escolhido ao criar o personagem e gravado no save:
//   'mmo'  = Multiplayer (MMORPG): jogadores simulados, mundo aberto sem história fixa;
//   'solo' = Campanha: a história capítulo por capítulo, sem jogadores simulados.
// E nas Opções: quantos jogadores simulados aparecem (poucos/normal/muitos).
// Personagens antigos continuam em 'mmo'.
// =====================================================================
(function(){
const TX={ world:'Modo de jogo', mmo:'Multiplayer (MMORPG)', mmoD:'Mundo aberto no estilo MMORPG, sem história fixa: outros aventureiros conversam, caçam, formam guildas e disputam. Eles são simulados, e o jogo roda offline.',
  solo:'Campanha', soloD:'A história de Aurélia, capítulo por capítulo, com missões, escolhas e desfechos. Sem outros aventureiros; as cidades seguem vivas com guardas, mercadores e aldeões.',
  dens:'Jogadores simulados', few:'Poucos', normal:'Normal', many:'Muitos', soloOpt:'(personagem no modo Campanha)' };
const WM={ pick:'solo' }; window.WM=WM;
const mode=()=>(player&&player.worldMode)||'mmo';
WM.solo=()=>mode()==='solo';
const DENS={ few:{city:3,field:1,chat:.45}, normal:{city:8,field:3,chat:1}, many:{city:14,field:5,chat:1.4} };
let dens='normal'; try{ dens=localStorage.getItem('outremer_simdens')||'normal'; }catch(e){} if(!DENS[dens]) dens='normal';
WM.dens=()=>dens;

const st=document.createElement('style'); st.textContent=`
#wm-box{margin:0 0 6px;text-align:left}
#wm-box .seg{padding:5px 12px}
#wm-box .wm-row{display:flex;gap:6px;flex-wrap:wrap}
#wm-box .wm-note{font-size:12px;opacity:.85;margin-top:3px;min-height:2.4em}`;
document.head.appendChild(st);

// ---- criação de personagem ----
function addPicker(){ const col=document.querySelector('#screen-create .cc-grid > div:last-child'); if(!col||document.getElementById('wm-box')) return;
  const d=document.createElement('div'); d.id='wm-box';
  d.innerHTML=`<label>${TX.world}</label><div class="wm-row"><button class="seg" id="wm-solo" type="button">${TX.solo}</button><button class="seg" id="wm-mmo" type="button">${TX.mmo}</button></div><div class="cc-note wm-note" id="wm-note"></div>`;
  col.insertBefore(d,col.firstChild);
  const sync=()=>{ document.getElementById('wm-mmo').classList.toggle('on',WM.pick==='mmo'); document.getElementById('wm-solo').classList.toggle('on',WM.pick==='solo');
    document.getElementById('wm-note').textContent=WM.pick==='solo'?TX.soloD:TX.mmoD; };
  document.getElementById('wm-mmo').onclick=()=>{ WM.pick='mmo'; sync(); };
  document.getElementById('wm-solo').onclick=()=>{ WM.pick='solo'; sync(); };
  sync(); }
new MutationObserver(()=>{ if(!document.getElementById('wm-box')) addPicker(); }).observe(document.body,{childList:true,subtree:true});
addPicker();

// ---- Opções: densidade ----
function addDensOpt(){ const box=document.querySelector('#front-options .create-box'); if(!box||document.getElementById('o-simdens')) return;
  const d=document.createElement('label'); d.className='opt';
  d.innerHTML=`${TX.dens} <select id="o-simdens"><option value="few">${TX.few}</option><option value="normal">${TX.normal}</option><option value="many">${TX.many}</option></select>`;
  const ref=box.querySelectorAll('label')[2]||null; box.insertBefore(d,ref);
  const sel=document.getElementById('o-simdens'); sel.value=dens;
  sel.onchange=e=>{ dens=e.target.value; try{ localStorage.setItem('outremer_simdens',dens); }catch(err){} applyDens(); }; }
function applyDens(){ if(typeof Sim==='undefined') return; Sim.NEAR_MAX=DENS[dens].city; }
addDensOpt(); applyDens();

// ---- jogadores simulados obedecem ao modo e à densidade ----
if(typeof Sim!=='undefined'){
  const _on=Sim.online.bind(Sim), _near=Sim.near.bind(Sim), _spawn=Sim.spawn.bind(Sim), _say=Sim.say.bind(Sim), _upd=Sim.update.bind(Sim), _ge=Sim.globalEvent.bind(Sim), _hear=Sim.hear.bind(Sim);
  Sim.online=function(){ return WM.solo()?[]:_on(); };
  Sim.near=function(){ return WM.solo()?[]:_near(); };
  Sim.spawn=function(s){ return WM.solo()?false:_spawn(s); };
  Sim.say=function(){ return WM.solo()?false:_say.apply(Sim,arguments); };
  Sim.hear=function(){ if(WM.solo()) return; return _hear.apply(Sim,arguments); };
  Sim.globalEvent=function(){ if(WM.solo()) return; if(Math.random()>DENS[dens].chat) return; return _ge(); };
  Sim.update=function(dt){
    if(WM.solo()){ for(const s of Sim.sims) if(s.n){ s.n.gone=true; s.n=null; s.near=false; } return; }
    applyDens(); _upd(dt);
    const cap=playerInCity()?DENS[dens].city:DENS[dens].field, nr=_near();
    if(nr.length>cap) nr.slice(cap).forEach(s=>Sim.despawn(s));
    else if(dens==='many'&&!playerInCity()&&nr.length<cap&&Math.random()<dt*.3){ const s=_on().find(x=>!x.near); if(s) _spawn(s); } };
}
function syncOnlineBtn(){ const b=document.getElementById('btn-online'); if(b) b.style.display=(player&&WM.solo())?'none':''; }

// ---- liga com o jogo ----
const _sg=startGame; startGame=function(){ const r=_sg.apply(this,arguments); if(player){ player.worldMode=WM.pick; } syncOnlineBtn(); return r; };
const _ser=serialize; serialize=function(){ const s=_ser.apply(this,arguments); if(s&&player) s.worldMode=mode(); return s; };
const _app=applySave; applySave=function(s){ const r=_app.apply(this,arguments); if(player) player.worldMode=(s&&s.worldMode)||'mmo'; setTimeout(syncOnlineBtn,0); return r; };
const _upd=update; update=function(dt){ const r=_upd.apply(this,arguments); if(running&&player&&(update._wmT=(update._wmT||0)+dt)>1){ update._wmT=0; syncOnlineBtn(); } return r; };
})();
