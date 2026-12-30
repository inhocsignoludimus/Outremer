// =====================================================================
// CÂMERA ISOMÉTRICA (2.5D, estilo UO/Diablo): o mundo é desenhado em losango, com paredes finas,
// árvores, rochas e móveis com volume; os personagens continuam sendo os sprites 2D do jogo.
// Opção "Câmera" nas Opções e no menu Esc (Isométrica / Clássica). Usa js/iso_core.js.
// =====================================================================
(function(){
const C=ISOC, TW=C.TW, TH=C.TH, WH=C.WH, CK=16; // ladrilhos por pedaço de chão
// Lote 5 (relevo): altura do ladrilho (0..3) e deslocamento vertical das figuras; sem js/lote5_relevo.js tudo fica plano
const RV=()=>!!(window.RELEVO&&RELEVO.on), EP=24, ELT=(x,y)=>RV()?RELEVO.elev(x,y):0, EPX=e=>RV()?RELEVO.entPx(e):0;
let camMode; try{ camMode=localStorage.getItem('outremer_cam')||'iso'; }catch(e){ camMode='iso'; } if(camMode==='fp') camMode='iso';
window.isoOn=()=>camMode==='iso' && typeof player!=='undefined' && !!player && !driving;
window.camModeGet=()=>camMode;
window.setCam=function(m){ if(m==='fp') m='iso'; camMode=m; try{ localStorage.setItem('outremer_cam',m); }catch(e){} if(m!=='iso'){ try{ resize(); }catch(e){} } syncCamUI(); };
// ---------- cor final (menos saturação, contraste leve, tom quente) ----------
function grade(r,g,b){ const l=r*.3+g*.59+b*.11; r=l+(r-l)*.82; g=l+(g-l)*.82; b=l+(b-l)*.82;
  return [(r-128)*1.06+133, (g-128)*1.06+129, (b-128)*1.06+122]; }
function gradeCanvas(cv){ try{ const g=cv.getContext('2d'), im=g.getImageData(0,0,cv.width,cv.height), d=im.data;
  for(let k=0;k<d.length;k+=4){ if(!d[k+3]) continue; const c=grade(d[k],d[k+1],d[k+2]); d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; } g.putImageData(im,0,0); }catch(e){} }
const biomeAt=(x,y)=>{ const r=(typeof regions!=='undefined'&&regionId)?regions[regionId[y*W+x]]:null;
  if(typeof DG!=='undefined'&&DG&&inDGT(x,y)) return 'dg'; if(r&&(r.kind==='city'||r.kind==='town')) return 'city'; return (r&&r.biome)||'p'; };
// ---------- pedaços de chão (16x16 ladrilhos), com sombras fixas já pintadas ----------
const MOBILE=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||Math.min(innerWidth,innerHeight)<500;
const FR=MOBILE?2:1;               // chão em meia resolução no celular
const floorCache=new Map(), FLOOR_MAX=MOBILE?28:48; let job=null, frameT0=0;
window.isoFlush=()=>{ floorCache.clear(); job=null; try{ sCache.clear(); }catch(e){} if(typeof layers!=='undefined'){ layers.clear(); itemsCache.clear(); } };
const BUDGET=MOBILE?7:9;           // ms por quadro para montar chão e peças novas
const overBudget=()=>performance.now()-frameT0>BUDGET;
function chunkKey(cu,cv){ return cu*4096+cv; }
// o chão é montado aos poucos (algumas linhas por quadro) para nunca travar o jogo
function jobStart(cu,cv){ const w=CK*TW/FR|0, h=(CK*TH+2)/FR|0, cvs=document.createElement('canvas'); cvs.width=w; cvs.height=h;
  return {cu,cv,w,h,cvs,img:cvs.getContext('2d').createImageData(w,h),row:0}; }
function jobStep(j){ const {w,h,cu,cv}=j, d=j.img.data, U0=cu*CK, V0=cv*CK, ox=CK*TW/2;
  while(j.row<h){ const Y=j.row*FR;
    for(let x0=0;x0<w;x0++){ const X=x0*FR, a=(X-ox)/(TW/2), b=Y/(TH/2), U=(a+b)/2+U0, V=(b-a)/2+V0;
      if(U<U0-.03||V<V0-.03||U>=U0+CK+.03||V>=V0+CK+.03) continue; const x=Math.floor(U), y=Math.floor(V); if(x<0||y<0||x>=W||y>=H) continue;
      let i=y*W+x, t=map[i];
      if(!C.INTERIOR.has(t)&&!C.isWall(t)&&t!==TL.WALK){ const ju=U+(C.vnoise(U*2.3,V*2.3,41)-.5)*.7, jv=V+(C.vnoise(U*2.3,V*2.3,43)-.5)*.7, xx=Math.floor(ju), yy=Math.floor(jv);
        if(xx>=0&&yy>=0&&xx<W&&yy<H){ const t2=map[yy*W+xx]; if(!C.INTERIOR.has(t2)&&!C.isWall(t2)&&t2!==TL.WALK&&t2!==TL.BRIDGE&&t2!==TL.PIER){ t=t2; i=yy*W+xx; } } }
      if(t===TL.WALL||t===TL.WINDOW) t=C.underFloor(x,y);
      const c=grade(...C.floorCol(t,U,V,i,biomeAt(x,y))), k=(j.row*w+x0)*4; d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; d[k+3]=255; }
    j.row++; if((j.row&3)===0&&overBudget()) return false; }
  // terminou: pinta e põe as sombras fixas
  const g=j.cvs.getContext('2d'); g.putImageData(j.img,0,0);
  const S=document.createElement('canvas'); S.width=w; S.height=h; const s2=S.getContext('2d'); s2.fillStyle='#000'; s2.scale(1/FR,1/FR);
  const toS=(U,V)=>[ox+(U-U0-(V-V0))*TW/2, (U-U0+(V-V0))*TH/2];
  const sh=(sx,sy,rx,ry)=>{ s2.beginPath(); s2.ellipse(sx,sy,rx,ry,0,0,7); s2.fill(); };
  const quad=(Ua,Va,Ub,Vb)=>{ const a=toS(Ua,Va), b=toS(Ub,Vb), dx=WH*.62, dy=WH*.2; s2.beginPath(); s2.moveTo(a[0],a[1]); s2.lineTo(b[0],b[1]); s2.lineTo(b[0]+dx,b[1]+dy); s2.lineTo(a[0]+dx,a[1]+dy); s2.closePath(); s2.fill(); };
  const seen=new Set();
  for(let y=V0-3;y<V0+CK+1;y++) for(let x=U0-3;x<U0+CK+1;x++){ if(x<1||y<1||x>=W-1||y>=H-1) continue; const i=y*W+x, t=map[i];
    if(t===TL.ROCK){ const [a,b]=toS(x+.5,y+.5); sh(a+26,b+8,40,16); }
    else if(C.isPanel(t)){ const X=x+.5, Y=y+.5; if(C.isPanel(map[i+1])) quad(X,Y,X+.5,Y); if(C.isPanel(map[i-1])) quad(X-.5,Y,X,Y); if(C.isPanel(map[i+W])) quad(X,Y,X,Y+.5); if(C.isPanel(map[i-W])) quad(X,Y-.5,X,Y); }
    const o=objGrid[i]; if(o&&!seen.has(o)){ seen.add(o); const [a,b]=toS(o.x+(o.w||1)/2,o.y+(o.h||1)/2);
      if(o.type==='tree'||o.type==='olive') sh(a+34,b+8,40,15); else if(o.type==='pine') sh(a+30,b+8,30,11); else if(o.type!=='rug') sh(a+8,b+3,14*(o.w||1),6*(o.h||1)); } }
  if(window.sceneryFloor) try{ sceneryFloor(g,toS,U0,V0,CK,FR); }catch(e){}
  g.save(); g.globalAlpha=.38; if(!MOBILE) g.filter='blur(3px)'; g.drawImage(S,0,0); g.restore();
  floorCache.set(chunkKey(cu,cv),j.cvs); while(floorCache.size>FLOOR_MAX) floorCache.delete(floorCache.keys().next().value);
  return true; }
function getFloor(cu,cv){ const k=chunkKey(cu,cv), c=floorCache.get(k); if(c){ floorCache.delete(k); floorCache.set(k,c); } return c||null; }
function pumpFloor(want){ // want: pedaços em ordem de prioridade
  while(!overBudget()){
    if(!job){ const n=want.find(([cu,cv])=>!floorCache.has(chunkKey(cu,cv))); if(!n) return; job=jobStart(n[0],n[1]); }
    if(jobStep(job)) job=null; } }
// ---------- imagens fixas em cache: paredes, rochas, árvores, móveis ----------
const sCache=new Map(), S_MAX=5000;
function cacheGet(k,make){ let v=sCache.get(k); if(v) return v; if(overBudget()&&!cacheGet.force) return null; v=make(); sCache.set(k,v); if(sCache.size>S_MAX) sCache.delete(sCache.keys().next().value); return v; }
function localToS(ax,ay,U0,V0){ return (U,V)=>[ax+(U-U0-(V-V0))*TW/2, ay+(U-U0+(V-V0))*TH/2]; }
function wallImg(x,y,full){ return cacheGet((full?'W':'w')+(y*W+x),()=>{ const i=y*W+x, t0=map[i], cw=TW+8, ch=WH+TH+10, ax=cw/2, ay=WH+6+TH/2;
  const cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; const g=cv.getContext('2d'), im=g.createImageData(cw,ch), toS=localToS(ax,ay,x+.5,y+.5);
  const M=MATS[mat[i]]||MATS[6], back1=map[i-1], back2=map[i-W], nl=map[i+W], nr=map[i+1];
  const low=!full&&(C.INTERIOR.has(back1)||C.INTERIOR.has(back2))&&!C.INTERIOR.has(nl)&&!C.INTERIOR.has(nr), Hh=low?8:WH, win=t0===TL.WINDOW&&!low;
  const cU1=C.isPanel(map[i+1]), cU0=C.isPanel(map[i-1]), cV1=C.isPanel(map[i+W]), cV0=C.isPanel(map[i-W]), X=x+.5, Y=y+.5;
  if(cV0) C.drawPanel(im,cw,ch,toS,X,Y-.5,false,.5,Hh,M,win,low); if(cU0) C.drawPanel(im,cw,ch,toS,X-.5,Y,true,.5,Hh,M,win,low);
  if(cU1) C.drawPanel(im,cw,ch,toS,X,Y,true,.5,Hh,M,win,low); if(cV1) C.drawPanel(im,cw,ch,toS,X,Y,false,.5,Hh,M,win,low);
  if(!(cU0||cU1||cV0||cV1)) C.drawPanel(im,cw,ch,toS,X-.1,Y,true,.2,Hh,M,false,low);
  g.putImageData(im,0,0); gradeCanvas(cv); return {cv,ax,ay,low}; }); }
function doorImg(x,y,open){ return cacheGet('d'+(y*W+x)+(open?'o':'c'),()=>{ const i=y*W+x, cw=TW+8, ch=WH+TH+10, ax=cw/2, ay=WH+6+TH/2;
  const cv=document.createElement('canvas'); cv.width=cw; cv.height=ch;
  const g=cv.getContext('2d'), im=g.createImageData(cw,ch), toS=localToS(ax,ay,x+.5,y+.5), M={face:'#6a4628',line:'#3a2414',cap:'#4a3018',pat:'planks'};
  const alongU=C.isPanel(map[i-1])||C.isPanel(map[i+1]);
  if(open){ if(alongU) C.drawPanel(im,cw,ch,toS,x+.1,y+.5,false,.8,WH*.8,M,false,false); else C.drawPanel(im,cw,ch,toS,x+.5,y+.1,true,.8,WH*.8,M,false,false); }
  else if(alongU) C.drawPanel(im,cw,ch,toS,x,y+.5,true,1,WH*.8,M,false,false); else C.drawPanel(im,cw,ch,toS,x+.5,y,false,1,WH*.8,M,false,false);
  g.putImageData(im,0,0); gradeCanvas(cv); return {cv,ax,ay}; }); }
function l1Img(k,cx,cy){ const im=LOTE1.img[k], m=LOTE1.meta[k]; const cv=document.createElement('canvas'); cv.width=im.width; cv.height=im.height; cv.getContext('2d').drawImage(im,0,0); gradeCanvas(cv); return {cv,ax:m.ax+cx,ay:m.ay+cy}; }
function rockImg(x,y){ if(window.LOTE1&&LOTE1.ready){ const k=LOTE1.rockKey(biomeAt(x,y),x,y); return cacheGet('R'+k,()=>l1Img(k,0,12)); }
  return cacheGet('r'+(y*W+x),()=>{ const cw=TW*2+20, ch=150, ax=cw/2, ay=ch-TH-6;
  const cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; const g=cv.getContext('2d');
  isoRock(g,localToS(ax,ay,x+.5,y+.5),x,y,biomeAt(x,y),true); gradeCanvas(cv); return {cv,ax,ay}; }); }
function treeImg(o){ if(window.LOTE1&&LOTE1.ready){ const k=LOTE1.natKey(o,biomeAt(o.x,o.y)); if(k&&LOTE1.img[k]) return cacheGet('T'+k,()=>l1Img(k,0,12)); }
  const bio=o.type==='pine'?'n':biomeAt(o.x,o.y), seed=(o.x*7+o.y*13)%40;
  return cacheGet('t'+o.type+bio+seed,()=>{ const cw=150, ch=190, cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; const g=cv.getContext('2d');
    C.drawTree(g,75,184,seed*97+3,bio); gradeCanvas(cv); return {cv,ax:75,ay:184}; }); }
const NOPROP={};
function propImg(o){ if(window.LOTE1&&LOTE1.ready){ const k=LOTE1.natKey(o,biomeAt(o.x,o.y)); if(k&&LOTE1.img[k]) return cacheGet('P'+k,()=>l1Img(k,0,0)); }
  return cacheGet('o'+o.x+','+o.y+o.type,()=>{ const w=o.w||1, h=o.h||1, cw=(w+h)*TW/2+60, ch=(w+h)*TH/2+130, ax=h*TW/2+30, ay=110;
  const cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; const g=cv.getContext('2d');
  const r=isoProp(g,localToS(ax,ay,o.x,o.y),o,biomeAt(o.x,o.y)); if(r!==true) return NOPROP; gradeCanvas(cv); return {cv,ax,ay}; }); }
const ANIM_TYPES=new Set(['campfire','brazier','candle','hearth','moongate','fountain','orb','cauldron','corpse','carcass']);
// ---------- lareira/forja em perspectiva isométrica de verdade, encostada na parede e virada para o cômodo ----------
const WHT=WH/2.6;   // px por quadrado de altura
function hearthSide(o){ const w=o.w||1, h=o.h||1, isW=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(map[y*W+x]===TL.WALL||map[y*W+x]===TL.WINDOW);
  let n=0,s=0,e=0,wv=0; for(let k=0;k<w;k++){ if(isW(o.x+k,o.y-1)) n++; if(isW(o.x+k,o.y+h)) s++; } for(let k=0;k<h;k++){ if(isW(o.x-1,o.y+k)) wv++; if(isW(o.x+w,o.y+k)) e++; }
  const m=Math.max(n,s,e,wv); return m===0?'n':m===n?'n':m===wv?'w':m===s?'s':'e'; }  // lado da PAREDE
function isoHearth(g,o,now){ const forge=o.kind==='forge', w=o.w||1, h=o.h||1, side=hearthSide(o);
  const P=(u,v,z)=>{ const [X,Y]=W2S(u*T,v*T); return [X,Y-z*WHT]; };
  const base=forge?[86,80,74]:[124,116,104], mort=forge?[48,44,40]:[70,64,56];
  const rgb=(c,f)=>`rgb(${c[0]*f|0},${c[1]*f|0},${c[2]*f|0})`;
  // face: origem A, U = vetor horizontal (u,v), altura de z0 a z1; desenha pedras em fiadas
  function face(A,Uv,z0,z1,f){ const q=[P(A[0],A[1],z0),P(A[0]+Uv[0],A[1]+Uv[1],z0),P(A[0]+Uv[0],A[1]+Uv[1],z1),P(A[0],A[1],z1)];
    g.fillStyle=rgb(base,f); g.beginPath(); g.moveTo(...q[0]); for(const p of q.slice(1)) g.lineTo(...p); g.closePath(); g.fill();
    g.strokeStyle=rgb(mort,f); g.lineWidth=1; const L=Math.hypot(Uv[0],Uv[1]), rows=Math.max(1,Math.round((z1-z0)/.2));
    for(let r=1;r<rows;r++){ const z=z0+(z1-z0)*r/rows, a=P(A[0],A[1],z), b=P(A[0]+Uv[0],A[1]+Uv[1],z); g.beginPath(); g.moveTo(a[0]+.5,a[1]+.5); g.lineTo(b[0]+.5,b[1]+.5); g.stroke(); }
    for(let r=0;r<rows;r++){ const za=z0+(z1-z0)*r/rows, zb=z0+(z1-z0)*(r+1)/rows, cols=Math.max(1,Math.round(L/.3)); for(let c=0;c<cols;c++){ const t=(c+(r%2?.5:0))/cols; if(t<=0||t>=1) continue;
      const a=P(A[0]+Uv[0]*t,A[1]+Uv[1]*t,za), b=P(A[0]+Uv[0]*t,A[1]+Uv[1]*t,zb); g.beginPath(); g.moveTo(a[0]+.5,a[1]); g.lineTo(b[0]+.5,b[1]); g.stroke(); } }
    // luz de cima (aresta superior clara)
    const t0=P(A[0],A[1],z1), t1=P(A[0]+Uv[0],A[1]+Uv[1],z1); g.strokeStyle=rgb(base,Math.min(1.35,f*1.3)); g.beginPath(); g.moveTo(t0[0],t0[1]+.5); g.lineTo(t1[0],t1[1]+.5); g.stroke(); }
  function top(x0,y0,x1,y1,z,f){ const q=[P(x0,y0,z),P(x1,y0,z),P(x1,y1,z),P(x0,y1,z)]; g.fillStyle=rgb(base,f); g.beginPath(); g.moveTo(...q[0]); for(const p of q.slice(1)) g.lineTo(...p); g.closePath(); g.fill(); }
  function box(x0,y0,x1,y1,z0,z1){ face([x0,y1],[x1-x0,0],z0,z1,.86); face([x1,y1],[0,y0-y1],z0,z1,.68); top(x0,y0,x1,y1,z1,1.08); }
  // abertura com fogo numa face visível (sul = +y, leste = +x)
  function opening(A,Uv,wid,hgt){ const c=.5, pts=[]; const at=(t,z)=>P(A[0]+Uv[0]*t,A[1]+Uv[1]*t,z);
    const t0=c-wid/2, t1=c+wid/2; pts.push(at(t0,0)); for(let k=0;k<=8;k++){ const an=Math.PI*k/8, t=c-Math.cos(an)*wid/2, z=hgt*.72+Math.sin(an)*hgt*.28; pts.push(at(t,z)); } pts.push(at(t1,0));
    g.fillStyle='#140c08'; g.beginPath(); g.moveTo(...pts[0]); for(const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fill();
    g.save(); g.clip(); const fr=Math.floor(now/110);
    for(let i=0;i<10;i++){ const t=t0+wid*(i+.5)/10, hh=hgt*(.25+.55*C_h(i,fr)), a=at(t-wid*.06,.02), b=at(t+wid*.06,.02), tp=at(t,hh);
      g.fillStyle=['#b8361f','#e0552a','#ffa340','#ffe08a'][i%4]; g.beginPath(); g.moveTo(...a); g.lineTo(...tp); g.lineTo(...b); g.closePath(); g.fill(); }
    const l0=at(t0+wid*.1,.03), l1=at(t1-wid*.1,.03); g.strokeStyle='#4a2e18'; g.lineWidth=3; g.beginPath(); g.moveTo(...l0); g.lineTo(...l1); g.stroke(); g.restore();
    // brilho no chão em frente
    const fc=at(c,0); g.save(); g.globalCompositeOperation='lighter'; const gr=g.createRadialGradient(fc[0],fc[1]+6,1,fc[0],fc[1]+6,26+6*Math.sin(now/180)); gr.addColorStop(0,'rgba(255,140,50,.35)'); gr.addColorStop(1,'rgba(255,140,50,0)'); g.fillStyle=gr; g.fillRect(fc[0]-34,fc[1]-24,68,56); g.restore(); }
  const X0=o.x, Y0=o.y, X1=o.x+w, Y1=o.y+h, hb=forge?1.05:1.15, dep=forge?.9*Math.min(w,h):.62, mantle=.12;
  // corpo encostado na parede
  let bx0=X0+.04, by0=Y0+.04, bx1=X1-.04, by1=Y1-.04;
  if(side==='n') by1=Y0+dep; if(side==='s') by0=Y1-dep; if(side==='w') bx1=X0+dep; if(side==='e') bx0=X1-dep;
  if(side==='n'){ bx0=X0+.04; bx1=X1-.04; by0=Y0; } if(side==='s'){ by1=Y1; } if(side==='w'){ bx0=X0; } if(side==='e'){ bx1=X1; }
  // chaminé (mais estreita, colada na parede, até o alto da parede)
  const cw=(side==='n'||side==='s'?(bx1-bx0):(by1-by0))*.55, cd=dep*.5;
  let cx0,cy0,cx1,cy1; if(side==='n'||side==='s'){ const m=(bx0+bx1)/2; cx0=m-cw/2; cx1=m+cw/2; cy0=side==='n'?by0:by1-cd; cy1=side==='n'?by0+cd:by1; } else { const m=(by0+by1)/2; cy0=m-cw/2; cy1=m+cw/2; cx0=side==='w'?bx0:bx1-cd; cx1=side==='w'?bx0+cd:bx1; }
  const back=side==='n'||side==='w';   // chaminé atrás do corpo (desenha antes) ou na frente (depois)
  if(back) box(cx0,cy0,cx1,cy1,hb,2.6);
  box(bx0,by0,bx1,by1,0,hb);
  box(bx0-.04,by0-.04,bx1+.04,by1+.04,hb,hb+mantle);   // prateleira de pedra
  if(side==='n') opening([bx0,by1],[bx1-bx0,0],forge?.62:.56,hb*.62);
  if(side==='w') opening([bx1,by1],[0,by0-by1],forge?.62:.56,hb*.62);
  // forja: brasas acesas em cima da bancada de pedra
  if(forge){ const z=hb+mantle, ix0=bx0+.12, iy0=by0+.12, ix1=bx1-.12, iy1=by1-.12; const q=[P(ix0,iy0,z),P(ix1,iy0,z),P(ix1,iy1,z),P(ix0,iy1,z)];
    g.fillStyle='#2a1c16'; g.beginPath(); g.moveTo(...q[0]); for(const p of q.slice(1)) g.lineTo(...p); g.closePath(); g.fill();
    const fr=Math.floor(now/160); for(let i=0;i<46;i++){ const u=ix0+(ix1-ix0)*C_h(i,1), v=iy0+(iy1-iy0)*C_h(i,2), b=C_h(i,fr); const pp=P(u,v,z); g.fillStyle=b>.66?'#ffd27a':b>.33?'#ff7a2a':'#a8341c'; g.fillRect(pp[0]|0,pp[1]|0,2,1); }
    const c=P((ix0+ix1)/2,(iy0+iy1)/2,z); g.save(); g.globalCompositeOperation='lighter'; const gr=g.createRadialGradient(c[0],c[1],1,c[0],c[1],30); gr.addColorStop(0,'rgba(255,120,40,.4)'); gr.addColorStop(1,'rgba(255,120,40,0)'); g.fillStyle=gr; g.fillRect(c[0]-30,c[1]-30,60,60); g.restore(); }
  if(forge&&back){ const a=P(bx1,by1,.0); g.fillStyle='#5a3e28'; g.fillRect(a[0]+2,a[1]-14,4,12); }   // fole/cabo
}
const C_h=(i,f)=>{ const x=Math.sin(i*127.1+f*311.7)*43758.5453; return x-Math.floor(x); };
// ---------- render ----------
let isoZ=1, isoOX=0, isoOY=0, vig=null;
// celular: câmera mais perto (menos mundo na tela = personagem maior e jogo mais leve);
// se ainda ficar lento, aproxima mais um pouco sozinho (até um limite)
let mobView=300, fAcc=0, fN=0, fLast=0;
function adapt(now){ if(!MOBILE) return; if(fLast){ const dt=now-fLast; if(dt<250){ fAcc+=dt; fN++; } } fLast=now;
  if(fN>=90){ const avg=fAcc/fN; fAcc=0; fN=0; if(avg>42&&mobView>230){ mobView=Math.max(230,mobView-25); floorCache.size>FLOOR_MAX&&0; } } }
function isoSize(){ const Wc=Math.round((parseFloat(canvas.style.width)||innerWidth)*dpr), Hc=Math.round((parseFloat(canvas.style.height)||innerHeight)*dpr);
  const ZV=window.ISO_ZOOM||'normal', zk=ZV==='near'?1.3:ZV==='far'?0.85:1; isoZ=Math.max(1,Math.min(Wc,Hc)/(MOBILE?mobView/zk:620/zk)); if(!MOBILE) isoZ=Math.max(1,Math.round(isoZ*4)/4); if(RV()) isoZ*=RELEVO.zoomK(); const bw=Math.ceil(Wc/isoZ), bh=Math.ceil(Hc/isoZ);
  // no celular a tela do jogo fica do tamanho do buffer e o navegador amplia (bem mais leve que redesenhar em 2400 px)
  const cw=MOBILE?bw:Wc, chh=MOBILE?bh:Hc; if(canvas.width!==cw||canvas.height!==chh){ canvas.width=cw; canvas.height=chh; }
  if(buf.width!==bw||buf.height!==bh){ buf.width=bw; buf.height=bh; if(typeof lcv!=='undefined'){ lcv.width=bw; lcv.height=bh; } } return [bw,bh]; }
const W2S=(wx,wy)=>[isoOX+(wx-wy)/T*TW/2, isoOY+(wx+wy)/T*TH/2];
window.isoWorldToScreen=W2S;
const SCL=2; // escala dos sprites 2D dos personagens
// pose pela direção NA TELA (os sprites têm 4 poses: frente, costas, esquerda, direita).
// wv já aplica a proporção 2:1 do iso ((dx+dy)*.5); ay não pode ser |sy|*2 — isso punha as diagonais dos eixos do mundo (uns 27° na tela) em empate e a histerese mantinha a pose antiga (cavalo andando de costas / moonwalk).
const faceMem=new WeakMap();
function pickFace(sx,sy,prev){ const ax=Math.abs(sx), ay=Math.abs(sy); if(ax>ay*1.12) return sx>0?'right':'left'; if(ay>ax*1.12) return sy>0?'down':'up'; return prev||(ax>=ay?(sx>0?'right':'left'):(sy>0?'down':'up')); }
const wv=(dx,dy)=>[dx-dy,(dx+dy)*.5];
function screenFace(e,k){ let st=faceMem.get(e); if(!st){ st={x:e.x,y:e.y,f:null,t:0}; faceMem.set(e,st); }
  const dx=e.x-st.x, dy=e.y-st.y; st.x=e.x; st.y=e.y;
  if(k==='a'){ if(Math.abs(dx-dy)>.15) st.f=(dx-dy)>0?1:-1; return st.f||e.face; }
  if(Math.hypot(dx,dy)>.25){ const [sx,sy]=wv(dx,dy); st.f=pickFace(sx,sy,st.f); st.t=0; return st.f; }
  // parado: atacando/mirando olha para o alvo; senão mantém a última pose da tela
  if(k==='p' && (player.swing||player.atkCd>0)){ const [sx,sy]=wv(Math.cos(player.aimAng),Math.sin(player.aimAng)); st.f=pickFace(sx,sy,st.f); return st.f; }
  if(k==='r' && Math.hypot(player.x-e.x,player.y-e.y)<3*T){ const [sx,sy]=wv(player.x-e.x,player.y-e.y); st.f=pickFace(sx,sy,st.f); return st.f; }
  if(!st.f){ const v={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]}[e.face]; if(v){ const [sx,sy]=wv(v[0],v[1]); st.f=pickFace(sx,sy,null); } }
  return st.f||e.face; }
// ---------- camadas assadas por pedaço ----------
const LPX=100, LPT=290, LPB=40, layers=new Map(), itemsCache=new Map(), LAYER_MAX=MOBILE?16:30;
const BAKE_TREE=new Set(['tree','pine','olive']);
function chunkItems(cu,cv){ const k=chunkKey(cu,cv); let r=itemsCache.get(k); if(r) return r; r={stat:[],dyn:[]};
  for(let y=cv*CK;y<cv*CK+CK;y++) for(let x=cu*CK;x<cu*CK+CK;x++){ if(x<0||y<0||x>=W||y>=H) continue; const i=y*W+x, t=map[i], s0=r.stat.length, d0=r.dyn.length;
    if(t===TL.WALL||t===TL.WINDOW||t===TL.ROCK) r.stat.push({k:'w',x,y,d:x+y+1.95,rock:t===TL.ROCK});
    else if(t===TL.FENCE) r.stat.push({k:'f',x,y,d:x+y+1.9});
    if(doors.has(i)) r.dyn.push({k:'door',x,y,d:x+y+1.95});
    const o=objGrid[i]; if(o&&o.x===x&&o.y===y&&!o.lm){ const d=o.type==='rug'?-1e9:o.x+(o.w||1)+o.y+(o.h||1)-.6;
      if(BAKE_TREE.has(o.type)) r.stat.push({k:'t',o,d,tree:true}); else if(!ANIM_TYPES.has(o.type)&&isoHasProp(o.type)) r.stat.push({k:'o',o,d}); else r.dyn.push({k:'sprite',o,d}); }
    const ev=ELT(x,y); if(ev!==0){ for(let q=s0;q<r.stat.length;q++) r.stat[q].ev=ev; for(let q=d0;q<r.dyn.length;q++) r.dyn[q].ev=ev; } if(RV()&&RELEVO.piece(x,y)) r.stat.push({k:'e',x,y,d:x+y+.01,ev}); }
  r.stat.sort((a,b)=>a.d-b.d); itemsCache.set(k,r); return r; }
// imagem + posição na tela (em coordenadas do buffer) de uma peça fixa
function staticImg(it){ let im, X, Y;
  if(it.k==='w'){ im=it.rock?rockImg(it.x,it.y):wallImg(it.x,it.y); [X,Y]=W2S((it.x+.5)*T,(it.y+.5)*T); }
  else if(it.k==='t'){ im=treeImg(it.o); [X,Y]=W2S((it.o.x+.5)*T,(it.o.y+.5)*T); }
  else if(it.k==='o'){ im=propImg(it.o); if(im===NOPROP) return null; [X,Y]=W2S(it.o.x*T,it.o.y*T); }
  else if(it.k==='f'){ im=fenceImg(); [X,Y]=W2S((it.x+.5)*T,(it.y+.5)*T); }
  if(!im) return null; Y-=(it.ev||0)*EP; return {cv:im.cv,x:X-im.ax,y:Y-im.ay,w:im.cv.width,h:im.cv.height,low:!!im.low,tree:!!it.tree}; }
// ---------- telhados: de fora a casa fica fechada; o corte só aparece quando o herói entra ----------
const roofA=new Map(); let roofT=0, roofMk=0;
const hexRGB=h=>{ h=(h||'#7a4a32').replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return [n>>16&255,n>>8&255,n&255]; };
const rgbS=(c,k)=>`rgb(${Math.max(0,Math.min(255,c[0]*k))|0},${Math.max(0,Math.min(255,c[1]*k))|0},${Math.max(0,Math.min(255,c[2]*k))|0})`;
function frontWalls(b){ if(b._fw) return b._fw; const L=[]; for(let y=b.y;y<b.y+b.h;y++) for(let x=b.x;x<b.x+b.w;x++){ if(x!==b.x+b.w-1&&y!==b.y+b.h-1) continue; const t=map[y*W+x]; if(t===TL.WALL||t===TL.WINDOW) L.push([x,y]); }
  L.sort((p,q)=>p[0]+p[1]-q[0]-q[1]); return b._fw=L; }
function roofPoly(g,pts,fill){ g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(let k=1;k<pts.length;k++) g.lineTo(pts[k][0],pts[k][1]); g.closePath(); g.fillStyle=fill; g.fill(); }
function shingles(g,pts,a0,a1,b0,b1,n,col){ // linhas de telha paralelas ao beiral (a0→a1 é o beiral, b0→b1 a cumeeira)
  g.save(); g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(let k=1;k<pts.length;k++) g.lineTo(pts[k][0],pts[k][1]); g.closePath(); g.clip();
  g.strokeStyle=col; g.lineWidth=1; for(let k=1;k<n;k++){ const t=k/n, x0=a0[0]+(b0[0]-a0[0])*t, y0=a0[1]+(b0[1]-a0[1])*t, x1=a1[0]+(b1[0]-a1[0])*t, y1=a1[1]+(b1[1]-a1[1])*t;
    g.beginPath(); g.moveTo(x0,y0+.5); g.lineTo(x1,y1+.5); g.stroke();
    const seg=Math.hypot(x1-x0,y1-y0), m=Math.max(2,Math.floor(seg/7)); for(let j=0;j<m;j++){ const u=(j+(k%2?.5:0))/m; const px=x0+(x1-x0)*u, py=y0+(y1-y0)*u; g.beginPath(); g.moveTo(px,py); g.lineTo(px+(b0[0]-a0[0])/n*.9,py+(b0[1]-a0[1])/n*.9); g.stroke(); } }
  g.restore(); }
function drawRoof(g,b,P,z0){ const o=.25, c=hexRGB(b.roof), x0=b.x-o, x1=b.x+b.w+o, y0=b.y-o, y1=b.y+b.h+o;
  const M=MATS[b.mat]||MATS[6], wall=rgbS(hexRGB(M&&M.face||'#8a7a62'),.72);
  if(b.flat||b.levant||b.dome){ const top=[P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0)]; const sc=hexRGB(b.roof||'#5a5650');
    roofPoly(g,top,rgbS(sc,.92)); shingles(g,top,top[3],top[2],top[0],top[1],Math.max(3,Math.round(b.h*1.2)),rgbS(sc,.8));
    const pz=6; roofPoly(g,[P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z0+pz),P(x0,y1,z0+pz)],rgbS(sc,.78)); roofPoly(g,[P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z0+pz),P(x1,y0,z0+pz)],rgbS(sc,.66));
    roofPoly(g,[P(x0,y0,z0),P(x1,y0,z0),P(x1,y0,z0+pz),P(x0,y0,z0+pz)],rgbS(sc,.86)); roofPoly(g,[P(x0,y0,z0),P(x0,y1,z0),P(x0,y1,z0+pz),P(x0,y0,z0+pz)],rgbS(sc,.9));
    g.fillStyle=rgbS(sc,.7); for(let u=x0+.4;u<x1-.2;u+=1.1){ const a=P(u,y1,z0+pz), q=P(u+.5,y1,z0+pz); g.fillRect(Math.min(a[0],q[0]),Math.min(a[1],q[1])-4,Math.abs(q[0]-a[0])+1,4+Math.abs(q[1]-a[1])); }
    if(b.dome){ const cx=(b.x+b.w/2), cy=(b.y+b.h/2), C0=P(cx,cy,z0), R=Math.min(b.w,b.h)*TW*.18; g.fillStyle=rgbS(sc,.95); g.beginPath(); g.ellipse(C0[0],C0[1]-R*.35,R,R*.95,0,Math.PI,0); g.fill(); g.fillStyle=rgbS(sc,.75); g.fillRect(C0[0]-R,C0[1]-R*.35,2*R,3); }
    return; }
  const rh=Math.max(16,Math.min(74,Math.min(b.w,b.h)*TH*.62)), n=Math.max(3,Math.round(Math.min(b.w,b.h)*1.15));
  if(b.w>=b.h){ const ym=b.y+b.h/2, R0=P(x0,ym,z0+rh), R1=P(x1,ym,z0+rh), A=P(x0,y0,z0), B=P(x1,y0,z0), C2=P(x1,y1,z0), D=P(x0,y1,z0);
    const back=[A,B,R1,R0], front=[D,C2,R1,R0], gable=[B,C2,R1];
    roofPoly(g,back,rgbS(c,.78)); shingles(g,back,A,B,R0,R1,n,rgbS(c,.6));
    roofPoly(g,gable,wall); g.strokeStyle='rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(B[0],B[1]); g.lineTo(R1[0],R1[1]); g.lineTo(C2[0],C2[1]); g.stroke();
    roofPoly(g,front,rgbS(c,1)); shingles(g,front,D,C2,R0,R1,n,rgbS(c,.72));
    g.strokeStyle=rgbS(c,.5); g.lineWidth=2; g.beginPath(); g.moveTo(R0[0],R0[1]); g.lineTo(R1[0],R1[1]); g.stroke(); g.lineWidth=1;
    g.strokeStyle=rgbS(c,.45); g.beginPath(); g.moveTo(D[0],D[1]); g.lineTo(C2[0],C2[1]); g.stroke(); }
  else { const xm=b.x+b.w/2, R0=P(xm,y0,z0+rh), R1=P(xm,y1,z0+rh), A=P(x0,y0,z0), B=P(x1,y0,z0), C2=P(x1,y1,z0), D=P(x0,y1,z0);
    const west=[A,D,R1,R0], east=[B,C2,R1,R0], gable=[D,C2,R1];
    roofPoly(g,west,rgbS(c,.86)); shingles(g,west,A,D,R0,R1,n,rgbS(c,.66));
    roofPoly(g,east,rgbS(c,.7)); shingles(g,east,B,C2,R0,R1,n,rgbS(c,.55));
    roofPoly(g,gable,wall); g.strokeStyle='rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(D[0],D[1]); g.lineTo(R1[0],R1[1]); g.lineTo(C2[0],C2[1]); g.stroke();
    g.strokeStyle=rgbS(c,.5); g.lineWidth=2; g.beginPath(); g.moveTo(R0[0],R0[1]); g.lineTo(R1[0],R1[1]); g.stroke(); g.lineWidth=1; } }
function roofPass(g,now,F){ if(!window.ISO_ROOFS_ON&&window.ISO_ROOFS_ON!==undefined) return; if(typeof buildings==='undefined'||!buildings) return;
  const dt=Math.min(.1,Math.max(0,(now-(roofT||now))/1000)); roofT=now; roofMk=0;
  const pu=player.x/T, pv=player.y/T, [PX,PY0]=W2S(player.x,player.y), PY=PY0-EPX(player), vis=[];
  for(const b of buildings){ if(!b||b.x+b.w<F.U0-2||b.x>F.U1+2||b.y+b.h<F.V0-2||b.y>F.V1+2) continue; vis.push(b); }
  vis.sort((p,q)=>(p.x+p.w+p.y+p.h)-(q.x+q.w+q.y+q.h));
  for(const b of vis){ try{ roofOne(g,now,F,b,dt,pu,pv,PX,PY); }catch(e){ if(!window._roofErr){ window._roofErr=String(e&&e.stack||e); } } } }
function roofOne(g,now,F,b,dt,pu,pv,PX,PY){ { const inside=player.inB===b.id||(pu>=b.x&&pu<b.x+b.w&&pv>=b.y&&pv<b.y+b.h);
    let a=roofA.has(b.id)?roofA.get(b.id):(inside?0:1); a+=((inside?0:1)-a)*Math.min(1,dt*8); roofA.set(b.id,a); if(a<.03) return;
    const ev=ELT(Math.floor(b.x+b.w/2),Math.floor(b.y+b.h/2)), z0=WH-1+ev*EP, P=(u,v,z)=>{ const r=W2S(u*T,v*T); return [r[0],r[1]-z]; };
    const xs=[P(b.x,b.y,0),P(b.x+b.w,b.y,0),P(b.x+b.w,b.y+b.h,0),P(b.x,b.y+b.h,0)], top=Math.min(...xs.map(q=>q[1]))-z0-80, L=Math.min(...xs.map(q=>q[0]))-10, R=Math.max(...xs.map(q=>q[0]))+10, Bt=Math.max(...xs.map(q=>q[1]))+4;
    if(R<0||L>F.bw||Bt<0||top>F.bh) return;
    const behind=!inside&&pu<b.x+b.w+.3&&pv<b.y+b.h+.3&&PX>L&&PX<R&&PY>top&&PY-20<Bt;
    g.globalAlpha=a*(behind?.35:1);
    for(const [x,y] of frontWalls(b)){ let im=sCache.get('W'+(y*W+x)); if(!im&&roofMk<10){ roofMk++; cacheGet.force=true; try{ im=wallImg(x,y,true); }finally{ cacheGet.force=false; } } if(!im){ const lo=wallImg(x,y); if(lo){ const [X,Y]=W2S((x+.5)*T,(y+.5)*T); g.drawImage(lo.cv,X-lo.ax,Y-lo.ay-ev*EP); } continue; } const [X,Y]=W2S((x+.5)*T,(y+.5)*T); g.drawImage(im.cv,X-im.ax,Y-im.ay-ev*EP); }
    if(!b._rc||b._rcEv!==ev){ const base=W2S(b.x*T,b.y*T), pad=40, Q=(u,v,z)=>{ const r=P(u,v,z); return [r[0]-base[0]+cw2, r[1]-base[1]+ch2]; };
      const xsR=[P(b.x-.3,b.y-.3,0),P(b.x+b.w+.3,b.y-.3,0),P(b.x+b.w+.3,b.y+b.h+.3,0),P(b.x-.3,b.y+b.h+.3,0)], minX=Math.min(...xsR.map(q=>q[0]))-pad, maxX=Math.max(...xsR.map(q=>q[0]))+pad, minY=Math.min(...xsR.map(q=>q[1]))-z0-90, maxY=Math.max(...xsR.map(q=>q[1]))-z0+pad;
      var cw2=base[0]-minX, ch2=base[1]-minY; const cv=document.createElement('canvas'); cv.width=Math.ceil(maxX-minX); cv.height=Math.ceil(maxY-minY);
      drawRoof(cv.getContext('2d'),b,Q,z0); b._rc=cv; b._rcO=[cw2,ch2]; b._rcEv=ev; }
    { const base=W2S(b.x*T,b.y*T); g.drawImage(b._rc,Math.round(base[0]-b._rcO[0]),Math.round(base[1]-b._rcO[1])); } g.globalAlpha=1;
    // o que está na frente da casa volta para cima do telhado
    const front=(tx,ty)=>tx>=b.x+b.w||ty>=b.y+b.h, over=(x,y,w,h)=>x<R&&x+w>L&&y<Bt&&y+h>top;
    for(const [Lr,sx,sy] of F.layersDrawn) for(const r of Lr.items){ if(r.tx==null||!front(r.tx,r.ty)) continue; const rx=sx-LPX+r.x, ry=sy-LPT+r.y; if(!over(rx,ry,r.w,r.h)) continue;
      if(r.piece){ try{ RELEVO.drawPiece(g,r.piece,(U,V)=>W2S(U*T,V*T)); }catch(e){} continue; } g.drawImage(r.cv,rx,ry); }
    for(const it of F.dyn){ const tx=it.o?it.o.x:it.x, ty=it.o?it.o.y:it.y; if(tx==null||!front(tx,ty)) continue;
      if(it.k==='door'){ const dr=doors.get(it.y*W+it.x); if(!dr) continue; const im=doorImg(it.x,it.y,!!dr.open); if(!im) continue; const [X,Y]=W2S((it.x+.5)*T,(it.y+.5)*T); if(over(X-im.ax,Y-im.ay,im.cv.width,im.cv.height)) g.drawImage(im.cv,X-im.ax,Y-im.ay); continue; }
      if(it.k==='sprite'){ const o=it.o, w=o.w||1, h=o.h||1, [X,Y1]=W2S((o.x+w/2)*T,(o.y+h)*T), Y=Y1-(it.ev||0)*EP; if(!over(X-40,Y-80,80,90)) continue; g.save(); g.translate(Math.round(X-w*8*SCL),Math.round(Y-h*16*SCL)); g.scale(SCL,SCL); try{ drawObj(g,o,0,0,now); }catch(e){} g.restore(); continue; }
      if(it.k==='w'||it.k==='f'||it.k==='t'||it.k==='o'){ const r=staticImg(it); if(r&&over(r.x,r.y,r.w,r.h)) g.drawImage(r.cv,r.x,r.y); } }
    for(const e of F.ents){ const eu=e.e.x/T, evv=e.e.y/T; if(!front(eu,evv)) continue; const [X,Y]=W2S(e.e.x,e.e.y); if(!over(X-20,Y-70,40,76)) continue; F.drawEnt(e); } } }
// ladrilho do chão já montado (para o topo dos platôs)
window.isoFloorTile=(x,y)=>{ const cu=Math.floor(x/CK), cv=Math.floor(y/CK), f=floorCache.get(chunkKey(cu,cv)); if(!f) return null; const U0=cu*CK, V0=cv*CK;
  return {cv:f, x:(CK*TW/2+(x-U0-(y-V0))*TW/2-TW/2)/FR, y:((x-U0+y-V0)*TH/2)/FR, FR}; };
const hits=(r,PX,PY)=>PX>r.x+(r.tree?28:0)-18&&PX<r.x+r.w-(r.tree?28:0)+18&&PY-10>r.y&&PY-50<r.y+r.h-(r.tree?10:TH);
let fenceCv=null; function fenceImg(){ if(fenceCv) return fenceCv; const cv=document.createElement('canvas'); cv.width=40; cv.height=34; const g=cv.getContext('2d');
  g.fillStyle='#4a3420'; for(const dx of [-14,0,14]) g.fillRect(20+dx-2,4,4,26); g.fillStyle='#5e4228'; g.fillRect(2,8,36,4); g.fillRect(2,18,36,4); fenceCv={cv,ax:20,ay:30}; return fenceCv; }
// monta a camada aos poucos, dentro do orçamento do quadro
function getLayer(cu,cv){ const k=chunkKey(cu,cv); let L=layers.get(k);
  if(L&&L.done){ layers.delete(k); layers.set(k,L); return L; }
  if(!floorCache.has(k)) return null;
  if(!L){ if(overBudget()) return null; const c=document.createElement('canvas'); c.width=CK*TW+2*LPX; c.height=CK*TH+LPT+LPB; L={cv:c,g:c.getContext('2d'),idx:0,items:[],done:false}; layers.set(k,L); }
  const st=chunkItems(cu,cv).stat, ox=isoOX, oy=isoOY;
  // posição da camada na tela agora: origem do pedaço
  const sx=isoOX+(cu*CK-cv*CK)*TW/2-CK*TW/2, sy=isoOY+(cu*CK+cv*CK)*TH/2;
  while(L.idx<st.length){ if(overBudget()) return L; if(st[L.idx].k==='e'){ const it=st[L.idx], toL=(U,V)=>[LPX+(U-cu*CK-(V-cv*CK))*TW/2+CK*TW/2, LPT+(U-cu*CK+V-cv*CK)*TH/2];
      const rr=RV()?RELEVO.drawPiece(L.g,it,toL):null; if(rr) L.items.push({x:rr.x,y:rr.y,w:rr.w,h:rr.h,d:it.d,ev:it.ev,piece:it,cu,cv}); L.idx++; continue; }
    const r=staticImg(st[L.idx]); if(!r){ if(overBudget()) return L; L.idx++; continue; }
    const rx=r.x-sx+LPX, ry=r.y-sy+LPT; L.g.drawImage(r.cv,rx,ry); { const q=st[L.idx]; L.items.push({cv:r.cv,x:rx,y:ry,w:r.w,h:r.h,d:q.d,low:r.low,tree:r.tree,tx:q.o?q.o.x:q.x,ty:q.o?q.o.y:q.y}); } L.idx++; }
  L.done=true; L.g=null; while(layers.size>LAYER_MAX) layers.delete(layers.keys().next().value); return L; }
function isoRenderFrame(now){
  frameT0=performance.now(); adapt(frameT0); const [bw,bh]=isoSize(), g=bctx;
  const px=player.x, py=player.y-6;
  const pev=EPX(player); isoOX=Math.round(bw/2-(px-py)/T*TW/2); isoOY=Math.round(bh/2-(px+py)/T*TH/2+20+pev);
  if(shake>0&&OPTS.shake){ isoOX+=Math.round((Math.random()-.5)*shake*2); isoOY+=Math.round((Math.random()-.5)*shake*2); }
  viewX=player.x-bw/3; viewY=player.y-bh/3;
  g.imageSmoothingEnabled=false; g.setTransform(1,0,0,1,0,0); g.fillStyle='#050404'; g.fillRect(0,0,bw,bh);
  // faixa de U,V visível
  const inv=(X,Y)=>{ const a=(X-isoOX)/(TW/2), b=(Y-isoOY)/(TH/2); return [(a+b)/2,(b-a)/2]; };
  const cs=[inv(0,0),inv(bw,0),inv(0,bh+160),inv(bw,bh+160)];
  const U0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[0])))-2), U1=Math.min(W-1,Math.ceil(Math.max(...cs.map(c=>c[0])))+2);
  const V0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[1])))-2), V1=Math.min(H-1,Math.ceil(Math.max(...cs.map(c=>c[1])))+2);
  // chão: primeiro os pedaços perto do jogador
  const ch=[]; for(let cv=Math.floor(V0/CK);cv<=Math.floor(V1/CK);cv++) for(let cu=Math.floor(U0/CK);cu<=Math.floor(U1/CK);cu++) ch.push([cu,cv]);
  const pu=player.x/T/CK, pv=player.y/T/CK; ch.sort((a,b)=>Math.hypot(a[0]+.5-pu,a[1]+.5-pv)-Math.hypot(b[0]+.5-pu,b[1]+.5-pv));
  const want=[];
  for(const [cu,cv] of ch){ const sx=isoOX+(cu*CK-cv*CK)*TW/2-CK*TW/2, sy=isoOY+(cu*CK+cv*CK)*TH/2;
    if(sx>bw||sx+CK*TW<0||sy>bh||sy+CK*TH<0) continue; want.push([cu,cv]); const f=getFloor(cu,cv); if(f) g.drawImage(f,sx,sy,CK*TW,CK*TH+2); }
  // vizinhos de fora da tela entram na fila depois (pré-carregamento)
  const pcu=Math.floor(pu), pcv=Math.floor(pv); for(let dv=-2;dv<=2;dv++) for(let du=-2;du<=2;du++) want.push([pcu+du,pcv+dv]);
  pumpFloor(want); if(RV()) try{ RELEVO.ground(g,W2S,now,bw,bh); }catch(e){} frameT0-=BUDGET*.6;
  const DW=(window.DAWN&&DAWN.on)?DAWN:null; if(DW) try{ DW.begin(now,W2S,EPX,bw,bh); DW.ground(g); }catch(e){} if(!window._gcv) window._gcv=document.createElement('canvas'); const GCV=window._gcv; if(GCV.width!==g.canvas.width||GCV.height!==g.canvas.height){ GCV.width=g.canvas.width; GCV.height=g.canvas.height; } { const gg=GCV.getContext('2d'); gg.setTransform(1,0,0,1,0,0); gg.clearRect(0,0,GCV.width,GCV.height); gg.drawImage(g.canvas,0,0); } // lote6: chão (runas, poeira, campos) // o resto do orçamento fica para as peças novas
  // ---- o que fica em pé ----
  // peças fixas (paredes, rochas, árvores, móveis 3D, cercas) são "assadas" numa camada por pedaço:
  // poucas imagens por quadro. Portas, objetos animados e personagens são desenhados à parte.
  const dep=(u,v)=>u+v, dyn=[], layersDrawn=[];
  const visible=(U,V,up)=>{ const X=isoOX+(U-V)*TW/2, Y=isoOY+(U+V)*TH/2; return X>-120&&X<bw+120&&Y>-30&&Y<bh+(up||200); };
  const vch=[]; for(let cv=Math.floor(V0/CK);cv<=Math.floor(V1/CK);cv++) for(let cu=Math.floor(U0/CK);cu<=Math.floor(U1/CK);cu++){
    const sx=isoOX+(cu*CK-cv*CK)*TW/2-CK*TW/2, sy=isoOY+(cu*CK+cv*CK)*TH/2;
    if(sx>bw+LPX||sx+CK*TW+LPX<0||sy-LPT>bh||sy+CK*TH+LPB<0) continue; vch.push([cu,cv,sx,sy]); }
  vch.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])||a[0]-b[0]);
  for(const [cu,cv,sx,sy] of vch){ const L=getLayer(cu,cv);
    if(L&&L.done){ g.drawImage(L.cv,sx-LPX,sy-LPT); layersDrawn.push([L,sx,sy]); }
    else for(const it of chunkItems(cu,cv).stat) dyn.push(it);
    for(const it of chunkItems(cu,cv).dyn) dyn.push(it); }
  if(window.lmIsoItems) try{ for(const it of lmIsoItems(W2S,bw,bh)) dyn.push(it); }catch(e){}
  const near=e=>visible(e.x/T,e.y/T,120), ents=[];
  for(const n of npcs) if(!n.dead&&n.active&&near(n)) ents.push({k:'n',e:n,d:dep(n.x/T,n.y/T)});
  for(const r of raiders) if(near(r)) ents.push({k:'r',e:r,d:dep(r.x/T,r.y/T)});
  for(const a of animals) if(near(a)) ents.push({k:'a',e:a,d:dep(a.x/T,a.y/T)});
  ents.push({k:'p',e:player,d:dep(player.x/T,player.y/T)});
  const list=dyn.concat(ents); list.sort((a,b)=>a.d-b.d);
  const [PX,PY]=W2S(player.x,player.y), pdep=dep(player.x/T,player.y/T);
  const FOES=raiders.filter(q=>q.hp>0&&Math.hypot(q.x-player.x,q.y-player.y)<10*T).map(q=>({u:q.x/T,v:q.y/T,d:dep(q.x/T,q.y/T)}));
  if(!window._seeCv) window._seeCv=document.createElement('canvas'); const SC=window._seeCv; if(SC.width!==bw||SC.height!==bh){ SC.width=bw; SC.height=bh; } const SEE=SC.getContext('2d'); SEE.clearRect(0,0,bw,bh); let seeUsed=false;
  let hid=false;
  const OCC=new Set(); { if(!window._tcv) window._tcv=document.createElement('canvas'); const TC=window._tcv, tg=TC.getContext('2d'); const gt=g.getTransform();
    for(const e of ents){ if(!(e.k==='p'||((e.k==='r'||e.k==='a')&&Math.hypot(e.e.x-player.x,e.e.y-player.y)<5*T))) continue; const [X,Y0]=W2S(e.e.x,e.e.y), Y=Y0-EPX(e.e);
      for(const [L,sx,sy] of layersDrawn) for(const r of L.items){ if(!r.tree||r.d<=e.d||OCC.has(r)) continue; const rx=sx-LPX+r.x, ry=sy-LPT+r.y;
        if(X+18<rx||X-18>rx+r.w||Y-56>ry+r.h||Y+6<ry) continue; OCC.add(r);
        TC.width=r.w; TC.height=r.h; tg.clearRect(0,0,r.w,r.h); tg.drawImage(r.cv,0,0); tg.globalCompositeOperation='source-in';
        const px=rx*gt.a+gt.e, py=ry*gt.d+gt.f; tg.drawImage(GCV,px,py,r.w*gt.a,r.h*gt.d,0,0,r.w,r.h); tg.globalCompositeOperation='source-over';
        g.drawImage(TC,rx,ry); SEE.drawImage(r.cv,rx,ry); seeUsed=true; if(e.k==='p') hid=true; } } }
  const drawEnt=it=>{ const e=it.e, [X,Y0]=W2S(e.x,e.y), Y=Y0-EPX(e);
      const of=e.face; e.face=screenFace(e,it.k); let Q=null; if(DW) try{ Q=DW.pose(e,it.k); }catch(err){ Q=null; } // lote6: pose procedural
      const qs=Q?Q.sh:1, qx=Q?Q.dx:0, qy=Q?Q.dy:0; g.fillStyle='rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(X+3+qx,Y+1+qy,12*qs,5*qs,0,0,7); g.fill();
      g.save(); g.translate(Math.round(X+qx),Math.round(Y+qy-(Q?Q.hop:0))); if(Q){ if(Q.rot) g.rotate(Q.rot); if(Q.sx!==1||Q.sy!==1) g.scale(Q.sx,Q.sy); } g.scale(SCL,SCL);
      try{ if(it.k==='n') drawNPC(g,e,0,0); else if(it.k==='r') drawRaider(g,e,0,0); else if(it.k==='a') drawAnimal(g,e,0,0); else drawPlayer(g,0,-(player.onTower?26:0)); }catch(err){}
      g.restore(); e.face=of; };
  for(const it of list){
    if(it.k==='n'||it.k==='r'||it.k==='a'||it.k==='p'){ drawEnt(it); continue; }
    if(it.k==='door'){ const dr=doors.get(it.y*W+it.x); if(!dr) continue; const im=doorImg(it.x,it.y,!!dr.open); if(!im) continue; const [X,Y]=W2S((it.x+.5)*T,(it.y+.5)*T); g.drawImage(im.cv,X-im.ax,Y-im.ay); continue; }
    if(it.k==='lm'){ try{ const r=lmIsoDraw(g,it.o,now,W2S,true); if(r){ const fade=it.d>pdep&&PX>r.x+r.w*.25&&PX<r.x+r.w*.75&&PY>r.y+r.h*.2&&PY<r.y+r.h-20; if(fade) g.globalAlpha=.42; g.drawImage(r.cv,r.x,r.y); g.globalAlpha=1; } lmIsoDraw(g,it.o,now,W2S,false); }catch(e){} continue; }
    if(it.k==='e'){ if(RV()) try{ RELEVO.drawPiece(g,it,(U,V)=>W2S(U*T,V*T)); }catch(e){} continue; }
    if(it.k==='sprite'&&it.o.type==='hearth'){ try{ isoHearth(g,it.o,now); }catch(e){} continue; }
    if(it.k==='sprite'){ const o=it.o, w=o.w||1, h=o.h||1, [X,Y1]=W2S((o.x+w/2)*T,(o.y+h)*T), Y=Y1-(it.ev||0)*EP; g.save(); g.translate(Math.round(X-w*8*SCL),Math.round(Y-h*16*SCL)); g.scale(SCL,SCL); try{ drawObj(g,o,0,0,now); }catch(e){} g.restore(); continue; }
    // peça fixa de um pedaço ainda não assado
    const r=staticImg(it); if(!r) continue; let fade=it.d>pdep&&!r.low&&hits(r,PX,PY); if(it.tree&&!fade&&it.d>pdep&&it.o){ const du=it.o.x+.5-player.x/T, dv=it.o.y+.5-player.y/T; if(du>-1&&dv>-1&&du<4.5&&dv<4.5) fade=true; else for(const q of FOES){ if(it.d>q.d&&Math.abs(it.o.x+.5-q.u)<2.8&&Math.abs(it.o.y+.5-q.v)<2.8&&it.o.x+.5>q.u-1&&it.o.y+.5>q.v-1){ fade=true; break; } } } if(fade&&it.tree){ SEE.drawImage(r.cv,r.x,r.y); seeUsed=true; continue; } if(fade){ hid=true; g.globalAlpha=.38; } g.drawImage(r.cv,r.x,r.y); g.globalAlpha=1;
  }
  // personagens atrás de peças assadas: redesenha só essas peças por cima (o herói deixa-as translúcidas)
  const redo=new Set();
  for(const e of ents){ const [X,Y0]=W2S(e.e.x,e.e.y), epx=EPX(e.e), Y=Y0-epx;
    for(const [L,sx,sy] of layersDrawn) for(const r of L.items){ if(r.d<=e.d||redo.has(r)) continue; if(r.piece&&epx>=(r.ev-.5)*EP) continue; const rx=sx-LPX+r.x, ry=sy-LPT+r.y;
      if(X+16<rx||X-16>rx+r.w||Y-52>ry+r.h||Y+4<ry) continue; redo.add(r);
      if(r.piece){ if(e.k==='p') hid=true; try{ RELEVO.drawPiece(g,r.piece,(U,V)=>W2S(U*T,V*T)); }catch(err){} continue; }
      if(r.tree&&(e.k==='p'||((e.k==='r'||e.k==='a')&&Math.hypot(e.e.x-player.x,e.e.y-player.y)<5*T))){ if(!OCC.has(r)){ SEE.drawImage(r.cv,rx,ry); seeUsed=true; } continue; } if(e.k==='p'&&!r.low){ hid=true; g.globalAlpha=.38; } g.drawImage(r.cv,rx,ry); g.globalAlpha=1; } }
  // o que fica na frente do herói e de quem luta com ele fica translúcido por inteiro (como no Grim Dawn), numa camada só
  if(seeUsed){ g.save(); g.globalAlpha=.3; g.drawImage(SC,0,0); g.restore(); }
  try{ roofPass(g,now,{U0,U1,V0,V1,bw,bh,ents,dyn,layersDrawn,drawEnt}); }catch(err){}
  // herói atrás de árvore/parede: silhueta translúcida por cima (como no Diablo)
  if(hid){ const [X,Y]=W2S(player.x,player.y); const Q2=DW&&DW.lastPose(player); g.save(); g.globalAlpha=seeUsed?.95:.55; g.translate(Math.round(X+(Q2?Q2.dx:0)),Math.round(Y-EPX(player)+(Q2?Q2.dy-Q2.hop:0))); if(Q2){ if(Q2.rot) g.rotate(Q2.rot); g.scale(Q2.sx,Q2.sy); } g.scale(SCL,SCL); const of=player.face, st=faceMem.get(player); if(st&&st.f) player.face=st.f; try{ drawPlayer(g,0,0); }catch(e){} player.face=of; g.restore(); }
  // efeitos no chão/ar com a mesma projeção (partículas, rastros, magias, fantasma da construção)
  if(RV()) try{ RELEVO.air(g,W2S,now,bw,bh); }catch(e){}
  g.save(); g.setTransform(TW/(2*T),TH/(2*T),-TW/(2*T),TH/(2*T),isoOX,isoOY-pev);
  for(const p of particles){ g.fillStyle=p.col; g.fillRect(Math.round(p.x),Math.round(p.y-p.z*1.6),1.5,1.5); }
  for(const t of tracers){ g.strokeStyle=`rgba(255,230,150,${t.t/.07})`; g.lineWidth=1; g.beginPath(); g.moveTo(t.x1,t.y1); g.lineTo(t.x2,t.y2); g.stroke(); }
  if(typeof drawFX==='function') try{ drawFX(g,0,0); }catch(e){}
  if(ghost){ const gx=ghost.gx*T, gy=ghost.gy*T; g.strokeStyle=ghost.ok?'rgba(110,230,110,.95)':'rgba(240,80,60,.95)'; g.lineWidth=1; g.strokeRect(gx+.5,gy+.5,ghost.w*T-1,ghost.h*T-1); g.fillStyle=ghost.ok?'rgba(110,230,110,.25)':'rgba(240,80,60,.25)'; g.fillRect(gx,gy,ghost.w*T,ghost.h*T); }
  g.restore();
  if(DW) try{ DW.air(g); }catch(e){} // lote6: efeitos de combate/magia, números, mortes
  // luz do dia / noite
  g.fillStyle='rgba(18,22,30,.10)'; g.fillRect(0,0,bw,bh);
  const dusk=Math.max(0,1-Math.abs(time-18.3)/1.6); if(dusk>0){ g.fillStyle=`rgba(230,110,40,${0.12*dusk})`; g.fillRect(0,0,bw,bh); }
  const dk=darkness(time);
  if(dk>0.01){ const lights=[];
    for(const [cu,cv] of vch) for(const it of chunkItems(cu,cv).stat.concat(chunkItems(cu,cv).dyn)) if(it.o&&it.o.light){ const [X,Y]=W2S(it.o.x*T+8,it.o.y*T+8); lights.push([X,Y-20-(it.ev||0)*EP,150*flick(now,it.o.seed||1),.32]); }
    const [lx,ly0]=W2S(player.x,player.y), ly=ly0-pev; if(player.lanternOn&&hasItem('lantern')) lights.push([lx,ly-24,190*flick(now,3),.22]);
    if(window.ISO_LIGHTS) for(const f of ISO_LIGHTS) try{ f(lights,W2S,now,bw,bh); }catch(e){}
    lctx.globalCompositeOperation='source-over'; lctx.clearRect(0,0,bw,bh); lctx.fillStyle=`rgba(4,6,16,${dk})`; lctx.fillRect(0,0,bw,bh); lctx.globalCompositeOperation='destination-out';
    for(const [x,y,r] of lights){ if(x<-r||x>bw+r||y<-r||y>bh+r) continue; const gr=lctx.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(.55,'rgba(0,0,0,.7)'); gr.addColorStop(1,'rgba(0,0,0,0)'); lctx.fillStyle=gr; lctx.fillRect(x-r,y-r,2*r,2*r); }
    g.drawImage(lcv,0,0); if(!MOBILE){ g.globalCompositeOperation='lighter';
    for(const [x,y,r,wm] of lights){ if(!wm) continue; const gr=g.createRadialGradient(x,y,0,x,y,r*.8); gr.addColorStop(0,`rgba(255,150,60,${wm*dk})`); gr.addColorStop(1,'rgba(255,120,40,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r); }
    g.globalCompositeOperation='source-over'; } }
  if(window.ISO_POST) for(const f of ISO_POST) try{ f(g,W2S,now,bw,bh,dk); }catch(e){}
  // vinheta
  if(!vig||vig.width!==bw||vig.height!==bh){ vig=document.createElement('canvas'); vig.width=bw; vig.height=bh; const v=vig.getContext('2d'), vg=v.createRadialGradient(bw/2,bh/2,Math.min(bw,bh)*.45,bw/2,bh/2,Math.max(bw,bh)*.75); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.35)'); v.fillStyle=vg; v.fillRect(0,0,bw,bh); }
  g.drawImage(vig,0,0);
  // tela
  const OZ=canvas.width/bw; ctx.imageSmoothingEnabled=false; ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(buf,0,0,bw*OZ,bh*OZ);
  // rótulos (nomes, falas, barras): ficam presos ao personagem e sobem na vertical da tela
  const entsL=ents.map(it=>it.e);
  const S=(wx,wy)=>{ let best=null; for(const e of entsL){ const dy=e.y-wy; if(Math.abs(e.x-wx)<3&&dy>=-2&&dy<120){ if(!best||Math.abs(e.x-wx)<Math.abs(best.x-wx)) best=e; } }
    if(best){ const [X,Y0]=W2S(best.x,best.y), Y=Y0-EPX(best); return [(X+(wx-best.x)*SCL)*OZ,(Y-(best.y-wy)*SCL)*OZ]; }
    const [X,Y]=W2S(wx,wy); return [X*OZ,Y*OZ]; };
  if(typeof drawHiResLabels==='function'){ const d0=dpr; dpr=dpr*OZ/isoZ; try{ drawHiResLabels(ctx,S); }finally{ dpr=d0; } }
  if(search){ const [sx,sy]=S(player.x,player.y-26); const w=40*dpr*OZ/isoZ, h=6*dpr*OZ/isoZ; ctx.fillStyle='#000'; ctx.fillRect(sx-w/2-dpr,sy-h-dpr,w+2*dpr,h+2*dpr); ctx.fillStyle=search.fish?'#5a9ad0':'#d69a4c'; ctx.fillRect(sx-w/2,sy-h,w*(search.t/search.dur),h); }
}
// ---------- liga no jogo ----------
const _renderIso=render;
render=function(now){ if(isoOn()) return isoRenderFrame(now);
  if(MOBILE&&canvas.width!==Math.floor((parseFloat(canvas.style.width)||innerWidth)*dpr)) try{ resize(); }catch(e){}
  return _renderIso(now); };
const _mwIso=mouseWorld;
mouseWorld=function(){ if(!isoOn()) return _mwIso(); const X=mouse.x*dpr/isoZ, Y=mouse.y*dpr/isoZ;
  const inv=yy=>{ const a=(X-isoOX)/(TW/2), b=(yy-isoOY)/(TH/2); return {x:(a+b)/2*T, y:(b-a)/2*T}; };
  if(RV()) for(let h=3;h>=1;h--){ const p=inv(Y+h*EP); if(ELT(Math.floor(p.x/T),Math.floor(p.y/T))===h) return p; }
  return inv(Y); };
// clique nos personagens pela figura na tela (não pelo chão atrás deles)
function screenHit(e,h){ const [X,Y0]=W2S(e.x,e.y), Y=Y0-EPX(e), mx=mouse.x*dpr/isoZ, my=mouse.y*dpr/isoZ; return mx>X-14&&mx<X+14&&my>Y-(h||44)&&my<Y+6 ? Math.hypot(mx-X,my-(Y-20)) : -1; }
if(typeof monsterAt==='function'){ const _ma=monsterAt; monsterAt=function(wx,wy){ if(!isoOn()) return _ma(wx,wy); let best=null,bd=1e9; for(const r of raiders){ const sc=((MONS[r.mon]||{}).scale||1), d=screenHit(r,44*sc); if(d>=0&&d<bd){ bd=d; best=r; } } return best; }; }
if(typeof npcAt==='function'){ const _na=npcAt; npcAt=function(wx,wy){ if(!isoOn()) return _na(wx,wy); for(const n of npcs){ if(n.dead||!n.active) continue; if(screenHit(n)>=0) return n; } for(const a of animals){ if(screenHit(a,30)>=0) return {animal:a}; } return null; }; }
// mudanças no mapa (construção, casas): refaz o chão e as peças daquele lugar
if(typeof dirtyChunks==='function'){ const _dc=dirtyChunks; dirtyChunks=function(x,y){ _dc(x,y);
  const kk=chunkKey(Math.floor(x/CK),Math.floor(y/CK)); floorCache.delete(kk); layers.delete(kk); itemsCache.delete(kk); for(let yy=y-2;yy<=y+2;yy++) for(let xx=x-2;xx<=x+2;xx++){ sCache.delete('w'+(yy*W+xx)); sCache.delete('W'+(yy*W+xx)); sCache.delete('r'+(yy*W+xx)); } }; }
// ---------- opção de câmera ----------
function syncCamUI(){ const s=document.getElementById('o-cam'); if(s) s.value=camMode; const b=document.getElementById('m-cam'); if(b) b.textContent=(camMode==='iso'?'Câmera: Isométrica':camMode==='fp'?'Câmera: Primeira pessoa':'Câmera: Clássica')+' (trocar)'; }
const box=document.querySelector('#front-options .create-box');
if(box){ const d=document.createElement('label'); d.className='opt'; d.innerHTML='Câmera <select id="o-cam"><option value="iso">Isométrica (2.5D)</option><option value="classic">Clássica (de cima)</option></select>';
  const ref=box.querySelectorAll('label')[1]||null; box.insertBefore(d,ref); document.getElementById('o-cam').onchange=e=>setCam(e.target.value); }
const mui=document.getElementById('m-ui'); if(mui){ const b=document.createElement('button'); b.className='mbtn'; b.id='m-cam'; mui.after(b); b.onclick=()=>setCam(camMode==='iso'?'classic':'iso'); }
syncCamUI();
})();
