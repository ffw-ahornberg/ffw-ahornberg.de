/* =========================================================
   Einsatzarchiv – Darstellung, Filter und Seiten
   ========================================================= */
(function () {
    'use strict';

    if (typeof EINSAETZE === 'undefined') return;

    var PER_PAGE = 5;
    var TYP_LABEL = { brand: 'Brand', thl: 'Technische Hilfe', bma: 'BMA / Fehlalarm', sonstig: 'Sonstiges' };

    var entries = EINSAETZE.map(function (row, index) {
        return {
            id: index,
            iso: row[0],
            time: row[1] || '',
            nr: row[2] || '–',
            typ: row[3] || 'sonstig',
            title: row[4] || 'Einsatz',
            detail: row[5] || '',
            source: row[6] || '',
            gallery: row[7] || '',
            year: row[0].slice(0, 4)
        };
    });

    function dateParts(iso) {
        var parts = iso.split('-');
        return { day: parts[2] + '.' + parts[1] + '.', year: parts[0] };
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
        });
    }

    function entryHtml(entry) {
        var d = dateParts(entry.iso);
        var meta = d.year + (entry.time ? ' &middot; ' + escapeHtml(entry.time) : '');
        var gallery = entry.gallery
            ? '<a class="entry-link" href="#bilder" data-gallery="' + entry.gallery + '" data-index="0">Bilder ansehen</a>'
            : '';
        return '' +
            '<article class="entry" data-typ="' + entry.typ + '">' +
            '<div class="entry-date"><span class="d">' + d.day + '</span><span class="my">' + meta + '</span></div>' +
            '<div class="entry-body">' +
            '<h3 class="entry-title">' + escapeHtml(entry.title) + '</h3>' +
            (entry.detail ? '<p class="entry-detail">' + escapeHtml(entry.detail) + '</p>' : '') +
            '<div class="entry-tags">' +
            '<span class="tag" data-typ="' + entry.typ + '">' + TYP_LABEL[entry.typ] + '</span>' +
            '</div>' +
            '</div>' +
            '<div class="entry-side">' +
            (entry.nr !== '–' ? '<span class="entry-nr">Nr. ' + escapeHtml(entry.nr) + '</span>' : '') +
            '<span>Quelle: ' + escapeHtml(entry.source) + '</span>' +
            gallery +
            '</div>' +
            '</article>';
    }

    /* ---------- Startseite: Kennzahlen + letzte Einsätze ---------- */
    var totalEl = document.querySelector('[data-stat="total"]');
    if (totalEl) {
        totalEl.textContent = String(entries.length);
        var years = entries.map(function (entry) { return entry.year; }).sort();
        var rangeEl = document.querySelector('[data-stat="range"]');
        if (rangeEl) rangeEl.textContent = years[0] + '–' + years[years.length - 1];
        var brandEl = document.querySelector('[data-stat="brand"]');
        if (brandEl) brandEl.textContent = String(entries.filter(function (e) { return e.typ === 'brand'; }).length);
        var thlEl = document.querySelector('[data-stat="thl"]');
        if (thlEl) thlEl.textContent = String(entries.filter(function (e) { return e.typ === 'thl'; }).length);
    }

    var latestEl = document.getElementById('latestEntries');
    if (latestEl) {
        latestEl.innerHTML = entries.slice(0, 3).map(entryHtml).join('');
    }

    /* ---------- Archivseite ---------- */
    var archiveEl = document.getElementById('archive');
    if (!archiveEl) return;

    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter-typ]'));
    var yearSelect = document.getElementById('filterYear');
    var searchInput = document.getElementById('filterSearch');
    var metaEl = document.getElementById('archiveMeta');
    var pagerEl = document.getElementById('archivePager');
    var countEl = document.getElementById('archiveCount');

    var state = { typ: 'alle', year: 'alle', q: '', page: 1 };

    function readUrl() {
        var params = new URLSearchParams(window.location.search);
        var typ = params.get('typ');
        if (typ && (typ === 'alle' || TYP_LABEL[typ])) state.typ = typ;
        var year = params.get('jahr');
        if (year && /^\d{4}$/.test(year)) state.year = year;
        var q = params.get('q');
        if (q) state.q = q;
        var page = parseInt(params.get('seite') || '1', 10);
        if (page > 0) state.page = page;
    }

    function writeUrl() {
        var params = new URLSearchParams();
        if (state.typ !== 'alle') params.set('typ', state.typ);
        if (state.year !== 'alle') params.set('jahr', state.year);
        if (state.q) params.set('q', state.q);
        if (state.page > 1) params.set('seite', String(state.page));
        var query = params.toString();
        var url = window.location.pathname + (query ? '?' + query : '') + window.location.hash;
        window.history.replaceState(null, '', url);
    }

    function filtered() {
        var q = state.q.trim().toLowerCase();
        return entries.filter(function (entry) {
            if (state.typ !== 'alle' && entry.typ !== state.typ) return false;
            if (state.year !== 'alle' && entry.year !== state.year) return false;
            if (!q) return true;
            var haystack = [entry.title, entry.detail, entry.source, entry.nr, entry.iso, dateParts(entry.iso).day + dateParts(entry.iso).year].join(' ').toLowerCase();
            return haystack.indexOf(q) !== -1;
        });
    }

    function pageButtons(current, pages) {
        var wanted = [];
        for (var i = 1; i <= pages; i++) {
            if (i === 1 || i === pages || Math.abs(i - current) <= 1) wanted.push(i);
        }
        var out = '';
        var previous = 0;
        wanted.forEach(function (page) {
            if (previous && page - previous > 1) out += '<span class="pager-gap">&hellip;</span>';
            out += '<button type="button" class="pager-btn" data-page="' + page + '"' +
                (page === current ? ' aria-current="page"' : '') + '>' + page + '</button>';
            previous = page;
        });
        return out;
    }

    function render(scrollToTop) {
        var list = filtered();
        var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
        if (state.page > pages) state.page = pages;
        var start = (state.page - 1) * PER_PAGE;
        var slice = list.slice(start, start + PER_PAGE);

        archiveEl.innerHTML = slice.length
            ? slice.map(entryHtml).join('')
            : '<p class="archive-empty">Für diese Auswahl sind keine Einsätze hinterlegt.</p>';

        var from = list.length ? start + 1 : 0;
        var to = Math.min(start + PER_PAGE, list.length);
        if (metaEl) {
            metaEl.innerHTML = '<span>' + list.length + ' Einsätze in der Auswahl</span>' +
                '<span>Einträge ' + from + '–' + to + ' von ' + list.length + '</span>';
        }
        if (countEl) countEl.textContent = String(list.length);

        var nav = '';
        nav += '<button type="button" class="pager-btn" data-page="' + (state.page - 1) + '"' +
            (state.page === 1 ? ' aria-disabled="true"' : '') + '>&larr; Zurück</button>';
        nav += pageButtons(state.page, pages);
        nav += '<button type="button" class="pager-btn" data-page="' + (state.page + 1) + '"' +
            (state.page === pages ? ' aria-disabled="true"' : '') + '>Weiter &rarr;</button>';

        pagerEl.innerHTML = '<div class="pager-pages">' + nav + '</div>' +
            '<span class="pager-info">Seite ' + state.page + ' von ' + pages + '</span>';

        chips.forEach(function (chip) {
            chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter-typ') === state.typ));
        });
        if (yearSelect) yearSelect.value = state.year;
        if (searchInput && searchInput.value !== state.q) searchInput.value = state.q;

        writeUrl();

        if (scrollToTop) {
            var top = document.getElementById('archivTop');
            if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            state.typ = chip.getAttribute('data-filter-typ');
            state.page = 1;
            render();
        });
    });

    if (yearSelect) {
        yearSelect.addEventListener('change', function () {
            state.year = yearSelect.value;
            state.page = 1;
            render();
        });
    }

    if (searchInput) {
        var timer = null;
        searchInput.addEventListener('input', function () {
            window.clearTimeout(timer);
            timer = window.setTimeout(function () {
                state.q = searchInput.value;
                state.page = 1;
                render();
            }, 180);
        });
    }

    pagerEl.addEventListener('click', function (event) {
        var button = event.target.closest('[data-page]');
        if (!button) return;
        var page = parseInt(button.getAttribute('data-page'), 10);
        if (!page || page < 1) return;
        state.page = page;
        render(true);
    });

    readUrl();
    render();
})();
