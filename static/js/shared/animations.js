// =====================================================
// animations.js — shared across all games (base_games.html)
//
// The game CSS switches animations off when the browser reports
// "reduce motion" (Windows: Settings > Accessibility > Visual
// effects > Animation effects; or a browser-level toggle).
// Some classroom PCs run with that switch off, so the games
// look frozen and nobody knows why.
//
// A web page cannot flip that system setting itself, so this
// script does the next best thing:
//   1. re-enables animations when <html> has .force-animations
//      (the game CSS reduced-motion rules are gated on
//      html:not(.force-animations)),
//   2. shows a small "Enable animations" prompt whenever the
//      browser reports reduced motion,
//   3. remembers the visitor's choice in localStorage.
// =====================================================

(function () {
    "use strict";

    var FORCE_KEY = "toc_anim_force";        // "1" = user clicked Enable animations
    var DISMISS_KEY = "toc_anim_dismissed";  // "1" = user said Not now
    var FORCE_CLASS = "force-animations";

    var query = window.matchMedia("(prefers-reduced-motion: reduce)");

    function storageGet(key) {
        try { return window.localStorage.getItem(key); } catch (e) { return null; }
    }

    function storageSet(key, value) {
        try { window.localStorage.setItem(key, value); } catch (e) { /* private mode etc. */ }
    }

    function forceEnabled() {
        return storageGet(FORCE_KEY) === "1";
    }

    function dismissedBefore() {
        return storageGet(DISMISS_KEY) === "1";
    }

    // Apply the stored choice straight away (no banner needed for this path).
    if (forceEnabled()) {
        document.documentElement.classList.add(FORCE_CLASS);
    }

    function removeBanner() {
        var banner = document.getElementById("anim-banner");
        if (banner) {
            banner.remove();
        }
    }

    function showBanner() {
        if (document.getElementById("anim-banner")) {
            return;
        }

        var banner = document.createElement("div");
        banner.id = "anim-banner";
        banner.setAttribute("role", "status");

        var text = document.createElement("div");
        text.className = "anim-banner-text";
        text.innerHTML =
            "🎮 <strong>Enjoy the game properly</strong> — animations are switched off in this browser." +
            "<small>Enable them with one click for the full game experience.</small>";

        var enableButton = document.createElement("button");
        enableButton.type = "button";
        enableButton.id = "anim-enable-btn";
        enableButton.textContent = "Enable animations";
        enableButton.addEventListener("click", function () {
            document.documentElement.classList.add(FORCE_CLASS);
            storageSet(FORCE_KEY, "1");
            storageSet(DISMISS_KEY, "0");
            removeBanner();
        });

        var dismissButton = document.createElement("button");
        dismissButton.type = "button";
        dismissButton.id = "anim-dismiss-btn";
        dismissButton.textContent = "Not now";
        dismissButton.addEventListener("click", function () {
            storageSet(DISMISS_KEY, "1");
            removeBanner();
        });

        banner.appendChild(text);
        banner.appendChild(enableButton);
        banner.appendChild(dismissButton);
        document.body.appendChild(banner);
    }

    function refresh() {
        if (query.matches && !forceEnabled() && !dismissedBefore()) {
            showBanner();
        } else {
            removeBanner();
        }
    }

    // Follow the setting live: turning animations on in the OS hides the
    // banner immediately; turning them off shows it again (unless the
    // visitor already chose "Not now" or enabled the in-game fix).
    if (typeof query.addEventListener === "function") {
        query.addEventListener("change", refresh);
    } else if (typeof query.addListener === "function") {
        query.addListener(refresh); // older browsers
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refresh);
    } else {
        refresh();
    }
})();
