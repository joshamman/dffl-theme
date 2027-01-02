"""Writes layers.html, the post "What goes under a dry suit?" for the Gear comparison template: python3 compare/layers.py"""
import re
from pathlib import Path
from PIL import Image
SLUG='a-comprehensive-review-of-advanced-thermal-technologies-evaluating-cold-weather-base-layers-and-drysuit-undergarments-as-alternatives-to-bares-omnired'
U='?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign='+SLUG
G='/wp-content/themes/dffl/assets/images/compare/layers/'
T=Path(__file__).resolve().parents[2]/'dffl/assets/images/compare/layers'
def a(u,t):return f'<a href="{u}{"" if "dffl.com/" in u or "utm_" in u else U}" target="_blank" rel="noopener">{t}</a>'
def im(n,alt='',lazy=True):
    w,h=Image.open(T/(n+'.webp')).size
    return f'<img src="{G}{n}.webp" alt="{alt}" width="{w}" height="{h}"'+(' loading="lazy"' if lazy else ' fetchpriority="high"')+'>'
F='https://fourthelement.com/';HALO=F+'collections/halo-a-r-series';J2=F+'collections/j2-baselayer-series';XE=F+'collections/xerotherm-undergarments';ARC=F+'products/mens-arctic-top';AX=F+'collections/arctic-x-series'
XM='https://www.divedui.com/products/xm450-jumpsuit-version-iv-2025';BZ='https://varuste.net/en/p60014/santi-extreme-bz-400x';FL='https://www.paragondivestore.com/products/santi-flex190';K2='https://scubapro.johnsonoutdoors.com/us/shop/dive-wear/drysuits/k2-extreme-one-piece-undersuit'
lo,hi=26,64
def rng(x,y):return f'<span class="c-range" aria-hidden="true"><i style="--a:{round((x-lo)/(hi-lo),3)};--b:{round((y-lo)/(hi-lo),3)}"></i></span>'
def steps(X,c=''):return f'<ul class="c-steps{c}">\n'+'\n'.join(f'<li><p><strong>{h}</strong> {t}</p></li>' for h,t in X)+'\n</ul>'
def head(H):return '<thead role="rowgroup"><tr role="row">'+''.join(f'<th role="columnheader" scope="col">{h}</th>' for h in H)+'</tr></thead>'
S=[f'<div class="c-star c-people c-one">{im("halo","Fourth Element Halo A°R undersuit",lazy=False)}<span class="c-tag">We call it the snowsuit</span><span class="c-tag">It floats</span></div>','MORE']
S.append(f'''<section class="c-picks c-quad" aria-labelledby="c-short"><h2 id="c-short">Too long; didn’t read</h2><ul>
<li><span class="c-pic">{im('j2top')}</span><p><strong>Next to your skin:</strong> a thin layer that moves sweat away. Never cotton.</p></li>
<li><span class="c-pic">{im('halo')}</span><p><strong>Over that:</strong> one thicker undersuit, chosen for the temperature of the water.</p></li>
<li><span class="c-pic">{im('arcticx')}</span><p><strong>For cool water, 50 to 61°F:</strong> a fleece suit such as the {a(AX,'Fourth Element Arctic')}.</p></li>
<li><span class="c-pic">{im('xm450')}</span><p><strong>For cold water, below 45°F:</strong> a thicker Thinsulate suit such as the {a(XM,'DUI XM450')} or {a(BZ,'Santi BZ400X')}.</p></li>
<li class="c-wide"><p><strong>From our own dives:</strong> <span>Both of our Fourth Element undersuits were a little underwhelming for the price. Josh wouldn’t buy the thick {a(HALO,'Halo A°R')} again, because it floats too much.</span></p></li>
<li class="c-wide"><p><strong>“Heat-reflecting” fabric:</strong> <span>buy it if it fits and feels good. We found big claims and little public test data.</span></p></li></ul></section>''')
S.append('<p class="c-note">Most dry suits do not keep you warm by themselves. Your undersuit does that, by holding still air around you. This guide covers which layers to wear and what they cost. The comparison draws on makers’ specs and shop listings. The notes on our own layers come from diving in them.</p>')
S.append(f'''<section class="c-ours"><h2>What we wear</h2>
<div class="c-pick"><div class="c-shot" data-n="J2">{im('j2top','Fourth Element J2 top')}</div><div><h3>The thin one: <span class="s-nb">{a(J2,'J2')}</span></h3><p>We wear two kinds of Fourth Element undersuits, under our custom {a(F+'collections/argonaut','Argonaut Stealth dry suits')}. We did a lot of research first, and both were still a little underwhelming for the price. The J2 is a two-piece, and it’s really nice to wear. We just expected more for the money.</p></div></div>
<div class="c-pick"><div class="c-shot" data-n="30 lb">{im('halo','Fourth Element Halo A°R undersuit')}</div><div><h3>The thick one: {a(HALO,'Halo A°R')}</h3><p>This is the one-piece we call the snowsuit. It’s heavy to carry, but in the water it floats. Fourth Element {a(F+'products/mens-halo-ar','sells it as less buoyant')} than other undersuits. That is not what we found. We used almost 30 pounds of weight on a recent dive. Josh wouldn’t buy it again.</p></div></div>
<div class="c-pick"><div class="c-shot" data-n="Hands">{im('gloves','Fourth Element Halo A°R gloves')}</div><div><h3>For our hands: {a(F+'products/halo-ar-gloves','Halo A°R gloves')}</h3><p>They go inside our dry gloves as a warm liner.</p></div></div></section>''')
S.append('<section class="c-look"><h2>How the layers work</h2><div class="c-slice" aria-hidden="true"><b>You</b><b>Thin layer</b><b>Thick layer, full of air</b><b>Dry suit</b><b>Cold lake</b></div>'+steps([('The thin layer',f'sits on your skin and moves sweat outward. Damp fabric against your skin makes you cold, and cotton holds water. Merino wool and polyester are both common on land. For dry suits, {a("https://www.divedui.com/pages/insulation-strategies-for-drysuit-divers/","DUI recommends only polyester and polypropylene")}.'),
 ('The thick layer','traps air, and water pressure squeezes it thinner. DUI says some materials lose up to 70% of their warmth that way. So a jacket that feels warm on the boat may not feel warm on the bottom.'),
 ('If the suit leaks,','the material matters even more. DUI says Thinsulate keeps about 85% of its warmth after you wring it out. That is the maker’s own figure. If your suit floods, end the dive.')],' c-three')+'</section>')
thin=f'{a(J2,"J2")}, then {a(XE,"Xerotherm")}';arc=f'{a(ARC,"Arctic")}'
R=[(50,61,'50 to 61°F','(10 to 16°C)','None listed',arc),(37,52,'37 to 52°F','(3 to 11°C)',thin,arc),(30,46,'30 to 46°F','(−1 to 8°C)',thin,a(HALO,'Halo 3D'))]
S.append(f'''<section class="c-side"><div class="c-head"><h2>What to wear, by water temperature</h2><p>These ranges come from {a('https://www.omao.noaa.gov/sites/default/files/documents/Drysuit%20Underwear%20%26%20Layering%20Guide.pdf','Fourth Element’s layering guide')}, so the products are all its own. Its store now lists the {a(AX,'Arctic X')} and the {a(HALO,'Halo A°R')}, so ask a dealer how they compare with the {a(ARC,'Arctic')} and {a(HALO,'Halo 3D')} named here. Other brands make similar layers. Treat this as a starting point, because some people get cold much sooner than others.</p></div>
<table class="c-board c-temps" role="table">{head(('Water','Thin layers','Thick layer'))}<tbody role="rowgroup">
'''+''.join(f'<tr role="row"><th role="rowheader" scope="row">{rng(x,y)}{f} <small>{c}</small></th><td role="cell" data-l="Thin layers"><span>{t}</span></td><td role="cell" data-l="Thick layer"><span>{k}</span></td></tr>\n' for x,y,f,c,t,k in R)+'</tbody></table></section>')
D=[('arcticx',AX,'Fourth Element Arctic&nbsp;X','Stretch nylon outside, polyester inside',None,'None given','<b>$615</b>'),('flex190',FL,'Santi Flex190','Climashield, 0.96&nbsp;clo',(45,57),'45 to 57°F','Ask a&nbsp;dealer'),('bz400x',BZ,'Santi BZ400X','Thinsulate, 1.80&nbsp;clo',(lo,45),'Below 45°F','Ask a&nbsp;dealer'),
 ('k2',K2,'Scubapro K2&nbsp;Extreme','Two layers of&nbsp;fleece',None,'None given','<b>$469</b>'),('xm450',XM,'DUI XM450','Thinsulate, with stretch&nbsp;panels',(28,45),'28 to 45°F','<b>$749</b>')]
S.append(f'''<section class="c-side"><div class="c-head c-solo"><h2>Five undersuits compared</h2></div>
<table class="c-board c-suits" role="table">{head(('Undersuit','Made of','Maker’s water range','Price'))}<tbody role="rowgroup">
'''+''.join(f'<tr role="row"><th role="rowheader" scope="row">{im(k)}{a(u,n)}</th><td role="cell" data-l="Made of"><span>{m}</span></td><td role="cell" data-l="Maker’s water range">{rng(*r) if r else ""}<span>{t}</span></td><td role="cell" data-l="Price"><span>{p}</span></td></tr>\n' for k,u,n,m,r,t,p in D)+'''</tbody></table>
<p class="c-small">US shop prices, checked December 29, 2026. Product links go to the maker where we can, and prices there can differ. “Clo” measures warmth: a higher number is warmer. Only Santi’s suits listed one.</p></section>''')
S.append(f'''<section class="c-say c-long"><div><h2>Does heat-reflecting fabric work?</h2>
<p>BARE says its {a('https://www.baresports.com/blog/what-is-omnired-and-how-does-it-work/','Omnired fabric')} holds 13 minerals that catch your body heat and send it back. Columbia prints {a('https://www.columbia.com/omni-heat-infinity/','shiny dots')} inside its {a('https://www.columbia.com/omni-heat-infinity/','Omni-Heat')} layers for the same reason. Both may be good clothes. But BARE’s page says studies back it up without naming one, and we found no independent test in a dry suit.</p>
<p><span class="c-pull">Trapped air is the part we’d pay for.</span> Pick your layers for thickness, fit and stretch, and treat the reflecting as a bonus.</p></div></section>''')
S.append('<section class="c-look"><h2>Before you dive it</h2>'+steps([('Check your weights again.','A thicker undersuit holds more air, so you need more lead. Do a weight check each time you change layers.'),('Move around in it.','Put on the undersuit and the dry suit, then reach, squat and touch your valves. If the undersuit bunches or pulls, change the size.'),
 ('Look after your feet and hands.','Thick socks only help if your boots still have room. For cold water, dry gloves with a warm liner beat wet ones.'),('Bring a spare thin layer.','A dry one feels very good before the second dive.')],' c-four')
 +f'''<p class="c-lead c-after">Still choosing the suit itself? Read {a('https://dffl.com/the-ultimate-guide-to-high-end-dry-suits-for-recreational-divers-prioritizing-warmth-and-comfort-for-couples/','choosing a cold-water dry suit')}.</p>
<p class="c-lead c-after">Buy at your local dive shop if you can. You can feel the fabric and check the fit before you pay. We dive with {a('https://americandivezone.com/?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=local-dive-shop','American Dive Zone')} in Kentwood, Michigan, and we’re big fans.</p></section>''')
S.append(f'''<p class="c-small"><em>Updated December 29, 2026. We cut this guide down, rechecked the specs and prices, and removed footnotes that no longer led anywhere.</em> Product pictures: {a(F,'Fourth Element')}, {a('https://www.divedui.com/','DUI')}, {a('https://scubapro.johnsonoutdoors.com/us/','Scubapro')} and Santi.</p>''')
S.append('<p class="dffl-signoff"><strong>DFFL:</strong> Dress For Frigid Lakes.</p>')
S=[re.sub(r' ((?:(?!&nbsp;)[^ <>])+)(</span></td>|</p></li>)',r'&nbsp;\1\2',b) for b in S]
Path(__file__).with_name('layers.html').write_text('\n\n'.join('<!-- wp:more -->\n<!--more-->\n<!-- /wp:more -->' if b=='MORE' else '<!-- wp:html -->\n'+b+'\n<!-- /wp:html -->' for b in S)+'\n')
