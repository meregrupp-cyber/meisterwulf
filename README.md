# meisterwulf.com

Staatiline sait domeenile **meisterwulf.com**: esileht ja kolm alalehte kolmes
keeles (eesti, inglise, hiina) ning e-raamatu „Raudvaal“ lugemisleht
(`/raudvaal/`, eesti keeles). Väliseid teeke ega fonte ei laadita; ainus
kolmanda osapoole sisu on kingsepa lehe YouTube'i video, mis laetakse alles
klõpsu peale.

**Majutus:** GitHub Pages · **DNS ja vahemälu:** Cloudflare
(sama seadistus nagu freedive.ee)

```
GitHub Pages            Cloudflare              külastaja
(serveerib faile)  <--  (proksib, vahemälu)  <--  meisterwulf.com
       ^
   see repo, haru juurkaustast
```

---

## Lehed

| Fail | Sisu |
|------|------|
| `index.html` | esileht — GIMP-i faili `temper.xcf` kompositsioon: taust, kolm keelesilti, kolm tervet fotokaarti, kiri kaartide all, Facebook |
| `shoemaker.html` | kingsepp (Kriuks): tekst, hind (alates 2500 €), protsess, video, galerii, kontakt |
| `et/mantis/`, `en/mantis/`, `zh/mantis/` | kung fu, igal keelel oma leht ja aadress. **Ehitatud failid, ära muuda käsitsi:** allikas on `content/kungfu/leht.html`, vt „Kung fu leht“ |
| `mantis.html` | kung fu lehe vana aadress: suunab `?lang=` või salvestatud valiku järgi õigele keelelehele (JavaScriptiga, parameetrid ja ankur jäävad alles), muidu näitab kolme keelelinki |
| `books.html` | raamatud: „Meister Wulf“ (eesti k, ilmub okt 2026), „Raudvaal“ (e-raamat, järg, ilmub järjejutuna; proloog avaneb nupust „Loe proloogi“, nupp „Loe veebis“ viib lugemislehele) ja 狼的印记 (hiina k) — tutvustus avaneb nupust „Loe raamatust“, näidis-PDF; „Lola ja Lohe päästesalk“ (Markus Saksatamm, näidis nupust, ostulink Apollosse) |
| `raudvaal/index.html` | „Raudvaal“ lugemisleht: sisukord osade kaupa, tasuta proloog ja I peatükk, koodiga avanevad tasulised peatükid, mullid (tõlge, seletus, pilt, heli) ikoonidega, sõnastik, lugemisjärg (vt „E-raamat „Raudvaal““) |
| `404.html` | vealehekülg |

### Esilehe loogika

Paigutus järgib GIMP-i lõuendit 2912 × 1632 px. Kaks gruppi (sildid ja fotod)
on lõuendi koordinaatides protsentidena, tükid gruppide sees samuti — nii
püsivad siltide ülekatted (tere parem serv hello all) igal ekraanil õiged.
Kolm fotokaarti on terved ega kata üksteist. Püstisel ekraanil laotakse kaks
gruppi üksteise alla ja taust katab ekraani.

| Olek | Mis juhtub |
|------|------------|
| esmakülastus | inglise keel vaikimisi, kõik suured sildid 100%; vihje „Vali keel“ paremal üleval; fotod passiivsed (klõps paneb sildid korraks vilkuma) |
| keel valitud | valitud silt vilgub õrnalt 5×, jääb 100%; teised tuhmuvad 30% peale; vihje paremal üleval kaob; logo alla ilmub „Tagasi esilehele“ valitud keeles; fotod hakkavad laines helendama ja on klikitavad, nende all on kiri „Vali kaart, kuhu soovid minna“ (`body.is-wave`) |
| foto valitud | see vilgub kiiremini, teised kaovad; 2 s pärast avaneb alaleht `?lang=xx` |
| korduvkülastus | keel on `localStorage`-is (või URL-is) meeles: suuri silte ei näidata, paremal üleval on väike keelevalik nagu alalehtedel, fotod on kohe aktiivsed |
| logo | link esilehele (korduvkülastajale avaneb see juba ilma keeleküsimuseta) |

Klikitav ala on iga tüki tegelik kuju (`clip-path: polygon`), mitte
ristkülik — nii ei jää läbipaistev nurk teise tüki ette. Kolm kaarti on
terved (ei kata üksteist): kingsepp `shoemaker.webp`, kung fu
`mantis-card.webp`, raamatud `books-card.webp`. Sama kung fu kaart on
kung fu lehtede avavaates.

### Keeled

Iga tekst on lehel kolmes keeles, iga keel oma elemendis: `data-l="et|en|zh"`.
`<html data-lang="…">` valib, CSS peidab ülejäänud. Keel tuleb selektoris
tehtud valikust (`localStorage`, võti `mw-lang`); kui valikut pole veel
tehtud, siis URL-ist (`?lang=zh`, nt jagatud link), muidu inglise. Alalehe
paremas ülanurgas on samad sildid keele vahetamiseks. Esileht algab alati
neutraalsest olekust.

Valitud keel püsib lehte vahetades, kuni selektoris tehakse uus valik:
kõik sisemised lingid (jaluse menüü, logo) kannavad atribuuti
`data-keep-lang` ja `site.js` kirjutab neile iga keelevahetuse järel
`?lang=…` uuesti (`MW.keepLang`). Valik on ülimuslik ka vana ajalookirje
või kõrvalise lingi `?lang=` ees (URL kirjutatakse valitud keelele) ja
tagasi-nupuga (bfcache) taastatud leht võtab vahepeal mujal valitud keele.
Keelevahetusel saadetakse `document`-ile sündmus `mw:lang` (lehe skript
saab selle peale lingi või pildi vahetada).

**Erand on kung fu leht:** igal keelel on oma aadress (`/et/mantis/` jne) ja leht on selles
keeles alati, ka siis, kui varem on valitud teine keel (`<html data-fixed-lang>`). Keelesildid on
seal tavalised lingid. Varem salvestatud valikut leht ise ei muuda; lehe keel jääb meelde, kui
külastaja vahetab sildilt keelt või läheb siit logo või jaluse kaudu edasi. Teistel lehtedel on
selle lehe lingil `data-lang-href="/{lang}/mantis/"`, millest `site.js` teeb õige aadressi.

Uue keele­teksti lisamiseks kirjuta kolm elementi kõrvuti:

```html
<p data-l="et">…</p><p data-l="en">…</p><p data-l="zh">…</p>
```

### Failid

```
index.html, shoemaker.html, mantis.html, books.html, 404.html
et/mantis/, en/mantis/, zh/mantis/   kung fu leht igas keeles (ehitatud failid)
assets/
  site.css, site.js        ühised stiilid ja keelevalik (site.js lingil on ?v=, muutmisel uuenda index/shoemaker/books)
  mantis.css, mantis.js    kung fu lehe stiilid ja abimehed (selgitusaken, aadressi kopeerimine)
  landing/                 esilehe tükid: bg.jpg (taust), tere/hello/nihao,
                           shoemaker/mantis-card/books-card (.webp, läbipaistvad), og.jpg
  logo/                    wulf-logo-320/640 (.webp, .png)
  shoemaker/               galerii (1024×512, ühtlustatud toon), video eelvaade
  shoemaker/orig/          samad fotod töötlemata värvides — avanevad galeriis klõpsu peale suurelt
  kungfu/                  tunnistus 1991–92, pärimusregister 2023, ametikiri (nõunik) ja kesktaseme lõputunnistus 2026,
                           treeningprogramm-et/en/zh.pdf (koolituse tutvustus, avaneb uues aknas;
                           vt „Treeningprogrammi PDF“), og-mantis.jpg (jagamispilt)
  books/                   kaaned (et, raudvaal, zh, lola), tagakaas, eesleht, linoollõiked (praegu kasutamata), näidis-PDF (hiina k),
                           lola-ja-lohe-lk5.jpg (näidis, avaneb nupust "Loe näidet")
  tolge.js, tolge.css      mullid: tõlge, seletus, pilt, heli + ikoonid (kasutavad lugemisleht ja kung fu leht)
raudvaal/
  index.html, loe.js, loe.css   lugemisleht (üks leht, vaated #sisukord, #peatukk-NN, #sonastik, #kood)
  sisu/*.json              ehitatud sisu: sisukord, peatükid (tasuta avatekstina, tasulised krüpteerituna), sõnastik
content/raudvaal/          käsikirjad markdownina + sisukord.json (register) + saksa-tolked.json (tõlkesõnastik)
                           + lisad.json (seletused, pildid, helid); repos ainult tasuta peatükid
content/kungfu/            leht.html: kung fu lehe allikas kolmes keeles (vt „Kung fu leht“);
                           treeningprogramm-et/en/zh.html + treeningprogramm.css: kung fu koolituse
                           tutvustuse (viis väravat) allikas, millest ehitatakse assets/kungfu/*.pdf
assets/raudvaal/pildid/    lisamullide pildid (Commons, vaba litsents; kompass-hoovus.svg on oma joonis)
assets/raudvaal/heli/      heliillustratsioonid (sünteesitud) + das-boot-alarm.mp3
scripts/                   import-kasikiri.py (.odt/.docx -> markdown), build-raudvaal.mjs (markdown -> sisu/*.json),
                           pildid.py (Commons), heli.py (helid), build-mantis.mjs (leht.html -> kung fu lehed), build-treeningprogramm.mjs (html -> kung fu PDF-id)
kasikiri/                  (gitignore) toorkäsikirjad .odt/.docx, kust importer loeb
favicon.svg, robots.txt, sitemap.xml, CNAME, .nojekyll
```

Taust ja sildid on GIMP-i failist kihtidena välja võetud; kolm kaarti
(`shoemaker.webp`, `mantis-card.webp`, `books-card.webp`) on eraldi
läbipaistvad pildid. Koordinaadid on `index.html` sees `--px/--py/--pw/--ph`
muutujatena. Uue kaardipildi puhul arvuta klikitav kuju (`clip-path`) pildi
läbipaistvuse järgi uuesti.

Galerii pildid on ühtlustatud tooniga (küllastus 58%, soe pruun-kuldne
toon, vinjett), et erineva taustaga fotod istuksid lehe värvigammaga.
Klõps pildil avab kaustast `orig/` originaali õigetes värvides; klõps
ükskõik kuhu (või Esc) sulgeb. Uue pildi lisamisel pane töödeldud
versioon `shoemaker/` ja originaal sama nimega `shoemaker/orig/` alla.

### Kung fu leht

Kõik kolm keelt on ühes failis `content/kungfu/leht.html`. Pärast muutmist ehita lehed uuesti:

```sh
node scripts/build-mantis.mjs            # kirjutab et|en|zh/mantis/index.html; lisapakette pole vaja
node scripts/build-mantis.mjs --check    # ainult kontrollib, kas ehitatud lehed vastavad allikale
```

- Tekst: kolm elementi kõrvuti (`data-l="et|en|zh"`). Atribuut keele järgi: `alt:et="…" alt:en="…" alt:zh="…"`.
- `{{v:/assets/…}}` lisab failile versiooninumbri (SHA-1 esimesed 8 märki). Kui vahetad PDF-i, CSS-i või JS-i, ehita lehed uuesti.
- Skript lõpetab veateatega, kui mõni tõlge puudub, ankur või fail ei klapi, id kordub, pildil pole
  `alt`-i või link on tühi (`href="#"`). Ta lisab ka `canonical`, `hreflang` ja JSON-LD (`WebPage`, `Service`)
  ning märgib eesti- ja ingliskeelsel lehel hiina märgid keelega `zh-Hans`.
- Jaotiste ankrud on kõigis keeltes samad ja püsivad: `#treening`, `#alustamine`, `#opetaja`, `#viis-varavat`,
  `#lisaks`, `#liin` (`#stiil`, `#wang`, `#vormid`, `#qinna`, `#wushu`), `#dokumendid`, `#kontakt`. Vanu ära muuda,
  neile võib olla viidatud.
- Leht on minavormis. Õpetaja avalik nimi on „Meister Wulf“ ja hiina keeles 苏武海; pärisnime ei kirjuta teksti,
  `alt`-i, linkidesse ega metaandmetesse. Dokumendifotodel ja PDF-ides võib see olla.
- Sisukorra järjekord: harjutuse näide ja tunni osad, alustamine, õpetaja, viis väravat (oskus ja vormid; 4 ja 5 on
  edasijõudnute materjal), relvaõpe ja allveekungfu, stiil ja õpetusliin (vormidel õppetase; 摘要 Zhāiyào õppekavas
  osad 1–6, meister Wangi sõnul Weifangi materjalis kümme; 分身八肘 Fēnshēn Bāzhǒu neli osa; qínná õppeosad 1–5 ja
  6–10, viie väravaga üks-ühele ei kattu), ajajoon ja dokumendid, kontakt.
- Wushu ja kungfu selgitus on lehel ühes eksemplaris avatava lõiguna (`#wushu`, töötab ka JavaScriptita);
  `data-ava-aken="wushu"` näitab sama teksti aknas.

### Treeningprogrammi PDF

Kung fu lehe nupp „Koolituse tutvustus (PDF)“ avab `assets/kungfu/treeningprogramm-<keel>.pdf`
lehe keeles. Lingil on versiooninumber `?v=`, et brauser ja Cloudflare ei näitaks vana koopiat;
PDF-i vahetamisel käivita `node scripts/build-mantis.mjs`, mis selle uuendab.

**NB! Alates 29.10.2026 on saidil autori enda koostatud PDF-id** (Drive'i kaust, failid
`treeningprogramm-et-3.pdf`, `training-programme-en-3.pdf`, `training-programme-zh-3.pdf`; A4, pildina,
ilma tekstikihita). Allpool kirjeldatud HTML-allikad `content/kungfu/` on vanem versioon ega vasta neile:
`build-treeningprogramm.mjs` kirjutaks autori PDF-id üle. Uus PDF tuleb autorilt ja asendatakse failina.

Varasemate PDF-ide allikas on `content/kungfu/treeningprogramm-et/en/zh.html`
(ühine stiil `treeningprogramm.css`, logo `assets/logo/`). Teksti muutmiseks paranda HTML-i
kõigis kolmes keeles ja ehita PDF-id uuesti:

```sh
npm i playwright && npx playwright install chromium   # ühekordselt
python3 scripts/fonts-noto-sans-sc.py                 # ühekordselt: hiina kiri (vaja fonttools)
node scripts/build-treeningprogramm.mjs                # kõik kolm; `… et zh` ainult need
```

Kirjad: Liberation Serif/Sans (Debianis pakett `fonts-liberation`) ja hiina märkidele Noto Sans SC
Regular + Bold staatiliste TrueType-lõigetena, mille `scripts/fonts-noto-sans-sc.py` teeb Google Fontsi
muutuvkirjast ja paigaldab kausta `~/.local/share/fonts/`. Ilma nendeta ehitus ei käivitu: rasvase lõiketa
kirjale (nt WenQuanYi Zen Hei) sünteesib Chromium rasvase kirja ja salvestab selle, nagu ka OTF/CFF- ja
muutuvkirjad, PDF-i Type 3 kirjana, mida osa PDF-lugejaid näitab kastikestena. Kontroll: `pdffonts
assets/kungfu/treeningprogramm-zh.pdf` ei tohi näidata ühtegi `Type 3` rida. Teiste kirjadega võivad
leheküljed ka teisiti murduda.
Lehevahetused on HTML-is klassiga `pb` (väravad 2 ja 4, ülevaatetabel, sõnastik, „Kuidas
alustada“), nii et iga keel on kuuel leheküljel: 1 sissejuhatus ja värav 1, 2 väravad 2–3,
3 väravad 4–5, 4 ülevaatetabel, tund ja reeglid, 5 sõnastik, päritolu ja „Qínná liini õpetuses“,
6 alustamine ja kontakt. Eesti- ja ingliskeelses tekstis ei murta hiina nimesid märkide vahelt
(`word-break:keep-all`).

Terminid (kõigis kolmes keeles ühtmoodi): 套路 tàolù = vorm, 段 duàn = osa (vormisarjas) või
õppeosa (qínná's), 摘要 Zhāiyào = vormisari (õppekavas osad 1–6), 分身八肘 Fēnshēn Bāzhǒu = neljaosaline
vormisari, 小擒拿 Xiǎo Qínná / 大擒拿 Dà Qínná = väike / suur qínná. Väravate qínná-harjutused
(kehapiirkondade kaupa) on meister Wulfi õpetamise kord, mitte qínná pärimuslik kümneosaline jaotus.

### Raamatu lisamine

`books.html` sees on iga raamat üks `<article class="book" id="…">`: kaanepilt
(`assets/books/`, 700 px lai, .jpg + .webp), pealkiri, autor, lühitutvustus
kolmes keeles, `<dl class="facts">` andmetega ja nupud. Hiinakeelne väljaanne
tõstetakse hiina keele valikul CSS-iga esimeseks (`order:-1`). Lisa uus
raamat ka `<script type="application/ld+json">` plokki. Väline ostulink
(nt Apollo) on tavaline `<a class="btn" target="_blank" rel="noopener">`.

Hüpikaknad („Loe raamatust“, „Loe proloogi“) on `<div class="aboutbox" id="…">`
plokid lehe lõpus; nupp `data-about="<id>"` avab vastava akna (tühi väärtus =
`aboutbox`, Meister Wulfi tutvustus).

### E-raamat „Raudvaal“

Järg eestikeelsele „Meister Wulfile“, ilmub veebis peatükkide kaupa. Raamatute
lehel on kaart (`#raudvaal`, silt `.badge--ebook` ja lint `.cover-tag` kaane
nurgas, proloog hüpikaknas `#proloog`; sama tekst mis `content/raudvaal/00-proloog.md`,
uue versiooni korral uuenda mõlemat) ja nupp „Loe veebis“, mis viib
lugemislehele **`/raudvaal/`**.

#### Lugemisleht

Üks leht (`raudvaal/index.html` + `loe.js` + `loe.css`), vaated aadressi
lõpu järgi: `#sisukord` (vaikimisi), `#proloog`, `#peatukk-01` … `#peatukk-24`,
`#sonastik`, `#kood`. Sisu tuleb failidest `raudvaal/sisu/*.json`:

- **tasuta peatükid** (proloog ja I; frontmatteris `free: true`) on failis
  avatekstina ja avanevad kõigile;
- **tasulised peatükid** on failis krüpteerituna (AES-256-GCM; võti tuletatakse
  koodist PBKDF2-SHA256-ga, 600 000 iteratsiooni). Brauser tuletab sisestatud
  koodist sama võtme ja avab sisu kohapeal; võti jääb `localStorage`-isse
  (`rv-voti`), nii et koodi küsitakse ühes brauseris ühe korra. „Unusta kood“
  sisukorra all kustutab selle;
- **avaldamata** peatükid (`published: false`) on sisukorras hallid, „tulekul“;
  koodiga on need loetavad kollase ribaga „Mustand“ (nii saab uue peatüki üle
  vaadata enne avaldamist);
- **sõnastik** (`sonastik.json`, tasuta) tehakse kõigi avaldatud peatükkide
  `[[saksa||tõlge]]` paaridest.

Saksa väljendid tekstis on `<span class="saksa" data-tolge="…">`; klõps või
puudutus avab tõlkemulli väljendi kohal, uus puudutus, klõps mujal või Esc
sulgeb (`assets/tolge.js`, klaviatuuriga Tab + Enter). Reegel: **kõik**
saksakeelsed sõnad, väljendid ja laused on mullidega. Kaks allikat:

1. autori joonealused käsikirjas (importer teeb neist `[[saksa||tõlge]]`);
2. tõlkesõnastik `content/raudvaal/saksa-tolked.json` (kirjed `{saksa, tolge,
   liik}`; `liik` on `lause` või `sona`), mille ehitus rakendab igale
   peatükile, ka tulevastele: iga kirje iga esinemine väljaspool autori mulle
   saab mulli, `sona` haarab kaasa eesti käändelõpu (Kaleun → Kaleunile),
   pikem kirje võidab lühema. Autori enda mull jääb alati peale.

Ehitus prindib lõpus, mitu mulli sõnastikust lisandus, millised kirjed ei
esine kuskil (trükiviga kirjes) ja „KONTROLLI“ nimekirja saksapärastest
tsitaatidest, millel mulli pole: need lisa sõnastikku ja ehita uuesti.

#### Lisamullid: seletused, pildid, helid

Peale tõlgete on tekstis kolme liiki lisamulle; ikoon sõna järel ütleb, mis
avaneb (jutumull = tõlge, i = seletus, pildiraam = pilt, kõlar = heli).
Kõik on failis `content/raudvaal/lisad.json`, kaks kuju:

- `{"saksa": "Skagerrak", "liik": "sona", …}`: sõna tekstis saab mulli nagu
  tõlgegi (kõigis peatükkides, käändelõpp kaasa arvatud);
- `{"marker": "käsilood", "peatukk": 5, …}`: autori infomulli viide. Käsikirjas
  on ülaindeksis number, mis on link faili lõpus oleva osa „Infomullid ja
  allikad“ pealkirjale (`## 4 Käsilood`). Importer loeb osa sisse (tekst,
  `Autorimärge:`, `Allikas:` lingid; `**Pildi kirjeldus.**` jms
  tootmismärkused lähevad välja `markused`, mida ei näidata) ja jätab teksti
  markeri `[[#käsilood]]`, mille kohale ehitus paneb ikoonimärgi. Olemasolevaid
  kirjeid importer üle ei kirjuta (`--uuenda-lisad` kirjutab).

Ühised väljad: `pealkiri`, `tekst` (lõigud tühja reaga), `pilt` (fail kaustas
`assets/raudvaal/pildid/`, JPEG või SVG), `pildi_allkiri`, `pildi_allikas`
(autor ja litsents, kuvatakse pildi all koos litsentsilingiga ja märkega
„vähendatud“), `pildi_litsents_url`, `pildi_leht`, `heli` (fail kaustas
`assets/raudvaal/heli/`), `heli_allkiri`, `helitugevus` (vaikimisi 0,35),
`allikad` (lingid), `klass` (nt `alarm`). Mulli liik tuletatakse sisust:
heli > pilt > seletus. Puuduv fail annab ehituses hoiatuse.

**Pildid** tulevad Wikimedia Commonsist ainult vaba litsentsiga (avalik omand,
CC0, CC BY, CC BY-SA): `python3 scripts/pildid.py too` toob kirjed, millel on
`pilt_url` (Commonsi faililehe link, nt autori „Allikas“ reast), vähendab
800 px laiuseks ja täidab autori ja litsentsi väljad;
`python3 scripts/pildid.py otsi "en:Sounding line|de:Handlot" 6 /kuhu`
toob kandidaadid ülevaatamiseks Vikipeedia artiklite piltidest (või
`otsi "vaba otsing" …` Commonsi otsinguga). Commons piirab päringuid: skript
ootab ja proovib uuesti, ära käivita mitut korraga.

**Helid** on sünteesitud heliillustratsioonid (`python3 scripts/heli.py koik`:
sonar, süvaveepomm, diisel, elektrimootor, laevakell, lennuk, õhutõrje,
kuumpea, diisel-kaivitus, praam, snorkel, kruvi-kinni, kaks-kruvi; `heli.py uks kuumpea` teeb ühe; `heli.py morse "TEKST" fail.mp3`
morsekood). Merelaineid meelega ei ole. Meeskonna laul „U-Boot voran“
(`assets/raudvaal/heli/fathoms-of-honor.mp3`, autori lugu „Fathoms of Honor“,
128 kbit/s) on `lisad.json` markerkirje `laul-u-boot-voran` (`klass: laul`):
mullis on saksakeelne tekst salmide kaupa ja eestikeelne tõlge, laul käivitub
mulli avamisel.

**Toimetaja sisestused.** Kui teksti on vaja lisada lõik, mida käsikirjas ei
ole (nt laulu koht), ei muudeta gitignore'is olevat `.md` faili käsitsi, vaid
kirje pannakse faili `content/raudvaal/sisestused.json`:
`{"peatukk": 6, "parast": "<ankru räsi>", "loik": "…[[#marker]]", "markus": "…"}`.
Import lisab lõigu ankrulõigu järele igal impordil. Väikese paranduse
lõigu sees teeb kirje `{"peatukk": 7, "parast": "<räsi>", "asenda": "vana katke",
"uus": "uus katke", "markus": "…"}` (sidususe silumiseks; iga parandus on
raportis kirjas, et autor saaks selle käsikirja üle kanda). Ankru räsi annab
`python3 scripts/import-kasikiri.py content/raudvaal/06-….md --rasi "Lõigu algus"`
(räsi arvutatakse lõigu sisust, teksti ennast avalikku faili ei lähe). Kui autor
lõiku muudab, ütleb import, et ankrut ei leitud, ja räsi tuleb uuendada.
Õhuhäire „ALARRRM!“ on `lisad.json` kirje (`klass: alarm`, helitugevus 0,25)
faili `assets/raudvaal/heli/das-boot-alarm.mp3` jaoks. Heli käivitub mulli
avamisel, mullis on nupp „Peata / Mängi“; sulgemine peatab. Lugemisjärg (viimane
peatükk ja kerimisasukoht) on `localStorage`-is (`rv-jarg`): sisukorras nupp
„Jätka lugemist“.

**Turvalisus ausalt.** Repo on avalik ja sait staatiline, seega kaitse on
ainult krüpteering ja kood. Kood ei ole kuskil repos ega saidil; see antakse
ehitusele keskkonnamuutujaga. Kes koodi teab, loeb kõik. Koodi vahetamiseks
ehita sisu uuesti uue koodiga (vanad brauserid küsivad siis koodi uuesti).
Tasuliste peatükkide markdown-allikad on `.gitignore`-is
(`content/raudvaal/*.md`, erandiks `00-*` ja `01-*`) ja ehitus keeldub, kui
mõni mitte-tasuta allikas on gitis jälgitav. Ära commiti neid ka kogemata:
`git status` ei tohi tasulisi `.md` faile näidata.

#### Mullid teistel lehtedel (kung fu leht)

Sama mull töötab igal lehel, kus on `assets/tolge.css` ja `assets/tolge.js`
(versiooninumber `?v=` on faili SHA-1 esimesed 8 märki; lugemislehel kirjutab
selle ehitus, kung fu lehel tuleb see muutmisel käsitsi uuendada). Element:

```html
<span class="lisa lisa--selgitus" role="button" tabindex="0" aria-expanded="false"
      data-liik="selgitus" data-laius="560" data-pealkiri="Bàishī · 拜师"
      data-tolge="Esimene lõik…&#10;&#10;• loendi punkt&#10;• teine punkt&#10;&#10;Järgmine lõik…">bàishī</span>
```

`data-tolge`: lõigud tühja reaga (`&#10;&#10;`) eraldi; lõik, mille iga rida algab
„• “, kuvatakse loendina. `data-laius` annab pikale seletusele laiema mulli
(vaikimisi 420 px). Kui mull ei mahu sõna kohale ega alla, läheb see ruumikamale
poolele ja kerib seal, sõna jääb nähtavale. Modaalaknas (`aria-modal="true"`,
`position:fixed`) avatud mull paigutatakse akna sisse, et ekraanilugeja ja
fookuse lõks seda näeksid. Sõna kirjeldus (`aria-describedby`) on mulli pealkiri
ja tekst; sulgemisnupu nimi tuleb lehe keelest (`data-lang`, muidu `lang`).
Kung fu lehel on bàishī mull ajatelje 2023 kirjes ja wushu/kungfu selgitusaknas
(aknas sulgeb Esc esmalt mulli, siis akna).

#### Uue peatüki lisamine

Käsikiri tuleb .odt või .docx failina, kus saksakeelsete lausete tõlked on
**joonealuste märkustena** kohe tsitaadi „…” järel ja stseenivahe on üksik `*`
omaette real. Vaja on `python3`, `node` (v18+) ja pandoci
(`python3 -m pip install pypandoc_binary` toob pandoci kaasa).

```sh
# 1. toorfail kausta kasikiri/ (gitignore'is), import registri numbri järgi (0 = proloog)
python3 scripts/import-kasikiri.py kasikiri/Meister_Wulf_Raudvaal_IV_Kadunud_paat.odt --nr 4
#    -> content/raudvaal/04-kadunud-paat.md; lõpus raport: joonealuseta saksakeelsed
#       tsitaadid ("KONTROLLI"), mis peavad tulema tõlkesõnastikust (vt 2.)
#    --mustand   published: false (koodiga loetav, avalikult "tulekul")
#    --raport saksa-tolked-kontrolliks.md   kirjutab mullid ja kontrollkohad faili (gitignore'is)

# 2. ehitus koodiga (sama kood, millega varasemad peatükid; muudab ainult sisu/ faile)
RAUDVAAL_KOOD='…' node scripts/build-raudvaal.mjs
#    lõpus "KONTROLLI": saksakeelsed kohad, mida sõnastikus veel pole -> lisa need
#    content/raudvaal/saksa-tolked.json faili ({saksa, tolge, liik}) ja ehita uuesti,
#    kuni nimekiri on tühi. Ühesõnalised saksa terminid jutustuse sees (auastmed jms)
#    lisa samuti, liik "sona". Samas nimekirjas: autori infomullid ilma viiteta ja
#    viited ilma kirjeta, puuduvad pildi-/helifailid.
#    Kui käsikirjas oli osa "Infomullid ja allikad": python3 scripts/pildid.py too
#    (toob Commonsi pildid) ja vajadusel lisa kirjetele pilt/heli käsitsi.
#    Autori "Joonise kirjeldus" märkused (lisad.json väli markused) -> joonista SVG
#    kausta assets/raudvaal/pildid/ (näited: kompass-hoovus.svg, pohjast-lahti.svg,
#    ohupuhasti.svg) ja pane kirjele pilt/pildi_allkiri/pildi_allikas.

# 3. vaata kohapeal (python3 -m http.server 8000 -> http://localhost:8000/raudvaal/),
#    commiti raudvaal/sisu/ (ja tasuta peatüki .md, kui see on 00/01), pushi
```

Kui peatükk on toimetatud siin (mitte autori .docx-is), kirjuta see pandoci
markdownina (`# Pealkiri`, `*dateline*`, „…” tsitaadid joonealustega `[^n]`,
stseenivahe `\*`, viited `^[[1]](#pealkirja-slug)^`, lõpus `# Infomullid ja
allikad` osa `## 1 Pealkiri` alajaotustega, `**Pildi kirjeldus.**` ja
`Allikas: [tekst](url)` ridadega) faili `kasikiri/<nimi>.md` (gitignore'is) ja
tee sellest docx: `python3 -c "import pypandoc; pypandoc.convert_file('kasikiri/X.md','docx',outputfile='kasikiri/X.docx',extra_args=['--from=markdown'])"`.
Selle docx-i impordib sama skript nagu autori oma; docx tasub autorile
Drive'i tagasi panna. (Näide: VIII peatükk.)

Pealkirjad, numbrid ja osad on registris `content/raudvaal/sisukord.json`
(24 peatükki neljas osas; „Härra Wolf“ on o-ga). Peatüki tasuta/tasuline
tuleb registrist frontmatterisse (`free`), avaldatus frontmatterist
(`published`). Raudvaalal illustratsioone ei ole (ehitus toetaks faili
`assets/raudvaal/raudvaal-NN.png`, kui see kunagi lisandub). Kui raamat läheb müüki, vaheta
raamatute lehel hinna märkus „Müügile tuleb, kui raamat on valmis“ ja JSON-LD
`availability` (praegu `PreOrder`).

### Kontaktid lehel

E-posti aadressid pannakse kokku JavaScriptiga (`data-u` + `data-d`), et
robotid neid lähtekoodist ei korjaks. Kingsepp: kriuks@suvi.ch; kung fu ja
raamatud: meister.wulf@pm.me, tel 510 5573. Iga lehe jaluses (esilehel
paremal all) on Facebooki link facebook.com/meister.von.wulf. Kung fu lehel
saab aadressi nupust kopeerida ja JavaScriptita on see loetav kujul „meister.wulf [at] pm.me“.
„Treeneri kvalifikatsioon“ viitab Eesti spordiregistri kirjele ainult numbriga aadressil
(`spordiregister.ee/et/treener/11202`, inglise ja hiina lehel `/en/…`, ankur `#kutsed_kehtivad`);
register suunab sealt ise edasi.

---

## Seadistus

### A. GitHub  ·  *github.com/meregrupp-cyber/meisterwulf*

1. **Settings → Pages**
2. *Source:* **Deploy from a branch**
3. *Branch:* `main`, kaust **`/ (root)`** → **Save**
4. *Custom domain* täitub failist `CNAME` ise (`meisterwulf.com`).
   Oota, kuni ilmub roheline linnuke ja teade sertifikaadi kohta.
5. Kui sertifikaat on väljastatud, märgi **Enforce HTTPS**

> **Repo peab olema avalik.** GitHub Pages privaatse repo pealt eeldab
> tasulist plaani (Pro/Team). Tasuta plaanil: *Settings → General →
> Danger Zone → Change visibility → Public*.

### B. Cloudflare  ·  *dash.cloudflare.com -> meisterwulf.com -> DNS*

**DNS → Records → Add record**, kaks kirjet:

| Type | Name | Target | Proxy |
|------|------|--------------------------|-----------|
| CNAME | `@` | `meregrupp-cyber.github.io` | Proxied |
| CNAME | `www` | `meregrupp-cyber.github.io` | Proxied |

`www` suunatakse 301-ga apexile — selle teeb GitHub Pages ise, kuna failis
`CNAME` on kirjas apex-domeen.

### C. Kaks lõksu, mis muidu murravad HTTPS-i

1. **Sertifikaadi väljastamine ja oranž pilv.** Kuni GitHub pole sertifikaati
   väljastanud, hoia kirjed **DNS only** (hall pilv). Kui sertifikaat on
   olemas ja *Enforce HTTPS* märgitud, lülita pilv oranžiks.
2. **SSL/TLS režiim peab olema `Full`.** Cloudflare → **SSL/TLS** →
   **Overview**. `Flexible` tekitab lõputu ümbersuunamise.

---

## Kohapeal vaatamine

```sh
python3 -m http.server 8000
# http://localhost:8000
```
