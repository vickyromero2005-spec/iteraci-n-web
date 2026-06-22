/** Registro PWA: service worker, instalación y estado online/offline */
(function () {
  const installBtn = document.getElementById("btnInstalar");
  const swStatus = document.getElementById("swStatus");
  const onlineStatus = document.getElementById("onlineStatus");
  let deferredPrompt = null;

  function setSwStatus(text, state) {
    if (!swStatus) return;
    swStatus.textContent = text;
    swStatus.dataset.state = state || "pending";
  }

  function setOnlineStatus() {
    if (!onlineStatus) return;
    const online = navigator.onLine;
    onlineStatus.textContent = online ? "En línea" : "Offline (juego disponible)";
    onlineStatus.dataset.state = online ? "on" : "off";
  }

  async function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      setSwStatus("Service Worker no soportado", "err");
      return;
    }

    try {
      const reg = await navigator.serviceWorker.register("/service-worker.js", { scope: "/" });
      setSwStatus("Service Worker activo", "on");

      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            setSwStatus("Nueva versión lista — recarga la página", "update");
          }
        });
      });
    } catch (err) {
      setSwStatus("Error SW: " + err.message, "err");
    }
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) {
      installBtn.hidden = false;
      installBtn.disabled = false;
    }
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === "accepted") {
        installBtn.textContent = "App instalada";
        installBtn.disabled = true;
      }
    });
  }

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (installBtn) {
      installBtn.textContent = "App instalada";
      installBtn.disabled = true;
    }
  });

  window.addEventListener("online", setOnlineStatus);
  window.addEventListener("offline", setOnlineStatus);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      registerServiceWorker();
      setOnlineStatus();
    });
  } else {
    registerServiceWorker();
    setOnlineStatus();
  }
})();
