// =====================================================================
// CAMPANHA — Capítulo I: O Selo Roubado.
// Uma linha de missões com começo, meio e fim em Aurélia, no estilo de um RPG
// de história: falar com gente da cidade, seguir pistas, uma escolha que muda o
// desfecho e um objetivo sempre marcado (seta dourada, mapa e diário).
// Saves antigos abrem normalmente: a campanha começa do primeiro passo.
// © Rodrigo Torquato Mazzoli. Todos os direitos reservados.
// =====================================================================
(function(){
const SRC=(document.currentScript||{}).src||'';
const EN=/js_en\//.test(SRC)||(()=>{ try{ return localStorage.getItem('outremer_lang')==='en'; }catch(e){ return false; } })();
const L=EN?{
  cap:'Chapter I', nome:'The Stolen Seal', mq:'✠ Chapter I · The Stolen Seal',
  intro:'At night, someone broke into the church of Aelória and took the reliquary that keeps the Seal of Light. Father Anselm is asking for you.',
  start:'Begin', later:'Later',
  log:'Quest log', done:'Done', opt:'(optional)',
  obj:['Talk to the priest at the church of Aelória','Ask the gate guard what he saw','Find the heretics\' camp outside the walls','Search the camp altar for the reliquary','Take the prisoner to Lord Aurelius','Return the reliquary to the priest'],
  rumor:'Hear the rumors at the inn',
  p0:['"Thank God you came. Last night they broke the door of the sacristy."','"They took the reliquary of the Seal of Light. Without it, the vigil of the city is blind."','"The guard at the south gate kept watch all night. Start with him."'],
  aceito:'I will find it, Father.', outros:'Other matters',
  g0:['"Yes, I saw them. Four hooded men, past midnight, carrying a small chest."','"They took the old road out of the city. Their smoke still rises over there: I marked it on your map."','"Be careful. The one in front had the look of a lost soul, not of a killer."'],
  g1:'Thank you, soldier.',
  i0:['"The hooded ones? People say the leader is Walter, the miller\'s son."','"He fell in with a preacher of lies after his father died. His mother still lights a candle for him every evening."'],
  i1:'I will remember that.',
  near:'Heretics! Their camp is right ahead.',
  flee:'The other heretics run away into the brush.',
  y0:['Walter drops his blade and falls to his knees.','"Enough! I yield... The reliquary is under the stones of the altar. Do with me what you will."'],
  ySpare:'Spare him: "Go to the church and confess."', yPrison:'Arrest him: "Lord Aurelius will judge you."', yMother:'"Your mother still lights a candle for you, Walter."',
  rSpare:'Walter bows his head and walks toward the city.', rPrison:'You tie his hands. He follows you without a word.', rMother:'Walter weeps. "Tell her I am coming home." He walks toward the city.',
  altar:'Search the altar stones (E)', relicOk:'You found the reliquary of the Seal of Light!', relic:'Reliquary of the Seal of Light',
  relicUse:'A small silver chest. Inside, the Seal of Light shines softly.',
  l0:['"So this is the thief. A young man, and a frightened one."','"You did well, crusader. Take this for your trouble. Now return the reliquary to the church."'],
  l1:'At your service, my lord.',
  f0:['"The reliquary! Blessed be God, and blessed be your hands."'],
  fSpare:'"Walter came to me in tears and confessed. A soul returned is worth more than any relic."',
  fPrison:'"I will pray for the young man. Justice and mercy must walk together."',
  fMother:'"Walter is home with his mother. You did not only find a relic today: you brought back a son."',
  f1:'"Take this sword. It belonged to the last crusader of this parish. May it serve you better than it served him."',
  f2:'Thank you, Father.',
  fim:'Chapter I complete', fimT:'The Seal of Light is back in Aelória. But the preacher of lies is still out there...',
  ok:'Continue', reward:'Reward', newObj:'New objective'
}:{
  cap:'Capítulo I', nome:'O Selo Roubado', mq:'✠ Capítulo I · O Selo Roubado',
  intro:'À noite, alguém arrombou a igreja de Aelória e levou o relicário que guarda o Selo de Luz. O Padre Anselmo pergunta por você.',
  start:'Começar', later:'Depois',
  log:'Diário de missões', done:'Feito', opt:'(opcional)',
  obj:['Fale com o padre na igreja de Aelória','Pergunte ao guarda do portão o que ele viu','Encontre o acampamento dos hereges fora dos muros','Procure o relicário no altar do acampamento','Leve o prisioneiro ao Lorde Aurélio','Devolva o relicário ao padre'],
  rumor:'Ouça os boatos na estalagem',
  p0:['"Graças a Deus você veio. Esta noite arrombaram a porta da sacristia."','"Levaram o relicário do Selo de Luz. Sem ele, a vigília da cidade fica cega."','"O guarda do portão sul vigiou a noite toda. Comece por ele."'],
  aceito:'Vou encontrá-lo, padre.', outros:'Outros assuntos',
  g0:['"Vi, sim. Quatro encapuzados, depois da meia-noite, carregando um baú pequeno."','"Pegaram a estrada velha para fora da cidade. A fumaça deles ainda sobe lá: marquei no seu mapa."','"Cuidado. O da frente tinha cara de alma perdida, não de assassino."'],
  g1:'Obrigado, soldado.',
  i0:['"Os encapuzados? Dizem que o chefe é o Gualtério, filho do moleiro."','"Andou com um pregador de mentiras depois que o pai morreu. A mãe ainda acende uma vela por ele toda noite."'],
  i1:'Vou me lembrar disso.',
  near:'Hereges! O acampamento está logo à frente.',
  flee:'Os outros hereges fogem para o mato.',
  y0:['Gualtério larga a lâmina e cai de joelhos.','"Chega! Eu me rendo... O relicário está debaixo das pedras do altar. Faça comigo o que quiser."'],
  ySpare:'Poupar: "Vá à igreja e confesse."', yPrison:'Prender: "O Lorde Aurélio vai julgá-lo."', yMother:'"Sua mãe ainda acende uma vela por você, Gualtério."',
  rSpare:'Gualtério baixa a cabeça e segue para a cidade.', rPrison:'Você amarra as mãos dele. Ele o segue sem dizer nada.', rMother:'Gualtério chora. "Diga a ela que estou voltando." E segue para a cidade.',
  altar:'Procurar nas pedras do altar (E)', relicOk:'Você encontrou o relicário do Selo de Luz!', relic:'Relicário do Selo de Luz',
  relicUse:'Um pequeno baú de prata. Dentro, o Selo de Luz brilha de leve.',
  l0:['"Então este é o ladrão. Um rapaz, e assustado."','"Fez bem, cruzado. Tome isto pelo trabalho. Agora devolva o relicário à igreja."'],
  l1:'Às suas ordens, meu senhor.',
  f0:['"O relicário! Bendito seja Deus, e benditas sejam as suas mãos."'],
  fSpare:'"O Gualtério veio a mim em lágrimas e se confessou. Uma alma que volta vale mais que qualquer relíquia."',
  fPrison:'"Vou rezar pelo rapaz. Justiça e misericórdia precisam andar juntas."',
  fMother:'"O Gualtério está em casa com a mãe. Hoje você não achou só uma relíquia: trouxe de volta um filho."',
  f1:'"Leve esta espada. Era do último cruzado desta paróquia. Que ela o sirva melhor do que serviu a ele."',
  f2:'Obrigado, padre.',
  fim:'Capítulo I concluído', fimT:'O Selo de Luz voltou a Aelória. Mas o pregador de mentiras continua lá fora...',
  ok:'Continuar', reward:'Recompensa', newObj:'Novo objetivo'
};
// ---------- estado (vai no save) ----------
// i: passo atual (0..5), 6 = concluído; esc: escolha; pista: ouviu o boato; cx,cy: acampamento (tiles)
let C=null;
const novo=()=>({i:-1,esc:null,pista:false,cx:0,cy:0,feitos:[]});
window.CAMP1=()=>C;
// ---------- item da missão ----------
ITEMS.relicario_selo={name:L.relic,stack:1,value:0,quest:true,use:()=>({msg:L.relicUse,consume:false})};
{ const c=document.createElement('canvas'); c.width=c.height=16; const g=c.getContext('2d');
  g.fillStyle='#5a5f66'; g.fillRect(2,6,12,8); g.fillStyle='#c9ced6'; g.fillRect(3,7,10,6); g.fillStyle='#8a9098'; g.fillRect(2,5,12,2);
  g.fillStyle='#ffe27a'; g.fillRect(7,8,2,4); g.fillRect(6,9,4,1); g.fillStyle='#fff6c8'; g.fillRect(7,9,1,1); try{ ICONS.relicario_selo=c.toDataURL(); }catch(e){} }
// ---------- quem é quem ----------
const R0=()=>regions[0];
const naCidade=n=>{ const r=R0(); return n.x/T>=r.x-4&&n.x/T<=r.x+r.w+4&&n.y/T>=r.y-4&&n.y/T<=r.y+r.h+4; };
const perto=(arr,x,y)=>{ let b=null,bd=1e9; for(const n of arr){ const d=Math.hypot(n.x-x,n.y-y); if(d<bd){ bd=d; b=n; } } return b; };
const padre=()=>perto(npcs.filter(n=>n.role==='priest'&&!n.sim&&naCidade(n)),player.x,player.y);
const guarda=()=>{ const r=R0(); return perto(npcs.filter(n=>n.role==='guard'&&!n.sim&&naCidade(n)),(r.x+r.w/2)*T,(r.y+r.h)*T); };
const estalagem=()=>perto(npcs.filter(n=>n.role==='trader'&&n.vendor==='estalajadeiro'&&naCidade(n)),player.x,player.y);
const lorde=()=>perto(npcs.filter(n=>n.role==='lord'&&naCidade(n)),player.x,player.y);
// ---------- acampamento: um descampado andável fora dos muros ----------
function achaAcampamento(){ const r=R0(), cx=r.x+r.w/2, cy=r.y+r.h/2;
  const livre=(x,y)=>{ for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){ const X=x+dx,Y=y+dy; if(!inB(X,Y)||!walk[idx(X,Y)]||objGrid[idx(X,Y)]) return false; } return true; };
  for(const d of [r.h/2+28,r.h/2+36,r.h/2+46]) for(const a of [Math.PI/2,Math.PI*.35,Math.PI*.65,0,Math.PI,-Math.PI/2]){
    for(let k=0;k<14;k++){ const x=Math.round(cx+Math.cos(a)*d+(k%5-2)*3), y=Math.round(cy+Math.sin(a)*d+(Math.floor(k/5)-1)*3);
      if(livre(x,y)) return [x,y]; } }
  return [Math.round(cx),Math.round(r.y+r.h+24)]; }
// ---------- alvo do objetivo atual ----------
function alvo(){ if(!C||!player) return null;
  switch(C.i){ case 0: return padre(); case 1: return guarda(); case 2: case 3: return {x:(C.cx+.5)*T,y:(C.cy+.5)*T,spot:true};
    case 4: return lorde(); case 5: return padre(); } return null; }
// ---------- painel do objetivo (canto direito) ----------
const st=document.createElement('style'); st.textContent=`
#camp-box{position:fixed;right:10px;top:64px;z-index:55;width:min(250px,46vw);box-sizing:border-box;padding:6px 9px 7px;background:linear-gradient(#f3e6c4,#e2cfa0);
 border:2px solid #6a4a22;border-radius:3px;box-shadow:0 2px 10px #0009;color:#2a1a0a;font:13px/1.3 Georgia,serif;display:none;cursor:pointer;user-select:none}
#camp-box .mq{font:700 10px 'Cinzel',Georgia,serif;letter-spacing:.06em;color:#8a2a10;text-transform:uppercase;display:flex}
#camp-box .mq b{margin-left:auto;font:12px Georgia,serif;color:#6a4a22}
#camp-box .o{margin-top:2px}#camp-box .op{margin-top:3px;font-size:12px;color:#6a4a2a}
#camp-box .lg{display:none;margin-top:5px;border-top:1px solid #b89a68;padding-top:4px;font-size:12px;color:#5a4a32}
#camp-box.open .lg{display:block}#camp-box .lg s{color:#7a6a52}
#camp-card{position:fixed;inset:0;z-index:72;display:flex;align-items:center;justify-content:center;background:#000a}
#camp-card .c{width:min(440px,88vw);padding:16px 18px;background:linear-gradient(#f3e6c4,#e2cfa0);border:3px solid #6a4a22;border-radius:4px;color:#2a1a0a;font:15px/1.4 Georgia,serif;text-align:center;box-shadow:0 4px 18px #000b}
#camp-card small{display:block;font:700 12px 'Cinzel',Georgia,serif;letter-spacing:.12em;color:#8a2a10;text-transform:uppercase}
#camp-card h3{margin:2px 0 8px;font:700 22px 'Cinzel',Georgia,serif;color:#5a2a10}
#camp-card button{margin:12px 6px 0;padding:8px 16px;font:700 14px Georgia,serif;border:2px solid #6a4a22;border-radius:3px;cursor:pointer;background:#f8eed4;color:#3a1a08}
#camp-card button.y{background:linear-gradient(#8a2a10,#5a1a08);color:#fff3d8}
@media (max-width:760px),(max-height:520px){ #camp-box{top:46px;font-size:12px;width:min(210px,42vw);padding:4px 7px 5px} }`;
document.head.appendChild(st);
const box=document.createElement('div'); box.id='camp-box'; document.body.appendChild(box);
function tap(el,fn){ el.addEventListener('pointerdown',e=>{ e.stopPropagation(); e.preventDefault(); }); el.addEventListener('click',e=>{ e.stopPropagation(); setTimeout(fn,0); }); }
tap(box,()=>{ box.classList.toggle('open'); });
function draw(){
  if(!C||C.i<0||C.i>5||!running){ box.style.display='none'; return; }
  const op=C.i===1&&!C.pista?`<div class="op">${L.opt} ${L.rumor}</div>`:'';
  const lg=C.feitos.map(t=>`<div>✓ <s>${t}</s></div>`).join('');
  box.innerHTML=`<div class="mq">${L.mq}<b>${box.classList.contains('open')?'▴':'▾'}</b></div><div class="o">${L.obj[C.i]}</div>${op}<div class="lg"><b>${L.log}</b>${lg||'<div>—</div>'}</div>`;
  box.style.display='block'; }
function avanca(i){ if(C.i>=0&&C.i<=5) C.feitos.push(L.obj[C.i]); C.i=i; draw();
  if(i<=5){ try{ toast(`${L.newObj}: ${L.obj[i]}`); }catch(e){} }
  try{ saveGame(true); }catch(e){} }
function cartao(sub,tit,txt,bts){ const o=document.createElement('div'); o.id='camp-card';
  o.innerHTML=`<div class="c"><small>${sub}</small><h3>${tit}</h3><div>${txt}</div>${bts.map((b,i)=>`<button class="${i?'':'y'}" data-i="${i}">${b[0]}</button>`).join('')}</div>`;
  document.body.appendChild(o); o.querySelectorAll('button').forEach(b=>tap(b,()=>{ o.remove(); const f=bts[+b.dataset.i][1]; if(f) f(); })); }
// fala em sequência: cada fala vira uma linha de informação; as opções no fim
function fala(quem,linhas,opcoes){ openActions(quem,[...linhas.map(t=>[t,null]),...opcoes]); }
// ---------- começar ----------
let ofertaFeita=false;
function oferecer(){ if(ofertaFeita||!C||C.i>=0||document.getElementById('camp-card')) return; ofertaFeita=true;
  cartao(L.cap,L.nome,L.intro,[[L.start,()=>{ if(!C.cx){ const [x,y]=achaAcampamento(); C.cx=x; C.cy=y; } avanca(0); }],[L.later,()=>{ ofertaFeita=false; adiada=Date.now(); }]]); }
let adiada=0, t0=0;   // t0: início da partida (o tutorial só começa ~1 s depois)
// ---------- conversas ----------
const _talk=talkTo; talkTo=function(n){
  if(C&&C.i>=0&&C.i<=5){
    const nomeDe=x=>x.name+(x.title?`, ${x.title}`:'');
    if(C.i===0&&n.role==='priest'){ fala(nomeDe(n),L.p0,[[L.aceito,()=>avanca(1)],[L.outros,()=>_talk.call(this,n)]]); return; }
    if(C.i===1&&n.role==='guard'&&naCidade(n)){ fala(nomeDe(n),L.g0,[[L.g1,()=>avanca(2)],[L.outros,()=>_talk.call(this,n)]]); return; }
    if(C.i>=1&&C.i<=3&&!C.pista&&n.role==='trader'&&n.vendor==='estalajadeiro'){ fala(nomeDe(n),L.i0,[[L.i1,()=>{ C.pista=true; draw(); }],[L.outros,()=>_talk.call(this,n)]]); return; }
    if(C.i===4&&n.role==='lord'){ fala(nomeDe(n),L.l0,[[L.l1,()=>{ addItem('cash',150); toast(`${L.reward}: 150`); avanca(5); }]]); return; }
    if(C.i===5&&n.role==='priest'){ const lin=[...L.f0, C.esc==='prender'?L.fPrison:C.esc==='mae'?L.fMother:L.fSpare, L.f1];
      fala(nomeDe(n),lin,[[L.f2,concluir]]); return; }
  }
  return _talk.apply(this,arguments); };
function concluir(){ takeItem('relicario_selo',1); const bonus=C.esc==='mae'?120:C.esc==='poupar'?80:40; addItem('cash',bonus);
  const esp=ITEMS.longsword?'longsword':(ITEMS.broadsword?'broadsword':null); if(esp&&addItem(esp,1)) addItem('cash',60);
  toast(`${L.reward}: ${bonus}${esp?' + '+ITEMS[esp].name:''}`); avanca(6);
  setTimeout(()=>cartao(L.cap,L.fim,L.fimT,[[L.ok,null]]),400); }
// ---------- acampamento: inimigos, rendição, altar ----------
let lider=null;
let vivos=false, rendeu=false;
function spawnAcampamento(){ if(vivos||rendeu||raiders.some(r=>r.cap1)) return; vivos=true;
  const x=(C.cx+.5)*T, y=(C.cy+.5)*T;
  for(let k=0;k<3;k++){ const a=k*2.1, r=spawnAt('cultista',x+Math.cos(a)*2.5*T,y+Math.sin(a)*2.5*T,{cap1:true}); if(r){ r.hx=r.x; r.hy=r.y; } }
  lider=spawnAt('cultista',x+T,y,{cap1:true,cap1L:true}); if(lider){ lider.hp=lider.max=Math.round((lider.max||40)*2.6); lider.name=EN?'Walter':'Gualtério'; lider.hx=lider.x; lider.hy=lider.y; }
  toast(L.near); }
function rendicao(r){ r.hp=Math.max(1,Math.round(r.max*.3)); r.cap1Y=true; rendeu=true;
  for(let k=raiders.length-1;k>=0;k--) if(raiders[k].cap1) raiders.splice(k,1);
  lider=null; toast(L.flee);
  const ops=[[L.ySpare,()=>esc('poupar',L.rSpare)],[L.yPrison,()=>esc('prender',L.rPrison)]];
  if(C.pista) ops.unshift([L.yMother,()=>esc('mae',L.rMother)]);
  setTimeout(()=>openActions(EN?'Walter':'Gualtério',[...L.y0.map(t=>[t,null]),...ops]),60); }
function esc(e,txt){ C.esc=e; toast(txt); avanca(3); }
const _dmg=damageRaider; damageRaider=function(r,dmg){
  if(r&&r.cap1L&&!r.cap1Y&&C&&C.i===2&&raiders.includes(r)){ const fut=r.hp-dmg*(1-armorOf(r.equip)); if(fut<=r.max*.3){ rendicao(r); return; } }
  return _dmg.apply(this,arguments); };
const _kill=killRaider; killRaider=function(r){ if(r&&r.cap1L&&!r.cap1Y&&C&&C.i===2){ rendicao(r); return; } return _kill.apply(this,arguments); };
const pertoAltar=()=>C&&C.i===3&&Math.hypot(player.x-(C.cx+.5)*T,player.y-(C.cy+.5)*T)<2.2*T;
const _int=interact; interact=function(){
  if(pertoAltar()){ if(addItem('relicario_selo',1)){ toast(EN?'Bags full.':'Mochila cheia.'); return; } toast(L.relicOk); avanca(C.esc==='prender'?4:5); return; }
  return _int.apply(this,arguments); };
// ---------- laço ----------
let acc=0, avisoAltar=0;
const _upd=update; update=function(dt){ const r=_upd.apply(this,arguments);
  if(running&&player&&C){ acc+=dt; if(acc>=.3){ acc=0;
    if(C.i<0&&!ofertaFeita&&Date.now()-t0>6000&&!(window.WM&&!WM.solo())&&!(typeof TUT!=='undefined'&&TUT.ativo)&&!actOpen&&Date.now()-adiada>180000) oferecer();
    if(C.i===2){ const d=Math.hypot(player.x-(C.cx+.5)*T,player.y-(C.cy+.5)*T); if(d<13*T) spawnAcampamento(); else if(d>40*T&&vivos){ vivos=false; for(let k=raiders.length-1;k>=0;k--) if(raiders[k].cap1) raiders.splice(k,1); } }
    if(pertoAltar()&&Date.now()-avisoAltar>6000){ avisoAltar=Date.now(); toast(L.altar); } } }
  return r; };
// ---------- seta dourada, fogueira e altar no mundo ----------
window.ISO_POST=window.ISO_POST||[];
ISO_POST.push((g,W2S,now)=>{ if(!C||!player||C.i<0) return;
  if(C.i>=2&&C.i<=6&&C.cx){ const [x,y]=W2S((C.cx+.5)*T,(C.cy+.5)*T); g.save();
    // altar de pedras
    g.fillStyle='#6d6a64'; for(const [dx,dy,w,h] of [[-9,-4,6,9],[3,-5,6,10],[-3,-9,7,6]]){ g.fillRect(Math.round(x+dx),Math.round(y+dy-6),w,h); }
    g.fillStyle='#8a867e'; g.fillRect(Math.round(x-9),Math.round(y-10),18,3);
    if(C.i<=3){ const fx=x+22, fy=y+6, f=Math.sin(now/90); g.fillStyle='#3a2a1a'; g.fillRect(fx-6,fy-1,12,3);
      g.fillStyle=`rgba(255,${140+f*30|0},40,.95)`; g.beginPath(); g.moveTo(fx-4,fy); g.lineTo(fx,fy-10-f*2); g.lineTo(fx+4,fy); g.fill();
      g.fillStyle='rgba(255,230,120,.9)'; g.beginPath(); g.moveTo(fx-2,fy); g.lineTo(fx,fy-5); g.lineTo(fx+2,fy); g.fill(); }
    g.restore(); }
  const a=alvo(); if(!a||C.i>5) return; if(Math.hypot(a.x-player.x,a.y-player.y)>26*T) return;
  const [x,y]=W2S(a.x,a.y), b=Math.sin(now/200)*3, top=y-(a.spot?30:58)+b;
  g.save(); g.fillStyle='#f0c040'; g.strokeStyle='#3a2208'; g.lineWidth=2; g.beginPath(); g.moveTo(x,top+12); g.lineTo(x-7,top); g.lineTo(x-2.5,top); g.lineTo(x-2.5,top-8); g.lineTo(x+2.5,top-8); g.lineTo(x+2.5,top); g.lineTo(x+7,top); g.closePath(); g.stroke(); g.fill(); g.restore(); });
// ---------- marcador no mapa ----------
const _rm=renderMap; renderMap=function(now){ const r=_rm.apply(this,arguments); try{ const a=alvo(); if(!a||C.i>5) return r;
  const cw=mapCv.width, chh=mapCv.height, g=mctx, ptx=player.x/T, pty=player.y/T; let s, ox, oy;
  if(mapZoom===0){ s=Math.min((cw-40*dpr)/W,(chh-110*dpr)/H); ox=(cw-W*s)/2; oy=(chh-H*s)/2+20*dpr; } else { s=(mapZoom===1?3:6)*dpr; ox=cw/2-ptx*s; oy=chh/2-pty*s; }
  const x=ox+(a.x/T)*s, y=oy+(a.y/T)*s, p=1+.15*Math.sin(now/220);
  g.save(); g.fillStyle='rgba(0,0,0,.6)'; g.beginPath(); g.arc(x,y,10*dpr*p,0,7); g.fill();
  g.fillStyle='#f0c040'; g.font=`700 ${Math.round(14*dpr)}px Georgia,serif`; g.textAlign='center'; g.fillText('✠',x,y+5*dpr);
  g.font=`600 ${Math.round(11*dpr)}px 'Pixelify Sans', monospace`; g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.85)'; g.strokeText(L.obj[C.i],x,y-14*dpr); g.fillStyle='#ffe08a'; g.fillText(L.obj[C.i],x,y-14*dpr);
  g.restore(); }catch(e){} return r; };
// ---------- save ----------
const _ser=serialize; serialize=function(){ const s=_ser.apply(this,arguments); if(s&&C) s.camp1={i:C.i,esc:C.esc,pista:C.pista,cx:C.cx,cy:C.cy,feitos:C.feitos.slice(0,12)}; return s; };
const _app=applySave; applySave=function(s){ const r=_app.apply(this,arguments); C=Object.assign(novo(),(s&&s.camp1)||{}); ofertaFeita=false; t0=Date.now(); vivos=false; rendeu=false; draw(); return r; };
const _sg=startGame; startGame=function(){ const r=_sg.apply(this,arguments); C=novo(); ofertaFeita=false; t0=Date.now(); vivos=false; rendeu=false; draw(); return r; };
window.addEventListener('resize',draw);
setInterval(()=>{ if(C&&running) draw(); else box.style.display='none'; },1500);
})();
