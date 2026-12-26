/* Panel geometry references only. No compatibility or physical fit is inferred. */
(()=>{'use strict';for(const panel of document.querySelectorAll('.bp-preview')){
const svg=panel.querySelector('.bp-svg'),chassis=svg.querySelector('.bp-chassis'),caps=[...svg.querySelectorAll('[data-cap]')],select=panel.querySelector('.bp-position'),scope=panel.querySelector('.bp-scope'),palette=[...panel.querySelectorAll('[data-color]')],views=[...panel.querySelectorAll('[data-bp-view]')],key='phknz-blueprint-concept-'+panel.dataset.model;let selected=0,view=new URLSearchParams(location.search).get('view')==='top'?'top':'angle',colors={};const colorMap=Object.fromEntries(palette.map(x=>[x.dataset.color,x.dataset.hex]));try{let stored=JSON.parse(localStorage.getItem(key)||'{}');for(const c of caps)if(colorMap[stored[c.dataset.cap]])colors[c.dataset.cap]=stored[c.dataset.cap]}catch{}let zoom=false,manual=new Set(),multi=false;
const tx=(en,sv)=>document.documentElement.lang==='sv'?sv:en;
const bar=document.createElement('div');bar.className='bp-multi-row';
function ui(en,sv,fn){const b=document.createElement('button');b.type='button';b.dataset.en=en;b.dataset.sv=sv;b.textContent=tx(en,sv);b.addEventListener('click',fn);bar.append(b);return b}
const multiToggle=ui('Multi-select','Flerval',()=>{if(multi){multi=false;manual.clear();scope.value='one'}else{manual=new Set(targets());multi=true;scope.value='one'}render()});
const clearButton=ui('Clear selection','Rensa val',()=>{multi=true;manual.clear();scope.value='one';render()});
ui('Same type','Samma typ',()=>{multi=true;manual=new Set(caps.filter(c=>c.dataset.kind===caps[selected].dataset.kind).map(c=>Number(c.dataset.cap)));scope.value='one';render()});
const live=document.createElement('span');live.className='bp-multi-status';live.setAttribute('aria-live','polite');bar.append(live);
const hint=document.createElement('span');hint.className='bp-multi-hint';hint.dataset.en='Shift / Ctrl / Cmd + click, or use Multi-select to tap several controls. Concept colors only; shape fit is not verified.';hint.dataset.sv='Shift / Ctrl / Cmd + klick, eller använd Flerval för flera reglage. Enbart färgkoncept; formens passform är inte verifierad.';hint.textContent=tx(hint.dataset.en,hint.dataset.sv);bar.append(hint);
panel.querySelector('.bp-toolbar').append(bar);
function targets(){if(multi)return [...manual];return caps.filter(c=>scope.value==='all'||scope.value==='kind'&&c.dataset.kind===caps[selected].dataset.kind||scope.value==='one'&&Number(c.dataset.cap)===selected).map(c=>Number(c.dataset.cap))}
scope.addEventListener('change',()=>{multi=false;manual.clear();render()});
const colorIds=Object.keys(colorMap);const readParam=new URL(location.href).searchParams.get('colors');
if(readParam&&readParam.length===caps.length&&/^[0-9a-z]+$/.test(readParam)){let valid=true,replacement={};for(let i=0;i<readParam.length;i++){let val=parseInt(readParam[i],36);if(val>colorIds.length){valid=false;break}if(val)replacement[i]=colorIds[val-1]}if(valid)colors=replacement;}

const save=()=>{try{localStorage.setItem(key,JSON.stringify(colors))}catch{}const u=new URL(location.href);u.searchParams.set('colors',caps.map(c=>(Math.max(-1,colorIds.indexOf(colors[c.dataset.cap]))+1).toString(36)).join(''));history.replaceState(null,'',u)};

// Dimensions and side profile are referenced to the Korg body drawing. This is
// an independent approximate axonometric model, not an engineering fit drawing.
const MS10=panel.dataset.model==='korg-ms-10-vintage';
const isMini=panel.dataset.model==='korg-ms-20-mini';
const split=MS10?107:200, cut=MS10?355:292;
const NS='http://www.w3.org/2000/svg';
function n(tag,attrs={},parent){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
const nodes=[...chassis.children],base=n('g',{},chassis),body=n('g',{},chassis),front=n('g',{},chassis),keys=n('g',{},chassis);
nodes.slice(0,2).forEach(e=>base.append(e));nodes.slice(2,split).forEach(e=>front.append(e));nodes.slice(split).forEach(e=>keys.append(e));
const W=Number(svg.dataset.width),H=Number(svg.dataset.height);
// Depth and height normalized to the exact official full-size / Mini overall
// dimensions. Other landmarks visually measured from assembly profile (NTS).
let D=isMini?1000*257/493:1000*316/573;
let Z=isMini?1000*208/493:1000*248/573;
if(MS10){D=550;Z=420;} // near-upright documented vintage profile; approximate ratios.
const depthTop=.23*D,depthHinge=.54*D,zKey=.24*Z,zHinge=.31*Z;
const P=(x,d,z)=>[.87*x+.40*d+35,-.11*x+.40*d-.87*z+Z*.87+140];
const path=(points,fill,stroke='#799cb2',width=1.5)=>n('polygon',{points:points.map(p=>P(...p).map(v=>v.toFixed(2)).join(',')).join(' '),fill,stroke,'stroke-width':width,'stroke-linejoin':'round'},body);
// Tilted front control plane, horizontal key deck, flat back and stepped base.
const profile=[[0,0],[.82*D,0],[D,.15*Z],[D,zKey],[depthHinge,zKey],[depthHinge,zHinge],[depthTop,Z],[0,Z]];
path(profile.map(([d,z])=>[W,d,z]),'#102638','#6e91a9',1.8);
path([[0,0,Z],[W,0,Z],[W,depthTop,Z],[0,depthTop,Z]],'#28495c','#86abbf');
path([[0,depthTop,Z],[W,depthTop,Z],[W,depthHinge,zHinge],[0,depthHinge,zHinge]],'#123145');
path([[0,depthHinge,zHinge],[W,depthHinge,zHinge],[W,depthHinge,zKey],[0,depthHinge,zKey]],'#1b3d51');
path([[0,depthHinge,zKey],[W,depthHinge,zKey],[W,D,zKey],[0,D,zKey]],'#1b394b');
path([[0,D,zKey],[W,D,zKey],[W,D,.15*Z],[0,D,.15*Z]],'#183142');
path([[0,D,.15*Z],[W,D,.15*Z],[W,.82*D,0],[0,.82*D,0]],'#102638');
path(profile.map(([d,z])=>[0,d,z]),'#19364a','#93aec0',1.9);
const panelStart=P(0,depthTop,Z), panelEnd=P(0,depthHinge,zHinge), keyStart=P(0,depthHinge,zKey), keyEnd=P(0,D,zKey);
// Front and keybed transform separately: the panel is raised and tilted; keys
// remain horizontal. The original source-checked coordinates remain intact.
function plane(start,end,y0,y1){let c=(end[0]-start[0])/(y1-y0),d=(end[1]-start[1])/(y1-y0);return [.87,-.11,c,d,start[0]-c*y0,start[1]-d*y0]}
const fm=plane(panelStart,panelEnd,0,cut),km=plane(keyStart,keyEnd,cut,MS10?519:382);
const lifted=[];
for(const cap of caps){const face=cap.querySelector('circle');if(!face)continue;const cx=Number(face.getAttribute('cx')),cy=Number(face.getAttribute('cy')),rr=Number(face.getAttribute('r'));const original=[...cap.children].filter(e=>e.tagName.toLowerCase()!=='title');const extrusion=n('g',{'pointer-events':'none'},cap),faceGroup=n('g',{class:'bp-raised-face'},cap);original.forEach(e=>faceGroup.append(e));const dx=9,dy=-3;
n('circle',{cx,cy,r:rr+1,fill:'#071923',stroke:'#688da0','stroke-width':.8},extrusion);
n('line',{x1:cx,y1:cy,x2:cx+dx,y2:cy+dy,stroke:'#183849','stroke-width':2*rr,'stroke-linecap':'round'},extrusion);
n('line',{x1:cx,y1:cy,x2:cx+dx,y2:cy+dy,stroke:'var(--cap-color,#8299a6)','stroke-opacity':.52,'stroke-width':2*rr-2,'stroke-linecap':'round'},extrusion);
lifted.push({extrusion,faceGroup,dx,dy});}
function layout(){
 if(view==='angle'){
  svg.setAttribute('viewBox','0 0 '+Math.ceil(.87*W+.4*D+72)+' '+Math.ceil(.4*D+.87*Z+176));
  base.setAttribute('display','none');body.removeAttribute('display');front.setAttribute('transform','matrix('+fm.join(' ')+')');keys.setAttribute('transform','matrix('+km.join(' ')+')');
  for(const a of lifted){a.extrusion.removeAttribute('display');a.faceGroup.setAttribute('transform','translate('+a.dx+' '+a.dy+')')}
 }else{
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);base.removeAttribute('display');body.setAttribute('display','none');front.removeAttribute('transform');keys.removeAttribute('transform');for(const a of lifted){a.extrusion.setAttribute('display','none');a.faceGroup.removeAttribute('transform')}
 }
 for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.bpView===view));
}
function render(){const active=targets();for(const c of caps){let v=colors[c.dataset.cap];if(v)c.style.setProperty('--cap-color',colorMap[v]);else c.style.removeProperty('--cap-color');c.setAttribute('aria-pressed',String(active.includes(Number(c.dataset.cap))));}select.value=String(selected);multiToggle.setAttribute('aria-pressed',String(multi));clearButton.disabled=active.length===0;live.textContent=tx(`${active.length} selected`,`${active.length} valda`);for(const b of palette)b.setAttribute('aria-pressed',String(active.length>0&&active.every(i=>colors[i]===b.dataset.color)));}
function choose(i,e){if(!Number.isInteger(i)||i<0||i>=caps.length)return;if(multi||e?.shiftKey||e?.ctrlKey||e?.metaKey){if(!multi){manual=new Set(targets());multi=true;scope.value='one'}if(manual.has(i))manual.delete(i);else manual.add(i);if(manual.has(i))selected=i;else if(manual.size)selected=[...manual].at(-1)}else selected=i;render();}
for(const c of caps){c.addEventListener('click',e=>choose(Number(c.dataset.cap),e));c.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(Number(c.dataset.cap),e)}})}select.addEventListener('change',()=>choose(Number(select.value)));for(const b of views)b.addEventListener('click',()=>{view=b.dataset.bpView==='top'?'top':'angle';const u=new URL(location.href);u.searchParams.set('view',view);history.replaceState(null,'',u);layout()});for(const b of palette)b.addEventListener('click',()=>{const chosen=targets();if(!chosen.length){live.textContent=tx('Select at least one control first','Välj minst ett reglage först');return}for(const i of chosen)colors[i]=b.dataset.color;save();render()});panel.querySelector('.bp-reset').addEventListener('click',()=>{colors={};save();render()});let zb=panel.querySelector('.bp-zoom');zb.addEventListener('click',()=>{zoom=!zoom;panel.querySelector('.bp-scroll').classList.toggle('zoomed',zoom);zb.setAttribute('aria-pressed',String(zoom))});document.querySelector('#lang-switch')?.addEventListener('click',()=>queueMicrotask(render));layout();render();panel.dataset.blueprintReady='true';}
})();
