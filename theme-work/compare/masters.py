"""Writes masters.html, the post "Masters of the Deep" for the Gear comparison template: python3 compare/masters.py"""
import math
from pathlib import Path
U='utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=masters-of-the-deep'
G='/wp-content/themes/dffl/assets/images/compare/lights/'
from PIL import Image
T=Path(__file__).resolve().parents[2]/'dffl/assets/images/compare/lights'
def a(u,t):return f'<a href="{u}?{U}" target="_blank" rel="noopener">{t}</a>'
def im(n,alt,c='',lazy=True):
    w,h=Image.open(T/(n+'.webp')).size
    return f'<img src="{G}{n}.webp" alt="{alt}" width="{w}" height="{h}"'+(f' class="{c}"' if c else '')+(' loading="lazy"' if lazy else ' fetchpriority="high"')+'>'
B='https://bigbluedivelights.com/products/';O='https://www.orcatorch.com/product/'
L=dict(
 vl65000p=(B+'65000-lumen-pro-video-light/','Bigblue VL65000P'),vl36000p=(B+'36000-lumen-pro-video-lightvl36000p/','Bigblue VL36000P'),
 hydra18000=('https://krakensports.ca/product/kraken-hydra-18000/','Kraken Hydra 18000'),vtl13500p=(B+'13500-lumen-wide-beam-2900-lumen-spot-beam-blacksku-vtl13500p-max/','Bigblue VTL13500P-MAX'),
 d920=(O+'D920.html','OrcaTorch D920'),d630=(O+'D630.html','OrcaTorch D630 V2.0'),d710=(O+'D710.html','OrcaTorch D710'))
def l(k,t=None):return a(L[k][0],t or L[k][1])
# lumens at full, lumens it holds, beams in degrees, hours at full, hours on the setting it holds
D=[('vl65000p',65000,0,(160,),1.5,0,'65,000','160° flood','1.5 hours','$3,799'),
 ('vl36000p',36000,0,(160,),1.5,0,'36,000','160° flood','1.5 hours','$2,089.99'),
 ('hydra18000',18000,15000,(120,),.667,1,'18,000 on turbo, 15,000 on high','120° flood','40 minutes on turbo, 1 hour on high','$1,150'),
 ('vtl13500p',13500,0,(120,10),3,0,'13,500 flood, 2,900 spot','120° flood, 10° spot','3 hours on flood','$1,189.99'),
 ('d920',5000,2400,(9,),1.5,4.417,'5,000 on turbo, 2,400 on high','9° spot','1.5 hours on turbo, 4 hours 25 minutes on high','$399.95'),
 ('d630',4000,0,(7,),4.5,0,'4,000','7° spot','4 to 5 hours (sellers disagree)','$549.95, on sale for $439.92'),
 ('d710',3000,1700,(6,),1/60,1.667,'3,000 on turbo, 1,700 on high','6° spot',a('https://divernet.com/scuba-gear/test-extra-light-up-your-dive-with-orcatorch-d710/','1 minute on turbo')+', 1 hour 40 minutes on high','$129.95')]
def disc(x,y):
    d=lambda v:round(math.sqrt(v/65000),3)
    return f'<span class="c-disc" aria-hidden="true" style="--v:{d(x)}">'+(f'<i style="--v:{round(math.sqrt(y/x),3)}"></i>' if y else '')+'</span>'
def fan(bs):return '<span class="c-fan" aria-hidden="true">'+''.join(f'<i style="--v:{b}deg"></i>' for b in bs)+'</span>'
def bar(f,h):return f'<span class="c-bar" aria-hidden="true"><i style="--v:{round(f/5,3)}"{" class=c-burst" if h else ""}></i>'+(f'<i style="--v:{round(h/5,3)}"></i>' if h else '')+'</span>'
def big(t):
    n,_,r=t.partition(' ');return f'<b>{n}</b> {r}' if r else f'<b>{n}</b>'
rows=''
import re
keep=lambda t:re.sub(r'(\d) (hour|minute)',r'\1&nbsp;\2',t)
for k,f,h,b,t,u,tl,tb,tt,pr in D:
    p1,_,p2=pr.partition(',') if 'on sale' in pr else (pr,'','')
    rows+=f'''<tr role="row"><th role="rowheader" scope="row">{im(k,'')}{l(k)}</th><td role="cell" data-l="Lumens">{disc(f,h)}<span>{big(tl)}</span></td><td role="cell" data-l="Beam">{fan(b)}<span>{tb}</span></td><td role="cell" data-l="Time at full power">{bar(t,u)}<span>{keep(tt)}</span></td><td role="cell" data-l="Price"><span><b>{p1}{"," if p2 else ""}</b>{p2}</span></td></tr>
'''
S=[]
S.append(f'<div class="c-star">{im("vl65000p","Bigblue VL65000P video light",lazy=False)}</div>')
S.append('MORE')
S.append(f'''<section class="c-picks" aria-labelledby="c-short"><h2 id="c-short">Too long; didn’t read</h2><ul>
<li><span class="c-pic">{im('vl65000p','')}</span><p><strong>Brightest:</strong> The {l('vl65000p')} puts out 65,000 lumens and costs $3,799. It is a video light, and far more than most dives need.</p></li>
<li><span class="c-pic">{im('vtl13500p','')}</span><p><strong>Best all-rounder:</strong> The {l('vtl13500p')} gives you a wide flood and a narrow spot in one light, and lasts three hours on full, for $1,189.99.</p></li>
<li><span class="c-pic">{im('d710','')}</span><p><strong>Best value:</strong> The {l('d710')} costs $129.95. Its 3,000 lumens last one minute at a time. Plan on 1,700.</p></li>
<li class="c-wide"><p><strong>Before you buy:</strong> Check how long a light holds its top number. Some of the biggest claims are the shortest.</p></li></ul></section>''')
S.append('<p class="c-note">This is a list of very bright lights. We compared what makers and shops publish. We did not test these lights ourselves, so treat every number as the seller’s claim.</p>')
S.append(f'''<section class="c-side"><div class="c-head"><h2>The brightest lights, side by side</h2><p>A flood lights a wide area. A spot throws a tight beam a long way. Lumens measure all the light that comes out, so compare floods with floods and spots with spots.</p></div>
<table class="c-board" role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Light</th><th role="columnheader" scope="col">Lumens at full power</th><th role="columnheader" scope="col">Beam</th><th role="columnheader" scope="col">Time at full power</th><th role="columnheader" scope="col">Price</th></tr></thead><tbody role="rowgroup">
{rows}</tbody></table>
<p class="c-small"><span class="c-key">Stripes mean turbo.</span> US shop prices, checked December 29, 2026. Product links go to the maker where we can, and prices there can differ. Shops change them often.</p></section>''')
S.append(f'''<section class="c-ours"><h2>Our three picks</h2>
<div class="c-pick"><div class="c-shot" data-n="65,000">{im('vl65000p','Bigblue VL65000P')}</div><div><h3>For the most light: {l('vl65000p')}</h3><p>Nothing else we found comes close. It makes sense if you film wide reef scenes. If you want the same wide beam for less, the {l('vl36000p','VL36000P')} costs about $1,700 less and runs just as long.</p></div></div>
<div class="c-pick"><div class="c-shot" data-n="3 hours">{im('vtl13500p','Bigblue VTL13500P-MAX')}</div><div><h3>For one light that does both jobs: {l('vtl13500p')}</h3><p>Use the flood for video and the spot for looking under ledges. It also lasts longest of the floods here at full power. That matters more to us than another 10,000 lumens.</p></div></div>
<div class="c-pick"><div class="c-shot" data-n="$129.95">{im('d710','OrcaTorch D710')}</div><div><h3>For the money: {l('d710')}</h3><p>The headline number is 3,000 lumens, and it lasts one minute. After that you have 1,700 lumens in a tight beam for an hour and 40 minutes. At this price, that is still a lot of light.</p></div></div></section>''')
S.append(f'''<section class="c-say"><div><h2>Do you need this much light?</h2><p><span class="c-pull">Probably not.</span> In murky water a wide, bright beam lights up every speck between you and the fish. A smaller light with a narrow beam can show you more. We explain how to choose in <a href="https://dffl.com/the-divers-guide-to-high-lumen-illumination-a-comprehensive-analysis-of-premium-handheld-dive-lights/" target="_blank" rel="noopener">the diver’s guide to high-lumen lights</a>.</p>
<p>If you do want one, ask your local dive shop first. They can often order it, and they can tell you if it’s overkill. We dive with <a href="https://americandivezone.com/?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=local-dive-shop" target="_blank" rel="noopener">American Dive Zone</a> in Kentwood, Michigan.</p></div></section>''')
S.append(f'''<p class="c-small"><em>Updated December 29, 2026. We rechecked every number. The first version of this article named a 40,000-lumen Bigblue. We can’t find that light for sale anywhere, so we removed it. We also removed two lights that have been discontinued.</em> Product pictures: {a('https://bigbluedivelights.com/','Bigblue')}, {a('https://krakensports.ca/','Kraken Sports')} and {a('https://www.orcatorch.com/','OrcaTorch')}.</p>''')
S.append('<p class="dffl-signoff"><strong>DFFL:</strong> Dazzled Fish File Lawsuits.</p>')
# The last two words of every cell and short paragraph stay together.
S=[re.sub(r' ([^ <>]+)(</span></td>|</p></li>)',r'&nbsp;\1\2',b) for b in S]
Path(__file__).with_name('masters.html').write_text('\n\n'.join('<!-- wp:more -->\n<!--more-->\n<!-- /wp:more -->' if b=='MORE' else '<!-- wp:html -->\n'+b+'\n<!-- /wp:html -->' for b in S)+'\n')
