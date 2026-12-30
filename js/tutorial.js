// =====================================================================
// TUTORIAL — os primeiros passos, um de cada vez (dá para pular).
// Mesmo formato do Necrotic Crusade: cada passo tem texto para teclado e
// para toque, um "preparo" que arruma o mundo e uma condição de pronto.
// Só é oferecido num personagem novo; não muda saves nem regras do jogo.
// =====================================================================
(function(){
const TOUCH=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||Math.min(innerWidth,innerHeight)<520;
const TX={
  offerT:'Primeira vez em Aelória?', offer:'Um frade pode te mostrar o básico em poucos passos. Dá para pular a qualquer hora.',
  yes:'Quero o tutorial', no:'Já sei jogar', skip:'Pular tutorial', step:'Passo', skipped:'Tutorial pulado. Bom caminho, e que Deus o guarde.',
  gob:'Um goblin fraco apareceu para o treino!'
};
// texto: [teclado, toque]
const PASSOS=[
  { id:'andar', t:'Andar',
    x:['Ande com W A S D.','Arraste o dedo no lado esquerdo da tela para andar.'],
    prep:s=>{ s.x0=player.x; s.y0=player.y; }, ok:s=>Math.hypot(player.x-s.x0,player.y-s.y0)>3*T },
  { id:'correr', t:'Correr',
    x:['Segure Shift enquanto anda para correr. Correr gasta fôlego (a barra amarela).','Segure o botão RUN enquanto anda. Correr gasta fôlego (a barra amarela).'],
    ok:s=>{ if((keys.shift||runHeld)&&player.moving) s.c=(s.c||0)+.25; return (s.c||0)>=1; } },
  { id:'usar', t:'Falar e usar',
    x:['Chegue perto de alguém da cidade (ou de uma porta, baú, poço) e aperte E.','Chegue perto de alguém da cidade (ou de uma porta, baú, poço) e toque em USE.'],
    prep:s=>{ s.u=false; }, ok:s=>s.u },
  { id:'mochila', t:'Mochila e paperdoll',
    x:['Aperte I (ou Tab) para abrir a mochila. Toque num item para selecionar e depois no lugar para onde ele vai; equipamentos vão no boneco.','Toque na mochila de couro, no canto de cima. Toque num item e depois no lugar para onde ele vai; equipamentos vão no boneco.'],
    ok:()=>invOpen },
  { id:'comer', t:'Comer',
    x:['Feche a mochila (I) e coma o pão: aperte 1, o primeiro atalho da barra de baixo.','Feche a mochila e toque no pão, o primeiro atalho da barra de baixo.'],
    prep:s=>{ s.u=false; if(!hasItem('bread')) addItem('bread',1); }, ok:s=>s.u },
  { id:'atalhos', t:'Barra de atalhos',
    x:['Os 10 primeiros espaços da mochila são a barra de atalhos (teclas 1 a 0). O botão − no fim da barra guarda atalhos de volta na mochila.','Os 10 primeiros espaços da mochila são a barra de atalhos. O botão − no fim da barra guarda atalhos de volta na mochila, sem arrastar.'],
    ok:s=>(s.c=(s.c||0)+.25)>6 },
  { id:'lutar', t:'Lutar',
    x:['Um goblin fraco vem aí! Clique com o botão esquerdo nele para golpear até ele cair.','Um goblin fraco vem aí! Segure ATTACK: o golpe vai no inimigo mais próximo.'],
    prep:s=>{ if(typeof closeInventory==='function'&&invOpen) closeInventory();
      let r=null; for(let k=0;k<12&&!r;k++){ const a=Math.random()*6.283, d=(5+Math.random()*2)*T; r=spawnAt('goblin',player.x+Math.cos(a)*d,player.y+Math.sin(a)*d,{state:'chase',foe:player}); }
      if(r){ r.hp=r.max=14; r.tut=true; s.alvo=r; toast(TX.gob); } },
    ok:s=>!s.alvo||s.alvo.hp<=0||!raiders.includes(s.alvo) },
  { id:'skills', t:'Skills',
    x:['Não há classe fixa: cada skill sobe com o uso. Lutando, sua skill de arma sobe. Pesque, minere, cure, lance magias… e seu título muda conforme o que você mais faz.','Não há classe fixa: cada skill sobe com o uso. Lutando, sua skill de arma sobe. Pesque, minere, cure, lance magias… e seu título muda conforme o que você mais faz.'],
    ok:s=>(s.c=(s.c||0)+.25)>8 },
  { id:'mapa', t:'Mapa',
    x:['Aperte M para abrir o mapa. Cidades, portos, masmorras e lugares especiais aparecem nele.','Abra o MENU no canto de cima e toque em MAPA. Cidades, portos, masmorras e lugares especiais aparecem nele.'],
    prep:s=>{ s.m=false; }, ok:s=>s.m||mapOpen },
  { id:'fim', t:'Pronto!',
    x:['Se morrer, você vira fantasma: procure um padre na igreja e peça para voltar à vida. Salve com F5 ou pelo menu. Boa sorte, e que Deus o guarde!','Se morrer, você vira fantasma: procure um padre na igreja e peça para voltar à vida. Salve pelo MENU. Boa sorte, e que Deus o guarde!'],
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
  box.innerHTML=`<div class="mq">✠ Missão: A Convocação</div><div class="h">${p.t}<span class="n">${TX.step} ${TUT.i+1}/${PASSOS.length}</span>${last?'':`<button class="sk">Pular</button>`}</div><div>${p.x[TOUCH?1:0]}</div><div class="bar"><i style="width:${(TUT.i/(PASSOS.length-1))*100}%"></i></div>`;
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
// avisos de fora
const _int=interact; interact=function(){ if(TUT.ativo) TUT.s.u=true; return _int.apply(this,arguments); };
const _use=useSlot; useSlot=function(i){ const s=inv[i]; const r=_use.apply(this,arguments); if(TUT.ativo&&s&&ITEMS[s.id]&&/bread|food|apple|meat|fish|cheese|beans/.test(s.id+(ITEMS[s.id].food?'food':''))) TUT.s.u=true; return r; };
const _upd=update; update=function(dt){ const r=_upd.apply(this,arguments);
  if(TUT.ativo&&running){ TUT.acc+=dt; if(TUT.acc>=.25){ TUT.acc=0; const p=PASSOS[TUT.i]; let ok=false; try{ ok=p.ok(TUT.s); }catch(e){}
    if(ok){ TUT.i++; if(TUT.i>=PASSOS.length){ TUT.ativo=false; } else { TUT.s={}; try{ PASSOS[TUT.i].prep&&PASSOS[TUT.i].prep(TUT.s); }catch(e){} } draw(); } } }
  return r; };
// só em personagem novo
const _sg=startGame; startGame=function(){ const r=_sg.apply(this,arguments); TUT.ativo=false; draw(); if(player) setTimeout(()=>{ if(running&&player&&!TUT.ativo) comecar(); },900); return r; };
const _tm=toggleMap; toggleMap=function(f){ const r=_tm.apply(this,arguments); if(TUT.ativo&&mapOpen) TUT.s.m=true; return r; };
const _die=die; die=function(){ const r=_die.apply(this,arguments); if(TUT.ativo){ TUT.ativo=false; draw(); } return r; };
TUT.comecar=comecar; TUT.pular=pular;
})();
