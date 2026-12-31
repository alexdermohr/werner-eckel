import io,zipfile,json,re
from pathlib import Path
def pack(files):
    out=io.BytesIO()
    with zipfile.ZipFile(out,'w') as archive:
        for name,value in sorted(files.items()):
            assert not name.startswith('/') and '..' not in name
            data=value.encode() if isinstance(value,str) else value
            assert not re.search(rb'(?i)\.ts\.net|127\.0\.0\.1|/home/alex|WP_PASSWORD|ECKEL_OWNER|KI_OWNER|BEGIN PRIVATE KEY|github_pat_|Tailscale-User|wp-config\.php',data),name
            archive.writestr(zipfile.ZipInfo(name),data,compress_type=zipfile.ZIP_DEFLATED)
    return out.getvalue()
def bundle(files):
    blueprint={'landingPage':'/wp-admin/admin.php?page=redaktion','preferredVersions':{'php':'8.3','wp':'latest'},'features':{'networking':False},'steps':[
        {'step':'installTheme','themeData':{'resource':'bundled','path':'atelier.zip'},'options':{'activate':True}},
        {'step':'runPHP','code':"<?php require '/wordpress/wp-load.php'; require get_stylesheet_directory().'/setup.php';",'progress':{'caption':'Seiten und Musterbilder einrichten'}},
        {'step':'setSiteLanguage','language':'de_DE'},
        {'step':'login','username':'redaktion'}]}
    archive=pack({'blueprint.json':json.dumps(blueprint,ensure_ascii=False,indent=2),'atelier.zip':pack({'atelier/'+k:v for k,v in files.items()})})
    target=Path('docs/redaktion.zip')
    target.write_bytes(archive)
    print(target,len(archive),'bytes')
from html import unescape
def plain(s):
    return unescape(re.sub('<[^>]+>','',s)).strip()
assets=Path('docs/assets')
files={p.name:p.read_bytes() for p in Path('playground/theme').iterdir() if p.suffix in ('.php','.css')}
for f in ['map.svg','globe.svg','device.svg']:
    files[f]=(assets/f).read_bytes()
for lang in ['DE','EN']:
    files['media/DFM-'+lang+'.pdf']=(assets/('DFM-'+lang+'.pdf')).read_bytes()
pages={}
for v in [1,2]:
    pages[v]={}
    for key,path in [('de',''),('dfm','dfm'),('en','en'),('flux','en/dfm')]:
        main=(Path('docs')/('v2' if v==2 else '')/path/'index.html').read_text().split('<main id="inhalt">')[1].split('</main>')[0]
        title=plain(re.search('<h1>(.*?)</h1>',main)[1]).rstrip('.')
        home=key in ('de','en')
        parts=[]
        if v==1:
            main=main.split('<article class="wrap details">')[-1] if not home else re.search('<p>.*?</p>',main)[0]
            slots=['']*(1 if home else 10)
        else:
            slots=('claim intro lineup robo system robo-text inserts insert insert-text unit flux flux-text' if home else 'lead principle coil principle-text models one one-image one-text two two-image two-text compare source docs pdf').split()
            main=re.sub('<img [^>]*globe.svg[^>]*>','',main)
        for tag in re.findall(r'<p(?: [^>]*)?>.*?</p>|<h[23][^>]*>.*?</h[23]>|<img [^>]+>|<table>.*?</table>|<div class="wp-block-file">.*?</div>',main,flags=re.S):
            slot=slots[len(parts)]
            extra=None
            text=plain(tag)
            if tag.startswith('<p'):kind='paragraph'
            elif tag.startswith('<h'):
                kind='heading'
                anchor=re.search(r'id="(\w+)"',tag)
                extra=[int(tag[2]),anchor[1] if anchor else '']
            elif tag.startswith('<img'):
                kind='image'
                text=unescape(re.search('alt="([^"]*)"',tag)[1])
                extra=re.search(r'/([a-z]+)\.svg',tag)[1]
                files['media/'+extra+'.png']=(Path('playground/media')/(extra+'.png')).read_bytes()
            elif tag.startswith('<table>'):
                kind='table'
                text=re.sub(r'>\s+<','><',tag).replace(' scope="col"','').replace(' scope="row"','')
            else:
                kind='file'
                text=plain(re.search('<span>(.*?)</span>',tag)[1])
            parts.append([kind,slot,text,extra])
        assert len(parts)==len(slots),(v,key,len(parts))
        pages[v][key]=[title,parts]
files['pages.json']=json.dumps(pages,ensure_ascii=False)
bundle(files)
