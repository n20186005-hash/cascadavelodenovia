import { readFileSync, writeFileSync, mkdirSync } from 'fs';

const DOMAIN = 'cascadavelodenovia.com';
const SLUGS = ['como-llegar', 'horarios-y-costos', 'senderismo-y-miradores', 'mejor-epoca-para-visitar', 'que-ver-cerca'];
const HOME = { es: 'Inicio', en: 'Home', zh: '首页' };
const LANGS = ['es', 'en', 'zh'];

/* ---------- Page content (single source of truth) ---------- */
const PAGES = {
  'como-llegar': {
    label: { es: 'Cómo llegar', en: 'How to get there', zh: '如何前往' },
    title: {
      es: 'Cómo llegar a la Cascada Velo de Novia (Valle de Bravo) | Rutas y estacionamiento',
      en: 'How to get to Cascada Velo de Novia (Valle de Bravo) | Routes & parking',
      zh: '如何前往 Cascada Velo de Novia（巴耶-德布拉沃）｜路线与停车',
    },
    description: {
      es: 'Cómo llegar a la Cascada Velo de Novia en Valle de Bravo, Avándaro: rutas desde CDMX y Toluca, transporte público, estacionamiento en San Lorenzo y coordenadas del mirador.',
      en: 'How to get to Cascada Velo de Novia in Valle de Bravo, Avándaro: routes from CDMX and Toluca, public transport, parking in San Lorenzo and lookout coordinates.',
      zh: '如何前往位于巴耶-德布拉沃（阿万多罗）的 Cascada Velo de Novia：从墨西哥城与托卢卡出发的路线、公共交通、圣洛伦索停车与观景台坐标。',
    },
    h1: {
      es: 'Cómo llegar a la Cascada Velo de Novia',
      en: 'How to get to Cascada Velo de Novia',
      zh: '如何前往 Cascada Velo de Novia',
    },
    lead: {
      es: 'Guía práctica con rutas desde Ciudad de México, Toluca y Valle de Bravo, dónde estacionar en San Lorenzo y cómo llegar al mirador de la caída de ~35 m.',
      en: 'Practical guide with routes from Mexico City, Toluca and Valle de Bravo, where to park in San Lorenzo and how to reach the lookout of the ~35 m waterfall.',
      zh: '实用指南：从墨西哥城、托卢卡与巴耶-德布拉沃出发的路线、圣洛伦索停车位置，以及抵达约 35 米瀑布观景台的方式。',
    },
    image: 'cascada-velo-de-novia-vista-principal-1.jpg',
    sections: [
      {
        id: 'ubicacion', kicker: { es: 'Ubicación', en: 'Location', zh: '位置' },
        heading: { es: 'Dónde está la Cascada Velo de Novia', en: 'Where is Cascada Velo de Novia', zh: 'Cascada Velo de Novia 在哪里' },
        body: {
          es: `<div class="grid2">
          <div>
            <address class="address-card">
              <strong>Dirección</strong><br />
              Manzana 025, San Lorenzo,<br />
              51200 Valle de Bravo,<br />
              Estado de México, México<br />
              Código Plus: 5V75+J4 · Coordenadas: 19.16409, -100.44700<br />
              <a href="https://maps.app.goo.gl/ackDBs5M4dCWDmJu6" target="_blank" rel="noopener noreferrer">Abrir en Google Maps →</a>
            </address>
            <p>La cascada está en la localidad de <strong>San Lorenzo</strong>, al sur del vaso de la presa, dentro del <strong>Parque Velo de Novia</strong>. Desde el centro de Valle de Bravo se llega en unos <strong>20 minutos en auto</strong> siguiendo la salida hacia Avándaro y los señalamientos del parque.</p>
          </div>
          <div>
            <h3>Desde Ciudad de México</h3>
            <p>Toma la <strong>autopista México–Toluca</strong> y continúa hacia Valle de Bravo. El trayecto en auto dura aproximadamente <strong>2 h 15 min – 2 h 45 min</strong> dependiendo del tráfico. Al llegar al pueblo, pasa por el centro y dirígete a Avándaro / San Lorenzo.</p>
            <h3>Desde Toluca</h3>
            <p>Desde la capital del Estado de México el viaje es más corto: unas <strong>1 h 30 min – 2 h</strong> por la carretera a Valle de Bravo. Es la opción más rápida si vienes del occidente del país.</p>
          </div>
        </div>`,
          en: `<div class="grid2">
          <div>
            <address class="address-card">
              <strong>Address</strong><br />
              Manzana 025, San Lorenzo,<br />
              51200 Valle de Bravo,<br />
              State of Mexico, Mexico<br />
              Plus Code: 5V75+J4 · Coordinates: 19.16409, -100.44700<br />
              <a href="https://maps.app.goo.gl/ackDBs5M4dCWDmJu6" target="_blank" rel="noopener noreferrer">Open in Google Maps →</a>
            </address>
            <p>The waterfall is in the locality of <strong>San Lorenzo</strong>, south of the reservoir, within the <strong>Parque Velo de Novia</strong>. From the center of Valle de Bravo it takes about <strong>20 minutes by car</strong> following the exit to Avándaro and the park signs.</p>
          </div>
          <div>
            <h3>From Mexico City</h3>
            <p>Take the <strong>Mexico–Toluca highway</strong> and continue toward Valle de Bravo. The drive takes approximately <strong>2 h 15 min – 2 h 45 min</strong> depending on traffic. Once in town, pass through the center and head to Avándaro / San Lorenzo.</p>
            <h3>From Toluca</h3>
            <p>From the capital of the State of Mexico the trip is shorter: about <strong>1 h 30 min – 2 h</strong> on the road to Valle de Bravo. It is the fastest option if you are coming from western Mexico.</p>
          </div>
        </div>`,
          zh: `<div class="grid2">
          <div>
            <address class="address-card">
              <strong>地址</strong><br />
              Manzana 025, San Lorenzo,<br />
              51200 Valle de Bravo,<br />
              墨西哥州，墨西哥<br />
              位置代码：5V75+J4 · 坐标：19.16409, -100.44700<br />
              <a href="https://maps.app.goo.gl/ackDBs5M4dCWDmJu6" target="_blank" rel="noopener noreferrer">在 Google 地图中打开 →</a>
            </address>
            <p>瀑布位于水库南岸的 <strong>圣洛伦索（San Lorenzo）</strong> 一带，属于 <strong>Velo de Novia 公园</strong> 范围内。从巴耶-德布拉沃镇中心出发，沿前往阿万多罗（Avándaro）的方向并留意公园指示牌，车程约 <strong>20 分钟</strong>。</p>
          </div>
          <div>
            <h3>从墨西哥城出发</h3>
            <p>走 <strong>墨西哥城—托卢卡高速公路</strong> 继续前往巴耶-德布拉沃。自驾约需 <strong>2 小时 15 分 – 2 小时 45 分</strong>（视交通而定）。抵达小镇后穿过镇中心，前往阿万多罗／圣洛伦索。</p>
            <h3>从托卢卡出发</h3>
            <p>从墨西哥州首府托卢卡出发路程更短：经通往巴耶-德布拉沃的公路约 <strong>1 小时 30 分 – 2 小时</strong>。若从墨西哥西部前来，这是最快的路线。</p>
          </div>
        </div>`,
        },
      },
      {
        id: 'transporte', alt: true, kicker: { es: 'Movilidad', en: 'Getting around', zh: '当地交通' },
        heading: { es: 'Transporte público y acceso local', en: 'Public transport & local access', zh: '公共交通与当地接驳' },
        body: {
          es: `<ul class="fac-list">
          <li><strong>Autobús foráneo:</strong> hay líneas de la Ciudad de México y Toluca a Valle de Bravo; la terminal queda en el pueblo.</li>
          <li><strong>Taxi o colectivo:</strong> desde Valle de Bravo puedes tomar un taxi o una van compartida hacia San Lorenzo. El último tramo hasta la entrada del parque suele hacerse a pie.</li>
          <li><strong>Estacionamiento:</strong> área vigilada junto a la entrada del Parque Velo de Novia, ~50 MXN por día. Los fines de semana se llena desde temprano.</li>
          <li><strong>Señalización:</strong> sigue los letreros de “Parque Velo de Novia” desde la salida a Avándaro. Lleva el mapa sin conexión, pues la señal celular es irregular dentro del parque.</li>
        </ul>
        <p class="note-box">El camino al estacionamiento es transitable en auto particular; el último tramo es rural con pendientes moderadas. No se requiere vehículo 4x4 para llegar a la entrada, pero sí calzado cerrado y antiderrapante para el sendero.</p>`,
          en: `<ul class="fac-list">
          <li><strong>Intercity bus:</strong> there are bus lines from Mexico City and Toluca to Valle de Bravo; the terminal is in town.</li>
          <li><strong>Taxi or colectivo:</strong> from Valle de Bravo you can take a taxi or shared van to San Lorenzo. The last stretch to the park entrance is usually on foot.</li>
          <li><strong>Parking:</strong> a guarded area next to the Parque Velo de Novia entrance, ~50 MXN per day. On weekends it fills up early.</li>
          <li><strong>Signage:</strong> follow the “Parque Velo de Novia” signs from the Avándaro exit. Bring an offline map, as cell signal is patchy inside the park.</li>
        </ul>
        <p class="note-box">The road to the parking lot is passable by regular car; the final stretch is rural with moderate slopes. A 4x4 is not required to reach the entrance, but closed, non-slip footwear is needed for the trail.</p>`,
          zh: `<ul class="fac-list">
          <li><strong>城际巴士：</strong>有从墨西哥城与托卢卡前往巴耶-德布拉沃的班线，车站位于镇内。</li>
          <li><strong>出租车或合乘小巴：</strong>从巴耶-德布拉沃可搭出租车或拼车（colectivo）前往圣洛伦索；最后一段到公园入口通常需步行。</li>
          <li><strong>停车：</strong>Velo de Novia 公园入口旁的看护停车场，约 50 比索／天。周末很早就会停满。</li>
          <li><strong>路标：</strong>从阿万多罗出口后循“Parque Velo de Novia”指示牌行驶。请备好离线地图，园内手机信号不稳定。</li>
        </ul>
        <p class="note-box">通往停车场的道路普通轿车即可通行；最后一段为乡村路面、坡度适中。抵达入口无需四驱车，但步道需穿包裹性好、防滑的鞋。</p>`,
        },
      },
      {
        id: 'mapa', kicker: { es: 'En el mapa', en: 'On the map', zh: '在地图上' },
        heading: { es: 'Coordenadas y mapa de la Cascada Velo de Novia', en: 'Coordinates & map of Cascada Velo de Novia', zh: 'Cascada Velo de Novia 的坐标与地图' },
        body: {
          es: `<p>Las coordenadas exactas del mirador son <strong>19.16409, -100.44700</strong> (Código Plus <strong>5V75+J4</strong>, Valle de Bravo). Úsalas en tu navegador o app de mapas para llegar sin depender de la señal dentro del parque.</p>
        <div class="map-wrap">
          <iframe src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d429005.01823858713!2d-100.4470019!3d19.1640919!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85cd64410accf57b%3A0x2caaba11846de1cb!2sCascada%20Velo%20de%20Novia!5e1!3m2!1szh-CN!2s!4v1788838713630!5m2!1szh-CN!2s" width="100%" height="460" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" title="Mapa de la Cascada Velo de Novia, Valle de Bravo"></iframe>
        </div>`,
          en: `<p>The exact coordinates of the lookout are <strong>19.16409, -100.44700</strong> (Plus Code <strong>5V75+J4</strong>, Valle de Bravo). Use them in your browser or maps app to arrive without relying on signal inside the park.</p>
        <div class="map-wrap">
          <iframe src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d429005.01823858713!2d-100.4470019!3d19.1640919!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85cd64410accf57b%3A0x2caaba11846de1cb!2sCascada%20Velo%20de%20Novia!5e1!3m2!1szh-CN!2s!4v1788838713630!5m2!1szh-CN!2s" width="100%" height="460" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" title="Map of Cascada Velo de Novia, Valle de Bravo"></iframe>
        </div>`,
          zh: `<p>观景台的确切坐标为 <strong>19.16409, -100.44700</strong>（位置代码 <strong>5V75+J4</strong>，巴耶-德布拉沃）。可在浏览器或地图 App 中输入，便于在园内信号不佳时也能抵达。</p>
        <div class="map-wrap">
          <iframe src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d429005.01823858713!2d-100.4470019!3d19.1640919!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85cd64410accf57b%3A0x2caaba11846de1cb!2sCascada%20Velo%20de%20Novia!5e1!3m2!1szh-CN!2s!4v1788838713630!5m2!1szh-CN!2s" width="100%" height="460" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" title="Cascada Velo de Novia（巴耶-德布拉沃）地图"></iframe>
        </div>`,
        },
      },
    ],
    faqKicker: { es: 'Dudas comunes', en: 'Common questions', zh: '常见问题' },
    faqHeading: { es: 'Preguntas frecuentes sobre cómo llegar', en: 'Frequently asked questions about getting there', zh: '关于如何前往的常见问题' },
    faq: [
      {
        q: { es: '¿Cómo llegar a la Cascada Velo de Novia desde la Ciudad de México?', en: 'How do I get to Cascada Velo de Novia from Mexico City?', zh: '如何从墨西哥城前往 Cascada Velo de Novia？' },
        a: {
          es: 'Toma la autopista México–Toluca y continúa hacia Valle de Bravo; el trayecto en auto dura aproximadamente 2 h 30 min. Desde el centro de Valle de Bravo sigue hacia Avándaro y San Lorenzo por la zona del Parque Velo de Novia; son unos 20 minutos más hasta el estacionamiento de entrada.',
          en: 'Take the Mexico–Toluca highway and continue toward Valle de Bravo; the drive is about 2 h 30 min. From the center of Valle de Bravo head to Avándaro and San Lorenzo in the Parque Velo de Novia area; it is about 20 more minutes to the entrance parking.',
          zh: '走墨西哥城—托卢卡高速公路继续前往巴耶-德布拉沃，自驾约 2 小时 30 分。从巴耶-德布拉沃镇中心沿阿万多罗与圣洛伦索方向进入 Velo de Novia 公园一带，再约 20 分钟即到入口停车场。',
        },
      },
      {
        q: { es: '¿Hay transporte público hasta la cascada?', en: 'Is there public transport to the waterfall?', zh: '有公共交通到瀑布吗？' },
        a: {
          es: 'Sí. Puedes tomar un autobús de la Ciudad de México o Toluca a Valle de Bravo y, desde el pueblo, un taxi o un colectivo hacia San Lorenzo. El último tramo hasta la entrada del parque suele hacerse a pie o en vehículo contratado.',
          en: 'Yes. You can take a bus from Mexico City or Toluca to Valle de Bravo and, from town, a taxi or a colectivo to San Lorenzo. The last stretch to the park entrance is usually on foot or by hired vehicle.',
          zh: '有。可从墨西哥城或托卢卡乘巴士到巴耶-德布拉沃，再从镇上搭出租车或合乘小巴前往圣洛伦索；最后一段到公园入口通常步行或包车。',
        },
      },
      {
        q: { es: '¿Dónde se estaciona y cuánto cuesta?', en: 'Where do I park and how much does it cost?', zh: '在哪里停车，费用多少？' },
        a: {
          es: 'Hay un área de estacionamiento vigilada junto a la entrada del Parque Velo de Novia. El costo aproximado es de 50 MXN por día; los fines de semana y puentes se llena desde temprano, así que conviene llegar por la mañana.',
          en: 'There is a guarded parking area next to the Parque Velo de Novia entrance. The approximate cost is 50 MXN per day; on weekends and holidays it fills up early, so it is best to arrive in the morning.',
          zh: 'Velo de Novia 公园入口旁有看护停车场，约 50 比索／天；周末与节假日很早停满，建议上午到达。',
        },
      },
      {
        q: { es: '¿Se puede visitar la cascada sin auto?', en: 'Can I visit the waterfall without a car?', zh: '没有车也能去瀑布吗？' },
        a: {
          es: 'Es posible combinando autobús a Valle de Bravo y taxi o colectivo a San Lorenzo. Sin embargo, el transporte local es limitado y el horario de regreso no siempre es frecuente, por lo que la flexibilidad es mayor si viajas en auto o contratas transporte.',
          en: 'It is possible by combining a bus to Valle de Bravo and a taxi or colectivo to San Lorenzo. However, local transport is limited and return times are not always frequent, so you have more flexibility if you travel by car or hire transport.',
          zh: '可以：先乘巴士到巴耶-德布拉沃，再转出租车或合乘小巴到圣洛伦索。但当地交通有限、返程班次不一定频繁，自驾或包车会更灵活。',
        },
      },
      {
        q: { es: '¿El camino es apto para cualquier vehículo?', en: 'Is the road suitable for any vehicle?', zh: '这条路普通车能走吗？' },
        a: {
          es: 'El camino hasta el estacionamiento de entrada es transitable en auto particular; el último tramo es rural con pendientes moderadas. No es necesario vehículo 4x4 para llegar a la entrada, pero sí calzado cerrado y antiderrapante para recorrer el sendero.',
          en: 'The road to the entrance parking is passable by regular car; the final stretch is rural with moderate slopes. A 4x4 is not needed to reach the entrance, but closed, non-slip footwear is needed for the trail.',
          zh: '通往入口停车场的道路普通轿车即可通行；最后一段为乡村路面、坡度适中。抵达入口无需四驱车，但步道需穿防滑鞋。',
        },
      },
    ],
    explora: {
      es: [
        { slug: 'horarios-y-costos', title: 'Horarios y costos', text: 'Horario de acceso, entrada gratuita, cooperación voluntaria y estacionamiento.' },
        { slug: 'senderismo-y-miradores', title: 'Senderismo y miradores', text: 'El sendero principal, los miradores altos y consejos de seguridad.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Mejor época', text: 'Cuándo hay más caudal, cuándo hay menos gente y clima por temporada.' },
        { slug: 'que-ver-cerca', title: 'Qué ver cerca', text: 'Lago de Valle de Bravo, centro histórico, La Peña, El Molino y más.' },
      ],
      en: [
        { slug: 'horarios-y-costos', title: 'Hours & costs', text: 'Opening hours, free entry, voluntary contribution and parking.' },
        { slug: 'senderismo-y-miradores', title: 'Hiking & viewpoints', text: 'The main trail, the upper viewpoints and safety tips.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Best time to visit', text: 'When water flow peaks, when it is less crowded and seasonal weather.' },
        { slug: 'que-ver-cerca', title: 'What to see nearby', text: 'Valle de Bravo lake, historic center, La Peña, El Molino and more.' },
      ],
      zh: [
        { slug: 'horarios-y-costos', title: '开放时间与费用', text: '开放时间、免费入园、自愿捐助与停车。' },
        { slug: 'senderismo-y-miradores', title: '徒步与观景点', text: '主步道、上层观景台与安全提示。' },
        { slug: 'mejor-epoca-para-visitar', title: '最佳游览季节', text: '何时水量最大、何时人最少，以及各季气候。' },
        { slug: 'que-ver-cerca', title: '周边有什么可看', text: '巴耶-德布拉沃湖、历史中心、La Peña、El Molino 等。' },
      ],
    },
  },

  'horarios-y-costos': {
    label: { es: 'Horarios y costos', en: 'Hours & costs', zh: '开放时间与费用' },
    title: {
      es: 'Horarios y costos de la Cascada Velo de Novia (Valle de Bravo) | Entrada y estacionamiento',
      en: 'Hours & costs of Cascada Velo de Novia (Valle de Bravo) | Entry & parking',
      zh: 'Cascada Velo de Novia（巴耶-德布拉沃）开放时间与费用｜入园与停车',
    },
    description: {
      es: 'Horarios de acceso, entrada gratuita con cooperación voluntaria, estacionamiento y rappel guiado en la Cascada Velo de Novia, Valle de Bravo. Datos orientativos verificados en octubre de 2026.',
      en: 'Opening hours, free entry with a voluntary contribution, parking and guided rappel at Cascada Velo de Novia, Valle de Bravo. Indicative data verified in October 2026.',
      zh: '位于巴耶-德布拉沃的 Cascada Velo de Novia 的开放时间、免费入园与自愿捐助、停车与向导速降。参考信息已于 2026 年 10 月核实。',
    },
    h1: {
      es: 'Horarios y costos de la Cascada Velo de Novia',
      en: 'Hours & costs of Cascada Velo de Novia',
      zh: 'Cascada Velo de Novia 的开放时间与费用',
    },
    lead: {
      es: 'Horario de acceso, entrada gratuita, cooperación voluntaria, estacionamiento y rappel guiado en el Parque Velo de Novia, Valle de Bravo.',
      en: 'Opening hours, free entry, voluntary contribution, parking and guided rappel in the Parque Velo de Novia, Valle de Bravo.',
      zh: 'Velo de Novia 公园的开放时间、免费入园与自愿捐助、停车，以及向导速降。',
    },
    image: 'cascada-velo-de-novia-salto-agua-1.jpg',
    sections: [
      {
        id: 'horario', kicker: { es: 'Horario', en: 'Hours', zh: '开放时间' },
        heading: { es: 'Horario de acceso', en: 'Opening hours', zh: '开放时间' },
        body: {
          es: `<div class="grid2">
          <div>
            <address class="address-card">
              <strong>Acceso general</strong><br />
              Todos los días<br />
              6:00 – 18:30<br />
              <span>Llegada recomendada: temprano (6:00–10:00)</span>
            </address>
          </div>
          <div>
            <p>El parque suele abrir de <strong>6:00 a 18:30</strong> todos los días. Llegar por la mañana te da mejor luz para fotografiar la caída, menos afluencia y más probabilidad de encontrar lugar en el estacionamiento.</p>
            <p class="note-box">Los horarios son <strong>orientativos</strong>. El municipio turístico recomienda confirmar el estado del parque antes de viajar, en especial durante la temporada de lluvias, cuando pueden aplicarse avisos por crecidas o clausuras parciales.</p>
          </div>
        </div>`,
          en: `<div class="grid2">
          <div>
            <address class="address-card">
              <strong>General access</strong><br />
              Every day<br />
              6:00 – 18:30<br />
              <span>Recommended arrival: early (6:00–10:00)</span>
            </address>
          </div>
          <div>
            <p>The park usually opens from <strong>6:00 to 18:30</strong> every day. Arriving in the morning gives you better light to photograph the falls, fewer crowds and a better chance of finding parking.</p>
            <p class="note-box">Hours are <strong>indicative</strong>. The municipal tourism office recommends confirming the park status before travelling, especially in the rainy season, when high-water warnings or partial closures may apply.</p>
          </div>
        </div>`,
          zh: `<div class="grid2">
          <div>
            <address class="address-card">
              <strong>开放时间</strong><br />
              每天<br />
              6:00 – 18:30<br />
              <span>建议到达：清晨（6:00–10:00）</span>
            </address>
          </div>
          <div>
            <p>公园通常 <strong>每天 6:00 至 18:30</strong> 开放。清晨到达能拍到更好的光线、避开人潮，也更容易找到停车位。</p>
            <p class="note-box">开放时间为 <strong>参考值</strong>。市旅游部门建议出行前确认公园状态，尤其雨季可能出现涨水警示或部分关闭。</p>
          </div>
        </div>`,
        },
      },
      {
        id: 'costos', alt: true, kicker: { es: 'Costos', en: 'Costs', zh: '费用' },
        heading: { es: '¿Cuánto cuesta visitar la Cascada Velo de Novia?', en: 'How much does it cost to visit?', zh: '参观 Cascada Velo de Novia 要花多少钱？' },
        body: {
          es: `<ul class="fac-list">
          <li><strong>Entrada al parque:</strong> gratuita. Se sugiere una <strong>cooperación voluntaria de 20 a 50 MXN</strong> para el mantenimiento de las áreas comunes. No es un pago obligatorio.</li>
          <li><strong>Estacionamiento:</strong> aproximadamente <strong>50 MXN por auto / día</strong> en el área vigilada junto a la entrada.</li>
          <li><strong>Rappel guiado:</strong> con guías certificados y reservación previa, circa <strong>850 MXN por persona</strong>.</li>
          <li><strong>Comida y bebida:</strong> puestos locales cerca de la entrada (efectivo); restaurantes en el centro de Valle de Bravo.</li>
        </ul>
        <p class="note-box">Lleva <strong>efectivo en pesos mexicanos</strong> y billetes pequeños. Las cooperaciones, el estacionamiento y los puestos operan principalmente en efectivo; rara vez se aceptan tarjetas en la entrada.</p>
        <p class="hero-verify">Datos de acceso y costos verificados en octubre de 2026. Son orientativos y pueden cambiar: confirma horarios y tarifas en el <a href="https://turismo.valledebravo.gob.mx/" target="_blank" rel="noopener noreferrer">portal oficial del municipio</a> antes de viajar.</p>`,
          en: `<ul class="fac-list">
          <li><strong>Park entry:</strong> free. A <strong>voluntary contribution of 20–50 MXN</strong> is suggested for maintenance of common areas. It is not a mandatory payment.</li>
          <li><strong>Parking:</strong> approximately <strong>50 MXN per car / day</strong> at the guarded area next to the entrance.</li>
          <li><strong>Guided rappel:</strong> with certified guides and prior booking, around <strong>850 MXN per person</strong>.</li>
          <li><strong>Food and drink:</strong> local stalls near the entrance (cash); restaurants in the center of Valle de Bravo.</li>
        </ul>
        <p class="note-box">Bring <strong>cash in Mexican pesos</strong> and small bills. Contributions, parking and stalls operate mainly in cash; cards are rarely accepted at the entrance.</p>
        <p class="hero-verify">Access and cost information verified in October 2026. It is indicative and may change: confirm hours and rates on the municipality's <a href="https://turismo.valledebravo.gob.mx/" target="_blank" rel="noopener noreferrer">official portal</a> before travelling.</p>`,
          zh: `<ul class="fac-list">
          <li><strong>公园门票：</strong>免费。建议 <strong>自愿捐助 20–50 比索</strong> 用于公共区域维护，并非强制付费。</li>
          <li><strong>停车：</strong>入口旁看护区约 <strong>50 比索／车／天</strong>。</li>
          <li><strong>向导速降：</strong>需持证向导并提前预约，约 <strong>850 比索／人</strong>。</li>
          <li><strong>餐饮：</strong>入口附近有当地小摊（现金）；巴耶-德布拉沃镇中心有餐厅。</li>
        </ul>
        <p class="note-box">请携带 <strong>墨西哥比索现金</strong> 并备小额钞票。捐助、停车与小摊多以现金交易；入口处很少收卡。</p>
        <p class="hero-verify">入园与费用信息已于 2026 年 10 月核实，仅供参并可能变动：出行前请在市政 <a href="https://turismo.valledebravo.gob.mx/" target="_blank" rel="noopener noreferrer">官方门户</a> 确认时间与费率。</p>`,
        },
      },
    ],
    faqKicker: { es: 'Dudas comunes', en: 'Common questions', zh: '常见问题' },
    faqHeading: { es: 'Preguntas frecuentes sobre horarios y costos', en: 'Frequently asked questions about hours & costs', zh: '关于开放时间与费用的常见问题' },
    faq: [
      {
        q: { es: '¿Cuál es el horario de la Cascada Velo de Novia?', en: 'What are the opening hours of Cascada Velo de Novia?', zh: 'Cascada Velo de Novia 的开放时间是？' },
        a: {
          es: 'El acceso suele estar abierto de 6:00 a 18:30 todos los días. Se recomienda llegar temprano por la mañana para disfrutar de buena luz y menos afluencia. Estos horarios son orientativos: confirma el estado del parque antes de viajar, sobre todo en temporada de lluvias.',
          en: 'Access is usually open from 6:00 to 18:30 every day. Arriving early in the morning is recommended for good light and fewer crowds. These hours are indicative: confirm the park status before travelling, especially in the rainy season.',
          zh: '园区通常每天 6:00 至 18:30 开放。建议清晨早到，光线好、人少。以上为参考时间，尤其雨季出行前请确认公园状态。',
        },
      },
      {
        q: { es: '¿Cuánto cuesta entrar a la Cascada Velo de Novia?', en: 'How much does it cost to enter Cascada Velo de Novia?', zh: '进入 Cascada Velo de Novia 要多少钱？' },
        a: {
          es: 'La entrada al Parque Velo de Novia es gratuita. Suele solicitarse una cooperación voluntaria de 20 a 50 pesos mexicanos para el mantenimiento. No es un pago obligatorio y conviene llevar efectivo.',
          en: 'Entry to the Parque Velo de Novia is free. A voluntary contribution of 20–50 Mexican pesos is usually requested for maintenance. It is not a mandatory payment and it is good to bring cash.',
          zh: 'Velo de Novia 公园免费入园。通常会请游客自愿捐助 20–50 墨西哥比索用于维护，并非强制付费，建议备现金。',
        },
      },
      {
        q: { es: '¿El estacionamiento tiene costo?', en: 'Does parking cost anything?', zh: '停车收费吗？' },
        a: {
          es: 'Sí, el estacionamiento vigilado junto a la entrada cuesta aproximadamente 50 MXN por auto por día. Los fines de semana y puentes se llena desde temprano.',
          en: 'Yes, the guarded parking next to the entrance costs approximately 50 MXN per car per day. On weekends and holidays it fills up early.',
          zh: '收费。入口旁看护停车场约 50 比索／车／天。周末与节假日很早停满。',
        },
      },
      {
        q: { es: '¿Aceptan tarjetas o solo efectivo?', en: 'Do they accept cards or cash only?', zh: '收卡还是只收现金？' },
        a: {
          es: 'En la entrada y el estacionamiento predominan los pagos en efectivo (pesos mexicanos). Lleva billetes pequeños; los puestos de comida y las actividades también operan principalmente en efectivo.',
          en: 'At the entrance and parking, cash (Mexican pesos) is the norm. Bring small bills; food stalls and activities also operate mainly in cash.',
          zh: '入口与停车场以现金（墨西哥比索）为主。请备小额钞票；餐饮小摊与活动也多以现金交易。',
        },
      },
      {
        q: { es: '¿Cuánto cuesta el rappel en la cascada?', en: 'How much does rappel at the waterfall cost?', zh: '瀑布速降多少钱？' },
        a: {
          es: 'El rappel (descenso) con guías certificados y previa reservación tiene un costo aproximado de 850 pesos por persona. No es una actividad espontánea: debe coordinarse con un guía autorizado antes de la visita.',
          en: 'Rappel (abseiling) with certified guides and prior booking costs approximately 850 pesos per person. It is not a drop-in activity: it must be arranged with an authorized guide before the visit.',
          zh: '需持证向导并提前预约的速降（rappel）约 850 比索／人。这不是临时活动，须在到访前与合法向导协调安排。',
        },
      },
    ],
    explora: {
      es: [
        { slug: 'como-llegar', title: 'Cómo llegar', text: 'Rutas desde CDMX, Toluca y Valle de Bravo, y dónde estacionar en San Lorenzo.' },
        { slug: 'senderismo-y-miradores', title: 'Senderismo y miradores', text: 'El sendero principal, los miradores altos y seguridad.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Mejor época', text: 'Cuándo hay más caudal y cuándo hay menos gente.' },
        { slug: 'que-ver-cerca', title: 'Qué ver cerca', text: 'Lago de Valle de Bravo, centro histórico, La Peña, El Molino y más.' },
      ],
      en: [
        { slug: 'como-llegar', title: 'How to get there', text: 'Routes from CDMX, Toluca and Valle de Bravo, and where to park in San Lorenzo.' },
        { slug: 'senderismo-y-miradores', title: 'Hiking & viewpoints', text: 'The main trail, the upper viewpoints and safety.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Best time to visit', text: 'When water flow peaks and when it is less crowded.' },
        { slug: 'que-ver-cerca', title: 'What to see nearby', text: 'Valle de Bravo lake, historic center, La Peña, El Molino and more.' },
      ],
      zh: [
        { slug: 'como-llegar', title: '如何前往', text: '从墨西哥城、托卢卡与巴耶-德布拉沃的路线，以及圣洛伦索停车。' },
        { slug: 'senderismo-y-miradores', title: '徒步与观景点', text: '主步道、上层观景台与安全。' },
        { slug: 'mejor-epoca-para-visitar', title: '最佳游览季节', text: '何时水量最大、何时人最少。' },
        { slug: 'que-ver-cerca', title: '周边有什么可看', text: '巴耶-德布拉沃湖、历史中心、La Peña、El Molino 等。' },
      ],
    },
  },

  'senderismo-y-miradores': {
    label: { es: 'Senderismo y miradores', en: 'Hiking & viewpoints', zh: '徒步与观景点' },
    title: {
      es: 'Senderismo y miradores de la Cascada Velo de Novia (Valle de Bravo) | Sendero y seguridad',
      en: 'Hiking & viewpoints of Cascada Velo de Novia (Valle de Bravo) | Trail & safety',
      zh: 'Cascada Velo de Novia（巴耶-德布拉沃）徒步与观景点｜步道与安全',
    },
    description: {
      es: 'El sendero principal del Parque Velo de Novia (~3.7 km ida y vuelta), los miradores bajos y altos, qué llevar y consejos de seguridad para caminar hasta la cascada.',
      en: 'The main trail of the Parque Velo de Novia (~3.7 km round trip), the lower and upper viewpoints, what to bring and safety tips for walking to the waterfall.',
      zh: 'Velo de Novia 公园的主步道（往返约 3.7 公里）、下层与上层观景台、需携带物品，以及步行前往瀑布的安全提示。',
    },
    h1: {
      es: 'Senderismo y miradores de la Cascada Velo de Novia',
      en: 'Hiking & viewpoints of Cascada Velo de Novia',
      zh: 'Cascada Velo de Novia 的徒步与观景点',
    },
    lead: {
      es: 'El sendero principal del Parque Velo de Novia, los miradores bajos y altos, qué llevar en la mochila y cómo caminar con seguridad hasta la caída de ~35 m.',
      en: 'The main trail of the Parque Velo de Novia, the lower and upper viewpoints, what to pack and how to hike safely to the ~35 m waterfall.',
      zh: 'Velo de Novia 公园的主步道、下层与上层观景台、背包里该带什么，以及如何安全步行至约 35 米的瀑布。',
    },
    image: 'mirador-velo-de-novia-bosque-1.jpg',
    sections: [
      {
        id: 'parque', kicker: { es: 'El parque', en: 'The park', zh: '公园' },
        heading: { es: 'Parque Velo de Novia: bosque y cañada', en: 'Parque Velo de Novia: forest and canyon', zh: 'Velo de Novia 公园：森林与峡谷' },
        body: {
          es: `<p>La cascada se encuentra dentro del <strong>Parque Velo de Novia</strong>, un bosque de <strong>pino y oyamel</strong> con áreas de descanso, asadores y pequeños senderos que suben por la cañada hasta los miradores altos. La caída mide unos <strong>35 metros</strong> y forma una cortina de agua blanca entre paredes de roca volcánica.</p>
        <figure class="figure-card figure-inline">
          <img src="/images/mirador-velo-de-novia-bosque-1.jpg" width="1050" height="1400" loading="lazy" decoding="async" alt="Mirador de la Cascada Velo de Novia rodeado de bosque de montaña" />
          <figcaption>Miradores del parque entre el bosque de montaña.</figcaption>
        </figure>`,
          en: `<p>The waterfall lies within the <strong>Parque Velo de Novia</strong>, a <strong>pine and oyamel</strong> forest with rest areas, grills and small trails that climb the canyon up to the upper viewpoints. The drop is about <strong>35 metres</strong> and forms a white-water curtain between volcanic rock walls.</p>
        <figure class="figure-card figure-inline">
          <img src="/images/mirador-velo-de-novia-bosque-1.jpg" width="1050" height="1400" loading="lazy" decoding="async" alt="Viewpoint of Cascada Velo de Novia surrounded by mountain forest" />
          <figcaption>Park viewpoints among the mountain forest.</figcaption>
        </figure>`,
          zh: `<p>瀑布位于 <strong>Velo de Novia 公园</strong> 内，是一片 <strong>松与冷杉（oyamel）</strong> 林，设有休息区、烤炉，以及沿峡谷向上通往上层观景台的小径。落差约 <strong>35 米</strong>，在火山岩壁之间形成一道白色水帘。</p>
        <figure class="figure-card figure-inline">
          <img src="/images/mirador-velo-de-novia-bosque-1.jpg" width="1050" height="1400" loading="lazy" decoding="async" alt="被山林环绕的 Cascada Velo de Novia 观景台" />
          <figcaption>山林之间的公园观景台。</figcaption>
        </figure>`,
        },
      },
      {
        id: 'sendero', alt: true, kicker: { es: 'El recorrido', en: 'The route', zh: '路线' },
        heading: { es: 'Sendero principal y miradores', en: 'Main trail & viewpoints', zh: '主步道与观景台' },
        body: {
          es: `<div class="grid2">
          <div>
            <h3>Sendero principal</h3>
            <p>De dificultad <strong>ligera a moderada</strong>, con una distancia aproximada de <strong>3.7 km ida y vuelta</strong>. El terreno es de roca volcánica y tierra con pendientes moderadas. No requiere experiencia de montaña, pero sí calzado cerrado y antiderrapante.</p>
            <h3>Mirador bajo</h3>
            <p>Junto a la entrada, la terraza y las áreas de descanso ofrecen vista a la caída con poco esfuerzo. Ideal para familias con niños pequeños o visitantes con movilidad reducida.</p>
          </div>
          <div>
            <h3>Miradores altos</h3>
            <p>Suben por la cañada hasta puntos más elevados con perspectivas amplias de la cortina de agua. La luz es mejor temprano (6:00–9:00) y tras las lluvias la niebla y el caudal dan tomas espectaculares.</p>
            <p class="note-box">La mayor parte del sendero es <strong>irregular y no está acondicionado para sillas de ruedas</strong>. El mirador de entrada sí es accesible sin gran esfuerzo.</p>
          </div>
        </div>`,
          en: `<div class="grid2">
          <div>
            <h3>Main trail</h3>
            <p>Of <strong>easy to moderate</strong> difficulty, with an approximate distance of <strong>3.7 km round trip</strong>. The terrain is volcanic rock and earth with moderate slopes. No mountain experience is required, but closed, non-slip footwear is.</p>
            <h3>Lower viewpoint</h3>
            <p>Next to the entrance, the terrace and rest areas offer a view of the falls with little effort. Ideal for families with small children or visitors with reduced mobility.</p>
          </div>
          <div>
            <h3>Upper viewpoints</h3>
            <p>They climb the canyon to higher points with wide perspectives of the water curtain. Light is best early (6:00–9:00) and after rain the mist and flow make spectacular shots.</p>
            <p class="note-box">Most of the trail is <strong>uneven and not adapted for wheelchairs</strong>. The entrance viewpoint is accessible without much effort.</p>
          </div>
        </div>`,
          zh: `<div class="grid2">
          <div>
            <h3>主步道</h3>
            <p>难度 <strong>轻松至适中</strong>，往返约 <strong>3.7 公里</strong>。地面为火山岩与泥土，坡度适中。无需登山经验，但需穿包裹性好、防滑的鞋。</p>
            <h3>下层观景台</h3>
            <p>入口旁的露台与休息区无需费力即可看到瀑布，适合带幼儿的家庭或行动不便者。</p>
          </div>
          <div>
            <h3>上层观景台</h3>
            <p>沿峡谷上行至更高处，可俯瞰整面水帘。清晨（6:00–9:00）光线最佳；雨后薄雾与充沛水量更出片。</p>
            <p class="note-box">步道大部分 <strong>不平、未设无障碍通道</strong>；入口观景台则无需费力即可到达。</p>
          </div>
        </div>`,
        },
      },
      {
        id: 'equipo', kicker: { es: 'Prepárate', en: 'Be prepared', zh: '行前准备' },
        heading: { es: 'Qué llevar para caminar la Cascada Velo de Novia', en: 'What to bring to hike Cascada Velo de Novia', zh: '步行 Cascada Velo de Novia 要带什么' },
        body: {
          es: `<ul class="fac-list">
          <li><strong>Calzado:</strong> cerrado y antiderrapante; el piso mojado resbala.</li>
          <li><strong>Agua y snacks:</strong> compralos antes de entrar al parque; dentro no hay tiendas surtidas.</li>
          <li><strong>Capa o chamarra:</strong> en la cañada la temperatura baja y las lluvias aparecen por la tarde.</li>
          <li><strong>Efectivo:</strong> para estacionamiento, cooperación y puestos de comida.</li>
          <li><strong>Mapa sin conexión:</strong> la señal celular es irregular dentro del parque.</li>
        </ul>`,
          en: `<ul class="fac-list">
          <li><strong>Footwear:</strong> closed and non-slip; wet ground is slippery.</li>
          <li><strong>Water and snacks:</strong> buy them before entering the park; there are no well-stocked shops inside.</li>
          <li><strong>Jacket or windbreaker:</strong> in the canyon temperatures drop and rain comes in the afternoon.</li>
          <li><strong>Cash:</strong> for parking, contribution and food stalls.</li>
          <li><strong>Offline map:</strong> cell signal is patchy inside the park.</li>
        </ul>`,
          zh: `<ul class="fac-list">
          <li><strong>鞋：</strong>包裹性好、防滑；湿滑地面易摔。</li>
          <li><strong>水与零食：</strong>进园前备好；园内没有齐全的商店。</li>
          <li><strong>外套或防风衣：</strong>峡谷里气温偏低，午后易下雨。</li>
          <li><strong>现金：</strong>用于停车、捐助与餐饮小摊。</li>
          <li><strong>离线地图：</strong>园内手机信号不稳定。</li>
        </ul>`,
        },
      },
      {
        id: 'seguridad', alt: true, kicker: { es: 'Seguridad', en: 'Safety', zh: '安全' },
        heading: { es: 'Consejos de seguridad en el sendero', en: 'Trail safety tips', zh: '步道安全提示' },
        body: {
          es: `<ul class="check-list">
          <li><strong>En lluvia o tormenta:</strong> el piso se vuelve resbaloso y los arroyos pueden crecer. Camina por la mañana y evita cruzar corrientes crecidas.</li>
          <li><strong>Mantente en el sendero:</strong> no cruces vallas ni te acerques al borde de la caída.</li>
          <li><strong>No nades</strong> en pozas no señalizadas; el caudal cambia y puede haber corrientes ocultas.</li>
          <li><strong>Supervisa a los niños</strong> en todo momento: las rocas mojadas resbalan.</li>
          <li><strong>No dejes rastro:</strong> lleva tu basura y apaga por completo los asadores señalizados.</li>
        </ul>`,
          en: `<ul class="check-list">
          <li><strong>In rain or storms:</strong> the ground becomes slippery and streams can swell. Hike in the morning and avoid crossing swollen currents.</li>
          <li><strong>Stay on the trail:</strong> do not cross fences or approach the edge of the falls.</li>
          <li><strong>Do not swim</strong> in unmarked pools; flow changes and hidden currents may exist.</li>
          <li><strong>Supervise children</strong> at all times: wet rocks are slippery.</li>
          <li><strong>Leave no trace:</strong> take your rubbish and fully extinguish the marked grills.</li>
        </ul>`,
          zh: `<ul class="check-list">
          <li><strong>雨天或雷雨时：</strong>地面变滑、溪水可能上涨。清晨徒步，勿穿越暴涨的水流。</li>
          <li><strong>留在步道上：</strong>不要翻越护栏，也不要靠近瀑布边缘。</li>
          <li><strong>勿在未标识的水潭游泳：</strong>水量会变，可能有暗流。</li>
          <li><strong>全程照看儿童：</strong>湿岩石很滑。</li>
          <li><strong>无痕山林：</strong>带走垃圾，并彻底熄灭标识烤炉。</li>
        </ul>`,
        },
      },
    ],
    faqKicker: { es: 'Dudas comunes', en: 'Common questions', zh: '常见问题' },
    faqHeading: { es: 'Preguntas frecuentes sobre el senderismo', en: 'Frequently asked questions about hiking', zh: '关于徒步的常见问题' },
    faq: [
      {
        q: { es: '¿Qué tan difícil es el sendero de la Cascada Velo de Novia?', en: 'How difficult is the Cascada Velo de Novia trail?', zh: 'Cascada Velo de Novia 步道难度如何？' },
        a: {
          es: 'El sendero principal es de dificultad ligera a moderada. Tiene una distancia aproximada de 3.7 km ida y vuelta y pendientes moderadas sobre terreno de roca volcánica y tierra. No requiere experiencia de montaña, pero sí calzado cerrado y antiderrapante.',
          en: 'The main trail is of easy to moderate difficulty. It is about 3.7 km round trip with moderate slopes over volcanic rock and earth. No mountain experience is required, but closed, non-slip footwear is.',
          zh: '主步道难度轻松至适中，往返约 3.7 公里，火山岩与泥土路面、坡度适中。无需登山经验，但需穿防滑鞋。',
        },
      },
      {
        q: { es: '¿Cuánto dura la caminata?', en: 'How long does the hike take?', zh: '徒步要多久？' },
        a: {
          es: 'El recorrido completo hasta los miradores y de regreso suele tomar entre 1.5 y 2 horas a ritmo tranquilo, con tiempo para fotos y descanso. Si solo visitas el mirador bajo junto a la entrada, el paseo es de minutos.',
          en: 'The full walk to the viewpoints and back usually takes 1.5–2 hours at a relaxed pace, with time for photos and rest. If you only visit the lower viewpoint by the entrance, it is a matter of minutes.',
          zh: '走到观景台再返回的全程，轻松节奏通常需 1.5–2 小时，含拍照与休息。若只看入口旁的下层观景台，几分钟即可。',
        },
      },
      {
        q: { es: '¿Hay miradores accesibles sin caminar mucho?', en: 'Are there viewpoints accessible without much walking?', zh: '有不用走太多就能到的观景台吗？' },
        a: {
          es: 'Sí. El mirador junto a la entrada, la terraza y las áreas de descanso ofrecen vista a la caída con poco esfuerzo. La mayor parte del sendero, sin embargo, es irregular y no está acondicionado para sillas de ruedas.',
          en: 'Yes. The viewpoint by the entrance, the terrace and the rest areas offer a view of the falls with little effort. Most of the trail, however, is uneven and not adapted for wheelchairs.',
          zh: '有。入口旁的观景台、露台与休息区无需费力即可看瀑布。但步道大部分不平、未设无障碍通道。',
        },
      },
      {
        q: { es: '¿Se puede hacer rappel en la cascada?', en: 'Can you do rappel at the waterfall?', zh: '瀑布可以速降吗？' },
        a: {
          es: 'Sí, con guías certificados y reservación previa, se ofrece rappel (descenso) en algunas secciones, con un costo aproximado de 850 pesos por persona. No es una actividad espontánea y debe coordinarse antes de la visita.',
          en: 'Yes, with certified guides and prior booking, rappel (abseiling) is offered on some sections, at around 850 pesos per person. It is not a drop-in activity and must be arranged before the visit.',
          zh: '可以，需持证向导并提前预约，在部分区段提供速降（rappel），约 850 比索／人。这不是临时活动，须提前安排。',
        },
      },
      {
        q: { es: '¿Es seguro caminar en temporada de lluvias?', en: 'Is it safe to hike in the rainy season?', zh: '雨季徒步安全吗？' },
        a: {
          es: 'En lluvias el piso se vuelve resbaloso y los arroyos pueden crecer. Camina por la mañana, evita cruzar corrientes crecidas, mantente en el sendero y no te acerques al borde de la caída ni a zonas no señalizadas.',
          en: 'In rain the ground becomes slippery and streams can swell. Hike in the morning, avoid crossing swollen currents, stay on the trail and do not approach the edge of the falls or unmarked areas.',
          zh: '下雨时地面变滑、溪水可能上涨。清晨徒步，勿穿越暴涨水流，留在步道上，不要靠近瀑布边缘或未标识区域。',
        },
      },
    ],
    explora: {
      es: [
        { slug: 'como-llegar', title: 'Cómo llegar', text: 'Rutas desde CDMX, Toluca y Valle de Bravo, y dónde estacionar.' },
        { slug: 'horarios-y-costos', title: 'Horarios y costos', text: 'Horario de acceso, entrada gratuita y estacionamiento.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Mejor época', text: 'Cuándo hay más caudal y cuándo hay menos gente.' },
        { slug: 'que-ver-cerca', title: 'Qué ver cerca', text: 'Lago de Valle de Bravo, centro histórico, La Peña, El Molino y más.' },
      ],
      en: [
        { slug: 'como-llegar', title: 'How to get there', text: 'Routes from CDMX, Toluca and Valle de Bravo, and where to park.' },
        { slug: 'horarios-y-costos', title: 'Hours & costs', text: 'Opening hours, free entry and parking.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Best time to visit', text: 'When water flow peaks and when it is less crowded.' },
        { slug: 'que-ver-cerca', title: 'What to see nearby', text: 'Valle de Bravo lake, historic center, La Peña, El Molino and more.' },
      ],
      zh: [
        { slug: 'como-llegar', title: '如何前往', text: '从墨西哥城、托卢卡与巴耶-德布拉沃的路线及停车。' },
        { slug: 'horarios-y-costos', title: '开放时间与费用', text: '开放时间、免费入园与停车。' },
        { slug: 'mejor-epoca-para-visitar', title: '最佳游览季节', text: '何时水量最大、何时人最少。' },
        { slug: 'que-ver-cerca', title: '周边有什么可看', text: '巴耶-德布拉沃湖、历史中心、La Peña、El Molino 等。' },
      ],
    },
  },

  'mejor-epoca-para-visitar': {
    label: { es: 'Mejor época para visitar', en: 'Best time to visit', zh: '最佳游览季节' },
    title: {
      es: 'Mejor época para visitar la Cascada Velo de Novia (Valle de Bravo) | Temporadas y caudal',
      en: 'Best time to visit Cascada Velo de Novia (Valle de Bravo) | Seasons & water flow',
      zh: 'Cascada Velo de Novia（巴耶-德布拉沃）最佳游览季节｜季节与水量',
    },
    description: {
      es: 'Cuándo visitar la Cascada Velo de Novia: temporada de lluvias (más caudal, junio–septiembre) vs. temporada seca (clima estable), y recomendaciones por tipo de visitante.',
      en: 'When to visit Cascada Velo de Novia: rainy season (more flow, June–September) vs. dry season (stable weather), and tips by type of visitor.',
      zh: '何时游览 Cascada Velo de Novia：雨季（水量更大，6–9 月）与旱季（天气稳定）对比，以及按游客类型给出的建议。',
    },
    h1: {
      es: 'Mejor época para visitar la Cascada Velo de Novia',
      en: 'Best time to visit Cascada Velo de Novia',
      zh: 'Cascada Velo de Novia 的最佳游览季节',
    },
    lead: {
      es: 'Cómo cambia la cascada entre la temporada de lluvias y la seca, cuándo hay más caudal y menos gente, y qué llevar según la época del año en Valle de Bravo.',
      en: 'How the waterfall changes between the rainy and dry seasons, when there is more flow and fewer people, and what to bring by time of year in Valle de Bravo.',
      zh: '瀑布在雨季与旱季有何不同、何时水量更大、何时人更少，以及巴耶-德布拉沃一年四季该带什么。',
    },
    image: 'cascada-velo-de-novia-salto-agua-1.jpg',
    sections: [
      {
        id: 'resumen', kicker: { es: 'En resumen', en: 'Overview', zh: '概览' },
        heading: { es: 'Lluvias vs. seca: ¿qué esperar?', en: 'Rainy vs. dry: what to expect', zh: '雨季 vs. 旱季：会看到什么？' },
        body: {
          es: `<p>El caudal de la cascada depende de las lluvias recientes. En la <strong>temporada de lluvias (junio–septiembre)</strong> el salto se vuelve espectacular y la cañada se llena de verde y niebla. En la <strong>temporada seca (noviembre–mayo)</strong> el clima es más estable para caminar, aunque el agua baja de volumen.</p>
        <div class="table-scroll">
          <table class="styled-table">
            <thead><tr><th scope="col">Temporada / meses</th><th scope="col">Clima típico</th><th scope="col">Caudal y agua</th><th scope="col">Recomendación</th></tr></thead>
            <tbody>
              <tr><td>Secas–frías<br />Dic–Feb</td><td>Días templados 18–24 °C, noches frías (5–10 °C)</td><td>Caudal moderado; la cortina se ve clara y definida</td><td>Ideal para caminar; lleva capas de ropa y chamarra</td></tr>
              <tr><td>Secas–cálidas<br />Mar–May</td><td>Días calurosos (hasta ~28–30 °C al mediodía), UV muy alto</td><td>Menor caudal conforme avanza la temporada</td><td>Madruga para caminar; sombra, gorra y bastante agua</td></tr>
              <tr><td>Lluvias<br />Jun–Sep</td><td>Lluvias casi diarias por la tarde; tormentas ocasionales</td><td>Máximo caudal: el salto se vuelve espectacular; piso resbaloso</td><td>Visita por la mañana; no cruces arroyos crecidos ni te acerques al borde</td></tr>
              <tr><td>Transición<br />Oct–Nov</td><td>Templado 18–26 °C, lluvia escasa</td><td>Buen caudal que va bajando; laguna en niveles cómodos</td><td>Excelente equilibrio entre paisaje, clima y poca gente</td></tr>
            </tbody>
          </table>
        </div>
        <p class="note-box">El caudal real depende de las lluvias de las últimas semanas. Consulta el <a href="/#clima">clima en vivo</a> antes de viajar y no nades en pozas no señalizadas.</p>`,
          en: `<p>The flow of the waterfall depends on recent rainfall. In the <strong>rainy season (June–September)</strong> the falls become spectacular and the canyon fills with green and mist. In the <strong>dry season (November–May)</strong> the weather is more stable for hiking, although the water volume drops.</p>
        <div class="table-scroll">
          <table class="styled-table">
            <thead><tr><th scope="col">Season / months</th><th scope="col">Typical weather</th><th scope="col">Flow & water</th><th scope="col">Recommendation</th></tr></thead>
            <tbody>
              <tr><td>Dry–cool<br />Dec–Feb</td><td>Mild days 18–24 °C, cold nights (5–10 °C)</td><td>Moderate flow; the curtain is clear and defined</td><td>Ideal for hiking; bring layers and a jacket</td></tr>
              <tr><td>Dry–warm<br />Mar–May</td><td>Hot days (up to ~28–30 °C at noon), very high UV</td><td>Lower flow as the season advances</td><td>Hike early; shade, hat and plenty of water</td></tr>
              <tr><td>Rainy<br />Jun–Sep</td><td>Nearly daily afternoon rain; occasional storms</td><td>Maximum flow: the falls become spectacular; slippery ground</td><td>Visit in the morning; do not cross swollen streams or approach the edge</td></tr>
              <tr><td>Transition<br />Oct–Nov</td><td>Mild 18–26 °C, little rain</td><td>Good flow easing down; comfortable water levels</td><td>Excellent balance of scenery, weather and few crowds</td></tr>
            </tbody>
          </table>
        </div>
        <p class="note-box">Actual flow depends on rainfall in recent weeks. Check the <a href="/#clima">live weather</a> before travelling and do not swim in unmarked pools.</p>`,
          zh: `<p>瀑布的水量取决于近期降雨。在 <strong>雨季（6–9 月）</strong>，瀑布变得壮观，峡谷披上绿意与薄雾。在 <strong>旱季（11 月–次年 5 月）</strong>，天气更稳定、适合徒步，但水量会减少。</p>
        <div class="table-scroll">
          <table class="styled-table">
            <thead><tr><th scope="col">季节／月份</th><th scope="col">典型天气</th><th scope="col">水量</th><th scope="col">建议</th></tr></thead>
            <tbody>
              <tr><td>干爽偏冷<br />12–2 月</td><td>白天温和 18–24 °C，夜间偏冷（5–10 °C）</td><td>水量适中；水帘清晰分明</td><td>适合徒步；带分层衣物与外衣</td></tr>
              <tr><td>干爽偏暖<br />3–5 月</td><td>白天炎热（正午可达约 28–30 °C），紫外线很强</td><td>随季节推进水量减少</td><td>清晨徒步；注意遮阴、帽子与充足饮水</td></tr>
              <tr><td>雨季<br />6–9 月</td><td>几乎每日午后降雨；偶有雷暴</td><td>水量最大、瀑布壮观；地面湿滑</td><td>上午游览；勿穿越暴涨溪流或靠近边缘</td></tr>
              <tr><td>过渡期<br />10–11 月</td><td>温和 18–26 °C，降雨少</td><td>水量仍好并逐渐回落；水位舒适</td><td>景色、天气与人潮俱佳的平衡时段</td></tr>
            </tbody>
          </table>
        </div>
        <p class="note-box">实际水量取决于近几周的降雨。出行前查看 <a href="/#clima">实时天气</a>，且勿在未标识的水潭游泳。</p>`,
        },
      },
      {
        id: 'por-tipo', alt: true, kicker: { es: 'Según tu plan', en: 'By your plan', zh: '按你的计划' },
        heading: { es: 'Recomendaciones por tipo de visitante', en: 'Tips by type of visitor', zh: '按游客类型建议' },
        body: {
          es: `<div class="route-grid">
          <article class="route-card"><h3>Fotografía y naturaleza</h3><p>La luz suave de 6:00–9:00 y los días nublados o tras la lluvia dan las mejores tomas. En temporada de lluvias la niebla y el caudal alto son espectaculares; lleva trípode y lente macro.</p></article>
          <article class="route-card"><h3>Familias con niños</h3><p>La temporada seca es más cómoda para caminar con niños: menos lodo y mejor piso. Usa el mirador bajo junto a la entrada y las áreas de descanso, y vigila a los menores en las rocas mojadas.</p></article>
          <article class="route-card"><h3>Senderismo y ejercicio</h3><p>De noviembre a mayo el clima es estable y agradable para recorrer el sendero completo. Lleva agua, gorra y protector solar; el mediodía de marzo a mayo puede ser muy caluroso.</p></article>
        </div>`,
          en: `<div class="route-grid">
          <article class="route-card"><h3>Photography & nature</h3><p>The soft light of 6:00–9:00 and cloudy or post-rain days give the best shots. In the rainy season the mist and high flow are spectacular; bring a tripod and a macro lens.</p></article>
          <article class="route-card"><h3>Families with children</h3><p>The dry season is more comfortable for walking with children: less mud and better footing. Use the lower viewpoint by the entrance and the rest areas, and watch minors on wet rocks.</p></article>
          <article class="route-card"><h3>Hiking & exercise</h3><p>From November to May the weather is stable and pleasant for the full trail. Bring water, a hat and sunscreen; midday from March to May can be very hot.</p></article>
        </div>`,
          zh: `<div class="route-grid">
          <article class="route-card"><h3>摄影与自然</h3><p>清晨 6:00–9:00 的柔光，以及阴天或雨后，最出片。雨季的薄雾与充沛水量尤为壮观；可带三脚架与微距镜头。</p></article>
          <article class="route-card"><h3>亲子家庭</h3><p>旱季带孩子徒步更舒适：泥少、路面好。使用入口旁的下层观景台与休息区，并看管好儿童、注意湿滑岩石。</p></article>
          <article class="route-card"><h3>徒步与运动</h3><p>11 月至 5 月天气稳定、体感舒适，适合走完整条步道。带水、帽子与防晒；3–5 月正午可能很热。</p></article>
        </div>`,
        },
      },
    ],
    faqKicker: { es: 'Dudas comunes', en: 'Common questions', zh: '常见问题' },
    faqHeading: { es: 'Preguntas frecuentes sobre la mejor época', en: 'Frequently asked questions about the best time', zh: '关于最佳季节的常见问题' },
    faq: [
      {
        q: { es: '¿Cuándo tiene más agua la Cascada Velo de Novia?', en: 'When does Cascada Velo de Novia have the most water?', zh: 'Cascada Velo de Novia 何时水量最大？' },
        a: {
          es: 'De junio a septiembre, en plena temporada de lluvias, el caudal es máximo y la cascada se ve más espectacular: la cortina de agua se ensancha y la cañada se llena de verde y niebla. Es la mejor época para verla con fuerza, aunque el piso está más resbaloso.',
          en: 'From June to September, at the height of the rainy season, the flow is at its maximum and the waterfall looks most spectacular: the water curtain widens and the canyon fills with green and mist. It is the best time to see it powerful, though the ground is more slippery.',
          zh: '6 月至 9 月正值雨季高峰，水量最大、瀑布最为壮观：水帘变宽，峡谷绿意与薄雾笼罩。这是看瀑布最气势磅礴的时节，但地面也更滑。',
        },
      },
      {
        q: { es: '¿Cuándo hay menos gente?', en: 'When are there fewer people?', zh: '什么时候人最少？' },
        a: {
          es: 'Los días entre semana y los meses de transición (octubre y noviembre) suelen tener menos visitantes que los fines de semana, puentes y vacaciones escolares (Semana Santa, verano). Llegar temprano también ayuda a evitar aglomeraciones.',
          en: 'Weekdays and the transition months (October and November) usually have fewer visitors than weekends, holidays and school breaks (Easter, summer). Arriving early also helps avoid crowds.',
          zh: '工作日，以及过渡月份（10 月、11 月）通常比周末、连假与学校假期（圣周、夏季）人少。清晨到达也有助于避开人潮。',
        },
      },
      {
        q: { es: '¿Hace frío en la cascada?', en: 'Is it cold at the waterfall?', zh: '瀑布那里冷吗？' },
        a: {
          es: 'En la temporada seca y fría (diciembre–febrero) las noches bajan a 5–10 °C y los días son templados de 18–24 °C. En la cañada la sombra y la niebla pueden enfriar la mañana; conviene llevar una chamarra.',
          en: 'In the dry, cold season (December–February) nights drop to 5–10 °C and days are mild at 18–24 °C. In the canyon, shade and mist can cool the morning; a jacket is advisable.',
          zh: '在干爽偏冷的季节（12–2 月），夜间降至 5–10 °C，白天温和、约 18–24 °C。峡谷里树荫与薄雾会让清晨偏凉，建议带件外套。',
        },
      },
      {
        q: { es: '¿Conviene ir en Semana Santa?', en: 'Is Easter week a good time to go?', zh: '圣周去合适吗？' },
        a: {
          es: 'Semana Santa es una de las épocas más concurridas del año. La cascada luce bien por la temporada seca-cálida, pero el estacionamiento se llena muy temprano y los senderos tienen más gente. Llega al amanecer si viajas en esas fechas.',
          en: 'Easter week is one of the busiest times of the year. The waterfall looks good in the warm-dry season, but parking fills very early and trails are more crowded. Arrive at dawn if you travel then.',
          zh: '圣周是全年最拥挤的时段之一。此时属干暖季节、瀑布状态不错，但停车很早停满、步道人更多。若此时前往，请在黎明到达。',
        },
      },
      {
        q: { es: '¿Cuándo hay mejor luz para fotografiarla?', en: 'When is the light best for photographs?', zh: '什么时候最适合拍照？' },
        a: {
          es: 'La luz suave de la mañana (6:00–9:00) y los días nublados o tras la lluvia dan las mejores tomas: la cortina de agua se ve definida y la niebla realza la cañada. Evita el mediodía de sol intenso en temporada seca.',
          en: 'The soft morning light (6:00–9:00) and cloudy or post-rain days give the best shots: the water curtain is well defined and the mist enhances the canyon. Avoid the intense midday sun in the dry season.',
          zh: '清晨柔光（6:00–9:00）以及阴天或雨后最出片：水帘分明、薄雾烘托峡谷。旱季请避开正午强烈阳光。',
        },
      },
    ],
    explora: {
      es: [
        { slug: 'como-llegar', title: 'Cómo llegar', text: 'Rutas desde CDMX, Toluca y Valle de Bravo, y dónde estacionar.' },
        { slug: 'horarios-y-costos', title: 'Horarios y costos', text: 'Horario de acceso, entrada gratuita y estacionamiento.' },
        { slug: 'senderismo-y-miradores', title: 'Senderismo y miradores', text: 'El sendero principal, los miradores altos y seguridad.' },
        { slug: 'que-ver-cerca', title: 'Qué ver cerca', text: 'Lago de Valle de Bravo, centro histórico, La Peña, El Molino y más.' },
      ],
      en: [
        { slug: 'como-llegar', title: 'How to get there', text: 'Routes from CDMX, Toluca and Valle de Bravo, and where to park.' },
        { slug: 'horarios-y-costos', title: 'Hours & costs', text: 'Opening hours, free entry and parking.' },
        { slug: 'senderismo-y-miradores', title: 'Hiking & viewpoints', text: 'The main trail, the upper viewpoints and safety.' },
        { slug: 'que-ver-cerca', title: 'What to see nearby', text: 'Valle de Bravo lake, historic center, La Peña, El Molino and more.' },
      ],
      zh: [
        { slug: 'como-llegar', title: '如何前往', text: '从墨西哥城、托卢卡与巴耶-德布拉沃的路线及停车。' },
        { slug: 'horarios-y-costos', title: '开放时间与费用', text: '开放时间、免费入园与停车。' },
        { slug: 'senderismo-y-miradores', title: '徒步与观景点', text: '主步道、上层观景台与安全。' },
        { slug: 'que-ver-cerca', title: '周边有什么可看', text: '巴耶-德布拉沃湖、历史中心、La Peña、El Molino 等。' },
      ],
    },
  },

  'que-ver-cerca': {
    label: { es: 'Qué ver cerca', en: 'What to see nearby', zh: '周边有什么可看' },
    title: {
      es: 'Qué ver cerca de la Cascada Velo de Novia (Valle de Bravo) | Atracciones y ruta',
      en: 'What to see near Cascada Velo de Novia (Valle de Bravo) | Attractions & route',
      zh: 'Cascada Velo de Novia（巴耶-德布拉沃）周边有什么可看｜景点与路线',
    },
    description: {
      es: 'Atracciones cerca de la Cascada Velo de Novia: Lago de Valle de Bravo (Avándaro), centro histórico, Mirador La Peña, Cascada El Molino, Mirador de la Cruz y La Stupa Bön. Ruta de un día.',
      en: 'Attractions near Cascada Velo de Novia: Valle de Bravo lake (Avándaro), historic center, La Peña viewpoint, El Molino waterfall, La Cruz viewpoint and La Stupa Bön. A one-day route.',
      zh: 'Cascada Velo de Novia 周边景点：巴耶-德布拉沃湖（阿万多罗）、历史中心、La Peña 观景台、El Molino 瀑布、La Cruz 观景台与 La Stupa Bön。一日行程。',
    },
    h1: {
      es: 'Qué ver cerca de la Cascada Velo de Novia',
      en: 'What to see near Cascada Velo de Novia',
      zh: 'Cascada Velo de Novia 周边有什么可看',
    },
    lead: {
      es: 'Además de la cascada, Valle de Bravo —Pueblo Mágico de México— ofrece un lago, un centro histórico, miradores y otra cascada. Aquí tienes cómo armar el recorrido.',
      en: 'Besides the waterfall, Valle de Bravo —a Magical Town of Mexico— offers a lake, a historic center, viewpoints and another waterfall. Here is how to plan the trip.',
      zh: '除了瀑布，巴耶-德布拉沃——墨西哥的“魔力小镇”——还有湖泊、历史中心、观景台与另一座瀑布。下面是如何安排行程。',
    },
    image: 'lago-avandaro-valle-de-bravo-1.jpg',
    sections: [
      {
        id: 'lugares', kicker: { es: 'Alrededores', en: 'Surroundings', zh: '周边' },
        heading: { es: 'Atracciones cerca de la Cascada Velo de Novia', en: 'Attractions near Cascada Velo de Novia', zh: 'Cascada Velo de Novia 附近的景点' },
        body: {
          es: `<p>La cascada está a unos 20 minutos del centro de Valle de Bravo. Estos sitios quedan a pocos minutos en auto entre sí y se combinan bien en la misma salida:</p>
        <ul class="place-grid">
          <li class="place-card"><h3>Lago de Valle de Bravo (Avándaro)</h3><p>Embarcadero, paseos en lancha y miradores sobre el vaso de la presa, a minutos de la cascada. Es el corazón recreativo del pueblo.</p></li>
          <li class="place-card"><h3>Centro Histórico de Valle de Bravo</h3><p>Plaza principal, parroquia de San Francisco de Asís, callejones empedrados, cafés y mercados de artesanías.</p></li>
          <li class="place-card"><h3>Mirador La Peña</h3><p>Atardeceres y despegue de parapente con vista panorámica del pueblo y la laguna.</p></li>
          <li class="place-card"><h3>Cascada El Molino</h3><p>Otra caída cercana en la misma zona boscosa de San Lorenzo, a pocos minutos en auto. Es fácil combinar ambas en la misma salida.</p></li>
          <li class="place-card"><h3>Mirador de la Cruz</h3><p>Corto ascenso con vista amplia de la presa y el pueblo.</p></li>
          <li class="place-card"><h3>La Stupa Bön (jardín oriental)</h3><p>Recinto budista al aire libre con jardines serenos, a unos minutos del centro.</p></li>
        </ul>
        <figure class="figure-card figure-inline">
          <img src="/images/lago-avandaro-valle-de-bravo-1.jpg" width="1050" height="1400" loading="lazy" decoding="async" alt="Lago de Valle de Bravo (Avándaro) cerca de la Cascada Velo de Novia" />
          <figcaption>El Lago de Valle de Bravo, vecino inmediato de la cascada.</figcaption>
        </figure>`,
          en: `<p>The waterfall is about 20 minutes from the center of Valle de Bravo. These spots are a few minutes' drive from each other and combine well in one outing:</p>
        <ul class="place-grid">
          <li class="place-card"><h3>Valle de Bravo Lake (Avándaro)</h3><p>Boarding pier, boat rides and viewpoints over the reservoir, minutes from the waterfall. It is the recreational heart of town.</p></li>
          <li class="place-card"><h3>Historic Center of Valle de Bravo</h3><p>Main square, parish of San Francisco de Asís, cobbled alleys, cafés and craft markets.</p></li>
          <li class="place-card"><h3>La Peña Viewpoint</h3><p>Sunsets and paragliding take-off with a panoramic view of the town and the lake.</p></li>
          <li class="place-card"><h3>El Molino Waterfall</h3><p>Another nearby fall in the same wooded area of San Lorenzo, a few minutes' drive. It is easy to combine both in one outing.</p></li>
          <li class="place-card"><h3>La Cruz Viewpoint</h3><p>Short climb with a wide view of the reservoir and town.</p></li>
          <li class="place-card"><h3>La Stupa Bön (oriental garden)</h3><p>Open-air Buddhist site with serene gardens, a few minutes from the center.</p></li>
        </ul>
        <figure class="figure-card figure-inline">
          <img src="/images/lago-avandaro-valle-de-bravo-1.jpg" width="1050" height="1400" loading="lazy" decoding="async" alt="Valle de Bravo Lake (Avándaro) near Cascada Velo de Novia" />
          <figcaption>Valle de Bravo Lake, immediate neighbour of the waterfall.</figcaption>
        </figure>`,
          zh: `<p>瀑布距巴耶-德布拉沃镇中心约 20 分钟。以下景点彼此仅数分钟车程，很适合同一次出行一并安排：</p>
        <ul class="place-grid">
          <li class="place-card"><h3>巴耶-德布拉沃湖（阿万多罗）</h3><p>登船码头、游船，以及俯瞰水库的观景台，距瀑布仅数分钟，是小镇的休闲核心。</p></li>
          <li class="place-card"><h3>巴耶-德布拉沃历史中心</h3><p>主广场、圣方济各堂（San Francisco de Asís）、石板小巷、咖啡馆与手工艺市场。</p></li>
          <li class="place-card"><h3>La Peña 观景台</h3><p>日落与滑翔伞起飞点，可俯瞰小镇与湖泊全景。</p></li>
          <li class="place-card"><h3>El Molino 瀑布</h3><p>同属圣洛伦索林区的另一座瀑布，车程仅数分钟，容易与 Velo de Novia 同一次游玩。</p></li>
          <li class="place-card"><h3>La Cruz 观景台</h3><p>短途登顶，可广览水库与小镇。</p></li>
          <li class="place-card"><h3>La Stupa Bön（东方花园）</h3><p>露天佛教场所，园景清幽，距镇中心数分钟。</p></li>
        </ul>
        <figure class="figure-card figure-inline">
          <img src="/images/lago-avandaro-valle-de-bravo-1.jpg" width="1050" height="1400" loading="lazy" decoding="async" alt="Cascada Velo de Novia 附近的巴耶-德布拉沃湖（阿万多罗）" />
          <figcaption>与瀑布紧邻的巴耶-德布拉沃湖。</figcaption>
        </figure>`,
        },
      },
      {
        id: 'ruta', alt: true, kicker: { es: 'Itinerario', en: 'Itinerary', zh: '行程' },
        heading: { es: 'Ejemplo de día completo en Valle de Bravo', en: 'Example full day in Valle de Bravo', zh: '巴耶-德布拉沃一日游示例' },
        body: {
          es: `<div class="grid2 itin">
          <div class="itin-card"><h4>Mañana</h4><ol>
            <li>Salida temprano hacia San Lorenzo.</li>
            <li>Cascada Velo de Novia: sendero y miradores (1.5–2 h).</li>
            <li>Cascada El Molino de camino de regreso.</li>
          </ol></div>
          <div class="itin-card"><h4>Tarde</h4><ol>
            <li>Comida en el centro o Avándaro.</li>
            <li>Paseo en el embarcadero o Mirador La Peña.</li>
            <li>Atardecer en el centro histórico, plaza y quiosco.</li>
          </ol></div>
        </div>
        <p class="section-foot">Consulta el calendario y el mapa turístico en el portal oficial del municipio: <a href="https://turismo.valledebravo.gob.mx/" target="_blank" rel="noopener noreferrer">turismo.valledebravo.gob.mx</a>.</p>`,
          en: `<div class="grid2 itin">
          <div class="itin-card"><h4>Morning</h4><ol>
            <li>Early departure toward San Lorenzo.</li>
            <li>Cascada Velo de Novia: trail and viewpoints (1.5–2 h).</li>
            <li>El Molino Waterfall on the way back.</li>
          </ol></div>
          <div class="itin-card"><h4>Afternoon</h4><ol>
            <li>Lunch in the center or Avándaro.</li>
            <li>Stroll at the pier or La Peña Viewpoint.</li>
            <li>Sunset in the historic center, plaza and kiosk.</li>
          </ol></div>
        </div>
        <p class="section-foot">Check the calendar and tourist map on the municipality's official portal: <a href="https://turismo.valledebravo.gob.mx/" target="_blank" rel="noopener noreferrer">turismo.valledebravo.gob.mx</a>.</p>`,
          zh: `<div class="grid2 itin">
          <div class="itin-card"><h4>上午</h4><ol>
            <li>清晨出发前往圣洛伦索。</li>
            <li>Cascada Velo de Novia：步道与观景台（1.5–2 小时）。</li>
            <li>返程顺路游览 El Molino 瀑布。</li>
          </ol></div>
          <div class="itin-card"><h4>下午</h4><ol>
            <li>在镇中心或阿万多罗用餐。</li>
            <li>码头散步或前往 La Peña 观景台。</li>
            <li>在历史中心、广场与音乐亭欣赏日落。</li>
          </ol></div>
        </div>
        <p class="section-foot">行程与旅游地图请查阅市政官方门户：<a href="https://turismo.valledebravo.gob.mx/" target="_blank" rel="noopener noreferrer">turismo.valledebravo.gob.mx</a>。</p>`,
        },
      },
    ],
    faqKicker: { es: 'Dudas comunes', en: 'Common questions', zh: '常见问题' },
    faqHeading: { es: 'Preguntas frecuentes sobre los alrededores', en: 'Frequently asked questions about the surroundings', zh: '关于周边环境的常见问题' },
    faq: [
      {
        q: { es: '¿Qué más visitar en Valle de Bravo además de la cascada?', en: 'What else to visit in Valle de Bravo besides the waterfall?', zh: '除了瀑布，巴耶-德布拉沃还有什么可看？' },
        a: {
          es: 'Los grandes hitos son el Lago de Valle de Bravo (Avándaro), el Centro Histórico con la parroquia de San Francisco de Asís, el Mirador La Peña para atardeceres y parapente, la Cascada El Molino y la Stupa Bön. Todos quedan a pocos minutos en auto entre sí.',
          en: 'The main highlights are Valle de Bravo Lake (Avándaro), the Historic Center with the parish of San Francisco de Asís, La Peña Viewpoint for sunsets and paragliding, the El Molino Waterfall and the Stupa Bön. All are a few minutes apart by car.',
          zh: '主要景点有巴耶-德布拉沃湖（阿万多罗）、历史中心与圣方济各堂、适合看日落与滑翔伞的 La Peña 观景台、El Molino 瀑布，以及 La Stupa Bön。彼此仅数分钟车程。',
        },
      },
      {
        q: { es: '¿Cuánto tiempo dedicar a la zona?', en: 'How much time to spend in the area?', zh: '这一带要安排多少时间？' },
        a: {
          es: 'Una mañana basta para la Cascada Velo de Novia y su sendero (1.5–2 h). Para sumar el lago, el centro y un mirador, conviene un día completo en Valle de Bravo.',
          en: 'A morning is enough for Cascada Velo de Novia and its trail (1.5–2 h). To add the lake, the center and a viewpoint, a full day in Valle de Bravo is worthwhile.',
          zh: '一个上午足够游览 Cascada Velo de Novia 及其步道（1.5–2 小时）。若要加上湖、镇中心与一处观景台，建议在巴耶-德布拉沃安排一整天。',
        },
      },
      {
        q: { es: '¿Dónde comer cerca de la cascada?', en: 'Where to eat near the waterfall?', zh: '瀑布附近在哪吃饭？' },
        a: {
          es: 'Cerca de la entrada hay puestos locales de antojitos, fruta y bebidas (efectivo). Para sentarse a comer, el centro de Valle de Bravo y Avándaro tienen restaurantes de cocina mexicana, cafés y mercados de artesanías.',
          en: 'Near the entrance there are local stalls with snacks, fruit and drinks (cash). To sit down for a meal, the center of Valle de Bravo and Avándaro have Mexican restaurants, cafés and craft markets.',
          zh: '入口附近有当地小摊供应小吃、水果与饮料（现金）。若要坐下用餐，巴耶-德布拉沃镇中心与阿万多罗有墨西哥餐厅、咖啡馆与手工艺市场。',
        },
      },
      {
        q: { es: '¿La Cascada El Molino está cerca de Velo de Novia?', en: 'Is El Molino Waterfall close to Velo de Novia?', zh: 'El Molino 瀑布离 Velo de Novia 近吗？' },
        a: {
          es: 'Sí, Cascada El Molino es otra caída en la misma zona boscosa de San Lorenzo, a pocos minutos en auto. Es fácil combinar ambas en la misma salida.',
          en: 'Yes, El Molino Waterfall is another fall in the same wooded area of San Lorenzo, a few minutes by car. It is easy to combine both in one outing.',
          zh: '很近。El Molino 瀑布与 Velo de Novia 同属圣洛伦索林区，车程仅数分钟，很容易在同一次出行中一并游览。',
        },
      },
      {
        q: { es: '¿Valle de Bravo es un Pueblo Mágico?', en: 'Is Valle de Bravo a Magical Town?', zh: '巴耶-德布拉沃是“魔力小镇”吗？' },
        a: {
          es: 'Sí, Valle de Bravo es uno de los Pueblos Mágicos de México, reconocido por su lago, su clima de montaña y sus actividades al aire libre como vela, parapente y senderismo.',
          en: 'Yes, Valle de Bravo is one of Mexico’s Magical Towns (Pueblos Mágicos), recognised for its lake, mountain climate and outdoor activities such as sailing, paragliding and hiking.',
          zh: '是的。巴耶-德布拉沃是墨西哥的“魔力小镇”（Pueblos Mágicos）之一，以湖泊、山地气候，以及帆船、滑翔伞与徒步等户外活动闻名。',
        },
      },
    ],
    explora: {
      es: [
        { slug: 'como-llegar', title: 'Cómo llegar', text: 'Rutas desde CDMX, Toluca y Valle de Bravo, y dónde estacionar.' },
        { slug: 'horarios-y-costos', title: 'Horarios y costos', text: 'Horario de acceso, entrada gratuita y estacionamiento.' },
        { slug: 'senderismo-y-miradores', title: 'Senderismo y miradores', text: 'El sendero principal, los miradores altos y seguridad.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Mejor época', text: 'Cuándo hay más caudal y cuándo hay menos gente.' },
      ],
      en: [
        { slug: 'como-llegar', title: 'How to get there', text: 'Routes from CDMX, Toluca and Valle de Bravo, and where to park.' },
        { slug: 'horarios-y-costos', title: 'Hours & costs', text: 'Opening hours, free entry and parking.' },
        { slug: 'senderismo-y-miradores', title: 'Hiking & viewpoints', text: 'The main trail, the upper viewpoints and safety.' },
        { slug: 'mejor-epoca-para-visitar', title: 'Best time to visit', text: 'When water flow peaks and when it is less crowded.' },
      ],
      zh: [
        { slug: 'como-llegar', title: '如何前往', text: '从墨西哥城、托卢卡与巴耶-德布拉沃的路线及停车。' },
        { slug: 'horarios-y-costos', title: '开放时间与费用', text: '开放时间、免费入园与停车。' },
        { slug: 'senderismo-y-miradores', title: '徒步与观景点', text: '主步道、上层观景台与安全。' },
        { slug: 'mejor-epoca-para-visitar', title: '最佳游览季节', text: '何时水量最大、何时人最少。' },
      ],
    },
  },
};

/* ---------- Helpers ---------- */
const OTHER_SLUGS = (slug) => SLUGS.filter((s) => s !== slug);

function buildHead(slug, page, lang) {
  const base = lang === 'es' ? '' : lang;
  const langPath = base ? `/${base}` : '';
  const selfUrl = `https://${DOMAIN}${langPath}/${slug}/`;
  const homeUrl = `https://${DOMAIN}${langPath}/`;
  const t = (obj) => obj[lang];
  const locale = lang === 'en' ? 'en_US' : lang === 'zh' ? 'zh_CN' : 'es_MX';

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: HOME[lang], item: homeUrl },
      { '@type': 'ListItem', position: 2, name: t(page.label), item: selfUrl },
    ],
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faq.map((f) => ({
      '@type': 'Question',
      name: t(f.q),
      acceptedAnswer: { '@type': 'Answer', text: t(f.a) },
    })),
  };

  const hreflangBlock = `<link rel="alternate" hreflang="es" href="https://${DOMAIN}/${slug}/" />
  <link rel="alternate" hreflang="en" href="https://${DOMAIN}/en/${slug}/" />
  <link rel="alternate" hreflang="zh" href="https://${DOMAIN}/zh/${slug}/" />
  <link rel="alternate" hreflang="x-default" href="https://${DOMAIN}/${slug}/" />`;

  return `<!DOCTYPE html>
<html lang="${lang}" data-lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <title>${t(page.title)}</title>
  <meta name="description" content="${t(page.description)}" />
  <meta name="keywords" content="Cascada Velo de Novia, ${t(page.label)}, Valle de Bravo, Avándaro, México" />
  <meta name="author" content="Guía sin ánimo de lucro – Cascada Velo de Novia" />
  <meta name="robots" content="index, follow, max-image-preview:large" />

  <link rel="canonical" href="${selfUrl}" />
  ${hreflangBlock}

  <meta property="og:title" content="${t(page.title)}" />
  <meta property="og:description" content="${t(page.description)}" />
  <meta property="og:url" content="${selfUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Cascada Velo de Novia" />
  <meta property="og:locale" content="${locale}" />
  <meta property="og:image" content="https://${DOMAIN}/images/${page.image}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${t(page.title)}" />
  <meta name="twitter:description" content="${t(page.description)}" />
  <meta name="twitter:image" content="https://${DOMAIN}/images/${page.image}" />

  <meta name="theme-color" content="#0c5b4f" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="icon" type="image/png" sizes="192x192" href="/images/icon-192.png" />
  <link rel="apple-touch-icon" href="/images/apple-touch-icon.png" />
  <link rel="stylesheet" href="/css/styles.css" />

  <script type="application/ld+json">
  ${JSON.stringify(breadcrumb, null, 2)}
  </script>

  <script type="application/ld+json">
  ${JSON.stringify(faqSchema, null, 2)}
  </script>

  <script async src="https://www.googletagmanager.com/gtag/js?id=G-HXM22WWPKP"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-HXM22WWPKP');
  </script>
</head>`;
}

function buildBody(slug, page, lang) {
  const base = lang === 'es' ? '' : lang;
  const langPath = base ? `/${base}` : '';
  const t = (obj) => obj[lang];

  const exploraKicker = page.exploraKicker ? t(page.exploraKicker)
    : (lang === 'zh' ? '继续探索' : lang === 'en' ? 'Keep exploring' : 'Sigue explorando');
  const exploraHeading = page.exploraHeading ? t(page.exploraHeading)
    : (lang === 'zh' ? 'Cascada Velo de Novia 相关指南' : lang === 'en' ? 'Related guides to Cascada Velo de Novia' : 'Guías relacionadas de la Cascada Velo de Novia');

  const subnav = SLUGS.map((s) => {
    const active = s === slug ? ' class="is-active" aria-current="page"' : '';
    return `<a href="${langPath}/${s}/"${active}>${t(PAGES[s].label)}</a>`;
  }).join('\n            ');

  const exploraCards = page.explora[lang].map((c) => {
    return `<li class="place-card rel-card"><h3><a href="${langPath}/${c.slug}/">${c.title}</a></h3><p>${c.text}</p></li>`;
  }).join('\n          ');

  const sections = page.sections.map((sec) => {
    const alt = sec.alt ? ' section-alt' : '';
    return `    <section class="section${alt}" id="${sec.id}" aria-labelledby="t-${sec.id}">
      <div class="container">
        <p class="kicker">${t(sec.kicker)}</p>
        <h2 id="t-${sec.id}">${t(sec.heading)}</h2>
        ${t(sec.body)}
      </div>
    </section>`;
  }).join('\n');

  const faqItems = page.faq.map((f) => `          <details>
            <summary>${t(f.q)}</summary>
            <p>${t(f.a)}</p>
          </details>`).join('\n');

  const explora = `    <section class="section section-alt" id="explora" aria-labelledby="t-explora">
      <div class="container">
        <p class="kicker">${exploraKicker}</p>
        <h2 id="t-explora">${exploraHeading}</h2>
        <ul class="place-grid">
          ${exploraCards}
        </ul>
      </div>
    </section>`;

  return `<body id="inicio">
  <a class="skip-link" href="#contenido">${lang === 'zh' ? '跳到内容' : lang === 'en' ? 'Skip to content' : 'Saltar al contenido'}</a>

  <header class="site-head">
    <div class="container head-inner">
      <a class="brand" href="${langPath}/" aria-label="Cascada Velo de Novia – ${lang === 'zh' ? '首页' : lang === 'en' ? 'home' : 'inicio'}">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path fill="#ffffff" d="M16 2C9 9 5 13.5 5 18.5a11 11 0 0 0 22 0C27 13.5 23 9 16 2Z" />
          <path fill="#8fd3d0" d="M16 6.5c-1.2 3.2-1.9 5.6-2 8.3 1 .6 1.9 1 3 1.3a13 13 0 0 1 1.3-.5c.1-2.9-.7-5.6-2.3-9.1Z" />
        </svg>
        <span class="brand-name">Cascada <em>Velo de Novia</em></span>
      </a>
      <nav class="main-nav" aria-label="${lang === 'zh' ? '主导航' : lang === 'en' ? 'Main navigation' : 'Navegación principal'}">
        <a href="${langPath}/#sobre">${lang === 'zh' ? '关于景点' : lang === 'en' ? 'About' : 'Sobre el lugar'}</a>
        <a href="${langPath}/#clima">${lang === 'zh' ? '天气' : lang === 'en' ? 'Weather' : 'Clima'}</a>
        <a href="${langPath}/#llegar">${lang === 'zh' ? '如何前往' : lang === 'en' ? 'Getting there' : 'Cómo llegar'}</a>
        <a href="${langPath}/#alrededor">${lang === 'zh' ? '周边' : lang === 'en' ? 'Nearby' : 'Qué ver cerca'}</a>
        <a href="${langPath}/#cuando">${lang === 'zh' ? '何时去' : lang === 'en' ? 'When to go' : 'Cuándo ir'}</a>
        <a href="${langPath}/#faq">${lang === 'zh' ? '常见问题' : lang === 'en' ? 'FAQ' : 'Preguntas'}</a>
      </nav>
      <div class="lang-switch" role="group" aria-label="${lang === 'zh' ? '语言' : lang === 'en' ? 'Language' : 'Idioma'}">
        <a class="lang-btn${lang === 'es' ? ' is-active' : ''}" href="/${slug}/">es</a>
        <a class="lang-btn${lang === 'zh' ? ' is-active' : ''}" href="/zh/${slug}/">中</a>
        <a class="lang-btn${lang === 'en' ? ' is-active' : ''}" href="/en/${slug}/">en</a>
      </div>
    </div>
  </header>

  <main id="contenido">
    <section class="subhero">
      <div class="container">
        <nav class="crumbs" aria-label="${lang === 'zh' ? '面包屑导航' : lang === 'en' ? 'Breadcrumb' : 'Ruta de navegación'}">
          <ol>
            <li><a href="${langPath}/">${HOME[lang]}</a></li>
            <li>${t(page.label)}</li>
          </ol>
        </nav>
        <h1>${t(page.h1)}</h1>
        <p class="subhero-lead">${t(page.lead)}</p>
        <div class="subnav">
          ${subnav}
        </div>
      </div>
    </section>

${sections}

    <section class="section" id="faq" aria-labelledby="t-faq">
      <div class="container narrow">
        <p class="kicker">${t(page.faqKicker)}</p>
        <h2 id="t-faq">${t(page.faqHeading)}</h2>
        <div class="faq-list">
${faqItems}
        </div>
      </div>
    </section>

${explora}
  </main>

  <footer class="site-foot">
    <div class="container foot-grid">
      <div>
        <p><strong>Cascada Velo de Novia · Valle de Bravo</strong></p>
        <p>${lang === 'zh' ? '本网站为独立的非营利景点科普项目，不代表任何政府或商家。' : lang === 'en' ? 'An independent, non-profit visitor-information project. Not an official site and not affiliated with any government or service provider.' : 'Proyecto independiente y sin ánimo de lucro de divulgación turística y natural. No es un sitio oficial; no representa a ningún gobierno ni prestador de servicios.'}</p>
      </div>
      <nav aria-label="${lang === 'zh' ? '页脚链接' : lang === 'en' ? 'Footer links' : 'Enlaces del pie'}">
        <a href="${langPath}/#sobre">${lang === 'zh' ? '关于景点' : lang === 'en' ? 'About' : 'Sobre el lugar'}</a>
        <a href="${langPath}/#clima">${lang === 'zh' ? '天气' : lang === 'en' ? 'Weather' : 'Clima'}</a>
        <a href="${langPath}/#llegar">${lang === 'zh' ? '如何前往' : lang === 'en' ? 'Getting there' : 'Cómo llegar'}</a>
        <a href="${langPath}/#faq">${lang === 'zh' ? '常见问题' : lang === 'en' ? 'FAQ' : 'Preguntas frecuentes'}</a>
        <a href="${langPath}/#fuentes">${lang === 'zh' ? '资料来源' : lang === 'en' ? 'Sources' : 'Fuentes'}</a>
      </nav>
    </div>
    <div class="container foot-legal">
      <p>© 2026 ${DOMAIN} · <a href="https://turismo.valledebravo.gob.mx/" target="_blank" rel="noopener noreferrer">${lang === 'zh' ? '巴耶德布拉沃旅游局' : lang === 'en' ? 'Valle de Bravo Tourism' : 'Turismo Valle de Bravo'}</a></p>
    </div>
  </footer>

  <script>
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    }
  </script>
</body>
</html>`;
}

/* ---------- Generate ---------- */
for (const slug of SLUGS) {
  const page = PAGES[slug];
  for (const lang of LANGS) {
    const dir = lang === 'es' ? `public/${slug}` : `public/${lang}/${slug}`;
    mkdirSync(dir, { recursive: true });
    const html = buildHead(slug, page, lang) + '\n' + buildBody(slug, page, lang);
    writeFileSync(`${dir}/index.html`, html);
  }
}

console.log('Generated es/en/zh for all 5 subpages.');
