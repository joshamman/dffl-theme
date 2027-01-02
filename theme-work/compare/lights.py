"""Writes lights.html, the post "The diver's guide to high-lumen lights" for the Gear comparison template: python3 compare/lights.py
The reef to point a light at, above the post, is template-parts/swim-lights.php. It finds the post by its address."""
import math,re
from pathlib import Path
from PIL import Image
SLUG='the-divers-guide-to-high-lumen-illumination-a-comprehensive-analysis-of-premium-handheld-dive-lights'
U='?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign='+SLUG
G='/wp-content/themes/dffl/assets/images/compare/lights/'
T=Path(__file__).resolve().parents[2]/'dffl/assets/images/compare/lights'
def a(u,t):return f'<a href="{u}{"" if "dffl.com/" in u or "utm_" in u else U}" target="_blank" rel="noopener">{t}</a>'
def im(n,alt=''):
    w,h=Image.open(T/(n+'.webp')).size
    return f'<img src="{G}{n}.webp" alt="{alt}" width="{w}" height="{h}" loading="lazy">'
L=dict(cx3=('https://diverite.com/products/lights/cx3-handheld-light/','Dive Rite CX3+'),bx2=('https://diverite.com/products/lights/bx2-handheld-light/','Dive Rite BX2'),
 dc710=('https://orcatorch.com/product/dc710.html','OrcaTorch DC710'),d920=('https://www.orcatorch.com/product/D920.html','OrcaTorch D920'),
 t3500s=('https://tovatec.com/products/tovatec-3500-lumen-spot-light','Tovatec T3500S'),vtl4200p=('https://bigbluedivelights.com/products/4200-lumen-dual-beam-light-wide-narrow/','Bigblue VTL4200P'),
 hydra6000=('https://krakensports.ca/product/hydra-6000-v2/','Kraken Hydra 6000 V2'))
def l(k,t=None):return a(L[k][0],t or L[k][1])
SD='https://www.scubadiving.com/how-do-i-choose-dive-light'
# lumens it holds, lumens on turbo, beams in degrees, hours, then the same in words
D=[('cx3',1900,0,(8,),3,'1,900','8° spot','3 hours','$179'),('bx2',1000,0,(6,),1,'1,000','6° spot','About 1 hour, then it slowly dims','$119'),
 ('dc710',1700,3000,(6,),1.667,'1,700 on high (3,000 on turbo)','6° spot','1 hour 40 minutes','$129.95'),('d920',2400,5000,(9,),4.417,'2,400 on high (5,000 on turbo)','9° spot','4 hours 25 minutes','$399.95'),
 ('t3500s',3500,0,(13,),1.25,'3,500','13° spot','1 hour 15 minutes','$274.95'),('vtl4200p',4200,0,(120,10),1.5,'4,200 flood, 1,300 spot','120° flood, 10° spot','1.5 hours on flood','$549.99'),
 ('hydra6000',6000,0,(100,),1,'6,000','100° flood','1 hour','$499')]
keep=lambda t:re.sub(r'(\d) (hour|minute)',r'\1&nbsp;\2',t)
def disc(x,turbo):
    top=max(x,turbo);return f'<span class="c-disc" aria-hidden="true" style="--v:{round(math.sqrt(top/6000),3)}">'+(f'<i style="--v:{round(math.sqrt(x/turbo),3)}"></i>' if turbo else '')+'</span>'
def big(t):
    n,_,r=t.partition(' ');return f'<b>{n}</b> {r}' if r else f'<b>{n}</b>'
rows=''.join(f'''<tr role="row"><th role="rowheader" scope="row">{im(k)}{l(k)}</th><td role="cell" data-l="Lumens">{disc(x,tu)}<span>{big(tl)}</span></td><td role="cell" data-l="Beam"><span class="c-fan" aria-hidden="true">{''.join(f'<i style="--v:{b}deg"></i>' for b in bs)}</span><span>{tb}</span></td><td role="cell" data-l="Time at that level"><span class="c-bar" aria-hidden="true"><i style="--v:{round(h/5,3)}"></i></span><span>{keep(tt)}</span></td><td role="cell" data-l="Price"><span><b>{pr}</b></span></td></tr>
''' for k,x,tu,bs,h,tl,tb,tt,pr in D)
def steps(X,c=''):return f'<ul class="c-steps{c}">\n'+'\n'.join(f'<li><p><strong>{h}</strong> {t}</p></li>' for h,t in X)+'\n</ul>'
def sea(k,v,c=''):return f'<span class="c-sea{c}" aria-hidden="true" style="--v:{v}deg">{im(k)}</span>'
S=['''<section class="c-picks" aria-labelledby="c-short"><h2 id="c-short">Too long; didn’t read</h2><ul>
'''+f'''<li><span class="c-pic">{im('cx3')}</span><p><strong>Our pick for most dives:</strong> the {l('cx3')}. It has 1,900 lumens, a tight beam and three hours on full, for $179.</p></li>
<li><span class="c-pic">{im('bx2')}</span><p><strong>For less money:</strong> the {l('bx2')}. It has 1,000 lumens and about an hour on full, for $119.</p></li>
<li><span class="c-pic">{im('vtl4200p')}</span><p><strong>One light for both jobs:</strong> the {l('vtl4200p')}, with a flood and a spot, for $549.99.</p></li>
<li class="c-wide"><p><strong>Murky water, wrecks, looking under ledges:</strong> get a narrow beam, about 6 to 13 degrees.</p></li>
<li class="c-wide"><p><strong>Video and photos:</strong> get a wide beam, 100 degrees or more.</p></li>
<li class="c-wide"><p><strong>Always:</strong> read the run time next to the lumens, and carry a backup.</p></li></ul></section>''']
S.append('<p class="c-note">We like bright lights as much as anyone. The biggest number on the shelf still may not be the right light for your dive. This guide explains the numbers, then compares seven lights. The figures come from makers and shops. We did not test the lights ourselves.</p>')
S.append('<section class="c-look"><h2>What the numbers mean</h2>'+steps([('Lumens','count all the light that comes out. Two lights with the same lumens can look very different underwater.'),
 ('Beam angle','tells you how wide that light spreads. Squeeze 2,000 lumens into 8 degrees and you get a bright spot that reaches far. Spread them over 120 degrees and you get a soft glow up close.'),
 ('Run time',f'tells you how long the light lasts at a given setting. “Turbo” is often a short burst. {a("https://divernet.com/scuba-gear/test-extra-light-up-your-dive-with-orcatorch-d710/","One popular 3,000-lumen light")} holds that level for one minute at a time, then you use its <span class="s-nb">1,700-lumen setting.</span>'),
 ('CRI',f'scores how true colors look, out of 100. Water takes away red first, and {a(SD,"by about 30 feet")} most things look blue-green. If you take photos, look for a CRI of 90 or more.')],' c-four')+'</section>')
S.append(f'''<section class="c-versus"><h2>Match the beam to the dive</h2><div class="c-two">
<div>{sea('cx3',11)}<p><strong>Go narrow for murky water.</strong> A wide beam lights up all the bits floating in front of you, and they shine back at you. A narrow beam {a('https://krakensports.ca/blog/beam-angle-underwater-lights/','lights fewer of them and reaches farther')}. It also works well for signaling a buddy and for looking into holes.</p></div>
<div>{sea('vtl4200p',100,' c-flood')}<p><strong>Go wide for cameras.</strong> A flood covers the whole scene evenly, with no hot spot in the middle. Scuba Diving magazine suggests {a(SD,'at least 2,000 lumens')} for photos and video.</p></div></div>
<p class="c-lead c-after"><strong>For a night dive on a reef,</strong> either can work. Pick a light with lower settings, because full power can be too much when your eyes have adjusted to the dark.</p></section>''')
H=('Light','Lumens','Beam','Time at that level','Price')
S.append(f'''<section class="c-side"><div class="c-head c-solo"><h2>Seven lights compared</h2></div>
<table class="c-board" role="table"><thead role="rowgroup"><tr role="row">{''.join(f'<th role="columnheader" scope="col">{h}</th>' for h in H)}</tr></thead><tbody role="rowgroup">
{rows}</tbody></table>
<p class="c-small"><span class="c-key">Stripes mean turbo.</span> US shop prices, checked December 29, 2026. Product links go to the maker where we can, and prices there can differ. Kraken says it no longer makes the Hydra 6000 V2, so check that a shop still has one.</p></section>''')
S.append(f'''<section class="c-ours"><h2>The two we’d pick</h2>
<div class="c-pick"><div class="c-shot" data-n="3 hours">{im('cx3','Dive Rite CX3+')}</div><div><h3>For most dives: {l('cx3')}</h3><p>It has fewer lumens than most lights in our table. But it gives you three hours on full, a beam that works in murky water, and four power levels. You charge it through a magnetic clip, so you don’t open the case each time. Every time you open a light, you give water a chance to get in.</p></div></div>
<div class="c-pick"><div class="c-shot" data-n="2 in 1">{im('vtl4200p','Bigblue VTL4200P')}</div><div><h3>For one light that does more: {l('vtl4200p')}</h3><p>You get a wide flood for video and a narrow spot for looking around. It has a red mode too, and one version adds blue light that makes some corals glow. It costs about three times as much as the {l('cx3','CX3+')}, so buy it if you’ll use the flood.</p></div></div>
<p class="c-lead c-after">Want far more light than this? We listed the brightest ones in {a('https://dffl.com/masters-of-the-deep/','Masters of the Deep')}.</p></section>''')
DU=[('Lumens','1,000','1,900',2),('Beam','6° spot','8° spot',0),('Time on full','About 1 hour, then it slowly&nbsp;dims','3&nbsp;hours',2),('Power settings','One','Four, plus a&nbsp;strobe',2),('On and off','Twist','Push&nbsp;button',0),('Charging','Micro-USB port on the&nbsp;battery','Magnetic clip on the&nbsp;tail',0),('Depth rating','492 ft (150&nbsp;m)','330 ft (100&nbsp;m)',1),('Weight','9 oz (255&nbsp;g)','12 oz (340&nbsp;g)',1),('Price','$119','$179',1)]
S.append(f'''<section class="c-duel"><div class="c-head"><h2>Dive Rite BX2 or CX3+?</h2><p>Both are small lights with a narrow beam, and they come from the same maker. The price gap is $60.</p></div>
<table><thead><tr><th scope="col"><span class="c-hide">Spec</span></th><th scope="col"><span class="c-pic">{im('bx2')}</span>{l('bx2','BX2')}</th><th scope="col"><span class="c-pic">{im('cx3')}</span>{l('cx3','CX3+')}</th></tr></thead><tbody>
'''+'\n'.join(f'<tr><th scope="row">{h}</th><td{" class=c-best" if w==1 else ""}>{re.sub(r" ([(])",r" <small>(",x)+("</small>" if "(" in x else "")}</td><td{" class=c-best" if w==2 else ""}>{re.sub(r" ([(])",r" <small>(",y)+("</small>" if "(" in y else "")}</td></tr>' for h,x,y,w in DU)+f'''
</tbody></table><div class="c-two">
<div><p><strong>Buy the {l('cx3','CX3+')} as your main light.</strong> You get almost twice the light and three times as long on full. You can also turn it down on a night dive.</p></div>
<div><p><strong>Buy the {l('bx2','BX2')} as a strong backup,</strong> or as a first light if $179 is too much. It is lighter, simpler and rated deeper. It has only one setting, though, and you open the case to charge it.</p></div></div></section>''')
S.append('<section class="c-look c-dark"><h2>Look after it</h2>'+'''<ul class="c-steps c-four c-plainly">
<li><p>Rinse your light in fresh water after every dive day, and let it dry.</p></li>
<li><p>Check the O-ring for sand, hair and cracks before you close the case.</p></li>
<li><p>Charge it the night before, then turn it on once before you leave home.</p></li>
<li><p>Carry a small backup on any dive where you need a light. 200 to 500 lumens is common.</p></li>
</ul>'''+f'''<p class="c-lead">Buy at your local dive shop if you can. You can hold the light first, and you’ll have someone to ask if it acts up. We dive with {a('https://americandivezone.com/?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=local-dive-shop','American Dive Zone')} in Kentwood, Michigan. Tell them we said hi.</p></section>''')
S.append(f'''<p class="c-small"><em>Updated December 29, 2026. We cut this guide to a fifth of its old length, rechecked the numbers and removed footnotes that no longer led anywhere.</em> Product pictures: {a('https://diverite.com/','Dive Rite')}, {a('https://www.orcatorch.com/','OrcaTorch')}, {a('https://tovatec.com/','Tovatec')}, {a('https://bigbluedivelights.com/','Bigblue')} and {a('https://krakensports.ca/','Kraken Sports')}.</p>''')
S.append('<p class="dffl-signoff"><strong>DFFL:</strong> Dim Flashlights Find Little.</p>')
S=[re.sub(r' ((?:(?!&nbsp;)[^ <>])+)(</span></td>|</p></li>)',r'&nbsp;\1\2',b) for b in S]
Path(__file__).with_name('lights.html').write_text('\n\n'.join('<!-- wp:html -->\n'+b+'\n<!-- /wp:html -->' for b in S)+'\n')
