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
    try{const response=await fetch(assets('data/direct-buy.json'),{credentials:'same-origin',cache:'no-cache'});if(!response.ok)return;config=await response.json();}catch{return;}
    if(config?.version!==1||!Array.isArray(config.products))return;
    const entries=config.products.flatMap(entry=>{
      const cults=exactCults(entry?.cults),payhip=exactPayhip(entry?.payhip);
      if(!cults||!payhip||typeof entry.label!=='string'||!entry.label.trim()||!Array.isArray(entry.routes))return [];
      const routes=entry.routes.filter(r=>typeof r==='string'&&/^[a-z0-9-]+$/.test(r));
      const validPrice=(p,c)=>p&&p.currency===c&&typeof p.amount==='number'&&Number.isFinite(p.amount)&&p.amount>0?p:null;
      const payhipPrice=validPrice(entry.payhipPrice,'EUR'),cultsPrice=validPrice(entry.cultsPrice,'SEK');
      return routes.length&&payhipPrice&&cultsPrice?[{cults,payhip,label:entry.label,routes,payhipPrice,cultsPrice,finderLabelEn:entry.finderLabelEn,finderLabelSv:entry.finderLabelSv}]:[];
    });
    const textSpan=(en,sv)=>{const span=document.createElement('span');span.dataset.en=en;span.dataset.sv=sv;span.textContent=tx(en,sv);return span;};
    const cta=(href,kind)=>{
      const a=document.createElement('a');a.className='btn '+(kind==='direct'?'solid':'');a.href=href;a.target='_blank';a.rel='noopener';a.dataset.directBuy=kind;
      a.append(kind==='direct'?textSpan('Direct purchase (Payhip) ↗','Direktköp (Payhip) ↗'):textSpan('Buy on Cults ↗','Köp på Cults ↗'));
      return a;
    };
    const priceText=(value,locale)=>new Intl.NumberFormat(locale,{minimumFractionDigits:value.amount%1?2:0,maximumFractionDigits:2}).format(value.amount)+' '+value.currency;
    const priceLabel=(price)=>{
      const el=textSpan(priceText(price,'en')+' before tax',priceText(price,'sv')+' före moms');el.className='fine';el.style.fontWeight='700';return el;
    };
    const offer=(entry,kind)=>{
      const group=document.createElement('div');group.style.cssText='display:flex;flex-direction:column;align-items:flex-start;gap:3px;max-width:100%';
      const link=cta(entry[kind==='direct'?'payhip':'cults'],kind);group.append(link,priceLabel(entry[kind==='direct'?'payhipPrice':'cultsPrice']));return group;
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
    const links=qa('main a[href]').map(a=>({a,url:exactCults(a.href)})).filter(x=>x.url);
    // Require confirmed route AND an existing exact Cults checkout on the page; no invented product.
    const matched=entries.filter(e=>e.routes.includes(key)&&links.some(l=>l.url===e.cults));
    if(!matched.length)return;
    const title=q('.page-title')||q('main h1');if(!title)return;
    const section=document.createElement('section');section.className='panel';section.dataset.directBuyPanel='true';section.style.cssText='padding:16px;margin:0 0 18px';
    const heading=document.createElement('span');heading.className='eyebrow';heading.append(textSpan('DIGITAL DOWNLOAD · CHOOSE YOUR STORE','DIGITAL NEDLADDNING · VÄLJ BUTIK'));section.append(heading);
    const note=document.createElement('p');note.className='fine';note.style.margin='4px 0 10px';note.append(textSpan('Same digital kit, two purchase options. Prices are shown in each store’s currency before tax; applicable tax is added at checkout. Fit notes and kit scope below still apply.','Samma digitala kit, två köpalternativ. Priser visas i respektive butiks valuta före moms; tillämplig moms läggs till i kassan. Passformsinfo och kitets innehåll nedan gäller fortfarande.'));section.append(note);
    for(const entry of matched){
      const row=document.createElement('div');row.className='actions';row.style.margin='5px 0';
      {const label=document.createElement('strong');label.textContent=entry.label;label.style.flexBasis='100%';row.append(label);}
      row.append(offer(entry,'direct'),offer(entry,'cults'));section.append(row);
    }
    title.after(section);
    for(const {a,url} of links){
      const entry=matched.find(e=>e.cults===url);
      if(!entry)continue;
      // Preserve existing purchase controls, pricing and original href; add sibling CTA only where valid.
      const parent=a.parentElement;
      if(!parent||!a.classList.contains('btn')||qa('[data-direct-buy="direct"]',parent).some(x=>x.href===entry.payhip))continue;
      const direct=offer(entry,'direct');if(a.classList.contains('small'))q('a',direct).classList.add('small');
      a.before(direct);
    }
  }
  void renderDirectBuy();

})();
