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
    cards = []
    outings = []
    outing_heading, half_day, full_day = outing_labels[lang]
    for slug, query, *translations in records:
        name, description = map(escape, (translations[i], translations[i+3]))
        path = f'{hub}{slug}/'
        href = domain + path
        visit = practical.get(slug, {})
        maps = visit.get('map') or 'https://www.google.com/maps/search/?' + urlencode({'api': 1, 'query': query + ', Estado de México, México'})
        map_link = f'<a href="{escape(maps)}">{map_label}</a>'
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
{section(planning, f'<p>{description}</p>{figure}')}
{section(info, f'<dl>{info_rows}</dl><p>{details}</p>', True)}
{section(location, f'<p>{transport}</p><p>{map_link}</p>')}
{section(reviews, f'<p>{map_link}</p>', True)}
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
