const CACHE_NAME = "henro-shooting-v10";

const urlsToCache = [

    "./",
    "./title.html",
    "./index.html",
    "./goshuin.html",

    "./clear/Tokushima.html",
    "./clear/Kochi.html",
    "./clear/Ehime.html",
    "./clear/Kagawa.html",
    "./clear/Ending.html",
    "./clear/staffroll.html",

    "./css/title.css",
    "./css/style.css",
    "./css/goshuin.css",
    "./css/areaClear.css",
    "./css/allClear.css",
    "./css/staffroll.css",

    "./js/title.js",
    "./js/game.js",
    "./js/modal.js",
    "./js/controls.js",
    "./js/temples.js",
    "./js/save.js",
    "./js/sounds.js",
    "./js/goshuin.js",
    "./js/areaClear.js",
    "./js/allClear.js",

    "./sounds/title.mp3",
    "./sounds/stage.mp3",
    "./sounds/boss.mp3",
    "./sounds/shot.mp3",
    "./sounds/enemyHit.mp3",
    "./sounds/damage.mp3",
    "./sounds/clear.mp3",
    "./sounds/gameover.mp3",
    "./sounds/reset.mp3",
    "./sounds/pause.mp3",
    "./sounds/goshuin.mp3"

];

self.addEventListener("install", event => {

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
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});


