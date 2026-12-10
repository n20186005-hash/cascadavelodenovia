/* Inicialización del clima y del modo sin conexión. */
(function () {
  "use strict";

  function boot() {
    var url = new URL(location.href);
    var requestedLanguage = url.searchParams.get("lang");

    // Compatibilidad con enlaces antiguos a la portada traducida.
    if ((url.pathname === "/" || url.pathname === "/index.html") &&
        (requestedLanguage === "en" || requestedLanguage === "zh")) {
      url.pathname = "/" + requestedLanguage + "/";
      url.searchParams.delete("lang");
      location.replace(url.toString());
      return;
    }

    if (window.CVDNWeather) {
      window.CVDNWeather.init(document.documentElement.lang);
    }

    var isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if ("serviceWorker" in navigator && (location.protocol === "https:" || isLocal)) {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
