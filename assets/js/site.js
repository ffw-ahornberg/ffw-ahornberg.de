/* =========================================================
   Freiwillige Feuerwehr Ahornberg – Basis-Skript
   ========================================================= */
(function () {
    'use strict';

    /* ---------- Jahr im Footer ---------- */
    document.querySelectorAll('[data-year]').forEach(function (el) {
        el.textContent = String(new Date().getFullYear());
    });

    /* ---------- Mobile Navigation ---------- */
    var toggle = document.querySelector('.menu-toggle');
    var mobileNav = document.getElementById('mobileNav');

    function setMenu(open) {
        if (!toggle || !mobileNav) return;
        toggle.setAttribute('aria-expanded', String(open));
        mobileNav.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            setMenu(toggle.getAttribute('aria-expanded') !== 'true');
        });
    }
    if (mobileNav) {
        mobileNav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { setMenu(false); });
        });
    }

    /* ---------- Scroll-Reveal ---------- */
    var revealables = document.querySelectorAll('.feature, .entry, .table-block, .gallery-item, .contact-card');
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        revealables.forEach(function (el) {
            el.classList.add('reveal');
            observer.observe(el);
        });
    }

    /* ---------- Scroll-to-top ---------- */
    var scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        var updateScrollBtn = function () {
            scrollTopBtn.classList.toggle('show', window.scrollY > 500);
        };
        window.addEventListener('scroll', updateScrollBtn, { passive: true });
        updateScrollBtn();
        scrollTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- Datenschutz-Hinweis ---------- */
    var banner = document.getElementById('privacyBanner');
    var accept = document.getElementById('privacyAccept');
    if (banner && accept) {
        var accepted = false;
        try { accepted = localStorage.getItem('ffw-consent') === 'yes'; } catch (e) { accepted = true; }
        if (!accepted) {
            window.setTimeout(function () { banner.classList.add('show'); }, 1800);
        }
        accept.addEventListener('click', function () {
            try { localStorage.setItem('ffw-consent', 'yes'); } catch (e) { /* ignore */ }
            banner.classList.remove('show');
        });
    }

    /* ---------- Wetter (Open-Meteo, nur auf der Startseite) ---------- */
    var weatherBox = document.getElementById('weather');
    if (weatherBox) {
        var codes = {
            0: 'Klar', 1: 'Überwiegend klar', 2: 'Teilweise bewölkt', 3: 'Bewölkt',
            45: 'Neblig', 48: 'Nebel mit Reif', 51: 'Leichter Nieselregen', 53: 'Mäßiger Nieselregen',
            55: 'Starker Nieselregen', 56: 'Gefrierender Nieselregen', 57: 'Gefrierender Nieselregen',
            61: 'Leichter Regen', 63: 'Mäßiger Regen', 65: 'Starker Regen',
            66: 'Gefrierender Regen', 67: 'Gefrierender Regen',
            71: 'Leichter Schneefall', 73: 'Mäßiger Schneefall', 75: 'Starker Schneefall',
            77: 'Schneekörner', 80: 'Leichte Regenschauer', 81: 'Mäßige Regenschauer',
            82: 'Starke Regenschauer', 85: 'Leichte Schneeschauer', 86: 'Starke Schneeschauer',
            95: 'Gewitter', 96: 'Gewitter mit Hagel', 99: 'Schweres Gewitter mit Hagel'
        };

        var loadWeather = function () {
            fetch('https://api.open-meteo.com/v1/forecast?latitude=50.2167&longitude=11.9167&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Europe%2FBerlin')
                .then(function (response) {
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return response.json();
                })
                .then(function (data) {
                    var current = data.current || {};
                    var desc = codes[current.weather_code] || 'Keine Angabe';
                    weatherBox.innerHTML =
                        '<div>' +
                        '<div class="weather-temp">' + Math.round(current.temperature_2m) + '&deg;C</div>' +
                        '<div class="weather-desc">' + desc + '</div>' +
                        '</div>' +
                        '<div>' +
                        '<div class="weather-data">' +
                        '<span>Luftfeuchte <b>' + Math.round(current.relative_humidity_2m) + '%</b></span>' +
                        '<span>Wind <b>' + Math.round(current.wind_speed_10m) + ' km/h</b></span>' +
                        '<span>Stand <b>' + new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr</b></span>' +
                        '</div>' +
                        '<div class="weather-src">Live-Daten von open-meteo.com f&uuml;r Ahornberg (50,22&deg; N / 11,92&deg; O)</div>' +
                        '</div>';
                })
                .catch(function () {
                    weatherBox.innerHTML = '<div><div class="weather-desc">Wetterdaten sind momentan nicht abrufbar.</div>' +
                        '<div class="weather-src">Der externe Dienst open-meteo.com antwortet gerade nicht.</div></div>';
                });
        };

        loadWeather();
        window.setInterval(loadWeather, 600000);
    }

    /* ---------- Bildergalerien ---------- */
    var GALLERIES = {
        fahrzeug: {
            title: 'Löschgruppenfahrzeug',
            images: [['pics/feuerwehrauto.webp', 'Löschgruppenfahrzeug der FF Ahornberg']]
        },
        haus: {
            title: 'Feuerwehrhaus',
            images: [['pics/feuerwehrhaus.webp', 'Feuerwehrhaus in der Kirchgasse']]
        },
        uebung: {
            title: 'Übungsbetrieb',
            images: [
                ['pics/uebungsbrand.webp', 'Übungsbrand – realitätsnahe Ausbildung'],
                ['pics/gemeinschaft.webp', 'Kameradschaft im Übungsdienst']
            ]
        },
        funk: {
            title: 'Funkübung',
            images: [
                ['pics/funkuebung/1.webp', 'Funkübung – Kommunikation im Einsatz'],
                ['pics/funkuebung/2.webp', 'Funkübung – Ausbildung an den Geräten']
            ]
        },
        fahrzeugkunde: {
            title: 'Jugend-Übung Fahrzeugkunde',
            images: [
                ['pics/Fahrzeugkunde/1.webp', 'Fahrzeugkunde mit der Jugendfeuerwehr'],
                ['pics/Fahrzeugkunde/2.webp', 'Fahrzeugkunde mit der Jugendfeuerwehr'],
                ['pics/Fahrzeugkunde/3.webp', 'Fahrzeugkunde mit der Jugendfeuerwehr']
            ]
        },
        drehleiter: {
            title: 'Drehleiterübung in Helmbrechts',
            images: [
                ['pics/drehleiteruebung/drehleiteruebung1.webp', 'Drehleiterübung in Helmbrechts'],
                ['pics/drehleiteruebung/drehleiteruebung2.webp', 'Drehleiterübung in Helmbrechts'],
                ['pics/drehleiteruebung/drehleiteruebung3.webp', 'Drehleiterübung in Helmbrechts'],
                ['pics/drehleiteruebung/drehleiteruebung4.webp', 'Drehleiterübung in Helmbrechts'],
                ['pics/drehleiteruebung/drehleiteruebung5.webp', 'Drehleiterübung in Helmbrechts'],
                ['pics/drehleiteruebung/drehleiteruebung6.webp', 'Drehleiterübung in Helmbrechts'],
                ['pics/drehleiteruebung/drehleiteruebung7.webp', 'Drehleiterübung in Helmbrechts'],
                ['pics/drehleiteruebung/drehleiteruebung8.webp', 'Drehleiterübung in Helmbrechts']
            ]
        },
        'fb-einsatz': {
            title: 'Einsätze',
            images: [
                ['pics/fb/scheunenbrand-nacht.webp', 'Scheunenbrand bei Nacht'],
                ['pics/fb/drehleiter-loescheinsatz.webp', 'Drehleiter im Löscheinsatz'],
                ['pics/fb/waldbrand.webp', 'Waldbrand am Straßenrand'],
                ['pics/fb/atemschutz-innenangriff.webp', 'Atemschutzträger beim Innenangriff'],
                ['pics/fb/einsatzkraefte-flammen.webp', 'Zwei Einsatzkräfte vor der Flammenwand'],
                ['pics/fb/unfall-nacht.webp', 'Verkehrsunfall bei Nacht'],
                ['pics/fb/einsatzstelle-nacht.webp', 'Einsatzstelle bei Nacht'],
                ['pics/fb/dachstuhl-brand.webp', 'Dachstuhl im Vollbrand'],
                ['pics/fb/wohnhaus-brand-winter.webp', 'Wohnhausbrand im Winter'],
                ['pics/fb/brandstelle-tag-danach.webp', 'Brandstelle am nächsten Tag'],
                ['pics/fb/wasserfoerderung-traktor.webp', 'Wasserförderung über den Acker'],
                ['pics/fb/waldbrand-loescharbeiten.webp', 'Löscharbeiten im Wald'],
                ['pics/fb/waldbrand-schlauchleitung.webp', 'Schlauchleitung zum Waldbrand'],
                ['pics/fb/pkw-nach-unfall.webp', 'Pkw nach dem Unfall']
            ]
        },
        'fb-mannschaft': {
            title: 'Mannschaft & Geschichte',
            images: [
                ['pics/fb/mannschaft.webp', 'Die Mannschaft der FF Ahornberg'],
                ['pics/fb/ahornberg-historisch.webp', 'Ahornberg – historische Ansicht'],
                ['pics/fb/pferdefuhrwerk.webp', 'Historische Aufnahme mit Pferdefuhrwerk'],
                ['pics/fb/luftbild-ahornberg.webp', 'Ahornberg aus der Luft'],
                ['pics/fb/ausgehuniform.webp', 'Die Mannschaft in Ausgehuniform']
            ]
        },
        'vereinsleben': {
            title: 'Vereinsleben',
            images: [
                ['pics/fb/feier-feuerwehrhaus.webp', 'Feier am Feuerwehrhaus'],
                ['pics/fb/jubilaeum-150.webp', '150 Jahre Feuerwehr Ahornberg'],
                ['pics/fb/festzelt.webp', 'Im Festzelt']
            ]
        },
        'e-2026-07-25': {
            title: 'VU mit Pkw',
            images: [
                ['pics/einsaetze/2026-07-25/1.webp', 'VU mit Pkw – Bild 1'],
                ['pics/einsaetze/2026-07-25/2.webp', 'VU mit Pkw – Bild 2'],
                ['pics/einsaetze/2026-07-25/3.webp', 'VU mit Pkw – Bild 3'],
                ['pics/einsaetze/2026-07-25/4.webp', 'VU mit Pkw – Bild 4']
            ]
        },
        'e-2026-05-05': {
            title: 'Scheunenbrand Weißenreuth',
            images: [
                ['pics/einsaetze/2026-05-05/1.webp', 'Scheunenbrand Weißenreuth – Bild 1'],
                ['pics/einsaetze/2026-05-05/2.webp', 'Scheunenbrand Weißenreuth – Bild 2'],
                ['pics/einsaetze/2026-05-05/3.webp', 'Scheunenbrand Weißenreuth – Bild 3'],
                ['pics/einsaetze/2026-05-05/4.webp', 'Scheunenbrand Weißenreuth – Bild 4'],
                ['pics/einsaetze/2026-05-05/5.webp', 'Scheunenbrand Weißenreuth – Bild 5'],
                ['pics/einsaetze/2026-05-05/6.webp', 'Scheunenbrand Weißenreuth – Bild 6'],
                ['pics/einsaetze/2026-05-05/7.webp', 'Scheunenbrand Weißenreuth – Bild 7'],
                ['pics/einsaetze/2026-05-05/8.webp', 'Scheunenbrand Weißenreuth – Bild 8'],
                ['pics/einsaetze/2026-05-05/9.webp', 'Scheunenbrand Weißenreuth – Bild 9'],
                ['pics/einsaetze/2026-05-05/10.webp', 'Scheunenbrand Weißenreuth – Bild 10'],
                ['pics/einsaetze/2026-05-05/11.webp', 'Scheunenbrand Weißenreuth – Bild 11'],
                ['pics/einsaetze/2026-05-05/12.webp', 'Scheunenbrand Weißenreuth – Bild 12'],
                ['pics/einsaetze/2026-05-05/13.webp', 'Scheunenbrand Weißenreuth – Bild 13']
            ]
        },
        'e-2025-04-14': {
            title: 'B5 – Brand landwirtschaftliches Anwesen',
            images: [
                ['pics/einsaetze/2025-04-14/1.webp', 'B5 – Brand landwirtschaftliches Anwesen – Bild 1'],
                ['pics/einsaetze/2025-04-14/2.webp', 'B5 – Brand landwirtschaftliches Anwesen – Bild 2'],
                ['pics/einsaetze/2025-04-14/3.webp', 'B5 – Brand landwirtschaftliches Anwesen – Bild 3']
            ]
        },
        'e-2025-04-05': {
            title: 'B2 – Brand Lkw',
            images: [
                ['pics/einsaetze/2025-04-05/1.webp', 'B2 – Brand Lkw – Bild 1'],
                ['pics/einsaetze/2025-04-05/2.webp', 'B2 – Brand Lkw – Bild 2']
            ]
        },
        'e-2025-03-20': {
            title: 'B4 – Brand Stall / Scheune',
            images: [
                ['pics/einsaetze/2025-03-20/1.webp', 'B4 – Brand Stall / Scheune – Bild 1']
            ]
        },
        'e-2025-01-25': {
            title: 'B3 – Starker Brandgeruch im Mehrfamilienhaus',
            images: [
                ['pics/einsaetze/2025-01-25/1.webp', 'B3 – Starker Brandgeruch im Mehrfamilienhaus – Bild 1'],
                ['pics/einsaetze/2025-01-25/2.webp', 'B3 – Starker Brandgeruch im Mehrfamilienhaus – Bild 2']
            ]
        },
        'e-2025-01-14': {
            title: 'VU mit drei Pkw',
            images: [
                ['pics/einsaetze/2025-01-14/1.webp', 'VU mit drei Pkw – Bild 1'],
                ['pics/einsaetze/2025-01-14/2.webp', 'VU mit drei Pkw – Bild 2']
            ]
        },
        'e-2025-01-02': {
            title: 'VU mit zwei Pkw',
            images: [
                ['pics/einsaetze/2025-01-02/1.webp', 'VU mit zwei Pkw – Bild 1']
            ]
        },
        'e-2024-10-03': {
            title: 'B3 – Zimmerbrand',
            images: [
                ['pics/einsaetze/2024-10-03/1.webp', 'B3 – Zimmerbrand – Bild 1'],
                ['pics/einsaetze/2024-10-03/2.webp', 'B3 – Zimmerbrand – Bild 2']
            ]
        },
        'e-2024-08-31': {
            title: 'B2 – Brand Gartenhütte',
            images: [
                ['pics/einsaetze/2024-08-31/1.webp', 'B2 – Brand Gartenhütte – Bild 1'],
                ['pics/einsaetze/2024-08-31/2.webp', 'B2 – Brand Gartenhütte – Bild 2'],
                ['pics/einsaetze/2024-08-31/3.webp', 'B2 – Brand Gartenhütte – Bild 3']
            ]
        },
        'e-2024-03-10': {
            title: 'ABC 1 – Gasgeruch / Automatensprengung',
            images: [
                ['pics/einsaetze/2024-03-10/1.webp', 'ABC 1 – Gasgeruch / Automatensprengung – Bild 1'],
                ['pics/einsaetze/2024-03-10/2.webp', 'ABC 1 – Gasgeruch / Automatensprengung – Bild 2'],
                ['pics/einsaetze/2024-03-10/3.webp', 'ABC 1 – Gasgeruch / Automatensprengung – Bild 3'],
                ['pics/einsaetze/2024-03-10/4.webp', 'ABC 1 – Gasgeruch / Automatensprengung – Bild 4']
            ]
        },
        'e-2023-09-17': {
            title: 'B3 – Brand am Gebäude',
            images: [
                ['pics/einsaetze/2023-09-17/1.webp', 'B3 – Brand am Gebäude – Bild 1']
            ]
        },
        'e-2023-07-26': {
            title: 'B3 – Zimmerbrand',
            images: [
                ['pics/einsaetze/2023-07-26/1.webp', 'B3 – Zimmerbrand – Bild 1'],
                ['pics/einsaetze/2023-07-26/2.webp', 'B3 – Zimmerbrand – Bild 2'],
                ['pics/einsaetze/2023-07-26/3.webp', 'B3 – Zimmerbrand – Bild 3'],
                ['pics/einsaetze/2023-07-26/4.webp', 'B3 – Zimmerbrand – Bild 4']
            ]
        },
        'e-2023-04-15': {
            title: 'B2 – Kaminbrand',
            images: [
                ['pics/einsaetze/2023-04-15/1.webp', 'B2 – Kaminbrand – Bild 1']
            ]
        },
        'e-2021-06-13': {
            title: 'B1 – Brand Container',
            images: [
                ['pics/einsaetze/2021-06-13/1.webp', 'B1 – Brand Container – Bild 1'],
                ['pics/einsaetze/2021-06-13/2.webp', 'B1 – Brand Container – Bild 2']
            ]
        },
        'e-2021-05-08': {
            title: 'VU – Person eingeklemmt',
            images: [
                ['pics/einsaetze/2021-05-08/1.webp', 'VU – Person eingeklemmt – Bild 1'],
                ['pics/einsaetze/2021-05-08/2.webp', 'VU – Person eingeklemmt – Bild 2'],
                ['pics/einsaetze/2021-05-08/3.webp', 'VU – Person eingeklemmt – Bild 3'],
                ['pics/einsaetze/2021-05-08/4.webp', 'VU – Person eingeklemmt – Bild 4']
            ]
        },
    };

    var lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    var lbImage = lightbox.querySelector('img');
    var lbCaption = lightbox.querySelector('[data-lightbox-caption]');
    var lbCounter = lightbox.querySelector('[data-lightbox-counter]');
    var activeGroup = null;
    var activeIndex = 0;
    var lastFocus = null;

    function renderLightbox() {
        var gallery = GALLERIES[activeGroup];
        if (!gallery) return;
        var image = gallery.images[activeIndex];
        lbImage.src = image[0];
        lbImage.alt = image[1];
        lbCaption.textContent = gallery.title;
        lbCounter.textContent = (activeIndex + 1) + ' / ' + gallery.images.length;
    }

    function openLightbox(group, index) {
        if (!GALLERIES[group]) return;
        activeGroup = group;
        activeIndex = index || 0;
        lastFocus = document.activeElement;
        renderLightbox();
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        lightbox.querySelector('.lightbox-close').focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        lbImage.src = '';
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function step(delta) {
        var gallery = GALLERIES[activeGroup];
        if (!gallery) return;
        activeIndex = (activeIndex + delta + gallery.images.length) % gallery.images.length;
        renderLightbox();
    }

    document.addEventListener('click', function (event) {
        var trigger = event.target.closest('[data-gallery]');
        if (trigger) {
            event.preventDefault();
            openLightbox(trigger.getAttribute('data-gallery'), parseInt(trigger.getAttribute('data-index') || '0', 10));
            return;
        }
        if (event.target.closest('[data-lightbox-close]')) { closeLightbox(); return; }
        if (event.target.closest('[data-lightbox-prev]')) { step(-1); return; }
        if (event.target.closest('[data-lightbox-next]')) { step(1); return; }
        if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (event) {
        if (!lightbox.classList.contains('open')) return;
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
    });

    window.FFW = { openLightbox: openLightbox, galleries: GALLERIES };
})();
