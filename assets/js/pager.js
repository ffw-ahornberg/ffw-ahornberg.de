window.FFW = window.FFW || {};

window.FFW.renderPager = function (currentPage, pageCount, infoText) {
    var visiblePages = [];

    for (var page = 1; page <= pageCount; page++) {
        if (page === 1 || page === pageCount || Math.abs(page - currentPage) <= 1) {
            visiblePages.push(page);
        }
    }

    var buttons = '<button type="button" class="pager-btn" data-page="' + (currentPage - 1) + '"' +
        (currentPage === 1 ? ' aria-disabled="true"' : '') + '>&larr; Zur&uuml;ck</button>';

    var previousPage = 0;
    visiblePages.forEach(function (page) {
        if (previousPage && page - previousPage > 1) buttons += '<span class="pager-gap">&hellip;</span>';
        buttons += '<button type="button" class="pager-btn" data-page="' + page + '"' +
            (page === currentPage ? ' aria-current="page"' : '') + '>' + page + '</button>';
        previousPage = page;
    });

    buttons += '<button type="button" class="pager-btn" data-page="' + (currentPage + 1) + '"' +
        (currentPage === pageCount ? ' aria-disabled="true"' : '') + '>Weiter &rarr;</button>';

    return '<div class="pager-pages">' + buttons + '</div>' +
        '<span class="pager-info">' + infoText + '</span>';
};
