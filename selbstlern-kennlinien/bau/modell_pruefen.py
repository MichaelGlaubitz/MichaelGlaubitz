#!/usr/bin/env python3
"""
Numerische Prüfung des physikalischen Modells der Doppelstunde "Kennlinien".

Geprüft wird, was das Material später behauptet:
  1. Konstantandraht  -> I proportional zu U, R konstant
  2. Glühlämpchen     -> R waechst monoton mit U, Kaltwiderstand rund 1/10
  3. NTC              -> R faellt monoton mit der Temperatur, Faktor rund 13
Wenn eine dieser Behauptungen kippt, darf das Material nicht gebaut werden.
"""
import math

# ----------------------------------------------------------- 1 Konstantandraht
R_KONSTANTAN = 60.0          # Ohm, temperaturunabhaengig (das ist der Witz an Konstantan)


def i_konstantan(u):
    return u / R_KONSTANTAN


# ------------------------------------------------------------- 2 Gluehlaempchen
# Selbstkonsistentes Modell: elektrisch zugefuehrte Leistung = abgestrahlte Leistung
#   U^2 / R(T) = eps * sigma * A * (T^4 - T_umgebung^4)
#   R(T)       = R_kalt * (1 + alpha * (T - T0))
R_KALT = 12.0                # Ohm bei 20 GradC
ALPHA_W = 4.5e-3             # 1/K, Temperaturkoeffizient Wolfram
T0 = 293.15                  # K
SIGMA = 5.670374419e-8       # W/(m^2 K^4)
EPS = 0.35                   # Emissionsgrad Wolfram (grau gemittelt)
A_FLAECHE = 1.42e-6          # m^2 Wendeloberflaeche, an 12 V kalibriert


def r_gluehlampe_bei_T(T):
    return R_KALT * (1.0 + ALPHA_W * (T - T0))


def gluehlampe(u):
    """Loest die Leistungsbilanz per Bisektion nach T. Gibt (T, R, I) zurueck."""
    if u <= 1e-9:
        return T0, R_KALT, 0.0

    def rest(T):
        return u * u / r_gluehlampe_bei_T(T) - EPS * SIGMA * A_FLAECHE * (T ** 4 - T0 ** 4)

    lo, hi = T0, 4000.0
    if rest(hi) > 0:                      # Wendel wuerde schmelzen -> Modellgrenze
        return hi, r_gluehlampe_bei_T(hi), u / r_gluehlampe_bei_T(hi)
    for _ in range(200):
        m = 0.5 * (lo + hi)
        if rest(m) > 0:
            lo = m
        else:
            hi = m
    T = 0.5 * (lo + hi)
    R = r_gluehlampe_bei_T(T)
    return T, R, u / R


# --------------------------------------------------------------------- 3 NTC
R25 = 4700.0                 # Ohm bei 25 GradC
B_NTC = 3500.0               # K, Materialkonstante


def r_ntc(theta_c):
    T = theta_c + 273.15
    return R25 * math.exp(B_NTC * (1.0 / T - 1.0 / 298.15))


# ------------------------------------------------------------------ Pruefungen
fehler = []


def behaupte(bedingung, text):
    print(("  OK   " if bedingung else "  FEHL ") + text)
    if not bedingung:
        fehler.append(text)


print("1 KONSTANTANDRAHT  (R = %.0f Ohm)" % R_KONSTANTAN)
print("   U/V    I/mA     R=U/I")
werte_r = []
for u in [1, 2, 4, 6, 8, 10, 12]:
    i = i_konstantan(u)
    r = u / i
    werte_r.append(r)
    print("  %5.1f  %6.1f  %8.1f" % (u, i * 1000, r))
behaupte(max(werte_r) - min(werte_r) < 1e-9, "R ueber den ganzen Bereich konstant")
behaupte(abs(i_konstantan(12) * 1000 - 200.0) < 0.1, "bei 12 V flieszen 200 mA")

print("\n2 GLUEHLAEMPCHEN  (selbstkonsistent, Strahlungsbilanz)")
print("   U/V   T/K     R/Ohm   I/mA    P/W")
letzte_r, letzte_i, monoton_r, monoton_i = -1, -1, True, True
for u in [0.5, 1, 2, 3, 4, 6, 8, 10, 12]:
    T, R, i = gluehlampe(u)
    print("  %5.1f %6.0f  %7.1f %6.1f  %5.2f" % (u, T, R, i * 1000, u * i))
    if R < letzte_r - 1e-9:
        monoton_r = False
    if i < letzte_i - 1e-12:
        monoton_i = False
    letzte_r, letzte_i = R, i

T12, R12, I12 = gluehlampe(12)
behaupte(monoton_r, "R waechst monoton mit U (kippt nirgends)")
behaupte(monoton_i, "I waechst monoton mit U (Kennlinie steigt ueberall)")
behaupte(2000 < T12 < 3000, "Wendeltemperatur bei 12 V liegt bei %.0f K (plausibel 2000-3000)" % T12)
behaupte(T12 < 3695, "Wendel bleibt unter dem Schmelzpunkt von Wolfram (3695 K)")
behaupte(8 < R12 / R_KALT < 14, "Warm/Kalt-Verhaeltnis = %.1f (Lehrbuch: rund 10)" % (R12 / R_KALT))
behaupte(0.5 < I12 * 1000 / 100 < 1.5, "Strom bei 12 V = %.0f mA (Groeszenordnung kleines Laempchen)" % (I12 * 1000))
# Der entscheidende didaktische Punkt: Kennlinie ist RECHTSgekruemmt (flacher werdend)
s1 = (gluehlampe(2)[2] - gluehlampe(1)[2]) / 1.0
s2 = (gluehlampe(12)[2] - gluehlampe(11)[2]) / 1.0
behaupte(s2 < s1, "Kennlinie wird flacher: Steigung %.2f mA/V unten vs %.2f mA/V oben" % (s1 * 1000, s2 * 1000))

print("\n3 NTC  (R25 = %.0f Ohm, B = %.0f K)" % (R25, B_NTC))
print("   theta/GradC    R/Ohm    R/kOhm")
tabelle = [20, 30, 40, 50, 60, 70, 80, 90, 100]
vor, monoton_ntc = 1e9, True
for th in tabelle:
    R = r_ntc(th)
    print("  %8d   %8.0f   %7.3f" % (th, R, R / 1000))
    if R > vor:
        monoton_ntc = False
    vor = R
behaupte(monoton_ntc, "R faellt monoton mit steigender Temperatur")
v = r_ntc(20) / r_ntc(100)
behaupte(10 < v < 16, "R(20 GradC)/R(100 GradC) = %.1f (deutlich sichtbarer Effekt)" % v)
behaupte(abs(r_ntc(25) - R25) < 1e-6, "Modell trifft den Nennwert bei 25 GradC exakt")

print("\n4 GEGENLAEUFIGKEIT – der Kern der Stunde")
warm_metall = gluehlampe(12)[1] / R_KALT
warm_halbleiter = r_ntc(100) / r_ntc(20)
print("   Metall  (20 GradC -> rund 2500 K): R wird %.1f-mal so grosz" % warm_metall)
print("   NTC     (20 GradC -> 100 GradC):   R wird %.2f-mal so grosz" % warm_halbleiter)
behaupte(warm_metall > 1 and warm_halbleiter < 1,
         "Erwaermen wirkt bei Metall und Halbleiter entgegengesetzt")

print("\n5 SOLLWERTE FUER DIE MESSREIHE (Schuelertabelle, NTC)")
for th in [20, 40, 60, 80, 100]:
    R = r_ntc(th)
    print('   theta=%3d GradC  ->  data-soll="%.2f" data-tol="0.25"   (kOhm)' % (th, R / 1000))

print("\n6 SOLLWERTE FUER DIE KENNLINIEN-KONTROLLE")
for u in [2, 6, 12]:
    print("   Konstantan bei %2d V: I = %5.1f mA, R = %5.1f Ohm" % (u, i_konstantan(u) * 1000, R_KONSTANTAN))
for u in [2, 6, 12]:
    T, R, i = gluehlampe(u)
    print("   Gluehlampe bei %2d V: I = %5.1f mA, R = %5.1f Ohm, T = %4.0f K" % (u, i * 1000, R, T))

print("\n" + ("ALLES GEPRUEFT – Modell traegt." if not fehler
             else "%d BEHAUPTUNG(EN) FALSCH:\n  - %s" % (len(fehler), "\n  - ".join(fehler))))
raise SystemExit(1 if fehler else 0)
