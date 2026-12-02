// Botão "−" na barra de atalhos: liga o modo limpar. Com ele ligado, tocar num
// atalho manda o item de volta para a mochila (nada é apagado nem largado no chão).
// Feito para celular: não precisa arrastar nada.
(function(){
const TX={btn:'Limpar atalhos', on:'Modo limpar: toque num atalho para guardá-lo na mochila. Toque em − de novo para sair.', moved:n=>n+' voltou para a mochila.', full:'A mochila está cheia.'};
let clearMode=false;
const st=document.createElement('style'); st.textContent=`
#hotbar .hb-clear{width:22px;min-width:22px;align-self:center;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;
 font:700 20px/1 'Cinzel',serif;color:#f0dcb0;text-shadow:0 1px 0 #000;border:1px solid #6a4a22;border-radius:3px;background:linear-gradient(#4a3424,#22160c);touch-action:none}
#hotbar .hb-clear.on{color:#fff;background:linear-gradient(#a0301e,#5a140a);border-color:#f0b850;box-shadow:0 0 8px #f06a3088}
#hotbar.clearing .slot{box-shadow:inset 0 0 0 2px #d0482c!important}
#hotbar.clearing .slot img{opacity:.75}`;
document.head.appendChild(st);
function toBag(i){ const s=inv[i]; if(!s) return; let j=-1; for(let k=HOTBAR;k<SLOTS;k++) if(!inv[k]){ j=k; break; }
  if(j<0){ toast(TX.full); return; } inv[j]=s; inv[i]=null; if(player&&player.weapon===s.id&&!hasItem(s.id)) player.weapon='fists';
  toast(TX.moved(ITEMS[s.id].name)); renderHotbar(); if(typeof renderInvPanel==='function'){ try{ renderInvPanel(); }catch(e){} } }
const _rhc=renderHotbar;
renderHotbar=function(){ const r=_rhc.apply(this,arguments); const hb=document.getElementById('hotbar'); if(!hb||buildMode){ if(hb) hb.classList.remove('clearing'); return r; }
  hb.classList.toggle('clearing',clearMode);
  if(clearMode) [...hb.querySelectorAll('.slot')].forEach((d,i)=>{ const c=d.cloneNode(true); c.addEventListener('pointerdown',e=>{ e.stopPropagation(); e.preventDefault(); });
    c.addEventListener('click',e=>{ e.stopPropagation(); setTimeout(()=>toBag(i),0); }); c.addEventListener('contextmenu',e=>e.preventDefault()); d.replaceWith(c); });
  const b=document.createElement('div'); b.className='hb-clear'+(clearMode?' on':''); b.textContent='−'; b.title=TX.btn;
  b.addEventListener('pointerdown',e=>{ e.stopPropagation(); e.preventDefault(); });
  b.addEventListener('click',e=>{ e.stopPropagation(); setTimeout(()=>{ clearMode=!clearMode; if(clearMode) toast(TX.on); renderHotbar(); },0); });
  hb.appendChild(b); return r; };
})();
