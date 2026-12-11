/* DueBee — Firebase Cloud Messaging service worker.
   Shows background push notifications when DueBee is not the active
   tab. The matching client wiring lives in index.html (the messaging
   module at the end of the file).
   HONEST STATUS: a scheduled server sender (e.g. a Cloud Function)
   still has to be added before closed-app pushes are actually sent,
   and a Web Push certificate key must be pasted into index.html.
   Until then, reminders fire while the app is open. */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
        apiKey: "AIzaSyD2YNzRe3pqX4TYiN7dl_Z4CMuWqz1U8aM",
        authDomain: "duebee-app.firebaseapp.com",
        projectId: "duebee-app",
        storageBucket: "duebee-app.firebasestorage.app",
        messagingSenderId: "338333075810",
        appId: "1:338333075810:web:f5ca1e03f4574f7afe443b",
        measurementId: "G-SVR4RWVSD8"
      });

const messaging = firebase.messaging();
messaging.onBackgroundMessage(function (payload) {
  const n = (payload && payload.notification) || {};
  const title = n.title || "DueBee reminder";
  const options = {
    body: n.body || "You have homework coming due — open DueBee to peek!",
    tag: "duebee-push",
    data: { url: (payload && payload.data && payload.data.url) || "/" }
  };
  return self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (let i = 0; i < list.length; i++) { if ("focus" in list[i]) return list[i].focus(); }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
