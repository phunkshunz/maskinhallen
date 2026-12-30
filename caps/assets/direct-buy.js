(() => {
  'use strict';
  const base = new URL('../',document.currentScript.src);
  const assets = p => new URL(p,base).href;
  const q = (s,p=document) => p.querySelector(s);
  const qa = (s,p=document) => [...p.querySelectorAll(s)];
  const tx = (en,sv)=>document.documentElement.lang==='sv'?sv:en;
  // Verified digital storefront equivalents. Empty/unavailable mapping deliberately leaves existing pages untouched.
  async function renderDirectBuy(){
    const modelRoute=pathname=>{
      const match=pathname.match(/^(?:\/caps)?\/([a-z0-9-]+)\/(?:index\.html)?$/);
      return match?.[1]||null;
    };
    const exactCults=raw=>{
      try{const u=new URL(raw);if(u.protocol!=='https:'||u.hostname!=='cults3d.com'||!/^\/en\/3d-model\/[a-z0-9-]+\/[a-z0-9-]+\/?$/.test(u.pathname))return null;return u.origin+u.pathname.replace(/\/$/,'');}catch{return null;}
    };
    const exactPayhip=raw=>{
      try{const u=new URL(raw);if(u.protocol!=='https:'||u.hostname!=='payhip.com'||!/^\/b\/[A-Za-z0-9]+\/?$/.test(u.pathname)||u.search||u.hash||u.port||u.username||u.password)return null;return u.href;}catch{return null;}
    };
    let config;
    try{const response=await fetch(assets('data/direct-buy.json?v=hero5'),{credentials:'same-origin',cache:'no-cache'});if(!response.ok)return;config=await response.json();}catch{return;}
    if(config?.version!==1||!Array.isArray(config.products))return;
    const entries=config.products.flatMap(entry=>{
      const directOnly=entry?.directOnly===true,cults=exactCults(entry?.cults),payhip=exactPayhip(entry?.payhip);
      if((!directOnly&&!cults)||!payhip||typeof entry.label!=='string'||!entry.label.trim()||!Array.isArray(entry.routes))return [];
      const routes=entry.routes.filter(r=>typeof r==='string'&&/^[a-z0-9-]+$/.test(r));
      const checkout=(()=>{try{const u=new URL(entry.checkout),k=new URL(payhip).pathname.split('/').filter(Boolean).pop();return u.protocol==='https:'&&u.hostname==='payhip.com'&&u.pathname==='/buy'&&!u.hash&&u.searchParams.get('s')==='1'&&u.searchParams.get('cart_links[]')===k&&u.searchParams.get('qty['+k+']')==='1'&&[...u.searchParams].length===3?u.href:null;}catch{return null;}})();
      const validPrice=(p,c)=>p&&p.currency===c&&typeof p.amount==='number'&&Number.isFinite(p.amount)&&p.amount>0?p:null;
      const payhipPrice=validPrice(entry.payhipPrice,'EUR'),cultsPrice=validPrice(entry.cultsPrice,'SEK');
      return routes.length&&payhipPrice&&(directOnly?checkout&& !cults:cultsPrice)?[{directOnly,cults,payhip,checkout,label:entry.label,routes,payhipPrice,cultsPrice,finderLabelEn:entry.finderLabelEn,finderLabelSv:entry.finderLabelSv,xl3Product:entry.xl3Product}]:[];
    });
    const textSpan=(en,sv)=>{const span=document.createElement('span');span.dataset.en=en;span.dataset.sv=sv;span.textContent=tx(en,sv);return span;};
    const cta=(href,kind,checkout=false)=>{
      const a=document.createElement('a');a.className='btn '+(kind==='direct'?'solid':'');a.href=href;a.target='_blank';a.rel='noopener';a.dataset.directBuy=kind;
      a.append(kind==='direct'?(checkout?textSpan('BUY NOW · Payhip ↗','KÖP NU · Payhip ↗'):textSpan('Buy on Payhip ↗','Köp på Payhip ↗')):textSpan('Buy on Cults ↗','Köp på Cults ↗'));
      return a;
    };
    const priceText=(value,locale)=>new Intl.NumberFormat(locale,{minimumFractionDigits:value.amount%1?2:0,maximumFractionDigits:2}).format(value.amount)+' '+value.currency;
    const priceLabel=(price)=>{
      const el=textSpan(priceText(price,'en')+' before tax',priceText(price,'sv')+' före moms');el.className='fine';el.style.fontWeight='700';return el;
    };
    const offer=(entry,kind)=>{
      const group=document.createElement('div');group.style.cssText='display:flex;flex-direction:column;align-items:stretch;gap:3px;min-width:0;max-width:100%';
      const link=cta(kind==='direct'?(entry.checkout||entry.payhip):entry.cults,kind,Boolean(entry.checkout));group.append(link,priceLabel(entry[kind==='direct'?'payhipPrice':'cultsPrice']));return group;
    };
    if(q('#device-search')){
      qa('.device-card[data-search]').forEach(card=>{
        if(!['beta','tested'].includes(card.dataset.fit))return;
        const key=modelRoute(new URL(card.href,location.href).pathname);
        const product=entries.find(e=>e.routes.includes(key));
        if(!key||!product||q('[data-direct-buy-badge]',card))return;
        const badge=textSpan(product.finderLabelEn||'Direct buy available',product.finderLabelSv||'Direktköp tillgängligt');badge.className='fine';badge.dataset.directBuyBadge='true';badge.style.color='var(--orange)';badge.style.fontWeight='750';badge.style.margin='0 0 8px';
        const price=q('.price-line',card);if(price&&!product.finderLabelEn&&!q('[data-direct-buy-price-source]',price)){const source=textSpan('Cults: ','Cults: ');source.dataset.directBuyPriceSource='true';source.className='fine';price.prepend(source);}
        q('.bottom',card)?.before(badge);
      });
      return;
    }
    const key=modelRoute(location.pathname);if(!key)return;
    const links=qa('main a[href], main [data-product] a[data-shop]').map(a=>({a,url:exactCults(a.href),xl3Product:a.closest('[data-product]')?.dataset.product})).filter(x=>x.url||x.xl3Product);
    // Require confirmed route AND an existing exact Cults checkout on the page; no invented product.
    const matched=entries.filter(e=>e.routes.includes(key)&&(e.directOnly?qa('main a[data-direct-product][href]').some(a=>a.dataset.directProduct===new URL(e.payhip).pathname.split('/').filter(Boolean).pop()&&a.href===e.checkout):links.some(l=>l.url===e.cults||(key==='novation-launch-control-xl-3'&&e.xl3Product&&e.xl3Product===l.xl3Product))));
    if(!matched.length)return;
    const title=q('.page-title')||q('main h1');if(!title)return;
    const section=document.createElement('section');section.className='panel';section.dataset.directBuyPanel='true';section.style.cssText='padding:12px;margin:0 0 16px;max-width:100%;overflow:hidden';
    document.documentElement.classList.add('direct-buy-ready');
    const pageStyle=document.createElement('style');pageStyle.textContent=`
      .direct-buy-ready .page-title{padding-bottom:10px}
      .direct-buy-ready [data-direct-buy-image]{display:block;width:100%;max-height:440px;object-fit:contain;background:#d9dad6;border-radius:8px}
      .direct-buy-ready [data-direct-buy-panel] .actions{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:8px;align-items:start;max-width:560px}
      .direct-buy-ready [data-direct-buy-panel] .btn{width:100%;min-height:44px;font-size:14px;line-height:1.15;padding:8px 10px;overflow-wrap:anywhere}
      @media(max-width:540px){
        .direct-buy-ready .page-title{padding-bottom:7px;gap:8px;align-items:start}
        .direct-buy-ready .page-title h1{font-size:clamp(25px,7vw,35px);margin:4px 0}
        .direct-buy-ready .page-title .lead{font-size:13px;line-height:1.25}
        .direct-buy-ready .page-title .tag{font-size:9px;padding:4px 6px;margin-top:3px;max-width:100px;white-space:normal}
        .direct-buy-ready [data-direct-buy-panel]{padding:7px!important}
        .direct-buy-ready [data-direct-buy-image]{max-height:230px}
        .direct-buy-ready [data-direct-buy-panel] .btn{font-size:12px;padding:8px 5px}
      }
    `;document.head.append(pageStyle);
    const hero=config.heroes?.[key];
    if(hero&&hero.src==='assets/paid-hero/'+key+'.webp'&&Number.isInteger(hero.width)&&Number.isInteger(hero.height)&&hero.width>0&&hero.height>0){
      const img=document.createElement('img');img.dataset.directBuyImage='true';img.src=assets(hero.src+'?v=hero5');const standalone=hero.kind==='standalone';img.alt=standalone?tx('Actual standalone 3D cap profiles','Verkliga fristående hattprofiler i 3D'):hero.kind==='control-panel'?tx('3D preview of the relevant control panel','3D-vy av aktuell kontrollpanel'):hero.kind==='schematic-panel'?tx('Schematic 3D panel and exact tempo cap CAD','Schematisk 3D-panel och exakt CAD för tempo-ratt'):tx('3D preview of the machine with the applicable replacement kit','3D-vy av maskinen med aktuellt reservdelskit');img.width=hero.width;img.height=hero.height;img.loading='eager';img.decoding='async';img.style.marginBottom='7px';section.append(img);
    }
    const topEntries=hero?.primaryCults?matched.filter(e=>e.cults===hero.primaryCults):key==='novation-launch-control-xl-3'?matched.filter(e=>e.xl3Product==='COMPLETE'):matched;
    for(const entry of topEntries){
      const row=document.createElement('div');row.className='actions';row.style.margin='0 0 5px';row.append(offer(entry,'direct'));if(entry.directOnly)row.style.gridTemplateColumns='minmax(0,1fr)';else row.append(offer(entry,'cults'));section.append(row);
      const label=document.createElement('strong');label.textContent=entry.label;label.style.cssText='display:block;font-size:13px;margin:0 0 5px';section.append(label);
    }
    const note=document.createElement('p');note.className='fine';note.style.margin='0';
    note.append(typeof hero?.noteEn==='string'&&typeof hero?.noteSv==='string'?textSpan(hero.noteEn,hero.noteSv):hero?.kind==='standalone'?textSpan('Actual 3D cap profiles, not a full machine view. Digital STL only. Measure first; physical fit not tested. Tax at checkout.','Verkliga 3D-hattprofiler, inte en maskinvy. Endast digital STL. Mät först; fysisk passform ej testad. Moms i kassan.'):hero?.kind==='control-panel'?textSpan('Control-panel 3D preview, not the whole instrument. MASTER VOLUME cap only. Digital STL. Measure first; physical fit not tested. Tax at checkout.','3D-vy av kontrollpanelen, inte hela instrumentet. Endast MASTER VOLUME-ratt. Digital STL. Mät först; fysisk passform ej testad. Moms i kassan.'):hero?.kind==='schematic-panel'?textSpan('Schematic 3D panel with actual TEMPO cap CAD only; other controls excluded. Digital STL. Measure first; physical fit not tested. Tax at checkout.','Schematisk 3D-panel med faktisk CAD för endast TEMPO-ratt; övriga reglage ingår inte. Digital STL. Mät först; fysisk passform ej testad. Moms i kassan.'):key==='novation-launch-control-xl-3'?textSpan('3D preview · digital rotary STL only; faders separate. Measure first; #3 is the physically tested reference. Tax at checkout. Other kits below.','3D-vy · endast digitala ratt-STL; faderhattar separat. Mät först; #3 är fysiskt testad referens. Moms i kassan. Övriga kit nedan.'):textSpan('3D preview · digital STL only. Measure first; physical fit not tested. Exact kit scope below. Tax at checkout.','3D-vy · endast digital STL. Mät först; fysisk passform ej testad. Exakt kitinnehåll nedan. Moms i kassan.'));section.append(note);
    title.after(section);
    for(const {a,url,xl3Product} of links){
      const entry=matched.find(e=>!e.directOnly&&(e.cults===url||(key==='novation-launch-control-xl-3'&&xl3Product===e.xl3Product)));
      if(!entry)continue;
      // Preserve existing purchase controls, pricing and original href; add sibling CTA only where valid.
      const parent=a.parentElement;
      if(!parent||!a.classList.contains('btn')||qa('[data-direct-buy="direct"]',parent).some(x=>x.href===(entry.checkout||entry.payhip)))continue;
      const direct=offer(entry,'direct');if(a.classList.contains('small'))q('a',direct).classList.add('small');
      a.before(direct);
      if(key==='novation-launch-control-xl-3'&&xl3Product){
        const sync=()=>{const good=a.getAttribute('aria-disabled')!=='true'&&exactCults(a.href)===entry.cults;const affected=[q('a',direct)];if(xl3Product==='COMPLETE')affected.push(...qa('a[data-direct-buy]',section));for(const target of affected){if(good){target.href=target.dataset.directBuy==='direct'?(entry.checkout||entry.payhip):entry.cults;target.removeAttribute('aria-disabled');}else{target.removeAttribute('href');target.setAttribute('aria-disabled','true');}}};
        sync();new MutationObserver(sync).observe(a,{attributes:true,attributeFilter:['href','aria-disabled']});
      }
    }
  }
  void renderDirectBuy();

})();
