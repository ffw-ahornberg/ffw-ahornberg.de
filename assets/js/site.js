(function () {
    'use strict';

    var currentYear = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach(function (element) {
        element.textContent = currentYear;
    });

    var menuToggle = document.querySelector('.menu-toggle');
    var mobileNav = document.getElementById('mobileNav');

    function setMenuOpen(open) {
        if (!menuToggle || !mobileNav) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        mobileNav.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', function () {
            setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
        });
    }

    if (mobileNav) {
        mobileNav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { setMenuOpen(false); });
        });
    }

    var revealItems = document.querySelectorAll('.feature, .entry, .table-block, .gallery-item, .contact-card');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if ('IntersectionObserver' in window && !reduceMotion) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        revealItems.forEach(function (element) {
            element.classList.add('reveal');
            revealObserver.observe(element);
        });
    }

    var scrollTopButton = document.getElementById('scrollTopBtn');

    if (scrollTopButton) {
        var updateScrollButton = function () {
            scrollTopButton.classList.toggle('show', window.scrollY > 500);
        };

        window.addEventListener('scroll', updateScrollButton, { passive: true });
        updateScrollButton();
        scrollTopButton.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    var privacyBanner = document.getElementById('privacyBanner');
    var privacyAccept = document.getElementById('privacyAccept');

    if (privacyBanner && privacyAccept) {
        var consentGiven = false;
        try {
            consentGiven = localStorage.getItem('ffw-consent') === 'yes';
        } catch (error) {
            consentGiven = true;
        }

        if (!consentGiven) {
            window.setTimeout(function () { privacyBanner.classList.add('show'); }, 1800);
        }

        privacyAccept.addEventListener('click', function () {
            try {
                localStorage.setItem('ffw-consent', 'yes');
            } catch (error) {
                consentGiven = true;
            }
            privacyBanner.classList.remove('show');
        });
    }

    var weatherPanel = document.getElementById('weather');

    if (weatherPanel) {
        var weatherCodes = {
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

        var weatherUrl = 'https://api.open-meteo.com/v1/forecast'
            + '?latitude=50.2167&longitude=11.9167'
            + '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code'
            + '&timezone=Europe%2FBerlin';

        var showWeather = function () {
            fetch(weatherUrl)
                .then(function (response) {
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return response.json();
                })
                .then(function (data) {
                    var current = data.current || {};
                    var description = weatherCodes[current.weather_code] || 'Keine Angabe';
                    var time = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

                    weatherPanel.innerHTML =
                        '<div>' +
                        '<div class="weather-temp">' + Math.round(current.temperature_2m) + '&deg;C</div>' +
                        '<div class="weather-desc">' + description + '</div>' +
                        '</div>' +
                        '<div>' +
                        '<div class="weather-data">' +
                        '<span>Luftfeuchte <b>' + Math.round(current.relative_humidity_2m) + '%</b></span>' +
                        '<span>Wind <b>' + Math.round(current.wind_speed_10m) + ' km/h</b></span>' +
                        '<span>Stand <b>' + time + ' Uhr</b></span>' +
                        '</div>' +
                        '<div class="weather-src">Live-Daten von open-meteo.com f&uuml;r Ahornberg (50,22&deg; N / 11,92&deg; O)</div>' +
                        '</div>';
                })
                .catch(function () {
                    weatherPanel.innerHTML =
                        '<div><div class="weather-desc">Wetterdaten sind momentan nicht abrufbar.</div>' +
                        '<div class="weather-src">Der externe Dienst open-meteo.com antwortet gerade nicht.</div></div>';
                });
        };

        showWeather();
        window.setInterval(showWeather, 600000);
    }

    var galleries = window.GALLERIES || {};
    var lightbox = document.getElementById('lightbox');

    if (!lightbox) return;

    var lightboxImage = lightbox.querySelector('img');
    var lightboxTitle = lightbox.querySelector('[data-lightbox-caption]');
    var lightboxCounter = lightbox.querySelector('[data-lightbox-counter]');
    var currentImages = [];
    var currentIndex = 0;
    var openedGalleryKey = null;
    var focusBeforeOpening = null;

    function largestSource(image) {
        var candidates = image.getAttribute('srcset');
        if (!candidates) return image.getAttribute('src');

        return candidates.split(',').pop().trim().split(' ')[0];
    }

    function imagesFor(galleryKey) {
        var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-gallery="' + galleryKey + '"]'))
            .filter(function (tile) { return tile.querySelector('img'); });

        if (tiles.length) {
            return {
                tiles: tiles,
                images: tiles.map(function (tile) {
                    var image = tile.querySelector('img');
                    return [largestSource(image), image.getAttribute('alt') || ''];
                })
            };
        }

        var gallery = galleries[galleryKey];
        return { tiles: [], images: gallery ? gallery.images : [] };
    }

    function showCurrentImage() {
        var image = currentImages[currentIndex];
        if (!image) return;

        lightboxImage.src = image[0];
        lightboxImage.alt = image[1];
        lightboxCounter.textContent = (currentIndex + 1) + ' / ' + currentImages.length;

        var gallery = galleries[openedGalleryKey];
        lightboxTitle.textContent = gallery ? gallery.title : '';
    }

    function openGallery(trigger) {
        var galleryKey = trigger.getAttribute('data-gallery');
        var found = imagesFor(galleryKey);
        if (!found.images.length) return;

        currentImages = found.images;
        currentIndex = found.tiles.length
            ? Math.max(found.tiles.indexOf(trigger), 0)
            : parseInt(trigger.getAttribute('data-index') || '0', 10);
        openedGalleryKey = galleryKey;
        focusBeforeOpening = document.activeElement;

        showCurrentImage();
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        lightbox.querySelector('.lightbox-close').focus();
    }

    function closeGallery() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        lightboxImage.src = '';

        if (focusBeforeOpening && focusBeforeOpening.focus) focusBeforeOpening.focus();
    }

    function showImageAtOffset(offset) {
        if (!currentImages.length) return;

        currentIndex = (currentIndex + offset + currentImages.length) % currentImages.length;
        showCurrentImage();
    }

    document.addEventListener('click', function (event) {
        var galleryTrigger = event.target.closest('[data-gallery]');

        if (galleryTrigger) {
            event.preventDefault();
            openGallery(galleryTrigger);
            return;
        }

        if (event.target.closest('[data-lightbox-close]')) { closeGallery(); return; }
        if (event.target.closest('[data-lightbox-prev]')) { showImageAtOffset(-1); return; }
        if (event.target.closest('[data-lightbox-next]')) { showImageAtOffset(1); return; }
        if (event.target === lightbox) closeGallery();
    });

    document.addEventListener('keydown', function (event) {
        if (!lightbox.classList.contains('open')) return;

        if (event.key === 'Escape') closeGallery();
        if (event.key === 'ArrowLeft') showImageAtOffset(-1);
        if (event.key === 'ArrowRight') showImageAtOffset(1);
    });
})();
