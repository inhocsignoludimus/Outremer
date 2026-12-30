// =====================================================================
// TUTORIAL — first steps, one at a time (can be skipped).
// Same format as Necrotic Crusade: each step has keyboard and touch text,
// a "prep" that sets up the world and a done condition.
// Offered only to a new character; does not change saves or game rules.
// =====================================================================
(function(){
const TOUCH=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||Math.min(innerWidth,innerHeight)<520;
const TX={
  offerT:'First time in Aeloria?', offer:'A friar can show you the basics in a few steps. You can skip at any time.',
  yes:'Show me the tutorial', no:'I know how to play', skip:'Skip tutorial', step:'Step', skipped:'Tutorial skipped. Safe travels, and God keep you.',
  gob:'A weak goblin showed up for practice!'
};
// text: [keyboard, touch]
const PASSOS=[
  { id:'andar', t:'Walk',
    x:['Walk with W A S D.','Drag your finger on the left side of the screen to walk.'],
    prep:s=>{ s.x0=player.x; s.y0=player.y; }, ok:s=>Math.hypot(player.x-s.x0,player.y-s.y0)>3*T },
  { id:'correr', t:'Run',
    x:['Hold Shift while walking to run. Running uses stamina (the yellow bar).','Hold the RUN button while walking. Running uses stamina (the yellow bar).'],
    ok:s=>{ if((keys.shift||runHeld)&&player.moving) s.c=(s.c||0)+.25; return (s.c||0)>=1; } },
  { id:'usar', t:'Talk and use',
    x:['Walk up to a townsperson (or a door, chest, well) and press E.','Walk up to a townsperson (or a door, chest, well) and tap USE.'],
    prep:s=>{ s.u=false; }, ok:s=>s.u },
  { id:'mochila', t:'Backpack and paperdoll',
    x:['Press I (or Tab) to open the backpack. Click an item, then the place it should go; gear goes on the paperdoll.','Tap the leather backpack in the top corner. Tap an item, then the place it should go; gear goes on the paperdoll.'],
    ok:()=>invOpen },
  { id:'comer', t:'Eat',
    x:['Close the backpack (I) and eat the bread: press 1, the first slot of the bottom bar.','Close the backpack and tap the bread, the first slot of the bottom bar.'],
    prep:s=>{ s.u=false; if(!hasItem('bread')) addItem('bread',1); }, ok:s=>s.u },
  { id:'atalhos', t:'Hotbar',
    x:['The first 10 backpack spaces are your hotbar (keys 1 to 0). The − button at the end of the bar moves items back to the backpack.','The first 10 backpack spaces are your hotbar. The − button at the end of the bar moves items back to the backpack, no dragging needed.'],
    ok:s=>(s.c=(s.c||0)+.25)>6 },
  { id:'lutar', t:'Fight',
    x:['A weak goblin is coming! Left-click it to strike until it falls.','A weak goblin is coming! Hold ATTACK: your blows go to the nearest enemy.'],
    prep:s=>{ if(typeof closeInventory==='function'&&invOpen) closeInventory();
      let r=null; for(let k=0;k<12&&!r;k++){ const a=Math.random()*6.283, d=(5+Math.random()*2)*T; r=spawnAt('goblin',player.x+Math.cos(a)*d,player.y+Math.sin(a)*d,{state:'chase',foe:player}); }
      if(r){ r.hp=r.max=14; r.tut=true; s.alvo=r; toast(TX.gob); } },
    ok:s=>!s.alvo||s.alvo.hp<=0||!raiders.includes(s.alvo) },
  { id:'skills', t:'Skills',
    x:['There are no fixed classes: each skill grows as you use it. Fighting raises your weapon skill. Fish, mine, heal, cast spells… and your title changes with what you do most.','There are no fixed classes: each skill grows as you use it. Fighting raises your weapon skill. Fish, mine, heal, cast spells… and your title changes with what you do most.'],
    ok:s=>(s.c=(s.c||0)+.25)>8 },
  { id:'mapa', t:'Map',
    x:['Press M to open the map. Towns, ports, dungeons and special places are marked on it.','Open the MENU in the top corner and tap MAP. Towns, ports, dungeons and special places are marked on it.'],
    prep:s=>{ s.m=false; }, ok:s=>s.m||mapOpen },
  { id:'fim', t:'Ready!',
    x:['If you die, you become a ghost: find a priest at a church and ask to return to life. Save with F5 or from the menu. Good luck, and God keep you!','If you die, you become a ghost: find a priest at a church and ask to return to life. Save from the MENU. Good luck, and God keep you!'],
    ok:s=>(s.c=(s.c||0)+.25)>9 },
];
const TUT={ ativo:false, i:0, s:{}, acc:0 };
window.TUT=TUT;
const st=document.createElement('style'); st.textContent=`
#tut-box{position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:60;width:min(520px,86vw);box-sizing:border-box;padding:8px 12px 9px;
 background:linear-gradient(#f3e6c4,#e2cfa0);border:3px solid #6a4a22;border-radius:4px;box-shadow:0 3px 14px #000a,inset 0 0 0 1px #fff6;color:#2a1a0a;font:15px/1.3 Georgia,serif;display:none;pointer-events:auto}
#tut-box .mq{font:700 11px 'Cinzel',Georgia,serif;letter-spacing:.08em;color:#8a2a10;text-transform:uppercase;margin-bottom:1px}
#tut-box .h{display:flex;align-items:center;gap:8px;font:700 14px 'Cinzel',Georgia,serif;color:#5a2a10;margin-bottom:3px}
#tut-box .h .n{font:12px Georgia,serif;color:#7a5a3a;margin-left:auto}
#tut-box .sk{margin-left:6px;font:12px Georgia,serif;padding:3px 8px;border:1px solid #6a4a22;border-radius:3px;background:#f8eed4;color:#4a2a10;cursor:pointer}
#tut-box .bar{height:3px;background:#c8b088;margin-top:6px}#tut-box .bar i{display:block;height:100%;background:#8a2a10}
#tut-offer{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:#0007}
#tut-offer .c{width:min(420px,88vw);padding:14px 16px;background:linear-gradient(#f3e6c4,#e2cfa0);border:3px solid #6a4a22;border-radius:4px;color:#2a1a0a;font:15px/1.35 Georgia,serif;text-align:center;box-shadow:0 4px 18px #000b}
#tut-offer h3{margin:0 0 6px;font:700 18px 'Cinzel',Georgia,serif;color:#5a2a10}
#tut-offer button{margin:10px 6px 0;padding:8px 14px;font:700 14px Georgia,serif;border:2px solid #6a4a22;border-radius:3px;cursor:pointer;background:#f8eed4;color:#3a1a08}
#tut-offer button.y{background:linear-gradient(#8a2a10,#5a1a08);color:#fff3d8}
@media (orientation:landscape) and (max-height:520px){ #tut-box{bottom:62px;font-size:13px;padding:6px 10px 7px;width:min(480px,62vw)} }`;
document.head.appendChild(st);
const box=document.createElement('div'); box.id='tut-box'; document.body.appendChild(box);
function tap(el,fn){ el.addEventListener('pointerdown',e=>{ e.stopPropagation(); e.preventDefault(); }); el.addEventListener('click',e=>{ e.stopPropagation(); setTimeout(fn,0); }); }
function draw(){
  if(!TUT.ativo){ box.style.display='none'; return; }
  const p=PASSOS[TUT.i], last=TUT.i===PASSOS.length-1; TUT.id=p.id;
  box.innerHTML=`<div class="mq">✠ Quest: The Summons</div><div class="h">${p.t}<span class="n">${TX.step} ${TUT.i+1}/${PASSOS.length}</span>${last?'':`<button class="sk">Skip</button>`}</div><div>${p.x[TOUCH?1:0]}</div><div class="bar"><i style="width:${(TUT.i/(PASSOS.length-1))*100}%"></i></div>`;
  const b=box.querySelector('.sk'); if(b) tap(b,pular);
  box.style.display='block';
}
function comecar(){ TUT.ativo=true; TUT.i=0; TUT.s={}; try{ PASSOS[0].prep&&PASSOS[0].prep(TUT.s); }catch(e){} draw(); }
function pular(){ TUT.ativo=false; draw(); toast(TX.skipped); }
function oferecer(){
  const o=document.createElement('div'); o.id='tut-offer';
  o.innerHTML=`<div class="c"><h3>${TX.offerT}</h3><div>${TX.offer}</div><button class="y">${TX.yes}</button><button class="n">${TX.no}</button></div>`;
  document.body.appendChild(o);
  tap(o.querySelector('.y'),()=>{ o.remove(); comecar(); }); tap(o.querySelector('.n'),()=>{ o.remove(); });
}
// outside signals
const _int=interact; interact=function(){ if(TUT.ativo) TUT.s.u=true; return _int.apply(this,arguments); };
const _use=useSlot; useSlot=function(i){ const s=inv[i]; const r=_use.apply(this,arguments); if(TUT.ativo&&s&&ITEMS[s.id]&&/bread|food|apple|meat|fish|cheese|beans/.test(s.id+(ITEMS[s.id].food?'food':''))) TUT.s.u=true; return r; };
const _upd=update; update=function(dt){ const r=_upd.apply(this,arguments);
  if(TUT.ativo&&running){ TUT.acc+=dt; if(TUT.acc>=.25){ TUT.acc=0; const p=PASSOS[TUT.i]; let ok=false; try{ ok=p.ok(TUT.s); }catch(e){}
    if(ok){ TUT.i++; if(TUT.i>=PASSOS.length){ TUT.ativo=false; } else { TUT.s={}; try{ PASSOS[TUT.i].prep&&PASSOS[TUT.i].prep(TUT.s); }catch(e){} } draw(); } } }
  return r; };
// new characters only
const _sg=startGame; startGame=function(){ const r=_sg.apply(this,arguments); TUT.ativo=false; draw(); if(player) setTimeout(()=>{ if(running&&player&&!TUT.ativo) comecar(); },900); return r; };
const _tm=toggleMap; toggleMap=function(f){ const r=_tm.apply(this,arguments); if(TUT.ativo&&mapOpen) TUT.s.m=true; return r; };
const _die=die; die=function(){ const r=_die.apply(this,arguments); if(TUT.ativo){ TUT.ativo=false; draw(); } return r; };
TUT.comecar=comecar; TUT.pular=pular;
})();
