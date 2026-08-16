"use strict";
/* ---------- 1 Phasensteuerung ---------- */
const phasen = Array.from(document.querySelectorAll("section.phase"));
const pillen = document.getElementById("pillen");
let aktuell = 0;
let besucht = new Set([0]);

phasen.forEach((p, i) => {
  const b = document.createElement("button");
  b.className = "pille";
  b.textContent = (i < phasen.length - 1 ? i + " " : "") + p.dataset.titel;
  b.addEventListener("click", () => zeige(i));
  pillen.appendChild(b);
});

function zeige(i) {
  if (i < 0 || i >= phasen.length) return;
  phasen[aktuell].classList.remove("aktiv");
  aktuell = i;
  besucht.add(i);
  phasen[aktuell].classList.add("aktiv");
  Array.from(pillen.children).forEach((b, k) => {
    b.classList.toggle("aktiv", k === i);
    b.classList.toggle("fertig", k !== i && besucht.has(k));
  });
  document.getElementById("balken").style.width =
    Math.round((i / (phasen.length - 2)) * 100) + "%";
  document.getElementById("navinfo").textContent =
    (i === phasen.length - 1) ? "Lehrerblatt (nicht für Schüler)"
      : "Phase " + i + " von " + (phasen.length - 2);
  document.getElementById("zurueck").disabled = (i === 0);
  const wb = document.getElementById("weiter");
  const letzte = (i >= phasen.length - 2);
  wb.disabled = letzte;
  wb.textContent = letzte ? "Fertig" : "Weiter ›";
  starteUhr(parseInt(phasen[i].dataset.min, 10) || 0);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.getElementById("weiter").addEventListener("click", () => zeige(aktuell + 1));
document.getElementById("zurueck").addEventListener("click", () => zeige(aktuell - 1));

/* ---------- 2 Uhr ---------- */
let rest = 0, laufend = true, ticker = null;
const uhrEl = document.getElementById("uhr");
function starteUhr(min) {
  clearInterval(ticker);
  if (!min) { uhrEl.textContent = "--:--"; uhrEl.classList.remove("knapp"); return; }
  rest = min * 60; laufend = true;
  document.getElementById("uhrKnopf").textContent = "Pause";
  malUhr();
  ticker = setInterval(() => {
    if (!laufend) return;
    if (rest > 0) rest--;
    malUhr();
  }, 1000);
}
function malUhr() {
  const m = Math.floor(rest / 60), s = rest % 60;
  uhrEl.textContent = m + ":" + String(s).padStart(2, "0");
  uhrEl.classList.toggle("knapp", rest <= 60);
}
document.getElementById("uhrKnopf").addEventListener("click", (e) => {
  laufend = !laufend;
  e.target.textContent = laufend ? "Pause" : "Weiter";
});

/* ---------- 3 Lehrer-Ansicht ---------- */
document.getElementById("lehrerKnopf").addEventListener("click", () => {
  document.body.classList.toggle("lehrermodus");
  document.getElementById("lehrerKnopf").textContent =
    document.body.classList.contains("lehrermodus") ? "Lehrer-Ansicht aus" : "Lehrer-Ansicht";
});

/* ---------- 4 Multiple-Choice-Baustein ---------- */
const tokenWahl = {};          // merkt sich zusätzlich den Index – für den Ergebnis-Code
function mc(ziel, rueckId, frage) {
  const box = document.getElementById(ziel);
  const rb = document.getElementById(rueckId);
  frage.optionen.forEach((o, i) => {
    const b = document.createElement("button");
    b.textContent = o.text;
    b.addEventListener("click", () => {
      Array.from(box.children).forEach(x => x.classList.remove("richtig", "falsch"));
      b.classList.add(o.richtig ? "richtig" : "falsch");
      rb.className = "rueck zeig " + (o.richtig ? "gut" : "schlecht");
      rb.innerHTML = (o.richtig ? "<b>Richtig.</b> " : "<b>Nicht ganz.</b> ") + o.hinweis;
      tokenWahl[ziel] = i;
      antworten[ziel] = o.text + (o.richtig ? "  [richtig]" : "  [falsch]");
    });
    box.appendChild(b);
  });
}
const protokollEintraege = [];
let exportiert = false;
const antwortenRoh = {};
const antworten = new Proxy(antwortenRoh, {
  set(ziel, schluessel, wert) {
    const alt = ziel[schluessel];
    ziel[schluessel] = wert;
    if (alt !== wert) protokolliere("auswahl", schluessel, wert);
    return true;
  }
});

/* ---------- Multiple-Choice-Blöcke dieser Stunde ---------- */
mc("mc-prognose", "rueck-prognose", {
  optionen: [
    { text: "Beide zeigen wieder fast denselben Widerstand – er ist ja eine Eigenschaft des Bauteils.",
      richtig: false,
      hinweis: "Das ist die naheliegende Annahme – und genau die, die diese Stunde erschüttert. Ein Widerstand ist keine feste Eigenschaft, sondern gilt für einen Betriebspunkt. Probiert es gleich am Messplatz aus." },
    { text: "Der Draht bleibt bei 60 Ω, das Lämpchen kommt auf über 130 Ω.",
      richtig: true,
      hinweis: "Genau so ist es – und der Grund ist nicht die Spannung selbst, sondern die Wärme, die der Strom in der Wendel erzeugt. Am Messplatz seht ihr die Temperatur mitlaufen." },
    { text: "Beim Lämpchen sinkt der Widerstand, weil mehr Strom hindurchfließt.",
      richtig: false,
      hinweis: "Die Richtung stimmt nicht. Es gibt tatsächlich Bauteile, bei denen der Widerstand mit der Wärme sinkt – ihr trefft eines in Phase 4. Ein Metall gehört aber nicht dazu." },
    { text: "Beide Widerstände steigen, weil die Spannung sechsmal so groß ist.",
      richtig: false,
      hinweis: "Vorsicht: Der Widerstand hängt nicht unmittelbar von der Spannung ab. Sonst müsste auch der Draht reagieren – er tut es nicht. Es muss also am Bauteil liegen, nicht an der Spannung." }
  ]
});
mc("mc-check", "rueck-check", {
  optionen: [
    { text: "Nichts Sicheres – vielleicht ist es bei 6 V ganz anders.",
      richtig: false,
      hinweis: "Zu vorsichtig. Zwei übereinstimmende Werte über einen Faktor 3 hinweg sind ein starker Hinweis. Sicher wäre man erst mit der ganzen Kennlinie – aber „nichts Sicheres“ ist zu wenig." },
    { text: "Das Bauteil verhält sich in diesem Bereich wie ein ohmscher Leiter.",
      richtig: true,
      hinweis: "Richtig – und beachtet die Einschränkung „in diesem Bereich“. Genau so vorsichtig muss man formulieren: geprüft ist, was gemessen wurde." },
    { text: "Das Bauteil hat einen Widerstand von 50 Ω – für alle Spannungen, auch für 100 V.",
      richtig: false,
      hinweis: "Das geht zu weit. Bei 100 V könnte sich das Bauteil erwärmen und aus dem ohmschen Bereich herauslaufen. Jede Kennlinie gilt nur so weit, wie man gemessen hat." },
    { text: "R = U/I gilt hier, weil die Kennlinie gerade ist – bei krummen Kennlinien gilt die Formel nicht.",
      richtig: false,
      hinweis: "Die häufigste Verwechslung. R = U/I gilt <b>immer</b>, auch bei krummen Kennlinien – dann eben mit einem anderen Wert für jeden Punkt. Gerade ist die Kennlinie, wenn dabei stets <i>derselbe</i> Wert herauskommt." }
  ]
});

/* ============================================================
   Physikalisches Modell – identisch mit bau/modell_pruefen.py
   Dort numerisch geprüft: Monotonie, Größenordnungen, Randverhalten.
   ============================================================ */
const R_KONSTANTAN = 60.0;         // Ω
const R_KALT = 12.0;               // Ω bei 20 °C
const ALPHA_W = 4.5e-3;            // 1/K
const T0 = 293.15;                 // K
const SIGMA = 5.670374419e-8;
const EPS = 0.35;
const A_FLAECHE = 1.42e-6;         // m²
const R25 = 4700.0;                // Ω
const B_NTC = 3500.0;              // K

function rLampeBeiT(T) { return R_KALT * (1 + ALPHA_W * (T - T0)); }

/* Leistungsbilanz U²/R(T) = εσA(T⁴−T₀⁴), nach T aufgelöst (Bisektion). */
function lampe(u) {
  if (u <= 1e-9) return { T: T0, R: R_KALT, I: 0 };
  const rest = T => u * u / rLampeBeiT(T) - EPS * SIGMA * A_FLAECHE * (Math.pow(T, 4) - Math.pow(T0, 4));
  let lo = T0, hi = 4000;
  if (rest(hi) > 0) return { T: hi, R: rLampeBeiT(hi), I: u / rLampeBeiT(hi) };
  for (let k = 0; k < 90; k++) {
    const m = 0.5 * (lo + hi);
    if (rest(m) > 0) lo = m; else hi = m;
  }
  const T = 0.5 * (lo + hi), R = rLampeBeiT(T);
  return { T: T, R: R, I: u / R };
}
function draht(u) { return { R: R_KONSTANTAN, I: u / R_KONSTANTAN }; }
function rNtc(thetaC) {
  const T = thetaC + 273.15;
  return R25 * Math.exp(B_NTC * (1 / T - 1 / 298.15));
}
function komma(x, n) { return x.toFixed(n).replace(".", ","); }

/* ---------- Interaktiver Kern: virtueller Messplatz ---------- */
let bauteil = "draht";
(function modellKern() {
  const cv = document.getElementById("c-modell");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const L = 78, R = 862, T = 26, B = 318;   // Diagrammrahmen
  const UMAX = 12, IMAX = 220;              // Achsen: V und mA
  const px = u => L + u / UMAX * (R - L);
  const py = i => B - i / IMAX * (B - T);
  let uWert = 2.0;

  function achsen() {
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = "#eef2f5"; ctx.lineWidth = 1;
    for (let u = 0; u <= UMAX; u += 1) {
      ctx.beginPath(); ctx.moveTo(px(u), T); ctx.lineTo(px(u), B); ctx.stroke();
    }
    for (let i = 0; i <= IMAX; i += 20) {
      ctx.beginPath(); ctx.moveTo(L, py(i)); ctx.lineTo(R, py(i)); ctx.stroke();
    }
    ctx.strokeStyle = "#14202a"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
    ctx.fillStyle = "#14202a"; ctx.font = "13px sans-serif"; ctx.textAlign = "center";
    for (let u = 0; u <= UMAX; u += 2) ctx.fillText(String(u), px(u), B + 19);
    ctx.textAlign = "right";
    for (let i = 0; i <= IMAX; i += 40) ctx.fillText(String(i), L - 7, py(i) + 4);
    ctx.textAlign = "center";
    ctx.font = "14px sans-serif";
    ctx.fillText("Spannung U in V", (L + R) / 2, B + 40);
    ctx.save(); ctx.translate(24, (T + B) / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText("Stromstärke I in mA", 0, 0); ctx.restore();
  }

  function kurve(fn, farbe) {
    ctx.strokeStyle = farbe; ctx.lineWidth = 3; ctx.beginPath();
    for (let k = 0; k <= 240; k++) {
      const u = k / 240 * UMAX, i = fn(u).I * 1000;
      if (k === 0) ctx.moveTo(px(u), py(i)); else ctx.lineTo(px(u), py(i));
    }
    ctx.stroke();
  }

  function marke(fn, farbe) {
    const i = fn(uWert).I * 1000;
    ctx.fillStyle = farbe;
    ctx.beginPath(); ctx.arc(px(uWert), py(i), 6.5, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = farbe; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(px(uWert), py(i)); ctx.lineTo(px(uWert), B); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px(uWert), py(i)); ctx.lineTo(L, py(i)); ctx.stroke();
    ctx.setLineDash([]);
  }

  function beschriftung(text, farbe, y) {
    ctx.fillStyle = farbe; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(text, L + 14, y);
  }

  function mal() {
    achsen();
    const zeigeDraht = (bauteil === "draht" || bauteil === "beide");
    const zeigeLampe = (bauteil === "lampe" || bauteil === "beide");
    if (zeigeDraht) { kurve(draht, "#1565c0"); beschriftung("Konstantandraht (60 Ω)", "#1565c0", T + 22); }
    if (zeigeLampe) { kurve(u => lampe(u), "#c62828"); beschriftung("Glühlämpchen", "#c62828", T + (zeigeDraht ? 42 : 22)); }
    if (zeigeDraht) marke(draht, "#1565c0");
    if (zeigeLampe) marke(u => lampe(u), "#c62828");

    /* Anzeigen */
    document.getElementById("a-u").textContent = komma(uWert, 2) + " V";
    const tagT = document.getElementById("tag-temp");
    if (bauteil === "beide") {
      const d = draht(uWert), l = lampe(uWert);
      document.getElementById("a-i").textContent =
        "Draht " + komma(d.I * 1000, 1) + " mA · Lampe " + komma(l.I * 1000, 1) + " mA";
      document.getElementById("a-r").textContent =
        "Draht " + komma(d.R, 1) + " Ω · Lampe " + komma(l.R, 1) + " Ω";
      document.getElementById("a-t").textContent = komma(l.T, 0) + " K (Lampe)";
      tagT.style.display = "";
    } else if (bauteil === "draht") {
      const d = draht(uWert);
      document.getElementById("a-i").textContent = komma(d.I * 1000, 1) + " mA";
      document.getElementById("a-r").textContent = komma(d.R, 1) + " Ω";
      tagT.style.display = "none";
    } else {
      const l = lampe(uWert);
      document.getElementById("a-i").textContent = komma(l.I * 1000, 1) + " mA";
      document.getElementById("a-r").textContent = komma(l.R, 1) + " Ω";
      document.getElementById("a-t").textContent = komma(l.T, 0) + " K";
      tagT.style.display = "";
    }
  }

  document.getElementById("r-par").addEventListener("input", e => {
    uWert = (+e.target.value) / 10;
    document.getElementById("l-par").textContent = komma(uWert, 1);
    mal();
  });
  document.querySelectorAll("#bauteilwahl button").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#bauteilwahl button").forEach(x => x.classList.remove("an"));
      b.classList.add("an");
      bauteil = b.dataset.bt;
      antworten["bauteilwahl"] = "Messplatz umgeschaltet auf: " + b.textContent;
      mal();
    });
  });
  mal();
})();

/* ---------- Wasserbad mit NTC ---------- */
(function wasserbad() {
  const cv = document.getElementById("c-bad");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  let theta = 20;

  function mal() {
    const R = rNtc(theta);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
    /* Becherglas */
    const bx = 60, by = 28, bw = 250, bh = 150;
    const anteil = (theta - 20) / 80;
    ctx.fillStyle = "rgb(" + Math.round(190 + 60 * anteil) + "," + Math.round(225 - 70 * anteil) + "," + Math.round(245 - 90 * anteil) + ")";
    ctx.fillRect(bx, by + 26, bw, bh - 26);
    ctx.strokeStyle = "#55636e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by); ctx.stroke();
    /* Blasen bei hoher Temperatur */
    if (theta > 70) {
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for (let k = 0; k < 14; k++) {
        const r = 2 + ((k * 37) % 5);
        ctx.beginPath();
        ctx.arc(bx + 20 + ((k * 53) % (bw - 40)), by + 60 + ((k * 29) % (bh - 80)), r, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    /* NTC im Bad */
    ctx.strokeStyle = "#1a2229"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx + 125, by - 10); ctx.lineTo(bx + 125, by + 74); ctx.stroke();
    ctx.fillStyle = "#37474f";
    ctx.beginPath(); ctx.ellipse(bx + 125, by + 84, 13, 16, 0, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("NTC", bx + 125, by + 88);
    /* Thermometer */
    ctx.fillStyle = "#14202a"; ctx.font = "14px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("Wasserbad", bx, by - 10);
    /* Displays */
    function display(x, y, text, breit) {
      ctx.fillStyle = "#101418"; ctx.fillRect(x, y, breit, 44);
      ctx.strokeStyle = "#2b3238"; ctx.lineWidth = 3; ctx.strokeRect(x, y, breit, 44);
      ctx.fillStyle = "#7dff9b"; ctx.font = "bold 24px ui-monospace, monospace"; ctx.textAlign = "right";
      ctx.fillText(text, x + breit - 12, y + 31);
    }
    ctx.fillStyle = "#4a5560"; ctx.font = "13px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("Temperatur ϑ", 380, 52);
    display(380, 58, komma(theta, 0) + " °C", 200);
    ctx.fillStyle = "#4a5560"; ctx.fillText("Widerstand R des NTC", 380, 128);
    display(380, 134, komma(R / 1000, 2) + " kΩ", 200);

    document.getElementById("a-theta").textContent = komma(theta, 0) + " °C";
    document.getElementById("a-rntc").textContent = komma(R / 1000, 2) + " kΩ";
  }
  document.getElementById("r-theta").addEventListener("input", e => {
    theta = +e.target.value;
    document.getElementById("l-theta").textContent = theta;
    mal();
  });
  mal();
})();

/* ---------- Messreihe prüfen und zeichnen ---------- */
let messRichtig = 0;
document.getElementById("k-pruefe-mess").addEventListener("click", () => {
  let gut = 0, ges = 0;
  const punkte = [];
  const thetas = [20, 40, 60, 80, 100];
  document.querySelectorAll("#tab-mess input").forEach((inp, k) => {
    ges++;
    const td = inp.parentElement;
    const soll = parseFloat(inp.dataset.soll), tol = parseFloat(inp.dataset.tol);
    const ist = parseFloat(String(inp.value).replace(",", "."));
    td.classList.remove("ok", "fast");
    if (!isNaN(ist)) {
      punkte.push([thetas[k], ist, Math.abs(ist - soll) <= tol]);
      if (Math.abs(ist - soll) <= tol) { td.classList.add("ok"); gut++; }
      else if (Math.abs(ist - soll) <= 3 * tol) td.classList.add("fast");
    }
  });
  messRichtig = gut;
  const rb = document.getElementById("rueck-mess");
  rb.className = "rueck zeig " + (gut >= ges - 1 ? "gut" : "schlecht");
  rb.innerHTML = "<b>" + gut + " von " + ges + "</b> Werten stimmen (grün). " +
    (gut >= ges - 1 ? "Sauber gearbeitet – das Diagramm ist unten gezeichnet."
      : "Prüft die abweichenden Werte noch einmal: Temperatur genau einstellen und in kΩ ablesen.");
  antworten["messreihe"] = gut + " von " + ges + " Werten korrekt";
  zeichneDiagramm(punkte);
});

function zeichneDiagramm(punkte) {
  const cv = document.getElementById("c-diagramm");
  const ctx = cv.getContext("2d");
  const L = 88, R = 862, T = 26, B = 320;
  const XMIN = 10, XMAX = 110, YMAX = 7;         // °C und kΩ
  const px = t => L + (t - XMIN) / (XMAX - XMIN) * (R - L);
  const py = r => B - r / YMAX * (B - T);
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = "#eef2f5"; ctx.lineWidth = 1;
  for (let t = XMIN; t <= XMAX; t += 10) { ctx.beginPath(); ctx.moveTo(px(t), T); ctx.lineTo(px(t), B); ctx.stroke(); }
  for (let r = 0; r <= YMAX; r += 0.5) { ctx.beginPath(); ctx.moveTo(L, py(r)); ctx.lineTo(R, py(r)); ctx.stroke(); }
  ctx.strokeStyle = "#14202a"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
  ctx.fillStyle = "#14202a"; ctx.font = "13px sans-serif"; ctx.textAlign = "center";
  for (let t = 20; t <= 100; t += 20) ctx.fillText(String(t), px(t), B + 19);
  ctx.textAlign = "right";
  for (let r = 0; r <= YMAX; r += 1) ctx.fillText(String(r), L - 8, py(r) + 4);
  ctx.textAlign = "center"; ctx.font = "14px sans-serif";
  ctx.fillText("Temperatur ϑ in °C", (L + R) / 2, B + 42);
  ctx.save(); ctx.translate(28, (T + B) / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText("Widerstand R in kΩ", 0, 0); ctx.restore();
  /* Modellkurve */
  ctx.strokeStyle = "#9aa7b2"; ctx.lineWidth = 2.4; ctx.setLineDash([7, 5]);
  ctx.beginPath();
  let angesetzt = false;
  for (let k = 0; k <= 200; k++) {
    const t = XMIN + k / 200 * (XMAX - XMIN), r = rNtc(t) / 1000;
    if (r > YMAX) { angesetzt = false; continue; }   // oben abschneiden, nicht flachdrücken
    if (!angesetzt) { ctx.moveTo(px(t), py(r)); angesetzt = true; } else ctx.lineTo(px(t), py(r));
  }
  ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#7a8794"; ctx.font = "13px sans-serif"; ctx.textAlign = "left";
  ctx.fillText("gestrichelt: Modellkurve", L + 300, T + 20);
  /* Eigene Punkte */
  punkte.forEach(([t, r, ok]) => {
    if (r > YMAX) return;
    ctx.fillStyle = ok ? "#1565c0" : "#c62828";
    ctx.beginPath(); ctx.arc(px(t), py(r), 7, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  });
  ctx.fillStyle = "#1565c0"; ctx.font = "bold 13px sans-serif";
  ctx.fillText("blau: eure Werte (rot: weicht ab)", L + 300, T + 40);
}

/* ---------- Quiz ---------- */
const fragen = [
  { f: "Ein Bauteil zeigt bei 4 V einen Widerstand von 80 Ω und bei 8 V einen von 80 Ω. Wie nennt man es?",
    o: ["ohmscher Leiter", "Halbleiter", "NTC", "Kaltleiter"], r: 0,
    e: "Richtig ist „ohmscher Leiter“: derselbe Quotient U/I bei verschiedenen Spannungen. Beachtet aber: Nachgewiesen ist das nur zwischen 4 V und 8 V – bei 200 V könnte es anders aussehen." },
  { f: "Warum steigt der Widerstand der Glühwendel, wenn man die Spannung erhöht?",
    o: ["Weil die Spannung den Widerstand direkt vergrößert.",
        "Weil der Strom die Wendel aufheizt und die Gitteratome dann stärker schwingen.",
        "Weil bei höherer Spannung weniger Elektronen vorhanden sind.",
        "Weil das Glas der Lampe wärmer wird."], r: 1,
    e: "Die Ursache ist die Temperatur, nicht die Spannung. Die Spannung ist nur der Anfang der Kette: mehr Spannung → mehr Strom → mehr Leistung → heißere Wendel → mehr Gitterschwingungen → größerer Widerstand." },
  { f: "Die Kennlinie eines Bauteils ist deutlich gekrümmt. Was gilt dann für R = U/I?",
    o: ["Die Formel gilt nicht mehr, man braucht eine andere.",
        "Die Formel gilt weiterhin, liefert aber für jeden Punkt einen anderen Wert.",
        "Die Formel gilt nur noch für kleine Spannungen.",
        "Die Formel gilt nur für den Mittelwert der Kennlinie."], r: 1,
    e: "R = U/I ist eine Definition und gilt immer. Was bei krummer Kennlinie verloren geht, ist nicht die Formel, sondern die Übertragbarkeit: Der Wert gehört zu genau diesem Betriebspunkt." },
  { f: "Beim Einschalten fließt durch ein Glühlämpchen kurzzeitig ein Vielfaches des Betriebsstroms. Warum?",
    o: ["Weil der Schalter im ersten Moment einen Funken erzeugt.",
        "Weil die Spannung beim Einschalten kurz höher ist.",
        "Weil die Wendel noch kalt und deshalb niederohmig ist.",
        "Weil sich der Strom erst aufbauen muss."], r: 2,
    e: "Die kalte Wendel hat rund 12 Ω statt 131 Ω, also fließt kurz etwa das Elffache. Deshalb sterben Glühlampen fast immer im Moment des Einschaltens." },
  { f: "Der Widerstand eines NTC sinkt beim Erwärmen. Welche Wirkung gewinnt dabei?",
    o: ["Die Gitterschwingungen nehmen ab.",
        "Es werden zusätzliche Ladungsträger frei.",
        "Das Material dehnt sich aus und wird dadurch dicker.",
        "Die Elektronen werden schneller."], r: 1,
    e: "Wärme löst im Halbleiter Elektronen aus ihren Bindungen – die Zahl der Ladungsträger steigt exponentiell. Die Gitterschwingungen nehmen dabei durchaus auch zu; sie verlieren nur gegen diesen Zugewinn." },
  { f: "Warum wirkt Erwärmen bei Metall und Halbleiter entgegengesetzt, obwohl in beiden dasselbe passiert?",
    o: ["Weil Halbleiter keine Gitterschwingungen haben.",
        "Weil im Metall die freien Elektronen schon alle vorhanden sind und kein Nachschub möglich ist.",
        "Weil Metalle Wärme besser leiten als Halbleiter.",
        "Weil im Halbleiter die Atome leichter sind."], r: 1,
    e: "Das ist der Kern der Stunde. Beide Wirkungen gibt es überall – im Metall kann die zweite nur nichts mehr ausrichten, weil das Elektronengas bereits vollständig ist. Wer schon alles hat, kann nur verlieren." },
  { f: "Ein Heizdraht aus Eisen wird im Betrieb rotglühend. Wie verhält sich sein Widerstand gegenüber dem kalten Zustand?",
    o: ["Er ist größer, weil Eisen ein Metall ist.",
        "Er ist kleiner, weil er heiß ist.",
        "Er bleibt gleich, weil Heizdrähte dafür gebaut sind.",
        "Er wird erst größer und dann kleiner."], r: 0,
    e: "Transfer auf einen nicht behandelten Fall: Eisen ist ein Metall, also gilt dieselbe Regel wie für Wolfram – heiß bedeutet hochohmiger. Deshalb ist auch bei Heizgeräten der Einschaltstrom größer als der Betriebsstrom." },
  { f: "Es gibt auch PTC-Bauteile („positive temperature coefficient“). Wie verhält sich ein PTC?",
    o: ["Sein Widerstand sinkt beim Erwärmen, wie beim NTC.",
        "Sein Widerstand bleibt konstant.",
        "Sein Widerstand steigt beim Erwärmen – er verhält sich also wie ein Metall.",
        "Er leitet nur in eine Richtung."], r: 2,
    e: "„Positiver Temperaturkoeffizient“ heißt: R steigt mit der Temperatur, wie beim Metall. Praktischer Nutzen: Ein PTC begrenzt sich selbst – wird er zu warm, drosselt sein wachsender Widerstand den Strom. Genau darum stecken PTCs als Sicherung in vielen Geräten." }
];
let quizPunkte = 0, quizBeantwortet = 0;
const quizAntworten = fragen.map(() => -1);
const quizBox = document.getElementById("quiz");
fragen.forEach((q, i) => {
  const d = document.createElement("div");
  d.className = "quizfrage";
  d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.f + "</p>";
  const mcb = document.createElement("div"); mcb.className = "mc";
  const rb = document.createElement("div"); rb.className = "rueck";
  let erledigt = false;
  q.o.forEach((text, k) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.addEventListener("click", () => {
      if (erledigt) return;
      erledigt = true; quizBeantwortet++;
      quizAntworten[i] = k;
      Array.from(mcb.children).forEach((x, j) => { if (j === q.r) x.classList.add("richtig"); });
      if (k !== q.r) b.classList.add("falsch"); else quizPunkte++;
      rb.className = "rueck zeig " + (k === q.r ? "gut" : "schlecht");
      rb.innerHTML = (k === q.r ? "<b>Richtig.</b> " : "<b>Falsch.</b> ") + q.e;
      const erg = document.getElementById("quiz-ergebnis");
      erg.style.display = "block";
      document.getElementById("quiz-punkte").textContent = quizPunkte + " / " + fragen.length;
      document.getElementById("quiz-text").textContent =
        quizBeantwortet < fragen.length ? "(" + quizBeantwortet + " von " + fragen.length + " beantwortet)"
          : quizPunkte >= 7 ? "– sehr gut, das sitzt."
            : quizPunkte >= 5 ? "– solide. Schaut euch die falschen Erklärungen noch einmal an."
              : "– noch wacklig. Geht zurück zu Phase 6 und lest den Merksatz.";
      antworten["quiz"] = quizPunkte + " von " + fragen.length + " Quizfragen richtig";
    });
    mcb.appendChild(b);
  });
  d.appendChild(mcb); d.appendChild(rb); quizBox.appendChild(d);
});

/* ============================================================
   Protokoll
   ============================================================ */
const PROTOKOLL_VERSION = 3;
const SPEICHER = "kennlinien-protokoll-v3";
const LEHRER_MAIL = "physik@beispielschule.de";
const gestartet = new Date();

function zwei(n) { return String(n).padStart(2, "0"); }
function stempel(d) {
  d = d || new Date();
  return d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()) +
    " " + zwei(d.getHours()) + ":" + zwei(d.getMinutes()) + ":" + zwei(d.getSeconds());
}
function protokolliere(art, feld, wert, zusatz) {
  const e = {
    nr: protokollEintraege.length + 1, zeit: stempel(), art: art,
    feld: feld || "", wert: wert === undefined || wert === null ? "" : String(wert)
  };
  if (zusatz) e.zusatz = String(zusatz);
  protokollEintraege.push(Object.freeze(e));
  chipMalen();
  speichern();
}
function chipMalen() {
  const c = document.getElementById("protokollChip");
  if (!c) return;
  c.textContent = "Protokoll: " + protokollEintraege.length + (exportiert ? " · gesichert" : " Einträge");
  c.classList.toggle("warn", protokollEintraege.length > 4 && !exportiert);
}

/* ---------- Zeichenfelder ---------- */
const zeichnungen = {};
document.querySelectorAll(".zeichenfeld").forEach(aufbauZeichnung);

function aufbauZeichnung(box) {
  const zid = box.dataset.zid;
  const hoehe = parseInt(box.dataset.hoehe || "300", 10);
  const z = { striche: [], farbe: "#1a2229", breite: 3, letztesLog: 0 };
  zeichnungen[zid] = z;

  const wz = document.createElement("div");
  wz.className = "zwerkzeug";
  const titel = document.createElement("span");
  titel.className = "titel"; titel.textContent = box.dataset.titel || "Zeichnung";
  wz.appendChild(titel);

  function knopf(text, wirkung, gruppe) {
    const b = document.createElement("button");
    b.className = "knopf klein" + (gruppe ? " g-" + gruppe : "");
    b.textContent = text;
    b.addEventListener("click", () => {
      if (gruppe) {
        wz.querySelectorAll(".g-" + gruppe).forEach(x => x.classList.remove("aktivw"));
        b.classList.add("aktivw");
      }
      wirkung();
    });
    wz.appendChild(b);
    return b;
  }
  knopf("dünn", () => z.breite = 2, "b" + zid);
  const kDick = knopf("dick", () => z.breite = 5, "b" + zid);
  const kSchwarz = knopf("schwarz", () => z.farbe = "#1a2229", "f" + zid);
  knopf("rot", () => z.farbe = "#c62828", "f" + zid);
  knopf("Strich zurück", () => {
    if (!z.striche.length) return;
    z.striche.pop(); malen(); protokolliere("zeichnung", zid, "Strich zurückgenommen (" + z.striche.length + " Striche)");
    sperrenPruefen();
  });
  knopf("alles löschen", () => {
    if (!z.striche.length) return;
    protokolliere("zeichnung", zid, "Zeichenfeld geleert (vorher " + z.striche.length + " Striche)");
    z.striche = []; malen(); sperrenPruefen();
  });
  kDick.classList.add("aktivw"); z.breite = 5;
  kSchwarz.classList.add("aktivw");
  const status = document.createElement("span");
  status.className = "zstatus"; status.textContent = "0 Striche";
  wz.appendChild(status);

  const cv = document.createElement("canvas");
  cv.width = 1000;
  cv.height = Math.round(hoehe * 1000 / 900);
  box.appendChild(wz); box.appendChild(cv);
  const ctx = cv.getContext("2d");
  z.canvas = cv;

  function malen() {
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#dde4ea";
    for (let x = 25; x < cv.width; x += 25)
      for (let y = 25; y < cv.height; y += 25) ctx.fillRect(x, y, 1.4, 1.4);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const alle = z.striche.concat(z.aktuell ? [z.aktuell] : []);
    alle.forEach(st => {
      ctx.strokeStyle = st.farbe; ctx.lineWidth = st.breite;
      ctx.beginPath();
      st.punkte.forEach((pt, i) => i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y));
      if (st.punkte.length === 1) { ctx.lineTo(st.punkte[0].x + .1, st.punkte[0].y + .1); }
      ctx.stroke();
    });
    status.textContent = z.striche.length + (z.striche.length === 1 ? " Strich" : " Striche");
  }
  z.malen = malen;

  function pos(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height };
  }
  cv.addEventListener("pointerdown", e => {
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    z.aktuell = { farbe: z.farbe, breite: z.breite, punkte: [pos(e)] };
    malen();
  });
  cv.addEventListener("pointermove", e => {
    if (!z.aktuell) return;
    e.preventDefault();
    const p = pos(e), letzt = z.aktuell.punkte[z.aktuell.punkte.length - 1];
    if (Math.abs(p.x - letzt.x) + Math.abs(p.y - letzt.y) < 1.5) return;
    z.aktuell.punkte.push(p); malen();
  });
  function fertig() {
    if (!z.aktuell) return;
    if (z.aktuell.punkte.length >= 1) z.striche.push(z.aktuell);
    z.aktuell = null; malen(); sperrenPruefen(); speichern();
    const jetzt = Date.now();
    if (z.striche.length <= 1 || jetzt - z.letztesLog > 6000) {
      z.letztesLog = jetzt;
      protokolliere("zeichnung", zid, z.striche.length + " Striche gezeichnet");
    }
  }
  cv.addEventListener("pointerup", fertig);
  cv.addEventListener("pointercancel", fertig);
  cv.addEventListener("pointerleave", fertig);
  malen();
}
function zeichnungBild(zid) {
  const z = zeichnungen[zid];
  if (!z || !z.striche.length) return null;
  return z.canvas.toDataURL("image/png");
}

/* ---------- Lösungen sperren ---------- */
const FELDNAMEN = {};
document.querySelectorAll("[data-label]").forEach(el => {
  if (el.id) FELDNAMEN[el.id] = el.dataset.label;
  if (el.dataset.zid) FELDNAMEN["zeichnung:" + el.dataset.zid] = el.dataset.label;
});
document.querySelectorAll(".zeichenfeld").forEach(el => {
  if (el.dataset.zid && !FELDNAMEN["zeichnung:" + el.dataset.zid])
    FELDNAMEN["zeichnung:" + el.dataset.zid] = el.dataset.titel || el.dataset.zid;
});
function feldWert(feld) {
  if (feld.indexOf("zeichnung:") === 0) {
    const z = zeichnungen[feld.slice(10)];
    return z ? z.striche.length + " Striche" : "";
  }
  const el = document.getElementById(feld);
  return el ? (el.value || "").trim() : "";
}
function feldReicht(feld, min) {
  if (feld.indexOf("zeichnung:") === 0) {
    const z = zeichnungen[feld.slice(10)];
    return !!z && z.striche.length >= 3;
  }
  const el = document.getElementById(feld);
  if (!el) return true;
  const v = (el.value || "").trim();
  return v.length >= (el.tagName === "TEXTAREA" ? (min || 40) : 1);
}
const sperren = [];
document.querySelectorAll("details.gesperrt").forEach(d => {
  const sum = d.querySelector("summary");
  const text = sum.innerHTML;
  const felder = (d.dataset.fuer || "").split(",").filter(x => x);
  const min = parseInt(d.dataset.min || "40", 10);
  let warFrei = false;
  sum.innerHTML = '<span class="sperrsymbol">🔒</span> ' + text + ' <span class="schloss"></span>';
  const symbolEl = sum.querySelector(".sperrsymbol");
  const noteEl = sum.querySelector(".schloss");

  function istFrei() { return felder.every(f => feldReicht(f, min)); }

  function pruefe() {
    const fehlt = felder.filter(f => !feldReicht(f, min));
    const frei = fehlt.length === 0;
    d.classList.toggle("gesperrt", !frei);
    d.classList.toggle("frei", frei);
    if (!frei && d.open) d.open = false;
    let note;
    if (frei) note = "– jetzt vergleichen";
    else {
      const namen = fehlt.map(f => FELDNAMEN[f] || f);
      note = "– zuerst ausfüllen: " + namen.join(", ");
      if (fehlt.length === 1 && fehlt[0].indexOf("zeichnung:") !== 0) {
        const el = document.getElementById(fehlt[0]);
        if (el && el.tagName === "TEXTAREA")
          note = "– noch " + Math.max(1, min - (el.value || "").trim().length) + " Zeichen in „" + (FELDNAMEN[fehlt[0]] || fehlt[0]) + "“";
      }
    }
    if (symbolEl.textContent !== (frei ? "🔓" : "🔒")) symbolEl.textContent = frei ? "🔓" : "🔒";
    if (noteEl.textContent !== note) noteEl.textContent = note;
    if (frei && !warFrei) { warFrei = true; }
    return frei;
  }
  sperren.push(pruefe);

  function blockieren(e) {
    if (istFrei()) {
      sperrpause = true;
      setTimeout(() => { sperrpause = false; sperrenPruefen(); }, 0);
      if (!d.open) {
        const schnapp = felder.map(f => (FELDNAMEN[f] || f) + ": " + (feldWert(f) || "(leer)")).join(" | ");
        protokolliere("loesung-geoeffnet", d.dataset.fuer || "", "Stand der eigenen Antwort beim Öffnen der Lösung", schnapp);
      }
      return;
    }
    e.preventDefault();
    d.open = false;
    pruefe();
    d.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" },
      { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 220 });
    protokolliere("loesung-gesperrt", d.dataset.fuer || "", "Lösung angeklickt, aber noch nicht freigeschaltet");
  }
  sum.addEventListener("click", blockieren);
  sum.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") blockieren(e); });
});
let sperrpause = false;
function sperrenPruefen() { if (sperrpause) return; sperren.forEach(f => f()); }

/* ---------- Eingaben erfassen ---------- */
document.querySelectorAll("table.messtabelle").forEach(tab => {
  const kopf = [...tab.querySelectorAll("tr:first-child td, tr:first-child th")].map(t => t.textContent.trim());
  const name = tab.dataset.label || tab.id || "Tabelle";
  tab.querySelectorAll("input").forEach((inp, k) => {
    if (!inp.id) inp.id = (tab.id || "tab") + "-" + k;
    FELDNAMEN[inp.id] = name + " " + (kopf[k + 1] || k + 1) + " °C";
  });
});
const letzteWerte = {};
function erfassen(el) {
  if (!el.id) return;
  const v = (el.value || "").trim();
  if (letzteWerte[el.id] === v) return;
  letzteWerte[el.id] = v;
  protokolliere("eingabe", el.id, v);
}
document.querySelectorAll("textarea, input[type=text], td input, .karte input").forEach(el => {
  if (el.type === "range" || el.id === "tokenfeld") return;
  el.addEventListener("change", () => { erfassen(el); sperrenPruefen(); });
  el.addEventListener("blur", () => { erfassen(el); sperrenPruefen(); });
  el.addEventListener("input", () => { sperrenPruefen(); if (el.tagName === "TEXTAREA") verzoegertErfassen(el); });
});
let erfassTimer = null;
function verzoegertErfassen(el) {
  clearTimeout(erfassTimer);
  erfassTimer = setTimeout(() => erfassen(el), 4000);
}

/* ---------- Speichern / Wiederherstellen ---------- */
function zustand() {
  const felderWerte = {};
  document.querySelectorAll("textarea, input[type=text], td input").forEach(el => {
    if (el.id && el.id !== "tokenfeld" && el.value) felderWerte[el.id] = el.value;
  });
  const striche = {};
  Object.keys(zeichnungen).forEach(zid => { striche[zid] = zeichnungen[zid].striche; });
  return {
    version: PROTOKOLL_VERSION, gestartet: stempel(gestartet), gespeichert: stempel(),
    name: (document.getElementById("i-name") || {}).value || "",
    klasse: (document.getElementById("i-klasse") || {}).value || "",
    felder: felderWerte, striche: striche, eintraege: protokollEintraege
  };
}
let speicherTimer = null;
function speichern() {
  clearTimeout(speicherTimer);
  speicherTimer = setTimeout(() => {
    try { localStorage.setItem(SPEICHER, JSON.stringify(zustand())); } catch (e) { }
  }, 600);
}
function wiederherstellen(z) {
  Object.keys(z.felder || {}).forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = z.felder[id]; letzteWerte[id] = String(z.felder[id]).trim(); }
  });
  Object.keys(z.striche || {}).forEach(zid => {
    if (zeichnungen[zid]) { zeichnungen[zid].striche = z.striche[zid] || []; zeichnungen[zid].malen(); }
  });
  (z.eintraege || []).forEach(e => protokollEintraege.push(Object.freeze(e)));
  protokolliere("wiederhergestellt", "", "Protokoll aus dem Zwischenspeicher fortgesetzt (" + (z.eintraege || []).length + " frühere Einträge)");
  sperrenPruefen(); chipMalen();
}
(function angebotPruefen() {
  let z = null;
  try { const roh = localStorage.getItem(SPEICHER); if (roh) z = JSON.parse(roh); } catch (e) { }
  if (!z || !z.eintraege || !z.eintraege.length) return;
  const banner = document.createElement("div");
  banner.className = "karte warn";
  banner.innerHTML = '<h4>Angefangenes Protokoll gefunden</h4><p>Auf diesem Gerät liegt ein Protokoll von <b>' +
    (z.gespeichert || z.gestartet) + '</b> mit ' + z.eintraege.length + ' Einträgen' +
    (z.name ? ' (' + z.name.replace(/</g, "&lt;") + ')' : '') + '.</p>';
  const w = document.createElement("button"); w.className = "knopf voll"; w.textContent = "Daran weiterarbeiten";
  const n = document.createElement("button"); n.className = "knopf"; n.textContent = "Neu beginnen (löscht das alte)";
  const p = document.createElement("p"); p.appendChild(w); p.appendChild(document.createTextNode(" ")); p.appendChild(n);
  banner.appendChild(p);
  w.addEventListener("click", () => { wiederherstellen(z); banner.remove(); });
  n.addEventListener("click", () => {
    try { localStorage.removeItem(SPEICHER); } catch (e) { }
    protokolliere("neu", "", "Neues Protokoll begonnen, altes verworfen");
    banner.remove();
  });
  const ziel = document.querySelector("section.phase");
  ziel.insertBefore(banner, ziel.children[2]);
})();

/* ---------- Ausgabe: Text, Protokolldatei, Versand ---------- */
function sammleFelder() {
  const liste = [];
  document.querySelectorAll("[data-label]").forEach(el => {
    liste.push([el.id || el.dataset.zid || "", el.dataset.label]);
  });
  return liste;
}
function eintraegeInhalt() {
  const liste = [];
  sammleFelder().forEach(([id, titel]) => {
    if (!id) return;
    let wert = antwortenRoh[id];
    const el = document.getElementById(id);
    if (el && el.tagName === "TABLE") wert = tabellenText(el);
    else if (el && el.value !== undefined) wert = el.value.trim();
    else if (!wert && zeichnungen[id]) {
      wert = zeichnungen[id].striche.length
        ? zeichnungen[id].striche.length + " Striche gezeichnet (Bild im Protokoll)" : "";
    }
    if (!wert || !String(wert).trim()) return;
    liste.push([titel, String(wert).trim()]);
  });
  return liste;
}
function tabellenText(tab) {
  const kopf = [...tab.querySelectorAll("tr:first-child td, tr:first-child th")].map(t => t.textContent.trim());
  const werte = [...tab.querySelectorAll("input")].map(i => (i.value || "").trim());
  return werte.map((w, k) => w ? (kopf[k + 1] || "?") + " °C: " + w + " kΩ" : null).filter(Boolean).join(" · ");
}
function namen() { return ((document.getElementById("i-name") || {}).value || "").trim(); }
function klasse() { return ((document.getElementById("i-klasse") || {}).value || "").trim(); }
function betreff() { return "Physik Kennlinien – " + (namen() || "ohne Namen") + (klasse() ? " (" + klasse() + ")" : ""); }
function dateiname() {
  const roh = "Protokoll_Kennlinien_" + (namen() || "ohneNamen") + (klasse() ? "_" + klasse() : "");
  return roh.replace(/[^A-Za-z0-9_äöüÄÖÜß-]+/g, "_").slice(0, 80);
}
function textFassung() {
  let t = "Ergebnisse Physik – Kennlinien (Konstantandraht, Glühlämpchen, NTC)\n";
  t += "Namen: " + (namen() || "ohne Namen") + "\nKlasse: " + (klasse() || "–") + "\n";
  t += "Bearbeitet: " + stempel(gestartet) + " bis " + stempel() + "\n";
  t += "----------------------------------------\n";
  eintraegeInhalt().forEach(([titel, wert]) => { t += "\n" + titel + ":\n" + wert + "\n"; });
  const gez = Object.keys(zeichnungen).filter(z => zeichnungen[z].striche.length);
  t += "\nZeichnungen: " + (gez.length ? gez.join(", ") + " (nur in der Protokolldatei enthalten, nicht in dieser Textmail)" : "keine");
  t += "\nProtokolleinträge: " + protokollEintraege.length + "\n";
  t += "----------------------------------------\n";
  return t;
}
function sicher(x) {
  return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function protokollHtml() {
  const z = zustand();
  const bilder = Object.keys(zeichnungen).map(zid => {
    const d = zeichnungBild(zid);
    return d ? '<figure><figcaption>' + sicher(FELDNAMEN["zeichnung:" + zid] || zid) +
      ' – ' + zeichnungen[zid].striche.length + ' Striche</figcaption><img src="' + d + '" alt="Zeichnung ' + sicher(zid) + '"></figure>' : "";
  }).join("");
  const antwortenHtml = eintraegeInhalt().map(([t, w]) =>
    "<h3>" + sicher(t) + "</h3><p>" + sicher(w).replace(/\n/g, "<br>") + "</p>").join("");
  const logHtml = protokollEintraege.map(e =>
    "<tr><td>" + e.nr + "</td><td>" + sicher(e.zeit) + "</td><td>" + sicher(e.art) + "</td><td>" +
    sicher(e.feld) + "</td><td>" + sicher(e.wert) + (e.zusatz ? "<br><i>" + sicher(e.zusatz) + "</i>" : "") + "</td></tr>").join("");
  return '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">' +
    '<title>' + sicher(betreff()) + '</title><style>' +
    'body{font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem;color:#1a2229;line-height:1.5}' +
    'h1{font-size:1.3rem;color:#0b5aa0}h2{font-size:1.05rem;color:#0b5aa0;border-bottom:1px solid #cfd8de;padding-bottom:.2rem;margin-top:2rem}' +
    'h3{font-size:.95rem;margin:1rem 0 .2rem}p{margin:.2rem 0 .6rem}' +
    'table{border-collapse:collapse;width:100%;font-size:.8rem}td,th{border:1px solid #cfd8de;padding:.25rem .4rem;text-align:left;vertical-align:top}' +
    'th{background:#e8f1f9}figure{margin:1rem 0}figcaption{font-size:.85rem;color:#4a5560;margin-bottom:.2rem}' +
    'img{max-width:100%;border:1px solid #cfd8de;border-radius:6px}' +
    'code{font-size:.75rem;word-break:break-all}' +
    '.kopf{background:#e8f1f9;border:1px solid #8fbde0;border-radius:8px;padding:.6rem .9rem}</style></head><body>' +
    '<h1>Physik – Kennlinien: Protokoll der Doppelstunde</h1>' +
    '<div class="kopf"><b>Namen:</b> ' + sicher(namen() || "ohne Namen") +
    ' &nbsp;·&nbsp; <b>Klasse:</b> ' + sicher(klasse() || "–") +
    '<br><b>Bearbeitet:</b> ' + sicher(stempel(gestartet)) + " bis " + sicher(stempel()) +
    ' &nbsp;·&nbsp; <b>Protokolleinträge:</b> ' + protokollEintraege.length + '</div>' +
    (letzterToken ? '<h2>Ergebnis-Code</h2><p><code>' + sicher(letzterToken) + '</code></p>' : '') +
    '<h2>Antworten</h2>' + (antwortenHtml || "<p>keine Eingaben</p>") +
    '<h2>Zeichnungen</h2>' + (bilder || "<p>keine Zeichnungen</p>") +
    '<h2>Verlaufsprotokoll</h2>' +
    '<p style="font-size:.85rem;color:#4a5560">Jeder Eintrag wurde beim Entstehen angehängt und danach nicht mehr verändert. ' +
    'Einträge der Art <i>loesung-geoeffnet</i> halten fest, was zum Zeitpunkt des Öffnens einer Musterlösung im eigenen Feld stand.</p>' +
    '<table><tr><th>Nr.</th><th>Zeit</th><th>Art</th><th>Feld</th><th>Inhalt</th></tr>' + logHtml + '</table>' +
    '<h2>Rohdaten</h2><p style="font-size:.85rem;color:#4a5560">Maschinenlesbare Fassung dieses Protokolls (JSON, ohne Bilder):</p>' +
    '<script type="application/json" id="rohdaten">' + JSON.stringify(z).replace(/</g, "\\u003c") + '<\/script>' +
    '<p style="font-size:.8rem;color:#607080">Erzeugt vom Selbstlern-Material: Kennlinien.</p></body></html>';
}
function herunterladen(name, inhalt, typ) {
  const b = new Blob([inhalt], { type: typ });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}
function nameFehlt() {
  if (namen()) return false;
  hinweis("<b style='color:#c62828'>Bitte zuerst die Namen eintragen</b> – sonst weiß die Lehrkraft nicht, von wem die Abgabe kommt.");
  const el = document.getElementById("i-name"); el.focus(); el.scrollIntoView({ block: "center" });
  return true;
}
function hinweis(html) { document.getElementById("mail-hinweis").innerHTML = html; }
function tokenHinweis(html) { document.getElementById("token-hinweis").innerHTML = html; }

/* ============================================================
   Ergebnis-Token – serverlose Auswertung
   Trägt die Diagnose (Auswahlen, Zahlen, Exit-Ticket), nicht die
   vollständigen Aufsätze. Format und Kodierung stehen in bau/token.js
   und sind in der Auswertungsdatei identisch.
   ============================================================ */
/*<<<TOKEN_BAUSTEIN>>>*/

let letzterToken = "";

function textVon(id) {
  const el = document.getElementById(id);
  return el ? (el.value || "").trim() : "";
}
function kuerze(s, n) {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}
function tokenDaten() {
  const tl = {};
  ["t-vermutung", "t-k1", "t-k2", "t-einschalt", "t-auswertung", "t-gegen",
   "t-a2", "t-a3", "t-a4", "t-a5"].forEach(id => {
    tl[id.replace("t-", "")] = textVon(id).length;
  });
  const mess = [...document.querySelectorAll("#tab-mess input")].map(i => {
    const v = parseFloat(String(i.value).replace(",", "."));
    return isNaN(v) ? null : Math.round(v * 100) / 100;
  });
  const zGezeichnet = Object.keys(zeichnungen).filter(z => zeichnungen[z].striche.length).length;
  return {
    v: 1, k: "kennlinien",
    n: kuerze(namen(), 60), c: kuerze(klasse(), 12),
    b: stempel(gestartet).slice(0, 16),
    d: Math.max(0, Math.round((Date.now() - gestartet.getTime()) / 60000)),
    p: tokenWahl["mc-prognose"] === undefined ? -1 : tokenWahl["mc-prognose"],
    s: tokenWahl["mc-check"] === undefined ? -1 : tokenWahl["mc-check"],
    q: quizAntworten, qp: quizPunkte,
    m: mess, mk: messRichtig,
    lo: protokollEintraege.filter(e => e.art === "loesung-geoeffnet").length,
    lg: protokollEintraege.filter(e => e.art === "loesung-gesperrt").length,
    z: zGezeichnet,
    tl: tl,
    e1: kuerze(textVon("t-exit1"), 240),
    e2: kuerze(textVon("t-exit2"), 240),
    u: kuerze(textVon("t-unklar"), 160)
  };
}
async function tokenErzeugen() {
  erfassenAlle();
  letzterToken = await tokenAusObjekt(tokenDaten());
  document.getElementById("tokenfeld").value = letzterToken;
  exportiert = true; chipMalen();
  protokolliere("abgabe", "token", "Ergebnis-Code erzeugt (" + letzterToken.length + " Zeichen)");
  return letzterToken;
}
document.getElementById("k-token").addEventListener("click", async () => {
  if (nameFehlt()) { tokenHinweis("<b style='color:#c62828'>Erst die Namen eintragen</b>, dann den Code erzeugen."); return; }
  await tokenErzeugen();
  tokenHinweis("<b>Code erzeugt</b> (" + letzterToken.length + " Zeichen). Jetzt „Code kopieren“ und in eine Mail oder den Klassenchat einfügen. " +
    "Der Code enthält eure Auswahlen, Messwerte und das Exit-Ticket – keine Zeichnungen.");
  document.getElementById("tokenfeld").scrollIntoView({ block: "center", behavior: "smooth" });
});
document.getElementById("k-token-kopieren").addEventListener("click", async () => {
  if (!letzterToken) { if (nameFehlt()) return; await tokenErzeugen(); }
  kopieren(letzterToken);
  tokenHinweis("<b>Code kopiert.</b> In eine Mail an <b>" + LEHRER_MAIL + "</b> oder in den Klassenchat einfügen.");
});
document.getElementById("k-token-mail").addEventListener("click", async () => {
  if (!letzterToken) { if (nameFehlt()) return; await tokenErzeugen(); }
  const koerper = "Ergebnis-Code der Physikstunde (Kennlinien):\n\n" + letzterToken + "\n";
  window.location.href = "mailto:" + LEHRER_MAIL + "?subject=" + encodeURIComponent(betreff()) +
    "&body=" + encodeURIComponent(koerper);
  protokolliere("abgabe", "token-mail", "Ergebnis-Code per Mail geöffnet");
  tokenHinweis("Das Mailprogramm öffnet sich mit dem Code im Text. Absenden nicht vergessen.");
});

document.getElementById("k-protokoll").addEventListener("click", () => {
  if (nameFehlt()) return;
  erfassenAlle();
  herunterladen(dateiname() + ".html", protokollHtml(), "text/html");
  exportiert = true; chipMalen();
  protokolliere("abgabe", "protokoll", "Protokolldatei erzeugt: " + dateiname() + ".html");
  hinweis("<b>Protokoll gespeichert</b> als <b>" + dateiname() + ".html</b> (auf dem iPad in der Dateien-App unter „Downloads“). Jetzt Schritt 2: Senden / Teilen.");
});
document.getElementById("k-json").addEventListener("click", () => {
  if (nameFehlt()) return;
  erfassenAlle();
  const roh = zustand();
  roh.zeichnungen = {};
  Object.keys(zeichnungen).forEach(zid => { const d = zeichnungBild(zid); if (d) roh.zeichnungen[zid] = d; });
  herunterladen(dateiname() + ".json", JSON.stringify(roh, null, 2), "application/json");
  exportiert = true; chipMalen();
  protokolliere("abgabe", "json", "Rohdaten erzeugt: " + dateiname() + ".json");
});
document.getElementById("k-teilen").addEventListener("click", async () => {
  if (nameFehlt()) return;
  erfassenAlle();
  const datei = new File([protokollHtml()], dateiname() + ".html", { type: "text/html" });
  const daten = { title: betreff(), text: "Protokoll der Physikstunde (Kennlinien) – bitte an " + LEHRER_MAIL + " senden.\n\n" + textFassung(), files: [datei] };
  try {
    if (navigator.canShare && navigator.canShare({ files: [datei] })) {
      await navigator.share(daten);
      exportiert = true; chipMalen();
      protokolliere("abgabe", "teilen", "Teilen-Dialog geöffnet, Datei angehängt");
      hinweis("Wählt im Teilen-Dialog <b>Mail</b>, tragt <b>" + LEHRER_MAIL + "</b> als Empfänger ein und sendet. Der Anhang ist euer Protokoll.");
      return;
    }
  } catch (e) {
    protokolliere("abgabe", "teilen", "Teilen abgebrochen oder nicht möglich");
    hinweis("Teilen wurde abgebrochen. Zweiter Weg: „Protokoll speichern“, dann selbst eine Mail an <b>" + LEHRER_MAIL + "</b> schreiben und die Datei anhängen.");
    return;
  }
  herunterladen(dateiname() + ".html", protokollHtml(), "text/html");
  exportiert = true; chipMalen();
  protokolliere("abgabe", "teilen-ersatz", "Teilen nicht verfügbar, Datei heruntergeladen");
  hinweis("Dieses Gerät kann nicht direkt teilen. Das Protokoll wurde <b>gespeichert</b>: schreibt eine Mail an <b>" +
    LEHRER_MAIL + "</b> und hängt die Datei <b>" + dateiname() + ".html</b> an.");
});
document.getElementById("k-adresse").addEventListener("click", () => {
  kopieren(LEHRER_MAIL);
  hinweis("Adresse <b>" + LEHRER_MAIL + "</b> kopiert – im Mailprogramm ins Feld „An“ einfügen.");
});
document.getElementById("k-mail").addEventListener("click", () => {
  if (nameFehlt()) return;
  erfassenAlle();
  const koerper = textFassung();
  const url = "mailto:" + LEHRER_MAIL + "?subject=" + encodeURIComponent(betreff()) + "&body=" + encodeURIComponent(koerper);
  protokolliere("abgabe", "mailto", "Textmail geöffnet (ohne Zeichnungen)");
  if (url.length > 1900) {
    kopieren(koerper);
    hinweis("Der Text ist lang und wurde <b>kopiert</b>. Mailprogramm öffnet sich – Text mit Einfügen ergänzen. <b>Achtung:</b> Zeichnungen sind in dieser Textmail nicht enthalten, dafür Weg 2 benutzen.");
    window.location.href = "mailto:" + LEHRER_MAIL + "?subject=" + encodeURIComponent(betreff());
    return;
  }
  window.location.href = url;
  hinweis("<b>Achtung:</b> Diese Textmail enthält <b>keine Zeichnungen</b>. Wenn ihr bei A1 gezeichnet habt, benutzt zusätzlich Weg 2.");
});
document.getElementById("k-kopieren").addEventListener("click", () => {
  erfassenAlle(); kopieren(textFassung());
  hinweis("<b>Text kopiert.</b> In eine Mail an <b>" + LEHRER_MAIL + "</b> einfügen. Zeichnungen fehlen darin – dafür Weg 2.");
});
function erfassenAlle() {
  document.querySelectorAll("textarea, input[type=text], td input").forEach(el => {
    if (el.id && el.id !== "tokenfeld") erfassen(el);
  });
}
function kopieren(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => notfallKopie(text));
  } else notfallKopie(text);
}
function notfallKopie(text) {
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.left = "-9999px";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (e) { }
  document.body.removeChild(ta);
}

document.getElementById("k-zusammenfassung").addEventListener("click", () => {
  erfassenAlle();
  let html = '<div class="karte blau"><h4>Meine Ergebnisse</h4>' +
    '<p><b>Namen:</b> ' + (sicher(namen()) || "______________________") +
    ' &nbsp;<b>Klasse:</b> ' + (sicher(klasse()) || "________") +
    ' &nbsp;<b>Protokolleinträge:</b> ' + protokollEintraege.length + '</p>';
  eintraegeInhalt().forEach(([t, w]) => {
    html += '<p style="margin:.7rem 0 0"><b>' + sicher(t) + ":</b><br>" + sicher(w).replace(/\n/g, "<br>") + "</p>";
  });
  Object.keys(zeichnungen).forEach(zid => {
    const d = zeichnungBild(zid);
    if (d) html += '<p style="margin:.7rem 0 0"><b>' + sicher(FELDNAMEN["zeichnung:" + zid] || zid) +
      ':</b><br><img src="' + d + '" style="max-width:100%;border:1px solid #d3dae0;border-radius:6px"></p>';
  });
  html += "</div>";
  const box = document.getElementById("ausgabe");
  box.innerHTML = html;
  box.scrollIntoView({ behavior: "smooth" });
});
document.getElementById("k-drucken").addEventListener("click", () => window.print());

window.addEventListener("beforeunload", e => {
  if (protokollEintraege.length > 4 && !exportiert) { e.preventDefault(); e.returnValue = ""; return ""; }
});
protokolliere("start", "", "Doppelstunde geöffnet");
sperrenPruefen();

/* ---------- Start ---------- */
zeige(0);
