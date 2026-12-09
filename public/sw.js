/**
 * GENERATED — do not edit. Source: src/service-worker/share-target.ts
 * serviceBindings (fleet deploy artifact)
 */

// src/service-worker/share-target.ts
var DEFAULT_URL = "https://planes.dryl.io/";
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(Promise.resolve());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("push", (event) => {
  const payload = { title: "Plane Alert", body: "", url: DEFAULT_URL, icon: "", image: "", tag: "" };
  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.title === "string" && parsed.title) payload.title = parsed.title;
        if (typeof parsed.body === "string") payload.body = parsed.body;
        if (typeof parsed.url === "string" && parsed.url) payload.url = parsed.url;
        if (typeof parsed.icon === "string") payload.icon = parsed.icon;
        if (typeof parsed.image === "string") payload.image = parsed.image;
        if (typeof parsed.tag === "string") payload.tag = parsed.tag;
      }
    }
  } catch {
  }
  const tag = payload.tag || payload.url || "plane-alert";
  const options = {
    body: payload.body,
    tag,
    renotify: false,
    data: { url: payload.url || DEFAULT_URL },
    actions: [{ action: "open-map", title: "View on Map" }]
  };
  if (payload.icon) options.icon = payload.icon;
  if (payload.image) options.image = payload.image;
  event.waitUntil(self.registration.showNotification(payload.title, options));
});
function targetUrlFromNotification(notification) {
  const data = notification?.data ?? {};
  if (typeof data.url === "string" && data.url) return data.url;
  return DEFAULT_URL;
}
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = targetUrlFromNotification(event.notification);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (!client?.url || !client.url.startsWith(self.location.origin)) continue;
        if ("focus" in client && typeof client.focus === "function") {
          void client.navigate(url);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
      return Promise.resolve();
    })
  );
});
