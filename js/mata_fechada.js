// =====================================================================
// MATA FECHADA — onde as árvores estão muito juntas, os vãos entre elas
// também bloqueiam (como uma parede de floresta, no espírito do UO).
// Bordas, matas ralas, trilhas, estradas e arredores de marcos, covis e
// construções ficam livres. Ninguém fica preso: regiões que ficariam
// isoladas ganham uma trilha aberta de volta. Não muda o save.
// =====================================================================
(function(){
const TREE=new Set(['tree','pine','palm','olive']);
const MIN=6;          // árvores no quadrado 5×5 em volta para o ladrilho virar mata fechada
const KEEP_OBJ=3;      // folga em volta de objetos que não são árvore (marcos, covis, baús, fogueiras…)
const KEEP_ROAD=2;     // folga em volta de estrada, piso e água
const SOFT=new Set(['brush','rock','log','berry','deadtree','mushroom','flowers','stump']);
let DENSE=null; window.MATA={ dense:()=>DENSE, MIN };

function natural(t){ return t===TL.GRASS||t===TL.FOREST||(TL.SNOW!==undefined&&t===TL.SNOW)||t===TL.FIELD; }
function build(){
  if(!walk||!map||!objs) return; const t0=performance.now();
  DENSE=new Uint8Array(N);
  // tabela de somas das árvores, para contar o 5×5 de cada ladrilho rápido
  const S=new Int32Array((W+1)*(H+1)), K=new Uint8Array(N);
  for(const o of objs) if(TREE.has(o.type)&&inB(o.x,o.y)) K[idx(o.x,o.y)]=1;
  for(let y=0;y<H;y++){ let row=0; for(let x=0;x<W;x++){ row+=K[y*W+x]; S[(y+1)*(W+1)+x+1]=S[y*(W+1)+x+1]+row; } }
  const sum=(x0,y0,x1,y1)=>{ x0=Math.max(0,x0); y0=Math.max(0,y0); x1=Math.min(W-1,x1); y1=Math.min(H-1,y1); return S[(y1+1)*(W+1)+x1+1]-S[y0*(W+1)+x1+1]-S[(y1+1)*(W+1)+x0]+S[y0*(W+1)+x0]; };
  // zonas que ficam sempre livres
  const KEEP=new Uint8Array(N);
  const mark=(cx,cy,r)=>{ for(let y=cy-r;y<=cy+r;y++) for(let x=cx-r;x<=cx+r;x++) if(inB(x,y)) KEEP[y*W+x]=1; };
  for(const o of objs){ if(TREE.has(o.type)||SOFT.has(o.type)) continue; const w=o.w||1, h=o.h||1; for(let y=o.y;y<o.y+h;y++) for(let x=o.x;x<o.x+w;x++) mark(x,y,KEEP_OBJ); }
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x; if(!natural(map[i])||(bld&&bld[i]>=0)) mark(x,y,KEEP_ROAD); }
  if(window.LM_LIST) for(const l of LM_LIST) for(let y=l.y-2;y<l.y+(l.h||1)+2;y++) for(let x=l.x-2;x<l.x+(l.w||1)+2;x++) if(inB(x,y)) KEEP[y*W+x]=1;
  // quem dá para alcançar antes (a partir da primeira cidade)
  const start=(()=>{ const r=regions&&regions[0]; if(!r) return -1; let x=Math.floor(r.x+r.w/2), y=Math.floor(r.y+r.h/2); for(let k=0;k<400;k++){ if(walk[idx(x,y)]) return idx(x,y); x++; } return -1; })();
  const reach=()=>{ const R=new Uint8Array(N); if(start<0) return R; const q=new Int32Array(N); let h=0,t=0; q[t++]=start; R[start]=1;
    while(h<t){ const i=q[h++], x=i%W, y=(i/W)|0; if(x>0&&!R[i-1]&&walk[i-1]){ R[i-1]=1; q[t++]=i-1; } if(x<W-1&&!R[i+1]&&walk[i+1]){ R[i+1]=1; q[t++]=i+1; } if(y>0&&!R[i-W]&&walk[i-W]){ R[i-W]=1; q[t++]=i-W; } if(y<H-1&&!R[i+W]&&walk[i+W]){ R[i+W]=1; q[t++]=i+W; } }
    return R; };
  const R0=reach();
  let n=0; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x; if(!walk[i]||K[i]||KEEP[i]||!natural(map[i])||objGrid[i]) continue; if(sum(x-2,y-2,x+2,y+2)>=MIN){ DENSE[i]=1; walk[i]=0; n++; } }
  // limpa pontos soltos: um ladrilho só vira mata se a vizinhança também for mata ou árvore (sem "paredes invisíveis" isoladas)
  for(let pass=0;pass<2;pass++){ const off=[]; for(let i=W;i<N-W;i++){ if(!DENSE[i]) continue; let c=0; for(const j of [i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1]) if(DENSE[j]||K[j]) c++; if(c<6) off.push(i); }
    for(const i of off){ DENSE[i]=0; walk[i]=1; n--; } }
  // nada que era alcançável fica isolado: abre a menor trilha pela mata de volta
  let R1=reach(), carved=0;
  for(let pass=0;pass<40;pass++){ let lost=-1; for(let i=0;i<N;i++) if(R0[i]&&!R1[i]&&walk[i]){ lost=i; break; } if(lost<0) break;
    const prev=new Int32Array(N).fill(-1), q=new Int32Array(N); let h=0,t=0, hit=-1; q[t++]=lost; prev[lost]=lost;
    while(h<t&&hit<0){ const i=q[h++], x=i%W, y=(i/W)|0; for(const j of [x>0?i-1:-1, x<W-1?i+1:-1, y>0?i-W:-1, y<H-1?i+W:-1]){ if(j<0||prev[j]>=0) continue; if(!walk[j]&&!DENSE[j]) continue; prev[j]=i; if(R1[j]){ hit=j; break; } q[t++]=j; } }
    if(hit<0){ for(let i=0;i<N;i++) if(R0[i]&&!R1[i]&&walk[i]) R1[i]=1; continue; }
    for(let j=hit;j!==lost;j=prev[j]) if(DENSE[j]){ DENSE[j]=0; walk[j]=1; carved++; n--; }
    R1=reach(); }
  window.MATA.stats={ dense:n, carved, ms:Math.round(performance.now()-t0) };
}
function unstick(){ if(!player||!walk||!DENSE) return; const px=Math.floor(player.x/T), py=Math.floor(player.y/T); if(!inB(px,py)||walk[idx(px,py)]) return;
  for(let r=1;r<12;r++) for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ const x=px+dx, y=py+dy; if(inB(x,y)&&walk[idx(x,y)]&&!DENSE[idx(x,y)]){ player.x=(x+.5)*T; player.y=(y+.5)*T; return; } } }

const _bw=buildWorld; buildWorld=function(){ const r=_bw.apply(this,arguments); try{ build(); }catch(e){ console.warn('mata fechada',e); } return r; };
const _rw=refreshWalk; refreshWalk=function(x,y){ const r=_rw.apply(this,arguments); if(DENSE&&inB(x,y)&&DENSE[idx(x,y)]) walk[idx(x,y)]=0; return r; };
// cortou árvore: a mata em volta se abre
const _ro=removeObj; removeObj=function(o){ const r=_ro.apply(this,arguments); try{ if(DENSE&&o&&TREE.has(o.type)) for(let y=o.y-2;y<=o.y+2;y++) for(let x=o.x-2;x<=o.x+2;x++) if(inB(x,y)&&DENSE[idx(x,y)]){ DENSE[idx(x,y)]=0; refreshWalk(x,y); } }catch(e){} return r; };
const _sg=startGame; startGame=function(){ const r=_sg.apply(this,arguments); unstick(); return r; };
const _ap=applySave; applySave=function(){ const r=_ap.apply(this,arguments); setTimeout(unstick,0); return r; };
// o mundo pode já ter sido montado antes deste arquivo carregar
if(walk&&objs&&objs.length) try{ build(); }catch(e){}
})();
