/barber-pwa
 ├── docker-compose.yml
 ├── nginx/
 │    └── nginx.conf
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
      ├── package.json
      ├── tsconfig.json
      ├── vite.config.ts
      ├── public/
      │    ├── manifest.json
      │    └── icons/
      │         ├── icon-192x192.png
      │         └── icon-512x512.png
      └── src/
           ├── main.tsx
           ├── App.tsx
           ├── service-worker.ts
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