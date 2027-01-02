"""Writes suits.html, the post "Choosing a cold-water dry suit" for the Gear comparison template: python3 compare/suits.py"""
import re
from pathlib import Path
from PIL import Image
SLUG='the-ultimate-guide-to-high-end-dry-suits-for-recreational-divers-prioritizing-warmth-and-comfort-for-couples'
U='?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign='+SLUG
G='/wp-content/themes/dffl/assets/images/compare/suits/'
T=Path(__file__).resolve().parents[2]/'dffl/assets/images/compare/suits'
def a(u,t):return f'<a href="{u}{"" if "dffl.com/" in u or "utm_" in u else U}" target="_blank" rel="noopener">{t}</a>'
def im(n,alt='',lazy=True):
    w,h=Image.open(T/(n+'.webp')).size
    return f'<img src="{G}{n}.webp" alt="{alt}" width="{w}" height="{h}"'+(' loading="lazy"' if lazy else ' fetchpriority="high"')+'>'
UNDER='https://dffl.com/a-comprehensive-review-of-advanced-thermal-technologies-evaluating-cold-weather-base-layers-and-drysuit-undergarments-as-alternatives-to-bares-omnired/'
ARG='https://fourthelement.com/collections/argonaut';ZS='https://www.divedui.com/products/zip_seal_wrist_silicone_replacement_part'
# picture, link, name, type, zipper in words, zipper drawing (front, back, both), why, price, price number
D=[('exodry','https://scubapro.johnsonoutdoors.com/us/shop/dive-wear/drysuits/exodry-drysuit-women-4mm','Scubapro Exodry','4 mm neoprene','Back, metal','back','The lowest price here, and it feels like a wetsuit','$1,699',1699),
 ('dx300x','https://www.hollis.com/product/hollis-dx-300x-drysuit/','Hollis DX-300X','Trilaminate','Front','front','Tough fabric and silicone seals you can swap','$2,399.95',2400),
 ('tls350','https://www.divedui.com/products/tls350-classic-drysuit','DUI TLS350','Trilaminate','Front or shoulder, metal','front back',a(ZS,'ZipSeals')+' and lots of options','From $3,390',3390),
 ('emotion','https://scubadelphia.com/products/santi-e-motion-plus-drysuit-womens','Santi E.Motion Plus','Trilaminate','Front, plastic','front','Only 3.2 kg (7 lb), with a women’s cut in 12 sizes','$3,499',3499),
 ('d3ergo','https://waterproof.eu/products/drysuits/d3-ergo/','Waterproof D3 Ergo','Trilaminate','Back, plastic','back','A back zipper made to be closed without help','$3,954.50, on sale for $3,559.05',3954.5),
 ('argonaut',ARG,'Fourth Element Argonaut&nbsp;3.0','Trilaminate','Front, plastic','front','Made to your measurements. Allow about 12 weeks','$3,999',3999),
 ('xmission','https://www.baresports.com/products/mens-drysuits/trilaminate-mens-drysuits/x-mission-evolution/','BARE X-Mission Evolution','Trilaminate','Front, plastic','front','Built to stretch and move, and made to order','$4,259.95',4260),
 ('d7evo','https://waterproof.eu/products/drysuits/d7-evo/','Waterproof D7 Evo','Trilaminate','Front, plastic','front','Kevlar in the high-wear spots, and wrist seals you can swap','$4,495.95',4496)]
def price(t):
    p,c,r=t.partition(', on')
    f,_,n=p.rpartition(' ')
    return (f+' ' if f else '')+f'<b>{n}{"," if c else ""}</b>'+(' on'+r if c else '')
rows=''
for k,u,n,ty,z,zd,why,pr,v in D:
    rows+=f'''<tr role="row"><th role="rowheader" scope="row">{im(k)}{a(u,n)}</th><td role="cell" data-l="Type"><span class="c-cloth{' c-neo' if 'neo' in ty else ''}" aria-hidden="true"></span><span>{ty}</span></td><td role="cell" data-l="Zipper"><span class="c-zips" aria-hidden="true">{''.join(f'<i class="c-zip-{d}"></i>' for d in zd.split())}</span><span>{z}</span></td><td role="cell" data-l="Why look at it"><span>{why}</span></td><td role="cell" data-l="Price"><span class="c-bar" aria-hidden="true"><i style="--v:{round(v/4500,3)}"></i></span><span>{price(pr)}</span></td></tr>
'''
def steps(L,c=''):return f'<ul class="c-steps{c}">\n'+'\n'.join(f'<li><p><strong>{h}</strong> {t}</p></li>' for h,t in L)+'\n</ul>'
S=[f'<div class="c-star c-people">{im("us","Josh and Amy in their dry suits",lazy=False)}<span class="c-tag">Josh: boots too big</span><span class="c-tag">Amy: happy</span></div>','MORE']
S.append(f'''<section class="c-picks" aria-labelledby="c-short"><h2 id="c-short">Too long; didn’t read</h2><ul>
<li><span class="c-pic">{im('halo')}</span><p><strong>The suit keeps you dry. The clothes under it keep you warm.</strong> Budget for both.</p></li>
<li><span class="c-pic">{im('dx300x')}</span><p><strong>Trilaminate works for most people.</strong> It is light, it dries fast, and you can change the layers underneath to match the water.</p></li>
<li><span class="c-pic">{im('exodry')}</span><p><strong>Choose neoprene</strong> if you like the feel of a wetsuit and mostly dive in cold water.</p></li>
<li class="c-wide"><p><strong>Fit matters more than brand.</strong> Try the suit on over the thickest layers you plan to wear.</p></li>
<li class="c-wide"><p><strong>Get seals you can replace yourself,</strong> and take a dry suit class before you rely on the suit.</p></li></ul></section>''')
S.append('<p class="c-note">A dry suit costs a lot, and it is easy to buy the wrong one. This guide covers what to decide first and which suits to look at. It draws on makers’ specs, shop listings and published reviews. We did not test these suits side by side.</p>')
S.append(f'''<section class="c-lake"><figure>{im('lake','Josh and Amy in their dry suits at the edge of a lake')}</figure><div>
<p><strong>What we bought:</strong> we both went with custom-made {a(ARG,'Fourth Element Argonaut Stealth')} dry suits. Josh’s is blue and Amy’s is teal. They’re pretty good suits, and we love them. <span class="c-pull">But for the price, they don’t fit as well as we think they should.</span> Underneath, we wear Fourth Element’s {a('https://fourthelement.com/collections/j2-baselayer-series','J2')} and {a('https://fourthelement.com/collections/halo-a-r-series','Halo A°R')} layers. Both were a little underwhelming for the price, and {a(UNDER,'our undersuit guide')} says why.</p>
<p><strong>What Josh would do differently:</strong> give his real shoe size. We both went up a size, which can be right with other brands. Fourth Element starts from your real size and adds the room for thick socks. Amy is happy with hers, but Josh’s feet are far too big. The boots are built into the suit, so you can’t just swap them for a smaller pair. That is hard to take at the price of a custom suit.</p></div></section>''')
S.append('''<section class="c-versus"><h2>Trilaminate or neoprene?</h2><div class="c-two">
<div><span class="c-cloth" aria-hidden="true"></span><p><strong>Trilaminate</strong> is three thin layers bonded together, with a waterproof one in the middle. It gives you almost no warmth on its own. That is useful: wear a thick undersuit in Lake Superior and a thin one somewhere milder, all with the same suit. It packs small and dries fast.</p></div>
<div><span class="c-cloth c-neo" aria-hidden="true"></span><p><strong>Neoprene</strong> has some warmth built in, and it stretches and fits closely, like a wetsuit. It is heavier and takes longer to dry. Ordinary neoprene also squashes as you go deeper, so it loses some warmth and some float. Dense or pre-crushed neoprene does this less.</p></div></div>
<p class="c-verdict">If you travel, or dive in a wide range of water temperatures, start with trilaminate.</p></section>''')
S.append('<section class="c-look"><h2>What to look for</h2>'+steps([('Fit.','You should be able to reach your valves, cross your arms and kneel. Extra room lets air move around. Too little stops you reaching things.'),
 ('Zipper.','Most divers can close a front zipper alone. Many back zippers need a buddy. Plastic zippers bend more easily, and metal ones have a long record.'),
 ('Seals.','Latex stretches and costs little, but it tears, and some people are allergic to it. Silicone is soft and suits most people with a latex allergy. Neoprene is warmer and harder to get on.'),
 ('Seals you can swap.',f'A torn seal can end a trip. Ring systems from {a("https://sitech.se/products/modular-solutions/quick-neck.aspx","SI TECH")}, and DUI’s {a(ZS,"ZipSeals")}, let you change one yourself without glue.'),
 ('Boots.','Attached boots are simple. Thin socks with separate boots let you choose the boot. Ask the maker how its boots are sized before you go up a size, and check that your fins still fit.')])+'</section>')
H=('Suit','Type','Zipper','Why look at it','Price')
S.append(f'''<section class="c-side"><div class="c-head c-solo"><h2>Eight suits to look at</h2></div>
<table class="c-board c-suits" role="table"><thead role="rowgroup"><tr role="row">{''.join(f'<th role="columnheader" scope="col">{h}</th>' for h in H)}</tr></thead><tbody role="rowgroup">
{rows}</tbody></table>
<p class="c-small">US shop prices, checked December 29, 2026. Product links go to the maker where we can, and prices there can differ. Undersuits, hoods and gloves usually cost extra. Some of these suits are made to order or out of stock, so ask about the wait.</p></section>''')
S.append('<section class="c-look"><h2>Buying for two</h2><p class="c-lead">You and your buddy do not need the same suit. Bodies differ, and so does how cold each of you gets. Three things help:</p>'+steps([('Fit each person first.','If a stock size is wrong for one of you, pay for made-to-measure there and save on the other suit.'),
 ('Give the colder diver the thicker undersuit,','not the pricier suit.'),('Match the seal and glove system if you can.','Then one box of spares covers both of you.')],' c-three')+'</section>')
S.append('<section class="c-look c-dark"><h2>Before you spend the money</h2>'+steps([('Plan the undersuit now.',f'A good one can cost $450 to $750. Start with {a(UNDER,"what goes under a dry suit")}.'),
 ('Take a class.',f'The air in the suit changes how you float, and it can rush to your feet if you tip head-down. An instructor teaches you to vent, fix that and set your weights. {a("https://www.padi.com/us/en/blog/6-things-you-dont-know-about-dry-suit-diving","PADI’s course")} is often one day: one pool session and two <span class="s-nb">open-water dives.</span>'),
 ('Do your first dives somewhere easy.','Pick a shallow, calm site you know.'),('Plan for upkeep.','Rinse and dry the suit, look after the zipper as the maker says, and expect to replace seals.')],' c-four')
 +f'''<p class="c-lead">Start at your local dive shop, and try suits on in person if you can. Fit matters more than the brand, and it helps to have someone nearby when a seal needs replacing. In West Michigan, we dive with {a('https://americandivezone.com/?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=local-dive-shop','American Dive Zone')} in Kentwood. Its site lists Scubapro, BARE, Hollis and Fourth Element among its brands. Call first to ask which dry suits you can try.</p></section>''')
S.append('<p class="c-small"><em>Updated December 29, 2026. This guide used to take 40 minutes to read. We cut it down, rechecked the prices and removed footnotes that no longer led anywhere.</em> Pictures of the other suits and the undersuit: Scubapro, Hollis, DUI, Santi, Waterproof, BARE and Fourth Element.</p>')
S.append('<p class="dffl-signoff"><strong>DFFL:</strong> Dry Feet Feel Lovely.</p>')
S=[re.sub(r' ([^ <>]+)(</span></td>|</p></li>)',r'&nbsp;\1\2',b) for b in S]
Path(__file__).with_name('suits.html').write_text('\n\n'.join('<!-- wp:more -->\n<!--more-->\n<!-- /wp:more -->' if b=='MORE' else '<!-- wp:html -->\n'+b+'\n<!-- /wp:html -->' for b in S)+'\n')
