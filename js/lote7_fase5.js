// =====================================================================
// Lote 7 (Ludimus Dawn, fase 5): CRATERA DA ESTRELA (Z13), PONTE DOS GIGANTES (S15)
// e a passada de densidade (micro-pontos sem marcador no mapa-mundi).
// - Cratera: anel de borda erguida e fraturada, terraços descendo pelos níveis de altura até um
//   fundo abaixo do chão, chão queimado com rachaduras radiais, rochas ejetadas fora da borda,
//   rampa de descida e um aglomerado de cristal verde que ilumina tudo à noite. Minério raro.
// - Ponte dos Gigantes: desfiladeiro fundo de paredões estratificados (abismo bem abaixo do
//   chão, névoa no fundo) e um arco natural de pedra; só o topo estreito do arco é caminhável.
// - Densidade: carroça tombada, cova, marco de estrada, poço seco, ruína pequena, acampamento,
//   árvore solitária, carcaça e totem, espalhados pelas áreas vazias (sem marcador no mapa).
// Tudo determinístico (mesmo mundo, mesmos ids); objetos novos entram no fim da lista.
// =====================================================================
(function(){
'use strict';
if(typeof ISOC==='undefined'||typeof TL==='undefined'||!window.LMK||!window.RELEVO) return;
const K=window.LMK, R5=window.RELEVO, hsh=ISOC.hsh, vn=ISOC.vnoise, TW=48, TH=24;
const ON=()=>window.WORLD_ID===2;
const S={"ore": "Minério Estelar", "mon": "Cria da Estrela", "close": "Fechar", "names": {"cristal_estrela": "Cristal da Estrela", "veio_estrela": "Veio de minério estelar", "rocha_ejecao": "Rocha ejetada", "carroca_virada": "Carroça tombada", "cova": "Cova à beira da estrada", "marco": "Marco de estrada", "ruina_pequena": "Ruína antiga", "acampamento": "Acampamento abandonado", "poco_seco": "Poço seco", "carcaca": "Carcaça de fera", "totem": "Totem de pedras", "arvore_solitaria": "Oliveira solitária"}, "crystalDay": "No fundo da cratera, um aglomerado de cristais verdes mais alto que uma torre brota da pedra queimada. Dizem que caiu do céu na noite em que a estrela morreu.", "crystalNight": "O cristal pulsa como um coração verde e acende a cratera inteira. O ar zumbe; algo se mexe entre as pedras.", "crystalTouch": "Tocar o cristal", "crystalDone": "O cristal já respondeu ao seu toque hoje.", "crystalBlessN": "Uma onda fria de luz verde atravessa você: +12 inteligência e resistências maiores por um tempo.", "crystalBlessD": "O cristal está morno sob a sua mão: +6 inteligência por um tempo.", "veinTxt": "Pedra queimada rachada, com lascas de um metal verde-prateado que brilha por dentro.", "veinMine": "Extrair o minério", "veinDone": "Esse veio já foi raspado hoje. Volte amanhã.", "veinGot": "Você arranca %n Minério Estelar da pedra queimada.", "chip": "Lascar a rocha", "chipNo": "Só pedra queimada e vidro derretido desta vez.", "search": "Revirar", "empty": "Não sobrou nada de útil aqui.", "foundCamp": "Entre as cobertas, uma bolsa esquecida: %n de ouro e um pão duro.", "foundCart": "Debaixo dos sacos: dois pães e %n de ouro espalhados.", "pray": "Rezar pela alma", "prayDone": "Você já rezou aqui hoje.", "prayed": "Você reza pelo soldado sem nome. Sente-se protegido (+5 armadura por um tempo).", "coin": "Jogar uma moeda", "coinDone": "Você já fez um pedido aqui hoje.", "coinTxt": "A moeda cai muito tempo antes de bater em pedra seca. Um pedido feito (+4 destreza por um tempo).", "nightEv": "O cristal pulsa mais forte… pedras vivas se erguem do fundo da cratera!", "ambush": "Emboscada! Bandidos saem de trás das rochas na ponta da ponte.", "desc": {"rocha_ejecao": "Um bloco arremessado pelo impacto, preto de um lado, com veios de vidro derretido.", "carroca_virada": "Uma carroça tombada à beira do caminho. A roda quebrada ainda está no chão.", "cova": "Um monte de pedras e uma cruz amarrada com corda. Um elmo enferrujado descansa em cima.", "marco": "Um marco de pedra dos tempos antigos, com números gastos pelo vento.", "ruina_pequena": "Colunas quebradas de um templo esquecido, cobertas de hera.", "acampamento": "Uma tenda remendada e uma fogueira fria. Quem dormiu aqui saiu com pressa.", "poco_seco": "Um poço antigo, sem água há muitos anos. Ainda há uma corda e um balde.", "carcaca": "Os ossos de uma fera enorme, meio enterrados na areia.", "totem": "Pedras empilhadas com um crânio chifrudo no alto. Um aviso, ou uma oferenda.", "arvore_solitaria": "Uma oliveira velhíssima, de tronco torcido, sozinha no meio do campo."}};
const F5=window.FASE5={crater:null,bridge:null,micro:[],ready:false,errors:[]};
const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;

// ---------------- arte pintada (assets/lote7) ----------------
const B='assets/lote7/';
const META={ cristal_estrela:{w:4,h:4,ax:150,ay:388}, veio_estrela:{w:1,h:1,ax:42,ay:56}, rocha_ejecao:{w:2,h:2,ax:62,ay:84},
  carroca_virada:{w:2,h:2,ax:75,ay:88}, cova:{w:1,h:1,ax:52,ay:90}, marco:{w:1,h:1,ax:32,ay:69}, ruina_pequena:{w:2,h:2,ax:84,ay:139},
  acampamento:{w:3,h:3,ax:88,ay:93}, poco_seco:{w:2,h:2,ax:58,ay:76}, carcaca:{w:3,h:2,ax:76,ay:90}, totem:{w:1,h:1,ax:46,ay:106},
  arvore_solitaria:{w:2,h:2,ax:98,ay:189} };
const TYPES=Object.keys(META), TSET=new Set(TYPES);
const IMG={}; let TEX=null;
function grade(r,g,b){ const l=r*.3+g*.59+b*.11; r=l+(r-l)*.82; g=l+(g-l)*.82; b=l+(b-l)*.82; return [(r-128)*1.06+133,(g-128)*1.06+129,(b-128)*1.06+122]; }
function gradeCopy(im){ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0);
  try{ const d0=g.getImageData(0,0,c.width,c.height), d=d0.data; for(let k=0;k<d.length;k+=4){ if(!d[k+3]) continue; const q=grade(d[k],d[k+1],d[k+2]); d[k]=q[0]; d[k+1]=q[1]; d[k+2]=q[2]; } g.putImageData(d0,0,0); }catch(e){} return c; }
const loadImg=src=>new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>{ F5.errors.push(src); rej(src); }; im.src=src; });
const SCALED=new Map();
function scaled(k,s){ const key=k+'@'+s; let c=SCALED.get(key); if(c) return c; const im=IMG[k]; if(!im) return null; if(s===1) return im;
  c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.width*s)); c.height=Math.max(1,Math.round(im.height*s)); const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.drawImage(im,0,0,c.width,c.height); SCALED.set(key,c); return c; }
Promise.all(TYPES.map(k=>loadImg(B+k+'.png').then(im=>{ IMG[k]=gradeCopy(im); }).catch(()=>{}))
  .concat([loadImg(B+'estratos.png').then(im=>{ try{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0); TEX={w:c.width,h:c.height,d:g.getImageData(0,0,c.width,c.height).data}; }catch(e){ TEX=null; } }).catch(()=>{})]))
  .then(()=>{ F5.ready=true; for(const o of (window.LM_LIST||[])) if(TSET.has(o.type)) o.v='p'; try{ FACEC.clear&&FACEC.clear(); }catch(e){} try{ if(window.isoFlush) isoFlush(); }catch(e){} });
F5.imgs=()=>({n:Object.keys(IMG).length,of:TYPES.length,tex:!!TEX});
const FACEC=new Map();

// ---------------- geometria: cratera ----------------
const T_=k=>TL[k]===undefined?-99:TL[k];
const CR={cx:1026,cy:494,R:35,FLOOR:-96,dir:[0,1]};   // escadaria de descida pelo sul (de frente para a câmera)
function crN(x,y){ const dx=x+.5-CR.cx, dy=y+.5-CR.cy, r=Math.hypot(dx,dy), a=Math.atan2(dy,dx);
  const rn=r+(vn(Math.cos(a)*2.6+9,Math.sin(a)*2.6+9,611)-.5)*3.4+(vn(x/2.3,y/2.3,612)-.5)*1.1; return {dx,dy,r,a,rn}; }
function crPath(dx,dy){ const t=dy, q=Math.abs(dx); return t>7&&t<37&&q<1.6?t:-1; }
function crPx(x,y){ const n=crN(x,y); if(n.r>CR.R+.5) return null; const t=crPath(n.dx,n.dy);
  if(t>0){ let p; if(t<=9) p=-96; else if(t<26) p=-96+(t-9)/17*168; else if(t<29.5) p=72; else if(t<35) p=72*(35-t)/5.5; else p=0; return Math.round(p/12)*12; }
  const rn=n.rn; let p;
  if(rn<9) p=-96; else if(rn<11.5) p=-72; else if(rn<14) p=-48; else if(rn<16.5) p=-24; else if(rn<19) p=0; else if(rn<20.6) p=24;
  else if(rn<27){ const s=vn(x/3.3,y/3.3,621)*.7+hsh(x>>1,y>>1,622)*.3; p=s<.32?72:s<.6?96:s<.74?108:120; if(rn<21.6&&p>96) p=96; }
  else if(rn<29) p=72; else if(rn<31) p=48; else if(rn<33.2) p=24; else p=0;
  return p; }
const crIn=(x,y,R)=>Math.hypot(x+.5-CR.cx,y+.5-CR.cy)<=R;

// ---------------- geometria: desfiladeiro + arco ----------------
const GZ={Y0:524,Y1:640,yb:580,x0:718,x1:768};
function gx(y){ return 743+4.6*Math.sin((y-GZ.Y0)/(GZ.Y1-GZ.Y0)*Math.PI*1.6+.4)+(vn(3,y/9,631)-.5)*2.4; }
function ghw(y){ const u=(y-GZ.Y0)/(GZ.Y1-GZ.Y0); if(u<=0||u>=1) return 0; return 9.6*Math.pow(Math.sin(Math.PI*u),.42)+(vn(5,y/6,632)-.5)*1.8; }
let GCH=null, GRIM=null, BR=null;   // máscaras (índices) do abismo, borda e arco
function gorgeMasks(){ GCH=new Set(); GRIM=new Map(); for(let y=GZ.Y0;y<=GZ.Y1;y++){ const c=gx(y), hw=ghw(y); for(let x=Math.floor(c-hw-1);x<=Math.ceil(c+hw+1);x++) if(Math.abs(x+.5-c)<hw) GCH.add(y*W+x); }
  // arco: o vão atravessa o abismo na linha yb..yb+1 (topo caminhável) com ombros em yb-1 e yb+2
  const xs=[]; for(let x=GZ.x0;x<=GZ.x1;x++) if(GCH.has(GZ.yb*W+x)||GCH.has((GZ.yb+1)*W+x)) xs.push(x);
  const a=Math.min(...xs)-1, b=Math.max(...xs)+1; BR={xa:a,xb:b,span:b-a+1,walk:new Set(),shoulder:new Set(),faceRow:GZ.yb+3};
  for(let x=a;x<=b;x++){ for(const y of [GZ.yb,GZ.yb+1]){ BR.walk.add(y*W+x); GCH.delete(y*W+x); } for(const y of [GZ.yb-2,GZ.yb-1,GZ.yb+2,GZ.yb+3]){ const i=y*W+x; if(GCH.has(i)){ BR.shoulder.add(i); GCH.delete(i); } } }
  // borda: distância (8 vizinhos) até o abismo
  for(let y=GZ.Y0-8;y<=GZ.Y1+8;y++) for(let x=GZ.x0-10;x<=GZ.x1+10;x++){ const i=y*W+x; if(GCH.has(i)||BR.walk.has(i)||BR.shoulder.has(i)) continue; let d=9;
    for(let yy=y-7;yy<=y+7;yy++) for(let xx=x-7;xx<=x+7;xx++){ if(GCH.has(yy*W+xx)){ const k=Math.max(Math.abs(xx-x),Math.abs(yy-y)); if(k<d) d=k; } } if(d<=7) GRIM.set(i,d); } }
function gorgePx(i,x,y){ if(GCH.has(i)) return -120;
  if(BR.walk.has(i)) return 72;
  if(BR.shoulder.has(i)){ const u=(x-BR.xa+.5)/BR.span, s=Math.sin(Math.PI*u), inner=y===GZ.yb-1||y===GZ.yb+2; return Math.round((inner?62:48)-s*(inner?4:8)+(hsh(x,y,641)-.5)*(inner?6:10)); }
  const d=GRIM.get(i); if(d===undefined) return null; const w=(vn(x/5,y/5,642)-.5)*1.6, dd=d+w;
  if(dd<=3.2) return 72; if(dd<=4.4) return 48; if(dd<=5.6) return 24; return 0; }

// ---------------- materiais dos paredões (textura pintada de estratos) ----------------
function texAt(sx,sy){ if(!TEX) return null; const x=((sx%TEX.w)+TEX.w)%TEX.w|0, y=((sy%TEX.h)+TEX.h)%TEX.h|0, k=(y*TEX.w+x)*4; return [TEX.d[k],TEX.d[k+1],TEX.d[k+2]]; }
function wallFace(side,dp,mat,lip,vr,wet,tw,th){ if(!TEX) return null;
  const P=String(mat).split(':'), kind=P[0], top=+P[1]||0, ox=kind==='arch'?(+P[2]||0):side==='sw'?(+P[2]||0):(+P[3]||0), pos=+P[3]||0, span=+P[4]||1;
  const w=tw/2, h=th/2+dp+1, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data;
  const sh=kind==='burnt'?(side==='sw'?1.0:.72):(side==='sw'?.96:.8), seed=ox*7+vr;
  for(let py=0;py<h;py++) for(let px=0;px<w;px++){ const tp=side==='sw'?px/2:th/2-px/2, z=py-tp; if(z<0||z>=dp) continue;
    const sx=ox+px, wz=top-z;   // altura no mundo: estratos alinhados entre ladrilhos vizinhos
    let zu=dp;   // arco: abaixo da curva o vão fica vazio (vê-se o paredão do fundo)
    if(kind==='arch'){ const u=(pos+px/w)/span, s=Math.sin(Math.PI*Math.max(0,Math.min(1,u))); const deck=62+(vn(sx/9,1,651)-.5)*18; zu=deck+(dp-deck)*(1-Math.pow(s,.55)); zu+=(vn(sx/3.5,2,652)-.5)*7*s; if(z>zu) continue; }
    let c3=texAt(sx,(200-wz)*1.15)||[120,106,88]; let f=1;
    const dz=z/dp;
    if(kind==='burnt'){ const l=c3[0]*.3+c3[1]*.59+c3[2]*.11; c3=[l*.62+c3[0]*.38*.8,l*.6+c3[1]*.4*.7,l*.62+c3[2]*.38*.6]; f*=.62+.18*vn(sx/6,wz/5,653); if(top<0) f*=.85;
      const cr=Math.abs(vn(sx/7+wz/30,wz/9,654)-.5); if(cr<.03){ f*=.45; if(top<=-24&&vn(sx/11,wz/13,655)>.55){ c3=[90,230,120]; f=.9; } } }
    else if(kind==='gorge'){ f*=1-.55*Math.pow(dz,.8); if(z<3) f*=1.15; }
    else if(kind==='arch'){ f*=1-.5*Math.pow(z/Math.max(1,zu),1.3)-.35*Math.pow(dz,1.2); if(z>zu-4) f*=.55; if(z<2) f*=1.18; }
    let r=c3[0]*f*sh, gg=c3[1]*f*sh, b=c3[2]*f*sh; if(side==='sw'){ r+=5; gg+=2; } else b+=6;
    if(z<3&&lip==='grass'){ const tuft=hsh(sx,vr,656)*3.4; if(z<tuft||z<1){ r=82*sh; gg=104*sh; b=44*sh; } }
    if(kind==='gorge'||kind==='arch'){ const m=Math.pow(Math.max(0,Math.min(1,(z-dp*.38)/(dp*.6))),1.15)*(kind==='arch'?.85:1); r+=(11-r)*m; gg+=(13-gg)*m; b+=(21-b)*m; }
    const q=grade(r,gg,b), k=(py*w+px)*4; d[k]=q[0]; d[k+1]=q[1]; d[k+2]=q[2]; d[k+3]=255; }
  g.putImageData(im,0,0); return c; }
R5.faceX=R5.faceX||{}; R5.faceX.burnt=wallFace; R5.faceX.gorge=wallFace; R5.faceX.arch=wallFace;
let CRSET=null;   // índices da cratera (para material/chão)
R5.matHook=function(x,y,lowT){ if(!ON()) return null; const i=y*W+x;
  if(CRSET&&CRSET.has(i)){ const n=crN(x,y); if(crPath(n.dx,n.dy)>0) return ['stairs','none']; return ['burnt:'+R5.px(x,y)+':'+(((x-y-1)*24)&255)+':'+(((x-y)*24)&255),'none']; }
  if(BR&&ON()){
    if(y===BR.faceRow&&BR.shoulder.has(i)) return ['arch:'+R5.px(x,y)+':'+(((x-y-1)*24)&255)+':'+(x-BR.xa)+':'+BR.span,'grass'];
    if(((GRIM&&GRIM.has(i))||BR.walk.has(i)||BR.shoulder.has(i))&&lowT===TL.CHASM) return ['gorge:'+R5.px(x,y)+':'+(((x-y-1)*24)&255)+':'+(((x-y)*24)&255),map[i]===TL.GRASS||map[i]===T_('FOREST')?'grass':'none']; }
  return null; };
// a face SE e a SW do mesmo ladrilho usam deslocamentos de textura diferentes: corrige pelo lado

const ABY2=new Map();
function deepTile(v){ let c=ABY2.get(v); if(c) return c; c=document.createElement('canvas'); c.width=TW; c.height=TH; const g=c.getContext('2d'), im=g.createImageData(TW,TH), d=im.data;
  for(let py=0;py<TH;py++) for(let px=0;px<TW;px++){ const a=(px+.5-TW/2)/(TW/2), b=(py+.5)/(TH/2), U=(a+b)/2, V=(b-a)/2; if(!(U>=0&&U<1&&V>=0&&V<1)) continue;
    const n=vn(U*2+v*2.7,V*2,711), n2=hsh(px,py+v*31,712); const k=(py*TW+px)*4; d[k]=9+n*4+n2*2; d[k+1]=11+n*4+n2*2; d[k+2]=18+n*5+n2*2; d[k+3]=255; }
  g.putImageData(im,0,0); ABY2.set(v,c); return c; }
R5.deepFx=function(g,X,Y,x,y,p){ if(!ON()||!GCH||!GCH.has(y*W+x)) return; g.drawImage(deepTile((hsh(x,y,713)*6)|0),X,Y); };
R5.preFx=function(g,tx0,ty0,x,y,p){ if(!ON()||!BR) return; const i=y*W+x; if(!(BR.walk.has(i)||BR.shoulder.has(i))) return; if(x<=BR.xa||x>=BR.xb) return;
  g.drawImage(deepTile((hsh(x,y,713)*6)|0),tx0-TW/2,ty0+120); };
// ---------------- zonas de altura (lote5) ----------------
function pcExtend(pc,px,x0,y0,x1,y1){ let n=0; const BK=[]; for(let dy=0;dy<=12;dy++) for(let dx=0;dx<=12;dx++){ if(!dx&&!dy) continue; if(Math.abs(dx-dy)>1) continue; BK.push([dx,dy,dx===dy?(dx+dy-2)*12:(dx+dy-1)*12]); }
  for(let y=Math.max(0,y0);y<=Math.min(H-1,y1);y++) for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++){ const i=y*W+x, p=px[i]; let f=pc[i]|(p?1:0);
    if(y+1<H&&px[i+W]<p) f|=1; if(x+1<W&&px[i+1]<p) f|=1;
    for(const [dx,dy,thr] of BK){ const xx=x-dx, yy=y-dy; if(xx<0||yy<0) continue; if(p-px[yy*W+xx]>thr){ f|=3; break; } }
    if(f&&!pc[i]) n++; pc[i]=f; } return n; }
function zones(){
  R5.special({ apply(h){ for(let y=CR.cy-CR.R-5;y<=CR.cy+CR.R+5;y++) for(let x=CR.cx-CR.R-5;x<=CR.cx+CR.R+5;x++) if(inb(x,y)&&crIn(x,y,CR.R+4)) h[y*W+x]=0; },
    pin(h){ this.apply(h); },
    px(px){ for(const i of CRSET){ const x=i%W, y=(i/W)|0, p=crPx(x,y); if(p!==null) px[i]=p; } },
    pc(pc,px){ return pcExtend(pc,px,CR.cx-CR.R-14,CR.cy-CR.R-14,CR.cx+CR.R+14,CR.cy+CR.R+14); } });
  R5.special({ apply(h){ for(let y=GZ.Y0-9;y<=GZ.Y1+9;y++) for(let x=GZ.x0-11;x<=GZ.x1+11;x++){ const i=y*W+x; if(GCH.has(i)||BR.walk.has(i)||BR.shoulder.has(i)||GRIM.has(i)) h[i]=0; } },
    pin(h){ this.apply(h); },
    px(px){ for(let y=GZ.Y0-9;y<=GZ.Y1+9;y++) for(let x=GZ.x0-11;x<=GZ.x1+11;x++){ const i=y*W+x, p=gorgePx(i,x,y); if(p!==null) px[i]=p; } },
    pc(pc,px){ return pcExtend(pc,px,GZ.x0-14,GZ.Y0-14,GZ.x1+14,GZ.Y1+14); } }); }

// ---------------- chão queimado da cratera (raios, rachaduras, cinza) ----------------
const BOX=[CR.cx-56,CR.cy-56,CR.cx+56,CR.cy+56];
if(ISOC.floorCol){ const _fc=ISOC.floorCol; ISOC.floorCol=function(t,U,V,i,biome){ const c=_fc(t,U,V,i,biome);
  if(BR&&ON()&&V>=GZ.yb-3&&V<GZ.yb+5&&U>=BR.xa-1&&U<BR.xb+2){ const i=Math.floor(V)*W+Math.floor(U); if(BR.walk.has(i)||BR.shoulder.has(i)){ // topo do arco: arenito gasto com musgo
      const tx=texAt(U*40,V*40)||[120,104,84], m=vn(U*1.4,V*1.4,721), m2=vn(U*5,V*5,722), wk=BR.walk.has(i); let q=[tx[0]*.86,tx[1]*.84,tx[2]*.82];
      if(m>.56||(!wk&&m2>.6)){ const k=Math.min(1,(Math.max(m,m2)-.5)*3); q=[q[0]*(1-k)+70*k,q[1]*(1-k)+94*k,q[2]*(1-k)+44*k]; }
      if(wk){ const wear=Math.max(0,1-Math.abs(V-(GZ.yb+1))*1.1); q=[q[0]+wear*10,q[1]+wear*8,q[2]+wear*6]; } return q; } }
  if(!ON()||U<BOX[0]||V<BOX[1]||U>BOX[2]||V>BOX[3]||V>=1280) return c;
  const dx=U-CR.cx, dy=V-CR.cy, r=Math.hypot(dx,dy); if(r>56) return c; const a=Math.atan2(dy,dx);
  if(r>CR.R-.5){ // raios de cinza ejetada para fora da borda
    const ray=Math.pow(Math.max(0,vn(a*9,1.5,661)-.35)/.65,1.5)*(1-(r-CR.R)/21), k=Math.max(0,Math.min(.75,ray*1.2+(r<CR.R+4?.35*(1-(r-CR.R)/4):0)));
    return [c[0]*(1-k)+34*k,c[1]*(1-k)+30*k,c[2]*(1-k)+28*k]; }
  const n=vn(U*1.7,V*1.7,662), n2=hsh(Math.floor(U*40),Math.floor(V*40),663), lv=R5.px?R5.px(Math.floor(U),Math.floor(V)):0;
  let b=lv<=-72?[30,27,26]:lv<0?[40,36,34]:lv<48?[56,50,45]:lv<96?[86,75,62]:[114,101,84]; b=[b[0]*(.8+.35*n+.1*n2),b[1]*(.8+.35*n+.1*n2),b[2]*(.8+.35*n+.1*n2)];
  const tp=crPath(dx,dy); if(tp>0) b=[b[0]*1.22+10,b[1]*1.18+8,b[2]*1.12+6];
  // rachaduras radiais (mais finas longe do centro) e anéis de fratura
  const rad=Math.abs(((a/(Math.PI*2)*46+vn(r/6,a*3,664)*1.6)%1+1)%1-.5), crk=rad<.035+.02*(1-r/CR.R);
  const ring=Math.abs(((r+vn(a*5,r/5,665)*1.3)%3.1)-1.55)<.05&&r>9;
  if((crk&&vn(U/3,V/3,666)>.42)||ring){ b=[b[0]*.45,b[1]*.45,b[2]*.45]; if(r<9&&crk&&n>.62&&vn(U/2,V/2,667)>.55) b=[52,150,80]; }
  if(lv>=96){ const fr=Math.abs(vn(U*1.3,V*1.3,668)-.5); if(fr<.03) b=[b[0]*.5,b[1]*.5,b[2]*.5]; }
  if(r<6.5){ const k=1-r/6.5; b=[b[0]*(1-k*.3),b[1]*(1-k*.3)+k*30,b[2]*(1-k*.3)+k*10]; }
  return b; }; }

// ---------------- montagem no mundo (depois dos outros enfeites) ----------------
function nonNatureIn(x0,y0,x1,y1,test){ const out=[]; for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ if(!inb(x,y)||!test(x,y)) continue; const i=idx(x,y), o=objGrid[i]; if(o&&!K.NATURE.has(o.type)&&out.indexOf(o)<0) out.push(o); if(regionId[i]!==255||(typeof bld!=='undefined'&&bld[i]>=0)||doors.has(i)) out.push({type:'region@'+x+','+y}); } return out; }
function clearNat(test,x0,y0,x1,y1){ for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ if(!inb(x,y)||!test(x,y)) continue; const o=objGrid[idx(x,y)]; if(o&&K.NATURE.has(o.type)) removeObj(o); } }
function buildCrater(){ CRSET=new Set();
  const bad=nonNatureIn(CR.cx-CR.R-2,CR.cy-CR.R-2,CR.cx+CR.R+2,CR.cy+CR.R+2,(x,y)=>crIn(x,y,CR.R+1.5));
  if(bad.length){ F5.errors.push('cratera: conteúdo existente no caminho: '+bad.slice(0,6).map(o=>o.type).join(',')); CRSET=null; return false; }
  clearNat((x,y)=>crIn(x,y,CR.R+1.5),CR.cx-CR.R-2,CR.cy-CR.R-2,CR.cx+CR.R+2,CR.cy+CR.R+2);
  for(let y=CR.cy-CR.R-1;y<=CR.cy+CR.R+1;y++) for(let x=CR.cx-CR.R-1;x<=CR.cx+CR.R+1;x++){ if(!inb(x,y)) continue; const n=crN(x,y); if(n.r>CR.R+.5) continue; const i=idx(x,y); CRSET.add(i);
    const t=map[i]; if(t===TL.SEA||t===TL.WATER) continue; K.paint(x,y,crPath(n.dx,n.dy)>0||n.rn<20.6?TL.DIRT:T_('RUBBLE')); }
  for(let y=CR.cy-CR.R-6;y<=CR.cy+CR.R+6;y++) for(let x=CR.cx-CR.R-6;x<=CR.cx+CR.R+6;x++) if(inb(x,y)&&!CRSET.has(idx(x,y))&&crIn(x,y,CR.R+5)&&map[idx(x,y)]===TL.ROCK) K.paint(x,y,T_('RUBBLE'));
  // aglomerado de cristal no fundo, veios de minério e rochas ejetadas
  const cx=CR.cx, cy=CR.cy; const cr=K.lm('cristal_estrela',cx-2,cy-2,4,4,{v:''}); F5.crater={o:cr,cx,cy,R:CR.R,veins:[],ejecta:[]};
  const VE=[[ .3,6.5],[1.5,7.2],[2.6,6.2],[3.7,8.0],[4.9,6.8],[5.8,11.4],[.9,14.2]];
  for(const [a,r] of VE){ const x=Math.round(cx+Math.cos(a)*r-.5), y=Math.round(cy+Math.sin(a)*r-.5); if(!inb(x,y)||objGrid[idx(x,y)]) continue; const n=crN(x,y); if(crPath(n.dx,n.dy)>0) continue; F5.crater.veins.push(K.lm('veio_estrela',x,y,1,1,{v:''})); }
  for(let k=0;k<18;k++){ const a=k/18*Math.PI*2+(hsh(k,1,671)-.5)*.3, r=CR.R+3+hsh(k,2,672)*12; const x=Math.round(cx+Math.cos(a)*r-1), y=Math.round(cy+Math.sin(a)*r-1);
    const pd=crPath(x+1-cx,y+1-cy); if(Math.abs(((a-Math.atan2(CR.dir[1],CR.dir[0]))+Math.PI*3)%(Math.PI*2)-Math.PI)<.22) continue;
    if(!K.fits(x,y,2,2,0)) continue; F5.crater.ejecta.push(K.lm('rocha_ejecao',x,y,2,2,{v:'',sc:+(0.72+hsh(k,3,673)*.5).toFixed(2),fl:hsh(k,4,674)<.5})); }
  for(let y=CR.cy-CR.R;y<=CR.cy+CR.R;y++) for(let x=CR.cx-CR.R;x<=CR.cx+CR.R;x++){ if(!inb(x,y)) continue; const n=crN(x,y); if(n.r>CR.R-1||crPath(n.dx,n.dy)>0||Math.abs(n.dx*CR.dir[1]-n.dy*CR.dir[0])<3.2&&n.dx*CR.dir[0]+n.dy*CR.dir[1]>0) continue;
    const rim=n.rn>=21.6&&n.rn<29, ter=false; const pr=rim?.03:0; if(hsh(x,y,676)<pr&&!objGrid[idx(x,y)]&&n.r>4) addObj({type:'rock',x,y,solid:true,f5r:1}); }
  K.AREAS.cratera={x:cx,y:cy,r:CR.R-6};
  return true; }
function buildGorge(){ gorgeMasks();
  const test=(x,y)=>{ const i=y*W+x; return GCH.has(i)||BR.walk.has(i)||BR.shoulder.has(i)||(GRIM.has(i)&&GRIM.get(i)<=6); };
  const bad=nonNatureIn(GZ.x0-10,GZ.Y0-8,GZ.x1+10,GZ.Y1+8,test);
  if(bad.length){ F5.errors.push('ponte: conteúdo existente no caminho: '+bad.slice(0,6).map(o=>o.type).join(',')); GCH=null; BR=null; GRIM=null; return false; }
  clearNat((x,y)=>{ const i=y*W+x; return GCH.has(i)||BR.walk.has(i)||BR.shoulder.has(i)||(GRIM.has(i)&&GRIM.get(i)<=1); },GZ.x0-10,GZ.Y0-8,GZ.x1+10,GZ.Y1+8);
  for(const i of GCH){ map[i]=TL.CHASM; fden[i]=0; }
  for(const i of BR.walk){ map[i]=TL.DIRT; fden[i]=0; } for(const i of BR.shoulder){ map[i]=T_('RUBBLE'); fden[i]=0; }
  for(const [i,d] of GRIM){ if(d<=5&&map[i]===TL.ROCK){ map[i]=T_('RUBBLE'); fden[i]=0; } }
  for(const i of BR.shoulder){ const x=i%W, y=(i/W)|0; if((y===GZ.yb-2||y===GZ.yb+3)&&x>BR.xa+1&&x<BR.xb-1&&hsh(x,y,644)<.34&&!objGrid[i]) addObj({type:'rock',x,y,solid:true,f5r:1}); }
  F5.bridge={xa:BR.xa,xb:BR.xb,yb:GZ.yb,span:BR.span,cx:(BR.xa+BR.xb)/2,cy:GZ.yb+1,chasm:GCH.size};
  K.AREAS.ponte={x:F5.bridge.cx,y:F5.bridge.cy,r:BR.span/2+2};
  return true; }

// ---------------- densidade: micro-pontos ----------------
const AREA5=[
  {k:'sw',x0:44,y0:802,x1:636,y1:1236,n:14,t:['carroca_virada','cova','marco','poco_seco','ruina_pequena','acampamento','arvore_solitaria']},
  {k:'floresta',x0:202,y0:162,x1:436,y1:476,n:8,t:['acampamento','ruina_pequena','cova','poco_seco','carroca_virada','arvore_solitaria']},
  {k:'ermos',x0:922,y0:322,x1:1236,y1:716,n:10,t:['totem','carroca_virada','cova','ruina_pequena','carcaca','acampamento']},
  {k:'deserto',x0:962,y0:900,x1:1250,y1:1236,n:8,t:['carcaca','totem','ruina_pequena','acampamento','poco_seco','marco']},
  {k:'costa_oeste',x0:14,y0:470,x1:220,y1:720,n:3,t:['ruina_pequena','cova','arvore_solitaria']},
  {k:'norte',x0:540,y0:8,x1:780,y1:110,n:2,t:['totem','cova']} ];
function poiList(withMicro){ const P=[];
  for(const r of regions) P.push({x:r.x+r.w/2,y:r.y+r.h/2,rx:r.w/2,ry:r.h/2,k:'reg'});
  for(const o of (window.LM_LIST||[])){ if(o.y>=1280) continue; if(!withMicro&&o.micro) continue; if(!withMicro&&o.f5) continue; P.push({x:o.x+o.w/2,y:o.y+o.h/2,rx:0,ry:0,k:o.type}); }
  try{ for(const p of (SW.portals||[])) if(p.y<1280) P.push({x:p.x,y:p.y,rx:0,ry:0,k:'portal'}); for(const l of (SW.lairs||[])) P.push({x:l.x,y:l.y,rx:0,ry:0,k:'lair'}); }catch(e){}
  try{ for(const k in PORTS){ const a=PORTS[k].at; if(a) P.push({x:a[0],y:a[1],rx:0,ry:0,k:'port'}); } }catch(e){}
  for(const o of objs) if((o.type==='stairs_down'||o.type==='poco')&&o.y<1280) P.push({x:o.x,y:o.y,rx:0,ry:0,k:o.type});
  return P; }
const dPoi=(p,x,y)=>{ const dx=Math.max(0,Math.abs(x-p.x)-p.rx), dy=Math.max(0,Math.abs(y-p.y)-p.ry); return Math.hypot(dx,dy); };
const landT=t=>t!==TL.SEA&&t!==TL.WATER&&t!==TL.CHASM&&t!==T_('ICE');
function heat(withMicro,step){ step=step||4; const P=poiList(withMicro), gw=Math.ceil(W/step), gh=Math.ceil(1280/step), D=new Float32Array(gw*gh).fill(-1);
  for(let gy=0;gy<gh;gy++) for(let gxx=0;gxx<gw;gxx++){ const x=gxx*step+step/2|0, y=gy*step+step/2|0; if(!landT(map[y*W+x])) continue; let m=1e9; for(const p of P){ const d=dPoi(p,x,y); if(d<m) m=d; } D[gy*gw+gxx]=m; }
  return {gw,gh,step,D,P}; }
F5.heat=heat; F5.AREA5=AREA5; F5.poiList=poiList;
let ROADM=null;
function roadMask(){ ROADM=new Uint8Array(W*1280); try{ for(const p of (SW.paths||[])){ const pts=p.pts, w=(p.w||2)/2+2; for(let k=0;k+1<pts.length;k++){ const [ax,ay]=pts[k], [bx,by]=pts[k+1], L=Math.max(1,Math.hypot(bx-ax,by-ay));
  for(let s=0;s<=L;s++){ const x=ax+(bx-ax)*s/L, y=ay+(by-ay)*s/L; for(let yy=Math.floor(y-w);yy<=Math.ceil(y+w);yy++) for(let xx=Math.floor(x-w);xx<=Math.ceil(x+w);xx++) if(xx>=0&&yy>=0&&xx<W&&yy<1280) ROADM[yy*W+xx]=1; } } } }catch(e){} }
function okMicro(x,y,w,h){ if(!K.fits(x,y,w,h,1)) return false;
  for(let yy=y-5;yy<y+h+5;yy++) for(let xx=x-5;xx<x+w+5;xx++){ if(!inb(xx,yy)) return false; const i=yy*W+xx, t=map[i]; if(t===TL.ROCK||t===TL.CHASM||t===TL.SEA||t===TL.WATER) return false; if(ROADM[i]) return false; if(CRSET&&CRSET.has(i)) return false; if(GRIM&&GRIM.has(i)) return false; const o=objGrid[i]; if(o&&o.lm) return false; }
  return true; }
function buildMicro(){ roadMask(); F5.micro=[];
  const P=poiList(true), step=6;
  for(const A of AREA5){ const gw=Math.floor((A.x1-A.x0)/step), gh=Math.floor((A.y1-A.y0)/step), D=new Float32Array(gw*gh), ok=new Uint8Array(gw*gh);
    for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ const x=A.x0+i*step+3, y=A.y0+j*step+3; if(!landT(map[y*W+x])||regionId[y*W+x]!==255){ D[j*gw+i]=-1; continue; } let m=1e9; for(const p of P){ const d=dPoi(p,x,y); if(d<m) m=d; } D[j*gw+i]=m; ok[j*gw+i]=1; }
    let placed=0, tries=0;
    while(placed<A.n&&tries<A.n*12){ tries++; let bi=-1, bd=-1; for(let q=0;q<D.length;q++) if(ok[q]&&D[q]>bd){ bd=D[q]; bi=q; } if(bi<0||bd<44) break;
      const ci=bi%gw, cj=(bi/gw)|0, cx=A.x0+ci*step+3, cy=A.y0+cj*step+3; const type=A.t[(placed+tries*0)%A.t.length], M=META[type];
      let sp=null; for(let R=0;R<=9&&!sp;R+=3){ for(let dy=-R;dy<=R&&!sp;dy++) for(let dx=-R;dx<=R;dx++){ if(Math.max(Math.abs(dx),Math.abs(dy))!==R&&R) continue; if(okMicro(cx+dx,cy+dy,M.w,M.h)){ sp=[cx+dx,cy+dy]; break; } } }
      if(!sp){ ok[bi]=0; continue; }
      const o=K.lm(type,sp[0],sp[1],M.w,M.h,{v:'',micro:A.k,fl:hsh(sp[0],sp[1],681)<.5}); F5.micro.push(o); placed++;
      const np={x:sp[0]+M.w/2,y:sp[1]+M.h/2,rx:0,ry:0}; P.push(np);
      for(let q=0;q<D.length;q++){ if(D[q]<0) continue; const x=A.x0+(q%gw)*step+3, y=A.y0+((q/gw)|0)*step+3, d=dPoi(np,x,y); if(d<D[q]) D[q]=d; } } } }

K.DRESSX.push(function(){ F5.crater=null; F5.bridge=null; F5.micro=[]; CRSET=null; GCH=null; BR=null; GRIM=null; F5.errors=F5.errors.filter(e=>!/^(cratera|ponte)/.test(e));
  let a=false, b=false; try{ a=buildCrater(); }catch(e){ console.warn('fase5 cratera',e); F5.errors.push('cratera '+e); CRSET=null; }
  try{ b=buildGorge(); }catch(e){ console.warn('fase5 ponte',e); F5.errors.push('ponte '+e); GCH=null; BR=null; GRIM=null; }
  for(const o of (window.LM_LIST||[])) if(o.type==='cristal_estrela'||o.type==='veio_estrela'||o.type==='rocha_ejecao') o.f5=1;
  try{ if(CRSET||BR) zones(); }catch(e){ console.warn('fase5 zonas',e); }
  try{ buildMicro(); }catch(e){ console.warn('fase5 micro',e); F5.errors.push('micro '+e); }
  if(F5.ready) for(const o of (window.LM_LIST||[])) if(TSET.has(o.type)) o.v='p'; });
// depois do relevo: o topo dos ombros do arco não é caminhável (só o topo estreito do arco)
if(typeof buildWorld==='function'){ const _bw7=buildWorld; buildWorld=function(){ const r=_bw7.apply(this,arguments); try{ if(ON()&&BR&&typeof walk!=='undefined'){ for(const i of BR.shoulder) walk[i]=0; for(const i of BR.walk) walk[i]=1; for(const i of GCH) walk[i]=0; } }catch(e){} try{ if(ON()) paintMinimap(); }catch(e){} return r; }; }

// ---------------- mapa-mundi: a cratera e o desfiladeiro aparecem pelo relevo ----------------
function paintMinimap(){ if(typeof minimap==='undefined'||!minimap) return; const g=minimap.getContext('2d');
  if(CRSET){ const x0=CR.cx-CR.R-16, y0=CR.cy-CR.R-16, s=(CR.R+16)*2+1, im=g.getImageData(x0,y0,s,s), d=im.data;
    for(let y=0;y<s;y++) for(let x=0;x<s;x++){ const X=x0+x, Y=y0+y, k=(y*s+x)*4, i=Y*W+X, dx=X+.5-CR.cx, dy=Y+.5-CR.cy, r=Math.hypot(dx,dy);
      if(CRSET.has(i)){ const p=crPx(X,Y)||0; let c=p<=-72?[34,30,30]:p<0?[50,44,40]:p<48?[72,62,52]:p<96?[132,116,94]:[168,150,122]; if(crPath(dx,dy)>0) c=[118,100,78]; if(r<3) c=[96,236,128]; else if(r<5) c=[60,150,84]; d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; }
      else if(r<CR.R+16){ const a=Math.atan2(dy,dx), ray=Math.max(0,vn(a*9,1.5,661)-.35)/.65*(1-(r-CR.R)/16); const q=Math.min(.6,ray); d[k]=d[k]*(1-q)+34*q; d[k+1]=d[k+1]*(1-q)+30*q; d[k+2]=d[k+2]*(1-q)+28*q; } }
    g.putImageData(im,x0,y0); }
  if(GCH){ const x0=GZ.x0-10, y0=GZ.Y0-8, w=GZ.x1-GZ.x0+21, h=GZ.Y1-GZ.Y0+17, im=g.getImageData(x0,y0,w,h), d=im.data;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=(y0+y)*W+x0+x, k=(y*w+x)*4; let c=null;
      if(GCH.has(i)) c=[12,12,16]; else if(BR.walk.has(i)) c=[184,160,120]; else if(BR.shoulder.has(i)) c=[140,122,96]; else if(GRIM.has(i)&&GRIM.get(i)<=1) c=[118,104,88]; else if(GRIM.has(i)&&GRIM.get(i)<=3) c=[96,86,74];
      if(c){ d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; } }
    g.putImageData(im,x0,y0); } }
if(typeof buildMinimap==='function'){ const _bm7=buildMinimap; buildMinimap=function(){ const r=_bm7.apply(this,arguments); try{ if(ON()) paintMinimap(); }catch(e){} return r; }; }

// ---------------- desenho: sprites pintados no passe isométrico ----------------
const _lid=window.lmIsoDraw;
if(_lid) window.lmIsoDraw=function(g,o,now,W2S,first){ if(o&&TSET.has(o.type)){ if(!first) return null; const M=META[o.type], s=o.sc||1, im=o.fl&&o.type!=='cristal_estrela'?flipped(o.type,s):scaled(o.type,s); if(!im) return null;
    const [X,Y]=W2S(o.x*T,o.y*T), sh=R5.px?R5.px(o.x,o.y):0, cx=X+(o.w-o.h)*12, cy=Y+(o.w+o.h)*6;   // centro da pegada na tela
    const bx=(M.ax+(M.w-M.h)*12)*s, by=(M.ay+(M.w+M.h)*6)*s, bx2=o.fl&&o.type!=='cristal_estrela'?im.width-bx:bx;
    return {cv:im,x:Math.round(cx-bx2),y:Math.round(cy-by-sh),w:im.width,h:im.height}; }
  return _lid(g,o,now,W2S,first); };
const FL=new Map(); function flipped(k,s){ const key=k+'@'+s; let c=FL.get(key); if(c) return c; const im=scaled(k,s); if(!im) return null; c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.translate(im.width,0); g.scale(-1,1); g.drawImage(im,0,0); FL.set(key,c); return c; }
// câmera clássica / primeira pessoa: o mesmo desenho pintado
if(typeof window.isoProp==='function'){ const _ip=window.isoProp; window.isoProp=function(g,toS,o,biome){ if(o&&TSET.has(o.type)&&IMG[o.type]){ const M=META[o.type], im=IMG[o.type], [X,Y]=toS(o.x+o.w/2,o.y+o.h/2); g.drawImage(im,Math.round(X-(M.ax+(M.w-M.h)*12)),Math.round(Y-(M.ay+(M.w+M.h)*12)+(o.w+o.h)*6)); return true; } return _ip(g,toS,o,biome); }; }
for(const k of TYPES) if(K.SZ&&!K.SZ[k]) K.SZ[k]={top:Math.max(120,META[k].ay+20),pad:Math.max(40,META[k].ax)};

// ---------------- luz, brilho e névoa ----------------
const night=K.night;
window.ISO_LIGHTS=window.ISO_LIGHTS||[]; window.ISO_POST=window.ISO_POST||[];
function crystalScreen(W2S){ const c=F5.crater; if(!c) return null; const [X,Y]=W2S(c.cx*T,c.cy*T); return [X,Y-(R5.px?R5.px(c.cx,c.cy):0)-150]; }
ISO_LIGHTS.push(function(lights,W2S,now,bw,bh){ if(!ON()||!F5.crater) return; const p=crystalScreen(W2S); if(!p) return; const pu=.92+.08*Math.sin(now/900);
  lights.push([p[0],p[1]+80,760*pu,0]); lights.push([p[0],p[1]+150,380*pu,0]);
  for(const v of F5.crater.veins){ const [X,Y]=W2S((v.x+.5)*T,(v.y+.5)*T); lights.push([X,Y-(R5.px(v.x,v.y))-10,70,0]); } });
ISO_POST.push(function(g,W2S,now,bw,bh,dk){ if(!ON()||!F5.crater) return; const p=crystalScreen(W2S); if(!p) return; const [X,Y]=p; if(X<-700||X>bw+700||Y<-700||Y>bh+800) return;
  const k=Math.max(.12,dk||0), pu=.85+.15*Math.sin(now/700); g.save(); g.globalCompositeOperation='lighter';
  let gr=g.createRadialGradient(X,Y+60,10,X,Y+90,640); gr.addColorStop(0,`rgba(90,255,140,${.34*k*pu})`); gr.addColorStop(.4,`rgba(60,220,110,${.14*k*pu})`); gr.addColorStop(1,'rgba(40,200,90,0)'); g.fillStyle=gr; g.fillRect(X-640,Y-550,1280,1280);
  gr=g.createRadialGradient(X,Y-40,4,X,Y-40,150); gr.addColorStop(0,`rgba(200,255,210,${.35*k*pu})`); gr.addColorStop(1,'rgba(120,255,160,0)'); g.fillStyle=gr; g.fillRect(X-150,Y-190,300,300);
  if(dk>.2){ for(let n=0;n<40;n++){ const ph=((now/40+n*53)%240)/240, a=hsh(n,7,691)*6.283, rr=40+hsh(n,8,692)*170; const sx=X+Math.cos(a)*rr*(1-ph*.3), sy=Y+150+Math.sin(a)*rr*.5-ph*260; g.fillStyle=`rgba(170,255,190,${.7*Math.sin(ph*Math.PI)*dk})`; g.fillRect(sx|0,sy|0,2,2); } }
  for(const v of F5.crater.veins){ const [vx,vy0]=W2S((v.x+.5)*T,(v.y+.5)*T), vy=vy0-R5.px(v.x,v.y)-14; const q=g.createRadialGradient(vx,vy,1,vx,vy,40); q.addColorStop(0,`rgba(120,255,160,${(.25+.35*k)*pu})`); q.addColorStop(1,'rgba(80,255,140,0)'); g.fillStyle=q; g.fillRect(vx-40,vy-40,80,80); }
  g.restore(); });
// névoa fria no fundo do desfiladeiro (antes da luz da noite, por cima do chão)
let BLOB=null; function blob(){ if(BLOB) return BLOB; const c=document.createElement('canvas'); c.width=160; c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(80,32,2,80,32,80); gr.addColorStop(0,'rgba(168,182,206,1)'); gr.addColorStop(.5,'rgba(150,166,192,.45)'); gr.addColorStop(1,'rgba(140,156,184,0)'); g.setTransform(1,0,0,.4,0,19.2); g.fillStyle=gr; g.fillRect(0,0,160,160); BLOB=c; return c; }
if(R5.air){ const _air=R5.air; R5.air=function(g,W2S,now,bw,bh){ _air(g,W2S,now,bw,bh); if(!ON()||!GCH||!BR) return; let n=0; const bl=blob(); g.save();
  for(let y=GZ.Y0+2;y<=GZ.Y1-2;y+=2){ const c=gx(y), hw=ghw(y); if(hw<2.5) continue; for(let x=Math.round(c-hw+1);x<=c+hw-1;x+=3){ const [X,Y0]=W2S((x+.5)*T,(y+.5)*T), Y=Y0+118; if(X<-160||X>bw+160||Y<-80||Y>bh+120) continue; if(++n>140) break;
    const a=now/4200+hsh(x,y,701)*6, ph=((now/120+hsh(x,y,702)*90)%90)/90; g.globalAlpha=(.10+.05*Math.sin(a))*(.35+.65*Math.sin(ph*Math.PI)); g.drawImage(bl,Math.round(X-80+Math.sin(a)*18),Math.round(Y-32-ph*34)); } }
  g.restore(); }; }
// ---------------- câmera abre perto da cratera e da ponte ----------------
R5.monX=R5.monX||[];
R5.monX.push((px,py)=>F5.crater?Math.max(0,Math.hypot(px-F5.crater.cx,py-F5.crater.cy)-26):1e9);
R5.monX.push((px,py)=>F5.bridge?Math.max(0,Math.hypot(px-F5.bridge.cx,py-F5.bridge.cy)-8):1e9);

// ---------------- itens, monstro da noite e interações ----------------
ITEMS.minerio_estelar={ name:S.ore, stack:20, value:180 };
{ const c=document.createElement('canvas'); c.width=c.height=16; const g=c.getContext('2d'); g.fillStyle='#2a2624'; g.beginPath(); g.moveTo(2,13); g.lineTo(5,8); g.lineTo(11,7); g.lineTo(14,12); g.lineTo(10,15); g.lineTo(4,15); g.fill();
  g.fillStyle='#3fd06e'; g.beginPath(); g.moveTo(6,10); g.lineTo(8,2); g.lineTo(10,10); g.fill(); g.fillStyle='#b8ffcc'; g.fillRect(8,4,1,5); g.fillStyle='#2a9a52'; g.fillRect(11,9,2,3); g.fillStyle='#9aa8a0'; g.fillRect(4,12,2,1); try{ ICONS.minerio_estelar=c.toDataURL(); }catch(e){} }
if(MONS.boulder&&typeof BEAST!=='undefined'&&BEAST.boulder){ BEAST.estrela={...BEAST.boulder, c:'#3a9a5c', e:'#c8ffd8'};
  MONS.cria_estrela={...MONS.boulder, name:S.mon, beast:'estrela', lvl:11, hp:[190,240], weight:0, gold:[0,0], loot:[['minerio_estelar',3],['gem',1]]};
  LOOT.mon_cria_estrela=LT(2,[['minerio_estelar',4],['gem',1]],.9); }
function mapSprite(){ try{ const L2=window.LOTE2; if(L2&&L2.mapM&&!L2.mapM.cria_estrela) L2.mapM.cria_estrela={sprite:'elemental_vidro',escala_base:1.6,nome:S.mon,chefe:false}; }catch(e){} }
setTimeout(mapSprite,1500); setTimeout(mapSprite,6000);
Object.assign(OBJ_NAMES,S.names);
for(const t of TYPES) ACT_TYPES.add(t);
const once=k=>{ player.lmd=player.lmd||{}; if(player.lmd[k]) return false; player.lmd[k]=1; return true; };
const _ud7=useDevice;
useDevice=function(o){ if(!o||!TSET.has(o.type)) return _ud7(o); mapSprite();
  const nm=S.names[o.type]||o.type, key=o.type+'@'+o.x+','+o.y;
  if(o.type==='cristal_estrela'){ const acts=[[night()?S.crystalNight:S.crystalDay,null]];
    acts.push([S.crystalTouch,()=>{ if(!K.today('cristal')){ toast(S.crystalDone); return; } if(night()){ K.bless({int:12,res_fire:10,res_cold:10},900); toast(S.crystalBlessN); } else { K.bless({int:6},600); toast(S.crystalBlessD); } }]);
    acts.push([S.close,null]); openActions(nm,acts); return; }
  if(o.type==='veio_estrela'){ openActions(nm,[[S.veinTxt,null],[S.veinMine,()=>{ if(!K.today('veio'+o.x+'_'+o.y)){ toast(S.veinDone); return; } const n=Math.random()<.3?2:1; addItem('minerio_estelar',n); toast(S.veinGot.replace('%n',n)); try{ sfx&&sfx('hit'); }catch(e){} }],[S.close,null]]); return; }
  const D=S.desc[o.type]||'', acts=[[D,null]];
  if(o.type==='acampamento'||o.type==='carroca_virada'){ acts.push([S.search,()=>{ if(!once('mp:'+key)){ toast(S.empty); return; } if(o.type==='acampamento'){ const g=6+Math.floor(Math.random()*18); addItem('cash',g); addItem('bread',1); toast(S.foundCamp.replace('%n',g)); } else { addItem('bread',2); const g=3+Math.floor(Math.random()*10); addItem('cash',g); toast(S.foundCart.replace('%n',g)); } }]); }
  if(o.type==='cova'){ acts.push([S.pray,()=>{ if(!K.today('cova'+key)){ toast(S.prayDone); return; } K.bless({armor_flat:5},600); toast(S.prayed); }]); }
  if(o.type==='poco_seco'){ acts.push([S.coin,()=>{ if(!K.today('poco'+key)){ toast(S.coinDone); return; } toast(S.coinTxt); K.bless({dex:4},600); }]); }
  if(o.type==='rocha_ejecao'&&F5.crater){ acts.push([S.chip,()=>{ if(!K.today('ejecao'+key)){ toast(S.veinDone); return; } if(Math.random()<.25){ addItem('minerio_estelar',1); toast(S.veinGot.replace('%n',1)); } else toast(S.chipNo); }]); }
  acts.push([S.close,null]); openActions(nm,acts); };

// ---------------- eventos: crias da estrela à noite, emboscada na ponte ----------------
let ev7=0, ambT=0;
const _upd7=update;
update=function(dt){ _upd7(dt); if(!running||!player||!ON()) return; ev7-=dt; if(ev7>0) return; ev7=2;
  const px=player.x/T, py=player.y/T, C=F5.crater;
  if(C&&MONS.cria_estrela&&night()&&Math.hypot(px-C.cx,py-C.cy)<C.R-4){ mapSprite(); const n=raiders.filter(r=>r.mon==='cria_estrela').length;
    if(n<4){ const a=Math.random()*6.283, rr=5+Math.random()*5; const r=spawnAt('cria_estrela',(C.cx+Math.cos(a)*rr)*T,(C.cy+Math.sin(a)*rr)*T,{state:'chase',foe:player}); if(r&&n===0) toast(S.nightEv); } }
  const Bd=F5.bridge; if(Bd&&MONS.bandit&&px>=Bd.xa-3&&px<=Bd.xb+3&&py>=Bd.yb-1&&py<=Bd.yb+3){ if(K.today('emboscada')&&Math.random()<.5){ const fx=(px<Bd.cx?Bd.xb+3:Bd.xa-3);
      let k=0; for(let q=0;q<3;q++){ const r=spawnAt('bandit',(fx+.5)*T,(Bd.yb+(q%2))*T+8,{state:'chase',foe:player}); if(r) k++; } if(k) toast(S.ambush); } } };
// save: nada novo (usa player.lmd do landmarks)
})();
