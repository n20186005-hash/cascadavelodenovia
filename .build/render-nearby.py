"""Render the three static language editions of the nearby attraction guides."""
from pathlib import Path
from html import escape
from urllib.parse import urlencode
import json
import re

root = Path(__file__).resolve().parents[1]
public = root / 'public'
domain = 'https://cascadavelodenovia.com'
tourism = 'https://turismo.valledebravo.gob.mx/'
languages = {
    'es': ('', 'Guías de los alrededores', 'Cómo organizar la visita', 'Ubicación y transporte', 'Información y horarios', 'Opiniones de visitantes', 'Mapa y reseñas', 'Dirección de Turismo de Valle de Bravo', 'Información turística municipal'),
    'en': ('/en', 'Nearby attraction guides', 'Planning your visit', 'Location and transport', 'Visitor information and hours', 'Visitor reviews', 'Map and reviews', 'Valle de Bravo Tourism Office', 'Municipal visitor information'),
    'zh': ('/zh', '周边景点指南', '游览建议', '位置与交通', '基础信息与开放时间', '游客评价', '地图与评价', '巴耶德布拉沃旅游局', '市旅游信息'),
}
photo_credits = {
    'la-pena': 'https://frankcoronado.com/valle-de-bravo/',
    'parroquia': 'https://tipsparatuviaje.com/hacer-en-valle-de-bravo/',
    'stupa-bon': 'https://foodandpleasure.com/la-gran-stupa-valle-de-bravo/',
    'jardin-central': 'https://www.melodijolola.com/viajar-es-increible/galeria/valle-de-bravo-camina-por-sus-calles-empedradas',
    'museo-pagaza': 'https://www.posta.com.mx/edomex/valle-de-bravo-te-espera-con-estas-experiencias-que-debes-vivir-antes-de-que-acabe-2025/vl2123022',
    'museo-arqueologico': 'https://diarioportal.com/nacional/2023-06-11-lanzate-a-un-viaje-arqueologico-y-descubre-tierra-fertil-en-valle-de-bravo',
    'maranatha': 'https://www.tripadvisor.co.uk/Attraction_Review-g499427-d8504869-Reviews-Carmel_Maranatha-Valle_de_Bravo_Central_Mexico_and_Gulf_Coast.html',
}
downtown = {'jardin-central', 'mercado-municipal', 'museo-pagaza', 'parroquia', 'museo-arqueologico', 'lago-avandaro', 'santa-maria-ahuacatlan', 'mercado-de-artesanias', 'museo-arte-popular', 'el-pino', 'alameda-bicentenario', 'centro-regional-cultura'}
practical = json.loads((root / '.build/nearby-practical.json').read_text())
outing_labels = {
    'es': ('Excursiones a otros municipios', 'Media jornada', 'Día completo'),
    'en': ('Trips to neighbouring towns', 'Half-day trip', 'Full-day trip'),
    'zh': ('跨镇游览', '半日游', '一日游'),
}
related_places = {
    'museo-mineria-el-oro': ['teatro-juarez-el-oro', 'presa-brockman'],
    'teatro-juarez-el-oro': ['museo-mineria-el-oro', 'palacio-municipal-el-oro'],
    'palacio-municipal-el-oro': ['teatro-juarez-el-oro', 'presa-brockman'],
    'presa-brockman': ['museo-mineria-el-oro'],
    'museo-hermanos-lopez-rayon': ['santuario-carmen-tlalpujahua'],
    'santuario-carmen-tlalpujahua': ['museo-hermanos-lopez-rayon'],
    'nevado-de-toluca': ['piedra-herrada'],
    'bosencheve': ['el-capulin'],
    'museo-arte-popular': ['jardin-central', 'mercado-de-artesanias', 'centro-regional-cultura'],
    'centro-regional-cultura': ['museo-pagaza', 'museo-arte-popular'],
    'salto-de-chihuahua': ['cascada-el-salto', 'corral-de-piedra'],
    'el-capulin': ['piedra-herrada'],
    'piedra-herrada': ['el-capulin'],
    'jardin-central': ['museo-arte-popular'],
    'el-pino': ['santa-maria-ahuacatlan', 'alameda-bicentenario'],
    'santa-maria-ahuacatlan': ['el-pino', 'alameda-bicentenario'],
    'alameda-bicentenario': ['el-pino', 'lago-avandaro'],
    'stupa-de-la-paz': ['stupa-bon'],
    'stupa-bon': ['stupa-de-la-paz'],
}
review_snapshots = {
    'stupa-bon': ('4.6', '378', 'https://www.google.com.do/travel/hotels/entity/CgsItY-C-ZqN0ZrzARAB'),
    'corral-de-piedra': ('4.6', '725', 'https://www.google.co.ve/travel/hotels/entity/CgoIzcuF8ZbarMh1EAE'),
    'cascada-el-molino': ('4.6', '161', 'https://wanderlog.com/place/details/10530913/cascada-piedra-de-molino'),

    'mercado-de-artesanias': ('4.4', '5,397', 'https://www.google.com.ec/travel/hotels/entity/ChgIrba_n7qp4-iZARoLL2cvMXRmdjB3cWcQAQ'),
    'museo-pagaza': ('4.6', '262', 'https://www.google.com.ec/travel/hotels/entity/ChgIrba_n7qp4-iZARoLL2cvMXRmdjB3cWcQAQ'),
    'cosmovitral': ('4.7', '55,613', 'https://www.google.com/travel/hotels/entity/ChoI3vrSuMjcxfvgARoNL2cvMTFiNmpoNTJwMBAB'),
}
source_labels = {'es': 'Información de visita', 'en': 'Visitor information', 'zh': '参观信息'}
records = [line.split('|') for line in (root / '.build/nearby.txt').read_text().splitlines()]

observations = dict(
    (slug, texts) for slug, *texts in
    (line.split('|') for line in (root / '.build/nearby-observations.txt').read_text().splitlines())
)
if set(observations) != {record[0] for record in records}:
    raise ValueError('Each attraction needs its own observation text')

guide_labels = {
    'es': ('Sobre {name}', 'Historia, paisaje y arquitectura', 'Recorrido a pie', 'Dónde hacer fotos', 'Preguntas frecuentes', 'Ver {name} en Google Maps', '¿Por dónde empiezo la visita?', '¿Qué detalle vale la pena mirar?', '¿Cómo consulto el acceso y el horario?', '¿Cómo llego al punto de visita?', 'Directorio de turismo'),
    'en': ('About {name}', 'History, landscape and architecture', 'Walking route', 'Where to take photos', 'Frequently asked questions', 'Open {name} in Google Maps', 'Where should I start my visit?', 'What details should I look for?', 'Where can I check access and opening hours?', 'How do I reach the visitor entrance?', 'Tourism directory'),
    'zh': ('关于{name}', '历史、景观与建筑看点', '步行游览路线', '拍摄机位', '常见问题', '在 Google 地图查看{name}', '从哪里开始参观？', '哪些细节值得看？', '哪里可以查询开放和参观安排？', '怎样到达游客入口？', '旅游信息目录'),
}
# These statements distinguish a documented operator from the local visitor contact.
management = {
    'lago-avandaro': ('La visita al lago se organiza desde el muelle municipal. Cada prestador opera sus propios paseos.', 'Plan your lake visit from the municipal pier. Individual operators run their own boat trips.', '湖上游览可从市政码头出发，游船由各服务商分别运营。'),
    'mercado-municipal': ('El mercado es un espacio municipal. Cada vendedor atiende su propio puesto.', 'This is a municipal market. Each vendor runs their own stall.', '这里是市政市场，摊位由各摊主独立经营。'),
    'museo-arte-popular': ('El museo conserva la colección y el legado de la Fundación Mama Viña y Oscar. Las reservas se tramitan con el museo.', 'The museum looks after the collection and legacy of the Fundación Mama Viña y Oscar. Book directly with the museum.', '博物馆保存 Mama Viña y Oscar 基金会的收藏与文化遗产。参观可直接向博物馆预约。'),
    'monte-alto': ('El parque está a cargo de la CEPANAF.', 'The park is administered by CEPANAF.', '公园由墨西哥州自然公园与动物管理委员会（CEPANAF）负责。'),
    'corral-de-piedra': ('El parque turístico es un proyecto del ejido de Corral de Piedra.', 'The visitor park is operated as a project of the Corral de Piedra ejido.', '生态公园是科拉尔德彼德拉社区的集体土地项目。'),
    'stupa-de-la-paz': ('La asociación Buen Corazón, A.C. gestiona las visitas a este recinto.', 'Buen Corazón, A.C. manages visits to the site.', '和平佛塔的参观由 Buen Corazón 协会负责。'),
    'stupa-bon': ('Ligmincha opera el centro de retiros de Los Álamos.', 'Ligmincha operates the Los Álamos retreat centre.', '洛斯阿拉莫斯的静修中心由 Ligmincha 运营。'),
    'teatro-juarez-el-oro': ('El recinto está a cargo del Ayuntamiento de El Oro.', 'The theatre is run by the El Oro municipal government.', '剧院由埃尔奥罗市政府运营。'),
    'palacio-municipal-el-oro': ('El Palacio Municipal es sede del Ayuntamiento de El Oro.', 'The palace houses the El Oro municipal government.', '市政宫是埃尔奥罗市政府的办公地点。'),
    'museo-hermanos-lopez-rayon': ('La gestión corresponde al Patronato del Museo Hermanos López Rayón, A.C.', 'The López Rayón Brothers Museum Trust operates the museum.', '博物馆由洛佩斯·拉永兄弟博物馆理事会管理。'),
    'bosencheve': ('La CONANP gestiona esta área natural protegida federal.', 'CONANP manages this federal protected area.', '该联邦自然保护区由墨西哥国家自然保护区委员会（CONANP）管理。'),
    'nevado-de-toluca': ('La CONANP publica las condiciones de visita de esta área protegida federal.', 'CONANP publishes visitor conditions for this federal protected area.', '墨西哥国家自然保护区委员会（CONANP）发布该联邦保护区的参观安排。'),
    'el-ocotal': ('La CEPANAF se encarga del centro de conservación de El Ocotal.', 'CEPANAF oversees the El Ocotal conservation centre.', '埃尔奥科塔尔动物保护中心由 CEPANAF 负责。'),
    'centro-ceremonial-mazahua': ('El parque estatal está adscrito a la CEPANAF.', 'The state park is under CEPANAF oversight.', '这座州立公园由 CEPANAF 管理。'),
    'piedra-herrada': ('Los guías locales acompañan a los visitantes. CONANP publica las condiciones de temporada.', 'Local guides lead visitors. CONANP publishes seasonal visitor conditions.', '游客由当地向导带领。CONANP 发布当季参观安排。'),
    'el-capulin': ('Los recorridos de observación se hacen con guías locales conforme a las reglas de la reserva.', 'Local guides lead butterfly-watching walks under the reserve’s visitor rules.', '观蝶路线由当地向导带领，参观按保护区规则进行。'),
    'jardin-central': ('Es un espacio público municipal de Valle de Bravo.', 'This is a municipal public space in Valle de Bravo.', '这里是巴耶德布拉沃的市政公共空间。'),
    'alameda-bicentenario': ('Es un espacio recreativo municipal de Valle de Bravo.', 'This is a municipal recreation space in Valle de Bravo.', '这里是巴耶德布拉沃的市政游憩空间。'),
}
photo_credits['mirador-de-la-cruz'] = 'https://tesiunamdocumentos.dgb.unam.mx/ptb2010/septiembre/0662195/0662195_A1.pdf#page=43'
access = {
    slug: (address, source, values)
    for slug, address, source, *values in
    (line.split('|') for line in (root / '.build/nearby-access.txt').read_text().splitlines())
}
visit_labels = {
    'es': ('Datos básicos', 'Horario de visita', 'Entradas y tarifas', 'Antes de ir', 'Dónde alojarse', '¿Cómo organizo el resto del día?', '¿Qué debo preparar para la visita?', 'Nombre', 'Dirección y mapa', 'Guía de llegada'),
    'en': ('Basic information', 'Opening hours', 'Admission and fees', 'Before you go', 'Where to stay', 'How should I plan the rest of the day?', 'What should I prepare for the visit?', 'Name', 'Address and map', 'Getting to the entrance'),
    'zh': ('基础信息', '开放时间', '门票与费用', '游览须知', '住宿建议', '这站怎样和当天行程搭配？', '参观前要准备什么？', '景点名称', '地址与地图', '到达指南'),
}
photo_credits['mercado-municipal'] = 'https://www.minube.com/rincon/mercado-municipal-valle-de-bravo-a3671408'

expansion = json.loads((root / '.build/nearby-expansion.json').read_text())
areas = {
    'valle': 'Valle de Bravo, Estado de México',
    'cultura': 'Valle de Bravo, Estado de México',
    'oro': 'El Oro de Hidalgo, Estado de México',
    'mich': 'Tlalpujahua, Michoacán',
    'toluca': 'Toluca, Estado de México',
    'inah': 'San Francisco Calixtlahuaca, Toluca, Estado de México',
    'metepec': 'Metepec, Estado de México',
    'zacango': 'Calimaya, Estado de México',
    'amanalco': 'Amanalco de Becerra, Estado de México',
}
interpretation = dict(
    (slug, texts) for slug, *texts in
    (line.split('|') for line in (root / '.build/nearby-interpretation.txt').read_text().splitlines())
)
if interpretation.keys() != expansion.keys() or any(len(texts) != 9 for texts in interpretation.values()):
    raise ValueError('Each recent guide needs three history paragraphs three photo tips and three route steps')

area_groups = {}
area_by_slug = {}
for line in (root / '.build/nearby-expansion.txt').read_text().splitlines():
    area, slug, es, en, zh, *texts = line.split('|')
    visit = expansion[slug]
    address = visit.get('address', areas[area])
    query = f'{es}, {address}'
    records.append([slug, query, es, en, zh, *texts[:3]])
    observations[slug] = texts[3:]
    practical[slug] = {
        'place': address,
        'source': visit['source'],
        'photo': visit.get('photo', visit['source']),
        'details': visit.get('details', texts[3:]),
    }
    if area not in {'valle', 'cultura'}:
        practical[slug]['trip'] = visit.get('trip', 'full')
    if 'operator' in visit:
        management[slug] = visit['operator']
    if 'hours' in visit:
        access[slug] = (address, visit.get('access_source', visit['source']), visit['hours'] + visit['admission'])
    area_groups.setdefault(area, []).append(slug)
    area_by_slug[slug] = area

for area, group in area_groups.items():
    for index, slug in enumerate(group):
        related_places[slug] = (group[index + 1:] + group[:index])[:2]
related_places['muelle-municipal'] = ['lago-avandaro', 'alameda-bicentenario']
related_places['calixtlahuaca'] = ['cosmovitral', 'museo-virreinal-zinacantepec']
related_places['zacango'] = ['museo-del-barro', 'parque-bicentenario-metepec']

names_by_slug = {record[0]: record[2:5] for record in records}
visit_types = json.loads((root / '.build/nearby-visit-types.json').read_text())
type_by_slug = {slug: group for group in visit_types.values() for slug in group['slugs'].split()}
if type_by_slug.keys() != names_by_slug.keys():
    raise ValueError('Each attraction needs a visit type')
detail_labels = {
    'es': ('Descubre {name}', 'Qué ver', 'Descubre su historia y carácter', 'Tipo de visita', 'Cómo moverse'),
    'en': ('Discover {name}', 'Highlights', 'Discover its history and character', 'Visit type', 'Getting around'),
    'zh': ('探索{name}', '景点特色', '发现魅力', '游览类型', '游览交通'),
}

route_slug = 'ruta-avandaro-acatitlan-amanalco'
route_stops = ('cascada-el-molino', 'stupa-bon', 'parroquia-san-jeronimo-amanalco')
route_copy = json.loads((root / '.build/amanalco-route.json').read_text())

def guide_url(prefix, slug):
    return f'{prefix}/que-ver-cerca/{slug}/'

def alternate_urls(slug):
    result = {lang: domain + guide_url(values[0], slug) for lang, values in languages.items()}
    return result | {'x-default': result['es']}

def html_alternates(slug):
    return '\n'.join(f'<link rel="alternate" hreflang="{code}" href="{url}">' for code, url in alternate_urls(slug).items())

def render_route(lang, prefix, index, header, footer):
    copy = {key: [escape(step) for step in value] if isinstance(value, list) else escape(value)
            for key, value in route_copy[lang].items()}
    path = guide_url(prefix, route_slug)
    nearby_label = escape(languages[lang][1])
    steps = ''.join(
        f'<li><p><a href="{guide_url(prefix, slug)}">{escape(names_by_slug[slug][index])}</a> {step}</p></li>'
        for slug, step in zip(route_stops, copy['steps'])
    )
    extra_slug = 'corral-de-piedra'
    extra = f'<p>{copy["extension"]} <a href="{guide_url(prefix, extra_slug)}">{escape(names_by_slug[extra_slug][index])}</a></p>'
    route_header = header.replace('/que-ver-cerca/">', f'/que-ver-cerca/{route_slug}/">')
    target = public / path.strip('/') / 'index.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(f"""<!doctype html>
<html lang="{lang}" data-lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{copy['title']} | Cascada Velo de Novia</title>
<meta name="description" content="{copy['lead']}">
<link rel="canonical" href="{domain}{path}">
{html_alternates(route_slug)}
<link rel="icon" href="/images/icon-192.png">
<link rel="stylesheet" href="/css/styles.css">
</head>
{route_header}
<section class="subhero"><div class="container">
<p class="crumbs"><a href="{prefix}/que-ver-cerca/">{nearby_label}</a></p>
<h1>{copy['title']}</h1>
<p class="subhero-lead">{copy['lead']}</p>
</div></section>
{section(copy['order'], f'<ol>{steps}</ol>')}
{section(copy['planning'], f'<p>{copy["timing"]}</p>', True)}
{section(copy['extra'], extra)}
</main>
{footer}
""")


def section(heading, body, alt=False):
    cls = 'section section-alt' if alt else 'section'
    return f'<section class="{cls}"><div class="container narrow"><h2>{heading}</h2>{body}</div></section>'

def replace_or_insert(html, start, end, markup):
    block = f'{start}\n{markup}\n{end}'
    if start in html:
        return re.sub(re.escape(start) + '.*?' + re.escape(end), lambda _: block, html, flags=re.S)
    return html.replace('</main>', block + '\n  </main>', 1)

for i, (lang, labels) in enumerate(languages.items()):
    prefix, nearby, planning, location, info, reviews, map_label, office, official = labels
    hub = f'{prefix}/que-ver-cerca/'
    hub_file = public / hub.strip('/') / 'index.html'
    template = hub_file.read_text()
    header = re.search(r'<body\b.*?<main id="contenido">', template, re.S).group()
    footer = re.search(r'<footer\b.*', template, re.S).group()
    about_label, feature_label, route_label, photo_heading, faq_label, map_heading, *questions, _ = guide_labels[lang]
    basics, hours_heading, admission_heading, caution_heading, stay_heading, combo_question, preparation_question, name_label, address_label, arrival_heading = visit_labels[lang]
    cards = []
    outings = []
    outing_heading, half_day, full_day = outing_labels[lang]
    intro_title, highlights_title, discovery_title, type_title, transport_title = detail_labels[lang]
    for slug, query, *translations in records:
        name, description = map(escape, (translations[i], translations[i+3]))
        path = f'{hub}{slug}/'
        href = domain + path
        visit = practical.get(slug, {})
        access_address, access_source, access_values = access.get(slug, ('', '', []))
        place = access_address or visit.get('place') or query + ', Estado de México'
        if slug == 'stupa-bon':
            place = 'Los Álamos, San Mateo Acatitlán, Valle de Bravo'
        maps = visit.get('map') or 'https://www.google.com/maps/search/?' + urlencode({'api': 1, 'query': (query + ', ' + access_address if access_address else query) + ', México'})
        if slug in expansion:
            search_name = expansion[slug].get('map_name', translations[0])
            maps = 'https://www.google.com/maps/search/?' + urlencode({
                'api': 1, 'query': f'{search_name}, {place}, México',
            })
        if slug == 'stupa-bon':
            maps = 'https://www.google.com/maps/search/?' + urlencode({
                'api': 1, 'query': 'Gran Stupa Bön, Los Álamos, Valle de Bravo',
                'query_place_id': 'ChIJT1UuUV57zYURos4Mg9davAA',
            })
        map_link = f'<a href="{escape(maps)}">{map_heading.format(name=name)}</a>'
        review_link = f'<a href="{escape(maps)}">{map_label}</a>'
        review_summary = ''
        if slug in review_snapshots:
            rating, count, review_source = review_snapshots[slug]
            review_label = (
                f'{rating}/5 · {count} reseñas de Google',
                f'{rating}/5 · {count} Google reviews',
                f'{rating}/5 · {count} 条 Google 评价',
            )[i]
            snapshot_label = (
                'Extracto de Google Travel consultado el 10 dic. 2026',
                'Google Travel excerpt consulted 10 Dec 2026',
                '2026 年 12 月 10 日查阅的 Google Travel 摘录',
            )[i]
            if slug == 'cascada-el-molino':
                snapshot_label = (
                    'Reseñas de Google reproducidas en Wanderlog, consulta 10 dic. 2026',
                    'Google reviews reproduced on Wanderlog, consulted 10 Dec 2026',
                    '2026 年 12 月 10 日查阅的 Wanderlog 所载 Google 评价',
                )[i]
            review_summary = f'<p><strong>{review_label}</strong><br><a href="{review_source}">{snapshot_label}</a></p>'

        office_link = f'<a href="{tourism}">{office}</a>'
        photo = f'/images/nearby/{slug}.jpg'
        credit = visit['photo'] if visit else photo_credits.get(slug, tourism)
        address = escape(place)
        visit_type = type_by_slug[slug]
        subhead = escape(visit_type['labels'][i])
        visit_planning = escape(visit_type['plan'][i])
        if slug == 'lago-avandaro':
            photo = '/images/lago-avandaro-valle-de-bravo-1.jpg'
            credit = ''
        elif slug == 'cascada-el-molino':
            credit = 'https://www.civitatis.com/en/mexico-city/valle-de-bravo-day-trip/'
        elif slug == 'cascada-el-salto':
            credit = 'https://www.pinterest.com/pin/cascada-el-salto-valle-de-bravo-mxico--491244271824792483/'
        figure = ''
        if (public / photo.lstrip('/')).is_file():
            photo_label = ('Foto', 'Photo', '照片')[i]
            photographer = expansion.get(slug, {}).get('photographer')
            if photographer:
                photo_label = f'{photo_label} · {escape(photographer)}'
            caption = f'<figcaption><a href="{escape(credit)}">{photo_label}</a></figcaption>' if credit else ''
            figure = f'<figure class="figure-card figure-inline"><img src="{photo}" alt="{name}" decoding="async">{caption}</figure>'
        locale_header = header.replace('/que-ver-cerca/">', f'/que-ver-cerca/{slug}/">')
        alternates = {code: f'{domain}{values[0]}/que-ver-cerca/{slug}/' for code, values in languages.items()}
        alternates['x-default'] = alternates['es']
        alternate_tags = '\n'.join(f'<link rel="alternate" hreflang="{code}" href="{url}">' for code, url in alternates.items())
        schema = {'@context':'https://schema.org','@type':'TouristAttraction','name':translations[i], 'url':href,'description':translations[i+3],'hasMap':maps,'inLanguage':lang}
        if figure:
            schema['image'] = domain + photo
        if slug in expansion:
            area = area_by_slug[slug]
            if slug in {'presa-victoria', 'parque-rayon', 'zacango', 'calixtlahuaca'}:
                transport = (
                    f'Para el trayecto en coche, guarda el punto del mapa de {name}. Al llegar, sigue el acceso señalizado para visitantes.',
                    f'For the drive, save the map pin for {name}. On arrival, follow the signs for the visitor entrance.',
                    f'自驾先保存{name}的地图定位，抵达后沿游客入口标识进入。',
                )[i]
            elif area in {'valle', 'oro', 'toluca', 'metepec', 'amanalco'}:
                transport = (
                    f'Navega hasta {address} y completa a pie el último tramo desde el estacionamiento o la parada de tu transporte.',
                    f'Head to {address}, then walk the final stretch from where you park or get dropped off.',
                    f'先导航到 {address}。自驾停好车或下车后，最后一段步行前往。',
                )[i]
            else:
                transport = (
                    f'Usa {address} para ubicar el acceso. Si tienes cita o visita guiada, pide al recinto la referencia exacta donde comienza.',
                    f'Use {address} to find the entrance. For an appointment or tour, ask the venue where to meet.',
                    f'先用 {address} 确认入口。预约或参加导览时，向场地问清具体会合位置。',
                )[i]
        elif slug in downtown:
            transport = (
                'Empieza en el centro de Valle de Bravo y completa el último tramo a pie. Si llegas en auto, el directorio municipal reúne opciones de estacionamiento.',
                'Start in central Valle de Bravo and walk the final stretch. If driving, use the municipal directory for parking options.',
                '从巴耶德布拉沃镇中心出发，最后一段步行。自驾可先看市旅游网站的停车指南，再从停车点走过去。',
            )[i]
        else:
            transport = (
                f'Desde el centro de Valle de Bravo, usa el acceso de {name} como destino al pedir un taxi. Acuerda el regreso antes de bajar.',
                f'From central Valle de Bravo, give your taxi driver the entrance to {name} as the destination. Arrange your ride back before getting out.',
                f'从巴耶德布拉沃镇中心搭车时，把{name}的入口定位给司机看，下车前约好返程。',
            )[i]
        if slug == 'stupa-bon':
            operator = '<a href="https://ligmincha.org/centros-mexico-valle-de-bravo/?lang=es">Ligmincha</a>'
            details = (
                f'Centro de retiros de {operator}. Acceso por un tramo de terracería en Los Álamos, cerca de San Mateo Acatitlán.',
                f'Retreat centre operated by {operator}. The final approach is on an unpaved road in Los Álamos near San Mateo Acatitlán.',
                f'由 {operator} 运营的静修中心。入口在圣马特奥阿卡蒂特兰附近的洛斯阿拉莫斯，最后一段为未铺装道路。',
            )[i]
            hours = ('Todos los días, 10:00–17:00. Donativo de visita: MXN 50.', 'Daily, 10:00–17:00. Visitor donation: MXN 50.', '每天 10:00–17:00，参观捐助 50 墨西哥比索。')[i]
            details += f' <a href="https://www.apoyandolastupa.com/">{hours}</a>'
        else:
            details = (
                f'Consulta el acceso del día con la {office_link}.',
                f'Check current visitor access with the {office_link}.',
                f'当天的参观安排可向{office_link}查询。',
            )[i]
        if visit:
            source = escape(visit['source'])
            details = escape(visit['details'][i]) + f' <a href="{source}">{source_labels[lang]}</a>'
        related = ''.join(
            f'<li><a href="{hub}{other}/">{escape(names_by_slug[other][i])}</a></li>'
            for other in related_places.get(slug, []) if other in names_by_slug
        )
        nearby_section = section(nearby, f'<ul>{related}</ul>') if related else ''
        visit_source = escape(access_source or visit.get('source') or tourism)
        source_link = f'<a href="{visit_source}">{source_labels[lang]}</a>'
        if access_values:
            hours = escape(access_values[i])
            admission = escape(access_values[i + 3])
        else:
            hours = (
                'Consulta el acceso del día en el enlace de visita antes de salir.',
                'Check same-day visitor access using the visitor information link before you leave.',
                '出发前通过参观信息链接查看当天开放安排。',
            )[i]
            admission = (
                'Consulta las tarifas del servicio elegido antes de reservar.',
                'Check the price of your chosen service before booking.',
                '预约前先查询所选服务的费用。',
            )[i]
        if slug in {'museo-pagaza', 'museo-arqueologico'}:
            about = (
                'El Sistema de Información Cultural identifica al Gobierno del Estado de México como responsable cultural del recinto.',
                'Mexico’s Cultural Information System lists the State of Mexico government as the venue’s cultural authority.',
                '墨西哥文化信息系统将墨西哥州政府列为这里的主管文化部门。',
            )[i]
        elif slug not in management:
            about = ''
        else:
            about = escape(management[slug][i])
            if slug in expansion:
                operator_source = escape(expansion[slug]['source'])
                about += f' <a href="{operator_source}">{source_labels[lang]}</a>'
        if slug in {'museo-pagaza', 'museo-arqueologico'}:
            details += f' {source_link}'
        prior_source = expansion.get(slug, {}).get('previous_source')
        if prior_source:
            prior_label = ('Referencia adicional', 'Additional reference', '补充资料')[i]
            details += f' <a href="{escape(prior_source)}">{prior_label}</a>'
        if slug in downtown:
            preparation = (
                'Lleva calzado cómodo para el adoquín y deja el coche en un estacionamiento antes de recorrer el centro.',
                'Wear shoes suited to cobbles and leave your car in a car park before walking through the centre.',
                '穿适合石板路的鞋。自驾可先把车停好，再步行逛镇中心。',
            )[i]
            stay = (
                'Alójate en el centro de Valle de Bravo para encadenar esta visita con el Jardín Central y el paseo junto al lago a pie.',
                'Stay in central Valle de Bravo to combine this stop with the Central Garden and waterfront on foot.',
                '住巴耶德布拉沃镇中心，便于步行串联这一站、中央花园和湖滨。',
            )[i]
        elif slug in {'stupa-bon', 'stupa-de-la-paz', 'maranatha', 'santuario-carmen-tlalpujahua'}:
            preparation = (
                'Respeta las zonas de silencio y pregunta qué interiores se pueden visitar o fotografiar.',
                'Respect quiet areas and ask which interiors are open to visitors and photography.',
                '经过静修或礼拜区域时放低声音，进室内或拍照前先看场地指引。',
            )[i]
            stay = (
                'Para una visita de mañana, elige alojamiento en la localidad que figura en el mapa y acuerda el traslado de regreso al reservar el viaje.',
                'For a morning visit, choose a base in the town shown on the map and arrange return transport when booking the trip.',
                '想早上到访，可住在地图所示的镇区，订车时一并安排返程。',
            )[i]
        else:
            preparation = (
                'Guarda el punto de llegada y la ruta de regreso antes de salir. Si hay un tramo de sendero, lleva agua y calzado con agarre.',
                'Save the arrival point and return route before leaving. For any trail section, bring water and shoes with good grip.',
                '出发前保存入口定位和返程路线。有步道的行程请带水，穿抓地力好的鞋。',
            )[i]
            stay = (
                'Si haces la excursión en el día, usa Valle de Bravo como base y confirma el regreso antes de salir. Para dos visitas en la misma zona, busca alojamiento en el municipio indicado en el mapa.',
                'For a day trip, use Valle de Bravo as a base and arrange the return trip before leaving. For two stops in the same area, look for lodging in the municipality shown on the map.',
                '当天往返可住巴耶德布拉沃，出发前安排好回程。要在同一区域连逛两站，可在地图标出的市镇找住宿。',
            )[i]
        combo = (
            f'Combina esta visita con otra parada de la zona: <ul>{related}</ul>',
            f'Pair this visit with another nearby stop: <ul>{related}</ul>',
            f'这站可以和以下景点串联。<ul>{related}</ul>',
        )[i] if related else stay
        observation = escape(observations[slug][i])
        if slug == 'lago-avandaro':
            lake_source = expansion['muelle-municipal']['source']
            about += f' <a href="{escape(lake_source)}">{source_labels[lang]}</a>'
        if slug == 'museo-arte-popular':
            about += f' {source_link}'
        if slug in expansion and 'visitor_contact' in expansion[slug]:
            about += f'<br>' if about else ''
            about += f'{escape(expansion[slug]["visitor_contact"][i])} {source_link}'
        if not about:
            about = (
                f'La información para visitantes se publica aquí: {source_link}.',
                f'Visitor information is available from the {source_link}.',
                f'参观和到达安排可查阅{source_link}。',
            )[i]
        instructions = re.split(r'(?<=[.!?]) +', description) if lang != 'zh' else re.findall(r'[^。！？]+[。！？]?', description)
        route_steps = instructions
        if slug in interpretation:
            route_steps = [*instructions, escape(interpretation[slug][i+6])]
        route = '<ol>' + ''.join(f'<li>{step}</li>' for step in route_steps) + '</ol>'
        facts_table = (
            f'<table><tbody><tr><th scope="row">{name_label}</th><td>{name}</td></tr>'
            f'<tr><th scope="row">{type_title}</th><td>{subhead}</td></tr>'
            f'<tr><th scope="row">{address_label}</th><td>{address}<br>{map_link}</td></tr>'
            f'<tr><th scope="row">{hours_heading}</th><td>{hours}<br>{source_link}</td></tr>'
            f'<tr><th scope="row">{admission_heading}</th><td>{admission}</td></tr>'
            f'<tr><th scope="row">{transport_title}</th><td>{transport}</td></tr></tbody></table>'
        )
        faq_items = list(zip([*questions, combo_question, preparation_question],
                             [instructions[0], observation, details, f'{transport} {map_link}', combo, preparation]))
        faq_items.append((escape(visit_type['question'][i]), escape(visit_type['answer'][i])))
        if slug in interpretation:
            photo_question = ('¿Desde dónde conviene hacer fotos?', 'Where should I stand for photos?', '从哪里取景比较合适？')[i]
            faq_items.append((photo_question, escape(interpretation[slug][i+3])))
        faq = '<div class="faq-list">' + ''.join(
            f'<details><summary>{question}</summary><div>{answer}</div></details>'
            for question, answer in faq_items
        ) + '</div>'
        if slug in {*route_stops, 'corral-de-piedra'}:
            route_title = escape(route_copy[lang]['title'])
            nearby_section += section(route_title, f'<p><a href="{guide_url(prefix, route_slug)}">{route_title}</a></p>')
        if slug in management or slug in {'museo-pagaza', 'museo-arqueologico'}:
            manager_label = ('Gestión del lugar', 'Site management', '景点管理主体')[i]
        else:
            manager_label = ('Contacto para la visita', 'Visitor contact', '参观联系')[i]
        about_body = f'<p><strong>{manager_label}</strong><br>{about}</p>'
        about_section = section(about_label.format(name=name), about_body, True)
        discovery = escape(interpretation[slug][i]) if slug in interpretation else observation
        discovery_body = f'<p>{discovery}</p><p>{details}</p>'
        highlights = observation if slug in interpretation else instructions[0]
        facts_anchor = section(basics, facts_table, True).replace('<section ', '<section id="datos-basicos" ', 1)
        if slug in interpretation:
            photo_tip = escape(interpretation[slug][i+3])
        elif slug in {'piedra-herrada', 'el-capulin'}:
            photo_tip = ('Fotografía desde el punto que indique el guía y desactiva el flash antes de llegar a la colonia.', 'Take photos from the spot indicated by the guide and turn off flash before reaching the colony.', '在向导指定的位置拍摄，到达蝶群前先关闭闪光灯。')[i]
        elif slug.startswith('museo-') or slug == 'centro-regional-cultura':
            photo_tip = ('Empieza con una foto de la entrada. En sala, pide indicaciones sobre fotografía antes de encuadrar las piezas.', 'Start with a photo at the entrance. In the galleries, check the photography rules before framing objects.', '可以先拍入口。进入展厅后先看拍摄规定，再为展品取景。')[i]
        else:
            photo_tip = ('Haz una toma amplia desde la zona de paso y acércate solo por el recorrido abierto al público.', 'Take a wide shot from the walking area, then move in along the route open to visitors.', '先在公共通行区域拍一张全景，再沿开放路线靠近取景。')[i]
        photo_section = section(photo_heading, f'<p>{photo_tip}</p>{figure}')

        if figure:
            image_meta = f'<meta property="og:image" content="{domain}{photo}">'
        else:
            image_meta = ''
        body = f"""<!doctype html>
<html lang="{lang}" data-lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name} | Cascada Velo de Novia</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{href}">
{alternate_tags}
<meta property="og:title" content="{name}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{href}">
{image_meta}
<link rel="icon" href="/images/icon-192.png">
<link rel="stylesheet" href="/css/styles.css">
<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False).replace('<', chr(92) + 'u003c')}</script>
</head>
{locale_header}
<section class="subhero"><div class="container">
<p class="crumbs"><a href="{hub}">{nearby}</a></p>
<h1>{name}</h1>
<p class="subhero-lead">{subhead}</p>
<p>{address}</p>
<p>{hours}</p>{review_summary}
<div class="subnav">{map_link}<a href="#datos-basicos">{basics}</a><a href="{hub}#guias-de-lugares">{nearby}</a></div>
</div></section>
{section(intro_title.format(name=name), f'<p>{description}</p>')}
{section(planning, f'<p>{visit_planning}</p>', True)}
{section(highlights_title, f'<p>{highlights}</p>')}
{about_section}
{facts_anchor}
{section(hours_heading, f'<p>{hours} {source_link}</p>')}
{section(admission_heading, f'<p>{admission}</p>', True)}
{section(location, f'<p>{transport}</p>')}
{section(discovery_title, discovery_body, True)}
{section(route_label, route)}
{section(caution_heading, f'<p>{preparation}</p>', True)}
{photo_section}
{section(stay_heading, f'<p>{stay}</p>')}
{section(reviews, f'{review_summary}<p>{review_link}</p>', True)}
{section(arrival_heading, f'<p>{address}</p><p>{map_link}</p>')}
{section(faq_label, faq)}
{nearby_section}
</main>
{footer}
"""
        target = public / path.strip('/') / 'index.html'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(body)
        card = f'<h3><a href="{path}">{name}</a></h3>'
        if visit and 'trip' in visit:
            duration = half_day if visit['trip'] == 'half' else full_day
            outings.append(f'<li class="place-card rel-card"><p class="kicker">{duration}</p>{card}<p>{description}</p></li>')
        else:
            cards.append(f'<li class="place-card rel-card">{card}<p>{description}</p></li>')
    render_route(lang, prefix, i, header, footer)
    route_title = escape(route_copy[lang]['title'])
    route_lead = escape(route_copy[lang]['lead'])
    route_card = f'<li class="place-card rel-card"><h3><a href="{guide_url(prefix, route_slug)}">{route_title}</a></h3><p>{route_lead}</p></li>'
    cards.insert(0, route_card)
    grid = f'<section class="section" id="guias-de-lugares"><div class="container"><h2>{nearby}</h2><ul class="place-grid">{"".join(cards)}</ul></div></section>'
    if outings:
        grid += f'<section class="section section-alt" id="excursiones"><div class="container"><h2>{outing_heading}</h2><ul class="place-grid">{"".join(outings)}</ul></div></section>'
    hub_file.write_text(replace_or_insert(template, '<!-- nearby-guides:start -->', '<!-- nearby-guides:end -->', grid))
    home = public / prefix.strip('/') / 'index.html'
    homepage = home.read_text()
    link = f'<p class="section-foot" id="nearby-guides-link"><a href="{hub}#guias-de-lugares">{nearby}</a></p>'
    if 'id="nearby-guides-link"' not in homepage:
        homepage = homepage.replace('<ul class="place-grid">', link + '\n        <ul class="place-grid">', 1)
    # Keep the translated headings intact for the existing client-side language switch.
    home_cards = {'pl_lake': 'lago-avandaro', 'pl_pena': 'la-pena', 'pl_molino': 'cascada-el-molino', 'pl_cruz': 'mirador-de-la-cruz', 'pl_stupa': 'stupa-bon'}
    for key, slug in home_cards.items():
        target = f'{hub}{slug}/'
        if f'href="{target}"' not in homepage:
            homepage = re.sub(
                rf'(<h3 data-t="{key}">[^<]+</h3>)',
                lambda match: f'<a href="{target}">{match[1]}</a>',
                homepage, count=1,
            )
    home_title = ('Más sitios y rutas para visitar', 'More places and routes to explore', '更多周边游览')[i]
    home_guides = ['muelle-municipal', 'centro-literario-tres-arboles', 'parroquia-san-jeronimo-amanalco']
    home_links = ''.join(
        f'<li class="place-card"><h3><a href="{guide_url(prefix, slug)}">{escape(names_by_slug[slug][i])}</a></h3></li>'
        for slug in home_guides
    )
    home_route = escape(route_copy[lang]['title'])
    home_links += f'<li class="place-card"><h3><a href="{guide_url(prefix, route_slug)}">{home_route}</a></h3></li>'
    home_block = f'<div class="section-foot" id="new-nearby"><h2>{home_title}</h2><ul class="place-grid">{home_links}</ul></div>'
    home_start = '<!-- recent-nearby:start -->'
    home_end = '<!-- recent-nearby:end -->'
    if home_start in homepage:
        homepage = replace_or_insert(homepage, home_start, home_end, home_block)
    else:
        homepage = homepage.replace('        <p class="section-foot" data-t="p_around_more">',
                                    f'        {home_start}\n{home_block}\n{home_end}\n        <p class="section-foot" data-t="p_around_more">', 1)
    if homepage != home.read_text():
        home.write_text(homepage)

sitemap = public / 'sitemap.xml'
xml = sitemap.read_text()
xml = re.sub(r'<!-- nearby-guides:start -->.*?<!-- nearby-guides:end -->\s*', '', xml, flags=re.S)
rows = []
for slug in [*(record[0] for record in records), route_slug]:
    urls = alternate_urls(slug)
    links = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{lang}" href="{url}" />' for lang, url in urls.items())
    rows.extend(f'  <url>\n    <loc>{urls[lang]}</loc>{links}\n  </url>' for lang in languages)
sitemap.write_text(xml.replace('</urlset>', '<!-- nearby-guides:start -->\n' + '\n'.join(rows) + '\n<!-- nearby-guides:end -->\n</urlset>'))
