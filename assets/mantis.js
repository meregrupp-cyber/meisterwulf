/* Kung fu lehtede (/et|en|zh/mantis/) abimehed. Leht on loetav ja lingid töötavad ka ilma selleta. */
(function () {
  "use strict";
  document.getElementById("year").textContent = new Date().getFullYear();

  /* keelevahetus jätkab samast jaotisest: ankrud on kõigis keeltes samad */
  var langs = document.querySelectorAll("a[data-lang-link]");
  for (var i = 0; i < langs.length; i++) {
    langs[i].addEventListener("click", function () { this.hash = location.hash; });
  }

  /* e-posti aadressi kopeerimine (aadressi paneb kokku site.js) */
  (function () {
    var btn = document.querySelector(".kopeeri"), a = document.getElementById("epost"), ok = document.querySelector(".kopeeritud");
    if (!btn || !a) return;
    function select() {                 /* lõikelauale ei pääse: märgistame aadressi, et saaks käsitsi kopeerida */
      var r = document.createRange(), s = window.getSelection();
      r.selectNodeContents(a); s.removeAllRanges(); s.addRange(r);
    }
    btn.hidden = false;
    btn.addEventListener("click", function () {
      ok.textContent = "";
      if (!navigator.clipboard) { select(); return; }
      navigator.clipboard.writeText(a.textContent).then(function () { ok.textContent = btn.getAttribute("data-valmis"); }, select);
    });
  })();

  /* wushu ja kungfu selgitus: ankur #wushu avab lõigu; viide data-ava-aken näitab sama teksti aknas,
     et lugemisjärg ei kaoks. Esc, taust või × sulgeb; lahtise bàishī mulli puhul sulgeb Esc esmalt
     mulli (assets/tolge.js), alles järgmine Esc akna. */
  var det = document.getElementById("wushu");
  if (!det) return;
  var body = det.querySelector(".wushu-sisu");

  function reveal() {
    if (location.hash !== "#wushu" || det.open) return;
    det.open = true;
    det.scrollIntoView();
  }
  window.addEventListener("hashchange", reveal);
  reveal();

  var links = document.querySelectorAll('[data-ava-aken="wushu"]');
  if (!links.length) return;
  var box = document.createElement("div"), panel = document.createElement("div");
  var close = document.createElement("button"), h = document.createElement("h2"), last = null;
  box.className = "selgitus"; box.id = "wushu-aken"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "wushu-aken-pealkiri");
  panel.className = "selgitus-paneel";
  close.type = "button"; close.className = "selgitus-sulge"; close.textContent = "×"; close.setAttribute("aria-label", det.getAttribute("data-sulge"));
  h.id = "wushu-aken-pealkiri"; h.textContent = det.querySelector("summary").textContent.trim();
  panel.appendChild(close); panel.appendChild(h); box.appendChild(panel); document.body.appendChild(box);

  function bubbleOpen() { var m = document.getElementById("tolge-mull"); return !!(m && !m.hidden); }
  function show(link) {
    last = link;
    if (window.Tolge) Tolge.close();
    panel.appendChild(body);            /* tekst on lehel ühes eksemplaris: akna ajaks tõstame selle siia */
    box.hidden = false;
    document.body.style.overflow = "hidden";
    panel.scrollTop = 0;
    close.focus();
  }
  function hide() {
    if (window.Tolge) Tolge.close();
    box.hidden = true;
    det.appendChild(body);
    document.body.style.overflow = "";
    if (last) { last.focus({ preventScroll: true }); last = null; }
  }
  for (var j = 0; j < links.length; j++) {
    links[j].setAttribute("aria-haspopup", "dialog");
    links[j].addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); show(this);
    });
  }
  close.addEventListener("click", hide);
  box.addEventListener("click", function (e) { if (e.target === box) hide(); });
  panel.addEventListener("scroll", function () { if (window.Tolge && bubbleOpen()) Tolge.close(); }, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") { if (!bubbleOpen()) hide(); return; }
    if (e.key === "Tab") {                /* fookus jääb akna (ja aknas avatud mulli) sisse */
      var f = [].filter.call(box.querySelectorAll('a[href], button, [tabindex="0"]'), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], lastEl = f[f.length - 1], a = document.activeElement;
      if (f.indexOf(a) < 0) { e.preventDefault(); (e.shiftKey ? lastEl : first).focus(); }
      else if (e.shiftKey && a === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && a === lastEl) { e.preventDefault(); first.focus(); }
    }
  }, true);                               /* püüdefaas: enne tolge.js-i Esc-käsitlust */
})();
