/* ===========================================================================
   Ergebnis-Token – gemeinsamer Baustein für Schülerdatei und Auswertungsdatei.
   Wird von bau/einbetten.py in beide HTML-Dateien hineinkopiert, damit beide
   garantiert dasselbe Format sprechen und es keine zweite Wahrheit gibt.

   Format:   KL1C.<base64url>   komprimiert (deflate-raw)
             KL1R.<base64url>   unkomprimiert (Rückfallebene)

   Entwurfsentscheidung: Der Token trägt die DIAGNOSE (Auswahlen, Zahlen,
   Exit-Ticket), nicht die vollständigen Aufsätze. Die ausführlichen Antworten
   und die Zeichnungen gehen weiterhin als Protokolldatei per Mail. Der Token
   ist das, was die Lehrkraft in der Stunde in 30 Sekunden auswerten kann.
   =========================================================================== */

const TOKEN_MUSTER = /KL1[CR]\.[A-Za-z0-9_-]{16,}/g;

function b64urlKodieren(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDekodieren(text) {
  let s = String(text).replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const roh = atob(s);
  const out = new Uint8Array(roh.length);
  for (let i = 0; i < roh.length; i++) out[i] = roh.charCodeAt(i);
  return out;
}

/* deflate-raw gibt es in Safari ab 16.4 und in Chrome ab 80. Fehlt es, wird
   unkomprimiert kodiert – der Token wird dann länger, bleibt aber gültig. */
async function tokenAusObjekt(objekt) {
  const roh = new TextEncoder().encode(JSON.stringify(objekt));
  let art = "R", daten = roh;
  try {
    if (typeof CompressionStream === "function") {
      const cs = new CompressionStream("deflate-raw");
      const w = cs.writable.getWriter();
      w.write(roh); w.close();
      const komp = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      if (komp.length < roh.length) { art = "C"; daten = komp; }
    }
  } catch (e) { /* Rückfall auf unkomprimiert */ }
  return "KL1" + art + "." + b64urlKodieren(daten);
}

async function objektAusToken(token) {
  const t = String(token).trim();
  if (!/^KL1[CR]\./.test(t)) throw new Error("kein KL1-Code");
  const art = t[3];
  let bytes;
  try {
    bytes = b64urlDekodieren(t.slice(5));
  } catch (e) {
    throw new Error("Code enthält ungültige Zeichen – beim Kopieren wohl etwas verlorengegangen");
  }
  let roh = bytes;
  if (art === "C") {
    if (typeof DecompressionStream !== "function")
      throw new Error("Dieser Browser kann komprimierte Codes nicht lesen (DecompressionStream fehlt). "
        + "Der Code lässt sich in einem aktuellen Safari oder Chrome öffnen.");
    const ds = new DecompressionStream("deflate-raw");
    const w = ds.writable.getWriter();
    /* Beide Zusagen abfangen: bei beschädigten Daten lehnt der Writer ab, und
       eine unbehandelte Ablehnung würde als Seitenfehler nach oben schlagen. */
    w.write(bytes).catch(() => { });
    w.close().catch(() => { });
    try {
      roh = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    } catch (e) {
      throw new Error("Code beschädigt oder abgeschnitten – häufigste Ursache: "
        + "das Mailprogramm hat eine lange Zeile umbrochen");
    }
  }
  let text;
  try {
    text = new TextDecoder().decode(roh);
  } catch (e) {
    throw new Error("Code beschädigt (keine lesbaren Zeichen)");
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error("Code unvollständig – der Inhalt ließ sich nicht lesen");
  }
}
