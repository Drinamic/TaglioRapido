/barber-pwa
 ├── docker-compose.yml
 ├── docker-compose.dev.yml
 ├── nginx/
 │    └── nginx.conf
 ├── env
 ├── gitignore
 ├── BARBER PWA - Struttura del Progetto.md
 ├── backend/
 │    ├── Dockerfile
 │    ├── package.json
 │    ├── tsconfig.json
 │    └── src/
 │         ├── app.module.ts
 │         ├── main.ts
 │         ├── auth/
 │         │    ├── auth.module.ts
 │         │    ├── auth.controller.ts
 │         │    ├── auth.service.ts
 │         │    └── jwt.strategy.ts
 │         ├── barber/
 │         │    ├── barber.module.ts
 │         │    ├── barber.controller.ts
 │         │    ├── barber.service.ts
 │         │    └── barber.entity.ts
 │         ├── slots/
 │         │    ├── slots.module.ts
 │         │    ├── slots.controller.ts
 │         │    ├── slots.service.ts
 │         │    └── slot.entity.ts
 │         ├── bookings/
 │         │    ├── bookings.module.ts
 │         │    ├── bookings.controller.ts
 │         │    ├── bookings.service.ts
 │         │    └── booking.entity.ts
 │         └── database/
 │              └── database.module.ts
 └── frontend/
      ├── Dockerfile
			├── Dockerfile.dev
			├── package.json
      ├── package-lock.json
      ├── tsconfig.json
      ├── vite.config.ts
			├── Postcss.config.js
			├── tsconfig.node.json
			├── gitignore
			├── dockerignore
      ├── public/
			│    ├── index.html
      │    ├── manifest.json
			│    ├── favicon.ico
			│    ├── robots.txt
			│    ├── icon-192x192.png
			│    ├── icon-512x512.png
      └── src/
           ├── main.tsx
           ├── App.tsx
					 ├── App.css
           ├── service-worker.ts
					 ├── index.tsx
					 ├── index.css
					 ├── react-app-env.d.ts
					 ├── reportWebVitals.ts
					 ├── setupTests.ts
					 ├── vite-env.d.ts
           ├── api/
           │    ├── client.ts
           │    ├── auth.ts
           │    ├── slots.ts
           │    └── bookings.ts
           ├── components/
           │    ├── SlotList.tsx
           │    ├── SlotItem.tsx
           │    ├── BookingForm.tsx
           │    ├── BarberCalendar.tsx
           │    └── Navbar.tsx
           ├── pages/
           │    ├── BookingPage.tsx
           │    ├── BarberLoginPage.tsx
           │    └── BarberDashboardPage.tsx
           └── hooks/
                ├── useAuth.ts
                └── useSlots.ts