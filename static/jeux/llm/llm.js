/* Page « Dans la tête d'un LLM » (nº16). Sans bibliothèque ; rien n'est envoyé.
   Seul enregistrement : la langue choisie, avec la même clé que le reste du site (cdj-langue). */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var LANGS = ["fr", "pt", "en"];
  var T = null, D = null, L = "fr";
  var LOCALE = { fr: "fr-BE", pt: "pt-PT", en: "en-GB" };
  var RETOUR = { fr: "../../numeros/16/", pt: "../../pt/numeros/16/", en: "../../en/issues/16/" };
  var IA = { fr: "../../ia/", pt: "../../pt/ia/", en: "../../en/ai/" };

  function choisirLangue() {
    var q = (location.search.match(/[?&]l=(fr|pt|en)\b/) || [])[1];
    if (q) return q;
    try { var s = localStorage.getItem("cdj-langue"); if (LANGS.indexOf(s) >= 0) return s; } catch (e) {}
    var n = (navigator.language || "fr").slice(0, 2).toLowerCase();
    return LANGS.indexOf(n) >= 0 ? n : "fr";
  }
  function t(k) {
    var v = T[L];
    k.split(".").forEach(function (p) { v = v == null ? v : v[p]; });
    return v == null ? "" : v;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function euros(x) {
    return new Intl.NumberFormat(LOCALE[L], { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(x);
  }
  function pc(p) {
    return new Intl.NumberFormat(LOCALE[L], { maximumFractionDigits: p < 0.1 ? 1 : 0, minimumFractionDigits: p < 0.1 ? 1 : 0 }).format(p * 100) + " %";
  }

  /* ---------- langue et textes fixes ---------- */
  function appliquer() {
    document.documentElement.lang = t("langue_html");
    document.title = t("titre") + " · Correio do Javali";
    document.querySelectorAll("[data-t]").forEach(function (e) { e.textContent = t(e.dataset.t); });
    document.querySelectorAll("[data-h]").forEach(function (e) { e.innerHTML = t(e.dataset.h); });
    document.querySelectorAll(".langues button").forEach(function (b) { b.setAttribute("aria-current", b.dataset.l === L ? "true" : "false"); });
    $("#retour").href = RETOUR[L];
    $("#lien-ia").href = IA[L];
    var nav = $("#etapes"); nav.textContent = "";
    t("nav").forEach(function (n, i) {
      var a = el("a"); a.href = "#m" + (i + 1);
      a.appendChild(el("b", null, (i + 1) + ".")); a.appendChild(document.createTextNode(n));
      nav.appendChild(a);
    });
    pastilles();
    m1Afficher(); m2(); m3Options(); m3Afficher(); m4();
  }
  function pastilles() {
    var p = $("#pastilles"); p.textContent = "";
    var EMO = { I: "⚡", P: "🔎", A: "📊", V: "✅", E: "✍️", D: "🎨", R: "👓", O: "🔤", T: "🌐" };
    T.ia.split(/\s+/).forEach(function (c) {
      var l = c.charAt(0), up = l.toUpperCase(), n = c.indexOf("*") > 0 ? "m" : (l === up ? "h" : "i");
      var s = el("span", "ia-" + n, EMO[up]);
      s.title = t("ia_etapes." + up) + " : " + t("ia_niveaux." + n);
      s.setAttribute("aria-label", s.title);
      p.appendChild(s);
    });
  }

  /* ---------- 1. les boutons ---------- */
  // appartements inventés : [surface m², chambres, centre (1/0), prix réel €]
  var APP = [[55, 2, 1, 221000], [70, 1, 0, 211000], [90, 3, 1, 330000], [110, 2, 0, 336000], [45, 1, 0, 136000], [125, 4, 1, 447000]];
  var W = [1500, 5000, 0], minuterie = null, pas = 0;
  function devine(a, w) { return a[0] * w[0] + a[1] * w[1] + a[2] * w[2]; }
  function erreur(w) { return APP.reduce(function (s, a) { return s + Math.abs(devine(a, w) - a[3]); }, 0) / APP.length; }
  function m1Afficher() {
    ["b1", "b2", "b3"].forEach(function (id, i) { $("#" + id).value = W[i]; $("#v" + (i + 1)).textContent = euros(W[i]); });
    var tb = $("#apparts"); tb.textContent = "";
    APP.forEach(function (a) {
      var tr = el("tr"), td = el("td");
      td.appendChild(document.createTextNode(a[0] + " m², " + a[1] + " " + t("m1_ch") + " "));
      td.appendChild(el("small", null, a[2] ? t("m1_centre") : t("m1_peripherie")));
      tr.appendChild(td); tr.appendChild(el("td", null, euros(a[3])));
      var g = devine(a, W), d = el("td", null, euros(g)), e = g - a[3];
      d.appendChild(el("span", "ecart", (e >= 0 ? "+" : "−") + euros(Math.abs(e))));
      tr.appendChild(d); tb.appendChild(tr);
    });
    var err = erreur(W);
    $("#erreur").textContent = euros(err);
    $("#jauge").style.width = Math.min(100, err / 2000) + "%";
    $("#bravo").hidden = err >= 5000;
    $("#pas").textContent = pas ? t("m1_pas") + " " + pas : "";
    $("#auto").textContent = minuterie ? t("m1_stop") : t("m1_auto");
  }
  function arreter() { if (minuterie) { clearInterval(minuterie); minuterie = null; } }
  // un pas : gradient de l'erreur quadratique, corrigé par la courbure (les trois boutons n'ont pas la même échelle)
  function unPas() {
    var g = [0, 0, 0], H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    APP.forEach(function (a) {
      var e = devine(a, W) - a[3];
      for (var i = 0; i < 3; i++) { g[i] += 2 * e * a[i] / APP.length; for (var j = 0; j < 3; j++) H[i][j] += 2 * a[i] * a[j] / APP.length; }
    });
    var d = resoudre(H, g);
    for (var i = 0; i < 3; i++) W[i] = Math.max(0, W[i] - 0.15 * d[i]);
  }
  function resoudre(A, b) { // Gauss, 3×3
    var M = A.map(function (r, i) { return r.concat([b[i]]); });
    for (var c = 0; c < 3; c++) {
      var p = c; for (var r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
      for (r = 0; r < 3; r++) if (r !== c) { var f = M[r][c] / M[c][c]; for (var k = c; k < 4; k++) M[r][k] -= f * M[c][k]; }
    }
    return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
  }
  function m1Init() {
    ["b1", "b2", "b3"].forEach(function (id, i) {
      $("#" + id).addEventListener("input", function (e) { arreter(); pas = 0; W[i] = +e.target.value; m1Afficher(); });
    });
    $("#auto").addEventListener("click", function () {
      if (minuterie) { arreter(); m1Afficher(); return; }
      pas = 0;
      minuterie = setInterval(function () {
        unPas(); pas++;
        if (pas >= 40) arreter();
        m1Afficher();
      }, 90);
      m1Afficher();
    });
    $("#hasard").addEventListener("click", function () {
      arreter(); pas = 0;
      W = [Math.round(Math.random() * 100) * 50, Math.round(Math.random() * 100) * 500, Math.round(Math.random() * 100) * 1000];
      m1Afficher();
    });
  }

  /* ---------- 2. les tokens ---------- */
  function m2() {
    var box = $("#tokens"); box.textContent = "";
    var groupes = [["m2_g1", [0, 1, 2, 3]], ["m2_g2", [4, 5]], ["m2_g3", [6, 7, 8]]];
    groupes.forEach(function (g) {
      var div = el("div", "groupe"); div.appendChild(el("h3", null, t(g[0])));
      g[1].forEach(function (i) {
        var x = D.tokens[i], c = el("div", "decoupe"), m = el("div", "morceaux");
        x.morceaux.forEach(function (s) { var sp = el("span", null, s); sp.title = JSON.stringify(s); m.appendChild(sp); });
        m.setAttribute("aria-label", x.phrase);
        c.appendChild(m);
        var cp = el("div", "compte"), l = el("span", "lang", x.l.toUpperCase());
        l.title = t("langues." + x.l);
        cp.appendChild(l);
        var txt = (x.mots === 1 ? t("m2_compte1") : t("m2_compte")).split(/(\{t\})/);
        txt.forEach(function (s) {
          if (s === "{t}") cp.appendChild(el("b", null, String(x.morceaux.length)));
          else cp.appendChild(document.createTextNode(s.replace("{m}", x.mots)));
        });
        c.appendChild(cp); div.appendChild(c);
      });
      box.appendChild(div);
    });
  }

  /* ---------- 3. le mot suivant ---------- */
  var phraseId = null, choisi = null, tirage = null;
  var TEMP = ["0.5", "1", "1.5"];
  function m3Options() {
    var s = $("#phrase"), garde = phraseId; s.textContent = "";
    var ordre = [L].concat(LANGS.filter(function (x) { return x !== L; }));
    ordre.forEach(function (lg) {
      var og = el("optgroup"); og.label = t("langues." + lg);
      D.mot_suivant.forEach(function (x) { if (x.l === lg && !x.piege) { var o = el("option", null, x.debut + "…"); o.value = x.id; og.appendChild(o); } });
      s.appendChild(og);
    });
    var og = el("optgroup"); og.label = "⚠ " + t("m3_pieges");
    D.mot_suivant.forEach(function (x) { if (x.piege) { var o = el("option", null, x.debut + "…"); o.value = x.id; og.appendChild(o); } });
    s.appendChild(og);
    if (!garde) { var premier = D.mot_suivant.filter(function (x) { return x.l === L && !x.piege; })[0]; garde = premier.id; }
    phraseId = garde; s.value = garde;
  }
  function phraseCourante() { return D.mot_suivant.filter(function (x) { return x.id === phraseId; })[0]; }
  function audace() { return +document.querySelector('input[name="audace"]:checked').value; }
  function probas(x) { return x.T[TEMP[audace()]]; }
  function motHTML(parent, c) {
    parent.appendChild(document.createTextNode(c.t));
    if (c.m !== c.t) parent.appendChild(el("i", null, c.m.slice(c.t.length)));
  }
  function m3Afficher() {
    var x = phraseCourante(), pr = probas(x);
    document.querySelectorAll("#audace span").forEach(function (s, i) { s.textContent = t("m3_audace_n")[i]; });
    var v = $("#phrase-vue"); v.textContent = x.debut;
    if (choisi === null) { v.appendChild(document.createTextNode(" ")); v.appendChild(el("span", "curseur")); }
    else if (choisi === -1) { v.appendChild(document.createTextNode(" ")); v.appendChild(el("span", "suite", "[" + t("m3_autre_tire") + "]")); }
    else { var c = x.choix[choisi]; if (c.sp) v.appendChild(document.createTextNode(" ")); var s = el("span", "suite"); motHTML(s, c); v.appendChild(s); }
    $("#ensuite").hidden = choisi === null;
    var np = $("#note-piege"); np.hidden = !x.piege; np.textContent = x.piege ? t("m3_piege_note." + x.id) : "";
    var ol = $("#barres"); ol.textContent = "";
    var max = Math.max.apply(null, pr.p.concat([pr.autres]));
    x.choix.forEach(function (c, i) { ol.appendChild(barre(i, c, pr.p[i], max)); });
    ol.appendChild(barre(-1, null, pr.autres, max));
  }
  function barre(i, c, p, max) {
    var li = el("li"), b = el("button"), m = el("span", "mot"), bb = el("span", "b"), ii = el("i");
    if (c) { motHTML(m, c); m.title = JSON.stringify(c.t); } else { m.textContent = t("m3_autres"); li.className = "autres"; }
    ii.style.width = (100 * p / max) + "%"; bb.appendChild(ii);
    b.appendChild(m); b.appendChild(bb); b.appendChild(el("span", "p", pc(p)));
    if (i === choisi) b.classList.add("choisi");
    b.addEventListener("click", function () { if (tirage) return; choisi = i; m3Afficher(); });
    li.appendChild(b); return li;
  }
  function tirer() {
    if (tirage) return;
    var x = phraseCourante(), pr = probas(x), r = Math.random(), k = -1, cum = 0;
    for (var i = 0; i < pr.p.length; i++) { cum += pr.p[i]; if (r < cum) { k = i; break; } }
    var n = 0, tours = 12 + Math.floor(Math.random() * 6);
    tirage = setInterval(function () {
      n++;
      choisi = n >= tours ? k : (Math.floor(Math.random() * 11) - 1);
      m3Afficher();
      if (n >= tours) { clearInterval(tirage); tirage = null; }
    }, 70);
  }
  function m3Init() {
    $("#phrase").addEventListener("change", function (e) { phraseId = e.target.value; choisi = null; m3Afficher(); });
    document.querySelectorAll('input[name="audace"]').forEach(function (r) { r.addEventListener("change", m3Afficher); });
    $("#tirer").addEventListener("click", tirer);
  }

  /* ---------- 4. base ou assistant ---------- */
  var dialogue = null;
  function m4() {
    var q = $("#questions"); q.textContent = "";
    if (!dialogue) dialogue = (D.dialogues.filter(function (x) { return x.l === L; })[0] || D.dialogues[0]).id;
    D.dialogues.forEach(function (x) {
      var b = el("button"); b.setAttribute("role", "tab");
      b.appendChild(el("span", "lang", x.l.toUpperCase())); b.appendChild(document.createTextNode(x.question));
      b.setAttribute("aria-selected", x.id === dialogue ? "true" : "false");
      b.addEventListener("click", function () { dialogue = x.id; m4(); });
      q.appendChild(b);
    });
    var d = D.dialogues.filter(function (x) { return x.id === dialogue; })[0];
    [["base", "#r-base"], ["assistant", "#r-assistant"]].forEach(function (r) {
      var box = $(r[1]), rep = d[r[0]]; box.textContent = rep.texte;
      if (rep.coupe) { box.appendChild(document.createTextNode(" …")); box.appendChild(el("span", "marque", "✂ " + t("m4_coupe"))); }
      else box.appendChild(el("span", "marque", "■ " + t("m4_stop")));
    });
    $("#juge").textContent = t("m4_note." + d.id);
  }

  /* ---------- démarrage ---------- */
  L = choisirLangue();
  Promise.all(["textes.json", "donnees.json"].map(function (f) { return fetch(f).then(function (r) { if (!r.ok) throw r; return r.json(); }); }))
    .then(function (r) {
      T = r[0]; D = r[1];
      document.querySelectorAll(".langues button").forEach(function (b) {
        b.addEventListener("click", function () {
          L = b.dataset.l;
          try { localStorage.setItem("cdj-langue", L); } catch (e) {}
          appliquer();
        });
      });
      m1Init(); m3Init(); appliquer();
      $("#contenu").setAttribute("aria-busy", "false");
    })
    .catch(function () { $("#contenu").textContent = "Erreur / Erro / Error : textes.json, donnees.json"; });
})();
