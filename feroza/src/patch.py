import xray,names2,featpatch
import re,zlib,base64,sys,json
NAMES={
 'sunroof_panel':'w("Знімна панель люка",1,[],0,[],"Фарбована панель на всю ширину даху. Знімається повністю.")','sunroof_caps':'w("Кришки петель люка",2)','sunroof_hinges':'w("Петлі люка",2)','roof_drip_seal':'w("Ущільнювач над дверима",2)','roof_band':'w("Перемичка даху")',
 'fender_strip':'w("Чорна накладка крила",2)','fender_piping':'w("Кант розширювача",2)','quarter_piping':'w("Кант розширювача",2)','quarter_plug':'w("Заглушка розширювача",2)','turnlamp_base':'w("Основа повторювача",2)',
 'door_lock_core':'w("Серцевина замка",2)','bpillar':'w("Середня стійка",2)','bpillar_plate':'w("Накладка стійки",2)','taillamp_base':'w("Гумова рамка ліхтаря",2)','taillamp_top':'w("Верхня секція ліхтаря",2)','taillamp_chamber':'w("Відбивач ліхтаря",2)','taillamp_bulbs':'w("Лампи ліхтаря",4)','hardtop_lining':'w("Оббивка верху")','taillamp_ribs':'w("Рельєф скла ліхтаря",2)',
 'hardtop_border':'w("Чорна кайма скла",2)','hardtop_knobs':'w("Кріплення бокового скла",6)','hardtop_rear_glass_border':'w("Чорна кайма заднього скла")','hardtop_rear_glass_heater':'w("Нитки обігріву")','hardtop_rear_glass_arms':'w("Кронштейни скла",2)','hardtop_rear_glass_reflectors':'w("Катафоти на склі",2)',
 'grille_opening':'w("Окантовка отворів решітки",2)','grille_back':'w("Сітка за решіткою")','grille_marker_base':'w("Основи вставок",2)','front_support':'w("Опора радіатора")','headlamp_bezel':'w("Чаша фари",2)','headlamp_shadow':'w("Ущільнювач фари",2)','headlamp_ring':'w("Кільце фари",2)','headlamp_ribs':'w("Рифлення скла фари",2)',
 'bumper_brackets':'w("Кронштейни бампера",2)','winch_rods':'w("Стяжки лебідки",3)','winch_button':'w("Кнопка лебідки")','winch_lever':'w("Важіль муфти")','winch_label':'w("Таблички лебідки",2)','winch_decal':'w("Наклейка на редукторі")','winch_rope':'w("Синтетичний трос")','fairlead_bolts':'w("Болти клюза",2)','shackle_mount':'w("Пластина скоби",2)','shackle_bolts':'w("Болти пластин",8)',
 'plate_front_edge':'w("Кант рамки")','plate_front_band':'w("Синя смуга рамки")','plate_front_flag':'w("Жовта смуга рамки")',
 'tailgate_lock':'w("Замок задніх дверей")','tailgate_top':'w("Верхня накладка дверей")','tailgate_nub':'w("Склоочисник заднього скла")','tailgate_arms':'w("Кронштейни заднього скла",2)','tailgate_knobs':'w("Баранчики кріплення скла",4)','tailgate_wiring':'w("Проводка дверей")','tailgate_grommets':'w("Заглушки",4)','windshield_inner':'w("Внутрішня обшивка рамки")','bpillar_inner':'w("Обшивка середньої стійки",2)','towball':'w("Фаркоп")','towball_ball':'w("Куля фаркопа")',
 'plate_rear_lamp':'w("Підсвітка номера")','plate_rear_frame':'w("Кронштейн номера")','plate_rear':'w("Задня номерна рамка")','plate_rear_edge':'w("Кант рамки")','plate_rear_band':'w("Синя смуга рамки")','plate_rear_flag':'w("Жовта смуга рамки")','plate_rear_text':'w("Напис на рамці",1,[],0,[],"Справжній номер машини тут навмисно не показано.")',
 'tailgate_stripes':'w("Смуги на задніх дверях")','tailgate_stripes_line':'w("Оливкова лінія")','tailgate_badge_base':'w("Основа шильдика")','tailgate_badge':'w("Шильдик FEROZA")','stripes_fender_line':'w("Оливкова лінія на крилі",2)','stripes_quarter_line':'w("Оливкова лінія на боковині",2)','badge_feroza_base':'w("Основа шильдика FEROZA",2)',
 'wheel_valve':'w("Вентиль",5)','free_hub_bolts':'w("Болти хаба",10)','free_hub_ring':'w("Помаранчеве кільце хаба",2)','rear_hub_cap':'w("Центр заднього диска",2)'}
MATS={'rimchrome':'c: [0.72, 0.73, 0.75], m: 1, r: 0.07, v: 0.03, n: 0.004, s: 0.7','rimsilver':'c: [0.46, 0.47, 0.49], m: 0.82, r: 0.26, v: 0.05, n: 0.01, s: 0.8, l: 0.7','chamber':'c: [0.42, 0.38, 0.27], m: 0.5, r: 0.36, v: 0.04, n: 0, s: 1','redglass':'c: [0.27, 0.006, 0.009], m: 0.1, r: 0.14, v: 0.05, n: 0.01, s: 6, l: 1','lampclear':'c: [0.42, 0.33, 0.13], m: 0, r: 0.08, v: 0.01, n: 0, s: 1, a: 0.42','bright':'c: [0.6, 0.605, 0.62], m: 0.86, r: 0.23, v: 0.05, n: 0.015, s: 0.8','satin':'c: [0.34, 0.345, 0.355], m: 0.85, r: 0.3, v: 0.06, n: 0.02, s: 1','reflector':'c: [0.8, 0.79, 0.74], m: 0.55, r: 0.28, v: 0.02, n: 0, s: 1','lampcream':'c: [0.36, 0.29, 0.155], m: 0.15, r: 0.13, v: 0.03, n: 0, s: 1, l: 1','markred':'c: [0.42, 0.055, 0.012], m: 0.05, r: 0.2, v: 0.02, n: 0, s: 1, l: 1','olive':'c: [0.2, 0.15, 0.045], m: 0.1, r: 0.4, v: 0.04, n: 0, s: 1','orange':'c: [0.8, 0.16, 0.01], m: 0, r: 0.45, v: 0.02, n: 0, s: 1','plateblue':'c: [0.01, 0.045, 0.3], m: 0, r: 0.45, v: 0.02, n: 0, s: 1','redpin':'c: [0.4, 0.012, 0.012], m: 0.1, r: 0.36, v: 0.05, n: 0.02, s: 1.4','rosegold':'c: [0.4, 0.3, 0.17], m: 0.3, r: 0.36, v: 0.05, n: 0, s: 1, l: 0.5','rust':'c: [0.17, 0.085, 0.042], m: 0.45, r: 0.72, v: 0.16, n: 0.2, s: 2'}
def one(s,a,b,n=1):
    c=s.count(a); assert c==n,(a[:80],c); return s.replace(a,b)
for x in ('a','b'):
    s=open(x+'_shell.html').read(); raw=open('new.bin','rb').read(); c=zlib.compressobj(9,zlib.DEFLATED,-15,9); z=c.compress(raw)+c.flush()
    s=one(s,'      sunroof_liner: w(',''.join(f'      {k}: {v},\n' for k,v in NAMES.items())+'      sunroof_liner: w(')
    s=one(s,'"Механічний хаб"','"Автоматичний хаб"')
    s=one(s,'      plastic: { c: [0.017',''.join(f'      {k}: {{ {v} }},\n' for k,v in MATS.items())+'      plastic: { c: [0.017')
    s=one(s,'/^sunroof_(glass|liner|latch|label|loops)/','/^sunroof_(panel|caps|liner|latch|label|loops)/')
    s=one(s,'re: /^(tailgate|spare_carrier)|_SP$/, no: /^tailgate_hinges/','re: /^(tailgate|spare_carrier|plate_rear|hardtop_rear_glass)|_SP$/, no: /^tailgate_hinges/')
    s=one(s,'re: /^hardtop_rear_glass/, pv: [26.6, 16.42, 0], ax: [0, 0, 1], a: 82','re: /^(hardtop_rear_glass|tailgate_(arms|knobs))/, mv: (t) => [7 * seg(t, 0.2, 0.8), 4 * seg(t, 0, 0.4) - 11.4 * seg(t, 0.6, 1), -14 * seg(t, 0.25, 0.85)]')
    s=one(s,'pv: [9.05, 10.45, 3.35], ax: [0.866, 0.5, 0]','pv: [10.7, 10.85, 3.35], ax: [0.9046, 0.4262, 0]')
    s=one(s,'open: ["tailgate", "tailglass"]','open: ["tailgate"]')
    s=one(s,'|taillamp)_[LR]$/, lit: {','|taillamp|taillamp_top)_[LR]$/, lit: { taillamp_top: [0.5, 0.36, 0.2],')
    s=one(s,'        hardtop: { t: "Задня частина даху"','        arms: { of: "hardtop", hit: !1, re: /^tailgate_(arms|knobs)/, sq: [0, 12.1, 0] },\n        hardtop: { t: "Задня частина даху"')
    s=one(s,'re: /^hardtop_/, mv','re: /^(hardtop_|tailgate_(arms|knobs))/, mv')
    s=one(s,'P(["tailglass"], "Заднє скло"), ','')
    s=one(s,'P(["hardtop"], "Задній дах"), ','P(["hardtop"], "Задній дах"), P(["tailglass"], "Заднє скло"), ')
    s=s.replace('|free_hub|free_hub_cap|','|free_hub|free_hub_cap|free_hub_bolts|free_hub_ring|')
    s=xray.apply(s,one)
    s=names2.apply(s,one)
    s=featpatch.apply(s,one,x=='b')
    pj=base64.b64encode(open('poster.jpg','rb').read()).decode(); s=re.sub(r'(id="poster"[^>]*src="data:image/jpeg;base64,)[^"]+',lambda m:m[1]+pj,s,count=1)
    s=one(s,'@@GLB@@',base64.b64encode(z).decode()); open(x+'_new.html','w').write(s); print(x,len(s))
