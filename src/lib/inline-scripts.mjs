/* Scripts en línea mínimos (se ejecutan antes del primer pintado para evitar parpadeos).
   Su hash SHA-256 se agrega a la CSP en astro.config.mjs: si cambias el texto, el hash se recalcula solo. */
export const HEAD_SCRIPT = "(function(d){var c='js',r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(r)c+=' reduced';try{var a=sessionStorage.getItem('dmt-arrive')!==null;if(!r&&a)c+=' is-arriving';if(a||sessionStorage.getItem('dmt-seen'))c+=' no-intro'}catch(e){}d.className=c})(document.documentElement);";
export const ARRIVE_SCRIPT = "try{var a=sessionStorage.getItem('dmt-arrive');if(a)document.getElementById('curtainTxt').textContent=a}catch(e){}";
