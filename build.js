// Builds the per-page copies of index.html for GitHub Pages (tricitiesvolunteer.ca/find, /coquitlam, /age-14 ...).
// Each copy gets its own title, description, canonical address and structured data, and the listings for
// that page written into the HTML, so search engines can read them without running the page's script.
// Run with:  node build.js   (or ./build.sh). Run after every change to index.html or translations.js.
const fs = require("fs");
const SITE = "https://tricitiesvolunteer.ca";
// The translations.js link carries a short code made from its contents. When the text changes the code changes,
// so browsers fetch the new file instead of using an old saved copy with the new page.
const ver = require("crypto").createHash("md5").update(fs.readFileSync(__dirname + "/translations.js")).digest("hex").slice(0, 8);
const src = fs.readFileSync(__dirname + "/index.html", "utf8").replace(/<script src="translations\.js[^"]*">/, `<script src="translations.js?v=${ver}">`);
global.window = {}; eval(fs.readFileSync(__dirname + "/translations.js", "utf8") + ";global.I18N=I18N");
const EN = I18N.en;
const base = src.replace(/<!-- faq-data -->[\s\S]*?<!-- \/faq-data -->\n?/, "");   // the FAQ data belongs to the home page only

const a = src.indexOf("const LISTINGS = ["), b = src.indexOf("\n];", a);
const LISTINGS = eval(src.slice(a + 17, b + 3));
const t0 = src.indexOf("const PAGE_TITLES = {"), t1 = src.indexOf("\n};", t0);
const PAGE_TITLES = eval("(" + src.slice(t0 + 20, t1 + 2) + ")");
const TRI = ["Coquitlam", "Port Coquitlam", "Port Moody", "Anmore / Belcarra", "Tri-Cities wide"];
const tri = LISTINGS.filter(l => TRI.includes(l.city));
const beyond = LISTINGS.filter(l => !TRI.includes(l.city));
const inCity = c => tri.filter(l => l.city === c || l.city === "Tri-Cities wide");
const forAge = n => tri.filter(l => !l.minAge || l.minAge <= n);

const esc = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = x => String(x).replace(/<[^>]+>/g, "");
const STATUS = { open: "Accepting volunteers", seasonal: "Seasonal", paused: "Paused" };
const cards = list => `<ul class="seo-list">` + list.map(l =>
  `<li><h3>${esc(l.title)}</h3><p><b>${esc(l.org)}</b> · ${esc(l.city)} · ${esc(l.who)} · ${STATUS[l.status] || ""}</p>` +
  `<p>${esc(l.desc)}</p>${l.when ? `<p>${esc(l.when)}</p>` : ""}<p>${esc(l.how)} <a href="${esc(l.url)}" rel="noopener">Official page</a></p></li>`).join("") + `</ul>`;
const itemList = (name, list, path) => ({
  "@context": "https://schema.org", "@type": "ItemList", name, url: SITE + path, numberOfItems: list.length,
  itemListElement: list.map((l, i) => ({ "@type": "ListItem", position: i + 1, name: `${l.title} – ${l.org}`, url: l.url }))
});
const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [1, 2, 3, 4, 5, 6].map(i => ({
  "@type": "Question", name: EN["faq.q" + i], acceptedAnswer: { "@type": "Answer", text: strip(EN["faq.a" + i]) } })) };

function page(slug, o) {
  let h = base;
  const set = (re, val) => {
    const ok = typeof re === "string" ? h.includes(re) : re.test(h);
    if (!ok) throw new Error(slug + ": " + re);
    h = h.replace(re, val);
  };
  if (o.title) {
    set(/<title>[^<]*<\/title>/, `<title>${esc(o.title)}</title>`);
    set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(o.title)}">`);
    set(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(o.title)}">`);
  }
  if (o.desc) {
    set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(o.desc)}">`);
    set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(o.desc)}">`);
    set(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(o.desc)}">`);
  }
  const url = SITE + (slug === "index" ? "/" : "/" + slug);
  if (slug === "404") {
    h = h.replace(/<link rel="canonical"[^>]*>\n?/, "").replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"');
  } else {
    set(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
    set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  }
  if (o.h) set(/<h1 id="h-find" data-i="find.h">[^<]*<\/h1>/, `<h1 id="h-find" data-i="find.h">${esc(o.h)}</h1>`);
  if (o.sub) set(/<p id="findSub" data-i="find.sub">[^<]*<\/p>/, `<p id="findSub" data-i="find.sub">${esc(o.sub)}</p>`);
  if (o.list) set('<div class="grid" id="list"></div>', `<div class="grid" id="list">${cards(o.list)}</div>`);
  if (o.beyond) set('<div id="beyondList"></div>', `<div id="beyondList">${cards(o.beyond)}</div>`);
  if (o.ld) set("</head>", o.ld.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>\n`).join("") + "</head>");
  fs.writeFileSync(__dirname + "/" + slug + ".html", h);
  return slug;
}

const N = tri.length, built = [];
// The home page is index.html itself, which GitHub Pages serves as it is,
// so the FAQ structured data is written into index.html between two markers.
let home = base;
home = home.replace("</head>", `<!-- faq-data --><script type="application/ld+json">${JSON.stringify(faq)}</script><!-- /faq-data -->\n</head>`);
fs.writeFileSync(__dirname + "/index.html", home);

built.push(page("find", {
  title: PAGE_TITLES.find,
  desc: `${N} youth volunteer opportunities in the Tri-Cities, filtered by age, city and interest. Made by a local student.`,
  list: tri, ld: [itemList("Teen volunteer opportunities in the Tri-Cities", tri, "/find")] }));
for (const [slug, c] of [["coquitlam", "Coquitlam"], ["port-coquitlam", "Port Coquitlam"], ["port-moody", "Port Moody"]]) {
  const L = inCity(c);
  built.push(page(slug, {
    title: PAGE_TITLES.city(c),
    desc: `${L.length} youth volunteer opportunities for teens in ${c}, BC, from city programs, libraries and nonprofits. Made by a local student.`,
    h: EN["city.h"].replace("{c}", c), sub: EN["city.p"].replace("{c}", c).replace("{n}", L.length),
    list: L, ld: [itemList(`Teen volunteer opportunities in ${c}`, L, "/" + slug)] }));
}
for (const n of [12, 13, 14, 15, 16]) {
  const sure = tri.filter(l => l.any || (l.minAge && l.minAge <= n));
  const L = n === 12 ? [...sure, ...forAge(n).filter(l => !sure.includes(l))] : forAge(n);   // for 12, places that say yes come first
  built.push(page("age-" + n, {
    title: PAGE_TITLES.age(n),
    desc: n === 12 ? `Where a 12-year-old can volunteer in Coquitlam, Port Coquitlam and Port Moody: ${sure.length} places that say yes, more you can ask about, and what opens up at 13.` : `${L.length} places a ${n}-year-old can volunteer in Coquitlam, Port Coquitlam and Port Moody: libraries, city programs, arts centres, animal shelters and more.`,
    h: EN["age.h"].replace("{a}", n), sub: n === 12 ? EN["age.p12"].replace("{n}", sure.length).replace("{m}", tri.filter(l => l.minAge === 13).length) : EN["age.p"].replace("{a}", n).replace("{n}", L.length),
    list: L, ld: [itemList(`Volunteer opportunities for ${n}-year-olds in the Tri-Cities`, L, "/age-" + n)] }));
}
built.push(page("beyond", {
  title: PAGE_TITLES.beyond,
  desc: `${beyond.length} youth volunteer opportunities a short trip from the Tri-Cities, in Burnaby, Vancouver, New Westminster and across Metro Vancouver.`,
  beyond, ld: [itemList("Teen volunteer opportunities near the Tri-Cities", beyond, "/beyond")] }));
built.push(page("future", {
  title: PAGE_TITLES.future,
  desc: "Pick a career you're curious about and see Tri-Cities volunteer roles that build experience for it, from engineering and health care to law, teaching and the arts." }));
built.push(page("guide", {
  title: PAGE_TITLES.guide,
  desc: "First time volunteering? How to find a spot, apply, get a criminal record check and log your hours, for teens in Coquitlam, Port Coquitlam and Port Moody." }));
built.push(page("hours", {
  title: PAGE_TITLES.hours,
  desc: "A free volunteer hours log for high school students. Add your shifts, see your total and print a sheet for your supervisor to sign. No account needed." }));
built.push(page("404", {}));

// Sitemap: every page the site has
const today = new Date().toISOString().slice(0, 10);
const pr = { "": "1.0", find: "0.9" };
const urls = ["", ...built.filter(x => x !== "404")];
fs.writeFileSync(__dirname + "/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}/${u}</loc><lastmod>${today}</lastmod><priority>${pr[u] || "0.8"}</priority></url>`).join("\n")}
</urlset>
`);
console.log("built:", built.join(", "), "| sitemap:", urls.length, "pages");
