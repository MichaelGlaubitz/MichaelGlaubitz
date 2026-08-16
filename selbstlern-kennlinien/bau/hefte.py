#!/usr/bin/env python3
"""Baut Schuelerheft, Loesungsheft und Lehrerblatt als A4-HTML.
   Danach:  node messe_seiten.mjs <datei>   und   node nach_pdf.mjs <datei> <pdf>"""
import pathlib
import sys

sys.path.insert(0, "/root/.claude/skills/synced/selbstlern-doppelstunde/assets")
import druckbau as D                                            # noqa: E402
from druckbau import (kasten, linien, kreuz, anzeige, anzeigenstreifen,   # noqa: E402
                      eingabetabelle, achsenraster, punktraster,
                      quizseite, exitticket, seite, schreibe, bild)

HIER = pathlib.Path(__file__).parent
D.BILDER = HIER / "bilder"
FACH = "Physik · Kennlinien"
QUELLE = "Selbstlernmaterial Kennlinien · Modellwerte, keine Messwerte"
MAIL = "physik@beispielschule.de"

# --------------------------------------------------------------------- Daten
NTC = [(20, "5,74"), (40, "2,68"), (60, "1,37"), (80, "0,76"), (100, "0,44")]

QUIZ = [
    ("Ein Bauteil zeigt bei 4 V und bei 8 V jeweils 80 Ω. Wie nennt man es?",
     ["ohmscher Leiter", "Halbleiter", "NTC", "Kaltleiter"]),
    ("Warum steigt der Widerstand der Glühwendel bei höherer Spannung?",
     ["Die Spannung vergrößert R direkt.", "Der Strom heizt die Wendel auf.",
      "Es sind weniger Elektronen da.", "Das Glas wird wärmer."]),
    ("Die Kennlinie ist gekrümmt. Was gilt für R = U/I?",
     ["Die Formel gilt nicht mehr.", "Sie gilt, liefert aber je Punkt einen anderen Wert.",
      "Sie gilt nur für kleine U.", "Sie gilt nur im Mittel."]),
    ("Warum fließt beim Einschalten kurz ein Vielfaches des Betriebsstroms?",
     ["Der Schalter funkt.", "Die Spannung ist kurz höher.",
      "Die Wendel ist noch kalt und niederohmig.", "Der Strom muss sich aufbauen."]),
    ("Der Widerstand eines NTC sinkt beim Erwärmen. Welche Wirkung gewinnt?",
     ["Gitterschwingungen nehmen ab.", "Es werden Ladungsträger frei.",
      "Das Material dehnt sich aus.", "Die Elektronen werden schneller."]),
    ("Warum wirkt Erwärmen bei Metall und Halbleiter entgegengesetzt?",
     ["Halbleiter haben keine Gitterschwingungen.",
      "Im Metall sind die freien Elektronen schon alle da.",
      "Metalle leiten Wärme besser.", "Im Halbleiter sind die Atome leichter."]),
    ("Ein Heizdraht aus Eisen glüht rot. Sein Widerstand ist gegenüber kalt …",
     ["größer, Eisen ist ein Metall.", "kleiner, weil er heiß ist.",
      "gleich, dafür sind Heizdrähte gebaut.", "erst größer, dann kleiner."]),
    ("Wie verhält sich ein PTC („positive temperature coefficient“)?",
     ["R sinkt beim Erwärmen.", "R bleibt konstant.",
      "R steigt beim Erwärmen, wie bei Metall.", "Er leitet nur in eine Richtung."]),
]


def sp(text, art="frage", titel=None):
    return kasten(text, art=art, titel=titel)


# ====================================================================== HEFT
def schuelerheft():
    S, G = [], 10

    # ---- Seite 1: Einstieg
    S.append(seite(f"""
      <h1>Zwei Bauteile, eine Messung – und zwei völlig verschiedene Wahrheiten</h1>
      <p class="klein">Kennlinien von Konstantandraht, Glühlämpchen und NTC · Doppelstunde 90 Minuten</p>
      {kasten('<b>Die Frage:</b> Man legt an einen Konstantandraht und an ein Glühlämpchen '
              '<b>2 Volt</b> an und misst den Widerstand. Heraus kommen 60,0 Ω und 62,5 Ω – '
              'praktisch dasselbe. Darf man daraus schließen, dass sich die beiden gleich verhalten?',
              art="blau", titel="Worum es geht")}
      <div class="kaesten">
        <div>{anzeigenstreifen([("Draht: U", "2,00 V"), ("Draht: I", "33,3 mA")], "", praefix="")}
             <p class="klein" style="text-align:center"><b>R = 60,0 Ω</b></p></div>
        <div>{anzeigenstreifen([("Lampe: U", "2,00 V"), ("Lampe: I", "32,0 mA")], "", praefix="")}
             <p class="klein" style="text-align:center"><b>R = 62,5 Ω</b></p></div>
      </div>
      <h3>Eure Prognose – zuerst raten, dann prüfen</h3>
      <p>Die Spannung wird auf <b>12 Volt</b> erhöht. Was zeigen die Widerstände dann? Kreuzt an:</p>
      {kreuz("Beide zeigen wieder fast denselben Widerstand – er ist eine Eigenschaft des Bauteils.")}
      {kreuz("Der Draht bleibt bei 60 Ω, das Lämpchen kommt auf über 130 Ω.")}
      {kreuz("Beim Lämpchen sinkt der Widerstand, weil mehr Strom fließt.")}
      {kreuz("Beide Widerstände steigen, weil die Spannung sechsmal so groß ist.")}
      <p style="margin-top:2mm"><b>Begründet in einem Satz, warum:</b></p>
      {linien(2)}
      {kasten('<b>Lösungsheft:</b> Ihr bekommt es am Ende der Stunde. Erst selbst denken – eine '
              'gelesene Lösung fühlt sich richtig an, eine selbst gedachte sitzt.',
              art="merk", titel="Spielregel")}
      <table>
        <tr><th>Teil</th><th>Inhalt</th><th>Zeit</th></tr>
        <tr><td class="c">1</td><td>Einstieg: die Messung bei 2 V</td><td class="c">6 min</td></tr>
        <tr><td class="c">2</td><td>Messplatz: Kennlinien aufnehmen</td><td class="c">12 min</td></tr>
        <tr><td class="c">3</td><td>Einschaltstrom</td><td class="c">7 min</td></tr>
        <tr><td class="c">4</td><td>Messreihe NTC</td><td class="c">15 min</td></tr>
        <tr><td class="c">5</td><td>Gegenläufigkeit</td><td class="c">10 min</td></tr>
        <tr><td class="c">6</td><td>Merksatz</td><td class="c">7 min</td></tr>
        <tr><td class="c">7–9</td><td>Aufgaben, Quiz, Exit-Ticket</td><td class="c">30 min</td></tr>
      </table>
    """, nr=1, gesamt=G, fach_thema=FACH, teil="Teil 1: Einstieg", quelle=QUELLE, zeit="6 Minuten"))

    # ---- Seite 2: Messplatz
    S.append(seite(f"""
      <h2>Teil 2 · Der Messplatz</h2>
      <p>Unten seht ihr die Anzeigen des Messplatzes bei zwei Spannungen. Tragt die fehlenden
      Widerstände ein – rechnet mit <b>R = U / I</b>.</p>
      <h3>Konstantandraht</h3>
      {anzeigenstreifen([("2 V", "33,3 mA"), ("12 V", "200,0 mA")], "", praefix="bei ")}
      <table><tr><th>U</th><td class="c">2,00 V</td><td class="c">12,00 V</td></tr>
             <tr><th>I</th><td class="c">33,3 mA</td><td class="c">200,0 mA</td></tr>
             <tr><th>R = U/I</th><td class="hoch"></td><td class="hoch"></td></tr></table>
      <h3>Glühlämpchen</h3>
      {anzeigenstreifen([("2 V", "32,0 mA"), ("12 V", "91,5 mA")], "", praefix="bei ")}
      <table><tr><th>U</th><td class="c">2,00 V</td><td class="c">12,00 V</td></tr>
             <tr><th>I</th><td class="c">32,0 mA</td><td class="c">91,5 mA</td></tr>
             <tr><th>R = U/I</th><td class="hoch"></td><td class="hoch"></td></tr>
             <tr><th>Wendeltemperatur</th><td class="c">1229 K</td><td class="c">2499 K</td></tr></table>
      {sp('<b>Auftrag 1:</b> Was ändert sich beim Draht, was beim Lämpchen?' + linien(2))}
      {sp('<b>Auftrag 2 – die entscheidende Frage:</b> In beiden Bauteilen leitet Metall den Strom. '
          'Trotzdem bleibt R beim Draht gleich und verdoppelt sich beim Lämpchen mehr als. '
          'Was ist beim Lämpchen anders? (Tipp: letzte Tabellenzeile.)' + linien(3))}
    """, nr=2, gesamt=G, fach_thema=FACH, teil="Teil 2: Messplatz", quelle=QUELLE, zeit="12 Minuten"))

    # ---- Seite 3: Kennlinien + Einschaltstrom
    S.append(seite(f"""
      <h2>Teil 2b · Die beiden Kennlinien</h2>
      {bild("kennlinien_beide.png", breite="100%")}
      <p class="klein">Beide Kennlinien im Vergleich. Punkte: Betriebspunkt bei 12 V.</p>
      {sp('<b>Auftrag 3:</b> Bei welcher Spannung liegen die Kennlinien praktisch aufeinander? '
          'Was heißt das für eine <i>einzelne</i> Messung?' + linien(2))}
      <h2 style="margin-top:5mm">Teil 3 · Der Versuch, den man nicht glauben will</h2>
      <p>Beim <b>Einschalten</b> ist die Wendel noch kalt. Kalt hat sie <b>12 Ω</b>, betriebswarm
      <b>131 Ω</b>. Die Spannung ist beide Male 12 V.</p>
      {sp('<b>a)</b> Wie groß ist der Strom im ersten Augenblick?' + linien(2)
          + '<b>b)</b> Wie oft so groß ist er verglichen mit den 92 mA im Betrieb?' + linien(1)
          + '<b>c)</b> Warum gehen Glühlampen fast immer <i>beim Einschalten</i> kaputt?' + linien(2))}
    """, nr=3, gesamt=G, fach_thema=FACH, teil="Teil 3: Einschaltstrom", quelle=QUELLE, zeit="7 Minuten"))

    # ---- Seite 4: Messreihe NTC
    ablesungen = "".join(
        f'<div>{anzeige(r + " kΩ", "", schrift="10pt", breite="19mm")}<br>bei {t} °C</div>'
        for t, r in NTC)
    S.append(seite(f"""
      <h2>Teil 4 · Der NTC im Wasserbad</h2>
      <p>Ein <b>NTC</b> ist ein Halbleiter-Bauteil; er steckt in jedem digitalen Fieberthermometer.
      Er hängt im Wasserbad, der Messstrom ist so klein, dass er sich nicht selbst erwärmt.
      Unten die abgelesenen Anzeigen.</p>
      <div class="streifen">{ablesungen}</div>
      <p><b>Übertragt die Werte in die Tabelle</b> und tragt sie danach in das Diagramm ein.</p>
      {eingabetabelle("ϑ in °C", "R in kΩ", ["20", "40", "60", "80", "100"])}
      {achsenraster(0, 110, 10, "Temperatur ϑ in °C", 7, 0.5, "Widerstand R in kΩ")}
      {sp('<b>Auswertung:</b> Beschreibt den Verlauf. Ist R umgekehrt proportional zu ϑ? '
          'Prüft das mit einer Rechnung (Produkt ϑ · R für die erste und die letzte Spalte), '
          'nicht mit dem Auge.' + linien(3))}
    """, nr=4, gesamt=G, fach_thema=FACH, teil="Teil 4: Messreihe NTC", quelle=QUELLE, zeit="15 Minuten"))

    # ---- Seite 5: Gegenläufigkeit
    S.append(seite(f"""
      <h2>Teil 5 · Dasselbe passiert – und es geht entgegengesetzt aus</h2>
      <table>
        <tr><th></th><th>Metall (Glühwendel)</th><th>Halbleiter (NTC)</th></tr>
        <tr><th>wird erwärmt</th><td class="c">20 °C → rund 2500 K</td><td class="c">20 °C → 100 °C</td></tr>
        <tr><th>Widerstand</th><td class="c">wird <b>10,9-mal so groß</b></td><td class="c">wird <b>0,08-mal so groß</b></td></tr>
        <tr><th>Richtung</th><td class="c"><b>steigt</b></td><td class="c"><b>fällt</b></td></tr>
      </table>
      <p>In beiden Fällen passiert beim Erwärmen <b>dasselbe</b>: Die Atomrümpfe im Kristallgitter
      schwingen stärker. Es sind aber <b>zwei</b> Wirkungen im Spiel:</p>
      <div class="kaesten">
        <div>{kasten('Stärker schwingende Gitteratome bringen Elektronen häufiger vom Weg ab. '
                     'Das <b>erhöht</b> R. Gibt es in <b>jedem</b> Festkörper.',
                     titel="Wirkung 1 – Behinderung")}</div>
        <div>{kasten('Wärme löst Elektronen aus ihren Bindungen: <b>mehr</b> freie Ladungsträger. '
                     'Das <b>senkt</b> R.', titel="Wirkung 2 – Nachschub")}</div>
      </div>
      {sp('<b>Warum gewinnt beim Metall die eine und beim Halbleiter die andere Wirkung?</b><br>'
          '<span class="klein">Tipp: Wie viele freie Elektronen hat ein Metall schon <i>vor</i> '
          'dem Erwärmen?</span>' + linien(4))}
    """, nr=5, gesamt=G, fach_thema=FACH, teil="Teil 5: Gegenläufigkeit", quelle=QUELLE, zeit="10 Minuten"))

    # ---- Seite 6: Merksatz als Lueckentext
    S.append(seite(f"""
      <h2>Teil 6 · Der Merksatz – schreibt die tragenden Wörter selbst</h2>
      {kasten('<p style="font-size:11.6pt;line-height:2.1">R = U/I darf man '
              '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u> ausrechnen. '
              'Aber nur bei einem <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u> Leiter '
              'kommt bei jeder Spannung <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u> Wert heraus – '
              'überall sonst ändert sich mit dem Strom auch die '
              '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>, '
              'und mit ihr der <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>.</p>',
              art="merk", titel="Merksatz")}
      <p><b>Die drei Fälle – ergänzt jeweils Richtung und Kennlinienform:</b></p>
      <table>
        <tr><th>Bauteil</th><th>was mit der Temperatur passiert</th><th>R</th><th>Kennlinie</th></tr>
        <tr><td>Konstantandraht</td><td class="hoch"></td><td class="hoch"></td><td class="hoch"></td></tr>
        <tr><td>Glühlämpchen</td><td class="hoch"></td><td class="hoch"></td><td class="hoch"></td></tr>
        <tr><td>NTC</td><td class="hoch"></td><td class="hoch"></td><td class="hoch"></td></tr>
      </table>
      <h3>Selbstcheck</h3>
      <p>Ein Bauteil zeigt bei 3 V einen Widerstand von 50 Ω und bei 9 V ebenfalls 50 Ω. Was folgt?</p>
      {kreuz("Nichts Sicheres – vielleicht ist es bei 6 V ganz anders.")}
      {kreuz("Das Bauteil verhält sich in diesem Bereich wie ein ohmscher Leiter.")}
      {kreuz("Das Bauteil hat 50 Ω – für alle Spannungen, auch für 100 V.")}
      {kreuz("R = U/I gilt hier, weil die Kennlinie gerade ist; bei krummen gilt sie nicht.")}
      {kasten('<b>★ Für Genaue:</b> Viele Bücher schreiben „Metalle werden beim Erwärmen '
              'hochohmiger. Konstantan dagegen hat einen konstanten Widerstand.“ Das klingt, als '
              'sei Konstantan kein Metall. Warum ist das ungenau? Notiert eure Vermutung – im '
              'Lösungsheft steht die genauere Fassung.' + linien(2), art="gut")}
    """, nr=6, gesamt=G, fach_thema=FACH, teil="Teil 6: Merksatz", quelle=QUELLE, zeit="7 Minuten"))

    # ---- Seite 7: A1, A2
    S.append(seite(f"""
      <h2>Teil 7 · Aufgaben</h2>
      <div class="aufg"><p><span class="nr">A1</span> <b>a)</b> Zeichnet die Schaltung, mit der man
      eine Kennlinie aufnimmt: regelbare Spannungsquelle, Bauteil, Amperemeter, Voltmeter. Achtet
      darauf, welches Messgerät in Reihe und welches parallel liegt.</p>
      {punktraster(176, 52)}
      <p style="margin-top:2mm"><b>b)</b> Skizziert beide Kennlinien in <i>ein</i> I-U-Diagramm:
      Konstantandraht und Glühlämpchen.</p>
      {achsenraster(0, 12, 2, "U in V", 200, 25, "I in mA")}</div>
    """, nr=7, gesamt=G, fach_thema=FACH, teil="Teil 7: Aufgabe A1", quelle=QUELLE, zeit="18 Minuten"))

    S.append(seite(f"""
      <h2>Teil 7 · Aufgaben (Fortsetzung)</h2>
      <div class="aufg"><p><span class="nr">A2</span> An zwei unbekannten Bauteilen wurde gemessen.
      Berechnet R = U/I und entscheidet begründet, welches ein ohmscher Leiter ist.</p>
      <table>
        <tr><th>U in V</th><td class="c">2,0</td><td class="c">6,0</td><td class="c">12,0</td></tr>
        <tr><th>X: I in mA</th><td class="c">33,3</td><td class="c">100,0</td><td class="c">200,0</td></tr>
        <tr><th>X: R</th><td class="hoch"></td><td class="hoch"></td><td class="hoch"></td></tr>
        <tr><th>Y: I in mA</th><td class="c">32,0</td><td class="c">60,8</td><td class="c">91,5</td></tr>
        <tr><th>Y: R</th><td class="hoch"></td><td class="hoch"></td><td class="hoch"></td></tr>
      </table>{linien(2)}</div>

      <div class="aufg"><p><span class="nr">A3</span> Das Lämpchen zieht bei 12,0 V einen Strom von
      91,5 mA. Ein Mitschüler rechnet: <i>„Dann fließen bei 6,0 V genau 45,8 mA – halbe Spannung,
      halber Strom.“</i> Wie groß ist der Betriebswiderstand bei 12 V? Was ist an der Rechnung
      falsch? Der tatsächliche Wert bei 6,0 V ist 60,8 mA – begründet die Abweichung
      <b>physikalisch</b>.</p>{linien(5)}</div>

      <div class="aufg"><p><span class="nr">A4</span> <span class="stern">★</span> Beim Erwärmen
      schwingen die Gitteratome in <b>jedem</b> Festkörper stärker – auch im NTC. Trotzdem sinkt
      sein Widerstand. Welche Wirkung gewinnt jeweils? Und was passiert mit dem Widerstand eines
      NTC, wenn man ihn auf −40 °C <b>abkühlt</b>?</p>{linien(3)}</div>
    """, nr=8, gesamt=G, fach_thema=FACH, teil="Teil 7: Aufgaben A2–A4", quelle=QUELLE))

    # ---- Seite 9: A5 und Quiz
    S.append(seite(f"""
      <div class="aufg"><p><span class="nr">A5</span> <span class="stern">★</span> Ihr sollt mit
      einem NTC die Temperatur eines Aquariums überwachen. Beschreibt ein <b>Verfahren</b>: Was
      müsst ihr tun, <b>bevor</b> ihr die erste Temperatur ablesen könnt? Nennt außerdem eine
      Schwierigkeit, die euch die Kennlinie aus Teil 4 vorhersagt.</p>{linien(4)}</div>
      <h2 style="margin-top:4mm">Teil 8 · Quiz – kreuzt jeweils eine Antwort an</h2>
      {quizseite(QUIZ)}
    """, nr=9, gesamt=G, fach_thema=FACH, teil="Teil 8: Quiz", quelle=QUELLE, zeit="7 Minuten"))

    # ---- Seite 10: Exit-Ticket und Abgabe
    S.append(seite(f"""
      <h2>Teil 9 · Exit-Ticket &amp; Abgabe</h2>
      {exitticket("Warum <b>steigt</b> der Widerstand eines Glühlämpchens, wenn man die Spannung erhöht?",
                  "Warum <b>sinkt</b> der Widerstand eines NTC beim Erwärmen – also genau umgekehrt, "
                  "obwohl in beiden Fällen die Gitteratome stärker schwingen?",
                  MAIL)}
      {kasten('<p style="margin:0">Eine Frage, die offen geblieben ist (darf leer bleiben):</p>'
              + linien(2), titel="Was ist offen geblieben?")}
      {kasten('Kreuzt an, was ihr jetzt könnt – ehrlich, das sieht nur ihr:<br>'
              + kreuz("Ich erkenne an einer Kennlinie, ob ein Bauteil ein ohmscher Leiter ist.")
              + kreuz("Ich kann erklären, warum R der Glühwendel mit der Spannung steigt.")
              + kreuz("Ich kann erklären, warum R des NTC beim Erwärmen sinkt.")
              + kreuz("Ich kann begründen, warum beides auf denselben Vorgang zurückgeht."),
              art="gut", titel="Selbsteinschätzung")}
    """, nr=10, gesamt=G, fach_thema=FACH, teil="Teil 9: Exit-Ticket", quelle=QUELLE, zeit="5 Minuten"))

    return schreibe(str(HIER / "schuelerheft.html"), "Kennlinien – Schülerheft", S)


# ================================================================ LOESUNGEN
def loesungsheft():
    S, G = [], 5
    LQ = QUELLE + " · Lösungsheft"

    S.append(seite(f"""
      <h1>Kennlinien – Lösungsheft</h1>
      <p class="klein">Zum Vergleichen, nicht zum Abschreiben. Prüft, <b>wo</b> ihr abweicht.</p>
      <h2>Teil 1 · Einstieg</h2>
      {kasten('Richtig ist: <b>„Der Draht bleibt bei 60 Ω, das Lämpchen kommt auf über 130 Ω."</b><br>'
              'Die naheliegende Antwort („beide gleich, der Widerstand ist eine Eigenschaft des '
              'Bauteils") ist die Fehlvorstellung, gegen die diese Stunde gebaut ist. Falsch ist '
              'auch „beide steigen, weil die Spannung steigt": Dann müsste der Draht mitreagieren – '
              'er tut es nicht. Nicht die Spannung ändert den Widerstand, sondern die '
              '<b>Wärme, die der Strom erzeugt</b>.', art="gut", titel="Prognose")}
      <h2>Teil 2 · Messplatz</h2>
      <table>
        <tr><th></th><th>bei 2,00 V</th><th>bei 12,00 V</th></tr>
        <tr><th>Draht: R = U/I</th><td class="c">2,00/0,0333 = <b>60,0 Ω</b></td><td class="c">12,00/0,200 = <b>60,0 Ω</b></td></tr>
        <tr><th>Lampe: R = U/I</th><td class="c">2,00/0,0320 = <b>62,5 Ω</b></td><td class="c">12,00/0,0915 = <b>131,1 Ω</b></td></tr>
      </table>
      {kasten('<b>Auftrag 1.</b> Beim Draht ändert sich nichts. Beim Lämpchen mehr als verdoppelt '
              'sich der Widerstand.<br><b>Auftrag 2.</b> Anders ist die <b>Temperatur</b>: Die dünne '
              'Wolframwendel wird vom Strom auf rund 2500 K aufgeheizt – deshalb leuchtet sie. Der '
              'dicke Konstantandraht bleibt praktisch handwarm.<br><b>Auftrag 3.</b> Unterhalb von '
              'etwa 2 V liegen beide Kennlinien fast aufeinander. Folgerung: <b>Eine einzelne '
              'Messung sagt nichts darüber, wie sich das Bauteil bei anderen Spannungen verhält.</b> '
              'Man braucht die ganze Kennlinie.', art="gut")}
      <h2>Teil 3 · Einschaltstrom</h2>
      {kasten('<b>a)</b> I = U/R = 12 V / 12 Ω = <b>1,0 A = 1000 mA</b>.<br>'
              '<b>b)</b> 1000 mA / 92 mA ≈ <b>11-mal</b> so viel – genau das Warm/Kalt-Verhältnis '
              'des Widerstands.<br><b>c)</b> Der kurze Stromstoß belastet die dünnste Stelle der '
              'Wendel am stärksten. Darum sterben Glühlampen fast immer <i>beim Einschalten</i> und '
              'fast nie mitten im Betrieb.', art="gut")}
    """, nr=1, gesamt=G, fach_thema=FACH, teil="Lösungen Teil 1–3", quelle=LQ))

    S.append(seite(f"""
      <h2>Teil 4 · Messreihe NTC</h2>
      <table>
        <tr><th>ϑ in °C</th><td class="c">20</td><td class="c">40</td><td class="c">60</td><td class="c">80</td><td class="c">100</td></tr>
        <tr><th>R in kΩ</th><td class="c"><b>5,74</b></td><td class="c"><b>2,68</b></td><td class="c"><b>1,37</b></td><td class="c"><b>0,76</b></td><td class="c"><b>0,44</b></td></tr>
      </table>
      <p class="klein">Beim Vergleichen kommt es auf die zweite Stelle an; ±5 % sind in Ordnung.
      Wichtiger als die Zahlen ist die Auswertung darunter.</p>
      {bild("ntc_diagramm.png", breite="100%")}
      {kasten('<b>Der Widerstand fällt</b> von 5,74 kΩ auf 0,44 kΩ – auf etwa <b>ein Dreizehntel</b>, '
              'während die Temperatur in °C nur auf das Fünffache steigt.<br><br>'
              '<b>Proportional ist das nicht</b>, auch nicht umgekehrt proportional. Gegenprobe mit '
              'dem Produkt: 20 · 5,74 = <b>114,8</b>, aber 100 · 0,44 = <b>44</b>. Bei umgekehrter '
              'Proportionalität müsste dasselbe herauskommen.<br><br>'
              'Der Verlauf ist <b>exponentiell</b>: Je 20 °C mehr halbiert sich der Widerstand etwa '
              '(Faktoren 0,47 / 0,51 / 0,55 / 0,58).<br><br>'
              '<b>Für später wichtig:</b> Genau deshalb muss man einen NTC <b>kalibrieren</b>, bevor '
              'man mit ihm Temperaturen messen kann. Aus „halb so viel Widerstand" folgt eben nicht '
              '„doppelt so warm".', art="gut", titel="Auswertung")}
    """, nr=2, gesamt=G, fach_thema=FACH, teil="Lösungen Teil 4", quelle=LQ))

    S.append(seite(f"""
      <h2>Teil 5 · Gegenläufigkeit</h2>
      {kasten('<b>Im Metall</b> ist praktisch jedes Atom bereits mit einem freien Elektron am Start – '
              'das „Elektronengas" ist schon vollständig da. Wirkung 2 (Nachschub) kann kaum noch '
              'etwas hinzufügen. Übrig bleibt Wirkung 1 (Behinderung): <b>R steigt.</b><br><br>'
              '<b>Im Halbleiter</b> sind bei Zimmertemperatur fast alle Elektronen fest gebunden; es '
              'gibt sehr wenige freie Ladungsträger. Schon geringe Wärme löst viele zusätzliche '
              'heraus – exponentiell viele. Wirkung 2 überholt Wirkung 1 mit Abstand: '
              '<b>R fällt.</b><br><br><b>Merkregel:</b> Wer schon alles hat, kann nur verlieren – '
              'wer fast nichts hat, gewinnt durch Wärme viel dazu.', art="gut")}
      <h2>Teil 6 · Merksatz</h2>
      {kasten('<p style="font-size:11.4pt"><b>R = U/I darf man <u>immer</u> ausrechnen. Aber nur bei '
              'einem <u>ohmschen</u> Leiter kommt bei jeder Spannung <u>derselbe</u> Wert heraus – '
              'überall sonst ändert sich mit dem Strom auch die <u>Temperatur</u>, und mit ihr der '
              '<u>Widerstand</u>.</b></p>', art="merk", titel="Merksatz")}
      <table>
        <tr><th>Bauteil</th><th>Temperatur</th><th>R</th><th>Kennlinie</th></tr>
        <tr><td>Konstantandraht</td><td>bleibt praktisch gleich</td><td class="c">konstant 60 Ω</td><td>Gerade durch den Ursprung</td></tr>
        <tr><td>Glühlämpchen</td><td>steigt auf rund 2500 K</td><td class="c">12 Ω → 131 Ω</td><td>wird flacher</td></tr>
        <tr><td>NTC</td><td>wird von außen erwärmt</td><td class="c">5,74 kΩ → 0,44 kΩ</td><td>wird steiler</td></tr>
      </table>
      {kasten('Richtig ist: <b>„Das Bauteil verhält sich in diesem Bereich wie ein ohmscher '
              'Leiter."</b> Achtet auf die Einschränkung „in diesem Bereich" – geprüft ist nur, was '
              'gemessen wurde. Die häufigste Verwechslung ist die letzte Option: <b>R = U/I gilt '
              'immer</b>, auch bei krummen Kennlinien – dann eben mit einem anderen Wert je Punkt.',
              art="gut", titel="Selbstcheck")}
      {kasten('Konstantan <b>ist</b> ein Metall – eine Legierung aus etwa 55 % Kupfer und 44 % '
              'Nickel – und in ihm gilt derselbe Mechanismus wie in jedem Metall. Nur ist sein '
              'Temperaturkoeffizient durch die Mischung fast auf null gebracht: rund 4·10⁻⁵ pro '
              'Kelvin gegenüber 3,9·10⁻³ bei Kupfer, also etwa <b>hundertmal kleiner</b>. Daher der '
              'Name.<br><br><b>Und daraus folgt das eigentlich Interessante:</b> „Ohmsch" ist keine '
              'Stoffklasse, sondern eine <b>Betriebsbedingung</b> – nämlich konstante Temperatur. '
              'Sogar die Glühwendel ist bei jeder <i>festen</i> Temperatur ein sauberer ohmscher '
              'Leiter; krumm wird ihre Kennlinie nur, weil sich beim Durchfahren der Spannung die '
              'Temperatur mitändert.', art="gut", titel="★ Für Genaue")}
    """, nr=3, gesamt=G, fach_thema=FACH, teil="Lösungen Teil 5–6", quelle=LQ))

    S.append(seite(f"""
      <h2>Teil 7 · Aufgaben</h2>
      {kasten('<b>a)</b> Das <b>Amperemeter liegt in Reihe</b> (der zu messende Strom muss '
              'hindurch), das <b>Voltmeter parallel</b> zum Bauteil. Vertauscht man beides, '
              'schließt das Amperemeter die Quelle kurz.<br>'
              '<b>b)</b> Beide Kennlinien beginnen im Ursprung. Der Draht ergibt eine <b>Gerade</b>, '
              'das Lämpchen eine nach unten <b>abbiegende</b> Kurve. <b>Häufiger Fehler:</b> die '
              'Lämpchenkurve nach oben biegen – das wäre ein Bauteil mit sinkendem Widerstand, '
              'also ein NTC.', art="gut", titel="A1")}
      {bild("kennlinien_beide.png", breite="88%")}
      {kasten('<b>Bauteil X:</b> 60 Ω · 60 Ω · 60 Ω → dreimal derselbe Wert → <b>ohmscher Leiter</b> '
              '(der Konstantandraht).<br><b>Bauteil Y:</b> 62,5 Ω · 98,7 Ω · 131,1 Ω → mehr als '
              'verdoppelt → <b>kein ohmscher Leiter</b> (das Glühlämpchen).<br>'
              '<b>Abgrenzung:</b> Falsch wäre „Y hat keinen Widerstand, weil R sich ändert". '
              'R = U/I gilt auch bei Y – für jeden Betriebspunkt einzeln.', art="gut", titel="A2")}
      {kasten('<b>1</b> ohmscher Leiter · <b>2</b> Der Strom heizt die Wendel auf · '
              '<b>3</b> Sie gilt, liefert aber je Punkt einen anderen Wert · '
              '<b>4</b> Die Wendel ist noch kalt und niederohmig · '
              '<b>5</b> Es werden Ladungsträger frei · '
              '<b>6</b> Im Metall sind die freien Elektronen schon alle da · '
              '<b>7</b> größer, Eisen ist ein Metall · '
              '<b>8</b> R steigt beim Erwärmen, wie bei Metall', art="blau", titel="Quizlösungen")}
    """, nr=4, gesamt=G, fach_thema=FACH, teil="Lösungen A1–A2, Quiz", quelle=LQ))

    S.append(seite(f"""
      {kasten('<b>Betriebswiderstand:</b> R = 12,0 V / 0,0915 A = <b>131 Ω</b>.<br><br>'
              '<b>Der Denkfehler:</b> Die Rechnung setzt voraus, dass R konstant bleibt – sie '
              'behandelt das Lämpchen als ohmschen Leiter. Genau das ist es nicht.<br><br>'
              '<b>Physikalisch:</b> Bei 6,0 V wird nur etwa ein Drittel der Leistung umgesetzt, die '
              'Wendel wird deutlich weniger heiß (rund 1900 K statt 2500 K). Ihr Widerstand ist '
              'deshalb kleiner: 98,7 Ω statt 131 Ω. Ein <b>kleinerer</b> Widerstand lässt <b>mehr</b> '
              'Strom durch – daher 60,8 mA statt 45,8 mA, also rund <b>33 % mehr</b>.<br>'
              '<b>Kontrolle:</b> 6,0 V / 0,0608 A = 98,7 Ω.', art="gut", titel="A3 – Kernaufgabe")}
      {kasten('Im Metall gewinnt die <b>Behinderung</b> (kein Nachschub möglich), im Halbleiter der '
              '<b>Nachschub</b> (exponentiell viele neue Ladungsträger).<br><br>'
              '<b>Beim Abkühlen auf −40 °C steigt</b> der Widerstand stark: '
              'R = 4,7 kΩ · exp(3500 · (1/233,15 − 1/298,15)) ≈ <b>123 kΩ</b>, also mehr als das '
              'Zwanzigfache des Werts bei 20 °C. Bei genügend tiefer Temperatur wird ein Halbleiter '
              'zum <b>Isolator</b> – der entscheidende Unterschied zum Metall, das umgekehrt immer '
              'besser leitet.', art="gut", titel="A4 ★")}
      {kasten('<b>Der Schritt, den fast alle überspringen: kalibrieren.</b> Zuerst die Kennlinie '
              'R(ϑ) des eigenen NTC aufnehmen – NTC ins Wasserbad mit Thermometer, Temperatur in '
              'Schritten einstellen, R messen. <b>Erst danach</b> kann man aus einem gemessenen '
              'Widerstand auf eine Temperatur zurückschließen.<br><br>'
              '<b>Vorhergesagte Schwierigkeit</b> (eine genügt): die Kurve ist <b>nicht linear</b>, '
              'geradliniges Interpolieren zwischen Tabellenwerten macht einen Fehler · die '
              '<b>Empfindlichkeit</b> ist ungleich verteilt · bei zu großem Messstrom heizt sich '
              'der NTC <b>selbst</b> auf und zeigt zu warm an.<br><br>'
              '<b>Bewertung:</b> Wer nur „NTC reinhängen und messen" schreibt, hat das Kalibrieren '
              'übersehen – das ist der Prüfstein dieser Aufgabe.', art="gut", titel="A5 ★")}
      {kasten('Vergleichen heißt nicht Abschreiben. Prüft, <b>wo</b> ihr abweicht. Eine Antwort darf '
              'anders formuliert sein – aber wenn das tragende Wort fehlt, fehlt der Kern. Die '
              'tragenden Wörter dieser Stunde sind <b>Temperatur</b> (bei Metall und Glühwendel) und '
              '<b>Ladungsträger</b> (beim Halbleiter). Steht in eurer Antwort zu Frage 1 „die '
              'Spannung" statt „die Temperatur", dann lest Teil 2 noch einmal.',
              art="merk", titel="Und jetzt?")}
    """, nr=5, gesamt=G, fach_thema=FACH, teil="Lösungen A3–A5, Quiz", quelle=LQ))

    return schreibe(str(HIER / "loesungsheft.html"), "Kennlinien – Lösungsheft", S)


# =============================================================== LEHRERBLATT
def lehrerblatt():
    S, G = [], 3
    LQ = QUELLE + " · Lehrerblatt"

    S.append(seite(f"""
      <h1>Kennlinien – Lehrerblatt</h1>
      <p class="klein">Physik 9/10 · Doppelstunde 90 Minuten · vier Dateien, keine Vorbereitung</p>
      {kasten('<b>1.</b> <code>kennlinien-stunde.html</code> an die Klasse verteilen (Mail, AirDrop, '
              'Lernplattform). Läuft offline, ohne Login, ohne Server.<br>'
              '<b>2.</b> Vorher einmal die Mailadresse ändern: In der Datei steht an drei Stellen '
              f'<code>{MAIL}</code> – suchen und ersetzen genügt.<br>'
              '<b>3.</b> Am Ende die Ergebnis-Codes einsammeln und in '
              '<code>kennlinien-auswertung.html</code> einfügen.<br>'
              '<b>4.</b> Bei Gerätestreik das Schülerheft austeilen – es deckt denselben Ablauf ab. '
              'Das Lösungsheft ist eine eigene Datei und wird erst am Ende freigegeben.',
              art="blau", titel="Was Sie tun müssen")}
      {kasten('<b>R = U/I darf man immer ausrechnen. Aber nur bei einem ohmschen Leiter kommt bei '
              'jeder Spannung derselbe Wert heraus – überall sonst ändert sich mit dem Strom auch '
              'die Temperatur, und mit ihr der Widerstand.</b>', art="merk", titel="Der eine Merksatz")}
      <h2>Zeitraster</h2>
      <table>
        <tr><th>Phase</th><th>Min</th><th>Inhalt</th><th>ersetzt welchen Versuch</th></tr>
        <tr><td class="c">0</td><td class="c">2</td><td>Start, Lernziele, Spielregeln</td><td>–</td></tr>
        <tr><td class="c">1</td><td class="c">6</td><td>Prognose: 2 V gegen 12 V</td><td>Demo-Messung</td></tr>
        <tr><td class="c">2</td><td class="c">12</td><td>Messplatz Draht/Lämpchen</td><td>Schülerversuch Kennlinie</td></tr>
        <tr><td class="c">3</td><td class="c">7</td><td>Einschaltstrom</td><td>Oszilloskop-Demo</td></tr>
        <tr><td class="c">4</td><td class="c">15</td><td>Messreihe NTC, Diagramm</td><td>Wasserbad-Versuch</td></tr>
        <tr><td class="c">5</td><td class="c">10</td><td>Gegenläufigkeit, zwei Wirkungen</td><td>Lehrervortrag</td></tr>
        <tr><td class="c">6</td><td class="c">7</td><td>Merksatz, Vertiefung ★</td><td>Tafelanschrieb</td></tr>
        <tr><td class="c">7</td><td class="c">18</td><td>Aufgaben A1–A5</td><td>Buchaufgaben</td></tr>
        <tr><td class="c">8</td><td class="c">7</td><td>Quiz, 8 Fragen</td><td>mündliche Abfrage</td></tr>
        <tr><td class="c">9</td><td class="c">5</td><td>Exit-Ticket, Abgabe</td><td>–</td></tr>
        <tr><td class="c"><b>Σ</b></td><td class="c"><b>89</b></td><td colspan="2">plus Puffer in 90 Minuten</td></tr>
      </table>
      {kasten('<b>45-Minuten-Fassung:</b> Phasen 0, 1, 2, 6, 8, 9. Messreihe und Gegenläufigkeit '
              'entfallen; der Merksatz trägt dann nur die ersten beiden Fälle.<br>'
              '<b>Erste Streichung bei Zeitnot:</b> Phase 3 (Einschaltstrom) – schön, aber nicht '
              'tragend. Danach A4/A5 als Hausaufgabe.<br>'
              '<b>Nicht streichen:</b> Phase 5. Ohne sie bleibt die Gegenläufigkeit Auswendiglernstoff.',
              titel="Wenn die Zeit knapp wird")}
    """, nr=1, gesamt=G, fach_thema=FACH, teil="Lehrerblatt: Ablauf", quelle=LQ))

    S.append(seite(f"""
      <h2>Womit man rechnen muss</h2>
      {kasten('<b>„Der Widerstand hängt von der Spannung ab."</b> Die häufigste Fehlvorstellung, '
              'Option d) im Einstieg. Gegenmittel beim Herumgehen: <i>„Halte 12 V fest und lass die '
              'Wendel gedanklich abkühlen – was passiert mit R? Die Spannung ändert sich dabei '
              'nicht."</i>', art="frage")}
      {kasten('<b>„Bei krummer Kennlinie gilt R = U/I nicht mehr."</b> Doch – sie gilt immer, nur ist '
              'der Wert nicht auf andere Betriebspunkte übertragbar. Quizfrage 3 prüft genau das '
              'und ist erfahrungsgemäß die schwerste der acht.', art="frage")}
      {kasten('<b>„R ist umgekehrt proportional zur Temperatur."</b> Kommt in Phase 4 fast sicher, '
              'weil R fällt. Gegenprobe vorrechnen lassen: ϑ · R für die erste und die letzte '
              'Spalte – 20 · 5,74 = 114,8 gegen 100 · 0,44 = 44.', art="frage")}
      {kasten('<b>„Konstantan ist kein Metall."</b> Nebenwirkung vieler Schulbuchformulierungen. Die '
              'genauere Fassung steht im Vertiefungskasten: Konstantan ist eine Kupfer-Nickel-'
              'Legierung mit fast weggezüchtetem Temperaturkoeffizienten (rund 4·10⁻⁵/K gegen '
              '3,9·10⁻³/K bei Kupfer). „Ohmsch" ist keine Stoffklasse, sondern eine '
              '<b>Betriebsbedingung</b>: konstante Temperatur.', art="frage")}
      {kasten('<b>„Warum liegt die Lämpchen-Kurve links über der Geraden?"</b> Kommt in jeder '
              'aufmerksamen Klasse, weil man es im Diagramm sieht: Unterhalb von rund 1,9 V '
              'schneiden sich die Kennlinien. Die Antwort ist richtig und schön – die <i>kalte</i> '
              'Wendel hat nur 12 Ω und ist damit niederohmiger als der 60-Ω-Draht. Ehrlich '
              'dazusagen: In diesem Bereich ist das Modell nur qualitativ richtig, weil real die '
              'Wärmeleitung überwiegt. Der Schnittpunkt existiert, seine Lage ist Modellartefakt.',
              art="frage")}
      <h2>Diagnose: was die Auswertung zeigt</h2>
      {kasten('Die Datei <code>kennlinien-auswertung.html</code> sortiert die acht Quizfragen nach '
              'Fehlerquote – die oberste Zeile ist der Einstieg der nächsten Stunde. Sie zeigt '
              'außerdem, wie viele Gruppen beim Einstieg falsch und beim Selbstcheck richtig lagen '
              '(dort hat der Konflikt gearbeitet), und markiert in den Exit-Tickets die tragenden '
              'Wörter.<br><br><b>„Ziel erreicht"</b> heißt: In Frage 1 taucht <b>Temperatur</b> als '
              'Ursache auf (nicht „Spannung"), in Frage 2 wird mit <b>mehr Ladungsträgern</b> '
              'begründet. Fehlt in Frage 1 die Temperatur, ist die Fehlvorstellung „R hängt von U ab" '
              'noch aktiv.', art="blau")}
    """, nr=2, gesamt=G, fach_thema=FACH, teil="Lehrerblatt: Fehlvorstellungen", quelle=LQ))

    S.append(seite(f"""
      <h2>Das Modell – und was es nicht leistet</h2>
      {kasten('<b>Konstantandraht:</b> ideal temperaturunabhängig, 60,0 Ω.<br>'
              '<b>Glühlämpchen:</b> Wolframwendel mit R(T) = 12 Ω · (1 + 4,5·10⁻³ · (T − 293 K)), '
              'Temperatur aus der Strahlungsbilanz U²/R = ε σ A (T⁴ − T₀⁴) mit ε = 0,35 und '
              'A = 1,42 mm². Kalibriert auf 12 V → 2499 K, 91,5 mA, 1,10 W. Warm/Kalt-Verhältnis '
              '10,9 (Lehrbuchwert rund 10).<br>'
              '<b>NTC:</b> R(T) = 4,7 kΩ · exp(3500 K · (1/T − 1/298,15 K)).', titel="Annahmen")}
      {kasten('Keine Wärmeleitung über die Zuleitungen · keine Einschaltdynamik (Phase 3 ist eine '
              'gerechnete Standbildfolge, die Anstiegszeit von 0,1 s ist ein Literaturwert, kein '
              'Modellergebnis) · keine Alterung · <b>unter etwa 1,5 V ist die Lämpchenkennlinie nur '
              'qualitativ richtig</b>, weil dort real die Wärmeleitung überwiegt.',
              art="frage", titel="Was das Modell NICHT leistet")}
      <h2>Technik und Grenzen – ehrlich</h2>
      {kasten('<b>Geprüft:</b> Das Modell ist numerisch nachgerechnet – Monotonie über den ganzen '
              'Bereich, Warm/Kalt-Verhältnis 10,9, Wendeltemperatur 2499 K unter dem Schmelzpunkt '
              'von Wolfram, NTC-Faktor 12,9 über 80 K. Die interaktive Datei wurde headless im '
              'Browser getestet: Phasenrouting, alle neun Lösungssperren vor und nach dem '
              'Ausfüllen, Zeichenfelder, Protokoll, Ergebnis-Code samt beschädigten Codes.',
              art="gut")}
      {kasten('<b>Nicht geprüft:</b> Verhalten auf echten Schul-iPads (Teilen-Dialog, Dateien-App, '
              'Mail-App), Darstellung auf sehr kleinen Displays, verwaltete Browser mit gesperrtem '
              'Zwischenspeicher. Der Zwischenspeicher ist abgesichert – die Seite läuft auch ohne '
              'ihn, verliert dann aber die Wiederaufnahme.', art="frage")}
      {kasten('<b>Zum Protokoll:</b> Es läuft im Browser und ist damit manipulations<i>erschwerend</i>, '
              'nicht manipulationssicher. Als Diagnoseinstrument taugt es, als Prüfungsleistung nicht.',
              art="frage")}
      {kasten('<b>Datenschutz:</b> Beide Dateien senden nichts und speichern nichts außerhalb des '
              'Geräts. Es gibt keinen Server, keine Auswertung im Netz, kein Tracking. Sie bleiben '
              'Verantwortlicher; es entsteht keine Auftragsverarbeitung und damit auch kein '
              'Bedarf an einem AV-Vertrag.', art="gut")}
      {kasten('<b>Ergebnis-Code:</b> Ein Textblock von rund 600 Zeichen, der Auswahlen, Messwerte, '
              'Quizergebnis und Exit-Ticket trägt – aber keine Zeichnungen und keine langen Texte. '
              'Er passt in jede Mail und jeden Chat. Wollen Sie die Skizzen zu A1 sehen, brauchen '
              'Sie die Protokolldatei (Weg 2 in der Schülerfassung).', art="blau", titel="Zur Abgabe")}
    """, nr=3, gesamt=G, fach_thema=FACH, teil="Lehrerblatt: Modell und Grenzen", quelle=LQ))

    return schreibe(str(HIER / "lehrerblatt.html"), "Kennlinien – Lehrerblatt", S)


if __name__ == "__main__":
    print(schuelerheft())
    print(loesungsheft())
    print(lehrerblatt())
