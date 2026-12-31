(() => {
  "use strict";

  const id = "G-HXM22WWPKP";
  const key = "cvdn:ga4:v1";
  const disable = "ga-disable-" + id;
  window[disable] = true;
  const footer = document.querySelector(".site-foot");
  if (!footer || document.getElementById("analytics-privacy")) return;

  const languages = {
    es: {
      title: "Privacidad y preferencias de análisis",
      info: "Si aceptas, Google Analytics usará cookies y recibirá datos como la página visitada y el tipo de dispositivo para medir el uso de la guía. Es opcional. Guardamos tu elección en este navegador. Puedes cambiarla aquí en cualquier momento.",
      accept: "Aceptar análisis", reject: "Rechazar análisis", withdraw: "Retirar consentimiento",
      on: "Análisis permitido.", off: "Análisis desactivado.",
      error: "No se pudo guardar tu elección. El análisis está desactivado en esta página."
    },
    en: {
      title: "Privacy and analytics settings",
      info: "If you accept, Google Analytics will use cookies and receive data such as the page you visit and your device type to measure use of this guide. This is optional. We save your choice in this browser. You can change it here at any time.",
      accept: "Accept analytics", reject: "Reject analytics", withdraw: "Withdraw consent",
      on: "Analytics allowed.", off: "Analytics off.",
      error: "Your choice could not be saved. Analytics is off on this page."
    },
    zh: {
      title: "隐私与访问统计设置",
      info: "如果你同意，Google Analytics 将使用 Cookie，并接收你访问的页面、设备类型等信息，用于了解指南的使用情况。统计完全自愿。你的选择会保存在此浏览器中，随时可在这里修改。",
      accept: "同意统计", reject: "拒绝统计", withdraw: "撤回同意",
      on: "已允许访问统计。", off: "访问统计已关闭。",
      error: "无法保存选择，当前页面的访问统计已关闭。"
    }
  };
  const t = languages[document.documentElement.lang.split("-")[0]] || languages.es;
  const panel = document.createElement("details");
  panel.className = "container analytics-privacy";
  panel.id = "analytics-privacy";
  panel.open = true;
  function add(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    panel.append(element);
    return element;
  }
  add("summary", t.title);
  add("p", t.info);
  const status = add("p", t.off);
  status.setAttribute("role", "status");
  const accept = add("button", t.accept);
  const reject = add("button", t.reject);
  accept.type = reject.type = "button";
  footer.insertBefore(panel, footer.querySelector(".foot-legal"));

  let failed = false;
  let script = null;
  let configured = false;
  function read() {
    if (failed) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      failed = true;
      return null;
    }
  }

  function clearCookies() {
    try {
      for (const part of document.cookie.split(";")) {
        const name = part.trim().split("=")[0];
        if (name !== "_ga" && name !== "_ga_HXM22WWPKP") continue;
        const expired = name + "=; Max-Age=0; Path=/";
        document.cookie = expired;
        document.cookie = expired + "; Domain=cascadavelodenovia.com";
      }
    } catch { /* Blocking cookies must not block withdrawal. */ }
  }

  function sync() {
    const choice = read();
    const allowed = choice === "allow";
    window[disable] = !allowed;
    status.textContent = failed ? t.error : allowed ? t.on : t.off;
    reject.textContent = allowed ? t.withdraw : t.reject;
    if (!allowed) {
      if (script) {
        script.onload = null;
        script.remove();
        script = null;
      }
      clearCookies();
      // Unload the vendor runtime after withdrawal, without sending an update ping.
      if (configured && !failed) location.reload();
      return;
    }
    if (script || document.prerendering) return;
    script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    script.onload = () => {
      if (read() !== "allow") return sync();
      window.dataLayer = window.dataLayer || [];
      function gtag() { window.dataLayer.push(arguments); }
      gtag("consent", "default", {
        analytics_storage: "granted", ad_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied"
      });
      gtag("js", new Date());
      gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });
      configured = true;
    };
    document.head.append(script);
  }

  function save(choice) {
    window[disable] = true;
    try {
      localStorage.setItem(key, choice);
      failed = localStorage.getItem(key) !== choice;
    } catch {
      failed = true;
    }
    if (failed) {
      try { localStorage.removeItem(key); } catch { /* Stay off in this document. */ }
    }
    sync();
  }
  accept.addEventListener("click", () => save("allow"));
  reject.addEventListener("click", () => save("deny"));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) sync();
  });
  window.addEventListener("pagehide", () => { window[disable] = true; });
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("prerenderingchange", sync);
  sync();
})();
