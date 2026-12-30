import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Rebuild the map, navigation links and sitemap entries from the repository root:
// node .build/render-valle-travel-map.mjs
// Run after regenerating the nearby guides.
const { copy, routes, sourceUrls } = JSON.parse(readFileSync(new URL('./valle-travel-map.json', import.meta.url), 'utf8'));
const root = new URL('../', import.meta.url);
const stylesheet = `* { box-sizing: border-box; }
html { color-scheme: light; }
body {
  margin: 0;
  background: #f7f4ea;
  color: #202d29;
  font: 1.0625rem/1.65 system-ui, sans-serif;
}
h1, h2, h3 { line-height: 1.2; text-wrap: balance; }
h1 { margin: .55em 0 .3em; font-size: clamp(2rem, 6vw, 3.5rem); max-width: 19ch; }
h2 { margin: 0 0 .7rem; font-size: clamp(1.5rem, 4vw, 2rem); }
h3 { margin: 0 0 .5rem; font-size: 1.25rem; }
p { margin: .35rem 0 1rem; }
a { color: #174f4a; text-underline-offset: .2em; }
a:focus-visible, summary:focus-visible { outline: 3px solid #174f4a; outline-offset: 4px; }
section, li[id] { scroll-margin-top: 1rem; }
nav ul { display: flex; flex-wrap: wrap; gap: .35rem 1.15rem; margin: 0; padding: 0; list-style: none; }
.wrap { max-width: 67rem; margin-inline: auto; padding-inline: clamp(1rem, 4vw, 2.5rem); }
.top { border-bottom: 1px solid #d5ddc8; background: #edf0e3; }
.top .wrap { display: flex; justify-content: space-between; flex-wrap: wrap; gap: .5rem 1.25rem; align-items: baseline; padding-block: .65rem; }
.brand { font-weight: 750; }
.top [aria-current] { font-weight: 750; text-decoration-thickness: 2px; }
.skip { position: absolute; top: .5rem; left: .5rem; padding: .5rem; background: #fff; transform: translateY(-200%); }
.skip:focus { transform: none; }
.crumb { margin-top: 1.2rem; }
.lead { max-width: 62ch; }
.contents { border-top: 1px solid #d5ddc8; padding-top: .7rem; }
.page-section { margin: 2.5rem 0; }
.map-layout { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: clamp(1rem, 3vw, 2rem); align-items: start; }
figure { margin: 0; }
figure img { width: 100%; height: auto; display: block; border: 1px solid #bcc9b6; border-radius: 1rem; }
figcaption { margin-top: .6rem; color: #43524a; }
.index { font-size: max(16px, 1rem); display: grid; gap: .6rem; }
.index-card { display: grid; gap: .25rem; background: #fffdf6; border-left: .35rem solid var(--route); padding: .6rem .75rem; border-radius: .3rem; }
.index-card p { margin: 0; font-weight: 700; }
.index-card ul { padding: 0; margin: 0; list-style: none; }
.index-card a { display: inline-block; padding-block: .12rem; }
.badge { min-width: 2.6em; display: inline-block; color: var(--route); font-variant-numeric: tabular-nums; font-weight: 800; }
.route { margin-top: 1rem; padding: clamp(.85rem, 3vw, 1.3rem); background: #fffdf6; border: 1px solid #d9dfd2; border-left: .35rem solid var(--route); border-radius: .5rem; }
.route-meta { color: #3c5046; font-weight: 650; }
.stop-list { list-style: none; padding: 0; }
.stop-list li { margin: .65rem 0; }
.stop-list p { margin: .15rem 0 .65rem; }
.source-list { padding-left: 1.35rem; }
.source-list li { margin-block: .35rem; }
details { padding-block: .6rem; border-bottom: 1px solid #d5ddc8; }
summary { cursor: pointer; font-weight: 700; }
summary + p { margin-bottom: .25rem; }
.footer { border-top: 1px solid #d5ddc8; padding-block: 1rem; }
.footer p { max-width: 65ch; }
.cultura { --route: #8a3b49; }
.bosque { --route: #276741; }
.lago { --route: #175d92; }
.familia { --route: #714c8a; }
.campo { --route: #8b570d; }
@media (max-width: 44rem) {
  .map-layout { grid-template-columns: minmax(0, 1fr); }
}
`;

const base = 'https://cascadavelodenovia.com';
const slug = 'mapa-valle-de-bravo';
const asset = '/images/mapa-valle-de-bravo.svg';
const css = '/css/mapa-valle-de-bravo.css';
const languages = ['es', 'en', 'zh'];
const languageNames = { es: 'Español', en: 'English', zh: '简体中文' };
const prefix = (lang) => lang === 'es' ? '' : '/' + lang;
const hub = (lang) => prefix(lang) + '/que-ver-cerca/';
const url = (lang) => hub(lang) + slug + '/';
const stopUrl = (lang, stop) => stop.startsWith('@')
  ? prefix(lang) + '/' + stop.slice(1) + '/' : hub(lang) + stop + '/';
const escape = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const headers = 'default-src \'none\'; style-src \'self\'; img-src \'self\'; script-src \'none\'; base-uri \'none\'; form-action \'none\'';
const verification = '<meta name="google-adsense-account" content="ca-pub-9279583389810634">\n  <template data-adsense-disabled><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9279583389810634" crossorigin="anonymous"></script></template>';

function stopId(routeIndex, stopIndex) {
  return (routeIndex + 1) + '.' + (stopIndex + 1);
}

function alternateLinks() {
  return Object.entries({ es: 'es', en: 'en', zh: 'zh', 'x-default': 'es' })
    .map(([tag, lang]) => '<link rel="alternate" hreflang="' + tag + '" href="' + base + url(lang) + '">');
}

function renderIndex(lang) {
  return routes.map((route, routeIndex) => {
    const [name, , , stops] = route[lang];
    const items = stops.map(([stopName], stopIndex) => {
      const id = stopId(routeIndex, stopIndex);
      return '<li><a href="#s' + id + '"><span class="badge">' + id + '</span> ' + escape(stopName) + '</a></li>';
    }).join('\n');
    return '<div class="index-card ' + route.id + '"><p><a href="#' + route.id + '">' + escape(name) + '</a></p><ul>\n' + items + '\n</ul></div>';
  }).join('\n');
}

function renderRoutes(lang) {
  return routes.map((route, routeIndex) => {
    const [name, duration, lead, stops, tips, booking] = route[lang];
    const items = stops.map(([stopName, details], stopIndex) => {
      const id = stopId(routeIndex, stopIndex);
      return '<li id="s' + id + '"><strong><span class="badge">' + id + '</span> <a href="' +
        stopUrl(lang, route.stops[stopIndex]) + '">' + escape(stopName) + '</a></strong><p>' + escape(details) + '</p></li>';
    }).join('\n');
    return '<article class="route ' + route.id + '" id="' + route.id + '"><h3>' + escape(name) +
      '</h3><p class="route-meta">' + escape(duration) + '</p><p>' + escape(lead) + '</p><ol class="stop-list">\n' +
      items + '\n</ol><p>' + escape(tips) + '</p><p>' + escape(booking) + '</p></article>';
  }).join('\n');
}

function renderPage(lang) {
  const t = copy[lang];
  const homeUrl = prefix(lang) + '/';
  const navigation = languages.map((code) => '<li><a href="' + url(code) + '" lang="' + code +
    '" hreflang="' + code + '"' + (lang === code ? ' aria-current="page"' : '') + '>' + languageNames[code] + '</a></li>');
  const pageSections = [['mapa', t.map], ['rutas', t.routes], ['preparacion', t.tipsTitle], ['faq', t.faqTitle]];
  const nav = pageSections.map(([id, label]) => '<li><a href="#' + id + '">' + escape(label) + '</a></li>').join('\n');
  const tips = t.tip.map(([name, body]) => '<p><strong>' + escape(name) + '</strong><br>' + escape(body) + '</p>').join('\n');
  const faq = t.faq.map(([question, answer]) => '<details><summary>' + escape(question) + '</summary><p>' +
    escape(answer) + '</p></details>').join('\n');
  const sources = t.sources.map((label, index) => '<li><a href="' + escape(sourceUrls[index]) + '">' +
    escape(label) + '</a></li>').join('\n');

  return [
    '<!doctype html>',
    '<html lang="' + (lang === 'zh' ? 'zh-CN' : lang) + '">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta http-equiv="Content-Security-Policy" content="' + headers + '">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <meta name="referrer" content="no-referrer">',
    '  <title>' + escape(t.seo) + '</title>',
    '  <meta name="description" content="' + escape(t.description) + '">',
    '  <link rel="canonical" href="' + base + url(lang) + '">',
    '  ' + alternateLinks().join('\n  '),
    '  <meta property="og:type" content="article">',
    '  <meta property="og:title" content="' + escape(t.title) + '">',
    '  <meta property="og:description" content="' + escape(t.description) + '">',
    '  <meta property="og:url" content="' + base + url(lang) + '">',
    '  <meta property="og:locale" content="' + { es: 'es_MX', en: 'en_US', zh: 'zh_CN' }[lang] + '">',
    '  <link rel="icon" href="/images/icon-192.png">',
    '  <link rel="stylesheet" href="' + css + '">',
    '  ' + verification,
    '</head>',
    '<body>',
    '<a class="skip" href="#contenido">' + escape(t.skip) + '</a>',
    '<header class="top"><div class="wrap">',
    '<a class="brand" href="' + homeUrl + '">' + escape(t.home) + '</a>',
    '<nav aria-label="' + escape(t.language) + '"><ul>' + navigation.join('') + '</ul></nav>',
    '</div></header>',
    '<main id="contenido" class="wrap">',
    '<p class="crumb"><a href="' + hub(lang) + '">' + escape(t.nearby) + '</a></p>',
    '<h1>' + escape(t.title) + '</h1>',
    '<p class="lead">' + escape(t.lead) + '</p>',
    '<nav class="contents" aria-label="' + escape(t.contents) + '"><ul>' + nav + '</ul></nav>',
    '<section class="page-section" id="mapa" aria-labelledby="mapa-titulo"><h2 id="mapa-titulo">' + escape(t.map) + '</h2>',
    '<div class="map-layout"><figure>',
    '<img src="' + asset + '" width="640" height="620" alt="' + escape(t.mapAlt) + '">',
    '<figcaption>' + escape(t.caption) + '</figcaption></figure>',
    '<div class="index">' + renderIndex(lang) + '</div></div></section>',
    '<section class="page-section" id="rutas"><h2>' + escape(t.routes) + '</h2>',
    renderRoutes(lang),
    '</section>',
    '<section class="page-section" id="preparacion"><h2>' + escape(t.tipsTitle) + '</h2>',
    tips,
    '<p><a href="' + sourceUrls[5] + '">' + escape(t.sources[5]) + '</a> · <a href="' + prefix(lang) +
      '/como-llegar/">' + escape(t.transport) + '</a></p></section>',
    '<section class="page-section" id="faq"><h2>' + escape(t.faqTitle) + '</h2>',
    faq,
    '</section>',
    '<section class="page-section" id="fuentes"><h2>' + escape(t.sourcesTitle) + '</h2>',
    '<p>' + escape(t.checks) + '</p><ul class="source-list">' + sources + '</ul>',
    '</section></main>',
    '<footer class="footer"><div class="wrap" id="privacidad"><h2>' + escape(t.privacy) + '</h2>',
    '<p>' + escape(t.privacyText) + '</p></div></footer>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

function renderMap() {
  const paths = [
    'M301 226 Q314 243 288 263 L321 279 Q335 307 319 326',
    'M432 386 Q458 442 359 497 Q317 550 253 535',
    'M149 167 Q201 157 231 210 Q262 244 235 279 L199 304',
    'M304 376 Q300 400 272 406 Q241 405 231 380',
    'M401 146 Q457 107 531 94 Q601 132 543 225',
  ];
  const labels = [
    [86, 345, 'Presa de Valle'],
    [87, 369, 'de Bravo'],
    [269, 202, 'Valle de Bravo'],
    [394, 352, 'Monte Alto'],
    [313, 470, 'Avándaro'],
    [482, 59, 'Amanalco'],
  ];
  const linework = routes.map((route, index) => '<path d="' + paths[index] + '" stroke="' + route.color +
    '" stroke-width="4.5" stroke-dasharray="' + route.dash + '"/>').join('\n');
  const markers = routes.flatMap((route, routeIndex) => route.points.map(([x, y], stopIndex) =>
    '<g transform="translate(' + x + ' ' + y + ')"><circle r="19" fill="' + route.color +
    '" stroke="#fffdf6" stroke-width="3"/><text y="6.5" fill="white" text-anchor="middle" font-size="17" font-weight="750">' +
    stopId(routeIndex, stopIndex) + '</text></g>')).join('\n');
  // Original map brief: portrait travel journal, simplified reservoir and relief, five numbered
  // dashed paths, north arrow and room under the map for localized safety notes and the stop key.
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 620" width="640" height="620">',
    '<title>Valle de Bravo · Avándaro · Amanalco</title>',
    '<rect width="640" height="620" rx="20" fill="#f4f2df"/>',
    '<path fill="#dfe8c9" d="M310 66Q377 25 464 52L484 115Q435 171 371 211L386 271 504 291Q568 345 545 428L465 534 374 606 260 596 223 559 304 516 339 435 342 373 389 326 351 288 358 224 306 183 267 130Z"/>',
    '<path fill="#b6dbe4" stroke="#648d9d" stroke-width="2" d="M0 91Q58 88 89 136Q118 169 128 176L112 189Q105 207 127 221Q157 233 164 193L180 187Q212 204 220 239L213 273 190 278 180 305 187 333 223 348 213 370 237 402 213 430 194 447 188 482 170 507 136 508Q93 484 105 454L86 423 56 420 36 436 0 446Z"/>',
    '<g fill="none" stroke="#738b5e" stroke-width="1.5" opacity=".5">',
    '<path d="M397 287Q459 272 501 308T513 388Q498 409 433 416M407 299Q451 285 482 313T496 377M471 438Q503 447 482 481T420 529M426 449Q463 429 454 468T404 508M331 567Q373 552 398 572M362 123Q394 87 459 79M461 265Q505 239 560 265M476 275Q508 257 541 268"/>',
    '</g>',
    '<g stroke="#73a5b5" stroke-width="2" fill="none" opacity=".65"><path d="M19 234q20-10 40 0t40 0m-85 44q20-10 40 0t40 0m-60 100q20-10 40 0t40 0m-3 69q13-7 27 0t28 0"/></g>',
    '<g fill="#27463f" font-family="system-ui, sans-serif">',
    '<text x="54" y="52" font-size="21" font-weight="700" text-anchor="middle">N</text>',
    '<path d="M54 61l-11 27 11-7 11 7z" fill="#27463f"/>',
    labels.map(([x,y,label]) => '<text x="' + x + '" y="' + y + '" font-size="19" font-weight="650">' + label + '</text>').join('\n'),
    '</g>',
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">',
    linework,
    '</g>',
    '<g font-family="system-ui, sans-serif">',
    markers,
    '</g>',
    '</svg>',
    '',
  ].join('\n');
}

function renderSitemap(original) {
  const alternates = alternateLinks().map((line) => '    ' + line.replace('<link ', '<xhtml:link ').replace('>', ' />')).join('\n');
  const rows = languages.map((lang) => '  <url>\n    <loc>' + base + url(lang) + '</loc>\n' + alternates + '\n  </url>');
  const stripped = original.replace(/<!-- valle-map:start -->[\s\S]*?<!-- valle-map:end -->\r?\n/, '');
  if (!stripped.includes('</urlset>')) throw new Error('Sitemap closing element is missing');
  return stripped.replace('</urlset>', '<!-- valle-map:start -->\n' + rows.join('\n') + '\n<!-- valle-map:end -->\n</urlset>');
}

function renderHub(original, lang) {
  const stripped = original.replace(/        <!-- valle-map:start -->[\s\S]*?<!-- valle-map:end -->\r?\n/, '');
  const nav = '        <div class="subnav">\n';
  if (!stripped.includes(nav)) throw new Error('Nearby guide navigation is missing: ' + lang);
  return stripped.replace(nav, nav + '        <!-- valle-map:start -->\n' +
    '            <a href="' + url(lang) + '">' + escape(copy[lang].entry) + '</a>\n' +
    '        <!-- valle-map:end -->\n');
}

function renderFiles(read) {
  const outputs = { ['public' + asset]: renderMap(), ['public' + css]: stylesheet };
  const sitemapPath = 'public/sitemap.xml';
  outputs[sitemapPath] = renderSitemap(read(sitemapPath));
  for (const lang of languages) {
    const hubPath = 'public' + hub(lang) + 'index.html';
    outputs[hubPath] = renderHub(read(hubPath), lang);
    outputs['public' + url(lang) + 'index.html'] = renderPage(lang);
  }
  return outputs;
}

const read = (path) => readFileSync(new URL(path, root), 'utf8');
for (const [path, contents] of Object.entries(renderFiles(read))) {
  const destination = fileURLToPath(new URL(path, root));
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, contents);
}
