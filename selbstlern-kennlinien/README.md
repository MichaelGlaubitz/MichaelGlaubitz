# Selbstlern-Doppelstunde: Kennlinien

Konstantandraht, Glühlämpchen, NTC · Physik Klasse 9/10 · 90 Minuten

Eine Doppelstunde, die ohne Vorbereitung, ohne Realexperiment, ohne Login und
**ohne Server** läuft – und trotzdem eine Klassenauswertung liefert.

## Die fünf Dateien

| Datei | Für wen | Zweck |
|---|---|---|
| `kennlinien-stunde.html` | Schüler | interaktive Fassung, eine autarke Datei, läuft offline |
| `kennlinien-auswertung.html` | Lehrkraft | Klassenübersicht aus den Ergebnis-Codes, ebenfalls offline |
| `kennlinien-schuelerheft.pdf` | Schüler | Papierfassung, 10 Seiten, zum Beschreiben auf dem iPad |
| `kennlinien-loesungsheft.pdf` | Schüler | Lösungen, 5 Seiten, **separate Datei** – erst am Ende freigeben |
| `kennlinien-lehrerblatt.pdf` | Lehrkraft | 3 Seiten: Ablauf, Fehlvorstellungen, Modellgrenzen |

Interaktive Fassung und Schülerheft decken **denselben** Ablauf ab. Wenn die
Technik streikt, tauscht man sie gegeneinander aus.

## Vor dem ersten Einsatz

Eine Änderung genügt: In `kennlinien-stunde.html` steht an drei Stellen
`physik@beispielschule.de`. Einmal suchen und ersetzen.

## Die serverlose Auswertung

Der interessante Teil. Statt Schülerdaten über einen Server laufen zu lassen,
erzeugt die Schülerdatei am Ende einen **Ergebnis-Code**: rund 600 Zeichen
Text, der Auswahlen, Messwerte, Quizergebnis und Exit-Ticket trägt.

```
KL1C.NczBaoNAFIXhVxnO-mS4Mxq19xm6DHQRsjDR2Wx8-04VXHTn97…
```

Format: `KL1` + `C` (deflate-komprimiert) oder `R` (unkomprimiert, Rückfall für
alte Browser) + `.` + base64url.

Die Codes kommen an, wie sie wollen – Mail, Klassenchat, geteiltes Dokument.
Die Lehrkraft fügt den **gesamten Textwust** in `kennlinien-auswertung.html`
ein; die Codes werden per Muster herausgefiltert, Anreden und Signaturen
stören nicht. Ergebnis: Quizfragen nach Fehlerquote sortiert, Verteilung der
Einstiegsprognose, Trefferquote je Messpunkt, sortierbare Klassentabelle,
Exit-Tickets mit markierten Schlüsselwörtern, CSV-Export.

**Warum ohne Server:** Sobald Schülerdaten über einen fremden Server laufen,
wird dessen Betreiber Auftragsverarbeiter – mit AV-Vertrag je Schule,
Verarbeitungsverzeichnis und Freigabe durch den Datenschutzbeauftragten. Eine
Datei, die offline im Browser rechnet, braucht nichts davon: Die Lehrkraft
bleibt Verantwortlicher, so wie bei jedem Heft. Der Verzicht auf den Server
ist hier keine Einschränkung, sondern die Voraussetzung dafür, dass eine
einzelne Lehrkraft das Material an einem Dienstag einsetzen kann.

Grenze: Der Code trägt die **Diagnose**, nicht die Aufsätze. Zeichnungen und
lange Freitexte gehen weiterhin als Protokolldatei per Mail (Weg 2 in der
Schülerfassung).

## Neu bauen

```bash
cd bau
python3 modell_pruefen.py        # Physik numerisch prüfen – muss grün sein
python3 einbetten.py             # Schüler- und Auswertungsdatei zusammensetzen
node   standbilder.mjs           # Standbilder aus der interaktiven Fassung ziehen
python3 hefte.py                 # A4-HTML der drei Hefte
node   $SKILL/assets/messe_seiten.mjs schuelerheft.html    # Seitenüberlauf
node   $SKILL/assets/nach_pdf.mjs     schuelerheft.html ../kennlinien-schuelerheft.pdf
```

`bau/umgebung.sh` setzt die Pfade für Playwright und die Skill-Skripte.
`bau/token.js` ist der gemeinsame Baustein für Ergebnis-Codes und wird beim
Bauen in **beide** HTML-Dateien kopiert, damit es keine zweite Wahrheit gibt.

## Was geprüft ist

* **Physikmodell** numerisch: Monotonie über den ganzen Parameterbereich,
  Warm/Kalt-Verhältnis 10,9, Wendeltemperatur 2499 K unter dem Schmelzpunkt von
  Wolfram, NTC-Faktor 12,9 über 80 K.
* **Interaktive Fassung** headless: Phasenrouting, alle 9 Lösungssperren vor und
  nach dem Ausfüllen, Zeichenfelder, Protokoll, keine Konsolenfehler.
* **Ergebnis-Code** Ende zu Ende im Browser, dazu beschädigte, abgeschnittene,
  verfälschte, fremde und unkomprimierte Codes.
* **PDFs**: kein Seitenüberlauf, Seitenzahl im PDF stimmt mit den Seitencontainern
  überein.

Nicht geprüft: echte Schul-iPads (Teilen-Dialog, Dateien-App, Mail-App),
verwaltete Browser mit gesperrtem Zwischenspeicher, sehr kleine Displays.
