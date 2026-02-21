const VERSION = '1.0.0';
const CACHE = `barberapp-v${VERSION}`;

const urlsToCache = [
	'./',
	'./index.html',
	'./manifest.json'
];

self.addEventListener('install', e => {
	console.log('[SW] Install', VERSION);
	e.waitUntil(
		caches.open(CACHE)
			.then(cache => cache.addAll(urlsToCache))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', e => {
	console.log('[SW] Activate', VERSION);
	e.waitUntil(
		caches.keys()
			.then(keys => Promise.all(keys.map(key => caches.delete(key))))
			.then(() => caches.open(CACHE))
			.then(cache => cache.addAll(urlsToCache))
			.then(() => self.clients.claim())
			.then(() => {
				self.clients.matchAll().then(clients => {
					clients.forEach(client => {
						client.postMessage({ type: 'SW_UPDATED', version: VERSION });
					});
				});
			})
	);
});

self.addEventListener('fetch', e => {
	const url = new URL(e.request.url);

	// Gestione API: network-first, fallback cache
	if (url.pathname.includes('/api/')) {
		e.respondWith(
			fetch(e.request)
				.then(response => {
					if (response.status === 200) {
						caches.open(CACHE).then(cache => cache.put(e.request, response.clone()));
					}
					return response;
				})
				.catch(() => caches.match(e.request))
		);
		return;
	}

	// Gestione font Google: cache-first con CORS mode
	if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
		e.respondWith(
			caches.open('google-fonts').then(cache =>
				cache.match(e.request).then(cached => {
					if (cached) return cached;
					return fetch(e.request, { mode: 'cors', credentials: 'omit' })
						.then(response => {
							if (response.status === 200) {
								cache.put(e.request, response.clone());
							}
							return response;
						})
						.catch(() => cached); // se offline, restituisce undefined (font non critico)
				})
			)
		);
		return;
	}

	// Tutto il resto di origine esterna: lascia passare senza intercettare
	if (url.origin !== self.location.origin) {
		return;
	}

	// Risorse locali: cache-first, fallback network
	e.respondWith(
		caches.match(e.request)
			.then(cached => cached || fetch(e.request).then(response => {
				if (response.status === 200) {
					caches.open(CACHE).then(cache => cache.put(e.request, response.clone()));
				}
				return response;
			}))
	);
});