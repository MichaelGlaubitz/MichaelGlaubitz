"use strict";

/*<<<TOKEN_BAUSTEIN>>>*/

/* ---------- Was die Stunde gefragt hat – Schlüssel zur Deutung der Indizes ---------- */
const QUIZ = [
  { kurz: "1 · ohmschen Leiter erkennen",      r: 0 },
  { kurz: "2 · Ursache ist die Temperatur",    r: 1 },
  { kurz: "3 · R = U/I gilt auch krumm",       r: 1 },
  { kurz: "4 · Einschaltstrom",                r: 2 },
  { kurz: "5 · NTC: mehr Ladungsträger",       r: 1 },
  { kurz: "6 · Gegenläufigkeit begründen",     r: 1 },
  { kurz: "7 · Transfer Heizdraht",            r: 0 },
  { kurz: "8 · Transfer PTC",                  r: 2 }
];
const PROGNOSE = [
  { kurz: "R ist feste Eigenschaft des Bauteils", r: false, deutung: "Leitfehlvorstellung der Stunde" },
  { kurz: "Draht 60 Ω, Lämpchen über 130 Ω",      r: true,  deutung: "richtig" },
  { kurz: "Beim Lämpchen sinkt R",                r: false, deutung: "Richtung vertauscht" },
  { kurz: "Beide steigen, weil U steigt",         r: false, deutung: "R hängt angeblich von U ab" }
];
const SELBSTCHECK = [
  { kurz: "Nichts Sicheres ableitbar",            r: false, deutung: "zu vorsichtig" },
  { kurz: "In diesem Bereich ohmsch",             r: true,  deutung: "richtig" },
  { kurz: "50 Ω für alle Spannungen",             r: false, deutung: "übergeneralisiert" },
  { kurz: "R = U/I gilt nicht bei krummer Linie", r: false, deutung: "Formel für ungültig gehalten" }
];
const MESS_SOLL = [5.74, 2.68, 1.37, 0.76, 0.44];
const MESS_TOL  = [0.30, 0.15, 0.09, 0.06, 0.05];
const MESS_THETA = [20, 40, 60, 80, 100];

/* Für die Exit-Ticket-Durchsicht: Wörter, an denen „Ziel erreicht" hängt. */
const SCHLUESSEL1 = /(temperatur|heiß|heiss|warm|erhitz|aufheiz|glüh|gluh|2500|gitterschwing|schwing)/gi;
const SCHLUESSEL2 = /(ladungsträger|ladungstraeger|elektron|frei|gelöst|geloest|mehr träger|halbleiter)/gi;

let daten = [];

/* ---------------------------------------------------------------- Hilfen */
function el(t, k, txt) {
  const e = document.createElement(t);
  if (k) e.className = k;
  if (txt !== undefined) e.textContent = txt;
  return e;
}
function sicher(x) {
  return String(x === undefined || x === null ? "" : x)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function komma(x, n) { return Number(x).toFixed(n).replace(".", ","); }
function stufe(anteil) { return anteil >= 0.75 ? "gut" : anteil >= 0.5 ? "mittel" : "schlecht"; }

function balken(titel, anteil, zahltext, farbe) {
  const z = el("div", "balkenzeile");
  z.appendChild(el("div", "titel", titel));
  const spur = el("div", "spur");
  const fuell = el("div");
  fuell.style.width = Math.max(1.5, anteil * 100) + "%";
  fuell.style.background = farbe;
  spur.appendChild(fuell);
  z.appendChild(spur);
  z.appendChild(el("div", "zahl", zahltext));
  return z;
}

/* ------------------------------------------------------------- Auswerten */
async function auswerten() {
  const roh = document.getElementById("eingabe").value;
  const treffer = roh.match(TOKEN_MUSTER) || [];
  const meldung = document.getElementById("meldung");
  const ziel = document.getElementById("ergebnis");
  meldung.innerHTML = "";
  ziel.innerHTML = "";
  daten = [];

  if (!treffer.length) {
    meldung.innerHTML = '<div class="karte warn"><h4>Kein Ergebnis-Code gefunden</h4>' +
      '<p>Gesucht wird nach Zeichenketten, die mit <code>KL1C.</code> oder <code>KL1R.</code> beginnen. ' +
      'Achten Sie darauf, dass beim Kopieren keine Zeilenumbrüche <i>innerhalb</i> eines Codes eingefügt wurden – ' +
      'manche Mailprogramme brechen lange Zeilen um. Dann hilft es, den Code als Anhang oder aus dem Klassenchat zu holen.</p></div>';
    return;
  }

  const kaputt = [];
  const gesehen = new Set();
  for (const t of treffer) {
    if (gesehen.has(t)) continue;                 // identische Doppelnennung (z. B. zitierte Mail)
    gesehen.add(t);
    try {
      const o = await objektAusToken(t);
      if (o.k !== "kennlinien") { kaputt.push([t, "gehört zu einer anderen Stunde: " + o.k]); continue; }
      daten.push(o);
    } catch (e) { kaputt.push([t, e.message]); }
  }

  /* Mehrfachabgaben derselben Gruppe: die spätere gewinnt, die frühere wird vermerkt. */
  const proName = new Map();
  daten.forEach(o => {
    const s = (o.n || "ohne Namen").toLowerCase().trim();
    const alt = proName.get(s);
    if (!alt || String(o.b) > String(alt.b)) proName.set(s, o);
  });
  const doppelt = daten.length - proName.size;
  daten = [...proName.values()].sort((a, b) => (a.n || "").localeCompare(b.n || "", "de"));

  let m = '<div class="karte"><h4>Eingelesen</h4><p><b>' + daten.length + '</b> Abgabe' +
    (daten.length === 1 ? "" : "n") + " aus " + treffer.length + " gefundenen Codes.";
  if (doppelt) m += " " + doppelt + " ältere Mehrfachabgabe" + (doppelt === 1 ? "" : "n") + " derselben Gruppe verworfen.";
  m += "</p>";
  if (kaputt.length) {
    m += '<p style="color:#c62828"><b>' + kaputt.length + " Code(s) nicht lesbar:</b></p>";
    kaputt.slice(0, 5).forEach(([t, g]) => {
      m += '<div class="fehl"><code>' + sicher(t.slice(0, 40)) + "…</code><br>" + sicher(g) + "</div>";
    });
  }
  m += "</div>";
  meldung.innerHTML = m;

  if (!daten.length) return;
  zeichneDiagnose(ziel);
  zeichneTabelle(ziel);
  zeichneExit(ziel);
}

/* ------------------------------------------------- Diagnose: was klemmt? */
function zeichneDiagnose(ziel) {
  const n = daten.length;

  /* Kopfzahlen */
  const quizSumme = daten.reduce((a, o) => a + (o.qp || 0), 0);
  const dauer = daten.map(o => o.d || 0).filter(x => x > 0);
  const dauerMittel = dauer.length ? dauer.reduce((a, c) => a + c, 0) / dauer.length : 0;
  const messSumme = daten.reduce((a, o) => a + (o.mk || 0), 0);

  const kopf = el("div", "karte blau");
  kopf.innerHTML = "<h4>Überblick</h4><p>" +
    "<b>" + n + "</b> Abgaben &nbsp;·&nbsp; " +
    "Quiz im Mittel <b>" + komma(quizSumme / n, 1) + " von 8</b> &nbsp;·&nbsp; " +
    "Messreihe im Mittel <b>" + komma(messSumme / n, 1) + " von 5</b> &nbsp;·&nbsp; " +
    (dauer.length ? "Bearbeitungszeit im Mittel <b>" + Math.round(dauerMittel) + " min</b>" : "Bearbeitungszeit nicht verfügbar") +
    "</p>";
  ziel.appendChild(kopf);

  /* Quizfragen nach Fehlerquote */
  ziel.appendChild(el("h2", null, "Woran es klemmt – Quizfragen nach Fehlerquote"));
  const hinw = el("p");
  hinw.style.fontSize = ".9rem"; hinw.style.color = "#4a5560";
  hinw.style.margin = "0 0 .6rem";
  hinw.textContent = "Die oberste Zeile ist der Einstieg der nächsten Stunde.";
  ziel.appendChild(hinw);

  const quizStat = QUIZ.map((q, i) => {
    let richtig = 0, beantwortet = 0;
    const falschWahl = [0, 0, 0, 0];
    daten.forEach(o => {
      const a = (o.q || [])[i];
      if (a === undefined || a === null || a < 0) return;
      beantwortet++;
      if (a === q.r) richtig++; else falschWahl[a]++;
    });
    return { i, q, richtig, beantwortet, falschWahl };
  }).sort((a, b) => (a.richtig / (a.beantwortet || 1)) - (b.richtig / (b.beantwortet || 1)));

  quizStat.forEach(s => {
    const anteil = s.beantwortet ? s.richtig / s.beantwortet : 0;
    const farbe = anteil >= 0.75 ? "#2e7d32" : anteil >= 0.5 ? "#ef6c00" : "#c62828";
    ziel.appendChild(balken(s.q.kurz, anteil,
      s.richtig + "/" + s.beantwortet + "  (" + Math.round(anteil * 100) + " %)", farbe));
  });

  /* Einstiegsprognose – die Fehlvorstellung in Zahlen */
  const zwei = el("div", "zwei");
  const linkeS = el("div");
  linkeS.appendChild(el("h3", null, "Einstiegsprognose (vor der Stunde)"));
  const pz = PROGNOSE.map((p, i) => ({ p, i, n: daten.filter(o => o.p === i).length }));
  const pGes = pz.reduce((a, c) => a + c.n, 0) || 1;
  pz.forEach(({ p, n: k }) => {
    linkeS.appendChild(balken(p.kurz + (p.r ? "" : " – " + p.deutung), k / pGes,
      k + "  (" + Math.round(k / pGes * 100) + " %)", p.r ? "#2e7d32" : "#c62828"));
  });
  const ohneP = daten.filter(o => o.p === undefined || o.p < 0).length;
  if (ohneP) linkeS.appendChild(el("p", "leer", ohneP + " ohne Angabe"));

  const rechteS = el("div");
  rechteS.appendChild(el("h3", null, "Selbstcheck (nach der Sicherung)"));
  const sz = SELBSTCHECK.map((p, i) => ({ p, i, n: daten.filter(o => o.s === i).length }));
  const sGes = sz.reduce((a, c) => a + c.n, 0) || 1;
  sz.forEach(({ p, n: k }) => {
    rechteS.appendChild(balken(p.kurz + (p.r ? "" : " – " + p.deutung), k / sGes,
      k + "  (" + Math.round(k / sGes * 100) + " %)", p.r ? "#2e7d32" : "#c62828"));
  });
  zwei.appendChild(linkeS); zwei.appendChild(rechteS);
  ziel.appendChild(zwei);

  /* Der Lerneffekt: Prognose falsch, Selbstcheck richtig */
  const gelernt = daten.filter(o => o.p >= 0 && !PROGNOSE[o.p].r && o.s >= 0 && SELBSTCHECK[o.s].r).length;
  const hartnaeckig = daten.filter(o => o.s === 3).length;
  const lern = el("div", "karte");
  lern.innerHTML = "<h4>Bewegung während der Stunde</h4>" +
    "<p><b>" + gelernt + "</b> von " + daten.length + " Gruppen lagen beim Einstieg falsch und beim Selbstcheck richtig – " +
    "bei denen hat der Konflikt gearbeitet.</p>" +
    (hartnaeckig ? "<p style='color:#c62828'><b>" + hartnaeckig + "</b> Gruppe(n) hielten am Selbstcheck noch " +
      "„R = U/I gilt bei krummer Kennlinie nicht“ fest. Das ist die zäheste Fehlvorstellung dieser Reihe – " +
      "Quizfrage 3 gegenlesen.</p>" : "");
  ziel.appendChild(lern);

  /* Messreihe: wo wurde falsch abgelesen? */
  ziel.appendChild(el("h2", null, "Messreihe NTC – Trefferquote je Messpunkt"));
  MESS_SOLL.forEach((soll, k) => {
    let ok = 0, da = 0;
    daten.forEach(o => {
      const v = (o.m || [])[k];
      if (v === null || v === undefined) return;
      da++;
      if (Math.abs(v - soll) <= MESS_TOL[k]) ok++;
    });
    const anteil = da ? ok / da : 0;
    ziel.appendChild(balken(MESS_THETA[k] + " °C  (Soll " + komma(soll, 2) + " kΩ)", anteil,
      ok + "/" + da + "  (" + Math.round(anteil * 100) + " %)",
      anteil >= 0.75 ? "#2e7d32" : anteil >= 0.5 ? "#ef6c00" : "#c62828"));
  });
}

/* ------------------------------------------------------ Klassentabelle */
let sortSpalte = "n", sortAb = false;
function zeichneTabelle(ziel) {
  ziel.appendChild(el("h2", null, "Klassenübersicht"));
  const hin = el("p");
  hin.style.cssText = "font-size:.88rem;color:#4a5560;margin:0 0 .4rem";
  hin.textContent = "Spaltenkopf antippen zum Sortieren. „Lösungen“ zeigt, wie oft eine Musterlösung geöffnet wurde und wie oft vergeblich geklickt wurde (zu früh).";
  ziel.appendChild(hin);

  const box = el("div", "umbruch");
  const tab = el("table");
  const spalten = [
    ["n", "Namen"], ["c", "Klasse"], ["d", "Min"], ["qp", "Quiz"],
    ["mk", "Messreihe"], ["p", "Prognose"], ["s", "Selbstcheck"],
    ["lo", "Lösungen"], ["z", "Skizzen"], ["tx", "Textumfang"]
  ];
  const kopf = el("tr");
  spalten.forEach(([k, t]) => {
    const th = el("th", null, t + (sortSpalte === k ? (sortAb ? " ▾" : " ▴") : ""));
    th.addEventListener("click", () => {
      if (sortSpalte === k) sortAb = !sortAb; else { sortSpalte = k; sortAb = (k !== "n"); }
      const z = document.getElementById("ergebnis");
      z.innerHTML = ""; zeichneDiagnose(z); zeichneTabelle(z); zeichneExit(z);
    });
    kopf.appendChild(th);
  });
  tab.appendChild(kopf);

  const wert = (o, k) => {
    if (k === "tx") return Object.values(o.tl || {}).reduce((a, c) => a + c, 0);
    if (k === "n" || k === "c") return (o[k] || "").toLowerCase();
    return o[k] === undefined || o[k] === null ? -1 : o[k];
  };
  const reihen = [...daten].sort((a, b) => {
    const x = wert(a, sortSpalte), y = wert(b, sortSpalte);
    const v = (typeof x === "string") ? x.localeCompare(y, "de") : x - y;
    return sortAb ? -v : v;
  });

  reihen.forEach(o => {
    const tr = el("tr");
    const zellen = [];
    zellen.push(['<span>' + sicher(o.n || "ohne Namen") + "</span>", "links"]);
    zellen.push([sicher(o.c || "–"), ""]);
    zellen.push([o.d ? o.d : "–", ""]);
    zellen.push(['<span class="' + stufe((o.qp || 0) / 8) + '">' + (o.qp === undefined ? "–" : o.qp + "/8") + "</span>", ""]);
    zellen.push(['<span class="' + stufe((o.mk || 0) / 5) + '">' + (o.mk === undefined ? "–" : o.mk + "/5") + "</span>", ""]);
    zellen.push([o.p >= 0 ? (PROGNOSE[o.p].r ? '<span class="gut">richtig</span>'
      : '<span class="schlecht">' + sicher(PROGNOSE[o.p].deutung) + "</span>") : "–", ""]);
    zellen.push([o.s >= 0 ? (SELBSTCHECK[o.s].r ? '<span class="gut">richtig</span>'
      : '<span class="schlecht">' + sicher(SELBSTCHECK[o.s].deutung) + "</span>") : "–", ""]);
    zellen.push([(o.lo || 0) + (o.lg ? ' <span class="kennz">' + o.lg + "× zu früh</span>" : ""), ""]);
    zellen.push([o.z === undefined ? "–" : o.z, ""]);
    const tx = Object.values(o.tl || {}).reduce((a, c) => a + c, 0);
    zellen.push(['<span class="' + (tx > 400 ? "gut" : tx > 150 ? "mittel" : "schlecht") + '">' + tx + " Z.</span>", ""]);
    zellen.forEach(([html, k]) => {
      const td = el("td", k);
      td.innerHTML = html;
      tr.appendChild(td);
    });
    tab.appendChild(tr);
  });
  box.appendChild(tab);
  ziel.appendChild(box);
}

/* --------------------------------------------------------- Exit-Tickets */
function hervorheben(text, muster) {
  return sicher(text).replace(muster, t => '<span class="treffer">' + t + "</span>");
}
function zeichneExit(ziel) {
  ziel.appendChild(el("h2", null, "Exit-Tickets im Wortlaut"));
  const hin = el("p");
  hin.style.cssText = "font-size:.88rem;color:#4a5560;margin:0 0 .6rem";
  hin.innerHTML = 'Gelb markiert sind die tragenden Wörter: in Frage 1 alles rund um <b>Temperatur</b>, ' +
    'in Frage 2 alles rund um <b>Ladungsträger</b>. Eine Antwort ohne Markierung ist der Prüffall – ' +
    'dort steckt meist noch „die Spannung macht den Widerstand".';
  ziel.appendChild(hin);

  let ohneKern = 0;
  daten.forEach(o => {
    const d = el("div", "exit");
    const t1 = hervorheben(o.e1 || "", SCHLUESSEL1);
    const t2 = hervorheben(o.e2 || "", SCHLUESSEL2);
    if (!/treffer/.test(t1)) ohneKern++;
    d.innerHTML = '<div class="wer">' + sicher(o.n || "ohne Namen") +
      (o.c ? ' <span class="kennz">' + sicher(o.c) + "</span>" : "") + "</div>" +
      '<div class="frage">1 · Warum steigt R der Glühwendel?</div><div>' +
      (t1 || '<span class="leer">leer geblieben</span>') + "</div>" +
      '<div class="frage" style="margin-top:.35rem">2 · Warum sinkt R des NTC?</div><div>' +
      (t2 || '<span class="leer">leer geblieben</span>') + "</div>" +
      (o.u ? '<div class="frage" style="margin-top:.35rem">Offen geblieben</div><div><i>' +
        sicher(o.u) + "</i></div>" : "");
    ziel.appendChild(d);
  });

  const fazit = el("div", "karte warn");
  fazit.innerHTML = "<h4>Für die nächste Stunde</h4><p><b>" + ohneKern + " von " + daten.length +
    "</b> Gruppen nennen in Frage 1 die Temperatur <b>nicht</b> als Ursache. " +
    (ohneKern > daten.length / 3
      ? "Das ist zu viel – die Kette „mehr Spannung → mehr Strom → heißer → mehr Gitterschwingungen → größerer Widerstand“ " +
        "gehört an den Anfang der nächsten Stunde, am besten als Lückentext."
      : "Das ist ein guter Wert – die Ursachenkette sitzt bei der Mehrheit.") + "</p>";
  ziel.appendChild(fazit);

  const offene = daten.filter(o => o.u && o.u.length > 3);
  if (offene.length) {
    const k = el("div", "karte");
    k.innerHTML = "<h4>Alle offenen Fragen auf einen Blick (" + offene.length + ")</h4><ul>" +
      offene.map(o => "<li>" + sicher(o.u) + ' <span class="kennz">' + sicher(o.n || "?") + "</span></li>").join("") +
      "</ul>";
    ziel.appendChild(k);
  }
}

/* ------------------------------------------------------------------ CSV */
function csv() {
  const kopf = ["Namen", "Klasse", "Minuten", "Quizpunkte", "Messwerte korrekt", "Prognose",
    "Selbstcheck", "Loesungen geoeffnet", "zu frueh geklickt", "Skizzen", "Textzeichen",
    "Exit 1", "Exit 2", "Offene Frage"];
  const zeile = a => a.map(x => '"' + String(x === undefined || x === null ? "" : x).replace(/"/g, '""') + '"').join(";");
  const zeilen = [zeile(kopf)];
  daten.forEach(o => zeilen.push(zeile([
    o.n, o.c, o.d, o.qp, o.mk,
    o.p >= 0 ? PROGNOSE[o.p].kurz : "",
    o.s >= 0 ? SELBSTCHECK[o.s].kurz : "",
    o.lo, o.lg, o.z,
    Object.values(o.tl || {}).reduce((a, c) => a + c, 0),
    o.e1, o.e2, o.u
  ])));
  return "﻿" + zeilen.join("\r\n");     // BOM, damit Excel die Umlaute richtig liest
}

/* ------------------------------------------------------------- Knöpfe */
document.getElementById("k-auswerten").addEventListener("click", auswerten);
document.getElementById("k-leeren").addEventListener("click", () => {
  document.getElementById("eingabe").value = "";
  document.getElementById("meldung").innerHTML = "";
  document.getElementById("ergebnis").innerHTML = "";
  daten = [];
});
document.getElementById("k-drucken").addEventListener("click", () => window.print());
document.getElementById("k-csv").addEventListener("click", () => {
  if (!daten.length) { alert("Erst auswerten – es liegen noch keine Daten vor."); return; }
  const b = new Blob([csv()], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = "Kennlinien_Auswertung.csv";
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
});

/* -------------------------------------------- Beispieldaten einer Klasse
   Erzeugt eine plausible Klasse mit demselben Kodierer, den die Schülerdatei
   benutzt – dient zugleich als Selbsttest des Formats.                     */
document.getElementById("k-beispiel").addEventListener("click", async () => {
  const namen = [
    "Mara Kolbe, Jonas Weiß", "Alia Demir, Ben Schuster", "Nele Hartwig, Tom Prinz",
    "Yusuf Aydin, Lea Brandt", "Finn Osterloh, Mia Kruse", "Paul Reinicke, Ida Sander",
    "Emma Thal, Nico Baumgart", "Luis Ferber, Hanna Voigt", "Sara Nowak, Milan Kreuz",
    "Ella Brinkmann, Jan Suhr", "Timo Ehlers, Lina Marquardt", "Zoe Pfeifer, Kaan Öztürk"
  ];
  let s = 20260816;
  const zuf = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const waehle = (p) => { const r = zuf(); let a = 0; for (let i = 0; i < p.length; i++) { a += p[i]; if (r < a) return i; } return p.length - 1; };

  const stuecke = [];
  for (let g = 0; g < namen.length; g++) {
    const stark = zuf();
    /* Prognose: die Mehrheit tippt falsch – so ist der Einstieg gebaut */
    const p = waehle([0.50, 0.22, 0.10, 0.18]);
    /* Selbstcheck: nach der Sicherung deutlich besser, Ablenker 3 bleibt zäh */
    const sc = stark > 0.35 ? 1 : waehle([0.15, 0.35, 0.15, 0.35]);
    const q = QUIZ.map((f, i) => {
      /* Fragen 6 und 3 sind erfahrungsgemäß die schwersten */
      const schwer = (i === 5) ? 0.36 : (i === 2) ? 0.44 : (i === 7) ? 0.52 : 0.78;
      return (zuf() < schwer * (0.6 + 0.7 * stark)) ? f.r : (f.r + 1 + Math.floor(zuf() * 3)) % 4;
    });
    const qp = q.filter((a, i) => a === QUIZ[i].r).length;
    const m = MESS_SOLL.map((v, i) => {
      if (zuf() < 0.08) return null;
      const daneben = zuf() < (0.10 + 0.18 * (1 - stark));
      return Math.round((v + (daneben ? (zuf() > .5 ? 1 : -1) * MESS_TOL[i] * 4 : (zuf() - .5) * MESS_TOL[i])) * 100) / 100;
    });
    const mk = m.filter((v, i) => v !== null && Math.abs(v - MESS_SOLL[i]) <= MESS_TOL[i]).length;
    const kern1 = stark > 0.3;
    const kern2 = stark > 0.45;
    stuecke.push(await tokenAusObjekt({
      v: 1, k: "kennlinien", n: namen[g], c: "10b",
      b: "2026-08-16 09:" + String(10 + g).padStart(2, "0"),
      d: 68 + Math.round(zuf() * 26),
      p: p, s: sc, q: q, qp: qp, m: m, mk: mk,
      lo: 2 + Math.round(zuf() * 6), lg: Math.round(zuf() * 3),
      z: zuf() > 0.25 ? 2 : 1,
      tl: { vermutung: 40 + Math.round(zuf() * 60), k1: 60 + Math.round(zuf() * 90), k2: Math.round(zuf() * 130),
            einschalt: Math.round(zuf() * 90), auswertung: 50 + Math.round(zuf() * 140), gegen: Math.round(stark * 210),
            a2: Math.round(zuf() * 180), a3: Math.round(stark * 240), a4: Math.round(zuf() * stark * 190), a5: Math.round(zuf() * stark * 160) },
      e1: kern1
        ? "Weil der Strom die Wendel auf etwa 2500 Kelvin aufheizt und die Gitteratome dann staerker schwingen, sodass die Elektronen oefter abgelenkt werden."
        : "Weil die Spannung groesser wird und dadurch der Widerstand automatisch mitwaechst.",
      e2: kern2
        ? "Weil im Halbleiter durch die Waerme zusaetzliche Ladungstraeger frei werden und dieser Zugewinn groesser ist als die staerkere Behinderung."
        : "Weil der NTC eben andersherum gebaut ist als ein Metall.",
      u: zuf() > 0.55 ? "" : ["Warum ist die NTC-Kurve exponentiell und nicht umgekehrt proportional?",
          "Gilt das auch fuer Kupferkabel in der Wand?", "Wie misst man die Wendeltemperatur eigentlich?",
          "Was passiert, wenn man einen NTC in fluessigen Stickstoff haelt?"][Math.floor(zuf() * 4)]
    }));
  }
  document.getElementById("eingabe").value =
    "Von: 10b Sammelmail\nBetreff: Ergebnisse Physik Kennlinien\n\n" +
    stuecke.map((t, i) => "--- Gruppe " + (i + 1) + " ---\n" + t + "\nGesendet von meinem iPad\n").join("\n");
  await auswerten();
  document.getElementById("ergebnis").scrollIntoView({ behavior: "smooth" });
});
