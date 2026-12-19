(function () {
    'use strict';

    var ROWS_PER_PAGE = 6;

    function setupPagedTable(table) {
        var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
        var pager = document.getElementById(table.getAttribute('data-paged'));

        if (!pager || rows.length <= ROWS_PER_PAGE) return;

        var pageCount = Math.ceil(rows.length / ROWS_PER_PAGE);
        var currentPage = 1;

        function showPage() {
            rows.forEach(function (row, index) {
                var rowPage = Math.floor(index / ROWS_PER_PAGE) + 1;
                if (rowPage === currentPage) row.removeAttribute('hidden');
                else row.setAttribute('hidden', '');
            });

            var firstShown = (currentPage - 1) * ROWS_PER_PAGE + 1;
            var lastShown = Math.min(currentPage * ROWS_PER_PAGE, rows.length);

            pager.innerHTML = window.FFW.renderPager(
                currentPage,
                pageCount,
                'Termine ' + firstShown + '&ndash;' + lastShown + ' von ' + rows.length
            );
        }

        pager.addEventListener('click', function (event) {
            var button = event.target.closest('button[data-page]');
            if (!button) return;

            var requestedPage = parseInt(button.getAttribute('data-page'), 10);
            if (!requestedPage || requestedPage < 1 || requestedPage > pageCount) return;
            if (requestedPage === currentPage) return;

            currentPage = requestedPage;
            showPage();

            var block = table.closest('.table-block') || table;
            var blockTop = block.getBoundingClientRect().top + window.pageYOffset - 120;
            window.scrollTo({ top: blockTop, behavior: 'smooth' });
        });

        showPage();
    }

    Array.prototype.forEach.call(document.querySelectorAll('table[data-paged]'), setupPagedTable);
})();
