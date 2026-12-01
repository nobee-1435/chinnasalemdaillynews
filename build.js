// node build.js  ->  data/*.json -> public/ (static site)
const fs = require('fs'), path = require('path');
const R = __dirname, P = path.join(R, 'public');
const rd = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const site = rd('data/site.json'), rates = rd('data/rates.json');
const news = rd('data/news.json').sort((a, b) => new Date(b.date) - new Date(a.date));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const w = (f, c) => { const p = path.join(P, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c); };
const fmt = d => new Date(d).toLocaleDateString('ta-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const inr = n => '₹' + Number(n).toLocaleString('en-IN');

const CATS = { local: 'உள்ளூர்', tamilnadu: 'தமிழ்நாடு', sports: 'விளையாட்டு', trending: 'டிரெண்டிங்', stores: 'கடைகள்' };
const NAV = [['/', 'முகப்பு'], ...Object.entries(CATS).map(([k, v]) => ['/category/' + k + '/', v]),
  ['/gold-silver-rate/', 'தங்கம் வெள்ளி விலை'], ['/chinnasalem-weather/', 'வானிலை']];

const ad = () => site.adsenseClient
  ? `<ins class="adsbygoogle" style="display:block" data-ad-client="${site.adsenseClient}" data-ad-slot="${site.adSlot}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script>`
  : '<div class="ad">Ad space</div>';

function layout(o, body) {
  const url = site.url + o.path, img = site.url + (o.image || '/images/default.svg');
  return `<!DOCTYPE html><html lang="ta"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${o.article ? 'article' : 'website'}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:image" content="${img}"><meta property="og:url" content="${url}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/css/style.css">
${site.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}" crossorigin="anonymous"></script>` : ''}
${o.schema ? `<script type="application/ld+json">${JSON.stringify(o.schema)}</script>` : ''}
</head><body><header><div class="wrap"><div class="top"><a class="logo" href="/">${site.tamilName}<small>${site.tagline}</small></a><button id="menuBtn" aria-label="menu">☰</button></div>
<nav id="nav">${NAV.map(n => `<a href="${n[0]}">${n[1]}</a>`).join('')}</nav>
<div class="search"><input id="q" placeholder="செய்திகளைத் தேடுக..."><div id="results"></div></div></div></header>
<main class="wrap">${body}</main>
<footer><div class="wrap"><p><a href="/about/">எங்களை பற்றி</a><a href="/contact/">தொடர்பு</a><a href="/privacy-policy/">Privacy Policy</a><a href="/disclaimer/">Disclaimer</a></p><p>© ${new Date().getFullYear()} ${site.name}</p></div></footer>
<script src="/js/main.js" defer></script></body></html>`;
}

const card = n => `<a class="card" href="/news/${n.slug}.html"><img src="${n.image}" alt="${esc(n.title)}" loading="lazy"><div><span class="tag">${CATS[n.category] || ''}</span><h3>${esc(n.title)}</h3><span class="meta">${fmt(n.date)}</span></div></a>`;
const goldBox = () => `<div class="box"><h3>💰 இன்றைய தங்கம் விலை (${rates.city})</h3><table>
<tr><td>22K 1 கிராம்</td><td>${inr(rates.gold22.gram)}</td></tr><tr><td>22K 1 சவரன்</td><td>${inr(rates.gold22.sovereign)}</td></tr>
<tr><td>வெள்ளி 1 கிராம்</td><td>${inr(rates.silver.gram)}</td></tr></table><a href="/gold-silver-rate/">முழு விலை பட்டியல் →</a></div>`;
const weatherBox = full => `<div class="box" data-weather="${full ? 'full' : 'mini'}" data-lat="${site.lat}" data-lon="${site.lon}">வானிலை ஏற்றப்படுகிறது...</div>`;

fs.rmSync(P, { recursive: true, force: true });
fs.cpSync(path.join(R, 'src/css'), path.join(P, 'css'), { recursive: true });
fs.cpSync(path.join(R, 'src/js'), path.join(P, 'js'), { recursive: true });
fs.cpSync(path.join(R, 'src/images'), path.join(P, 'images'), { recursive: true });
if (fs.existsSync(path.join(R, 'src/uploads'))) fs.cpSync(path.join(R, 'src/uploads'), path.join(P, 'uploads'), { recursive: true });

// Home
w('index.html', layout({ path: '/', title: `${site.tamilName} | ${site.name} - இன்றைய செய்திகள்`, desc: `${site.place} உள்ளூர் செய்திகள், விளையாட்டு, தங்கம் வெள்ளி விலை, வானிலை.` },
  `${ad()}<div class="widgets">${goldBox()}${weatherBox(false)}</div><h2>சமீபத்திய செய்திகள்</h2><div class="grid">${news.slice(0, 12).map(card).join('')}</div>${ad()}`));

// Articles
news.forEach(n => {
  const schema = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title, image: [site.url + n.image],
    datePublished: n.date, dateModified: n.modified || n.date, author: { '@type': 'Person', name: n.author || site.name },
    publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: site.url + '/images/default.svg' } },
    mainEntityOfPage: site.url + '/news/' + n.slug + '.html', contentLocation: { '@type': 'Place', name: site.place }, inLanguage: 'ta' };
  const paras = n.content.map((p, i) => `<p>${esc(p)}</p>${i === 0 ? ad() : ''}`).join('');
  const related = news.filter(x => x.category === n.category && x.slug !== n.slug).slice(0, 3);
  w(`news/${n.slug}.html`, layout({ path: `/news/${n.slug}.html`, title: `${n.title} | ${site.name}`, desc: n.summary, image: n.image, schema, article: true },
    `<article><span class="tag">${CATS[n.category] || ''}</span><h1>${esc(n.title)}</h1><p class="meta">${fmt(n.date)} | ${esc(n.author || site.name)} | ${site.place}</p><img src="${n.image}" alt="${esc(n.title)}">${paras}</article>${ad()}${related.length ? `<h2>தொடர்புடைய செய்திகள்</h2><div class="grid">${related.map(card).join('')}</div>` : ''}`));
});

// Categories
Object.entries(CATS).forEach(([k, v]) => {
  const list = news.filter(n => n.category === k);
  w(`category/${k}/index.html`, layout({ path: `/category/${k}/`, title: `${v} செய்திகள் | ${site.name}`, desc: `${v} பிரிவின் சமீபத்திய செய்திகள் - ${site.place}` },
    `<h1>${v} செய்திகள்</h1>${ad()}<div class="grid">${list.map(card).join('') || '<p>செய்திகள் விரைவில்...</p>'}</div>`));
});

// Gold / silver
const ch = c => `<span class="${c < 0 ? 'down' : c > 0 ? 'up' : ''}">${c > 0 ? '▲ +' : c < 0 ? '▼ ' : ''}${c}</span>`;
w('gold-silver-rate/index.html', layout({ path: '/gold-silver-rate/', title: `இன்றைய தங்கம் வெள்ளி விலை | Today Gold Silver Rate ${rates.city}`, desc: `இன்றைய தங்கம் விலை ${rates.city}: 22 காரட், 24 காரட், வெள்ளி விலை நிலவரம்.`,
  schema: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Today Gold Silver Rate', dateModified: rates.updated, inLanguage: 'ta' } },
  `<h1>இன்றைய தங்கம் வெள்ளி விலை - ${rates.city}</h1><p class="meta">புதுப்பிக்கப்பட்டது: ${fmt(rates.updated)}</p>${ad()}
<div class="box"><table><tr><th>வகை</th><th>1 கிராம்</th><th>1 சவரன் / 1 கிலோ</th><th>மாற்றம்</th></tr>
<tr><td>தங்கம் 22K</td><td>${inr(rates.gold22.gram)}</td><td>${inr(rates.gold22.sovereign)}</td><td>${ch(rates.gold22.change)}</td></tr>
<tr><td>தங்கம் 24K</td><td>${inr(rates.gold24.gram)}</td><td>${inr(rates.gold24.sovereign)}</td><td>${ch(rates.gold24.change)}</td></tr>
<tr><td>வெள்ளி</td><td>${inr(rates.silver.gram)}</td><td>${inr(rates.silver.kg)}</td><td>${ch(rates.silver.change)}</td></tr></table></div>
<p>இந்த விலைகள் தோராயமானவை. நகைக்கடையில் செய்கூலி, GST தனி.</p>${ad()}`));

// Weather
w('chinnasalem-weather/index.html', layout({ path: '/chinnasalem-weather/', title: `சின்னசேலம் வானிலை இன்று | Chinnasalem Weather`, desc: 'சின்னசேலம், கள்ளக்குறிச்சி இன்றைய வானிலை, மழை வாய்ப்பு, 5 நாள் முன்னறிவிப்பு.' },
  `<h1>சின்னசேலம் வானிலை</h1>${ad()}${weatherBox(true)}${ad()}`));

// Static pages
const sp = (slug, t, body) => w(`${slug}/index.html`, layout({ path: `/${slug}/`, title: `${t} | ${site.name}`, desc: t }, `<article><h1>${t}</h1>${body}</article>`));
sp('about', 'எங்களை பற்றி', `<p>${site.name} என்பது ${site.place} பகுதியின் உள்ளூர் செய்தி இணையதளம். சின்னசேலம், கள்ளக்குறிச்சி செய்திகள், விளையாட்டு, தங்கம் வெள்ளி விலை, வானிலை ஆகியவற்றை தினமும் வழங்குகிறோம்.</p>`);
sp('contact', 'தொடர்பு', `<p>Email: ${site.email}</p><p>Phone / WhatsApp: ${site.phone}</p><p>முகவரி: ${site.place}</p>`);
sp('privacy-policy', 'Privacy Policy', `<p>இந்த தளம் Google AdSense போன்ற மூன்றாம் தரப்பு விளம்பரங்களைப் பயன்படுத்தலாம். Cookies மூலம் விளம்பரங்கள் காட்டப்படலாம். Google-ன் விளம்பர அமைப்புகளை google.com/settings/ads இல் மாற்றலாம். தனிப்பட்ட தகவல்களை நாங்கள் விற்பதில்லை.</p>`);
sp('disclaimer', 'Disclaimer', `<p>இங்குள்ள தகவல்கள் பொது தகவலுக்காக மட்டுமே. தங்கம் வெள்ளி விலை தோராயமானது. வாங்கும் முன் கடையில் உறுதி செய்யவும்.</p>`);
w('404.html', layout({ path: '/404.html', title: 'பக்கம் இல்லை', desc: '404' }, '<article><h1>404 - பக்கம் கிடைக்கவில்லை</h1><a href="/">முகப்புக்குச் செல்க</a></article>'));

// SEO files
const urls = ['/', ...Object.keys(CATS).map(k => `/category/${k}/`), '/gold-silver-rate/', '/chinnasalem-weather/', '/about/', '/contact/', ...news.map(n => `/news/${n.slug}.html`)];
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join('')}</urlset>`);
const recent = news.filter(n => Date.now() - new Date(n.date) < 2 * 864e5);
w('news-sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${recent.map(n => `<url><loc>${site.url}/news/${n.slug}.html</loc><news:news><news:publication><news:name>${esc(site.name)}</news:name><news:language>ta</news:language></news:publication><news:publication_date>${n.date}</news:publication_date><news:title>${esc(n.title)}</news:title></news:news></url>`).join('')}</urlset>`);
w('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\nSitemap: ${site.url}/news-sitemap.xml\n`);
if (site.adsensePub) w('ads.txt', `google.com, ${site.adsensePub}, DIRECT, f08c47fec0942fa0\n`);
w('search-index.json', JSON.stringify(news.map(n => ({ t: n.title, u: `/news/${n.slug}.html`, k: (n.keywords || []).join(' ') }))));
fs.copyFileSync(path.join(R, 'data/rates.json'), path.join(P, 'rates.json'));
console.log(`Built ${news.length} articles, ${urls.length} URLs -> public/`);
