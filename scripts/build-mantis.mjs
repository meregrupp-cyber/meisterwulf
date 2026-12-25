// Ehitab kung fu lehe kolm keeleversiooni ühest allikast:
//   content/kungfu/leht.html  ->  et/mantis/index.html, en/mantis/index.html, zh/mantis/index.html
//
//   node scripts/build-mantis.mjs            ehitab
//   node scripts/build-mantis.mjs --check    ei kirjuta; veateade, kui väljund ei vasta allikale
//
// Allika reeglid: data-l="et|en|zh" (element ainult selles keeles), atribuut:et / :en / :zh
// (atribuut keele järgi), {{v:/fail}} (versiooninumber = faili SHA-1 esimesed 8 märki).
// Lisapakette pole vaja.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = "content/kungfu/leht.html";
const SITE = "https://meisterwulf.com";
const LANGS = ["et", "en", "zh"];
const HREFLANG = { et: "et", en: "en", zh: "zh-Hans" };
const VAIKIMISI = "en";                                   // x-default
const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s"'=<>\/]+(?:="[^"]*")?)*)\s*(\/?)>/g;
const ATTR = /([^\s"'=<>\/]+)(?:="([^"]*)")?/g;
const HANZI = /《?[\u3400-\u9fff]+(?:[ ·、（）《》]*[\u3400-\u9fff]+)*[》）]?/g;

const url = (l) => `${SITE}/${l}/mantis/`;
const fail = (msg) => { throw new Error(msg); };

const versions = {};
function versioned(path) {
  const file = join(ROOT, path);
  if (!existsSync(file)) fail(`puudub fail ${path}`);
  versions[path] ??= createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 8);
  return `${path}?v=${versions[path]}`;
}

/* atribuudid antud keeles; kõik kolm keelt peavad olemas olema */
function attrs(raw, lang, where) {
  const out = [], byLang = {};
  for (const [, name, value] of raw.matchAll(ATTR)) {
    const m = name.match(/^(.+):(et|en|zh)$/);
    if (!m) { out.push([name, value]); continue; }
    if (!byLang[m[1]]) { byLang[m[1]] = {}; out.push([m[1], byLang[m[1]]]); }
    byLang[m[1]][m[2]] = value;
  }
  return out.map(([name, value]) => {
    if (value === null || typeof value !== "object") return [name, value];
    for (const l of LANGS) if (value[l] === undefined) fail(`${where}: ${name}:${l} puudub`);
    return [name, value[lang]];
  });
}

function render(source, lang) {
  const stack = [{ tag: "#root", count: { et: 0, en: 0, zh: 0 } }];
  let out = "", dropped = 0, last = 0;
  const top = () => stack[stack.length - 1];
  const text = (s) => {
    if (dropped) return;
    const inZh = lang === "zh" || stack.some((e) => e.zh) || stack.some((e) => e.tag === "title" || e.tag === "script");
    out += inZh ? s : s.replace(HANZI, (h) => {          // hiina märgid: õige kiri ja hääldus ekraanilugejale
      if (h.endsWith("）") && !h.includes("（")) return `<span lang="zh-Hans">${h.slice(0, -1)}</span>）`;
      return `<span lang="zh-Hans">${h}</span>`;
    });
  };
  const close = (el) => {
    const { et, en, zh } = el.count;
    if (et !== en || en !== zh) fail(`<${el.tag}> (rida ${el.line}): tõlkeid on et ${et}, en ${en}, zh ${zh}`);
  };
  for (const m of source.matchAll(TAG)) {
    text(source.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[0].startsWith("<!--")) continue;
    const [, end, tag, raw, self] = m;
    const line = source.slice(0, m.index).split("\n").length;
    if (end) {
      const el = stack.pop();
      if (el.tag !== tag) fail(`rida ${line}: </${tag}> ei sulge elementi <${el.tag}> (rida ${el.line})`);
      close(el);
      if (el.mode === "drop") dropped--;
      else if (!dropped && el.mode === "keep") out += m[0];
      continue;
    }
    const a = attrs(raw, lang, `rida ${line}`);
    const get = (n) => a.find((x) => x[0] === n)?.[1];
    const l = get("data-l");
    if (l !== undefined) {
      if (!LANGS.includes(l)) fail(`rida ${line}: data-l="${l}"`);
      top().count[l]++;
    }
    const isVoid = VOID.has(tag) || self;
    let mode = "keep";
    if ((l !== undefined && l !== lang) || a.some((x) => x[0] === "data-allikas")) mode = "drop";
    else if (l !== undefined && tag === "span" && a.length === 1) mode = "unwrap";
    if (!isVoid) {
      stack.push({ tag, mode, line, zh: /^zh/.test(get("lang") || ""), count: { et: 0, en: 0, zh: 0 } });
      if (mode === "drop") dropped++;
    }
    if (dropped || mode !== "keep") continue;
    const list = a.filter((x) => x[0] !== "data-l");
    if (get("data-lang-link") === lang) list.push(["aria-current", "page"], ["class", "is-active"]);
    out += `<${tag}${list.map(([n, v]) => (v === undefined ? ` ${n}` : ` ${n}="${v}"`)).join("")}${self ? "/" : ""}>`;
  }
  text(source.slice(last));
  if (stack.length !== 1) fail(`sulgemata <${top().tag}> (rida ${top().line})`);
  close(stack[0]);
  return out;
}

function jsonld(html, lang) {
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  const name = html.match(/<h1>(.*?)<\/h1>/s)[1].replace(/<[^>]+>/g, "");
  const description = html.match(/<meta name="description" content="([^"]*)"/)[1];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url(lang), url: url(lang), name: title, description, inLanguage: HREFLANG[lang], mainEntity: { "@id": `${url(lang)}#teenus` } },
      { "@type": "Service", "@id": `${url(lang)}#teenus`, name, description, url: url(lang),
        areaServed: { "@type": "Place", name: { et: "Veskimöldre, Alliku küla, Saue vald, Eesti", en: "Veskimöldre, Alliku village, Saue Parish, Estonia", zh: "爱沙尼亚 Saue 区 Alliku 村 Veskimöldre" }[lang] } },
    ],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

function build(lang, source) {
  let html = render(source, lang)
    .replaceAll("{{lang}}", lang)
    .replaceAll("{{url}}", url(lang))
    .replace("{{hreflang}}", [...LANGS.map((l) => [HREFLANG[l], l]), ["x-default", VAIKIMISI]]
      .map(([h, l]) => `<link rel="alternate" hreflang="${h}" href="${url(l)}">`).join("\n"))
    .replace(/\{\{v:([^}]+)\}\}/g, (_, p) => versioned(p));
  html = html.replace("{{jsonld}}", () => jsonld(html, lang));
  html = html.replace("<!doctype html>", `<!doctype html>\n<!-- Ehitatud failist ${SRC} (scripts/build-mantis.mjs). Ära muuda siin. -->`)
    .replace(/\n{3,}/g, "\n\n").replace(/[ \t]+$/gm, "");
  check(html, lang);
  return html;
}

/* vead, mis muidu jõuaksid avaliku leheni */
function check(html, lang) {
  const err = [];
  const one = (re, what) => { const n = (html.match(re) || []).length; if (n !== 1) err.push(`${what}: ${n} tk`); };
  one(/<h1[ >]/g, "h1"); one(/<title>/g, "title"); one(/rel="canonical"/g, "canonical"); one(/<main[ >]/g, "main");
  if (/\{\{|data-l=|:(et|en|zh)="/.test(html)) err.push("väljundis on allika märgendeid");
  if (/href="#?"/.test(html)) err.push('tühi link (href="#")');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) if (ids.indexOf(id) !== ids.lastIndexOf(id)) err.push(`korduv id ${id}`);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(id)) err.push(`ankrut #${id} ei ole`);
  for (const [, p] of html.matchAll(/(?:src|href)="(\/[^"?#]*)/g)) {
    const file = join(ROOT, p.endsWith("/") ? `${p}index.html` : p);
    if (!existsSync(file) && !/^\/(et|en|zh)\/mantis\/$/.test(p)) err.push(`puudub ${p}`);
  }
  for (const m of html.matchAll(/<img [^>]*>/g)) if (!/ alt="/.test(m[0])) err.push(`pildil pole alt-teksti: ${m[0].slice(0, 80)}`);
  if (err.length) fail(`${lang}: ${[...new Set(err)].join("; ")}`);
}

const source = readFileSync(join(ROOT, SRC), "utf8");
const checkOnly = process.argv.includes("--check");
let stale = 0;
for (const lang of LANGS) {
  const file = `${lang}/mantis/index.html`, path = join(ROOT, file), html = build(lang, source);
  const same = existsSync(path) && readFileSync(path, "utf8") === html;
  if (checkOnly) { if (!same) stale++; console.log(`${same ? "korras " : "VANANENUD"} ${file}`); continue; }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
  console.log(`${same ? "muutuseta" : "kirjutatud"} ${file} (${(html.length / 1024).toFixed(0)} KB)`);
}
if (stale) process.exit(1);
