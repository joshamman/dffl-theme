"""Puts a credit with a link beside every picture in a post. The guides call add() just before they save; for the GoPro post run: python3 credits.py
Each picture is listed once in BY, with the maker and the page it came from. A picture that isn't listed stops the build."""
import re
from pathlib import Path
K='https://krakensports.ca/product/';B='https://bigbluedivelights.com/products/';O='https://www.orcatorch.com/product/';R='https://diverite.com/products/lights/';F='https://fourthelement.com/';S='https://scubapro.johnsonoutdoors.com/us/shop/dive-wear/drysuits/';D='https://www.divedui.com/products/';W='https://waterproof.eu/products/drysuits/'
GUS='https://www.instagram.com/deep.uw.photos/'
BY=dict(vl65000p=('Bigblue',B+'65000-lumen-pro-video-light/'),vl36000p=('Bigblue',B+'36000-lumen-pro-video-lightvl36000p/'),vtl13500p=('Bigblue',B+'13500-lumen-wide-beam-2900-lumen-spot-beam-blacksku-vtl13500p-max/'),vtl4200p=('Bigblue',B+'4200-lumen-dual-beam-light-wide-narrow/'),
 hydra18000=('Kraken Sports',K+'kraken-hydra-18000/'),hydra6000=('Kraken Sports',K+'hydra-6000-v2/'),d920=('OrcaTorch',O+'D920.html'),d630=('OrcaTorch',O+'D630.html'),d710=('OrcaTorch',O+'D710.html'),dc710=('OrcaTorch','https://orcatorch.com/product/dc710.html'),
 cx3=('Dive Rite',R+'cx3-handheld-light/'),bx2=('Dive Rite',R+'bx2-handheld-light/'),t3500s=('Tovatec','https://tovatec.com/products/tovatec-3500-lumen-spot-light'),
 exodry=('Scubapro',S+'exodry-drysuit-women-4mm'),k2=('Scubapro',S+'k2-extreme-one-piece-undersuit'),dx300x=('Hollis','https://www.hollis.com/product/hollis-dx-300x-drysuit/'),tls350=('DUI',D+'tls350-classic-drysuit'),xm450=('DUI',D+'xm450-jumpsuit-version-iv-2025'),
 emotion=('Santi, from Scubadelphia','https://scubadelphia.com/products/santi-e-motion-plus-drysuit-womens'),flex190=('Santi, from Paragon','https://www.paragondivestore.com/products/santi-flex190'),bz400x=('Santi, from Varuste','https://varuste.net/en/p60014/santi-extreme-bz-400x'),
 d3ergo=('Waterproof',W+'d3-ergo/'),d7evo=('Waterproof',W+'d7-evo/'),xmission=('BARE','https://www.baresports.com/products/mens-drysuits/trilaminate-mens-drysuits/x-mission-evolution/'),
 halo=('Fourth Element',F+'products/mens-halo-ar'),gloves=('Fourth Element',F+'products/halo-ar-gloves'),j2top=('Fourth Element',F+'collections/j2-baselayer-series'),arcticx=('Fourth Element',F+'collections/arctic-x-series'),
 argonaut=('our own photo',''),us=('our own photo',''),lake=('our own photo',''))
def by(n,slug):
    who,u=BY[n]
    if not u:return f'<span class="p-by">{who[0].upper()+who[1:]}</span>'
    return f'<span class="p-by">Picture: <a href="{u}?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign={slug}" target="_blank" rel="noopener">{who}</a></span>'
def add(h,slug):
    I=r'<img src="[^"]*/([\w-]+)\.webp"[^>]*>'
    h=re.sub(r'(<th role="rowheader" scope="row">'+I+r'.*?</a>)(?=</th>)',lambda m:m[1]+by(m[2],slug),h)
    h=re.sub(r'(<span class="c-pic">'+I+')',lambda m:m[1]+by(m[2],slug),h)
    h=re.sub(r'(<div class="c-shot[^>]*>'+I+')',lambda m:m[1]+by(m[2],slug),h)
    h=re.sub(r'(<div class="c-star[^>]*>'+I+r'.*?</div>)',lambda m:m[1]+by(m[2],slug).replace('p-by"','p-by by-hero"'),h)
    h=re.sub(r'(<figure>'+I+')',lambda m:m[1]+by(m[2],slug),h)
    h=re.sub(r'(<span class="c-sea[^>]*>'+I+'</span>)',lambda m:m[1]+by(m[2],slug),h)
    i,c=len(re.findall('<img',h)),h.count('class="p-by')
    assert i==c,(i,c);return h
def gopro(h):
    U='?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=my-gopro-now-has-headlights" target="_blank" rel="noopener">'
    k=lambda p,w='Picture':f'{w}: <a href="{K}{p}/{U}Kraken Sports</a>'
    u=lambda p,t='Ultralight':f'<a href="https://ulcs.com/product/{p}/{U}{t}</a>'
    s=lambda t,c='':f'<span class="p-by{c}">{t}</span>'
    sea='Reef: our own video, Roatán, 2024';rig='Reef: our own video. Rig: our own drawing'
    def one(a,b):
        nonlocal h
        assert h.count(a)==1,(h.count(a),a[:80]);h=h.replace(a,b)
    one('<span class="js-only">Turn the lights on</span></button>','<span class="js-only">Turn the lights on</span></button>'+s(sea+'. '+k('remote-control-rc02','Remote'),' by-hero'))
    one('width="1100" height="854" loading="lazy"></div>\n<div class="s-words">','width="1100" height="854" loading="lazy">'+s(k('hydra-10000-wrgbu','Lights')+'<span class="by-reef">. '+sea+'</span>')+'</div>\n<div class="s-words">')
    m=re.search(r'<img src="[^"]*remotef\.webp" alt="Kraken[^>]*>',h)[0];one(m,'<div class="s-rc">'+m+s(k('remote-control-rc02'))+'</div>')
    m=re.search(r'<img src="[^"]*squirrelfish\.webp"[^>]*>',h)[0];one(m,m+s('Our own video, Roatán, 2024'))
    for n in('hold','turn','low','full'):
        m=re.search(rf'<img src="[^"]*/{n}\.webp"[^>]*></picture>',h)[0];one(m,m+s(rig))
    m=re.search(r'<img src="[^"]*/whole\.webp"[^>]*></picture>',h)[0];one(m,m+s('Our own drawing'))
    m=re.search(r'(<img src="[^"]*handle\.webp"[^>]*>)</div>',h);one(m[0],m[0]+s('Pictures: '+u('tr-gpdw-gopro-tray')+' ('+u('tr-dhb-handle','handle')+')'))
    m=re.search(r'<img src="[^"]*/gopro\.webp"[^>]*></div>',h)[0];one(m,'<img src="/wp-content/themes/dffl/assets/images/story/gopro/camera.webp" alt="An action camera on its mount, drawn in 3D" width="614" height="666" loading="lazy"></div>'+s('Our own drawing'))
    m=re.search(r'<img src="[^"]*hydra\.webp" alt="Kraken[^>]*></div>',h)[0];one(m,m+s(k('hydra-10000-wrgbu')))
    m=re.search(r'<p class="s-credit">.*?</p>',h)[0];one(m,'<p class="s-credit">The drawings are ours, and so is the video. We met the squirrelfish in Roatán in 2024, long before the new&nbsp;lights.</p>')
    return h
if __name__=='__main__':
    p=Path(__file__).with_name('story')/'gopro.html';t=p.read_text()
    if 'class="p-by' in t:raise SystemExit('gopro.html already has its credits')
    p.write_text(gopro(t))
