/* =========================================================
   Einsatzarchiv – zentrale Datenquelle
   ---------------------------------------------------------
   Neuer Einsatz? Oben einfügen (neueste zuerst):
   ["JJJJ-MM-TT", "Uhrzeit", "Nr.", "typ", "Titel", "Ort / Details", "Quelle", "galerie"]

   typ:      brand | thl | bma | sonstig
   galerie:  optionale Kennung einer Bildergalerie (z. B. "5mai26")
   ========================================================= */

const EINSAETZE = [
    ["2026-12-08", "", "–", "brand", "Gartenhütte in Brand", "Oberpferdt", "FF Ahornberg"],
    ["2026-09-19", "", "–", "thl", "Verkehrsunfall", "Münchberg", "FF Ahornberg (Website)"],
    ["2026-07-25", "03:06", "16/2026", "thl", "VU mit Pkw", "B2 zwischen Reuthlas und Münchberg / Rothenmühle", "FF Konradsreuth (FB)", "e-2026-07-25"],
    ["2026-05-05", "", "–", "brand", "Bewohntes Haus / Scheunenbrand mit Gasflaschen", "Weißlenreuth", "FF Ahornberg (Website)", "e-2026-05-05"],
    ["2026-02-13", "05:04", "01/2026", "bma", "BMA – Schmorbrand im Schaltschrank", "Hofer Straße, Konradsreuth", "FF Konradsreuth (FB)"],

    ["2025-04-14", "15:50", "08/2025", "brand", "B5 – Brand landwirtschaftliches Anwesen", "Almbranz – Alarmstufenerhöhung B4 auf B5, rund 180 Kräfte", "FF Lipperts / FF Ahornberg (FB)", "e-2025-04-14"],
    ["2025-04-05", "15:07", "11/2025 (Ahornberg)", "brand", "B2 – Brand Lkw", "Helmbrechtser Straße, Ahornberg", "FF Ahornberg (FB)", "e-2025-04-05"],
    ["2025-03-20", "00:37", "10/2025 (Ahornberg)", "brand", "B4 – Brand Stall / Scheune", "Kirchgasse, Ahornberg", "FF Ahornberg (FB)", "e-2025-03-20"],
    ["2025-03-08", "09:42", "10/2025 (Konradsreuth)", "bma", "BMA – Brandmeldeanlage", "Am Wiesengrund, Konradsreuth", "FF Konradsreuth (FB)"],
    ["2025-02-06", "ca. 18:34", "–", "thl", "Verkehrsunfall", "Helmbrechts / Ahornberg / Meierhof – „drei Alarmierungen in gut zwei Stunden“", "FF Helmbrechts (FB)"],
    ["2025-01-25", "10:50", "09/2025", "sonstig", "B3 – Starker Brandgeruch im Mehrfamilienhaus", "Am Lustgarten, Konradsreuth", "FF Konradsreuth (FB)", "e-2025-01-25"],
    ["2025-01-14", "13:51", "04/2025", "thl", "VU mit drei Pkw", "Hofer Straße", "FF Konradsreuth (FB)", "e-2025-01-14"],
    ["2025-01-12", "20:10", "02/2025", "brand", "B1 – Kleinbrand (Tanne)", "Am Kirchberg – freistehender Baum schnell abgelöscht", "FF Konradsreuth (FB)"],
    ["2025-01-02", "17:27", "01/2025", "thl", "VU mit zwei Pkw", "B2 – Rothenmühle", "FF Konradsreuth (FB)", "e-2025-01-02"],

    ["2024-10-22", "08:22", "25/2024", "bma", "BMA – Brandmeldeanlage", "Am Wiesengrund, Konradsreuth", "FF Konradsreuth (FB)"],
    ["2024-10-03", "16:24", "23/2024", "brand", "B3 – Zimmerbrand", "Lindenweg, Oberpferdt", "FF Konradsreuth (FB)", "e-2024-10-03"],
    ["2024-08-31", "17:27", "20/2024", "brand", "B2 – Brand Gartenhütte", "Gartenanlage Fichtelgebirgsstraße", "FF Konradsreuth (FB)", "e-2024-08-31"],
    ["2024-08-05", "12:20", "18/2024", "sonstig", "ABC 1 – Geruch nach Erdgas", "Sportplatzstraße, Konradsreuth", "FF Konradsreuth (FB)"],
    ["2024-07-13", "17:52", "15/2024", "bma", "B – Ausgelöster Rauchwarnmelder ohne Feststellung", "Bachstraße, Konradsreuth", "FF Konradsreuth (FB)"],
    ["2024-03-10", "04:16", "08/2024", "sonstig", "ABC 1 – Gasgeruch / Automatensprengung", "Weberstraße, Konradsreuth", "FF Konradsreuth (FB)", "e-2024-03-10"],

    ["2023-09-22", "11:52", "26/2023", "bma", "BMA – Brandmeldeanlage", "Alte Hofer Straße, Konradsreuth", "FF Konradsreuth (FB)"],
    ["2023-09-17", "14:13", "24/2023", "brand", "B3 – Brand am Gebäude", "Am Schlosspark, Konradsreuth", "FF Konradsreuth (FB)", "e-2023-09-17"],
    ["2023-08-26", "09:20", "21/2023", "bma", "BMA – Brandmeldeanlage", "Am Wiesengrund, Konradsreuth", "FF Konradsreuth (FB)"],
    ["2023-07-26", "17:43", "18/2023", "brand", "B3 – Zimmerbrand", "Silberbacher Straße", "FF Konradsreuth (FB)", "e-2023-07-26"],
    ["2023-05-05", "19:48", "07/2023", "brand", "B1 – Brand im Freien / Rauchentwicklung", "Schwarzenfurth", "FF Konradsreuth (FB)"],
    ["2023-04-15", "20:06", "06/2023", "brand", "B2 – Kaminbrand", "Bachstraße, Konradsreuth", "FF Konradsreuth (FB)", "e-2023-04-15"],

    ["2022-08-05", "ca. 09:21", "–", "brand", "Brand Wald groß", "Über 1.000 m²", "FF Helmbrechts (FB)"],
    ["2022-03-05", "ca. 17:56", "–", "thl", "THL: VU mit Baum", "Auto kollidiert mit Baum – Fahrer tot (Lkr. Hof)", "Frankenpost (FB)"],

    ["2021-09-14", "ca. 16:50", "091/2021", "thl", "THL: VU mit Pkw", "Verkehrsunfall mit Pkw", "FF Helmbrechts (FB)"],
    ["2021-07-04", "ca. 21:21", "052/2021", "thl", "THL", "Technische Hilfeleistung", "FF Helmbrechts (FB)"],
    ["2021-06-21", "17:33", "18/2021", "thl", "VU mit mehreren Pkw", "B2 Reuthlas Richtung Münchberg, Kreuzung", "FF Konradsreuth (FB)"],
    ["2021-06-13", "12:55", "15/2021", "brand", "B1 – Brand Container", "Silberbacher Straße", "FF Konradsreuth (FB)", "e-2021-06-13"],
    ["2021-05-08", "18:35", "09/2021", "thl", "VU – Person eingeklemmt", "VU – Person eingeklemmt", "B2, Weißenreuth Richtung Münchberg", "e-2021-05-08"],

    ["2019-12-25", "19:26", "14/2019", "thl", "THL: VU eingeklemmte Person", "2 Pkw auf der St 2149 bei Meierhof – Frontalcrash, mehrere Verletzte", "FF Ahornberg (FB)"],
    ["2019-12-18", "21:34", "13/2019", "brand", "B: Brand landwirtschaftliches Anwesen", "Gottfriedsreuth (Schwarzenbach a. d. Saale) – 5 Verletzte", "FF Ahornberg (FB)"],
    ["2019-12-06", "16:34", "12/2019", "thl", "THL: VU", "Auf der B2 bei der Schotteneinzel", "FF Ahornberg (FB)"],
    ["2019-09-03", "15:09", "11/2019", "brand", "B: Brand Container", "Oberpferdt", "FF Ahornberg (FB)"],
    ["2019-08-21", "12:54", "10/2019", "brand", "B: Brand Industriegebäude", "Konradsreuth", "FF Ahornberg (FB)"],
    ["2019-07-26", "16:32", "9/2019", "brand", "B: Brand Freifläche (groß)", "Bei Wölbersbach", "FF Ahornberg (FB)"],
    ["2019-07-26", "10:23", "8/2019", "brand", "B: Brand Freifläche (klein)", "Bei Almbranz", "FF Ahornberg (FB)"],
    ["2019-07-23", "22:17", "7/2019", "thl", "THL: VU mit Personenschaden", "Auf der B2 bei Reuthlas", "FF Ahornberg (FB)"],
    ["2019-07-13", "13:57", "6/2019", "brand", "B: Gebäude, hohe Personenzahl", "Krankenhaus Münchberg", "FF Ahornberg (FB)"],
    ["2019-06-16", "01:36", "5/2019", "brand", "B: Unklare Rauchentwicklung", "Konradsreuth – kein Eingreifen nötig", "FF Ahornberg (FB)"],
    ["2019-04-12", "15:33", "4/2019", "brand", "B: Freifläche (< 100 m²)", "Bei Weißlenreuth", "FF Ahornberg (FB)"],
    ["2019-03-30", "18:11", "3/2019", "thl", "THL: VU", "Zwischen Reuthlas und Modlitz – kein Eingreifen nötig", "FF Ahornberg (FB)"],
    ["2019-03-20", "10:43", "2/2019", "brand", "B: Landwirtschaftliches Fahrzeug", "Reuthlas – kein Eingreifen erforderlich", "FF Ahornberg (FB)"],
    ["2019-01-08", "18:13", "1/2019", "thl", "THL: VU eingeklemmte Person", "Ahornberg, Ortsausgang Richtung Helmbrechts", "FF Ahornberg (FB)"],

    ["2018-12-01", "23:25", "10/2018", "brand", "B: Wohnhausbrand (B4)", "Konradsreuth", "FF Ahornberg (FB)"],
    ["2018-11-16", "20:17", "9/2018", "thl", "THL: Baum auf Straße", "B2 zwischen Reuthlas und Schotteneinzel", "FF Ahornberg (FB)"],
    ["2018-11-09", "13:52", "8/2018", "thl", "THL: Rettung Waldunfall", "Ohne eingeklemmte Person bei Birkenhof", "FF Ahornberg (FB)"],
    ["2018-10-05", "17:45", "7/2018", "thl", "THL: VU mit Motorrad", "B2 zwischen Reuthlas und Schotteneinzel", "FF Ahornberg (FB)"],
    ["2018-09-28", "09:48", "6/2018", "thl", "THL: VU", "B2 Richtung Münchberg, Einfahrt Markersreuth", "FF Ahornberg (FB)"],
    ["2018-07-31", "11:23", "5/2018", "brand", "B: Rauchentwicklung im Freien", "Bei Markersreuth", "FF Ahornberg (FB)"],
    ["2018-07-27", "12:22", "4/2018", "brand", "B: Brand Gartenhütte", "Konradsreuth", "FF Ahornberg (FB)"],
    ["2018-07-16", "17:34", "3/2018", "brand", "B: Unklare Rauchentwicklung", "Rabenreuth", "FF Ahornberg (FB)"],
    ["2018-05-09", "17:14", "2/2018", "brand", "B: Brand an Gebäude (im Freien)", "Konradsreuth", "FF Ahornberg (FB)"],
    ["2018-02-11", "02:31", "1/2018", "thl", "THL: VU eingeklemmte Person", "HO 25 zwischen Helmbrechts und Ahornberg", "FF Ahornberg (FB)"],

    ["2017-08-05", "09:38", "8/2017", "bma", "B: BMA", "Altenpflegeheim Konradsreuth", "FF Ahornberg (FB)"],
    ["2017-07-31", "23:53", "7/2017", "brand", "B: Brand Wohnung / Person in Gefahr", "Ahornberg – bei Eintreffen bereits gelöscht", "FF Ahornberg (FB)"],
    ["2017-07-31", "15:30", "6/2017", "bma", "B: BMA (Fehlalarm)", "Fa. Alukon, Konradsreuth", "FF Ahornberg (FB)"],
    ["2017-06-09", "06:53", "5/2017", "brand", "B/THL: Pkw-Brand nach VU", "HO 25 zwischen Ahornberg und Helmbrechts", "FF Ahornberg (FB)"],
    ["2017-05-10", "11:43", "4/2017", "bma", "B: BMA (Fehlalarm)", "Fa. Lochner, Konradsreuth", "FF Ahornberg (FB)"],
    ["2017-04-12", "15:56", "3/2017", "thl", "THL: Ausgelaufener Gefahrstoff", "Agrarzentrum Markersreuth", "FF Ahornberg (FB)"],
    ["2017-04-01", "11:53", "2/2017", "brand", "B: Ausgelöster Rauchmelder", "Konradsreuth", "FF Ahornberg (FB)"],
    ["2017-02-02", "06:25", "1/2017", "thl", "THL: VU / Ölspur", "Zwischen Jehsen und Meierhof", "FF Ahornberg (FB)"],

    ["2016-09-27", "15:25", "12/2016", "bma", "B: BMA (Fehlalarm)", "Fa. Alukon, Konradsreuth", "FF Ahornberg (FB)"],
    ["2016-09-07", "10:41", "11/2016", "bma", "B: BMA (Fehlalarm)", "Fa. Alukon, Konradsreuth", "FF Ahornberg (FB)"],
    ["2016-08-10", "09:48", "10/2016", "brand", "B: Brand Industriegebäude", "Münchberg, Bayreuther Straße", "FF Ahornberg (FB)"],
    ["2016-07-04", "16:01", "9/2016", "bma", "B: BMA (Fehlalarm)", "Fa. Lochner, Konradsreuth", "FF Ahornberg (FB)"],
    ["2016-07-02", "23:53", "8/2016", "sonstig", "THL: Brandwache", "Feuerwerk des FC Ahornberg", "FF Ahornberg (FB)"],
    ["2016-06-12", "15:26", "7/2016", "bma", "B: BMA (Fehlalarm)", "Altenheim Konradsreuth", "FF Ahornberg (FB)"],
    ["2016-05-04", "13:01", "6/2016", "bma", "B: BMA (Fehlalarm)", "Gymnasium Münchberg", "FF Ahornberg (FB)"],
    ["2016-05-03", "20:35", "5/2016", "bma", "B: Wohnhausbrand (Fehlalarm)", "Konradsreuth", "FF Ahornberg (FB)"],
    ["2016-03-30", "17:58", "4/2016", "thl", "THL: Ölspur", "Ahornberg – ca. 6 km Dieselspur von Helmbrechts nach Ahornberg", "FF Ahornberg (FB)"],
    ["2016-02-27", "18:14", "3/2016", "brand", "B: Biogasanlage", "Meierhof (Münchberg)", "FF Ahornberg (FB)"],
    ["2016-02-02", "12:06", "2/2016", "bma", "B: BMA (Fehlalarm)", "Fa. Lochner, Konradsreuth", "FF Ahornberg (FB)"],
    ["2016-01-29", "10:14", "1/2016", "brand", "B: Kaminbrand", "Landwirtschaftliches Wohngebäude, Ahornberg", "FF Ahornberg (FB)"],

    ["2015-12-28", "10:50", "15/2015", "brand", "B: Landwirtschaftliches Nutzfahrzeug", "Markersreuth", "FF Ahornberg (FB)"],
    ["2015-11-20", "01:07", "14/2015", "bma", "B: BMA (Fehlalarm)", "Fa. Alukon, Konradsreuth", "FF Ahornberg (FB)"],
    ["2015-11-13", "07:08", "13/2015", "bma", "B: BMA (Fehlalarm)", "Fa. Rohleder, Konradsreuth", "FF Ahornberg (FB)"],
    ["2015-11-03", "17:50", "12/2015", "bma", "B: BMA (Fehlalarm)", "Fa. Alukon, Konradsreuth", "FF Ahornberg (FB)"],
    ["2015-10-02", "13:20", "11/2015", "brand", "B: Gebüschbrand", "Jehsen / Münchberg", "FF Ahornberg (FB)"],
    ["2015-09-27", "00:22", "10/2015", "brand", "B 5: Landwirtschaftliches Anwesen", "Ortskern Konradsreuth – mehrere Scheunen zerstört", "FF Ahornberg (FB)"],
    ["2015-08-23", "ca. 23:00", "–", "brand", "Großbrand Sägewerk", "Rauschenhammermühle (Schwarzenbach a. Wald), Katastrophenalarm", "FF Ahornberg (FB)"],
    ["2015-08-13", "10:54", "9/2015", "bma", "B: BMA (Fehlalarm)", "Fa. Alukon, Konradsreuth", "FF Ahornberg (FB)"],
    ["2015-08-12", "ca. 23:14", "8/2015", "brand", "B: Feldbrand (Stoppelfeld)", "", "FF Ahornberg (FB)"],
    ["2015-08-11", "07:45", "7/2015", "bma", "B: BMA (Fehlalarm)", "Fa. Lochner, Konradsreuth", "FF Ahornberg (FB)"],
    ["2015-08-10", "15:53", "6/2015", "brand", "B: Feldbrand", "Markersreuth / Grund", "FF Ahornberg (FB)"],
    ["2015-07-07", "19:30", "5/2015", "thl", "THL: Ölspur", "Ahornberg, „In der Anzing“", "FF Ahornberg (FB)"],
    ["2015-06-27", "", "–", "bma", "B: Wohnungsbrand (Fehlalarm)", "Konradsreuth – Einsatzfahrt abgebrochen", "FF Ahornberg (FB)"],
    ["2015-05-09", "18:52", "–", "thl", "THL: VU eingeklemmte Person", "Absang / Helmbrechts, Höhe Steinmühle – 19-Jähriger schwer verletzt", "FF Ahornberg (FB)"],
    ["2015-05-09", "13:41", "–", "sonstig", "THL: Verkehrsabsicherung", "Frankenwald-Wandermarathon, Schwarzholzwinkel / Münchberg", "FF Ahornberg (FB)"],
];
