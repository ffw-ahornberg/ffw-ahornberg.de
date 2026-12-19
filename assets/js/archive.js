(function () {
    'use strict';

    if (typeof EINSAETZE === 'undefined') return;

    var ENTRIES_PER_PAGE = 5;
    var TYPE_LABELS = {
        brand: 'Brand',
        thl: 'Technische Hilfe',
        bma: 'BMA / Fehlalarm',
        sonstig: 'Sonstiges'
    };

    var missions = EINSAETZE.map(function (row, index) {
        return {
            id: index,
            date: row[0],
            time: row[1] || '',
            number: row[2] || '–',
            type: row[3] || 'sonstig',
            title: row[4] || 'Einsatz',
            place: row[5] || '',
            source: row[6] || '',
            gallery: row[7] || '',
            year: row[0].slice(0, 4)
        };
    });

    function splitDate(isoDate) {
        var parts = isoDate.split('-');
        return { day: parts[2] + '.' + parts[1] + '.', year: parts[0] };
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
        });
    }

    function renderMission(mission) {
        var date = splitDate(mission.date);
        var dateMeta = date.year + (mission.time ? ' &middot; ' + escapeHtml(mission.time) : '');
        var galleryLink = mission.gallery
            ? '<a class="entry-link" href="#bilder" data-gallery="' + mission.gallery + '" data-index="0">Bilder ansehen</a>'
            : '';

        return '<article class="entry" data-typ="' + mission.type + '">' +
            '<div class="entry-date">' +
            '<span class="d">' + date.day + '</span>' +
            '<span class="my">' + dateMeta + '</span>' +
            '</div>' +
            '<div class="entry-body">' +
            '<h3 class="entry-title">' + escapeHtml(mission.title) + '</h3>' +
            (mission.place ? '<p class="entry-detail">' + escapeHtml(mission.place) + '</p>' : '') +
            '<div class="entry-tags">' +
            '<span class="tag" data-typ="' + mission.type + '">' + TYPE_LABELS[mission.type] + '</span>' +
            '</div>' +
            '</div>' +
            '<div class="entry-side">' +
            (mission.number !== '–' ? '<span class="entry-nr">Nr. ' + escapeHtml(mission.number) + '</span>' : '') +
            '<span>Quelle: ' + escapeHtml(mission.source) + '</span>' +
            galleryLink +
            '</div>' +
            '</article>';
    }

    if (document.querySelectorAll('[data-stat="total"]').length) {
        var sortedYears = missions.map(function (mission) { return mission.year; }).sort();
        var statistics = {
            total: String(missions.length),
            range: sortedYears[0] + '–' + sortedYears[sortedYears.length - 1],
            brand: String(missions.filter(function (mission) { return mission.type === 'brand'; }).length),
            thl: String(missions.filter(function (mission) { return mission.type === 'thl'; }).length)
        };

        Object.keys(statistics).forEach(function (key) {
            document.querySelectorAll('[data-stat="' + key + '"]').forEach(function (element) {
                element.textContent = statistics[key];
            });
        });
    }

    var latestList = document.getElementById('latestEntries');

    if (latestList) {
        latestList.innerHTML = missions.slice(0, 3).map(renderMission).join('');
    }

    var archiveList = document.getElementById('archive');

    if (!archiveList) return;

    var typeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter-typ]'));
    var yearSelect = document.getElementById('filterYear');
    var searchField = document.getElementById('filterSearch');
    var metaLine = document.getElementById('archiveMeta');
    var pager = document.getElementById('archivePager');
    var resultCount = document.getElementById('archiveCount');

    var filter = { type: 'alle', year: 'alle', query: '', page: 1 };

    function readFiltersFromUrl() {
        var params = new URLSearchParams(window.location.search);

        var type = params.get('typ');
        if (type && (type === 'alle' || TYPE_LABELS[type])) filter.type = type;

        var year = params.get('jahr');
        if (year && /^\d{4}$/.test(year)) filter.year = year;

        var query = params.get('q');
        if (query) filter.query = query;

        var page = parseInt(params.get('seite') || '1', 10);
        if (page > 0) filter.page = page;
    }

    function writeFiltersToUrl() {
        var params = new URLSearchParams();

        if (filter.type !== 'alle') params.set('typ', filter.type);
        if (filter.year !== 'alle') params.set('jahr', filter.year);
        if (filter.query) params.set('q', filter.query);
        if (filter.page > 1) params.set('seite', String(filter.page));

        var queryString = params.toString();
        var url = window.location.pathname + (queryString ? '?' + queryString : '') + window.location.hash;
        window.history.replaceState(null, '', url);
    }

    function matchingMissions() {
        var searchTerm = filter.query.trim().toLowerCase();

        return missions.filter(function (mission) {
            if (filter.type !== 'alle' && mission.type !== filter.type) return false;
            if (filter.year !== 'alle' && mission.year !== filter.year) return false;
            if (!searchTerm) return true;

            var date = splitDate(mission.date);
            var searchableText = [
                mission.title, mission.place, mission.source, mission.number, mission.date, date.day + date.year
            ].join(' ').toLowerCase();

            return searchableText.indexOf(searchTerm) !== -1;
        });
    }

    function renderArchive(scrollToTop) {
        var matches = matchingMissions();
        var pageCount = Math.max(1, Math.ceil(matches.length / ENTRIES_PER_PAGE));

        if (filter.page > pageCount) filter.page = pageCount;

        var firstIndex = (filter.page - 1) * ENTRIES_PER_PAGE;
        var visibleMissions = matches.slice(firstIndex, firstIndex + ENTRIES_PER_PAGE);

        archiveList.innerHTML = visibleMissions.length
            ? visibleMissions.map(renderMission).join('')
            : '<p class="archive-empty">Für diese Auswahl sind keine Einsätze hinterlegt.</p>';

        var firstShown = matches.length ? firstIndex + 1 : 0;
        var lastShown = Math.min(firstIndex + ENTRIES_PER_PAGE, matches.length);

        if (metaLine) {
            metaLine.innerHTML = '<span>' + matches.length + ' Einsätze in der Auswahl</span>' +
                '<span>Einträge ' + firstShown + '–' + lastShown + ' von ' + matches.length + '</span>';
        }

        if (resultCount) resultCount.textContent = String(matches.length);

        pager.innerHTML = window.FFW.renderPager(
            filter.page,
            pageCount,
            'Seite ' + filter.page + ' von ' + pageCount
        );

        typeButtons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-filter-typ') === filter.type));
        });

        if (yearSelect) yearSelect.value = filter.year;
        if (searchField && searchField.value !== filter.query) searchField.value = filter.query;

        writeFiltersToUrl();

        if (scrollToTop) {
            var topAnchor = document.getElementById('archivTop');
            if (topAnchor) topAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    typeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            filter.type = button.getAttribute('data-filter-typ');
            filter.page = 1;
            renderArchive();
        });
    });

    if (yearSelect) {
        yearSelect.addEventListener('change', function () {
            filter.year = yearSelect.value;
            filter.page = 1;
            renderArchive();
        });
    }

    if (searchField) {
        var searchTimer = null;

        searchField.addEventListener('input', function () {
            window.clearTimeout(searchTimer);
            searchTimer = window.setTimeout(function () {
                filter.query = searchField.value;
                filter.page = 1;
                renderArchive();
            }, 180);
        });
    }

    pager.addEventListener('click', function (event) {
        var button = event.target.closest('[data-page]');
        if (!button) return;

        var requestedPage = parseInt(button.getAttribute('data-page'), 10);
        if (!requestedPage || requestedPage < 1) return;

        filter.page = requestedPage;
        renderArchive(true);
    });

    readFiltersFromUrl();
    renderArchive();
})();
