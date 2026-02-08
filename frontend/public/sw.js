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
	} else {
		e.respondWith(
			caches.match(e.request)
				.then(cached => cached || fetch(e.request).then(response => {
					if (response.status === 200) {
						caches.open(CACHE).then(cache => cache.put(e.request, response.clone()));
					}
					return response;
				}))
		);
	}
});