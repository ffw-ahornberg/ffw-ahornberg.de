# Freiwillige Feuerwehr Ahornberg – Website

Statische Website der Freiwilligen Feuerwehr Ahornberg (Gemeinde Konradsreuth, Landkreis Hof).
Kein CMS, keine Datenbank: HTML, CSS und JavaScript, ausgeliefert über GitHub Pages unter
[ffw-ahornberg.de](https://ffw-ahornberg.de).

## Aufbau

```
/                  Startseite
404.html           Fehlerseite, leitet alte Adressen auf die neuen Ordner um
CNAME              Domain für GitHub Pages
einsaetze/         Einsatzarchiv mit Filtern, Suche und Seiten
dienstplan/        Übungsplan, Termine, Jugendfeuerwehr
galerie/           Bildergalerien
ueber-uns/         Mannschaft, Fahrzeuge, Geschichte
kontakt/           Anfahrt, Ansprechpartner
impressum/         Impressum, Datenschutz, Bildrechte
assets/css/        Stylesheet
assets/js/         Skripte
assets/fonts/      Barlow Condensed, lokal ausgeliefert
assets/img/        Logo und Favicons
pics/              Bilder; Dateien mit "-480" oder "-640" sind Vorschaubilder
data/              Quellmaterial (Facebook-Export)
tools/             Hilfsskripte
```

Jede Seite liegt als `index.html` in ihrem Ordner, damit die Adressen ohne `.html` funktionieren
(`/einsaetze/` statt `/einsaetze.html`). Alle Verweise und Bildpfade sind absolut, also mit
führendem `/`.

## Skripte in `assets/js/`

| Datei | Aufgabe |
| --- | --- |
| `einsaetze-data.js` | Alle Einsätze als Datenliste, Grundlage für Archiv und Startseite |
| `gallery-data.js` | Alle Bildergalerien mit Titeln und Bildtexten |
| `archive.js` | Filter, Suche, Seiten und Kennzahlen des Einsatzarchivs |
| `dienstplan.js` | Seitenweise Anzeige der Übungspläne |
| `pager.js` | Gemeinsames Blätter-Element für Archiv und Dienstplan |
| `site.js` | Menü, Wetter, Datenschutz-Hinweis, Lightbox |

Reihenfolge beim Einbinden: `gallery-data.js`, `pager.js`, `site.js`, dann die Skripte der Seite.

## Neuen Einsatz eintragen

1. `assets/js/einsaetze-data.js` öffnen.
2. Oben eine Zeile einfügen, neueste Einsätze zuerst.
3. Aufbau der Zeile:

```js
["JJJJ-MM-TT", "Uhrzeit", "Nr.", "typ", "Titel", "Ort / Details", "Quelle", "galerie"]
```

* `typ`: `brand`, `thl` (technische Hilfe), `bma` (Brandmeldeanlage / Fehlalarm) oder `sonstig`
* `galerie`: Kennung einer Bildergalerie aus `gallery-data.js`, sonst leer lassen
* Unbekannte Angaben als `""` eintragen, die Nummer als `"–"`

## Bilder und Galerien

* Neue Bilder als WebP in `pics/` ablegen, höchstens etwa 1600 Pixel breit.
* `python3 tools/thumbnails.py` erzeugt die Vorschaubilder und ergänzt `srcset` in allen Seiten.
  Voraussetzung: `pip install pillow`.
* Für eine neue Galerie in `assets/js/gallery-data.js` einen Eintrag ergänzen: Kennung, Titel und
  je Bild Pfad und Bildtext.
* Bilder aus Einsätzen gehören ins Einsatzarchiv, nicht in die Galerie.

## Lokal ansehen

```bash
python3 -m http.server 8000
```

Dann `http://localhost:8000` im Browser öffnen. Bitte über den Server und nicht per Doppelklick,
sonst greifen die absoluten Pfade nicht.

## Änderungen an CSS oder JavaScript

Die Verweise auf Stylesheet und Skripte tragen eine Versionsnummer, zum Beispiel
`/assets/js/site.js?v=20261220`. Nach jeder Änderung an `assets/` diese Nummer in allen Seiten
hochziehen, sonst zeigen Browser und Handys noch die alte Datei aus dem Cache. Ein Datum als
Nummer reicht.

## Veröffentlichen

Änderungen auf `main` pushen, GitHub Pages baut die Seite automatisch neu. Die Domain steht in
`CNAME`.

## Alte Adressen

Früher lagen alle Seiten als `einsaetze.html`, `galerie.html` und so weiter im Wurzelverzeichnis.
`404.html` erkennt diese Adressen und leitet auf den passenden Ordner um, damit geteilte Links
weiter funktionieren.

## Datenquellen

* Einsatzarchiv: eigene Aufzeichnungen und Facebook-Beiträge, Export in `data/`
* Wetter: open-meteo.com, siehe Datenschutzhinweis im Impressum
* Karte: OpenStreetMap
* Bilder: eigene Aufnahmen und Aufnahmen befreundeter Wehren, siehe Abschnitt „Fotos und Personen“
  im Impressum
