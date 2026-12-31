// =====================================================================
// RAÇAS NO MUNDO — elfos, anões e halflings entre os moradores.
// Folhaverde, a cidade da floresta, é dos elfos; nas outras cidades aparecem
// alguns anões, elfos e halflings no meio dos humanos. A escolha é fixa por
// pessoa (depende do lugar), então não muda ao carregar o save.
// © Rodrigo Torquato Mazzoli. Todos os direitos reservados.
// =====================================================================
(function(){
function hash(a,b){ let h=(a*73856093)^(b*19349663); h=(h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967296; }
function regiao(n){ const tx=n.x/T, ty=n.y/T; for(const r of regions) if(tx>=r.x&&tx<r.x+r.w&&ty>=r.y&&ty<r.y+r.h) return r; return null; }
const TABELA={ elfos:[['elfo',.75],['humano',.17],['pequenino',.08]],
  padrao:[['humano',.76],['anao',.1],['elfo',.08],['pequenino',.06]] };
// nomes élficos originais (criados para Outremer)
const NOMES_ELFO={ m:['Faelion','Ithrandel','Saevir','Orivael','Elvanor','Lirandel','Merethil','Aerendis','Caelith','Ruvael','Valenthor','Nimrael','Iselvar','Thalorin','Sereval','Quendrel'],
  f:['Aelwyn','Saelith','Ilyndra','Faelwen','Sylvara','Naerith','Caelora','Varenya','Yselde','Aelindra','Merien','Ithelle','Olwyra','Lysandre','Erethiel','Vaelith'] };
function sorteia(t,v){ let a=0; for(const [k,p] of t){ a+=p; if(v<a) return k; } return t[0][0]; }
function aplica(){ if(typeof RACES==='undefined') return; const usados=new Set();
  for(const n of npcs){ if(n.sim||!n.look||n.raceSet) continue; const r=regiao(n); if(!r) continue;
    const elfica=/folhaverde|leafgreen/i.test(r.name||"");
    if((n.role==='lord'||n.role==='priest')&&!elfica) continue;   // o Lorde Aurélio e o Padre Anselmo (da campanha) continuam humanos
    const v=hash(Math.round(n.x/T),Math.round(n.y/T)), race=sorteia(elfica?TABELA.elfos:TABELA.padrao,v); n.raceSet=true;
    if(race==='humano') continue; const R=RACES[race]; n.look={...n.look,race};
    if(race==='elfo'){ const L_=NOMES_ELFO[n.look.sex==='f'?'f':'m']; let k=Math.floor(hash(Math.round(n.y/T),Math.round(n.x/T))*L_.length), t=0;
      while(usados.has(L_[k])&&t++<L_.length) k=(k+1)%L_.length; const nv=L_[k]; usados.add(nv); const old=n.name||'';
      n.name=/ the /.test(old)?nv+old.slice(old.indexOf(' the ')):(n.role==='priest'&&/^\S+ \S+$/.test(old))?old.split(' ')[0]+' '+nv:nv; }
    if(R.skins&&!R.skins.includes(n.look.skin)) n.look.skin=R.skins[Math.floor(hash(v*1e4|0,7)*R.skins.length)];
    if(R.hairs&&race==='elfo') n.look.hair=R.hairs[Math.floor(hash(v*1e4|0,11)*R.hairs.length)];
    if(race==='anao'&&n.look.sex!=='f') n.look.beard=3; }
}
const _pp=placePeople; placePeople=function(){ const r=_pp.apply(this,arguments); try{ aplica(); }catch(e){} return r; };
window.RACAS_MUNDO={aplica};
})();
