#!/usr/bin/env python3
"""Setzt die Schuelerdatei aus den Bauteilen zusammen und kopiert den
gemeinsamen Token-Baustein an die markierte Stelle. So sprechen Schueler-
und Auswertungsdatei garantiert dasselbe Format."""
import pathlib
import re

HIER = pathlib.Path(__file__).parent
token = (HIER / "token.js").read_text(encoding="utf-8")
MARKE = "/*<<<TOKEN_BAUSTEIN>>>*/"


def lies(name):
    return (HIER / name).read_text(encoding="utf-8")


def mit_token(skript, quelle):
    if MARKE not in skript:
        raise SystemExit(f"Marke {MARKE} fehlt in {quelle}")
    return skript.replace(MARKE, token)


def schreibe(ziel, doc):
    offen = re.findall(r"\{\{[^}]{1,60}\}\}", doc)
    if offen:
        raise SystemExit(f"Offene Platzhalter in {ziel.name}: " + ", ".join(sorted(set(offen))[:8]))
    ziel.write_text(doc, encoding="utf-8")
    print("geschrieben:", ziel.name, "-", len(doc), "Zeichen")


# ------------------------------------------------------------ Schuelerdatei
schreibe(
    HIER.parent / "kennlinien-stunde.html",
    lies("teil1_kopf.html") + lies("teil2_mitte.html") + lies("teil3_schluss.html")
    + "\n<script>\n" + mit_token(lies("teil4_script.js"), "teil4_script.js")
    + "\n</script>\n</body>\n</html>\n",
)

# --------------------------------------------------------- Auswertungsdatei
schreibe(
    HIER.parent / "kennlinien-auswertung.html",
    lies("aus1_kopf.html")
    + "\n<script>\n" + mit_token(lies("aus2_script.js"), "aus2_script.js")
    + "\n</script>\n</body>\n</html>\n",
)
