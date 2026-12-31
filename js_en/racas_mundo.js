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
function sorteia(t,v){ let a=0; for(const [k,p] of t){ a+=p; if(v<a) return k; } return t[0][0]; }
function aplica(){ if(typeof RACES==='undefined') return;
  for(const n of npcs){ if(n.sim||!n.look||n.raceSet) continue; const r=regiao(n); if(!r) continue;
    const elfica=/folhaverde|leafgreen/i.test(r.name||"");
    if(n.role==='lord'&&!elfica) continue;   // o Lorde Aurélio continua humano
    const v=hash(Math.round(n.x/T),Math.round(n.y/T)), race=sorteia(elfica?TABELA.elfos:TABELA.padrao,v); n.raceSet=true;
    if(race==='humano') continue; const R=RACES[race]; n.look={...n.look,race};
    if(R.skins&&!R.skins.includes(n.look.skin)) n.look.skin=R.skins[Math.floor(hash(v*1e4|0,7)*R.skins.length)];
    if(R.hairs&&race==='elfo') n.look.hair=R.hairs[Math.floor(hash(v*1e4|0,11)*R.hairs.length)];
    if(race==='anao'&&n.look.sex!=='f') n.look.beard=3; }
}
const _pp=placePeople; placePeople=function(){ const r=_pp.apply(this,arguments); try{ aplica(); }catch(e){} return r; };
window.RACAS_MUNDO={aplica};
})();
