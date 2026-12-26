(() => {
'use strict';
const q=s=>document.querySelector(s), cards=[...document.querySelectorAll('.fit-model')], search=q('#fit-search'), status=q('#fit-status'), count=q('#fit-search-count');
const lang=(en,sv)=>document.documentElement.lang==='sv'?sv:en;
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
let expanded=false;
const toggle=q('#fit-show-all');
function filter(){let n=0; const term=norm(search.value), target=location.hash.slice(1); for(const card of cards){card.hidden=!(norm(card.dataset.modelSearch+' '+(card.dataset.aliases||'')).includes(term)&&(term||expanded||card.dataset.measureFirst!=='true'||card.id===target));if(!card.hidden)n++} count.textContent=lang(`${n} of ${cards.length} models`,`${n} av ${cards.length} modeller`);if(toggle){toggle.setAttribute('aria-expanded',String(expanded));const label=toggle.querySelector('span');if(label){label.dataset.en=expanded?'Show only model-specific routes':'Show all 133 device routes';label.dataset.sv=expanded?'Visa bara modellspecifika vägar':'Visa alla 133 modellvägar';label.textContent=lang(label.dataset.en,label.dataset.sv)}}}
toggle?.addEventListener('click',()=>{expanded=!expanded;filter()});
search.addEventListener('input',filter);document.querySelectorAll('.fit-index a').forEach(a=>a.addEventListener('click',()=>{search.value='';filter()}));
window.addEventListener('hashchange',()=>{if(location.hash){search.value='';filter()}});filter();
if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target?.dataset.measureFirst==='true')requestAnimationFrame(()=>target.scrollIntoView())}
document.querySelector("#lang-switch")?.addEventListener("click",filter);
const buttons=[...document.querySelectorAll('.fit-download')];
let supported=!!(window.DecompressionStream&&window.crypto?.subtle);try{if(supported)new DecompressionStream('deflate-raw')}catch{supported=false}
if(!supported){status.textContent=lang('Individual STL download is unavailable in this browser; use the complete ZIP links.','Enskild STL-nedladdning stöds inte i denna webbläsare; använd komplett ZIP.');return}
const hex=bytes=>[...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function verify(bytes,expected){if(hex(await crypto.subtle.digest('SHA-256',bytes))!==expected)throw new Error('Checksum mismatch')}
const archiveCache=new Map();let manifest;
async function archive(pack){if(!archiveCache.has(pack)){const promise=(async()=>{const r=await fetch(pack.url);if(!r.ok)throw new Error('Archive unavailable');const bytes=await r.arrayBuffer();if(bytes.byteLength!==pack.size)throw new Error('Archive size mismatch');await verify(bytes,pack.sha256);return bytes})();archiveCache.set(pack,promise);promise.catch(()=>archiveCache.delete(pack));}return archiveCache.get(pack)}
fetch('manifest.json?v=24').then(r=>{if(!r.ok)throw Error('Manifest unavailable');return r.json()}).then(data=>{manifest=data;buttons.forEach(b=>b.hidden=false)}).catch(()=>{status.textContent=lang('Individual files unavailable. Use complete ZIP links.','Enskilda filer ej tillgängliga. Använd komplett ZIP.')});
for(const button of buttons)button.addEventListener('click',async()=>{const pack=manifest?.[button.dataset.pack], entry=pack?.files[Number(button.dataset.file)];if(!entry)return;button.disabled=true;status.textContent=lang(`Preparing ${entry.name}…`,`Förbereder ${entry.name}…`);try{const bytes=await archive(pack);if(entry.offset<0||entry.length<0||entry.offset+entry.length>bytes.byteLength)throw new Error('Invalid entry range');const compressed=bytes.slice(entry.offset,entry.offset+entry.length);const raw=entry.method===0?compressed:entry.method===8?await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():null;if(!raw||raw.byteLength!==entry.size)throw Error('File size mismatch');await verify(raw,entry.sha256);const objectURL=URL.createObjectURL(new Blob([raw],{type:'model/stl'}));const a=document.createElement('a');a.href=objectURL;a.download=entry.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectURL),60000);status.textContent=lang(`Verified STL ready: ${entry.name}`,`Verifierad STL klar: ${entry.name}`)}catch(e){status.textContent=lang('Download failed integrity check or connection. Use the complete ZIP link.','Nedladdning misslyckades vid kontroll eller anslutning. Använd komplett ZIP.')}finally{button.disabled=false}});
})();
