// Start saving the production build on the first visit, even if Profile is never opened.
const install = async (): Promise<boolean> => {
  try {
    const registration = await navigator.serviceWorker.register("/sw.js");
    if (registration.active?.state === "activated") return true;
    const worker = registration.installing ?? registration.waiting ?? registration.active;
    if (!worker) return false;
    return new Promise((resolve) => {
      const check = () => {
        if (worker.state !== "activated" && worker.state !== "redundant") return;
        worker.removeEventListener("statechange", check);
        resolve(worker.state === "activated");
      };
      worker.addEventListener("statechange", check);
      check();
    });
  } catch {
    // Private browsing, blocked storage, insecure origins or an unavailable host.
    return false;
  }
};

export const offlineReady = import.meta.env.PROD ? install() : Promise.resolve(false);
