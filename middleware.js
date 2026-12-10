// Mail opens for the SW lead engine. The freevid mail and the follow-up show the video thumbnail
// /v/media/<slug>-thumb.jpg; when a mail client loads it, the lead engine gets a "mail_open" signal.
// The image itself is served as before (this only looks, it never changes the response).
// Also: a lead page opened with ?me=1 marks the visitor's network as Jiang's own (views from there never count).
// The same for the light lead pages in /a/<slug> (one template for every lead, served by a rewrite in vercel.json).
// Not reported: the lead page itself (same-site referer), link previews (WhatsApp, Instagram, iMessage, ...).
// The engine filters the rest: Apple Mail Privacy Protection, security scanners, Jiang's own drafts.
// Also: a shared onboarding (/welkomsformulier?bekijk=<id>) gets its own link preview in WhatsApp, iMessage, ...:
// "Bekijk resultaten <bedrijf>" instead of the form's own title. Only for preview bots; people get the page as it is.
// Also: a page of Jiang's notes shared as /notities?p=<page id> gets a Notion-like link preview (title, first line,
// cover). Only for pages he shared ("Delen"); any other page shows the plain "Notities" preview, never its title.

export const config = { matcher: ['/v/:path*', '/a/:path*', '/welkomsformulier', '/notities'] };

const ENDPOINT = 'https://urlpudzyeumiunaireeh.supabase.co/functions/v1/lead-signal';
const WELCOME = 'https://urlpudzyeumiunaireeh.supabase.co/functions/v1/os-welcome';
const NOTES = 'https://urlpudzyeumiunaireeh.supabase.co/functions/v1/os-pages';
const PAGE_ID = /^[A-Za-z0-9_-]{6,80}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PREVIEW_BOTS = /bot|crawl|spider|facebookexternalhit|facebot|whatsapp|telegram|slack|discord|linkedin|skype|embedly|pinterest|vkshare|preview|headless|python|curl|wget/i;

function post(context, body) {
  const beacon = fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'text/plain', origin: 'https://socialwave-agency.nl' },
    body: JSON.stringify(body),
  }).catch(() => {});
  if (context && context.waitUntil) context.waitUntil(beacon);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** The link preview of a shared onboarding: a tiny page with only the tags a preview reads. */
async function onboardingPreview(url, id) {
  let company = null;
  try {
    const res = await fetch(`${WELCOME}?id=${id}`);
    if (res.ok) company = (await res.json()).company;
  } catch { /* the preview still works, just without the name */ }
  const title = company ? `Bekijk resultaten ${company}` : 'Bekijk resultaten onboarding';
  const description = company ? `Wat ${company} invulde in de onboarding van Social Wave.` : 'De onboarding van Social Wave.';
  const image = `${url.origin}/site/media/apple-touch-icon.png`;
  const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"><meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:site_name" content="Social Wave">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url.href)}"><meta property="og:image" content="${esc(image)}">
<link rel="apple-touch-icon" href="/site/media/apple-touch-icon.png"></head><body></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

/** First real line of a page, for the preview's description. */
function firstText(blocks) {
  const out = [];
  const walk = (list) => {
    for (const b of list || []) {
      if (out.join(' ').length > 200) return;
      if (Array.isArray(b.content)) {
        const t = b.content.map((c) => c.text ?? (c.content || []).map?.((x) => x.text || '').join('') ?? '').join('').trim();
        if (t) out.push(t);
      }
      if (b.children && b.children.length) walk(b.children);
    }
  };
  walk(blocks);
  const text = out.join(' · ');
  return text.length > 160 ? text.slice(0, 157).trimEnd() + '…' : text;
}

/** The link preview of a shared notes page: title, first line and cover, like Notion's. */
async function notesPreview(url, id) {
  const base = `${url.origin}/notities/`;
  let title = 'Notities';
  let description = 'Social Wave';
  let image = `${base}sw-logo.png`;
  try {
    const res = await fetch(NOTES, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'page', id }),
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = await res.json();
      const page = data.pages && data.pages[id];
      if (page) {
        title = (page.title || '').trim() || 'Nieuwe pagina';
        description = firstText(data.doc) || 'Social Wave';
        const files = data.files || {};
        const pick = (v) => {
          if (typeof v !== 'string' || !v) return null;
          if (v.startsWith('idb://')) return files[v.slice(6)] || null;
          if (v.startsWith('/')) return base + v.slice(1);
          if (/^https:\/\//.test(v)) return v;
          return null; // colours, gradients, emoji
        };
        image = pick(page.cover) || pick(page.icon) || image;
      }
    }
  } catch { /* the plain preview still works */ }
  const full = `${title} | Social Wave`;
  const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><title>${esc(full)}</title>
<meta name="description" content="${esc(description)}"><meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:site_name" content="Social Wave">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url.href)}"><meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary"><link rel="apple-touch-icon" href="${base}sw-logo.png"></head><body></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

// OFFLINE since 3 Dec 2026 (Jiang): every lead page and lead video under /v and /a is taken offline. Nothing is
// deleted: the files stay in the repo and the leads stay in the database. Still served: Jiang's own videos
// (/v/media/jiang-*) and the unsubscribe page (/a/afmelden). To bring the pages back, set LEADS_OFFLINE = false.
const LEADS_OFFLINE = true;
// Test page for the restaurant VSL (Jiang, 3 Dec 2026): /v/akropolis-geleen-test and its media stay reachable.
const STILL_ONLINE = /^\/(v\/media\/jiang-[a-z0-9.-]+|v\/akropolis-geleen-test(-c)?(\.html)?|v\/media\/akropolis-geleen-test-[a-z0-9.-]+|a\/afmelden(\.html)?|a\/apollo-logo\.svg)$/;
const OFFLINE_HTML = `<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Social Wave</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;
justify-content:center;font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#111;text-align:center;padding:24px}
@media(prefers-color-scheme:dark){body{background:#111;color:#eee}}a{color:inherit}</style></head><body><div>
<p>Deze pagina is niet meer beschikbaar.</p><p><a href="https://socialwave-agency.nl">socialwave-agency.nl</a></p></div></body></html>`;

// Restaurant lead pages (SW Lead Engine, since 4 Dec 2026) are online: one slug per lead, added between the markers
// by socialwave-freevid `restaurants/rtool.py build`. The archived leads of before 3 Dec stay offline.
const RESTAURANT_ONLINE = new Set([
  // restaurants:start
  'koks-gemert',
  'wijnrestaurant-mes-amis-maastricht',
  'lugar-waalre',
  'blow-beach-house-the-hague',
  'funky-moose-lisse',
  'daalder-amsterdam',
  'inter-scaldes-kruiningen',
  'proto-alphen-aan-den-rijn',
  'strandpaviljoen-paal-10-ouddorp',
  'gastrobar-finch-oss',
  'norra-bilthoven',
  'millstreet-s-foodbar-zundert',
  'the-roast-club-eindhoven',
  'waldhoorn-otterlo',
  'ledeboer-almelo',
  'rechthuis-eten-drinken-mijdrecht',
  'strand-tien-oss',
  'dedakkas-haarlem',
  'the-siren-amsterdam',
  'veganees-amsterdam',
  'rheezerbelten-hardenberg',
  'bobbi-s-bar-breda',
  'keizerskroon-deventer',
  'donato-ristorante-pizzeria-leidschendam',
  'clemens-oss',
  'coucou-vught',
  'mia-s-lounge-axel',
  'foyer-club-rex-hilversum',
  'ysbreeker-amsterdam',
  'tapasbar-plan-b-breda',
  'gloed-almere',
  'nederlanden-boutique-hotel-vreeland',
  'mr-sam-amsterdam',
  'luytervelde-eindhoven',
  'bistro-ertepeller-papendrecht',
  'smoezer-apeldoorn',
  'hooihuis-roosendaal',
  'huis-wiers-nieuwegein',
  'baeckermat-westdorpe',
  'papermoon-voorburg',
  'westeinder-paviljoen-aalsmeer',
  'bergpaviljoen-bistronomique-bar-amersfoort',
  'pikaar-hilvarenbeek',
  'buck-bar-kitchen-boskoop',
  'vuur-baarn',
  'pand-33-utrecht',
  't-jagthuijs-ulvenhout',
  'grand-cafe-lust-nijkerk',
  'deining-retranchement',
  '3-keuken-bar-oudewater',
  'stadsboerderij-rijssen',
  'rosalie-tilburg',
  'stadsbrasserie-marie-oss',
  'vaderland-nu-nuenen',
  'backyard-rotterdam',
  'wijnbar-proef-bij-platenburg-rotterdam',
  'pastoe-foodbar-utrecht',
  'old-skool-druten',
  'coco73-s-hertogenbosch',
  'vuur-ijmuiden',
  'streekrestaurant-hofkaemer-bergeijk',
  'da-gabriele-harderwijk',
  'encore-by-simonis-the-hague',
  'sequenza-the-hague',
  'arend-winssen',
  'wijnbar-merlot-amersfoort',
  'the-saint-social-club-hoorn',
  'vineum-winebar-rotterdam',
  'restobar-bayonne-den-haag',
  'drie-koningen-groede',
  'porta-sud-breda',
  'metropole-gorinchem',
  'eetcafe-opa-rotterdam',
  'bistro-le-petit-chef-rijswijk',
  'bistrot-neuf-amsterdam',
  'kevin-s-grand-cafe-maassluis',
  'entrepot-amsterdam',
  'mandalin-maastricht',
  'auberge-des-moules-philippine',
  'koeien-en-kaas-reeuwijk-brug',
  'beachclub-c-noordwijk-aan-zee',
  'steef-leeuwarden',
  'herberg-van-smallingerland-rottevalle',
  'goyvaerts-eindhoven',
  'sluiswachter-dieverbrug',
  't-vosje-driesprong-s-hertogenbosch',
  'zafvino-arnhem',
  'kampkuiper-harbrinkhoek',
  'beautanica-zwolle',
  'la-fiorita-amsterdam',
  'maeve-utrecht',
  'moeders-amsterdam',
  'gaffel-valthe',
  'heroine-bar-rotterdam',
  'jonkheer-ram-schalkwijk',
  'seasons-oisterwijk',
  'wander-island-vinkeveen',
  'tollius-amersfoort',
  'fika-zeewolde',
  'mayur-indian-amsterdam',
  'haven-12-waalwijk',
  'clos-amsterdam',
  'rivero-schoonhoven',
  'cafe-clementine-barendrecht',
  'losh-the-hague',
  'over-amstel-boerderij-ouderkerk-aan-de-amstel',
  'villa-augustus-dordrecht',
  'cafe-in-waag-amsterdam',
  'kyatcha-rotterdam',
  'in-kazerne-nijmegen',
  'hostellerie-munten-weert',
  'zand-katwijk-katwijk-aan-zee',
  'wijnbar-bank-capelle-aan-den-ijssel',
  'masami-fusion-cuisine-hoofddorp',
  'wolfslaar-breda',
  'badpaviljoen-domburg',
  'trattoria-panini-leiden',
  'den-eikenboom-loenen',
  'batavia-1894-wormer',
  'paviljoen-salt-terherne',
  'stadsjochies-utrecht',
  'bistrobar-berlin-nijmegen',
  'hemel-nijmegen',
  'lake-house-rotterdam-bergschenhoek',
  'bistro-hanninkshof-enschede',
  'blauw-utrecht',
  'jackies-deventer',
  'roast-leeuwarden',
  'republiek-bloemendaal-overveen',
  'manna-nijmegen',
  'utrecht',
  'moon-amsterdam',
  'librije-zwolle',
  'ruiterhuys-castricum',
  'fifth-nre-eindhoven',
  'rietschans-haren',
  'ohana-beach-zandvoort',
  'hemel-aarde-utrecht',
  'paal6-julianadorp',
  'krelis-uitgeest',
  'wils-amsterdam',
  'herberg-brabantse-kluis-aarle-rixtel',
  'campman-renkum',
  'diverso-nederweert',
  'klein-hartenstein-oosterbeek',
  'vito-alkmaar',
  'felice-ommen',
  'bij-anton-kaatsheuvel',
  'lime-malden',
  'bam-boa-amsterdam',
  'keuken-van-arragon-fluitenberg',
  'wiesen-eindhoven',
  'strandpaviljoen-zeezicht-castricum',
  'harper-den-haag',
  'groenland-driebergen-rijsenburg',
  'parkheuvel-rotterdam',
  'amuse-t-harde',
  'spetters-breskens',
  'tutto-pepe-baarn',
  'apicius-castricum',
  'fortvier-arnhem',
  'wittern-veghel',
  'branding-beach-club-noordwijk-aan-zee',
  'hotel-merlet-schoorl',
  'alexander-beach-club-noordwijk',
  'zalmhuis-rotterdam-capelle-aan-den-ijssel',
  '7evenden-hemel-s-hertogenbosch',
  'black-smoke-rotterdam',
  'vlindertuin-zuidlaren',
  'jules-amsterdam',
  'gerecht-roermond',
  'narline-zuidwolde',
  'mrs-robinson-beek',
  'barbu-s-hertogenbosch',
  'sebastian-amsterdam',
  'fortezza-hellevoetsluis',
  'miri-mary-amsterdam',
  'goesting-utrecht',
  'vier-seizoenen-lisse',
  'burgemeester-linschoten',
  'aan-zweth-schipluiden',
  'nevel-s-hertogenbosch',
  'graham-s-kitchen-amsterdam',
  'kompas-loosdrecht-oud-loosdrecht',
  'brodshoes-rijssen',
  'drink-eetlokaal-proefverlof-leeuwarden',
  'bavette-maasland',
  'lovano-kitchen-bar-veldhoven',
  't-swaentje-s-graveland',
  'o-o-sint-willebrord',
  'cafe-caron-amsterdam',
  'le-bon-vivant-maastricht',
  'amarone-rotterdam',
  'cafe-maurits-amsterdam',
  'onder-linden-sneek',
  'silver-wine-dine-lelystad',
  'versaen-ravenstein',
  'mooij-alkmaar',
  'bistro-twaalf-14-ede',
  'balijepark-utrecht',
  'loef-lij-woerden',
  'kenneh-amsterdam',
  'restobar-harvey-rijswijk',
  'stiel-schagen',
  'celine-nieuwegein',
  'bar-seb-the-hague',
  'havenrijk-uitgeest',
  'dok-zwijndrecht',
  'te-koop-in-tilburg',
  'mira-nijmegen',
  'prik-proost-leimuiden',
  'mezger-domburg',
  'bistrobar-beaune-rozendaal',
  'goud-rotterdam',
  'arles-amsterdam',
  'gastronomia-villani-the-hague',
  'cafe-nieuw-amsterdam',
  'nazka-amsterdam',
  'visaandeschelde-amsterdam',
  'lage-vuursche',
  'johannes-amsterdam',
  'ruif-deel-rheden',
  't-anker-kolhorn',
  'old-dutch-rotterdam-amsterdam',
  'pakhoes-maastricht',
  'bar-prachtig-rotterdam',
  'sandcbar-katwijk',
  'noon-maastricht',
  'beejekurf-venray',
  'watertoren-utrecht',
  'amber-garden-amstelveen',
  'uitspanning-nadorst-oosterblokker',
  'fort-noxx-hoofddorp',
  'salmuera-amsterdam',
  'bistrotel-t-amsterdammertje-nieuwersluis',
  'vermeer-amsterdam',
  'blueblood-the-hague',
  'pompstation-amsterdam',
  'in-achtertuin-oosterhout',
  'oriental-city-amsterdam',
  'paviljoen-flonk-finsterwolde',
  'strand-katwijk-aan-zee',
  'tuin-van-vier-windstreken-rotterdam',
  'tara-sittard',
  'kreta-palace-sittard',
  'steakhouse-el-toro-echt',
  'hof-van-herstal-echt',
  'bekkers-marie-roggel',
  'brasserie-knaag-co-ohe-en-laak',
  'brasserie-wijngaard-thorn',
  'da-vinci-maasbracht',
  'drie-cronen-thorn',
  'hofferkeukens-wine-dine-thorn',
  'porto-maurizio-heythuysen',
  'sluiszicht-maasbracht',
  'boschmolenplas-heel',
  'herberg-stadt-stevenswaert-stevensweert',
  'la-diligence-herkenbosch',
  'lef-reuver',
  'maaszicht-swalmen',
  'p-grevenbicht',
  'pont-wessem',
  'red-heythuysen',
  'rura-roermond',
  'aruna-cuisine-roermond',
  'le-pichet-roermond',
  'nodi-roermond',
  'do-roermond',
  'gelegenheid-roermond',
  'one-roermond',
  'bistro-bar-blend-roermond',
  'bistro-luux-weert',
  'bistro-manana-weert',
  'bistro-umbelder-weert',
  'brasserie-d-oude-markt-weert',
  'hof-van-keent-weert',
  'oh30-weert',
  'nieuw-vosseven-stramproy',
  'huyskamer-daatjeshoeve-nederweert',
  'da-kepello-panningen',
  'e11f-panningen',
  'trattoria-valentino-panningen',
  'vaers-kessel',
  'maes21-baarlo',
  'blvd-venlo',
  'brasserie-basiliek-venlo',
  'kwartelenmarkt-11-op-3-venlo',
  'chez-l-hetre-venlo',
  'restobar-sin-venlo',
  'sjef-arcen',
  'brasserie-lus-linne',
  'gastendonk-horst',
  'la-rondine-horst',
  'grieks-olympia-horst',
  'liesbeth-s-grand-cafe-horst',
  'herberg-morgenstond-griendtsveen',
  'beej-toen-grubbenvorst',
  'stad-venray',
  'gastrobar-tof-venray',
  'bistrobar-roos-venray',
  'samen-wijn-bistrobar-venray',
  'mio-mucho-well',
  'poort-van-loon-vierlingsbeek',
  'bij-koos-ottersum',
  'loopplank-middelaar',
  'herberg-t-zwaantje-mook',
  'mare-plasmolen',
  'villa-grano-plasmolen',
  'griek-xl-plasmolen',
  'perron-18-roermond',
  'loef-bistrobar-venlo',
  'bout-soerendonk',
  'brasserie-gezellig-leende',
  'boschwachter-heeze',
  'bij-guus-someren',
  'aramis-someren',
  'mythos-grieks-someren',
  'op-hete-kolen-deurne',
  'in-heerlyckheid-deurne',
  'os-mundos-deurne',
  'floor-s-helmond',
  'bij-vrienden-helmond',
  'brasserie-buiten-helmond',
  'bistro-margaux-helmond',
  'smaek-geldrop',
  'sicilia-geldrop',
  'uchi-geldrop',
  'piazza-italia-geldrop',
  'bouchot-nuenen',
  'olijf-nuenen',
  'watermolen-van-opwetten-nuenen',
  'sereh-nuenen',
  'gem-gemert',
  'brasserie-keizer-gemert',
  'spoon-cuijk',
  'eetbar-kiem-cuijk',
  'eeterij-uniek-beek-en-donk',
  'puur-beek-en-donk',
  'hommel-beek-en-donk',
  'skal-grave',
  'ovum-grave',
  'tos-weert',
  'babette-gastrobar-nederweert',
  'elia-nederweert',
  'ayenda-echt',
  'kasteeltje-hattem-roermond',
  'florynuden',
  'stoked-uden',
  'jambon-uden',
  'switchuden',
  'brasseriedebaron-uden',
  'sillyfox-veghel',
  'restaurantoak-oss',
  'la-colline-oss',
  'bistrolouis-oss',
  'odille-sint-oedenrode',
  'le-verre-schijndel',
  'restaurantsuus-best',
  'grandcafedebankbest',
  'oakwoodgrill-veldhoven',
  'leemerhoef-waalre',
  'treeswijkhoeve-waalre',
  'meesterkeeman-waalre',
  'jantjeopdestatie-valkenswaard',
  'buongusto-bergeijk',
  'gildehuis-eersel',
  'restaurantyaya-eersel',
  'promessa-eersel',
  'lafleurie-oirschot',
  'hoeve1827-oirschot',
  'jacobvanbijstervelt-oirschot',
  'brasseriewolters-heesch',
  'bochica-reusel',
  'nieuwe-erven-reusel',
  'restaurantdewekker-reusel',
  'bijstan-goirle',
  'divino-hapert-bladel',
  'vessumsehoeve-hapert',
  'ratatouillehoogeloon-hapert',
  'restaurantvandeijck-westerhoven',
  'indebrouwerij-diessen',
  'bistro1614-diessen',
  'deheerenvanbergendal-groesbeek',
  'portier-nijmegen-malden',
  'parelsvananna-wijchen',
  'lievesophie-wijchen',
  'detydwijchen',
  'restaurantsamen-wijchen',
  'tantekoosje-berg-en-dal',
  'restaurantgroenewoud-berg-en-dal',
  'bistrodebolle-druten',
  'meraqi-druten',
  'rijnzicht-millingen-aan-de-rijn',
  'brassaandemaas-ravenstein',
  '14tien-ravenstein',
  'brassnijmegen-ravenstein',
  'restauranttitus-megen',
  'boompjes-overloon',
  'etenbijfret-s-hertogenbosch',
  'gastrobar6-s-hertogenbosch',
  'christoffel-s-hertogenbosch',
  'barzza-s-hertogenbosch',
  'ffswanjee-s-hertogenbosch',
  'ce-denbosch-s-hertogenbosch',
  'brasseriebobenco-s-hertogenbosch',
  's-more-s-hertogenbosch',
  'nz-seafoodbar-s-hertogenbosch',
  'bistrotantepietje-s-hertogenbosch',
  'cote-s-hertogenbosch',
  'restaurantcitrus-s-hertogenbosch',
  'hetviswijf-s-hertogenbosch',
  'amicivicini-s-hertogenbosch',
  'viavia-restobar-s-hertogenbosch',
  'misverstant-vught',
  'restaurantkaiseki-vught',
  'restobar-saluut-vught',
  'bij-isabelle-vught',
  'mae-vught',
  'brasserie155-vught',
  'flores-nijmegen',
  'nacional-nijmegen',
  'denieuwewinkel-nijmegen',
  'lumenijmegen',
  'restaurantwitlof-nijmegen',
  'thebiteclub-nijmegen',
  'restaurantvesters-nijmegen',
  'rexnijmegen',
  'bistrobarbankoh-nijmegen',
  'labelleexcuse-nijmegen',
  'doyy-eindhoven',
  'bistrosophie-eindhoven',
  'brasserierita-eindhoven',
  'restaurantwelp-eindhoven',
  'lecozy-eindhoven',
  'lemirai-tilburg',
  'nomadas-gastrobar-tilburg',
  'lebistro-tilburg',
  'houtloods-tilburg',
  'restaurantrak-tilburg',
  'restaurantgiardino-tilburg',
  'villa-la-vida-tilburg',
  'brasseriepastis-rosmalen',
  'restaurantbijbourgondisch-rosmalen',
  'eeterijdedungensebrug-sint-michielsgestel',
  'bbqrestaurantsmook-vorstenbosch',
  'depastoriezeeland',
  'brasserie-dezeester-zeeland',
  'brasserieomejan-haaren',
  'sudoisterwijk',
  'olistarestobar-oisterwijk',
  'restaurantsamenoisterwijk',
  'hermitage-oisterwijk',
  'secetendrinken-oisterwijk',
  'bistrotc-oisterwijk',
  'speijck-oisterwijk',
  'sintpetrus-hilvarenbeek',
  'roots-foodbar-hilvarenbeek',
  // restaurants:end
]);
const LEAD_SLUG = /^\/v\/(?:media\/)?([a-z0-9-]+?)(?:-(?:site\.jpg|loom\.mp4|loom\.jpg|thumb\.jpg)|\.html)?$/;

function offline(url) {
  if (!LEADS_OFFLINE || !/^\/[va](\/|$)/.test(url.pathname) || STILL_ONLINE.test(url.pathname)) return null;
  const lead = url.pathname.match(LEAD_SLUG);
  if (lead && RESTAURANT_ONLINE.has(lead[1])) return null;
  return new Response(OFFLINE_HTML, {
    status: 410,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });
}

export default function middleware(request, context) {
  const url = new URL(request.url);
  const gone = offline(url);
  if (gone) return gone;
  if (request.method !== 'GET') return;
  const h = request.headers;
  if (url.pathname === '/notities') {
    const id = url.searchParams.get('p') || '';
    if (PAGE_ID.test(id) && PREVIEW_BOTS.test(h.get('user-agent') || '')) return notesPreview(url, id);
    return;
  }
  if (url.pathname === '/welkomsformulier') {
    const id = url.searchParams.get('bekijk') || '';
    if (UUID.test(id) && PREVIEW_BOTS.test(h.get('user-agent') || '')) return onboardingPreview(url, id);
    return;
  }
  const clientIp = (h.get('x-forwarded-for') || '').split(',')[0].trim();
  if (url.searchParams.get('me') === '1' && /^\/[va]\/[a-z0-9-]+$/.test(url.pathname)) {
    post(context, { type: 'owner', ip: clientIp });
    return;
  }
  const m = url.pathname.match(/^\/v\/media\/([a-z0-9-]{1,80})-thumb\.jpg$/);
  if (!m) return;
  const ref = h.get('referer') || '';
  if (h.get('sec-fetch-site') === 'same-origin' || /socialwave-agency\.nl|vercel\.app|localhost/.test(ref)) return;
  const ua = h.get('user-agent') || '';
  if (PREVIEW_BOTS.test(ua)) return;
  post(context, { slug: m[1], type: 'mail_open', ua: ua.slice(0, 300), ip: clientIp });
}
