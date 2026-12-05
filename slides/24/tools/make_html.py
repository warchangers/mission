import json
geo=open('geo-paths.svgfrag').read()
HL={'CAN':3,'USA':3,'DEU':3,'POL':3,'UKR':2,'NOR':1,'EST':1,'LVA':1,'LTU':1,'CHE':1,'ITA':1,'ARE':1,'AGO':1}
order=list(HL.keys())
# Europe framing: x' = 2.1886*xw - 658.6 ; y' = 2.5685*yw - 400.3 (then shifted into panel space 1196,191)
EU=(2.1886,2.5685,-658.6-1196,-400.3-191)
def uses(prefix,cls_extra=''):
    return ''.join(f'<use href="#geo-{i}" class="hl{cls_extra}" data-iso="{i}" data-cat="{c}" style="--i:{k}"/>' for k,(i,c) in enumerate(HL.items()))
def base_uses():
    return ''.join(f'<use href="#geo-{i}" class="c"/>' for i in json.load(open('geo-meta.json')).keys() if i not in HL)
def glow_uses(par):
    return ''.join(f'<use href="#geo-{i}" class="g"/>' for k,i in enumerate(HL) if k%2==par)
def land_uses():
    return ''.join(f'<use href="#geo-{i}" class="ld"/>' for i in json.load(open('geo-meta.json')).keys())
def rd(n): return open(n).read()

def label(cat,iso_name,txt,ix,iy,iw,lx,ly,lw,ico,order_i):
    return (f'<div class="pin rv" data-cat="{cat}" data-name="{iso_name}" style="left:{ix}px;top:{iy}px;--lx:{lx-ix}px;--ly:{ly-iy}px">'
            f'<svg class="ico ico-{cat}" width="{iw}" height="22" viewBox="0 0 {iw} 22" aria-hidden="true"><use href="#{ico}"/></svg>'
            f'<span class="tag" style="left:{lx-ix}px;top:{ly-iy}px;width:{lw}px">{txt}</span></div>')
P=[ # cat, id, text, icon x,y,w, label x,y,w, symbol
(1,'NOR','Norway',1557,321,39,1557,353,113,'sym-std'),
(1,'EST','Estonia',1564,458,39,1564,490,115,'sym-std'),
(1,'LVA','Latvia',1712,544,39,1607,541,95,'sym-std'),
(1,'LTU','Lithuania',1716,596,39,1570,593,136,'sym-std'),
(1,'CHE','Switzerland',1400,659,39,1400,691,182,'sym-std'),
(1,'ITA','Italy',1338,769,39,1338,801,76,'sym-std'),
(1,'ARE','UAE',1086,539,39,1086,571,60,'sym-std'),
(1,'AGO','Angola',853,725,39,853,757,108,'sym-std'),
(2,'UKR','Ukraine',1636,698,39,1636,730,116,'sym-ua'),
(3,'USA','USA',427,448,35,427,480,62,'sym-wh'),
(3,'CAN','Canada',362,330,35,362,362,110,'sym-wh'),
(3,'DEU','Germany',1258,588,35,1258,620,129,'sym-wh'),
(3,'POL','Poland',1430,547,35,1430,579,108,'sym-wh'),
]
pins=''.join(label(c,i,t,ix,iy,iw,lx,ly,lw,s,k) for k,(c,i,t,ix,iy,iw,lx,ly,lw,s) in enumerate(P))
logo_path=open('logo_path.txt').read().strip()
tpl=open('template.html').read()
tpl=(tpl.replace('%%GEO%%',geo).replace('%%HL_W%%',uses('w')).replace('%%GLOW_A%%',glow_uses(0)).replace('%%GLOW_B%%',glow_uses(1)).replace('%%LAND%%',land_uses()).replace('%%DOTS_W%%',rd('dots-world.frag')).replace('%%DOTS_E%%',rd('dots-europe.frag')).replace('%%TW_W%%','').replace('%%TW_E%%','')
 .replace('%%PINS%%',pins).replace('%%LOGO%%',logo_path)
 .replace('%%EU_MATRIX%%',f'matrix({EU[0]} 0 0 {EU[1]} {EU[2]:.2f} {EU[3]:.2f})'))
open('../deck/index.html','w').write(tpl)
print(len(tpl)//1024,'KB')
