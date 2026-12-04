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
photo_credits['mercado-municipal'] = 'https://www.minube.com/rincon/mercado-municipal-valle-de-bravo-a3671408'

names_by_slug = {record[0]: record[2:5] for record in records}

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
    cards = []
    outings = []
    outing_heading, half_day, full_day = outing_labels[lang]
    for slug, query, *translations in records:
        name, description = map(escape, (translations[i], translations[i+3]))
        path = f'{hub}{slug}/'
        href = domain + path
        visit = practical.get(slug, {})
        maps = visit.get('map') or 'https://www.google.com/maps/search/?' + urlencode({'api': 1, 'query': query + ', Estado de México, México'})
        map_link = f'<a href="{escape(maps)}">{map_heading.format(name=name)}</a>'
        review_link = f'<a href="{escape(maps)}">{map_label}</a>'
        office_link = f'<a href="{tourism}">{office}</a>'
        photo = f'/images/nearby/{slug}.jpg'
        credit = visit['photo'] if visit else photo_credits.get(slug, tourism)
        address = escape(visit['place'] if visit else query + ', Estado de México')
        subhead = address if visit else 'Valle de Bravo · Estado de México'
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
            caption = f'<figcaption><a href="{credit}">{photo_label}</a></figcaption>' if credit else ''
            figure = f'<figure class="figure-card figure-inline"><img src="{photo}" alt="{name}" decoding="async">{caption}</figure>'
        locale_header = header.replace('/que-ver-cerca/">', f'/que-ver-cerca/{slug}/">')
        alternates = {code: f'{domain}{values[0]}/que-ver-cerca/{slug}/' for code, values in languages.items()}
        alternates['x-default'] = alternates['es']
        alternate_tags = '\n'.join(f'<link rel="alternate" hreflang="{code}" href="{url}">' for code, url in alternates.items())
        schema = {'@context':'https://schema.org','@type':'TouristAttraction','name':translations[i], 'url':href,'description':translations[i+3],'hasMap':maps,'inLanguage':lang}
        if figure:
            schema['image'] = domain + photo
        if slug in downtown:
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
        info_rows = f'<dt>{location}</dt><dd>{address}</dd>'
        if visit:
            source = escape(visit['source'])
            details = escape(visit['details'][i]) + f' <a href="{source}">{source_labels[lang]}</a>'
        else:
            info_rows += f'<dt>{official}</dt><dd>{office_link}</dd>'
        related = ''.join(
            f'<li><a href="{hub}{other}/">{escape(names_by_slug[other][i])}</a></li>'
            for other in related_places.get(slug, []) if other in names_by_slug
        )
        nearby_section = section(nearby, f'<ul>{related}</ul>') if related else ''
        observation = escape(observations[slug][i])
        if slug in management:
            about = escape(management[slug][i])
        elif visit:
            contact = (
                'Consulta la información publicada por el recinto o la autoridad turística.',
                'Use the visitor information published by the venue or tourism authority.',
                '参观安排可查阅场馆或旅游部门发布的信息。',
            )[i]
            about = f'{contact} <a href="{source}">{source_labels[lang]}</a>'
        else:
            about = (
                f'La {office_link} orienta a los visitantes sobre el acceso a este punto de Valle de Bravo.',
                f'The {office_link} provides visitor access information for this Valle de Bravo site.',
                f'这个地点位于巴耶德布拉沃，{office_link}提供参观与到达信息。',
            )[i]
        instructions = re.split(r'(?<=[.!?]) +', description) if lang != 'zh' else re.findall(r'[^。！？]+[。！？]?', description)
        route = '<ol>' + ''.join(f'<li>{step}</li>' for step in instructions) + '</ol>'
        faq = '<div class="faq-list">' + ''.join(
            f'<details><summary>{question}</summary><p>{answer}</p></details>'
            for question, answer in zip(questions, [instructions[0], observation, details, f'{transport} {map_link}'])
        ) + '</div>'
        about_section = section(about_label.format(name=name), f'<p>{about}</p>', True)
        if slug in {'piedra-herrada', 'el-capulin'}:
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
<div class="subnav">{map_link}<a href="{hub}#guias-de-lugares">{nearby}</a></div>
</div></section>
{about_section}
{section(planning, f'<p>{description}</p>')}
{section(feature_label, f'<p>{observation}</p>')}
{section(info, f'<dl>{info_rows}</dl><p>{details}</p>', True)}
{section(route_label, route)}
{section(location, f'<p>{transport}</p><p>{map_link}</p>', True)}
{photo_section}
{section(faq_label, faq)}
{section(reviews, f'<p>{review_link}</p>', True)}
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
    if homepage != home.read_text():
        home.write_text(homepage)

sitemap = public / 'sitemap.xml'
xml = sitemap.read_text()
xml = re.sub(r'<!-- nearby-guides:start -->.*?<!-- nearby-guides:end -->\s*', '', xml, flags=re.S)
rows = []
for slug, *_ in records:
    urls = {lang: f'{domain}{values[0]}/que-ver-cerca/{slug}/' for lang, values in languages.items()}
    links = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{lang}" href="{url}" />' for lang, url in (urls | {'x-default': urls['es']}).items())
    rows.extend(f'  <url>\n    <loc>{url}</loc>{links}\n  </url>' for url in urls.values())
sitemap.write_text(xml.replace('</urlset>', '<!-- nearby-guides:start -->\n' + '\n'.join(rows) + '\n<!-- nearby-guides:end -->\n</urlset>'))
