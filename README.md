# Fitness Tracker

Een persoonlijke bodybuilding app. Hij draait volledig in de browser, werkt zonder internet en heeft geen server nodig.

Online: https://vdelitta-cyber.github.io/fitness-tracker/

## Wat zit erin (ronde 1)

- **Vandaag:** je blokweek met RIR doel, je gewicht, je week en de training van de dag. Een gemiste dag log je alsnog door erop te tikken.
- **Eten:** kcal en eiwit per dag naast je doel, op Vandaag. Plakken uit BEVEL via een Opdracht op je iPhone, of zelf invullen.
- **Training:** je programma staat klaar. Per set log je gewicht, reps en RIR. RPE is 10 min RIR.
- **Beelden:** elke oefening uit de lijst heeft een 3D beeld. Felblauw is de hoofdspier, lichtblauw is een hulpspier. Eigen oefeningen houden een lijntekening.
- **Doelen:** haal je op alle sets het hoogste aantal reps met minstens 1 over, dan gaat het gewicht de volgende keer een stap omhoog. Kom je onder de ondergrens, dan gaat het een stap omlaag. Anders is het doel 1 rep erbij.
- **Per oefening:** rusttijd, gewichtsstap, stand van het toestel, greep en een notitie. Eigen oefeningen maak je zelf aan.
- **Lichaam:** weekgemiddelde en tempo van je gewicht, en sets per spier. Een hulpspier telt voor een halve set.
- **Progressie:** grafiek per oefening, records in gewicht en reps, en een alarm als gewicht, reps en RIR 3 trainingen niet beter zijn. Deloads tellen niet mee.
- **Basis, achter de V:** donker of licht, back-up, Google Sheet, startdatum van je blok.

## Gegevens

- Alles staat op het toestel zelf, onder de sleutel `ft2`. Van elke dag met wijzigingen bewaart de app een automatische kopie, de laatste 14.
- Sets en metingen uit de vorige versie worden bij de eerste start overgenomen. De oude gegevens (`ft_sets`, `ft_bodyweight`) blijven onaangeroerd staan.
- Op een iPhone krijgt de app op je beginscherm een eigen, lege opslag. Bewaar daarom eerst in Safari een bestand via de V en zet dat terug in de app op je beginscherm.
- Deze repository is openbaar. Zet er geen back-ups, gewichten of sleutels in.

## Eten uit BEVEL

BEVEL schrijft je eten naar Apple Gezondheid. Een webapp kan daar niet bij, een Opdracht op je iPhone wel. Die kopieert een regel per meting en de knop "Plak uit BEVEL" leest ze in:

```
energie 2026-12-22 512,5 kcal
eiwit 2026-12-22 41,2 g
```

Regels van dezelfde dag worden opgeteld. De app neemt de laatste 7 dagen over, dus laat de Opdracht 8 dagen ophalen. Nog een keer plakken vervangt een dag, en een dag die je zelf invulde blijft staan. De doelen staan in `VOEDING` in `js/gegevens.js`.

## Google Sheet

De app gebruikt de sheet `Fitness_Tracker_Vin`. In het tabblad `App` staan de volledige gegevens, daar leest de app ook uit terug. `Logboek` is een leesbare lijst die elke keer opnieuw wordt geschreven, dus aanpassingen daarin gaan verloren. Het oude tabblad `Sets` blijft staan.

Bij Google Cloud moeten de Sheets API en Drive API aanstaan. De exacte URL van de pagina moet bij "Authorized redirect URIs" staan.

## Ontwikkelen

```
npm test                      rekenregels, opslag en bestanden
python3 -m http.server 8000   daarna http://localhost:8000 openen
```

| Bestand | Inhoud |
|---|---|
| `js/gegevens.js` | oefeningen, programma, blokweken, tekeningen |
| `js/regels.js` | alle rekenregels, los te testen |
| `js/opslag.js` | bewaren, samenvoegen, back-up, overname van de vorige versie |
| `js/sheet.js` | Google Sheet |
| `js/schermen.js` | de schermen |
| `js/app.js` | bediening |
| `beeld/` | een 3D beeld per oefening, de naam is de id uit `js/gegevens.js` |
| `sw.js` | werken zonder internet |

**Bij elke wijziging:** verhoog `VERSIE` in `sw.js` en in `js/app.js` naar hetzelfde nummer. Anders blijven telefoons de oude versie tonen. `npm test` controleert dit. Verander je een beeld, verhoog dan ook `BEELDEN` in `sw.js`.

De site draait op GitHub Pages vanaf `main`.

Lettertype: Archivo, SIL Open Font License, zie `fonts/LICENSE-archivo.txt`.

Beelden: zelf gemaakt met Blender. Het lichaam is gebouwd op het basismodel van MakeHuman (CC0).
