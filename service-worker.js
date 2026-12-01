// ★ファイルを更新したら、ここの数字を v10, v11... と1つずつ増やしてください
const CACHE_NAME = "henro-shooting-v12";

const urlsToCache = [

    "./",
    "./title.html",
    "./index.html",
    "./goshuin.html",

    "./css/title.css",
    "./css/style.css",
    "./css/goshuin.css",

    "./js/title.js",
    "./js/game.js",
    "./js/modal.js",
    "./js/controls.js",
    "./js/temples.js",
    "./js/save.js",
    "./js/sounds.js",
    "./js/goshuin.js",

    "./images/192-icon.png",
    "./images/512-icon.png",
    "./images/180-icon.png"

];

self.addEventListener("install", event => {
    // 待機せずにすぐ新しいサービスワーカーを有効にする
    self.skipWaiting();

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(urlsToCache);
            })
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request);
            })
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            )
        ).then(() => {
            // 開いているすべての画面をすぐに最新キャッシュに切り替える
            return self.clients.claim();
        })
    );
});

