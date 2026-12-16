// Back-button support for the Research popups.
//
// Bootstrap modals are not part of the browser history, so Back skipped
// straight past an open popup: it left the page, or, after following a paper
// link, reloaded it with the popup closed. Here each popup gets its own
// history entry (#portfolioModalN), so:
//   - Back while a popup is open closes it and leaves Research in view;
//   - Back from a paper page reopens the popup it was opened from;
//   - a link to /#portfolioModal2 opens that popup directly.

(function ($) {
    "use strict";

    var PREFIX = "portfolioModal";
    // True while the URL, rather than the reader, is opening or closing a popup.
    var syncing = false;

    function popupFor(hash) {
        var id = hash.replace(/^#/, "");
        if (id.indexOf(PREFIX) !== 0) {
            return null;
        }
        var el = document.getElementById(id);
        return el && $(el).hasClass("portfolio-modal") ? el : null;
    }

    // Make the open popup match the URL.
    function sync() {
        var target = popupFor(location.hash);
        var $open = $(".portfolio-modal.in");
        syncing = true;
        if ($open.length && $open[0] !== target) {
            $open.modal("hide");
        }
        if (target && !$(target).hasClass("in")) {
            $(target).modal("show");
        }
        syncing = false;
    }

    $(document).on("show.bs.modal", ".portfolio-modal", function () {
        if (!syncing) {
            history.pushState({ popup: this.id }, "", "#" + this.id);
        }
    });

    $(document).on("hidden.bs.modal", ".portfolio-modal", function () {
        if (location.hash !== "#" + this.id) {
            return; // closed by Back: the URL has already moved on
        }
        if (history.state && history.state.popup === this.id) {
            // Closed with the X or Close button: drop the entry this popup added,
            // so the next Back does not reopen it.
            history.back();
        } else {
            // Arrived on the popup's URL directly: just strip the hash.
            history.replaceState(null, "", location.pathname + location.search);
        }
    });

    $(window).on("popstate", sync);

    // Loaded with a popup in the URL (coming back from a paper, or a shared
    // link): put the Research section behind it, so closing the popup leaves
    // the reader there rather than at the top of the page.
    if (popupFor(location.hash)) {
        var section = document.getElementById("portfolio");
        if (section) {
            // 50px clears the fixed navbar, as in freelancer.js.
            window.scrollTo(0, $(section).offset().top - 50);
        }
        sync();
    }
}(jQuery));
