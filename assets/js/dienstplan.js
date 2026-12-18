/* Seitenweise Anzeige der Dienstpläne. Ohne JavaScript bleibt die volle Tabelle sichtbar. */
(function () {
    'use strict';

    var PER_PAGE = 6;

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

    function initTable(table) {
        var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
        var pager = document.getElementById(table.getAttribute('data-paged'));
        if (!pager || rows.length <= PER_PAGE) return;

        var pages = Math.ceil(rows.length / PER_PAGE);
        var current = 1;

        function render() {
            rows.forEach(function (row, index) {
                if (Math.floor(index / PER_PAGE) + 1 === current) row.removeAttribute('hidden');
                else row.setAttribute('hidden', '');
            });

            var from = (current - 1) * PER_PAGE + 1;
            var to = Math.min(current * PER_PAGE, rows.length);
            var nav = '<button type="button" class="pager-btn" data-page="' + (current - 1) + '"' +
                (current === 1 ? ' aria-disabled="true"' : '') + '>&larr; Zur&uuml;ck</button>';
            nav += pageButtons(current, pages);
            nav += '<button type="button" class="pager-btn" data-page="' + (current + 1) + '"' +
                (current === pages ? ' aria-disabled="true"' : '') + '>Weiter &rarr;</button>';

            pager.innerHTML = '<div class="pager-pages">' + nav + '</div>' +
                '<span class="pager-info">Termine ' + from + '&ndash;' + to + ' von ' + rows.length + '</span>';
        }

        pager.addEventListener('click', function (event) {
            var button = event.target.closest('button[data-page]');
            if (!button) return;
            var next = parseInt(button.getAttribute('data-page'), 10);
            if (!next || next < 1 || next > pages || next === current) return;
            current = next;
            render();
            var block = table.closest('.table-block') || table;
            var top = block.getBoundingClientRect().top + window.pageYOffset - 120;
            window.scrollTo({ top: top, behavior: 'smooth' });
        });

        render();
    }

    Array.prototype.forEach.call(document.querySelectorAll('table[data-paged]'), initTable);
})();
