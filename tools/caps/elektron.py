#!/usr/bin/env python3
"""Bygger Elektron-delen av PHKNZ CAPS: faktarutan på varje maskinsida och samlingssidan caps/elektron/.
Kör från repots rot: python3 tools/caps/elektron.py   (kan köras om, skriver över sin egen ruta)
Regel: varje uppgift har en källa. Inget här är ett löfte om passform."""
import html, json, os, re
from PIL import Image
D = 'caps'; e = html.escape
def t(en, sv): return f'<span data-en="{e(en)}" data-sv="{e(sv)}">{e(en)}</span>'
def src(url, name): return f'<a href="{e(url)}" target="_blank" rel="noopener">{e(name)} ↗</a>'
EN = 'https://www.elektronauts.com/t/'
S = {
 'gs': src('https://gearspace.com/board/electronic-music-instruments-and-electronic-music-production/549897-replacing-knobs-machinedrum-monomachine.html', 'Gearspace'),
 'rc1': src('https://vintageking.com/products/elektron-knob-upgrade-kit-for-machinedrum-and-monomachine', 'RC-1 kit'),
 'oem': src(EN+'sourcing-oem-knobs/217383', 'Elektronauts, 2024'),
 'pec': src(EN+'push-rotary-encoders-for-machinedrum-analog-4-mki-replacement-part/49408', 'Elektronauts, 2018'),
 'bourns': src('https://www.bourns.com/docs/product-datasheets/PEC16.pdf#page=2', 'Bourns drawing'),
 'otfix': src(EN+'octatrack-mki-encoder-issue-jumping-values/65573?page=2', 'Elektronauts'),
 'alpha': src(EN+'ot-mkii-jumpy-encoder-fix/185356', 'Elektronauts, 2022–24'),
 'a142': src('https://www.taiwanalpha.com/downloads?id=93&target=products#page=2', 'Alpha drawing'),
 'a112': src('https://www.taiwanalpha.com/downloads?id=79&target=products#page=3', 'Alpha drawing'),
 'dt2': src(EN+'custom-paintjob-and-knobs-for-digitakt-ii/216852', 'Elektronauts, 2024'),
 'dn': src(EN+'are-there-3rd-party-custom-keycaps-for-digitone-encoders/117880', 'Elektronauts, 2020–21'),
 'st': src(EN+'volume-knob-loose/247105', 'Elektronauts, 2026'),
 'alu': src(EN+'replacement-aluminium-knobs-for-elektron/182207', 'Elektronauts, 2022'),
 'chroma': src(EN+'octatrack-chroma-caps/3942', 'Elektronauts'),
 'heat': src(EN+'replacement-encoder-present-data/218574', 'Elektronauts'),
 'xp': src('https://xpowersdesign.com/products/chase-bliss-style-kit-metal-knobs-for-for-elektron-digitakt-digitone-syntakt-octatrack', 'xPowersDesign'),
 'jw': src(EN+'machinedrum-monomachine-button-set-3d-models/231702', 'Elektronauts, 2025–26'),
 'smooth': src('https://www.elektron.se/product/button-cap-kit-smooth-surface', 'smooth'),
 'rubber': src('https://www.elektron.se/product/button-cap-kit-rubber-surface', 'rubber'),
}
def f(en, sv, *k): return t(en, sv) + (' <span class="el-src">' + ' · '.join(S[x] for x in k) + '</span>' if k else '')
ENC = ('Encoders', 'Encoders'); VOL = ('Main volume', 'Huvudvolym')
MD_ENC = f('6 mm D-shaft. An owner got that size from Elektron, and the Bourns part used in repairs is drawn as 6.0 mm round and 4.5 mm across the flat.', '6 mm D-axel. En ägare fick måttet från Elektron, och Bourns-delen som används vid reparation är ritad som 6,0 mm rund och 4,5 mm över flatan.', 'gs', 'pec', 'bourns')
SHARE = f('Elektron sold one original knob kit for both Machinedrum and Monomachine: nine encoder caps and one volume cap. An owner also says the knobs are the same.', 'Elektron sålde ett gemensamt originalkit till Machinedrum och Monomachine: nio encoderhattar och en volymratt. En ägare säger också att rattarna är samma.', 'rc1', 'oem')
VOLMD = f('Its own cap in the original kit, so treat it as a separate part. No measured size found.', 'Har en egen ratt i originalkitet, så räkna den som en egen del. Inget uppmätt mått hittat.', 'rc1')
WHEEL = f('A larger knob than the encoders. No size found. Measure it separately.', 'Större än encoderrattarna. Inget mått hittat. Mät den för sig.')
UNK = f('No reliable size found yet. This is where your measurement helps most.', 'Inget säkert mått hittat än. Här hjälper din mätning mest.')
OLDBTN = f('We do not make these yet. One owner has shared 3D-scanned button files for Machinedrum and Monomachine for free.', 'Vi gör inte de här än. En ägare delar 3D-skannade knappfiler till Machinedrum och Monomachine gratis.', 'jw')
NOBTN = f('We do not make these yet, and this model is not in Elektron’s button cap kit list.', 'Vi gör inte de här än, och modellen finns inte i Elektrons lista över knappkit.', 'smooth')
KITBTN = f('We do not make these yet. Elektron sells full button cap kits for this model, from $46, in two surfaces:', 'Vi gör inte de här än. Elektron säljer hela knappkit till modellen, från 46 dollar, med två ytor:', 'smooth', 'rubber')
BTN = ('Buttons', 'Knappar')
SAMEVOL = f('An owner used the same D-shaft knob on volume as on the encoders. It stopped a little above the panel.', 'En ägare använde samma ratt med D-hål på volymen som på encodrarna. Den stannade en bit ovanför panelen.', 'dt2')
LEAD, MIX, PART, OPEN = 'lead', 'mix', 'part', 'open'
LV = {LEAD: ('6 mm D-shaft likely', 'Troligen 6 mm D-axel'), MIX: ('Owners disagree', 'Ägare säger olika'), PART: ('Partly known', 'Delvis känt'), OPEN: ('Not known yet', 'Inte känt än')}
SUM = {
 LEAD: ('Sources point to a 6 mm D-shaft. Our caps have not been tested on this model.', 'Källorna pekar på en 6 mm D-axel. Våra rattar är inte testade på modellen.'),
 MIX: ('Owners report different shaft sizes, so measure before you print.', 'Ägare uppger olika axelmått, så mät innan du skriver ut.'),
 PART: ('Owners report that D-shaft knobs work, but we have no confirmed size.', 'Ägare uppger att rattar med D-hål fungerar, men vi har inget bekräftat mått.'),
 OPEN: ('We found no reliable shaft size for this model.', 'Vi hittade inget säkert axelmått för modellen.')}
MDR = [(('Level and A–H', 'Level och A–H'), MD_ENC), (('Shared with Monomachine?', 'Samma som Monomachine?'), SHARE), (('Sound Selection wheel', 'Sound Selection-ratten'), WHEEL), (VOL, VOLMD), (BTN, OLDBTN)]
MMR = [(('Level and A–H', 'Level och A–H'), MD_ENC), (('Shared with Machinedrum?', 'Samma som Machinedrum?'), SHARE), (VOL, VOLMD), (BTN, OLDBTN)]
AFX = f('Owners have used D-shaft caps on Analog Four and Analog Rytm. Shaft height varied: caps that sat too deep stopped the push function.', 'Ägare har använt rattar med D-hål på Analog Four och Analog Rytm. Axelhöjden varierade: rattar som satt för djupt stoppade tryckfunktionen.', 'chroma')
SAME2 = f('An owner believes Analog Four MKII, Analog Rytm MKII, Digitakt and Octatrack share knob and shaft size. That is not measured.', 'En ägare tror att Analog Four MKII, Analog Rytm MKII, Digitakt och Octatrack har samma ratt- och axelstorlek. Det är inte uppmätt.', 'alu')
VOLD = f('The same owner says volume has a different shaft than the encoders. Measure it separately.', 'Samma ägare säger att volymen har en annan axel än encodrarna. Mät den för sig.', 'alu')
SELLER = f('One seller lists the same metal knob set for Digitakt I and II, Digitone I and II, Syntakt and Octatrack.', 'En säljare listar samma set med metallrattar till Digitakt I och II, Digitone I och II, Syntakt och Octatrack.', 'xp')
M = [ # id, namn, familj, nivå, rader
 ('elektron-digitakt-original','Digitakt','digi',LEAD,[(('Level/Data and A–H','Level/Data och A–H'),f('The encoder named by an owner, Alpha RV142FPF-40B1-15F-0B20K-004, is drawn as 6.0 mm round and 4.5 mm across the flat, with about 0.5 mm push.','Encodern som en ägare anger, Alpha RV142FPF-40B1-15F-0B20K-004, är ritad som 6,0 mm rund och 4,5 mm över flatan, med cirka 0,5 mm tryck.','alpha','a142')),(VOL,SAMEVOL),(BTN,KITBTN)]),
 ('elektron-digitakt-ii','Digitakt II','digi',LEAD,[(ENC,f('An owner replaced all stock knobs on a Digitakt II with D-shaft metal knobs and says they fit the shaft well.','En ägare bytte alla rattar på en Digitakt II mot metallrattar med D-hål och säger att de passar axeln bra.','dt2')),(VOL,SAMEVOL),(('Shared with others?','Samma som andra?'),SELLER),(BTN,KITBTN)]),
 ('elektron-digitone-i','Digitone','digi',MIX,[(ENC,f('One owner reports a 6.5 mm D-shaft. Another says the same knobs fit Digitakt, Digitone and Syntakt.','En ägare uppger 6,5 mm D-axel. En annan säger att samma rattar passar Digitakt, Digitone och Syntakt.','dn','dt2')),(('Encoder height','Encoderhöjd'),f('Third-party caps that fitted the volume sat too high on the nine encoders. The hole must be deeper there.','Köpta rattar som passade volymen satt för högt på de nio encodrarna. Hålet måste vara djupare där.','dn')),(BTN,KITBTN)]),
 ('elektron-digitone-ii','Digitone II','digi',PART,[(ENC,SELLER),(VOL,UNK),(BTN,KITBTN)]),
 ('elektron-digitone-keys','Digitone Keys','digi',OPEN,[(('Encoders and volume','Encoders och volym'),UNK),(BTN,KITBTN)]),
 ('elektron-syntakt','Syntakt','digi',LEAD,[(ENC,f('An owner says the same D-shaft knobs fit Digitakt, Digitone and Syntakt.','En ägare säger att samma rattar med D-hål passar Digitakt, Digitone och Syntakt.','dt2')),(VOL,f('An owner says the volume shaft is about three quarters as tall as an encoder shaft. Use a separate depth.','En ägare säger att volymaxeln är ungefär tre fjärdedelar så hög som en encoderaxel. Använd ett eget djup.','st')),(BTN,KITBTN)]),
 ('elektron-tonverk','Tonverk','digi',OPEN,[(('Encoders and volume','Encoders och volym'),UNK),(BTN,KITBTN)]),
 ('elektron-octatrack-mki','Octatrack MKI','octa',LEAD,[(('Level and A–F','Level och A–F'),f('Owners repair these with Bourns PEC16-4020F-S0024, drawn as 6.0 mm round and 4.5 mm across the flat.','Ägare reparerar dem med Bourns PEC16-4020F-S0024, ritad som 6,0 mm rund och 4,5 mm över flatan.','otfix','bourns')),(('Headphone volume, crossfader','Hörlursvolym, crossfader'),UNK),(BTN,f('We do not make these yet, and this model is not in Elektron’s button cap kit list. An owner thinks they may share the older Machinedrum type, but that is not confirmed.','Vi gör inte de här än, och modellen finns inte i Elektrons lista över knappkit. En ägare tror att de kan vara av samma äldre typ som på Machinedrum, men det är inte bekräftat.','jw'))]),
 ('elektron-octatrack-mkii','Octatrack MKII','octa',LEAD,[(ENC,f('An owner identified the encoder as probably Alpha RV112FF-40B1-15F-0B20K-0068. That family is drawn as 6.0 mm round and 4.5 mm across the flat.','En ägare bedömer att encodern troligen är Alpha RV112FF-40B1-15F-0B20K-0068. Den familjen är ritad som 6,0 mm rund och 4,5 mm över flatan.','alpha','a112')),(('Volume, crossfader','Volym, crossfader'),VOLD),(BTN,KITBTN)]),
 ('elektron-machinedrum-sps1-mki','Machinedrum SPS-1 MKI','silver',LEAD,MDR),
 ('elektron-machinedrum-sps1-mkii','Machinedrum SPS-1 MKII','silver',LEAD,MDR),
 ('elektron-machinedrum-sps1uw-mki','Machinedrum SPS-1UW MKI','silver',LEAD,MDR),
 ('elektron-machinedrum-sps1uw-mkii','Machinedrum SPS-1UW MKII','silver',LEAD,MDR),
 ('elektron-machinedrum-sps1uw-plus-mkii','Machinedrum SPS-1UW+ MKII','silver',LEAD,MDR),
 ('elektron-monomachine-sfx6','Monomachine SFX-6','silver',LEAD,MMR),
 ('elektron-monomachine-sfx60-mki','Monomachine SFX-60 MKI','silver',LEAD,MMR),
 ('elektron-monomachine-sfx60-mkii','Monomachine SFX-60 MKII','silver',LEAD,MMR),
 ('elektron-monomachine-sfx60-plus-mkii','Monomachine SFX-60+ MKII','silver',LEAD,MMR),
 ('elektron-sidstation','SidStation','silver',OPEN,[(('Knobs and wheel','Rattar och hjul'),UNK),(BTN,NOBTN)]),
 ('elektron-analog-four-mki','Analog Four MKI','analog',PART,[(ENC,f('A repairer expects the same Bourns encoder as in Machinedrum and Octatrack to fit, but had not tried it.','En reparatör tror att samma Bourns-encoder som i Machinedrum och Octatrack passar, men hade inte provat.','pec')),(('Push function','Tryckfunktion'),AFX),(VOL,UNK),(BTN,NOBTN)]),
 ('elektron-analog-four-mkii','Analog Four MKII','analog',PART,[(ENC,SAME2),(VOL,VOLD),(BTN,KITBTN)]),
 ('elektron-analog-keys','Analog Keys','analog',PART,[(ENC,f('An owner uses low-cost plastic D-shaft knobs and calls them good enough. No size given.','En ägare använder billiga plastrattar med D-hål och tycker att de duger. Inget mått anges.','alu')),(('Joystick, wheel','Joystick, hjul'),UNK),(BTN,NOBTN)]),
 ('elektron-analog-rytm-mki','Analog Rytm MKI','analog',PART,[(('Encoders and push function','Encoders och tryckfunktion'),AFX),(VOL,UNK),(BTN,NOBTN)]),
 ('elektron-analog-rytm-mkii','Analog Rytm MKII','analog',PART,[(ENC,SAME2),(VOL,VOLD),(BTN,KITBTN)]),
 ('elektron-analog-heat-mki','Analog Heat MKI','fx',OPEN,[(('All 14 knobs','Alla 14 rattar'),UNK),(BTN,NOBTN)]),
 ('elektron-analog-heat-mkii','Analog Heat MKII','fx',PART,[(('Data encoders','Data-encoders'),f('An owner’s parts list names Alpha RV112FF-40B1-15F-0B20K-0068 for four data encoders, but marks it as not verified.','En ägares dellista anger Alpha RV112FF-40B1-15F-0B20K-0068 för fyra data-encoders, men märker den som ej verifierad.','heat')),(('The other knobs','Övriga rattar'),UNK),(BTN,KITBTN)]),
 ('elektron-analog-heat-fx','Analog Heat +FX','fx',OPEN,[(('All 14 knobs','Alla 14 rattar'),UNK),(BTN,KITBTN)]),
 ('elektron-analog-drive','Analog Drive','fx',OPEN,[(('All 8 knobs','Alla 8 rattar'),UNK)]),
 ('elektron-model-samples','Model:Samples','model',OPEN,[(('All 16 knobs','Alla 16 rattar'),UNK),(BTN,NOBTN)]),
 ('elektron-model-cycles','Model:Cycles','model',OPEN,[(('All 16 knobs','Alla 16 rattar'),UNK),(BTN,NOBTN)]),
]
FAM = [('digi',('Digitakt, Digitone, Syntakt, Tonverk',)*2),('octa',('Octatrack',)*2),('silver',('Machinedrum, Monomachine, SidStation',)*2),('analog',('Analog Four, Keys and Rytm','Analog Four, Keys och Rytm')),('fx',('Analog Heat and Drive','Analog Heat och Drive')),('model',('Model:Samples and Model:Cycles','Model:Samples och Model:Cycles'))]
cat = {x['id']: x for x in json.load(open(D+'/data/catalog.json'))}
assert {m[0] for m in M} == {k for k in cat if k.startswith('elektron-')} , 'modellista och katalog skiljer sig'
KIT = {k: cat[k]['kit'] for k in cat if k.startswith('elektron-') and cat[k].get('kit')}
CSS = '<link rel="stylesheet" href="../assets/elektron.css?v=2">'
A, B = '<!-- elektron-fakta -->', '<!-- /elektron-fakta -->'
D45 = '/caps/fit-lab/downloads/PHKNZ_FREE_FIT_D45_QUICK_V25.zip'

def ruta(i, namn, fam, lv, rows):
    h = f'{A}<section class="panel el-fit" id="fit-facts"><div class="el-head"><div><span class="eyebrow">{t("KNOB FIT", "RATTARNAS PASSNING")}</span><h2>{t("What we know about the fit","Vad vi vet om passningen")}</h2></div><span class="el-badge {lv}" >{t(*LV[lv])}</span></div>'
    h += f'<p class="el-sum">{t(*SUM[lv])}</p><dl class="el-rows">' + ''.join(f'<div><dt>{t(*a)}</dt><dd>{b}</dd></div>' for a, b in rows) + '</dl>'
    if lv == OPEN:
        h += f'<div class="el-try"><h3>{t("Measure first","Mät först")}</h3><p>{t("Measure the shaft with a caliper, then pick the matching free test in FIT LAB.","Mät axeln med skjutmått och välj sedan rätt gratisprov i FIT LAB.")}</p><div class="actions"><a class="btn solid" href="../guides/measure-shaft/">{t("How to measure","Så mäter du")}</a><a class="btn" href="../fit-lab/#{i}">FIT LAB</a></div></div>'
    else:
        h += f'<div class="el-try"><h3>{t("Try it for free","Prova gratis")}</h3><ol><li>{t("Measure the shaft. The D45 test is for 6.0 mm round and 4.5 mm across the flat.","Mät axeln. D45-provet är för 6,0 mm rund och 4,5 mm över flatan.")}</li><li>{t("Print the test and start with number 5, the loosest. Never force it.","Skriv ut provet och börja med nummer 5, det lösaste. Tvinga aldrig.")}</li><li>{t("On push encoders, check that the cap can still be pressed down. The test does not check depth.","På encoders med tryck: kontrollera att ratten fortfarande går att trycka ner. Provet kontrollerar inte djupet.")}</li></ol><div class="actions"><a class="btn solid" href="{D45}" download>{t("Free D45 test (ZIP)","Gratis D45-prov (ZIP)")} ↓</a><a class="btn" href="../guides/measure-shaft/">{t("How to measure","Så mäter du")}</a></div></div>'
    if i not in KIT and fam == 'silver' and lv == LEAD:
        h += f'<p class="el-note">{t("We have a beta knob kit for the original Machinedrum SPS-1 MKI. It is not tested on this model, so do not buy it for this one until the free test fits.","Vi har ett betakit med rattar till original-Machinedrum SPS-1 MKI. Det är inte testat på den här modellen, så köp det inte hit förrän gratisprovet passar.")} <a href="../elektron-machinedrum-sps1-mki/">{t("See that kit","Se kitet")} →</a></p>'
    h += f'<p class="fine">{t("Sources are owner posts, repair parts and component drawings, checked December 2026. Not confirmed by Elektron, and not a promise that a cap fits.","Källorna är ägarinlägg, reparationsdelar och komponentritningar, kontrollerade december 2026. Inte bekräftat av Elektron och inget löfte om att en ratt passar.")}</p><div class="actions"><a class="btn small" href="#measure">{t("Send us a measurement","Skicka ett mått")} ↓</a><a class="btn small" href="../elektron/">{t("All Elektron machines","Alla Elektron-maskiner")} →</a></div></section>{B}'
    return h

def bild(i):
    for s in ('-10-shape-angle', '-mixed-angle-v2', '-mixed-angle'):
        p = f'{D}/assets/model-3d/{i}{s}.webp'
        if os.path.exists(p): return p
os.makedirs(D+'/assets/elektron', exist_ok=True); os.makedirs(D+'/elektron', exist_ok=True)
for i, namn, fam, lv, rows in M:
    p = f'{D}/{i}/index.html'; s = open(p, encoding='utf-8').read()
    s = re.sub(re.escape(A)+'.*?'+re.escape(B), '', s, flags=re.S).replace(CSS, '')
    at = s.index('<section id="interactive-top"') if '<section id="interactive-top"' in s else s.index('id="interactive-top"')
    at = s.rindex('<section', 0, at+9)
    s = s[:at] + ruta(i, namn, fam, lv, rows) + s[at:]
    s = s.replace('</head>', CSS+'</head>', 1)
    s = s.replace('<span> / </span><span>Elektron</span>', '<span> / </span><a href="../elektron/">Elektron</a>', 1)
    open(p, 'w', encoding='utf-8').write(s)
    ut = f'{D}/assets/elektron/{i}.webp'
    if not os.path.exists(ut):
        im = Image.open(bild(i)).convert('RGB'); im.thumbnail((640, 520), Image.LANCZOS); im.save(ut, quality=80, method=6)

# --- samlingssida ---
def kort(m):
    i, namn, fam, lv, rows = m; c = cat[i]['blueprint']['counts']; w, h = Image.open(f'{D}/assets/elektron/{i}.webp').size
    n = c['rotary']; fd = c['fader']
    en = f'{n} knobs' + (f', {fd} fader' if fd else ''); sv = f'{n} rattar' + (f', {fd} fader' if fd else '')
    k = f'<span class="el-badge kit">{t("Beta kit","Betakit")}</span>' if i in KIT else ''
    return f'<a class="el-card" href="../{i}/"><img src="../assets/elektron/{i}.webp" width="{w}" height="{h}" loading="lazy" decoding="async" alt="Elektron {e(namn)} design preview"><span class="el-name">{e(namn)}</span><span class="fine">{t(en,sv)}</span><span class="el-tags">{k}<span class="el-badge {lv}">{t(*LV[lv])}</span></span></a>'
ref = open(D+'/elektron-syntakt/index.html', encoding='utf-8').read()
header = ref[ref.index('<header'):ref.index('</header>')+9]; foot = ref[ref.index('<footer'):]
url = 'https://phunkshunzaudio.se/caps/elektron/'
titel = 'Elektron replacement knobs: fit guide for 30 machines | PHKNZ CAPS'
besk = 'Shaft sizes, free 3D-printable fit tests and knob kits for Elektron Digitakt, Digitone, Syntakt, Octatrack, Machinedrum, Monomachine, Analog Four, Rytm and more.'
ld = {"@context":"https://schema.org","@graph":[{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Phunkshunz Audio","item":"https://phunkshunzaudio.se/"},{"@type":"ListItem","position":2,"name":"PHKNZ CAPS","item":"https://phunkshunzaudio.se/caps/"},{"@type":"ListItem","position":3,"name":"Elektron","item":url}]},{"@type":"CollectionPage","name":titel,"url":url,"description":besk,"hasPart":[{"@type":"WebPage","name":"Elektron "+m[1],"url":f"https://phunkshunzaudio.se/caps/{m[0]}/"} for m in M]}]}
by = {m[0]: m for m in M}
kits = ''.join(f'<div class="el-kit"><h3>{e(by[k][1])}</h3><p>{t(a,b)}</p><p class="fine">≈ €5.20 (59 SEK) · {t("Beta: fit not tested yet","Beta: passning inte testad än")}</p><a class="btn small" href="../{k}/">{t("See the kit","Se kitet")} →</a></div>' for k, a, b in [
  ('elektron-digitakt-original','Level/Data and A–H, nine knobs. Volume not included.','Level/Data och A–H, nio rattar. Volym ingår inte.'),
  ('elektron-octatrack-mki','Level and A–F, seven knobs. Headphone volume and crossfader not included.','Level och A–F, sju rattar. Hörlursvolym och crossfader ingår inte.'),
  ('elektron-machinedrum-sps1-mki','Level and A–H, nine knobs. Original non-UW model. Volume and the large wheel not included.','Level och A–H, nio rattar. Originalmodellen utan UW. Volym och stora ratten ingår inte.')])
assert len(KIT) == 3
grupper = ''.join(f'<section class="el-group"><h2>{t(*n)}</h2><div class="el-grid">{"".join(kort(m) for m in M if m[2]==k)}</div></section>' for k, n in FAM)
sida = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{e(titel)}</title><meta name="description" content="{e(besk)}"><link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:title" content="{e(titel)}"><meta property="og:description" content="{e(besk)}"><meta property="og:url" content="{url}"><meta property="og:image" content="https://phunkshunzaudio.se/caps/assets/model-3d/elektron-digitakt-original-mixed-angle.webp"><link rel="icon" href="../../favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../assets/caps.css?v=clear1"><script defer src="../assets/caps.js?v=clear1"></script>{CSS}<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script></head><body><a class="skip" href="#main">Skip to content</a>{header}<main id="main"><div class="shell"><div class="crumb"><a href="../">{t("Devices","Enheter")}</a><span> / </span><span>Elektron</span></div>
<div class="page-title"><div><span class="eyebrow">{t("30 MACHINES","30 MASKINER")}</span><h1>{t("Knobs for your Elektron","Rattar till din Elektron")}</h1><p class="lead">{t("Pick your machine to see what is known about the shafts, get a free fit test and see if there is a kit.","Välj din maskin för att se vad som är känt om axlarna, hämta ett gratis prov och se om det finns ett kit.")}</p></div></div>
<section class="panel el-kits"><h2>{t("Kits you can buy now","Kit du kan köpa nu")}</h2><div class="el-kitgrid">{kits}</div></section>
{grupper}
<section class="panel el-fit" id="buttons"><h2>{t("Looking for buttons?","Letar du efter knappar?")}</h2><p class="el-sum">{t("We do not make buttons yet, but it is what owners ask for. Tell us your exact model and which button you miss.","Vi gör inte knappar än, men det är vad ägare frågar efter. Berätta exakt modell och vilken knapp du saknar.")}</p><p>{f("Elektron sells full button cap kits, from $46, for Analog Four MKII, Analog Rytm MKII, Analog Heat MKII and +FX, Digitakt I and II, Digitone I, II and Keys, Octatrack MKII, Syntakt and Tonverk.","Elektron säljer hela knappkit, från 46 dollar, till Analog Four MKII, Analog Rytm MKII, Analog Heat MKII och +FX, Digitakt I och II, Digitone I, II och Keys, Octatrack MKII, Syntakt och Tonverk.","smooth","rubber")}</p><p>{f("For Machinedrum and Monomachine, one owner shares 3D-scanned button files for free.","Till Machinedrum och Monomachine delar en ägare 3D-skannade knappfiler gratis.","jw")}</p></section>
<section class="panel el-fit" id="help"><h2>{t("Got a caliper? Help us make your kit","Har du ett skjutmått? Hjälp oss göra ditt kit")}</h2><p class="el-sum">{t("One good measurement can turn a design preview into a real kit. We need these most:","Ett bra mått kan göra en designvy till ett riktigt kit. Det här behöver vi mest:")}</p><ul class="el-need"><li>{t("Monomachine: shaft and cap height on one A–H knob, Level and volume.","Monomachine: axel- och ratthöjd på en A–H-ratt, Level och volym.")}</li><li>{t("Digitone and Syntakt: how much taller the encoder shaft is than the volume shaft.","Digitone och Syntakt: hur mycket högre encoderaxeln är än volymaxeln.")}</li><li>{t("Any model marked “Not known yet”: diameter and size across the flat.","Alla modeller märkta ”Inte känt än”: diameter och mått över flatan.")}</li><li>{t("One loose button cap: a photo of the underside next to a caliper.","En lös knapphatt: foto på undersidan bredvid ett skjutmått.")}</li></ul><div class="actions"><a class="btn solid" href="https://payhip.com/MASKINHALLEN/contact" target="_blank" rel="noopener">{t("Send a measurement","Skicka ett mått")} ↗</a><a class="btn" href="../guides/measure-shaft/">{t("How to measure","Så mäter du")}</a></div></section>
<p class="fine">{t("Independent, not affiliated with Elektron. Images are our own design previews, not photos of finished parts.","Oberoende, inte ansluten till Elektron. Bilderna är våra egna designvyer, inte foton av färdiga delar.")}</p></div></main>{foot}'''
open(D+'/elektron/index.html', 'w', encoding='utf-8').write(sida)
# --- länk från CAPS-startsidan och sitemap ---
p = D+'/index.html'; s = open(p, encoding='utf-8').read(); s = re.sub(r'<!-- elektron-lank -->.*?<!-- /elektron-lank -->', '', s, flags=re.S)
mark = '<div class="category-nav"'; assert s.count(mark) == 1
s = s.replace(mark, f'<!-- elektron-lank --><p class="el-banner"><a class="btn" href="elektron/">{t("Elektron: all machines and fit tests","Elektron: alla maskiner och prov")} →</a></p><!-- /elektron-lank -->'+mark)
open(p, 'w', encoding='utf-8').write(s)
s = open('sitemap.xml', encoding='utf-8').read()
if url not in s: s = s.replace('</urlset>', f'<url><loc>{url}</loc><lastmod>2026-12-28</lastmod></url>\n</urlset>')
for m in M: s = re.sub(r'(<loc>https://phunkshunzaudio\.se/caps/'+m[0]+r'/</loc><lastmod>)[^<]*', r'\g<1>2026-12-28', s)
open('sitemap.xml', 'w', encoding='utf-8').write(s)
print(len(M), 'maskinsidor,', {k: sum(m[3]==k for m in M) for k in LV})
