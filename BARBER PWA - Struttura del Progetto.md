/barber-pwa
 ├── docker-compose.yml                  (da creare)
 ├── nginx/
 │    └── nginx.conf                     (da creare)
 ├── backend/
 │    ├── Dockerfile                     (da creare)
 │    ├── package.json                   (da creare)
 │    ├── tsconfig.json                  (da creare)
 │    └── src/
 │         ├── app.module.ts             (da creare)
 │         ├── main.ts                   (da creare)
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
      ├── Dockerfile                     (da creare)
      ├── package.json                   (da creare)
      ├── tsconfig.json                  (da creare)
      ├── vite.config.ts                 (da creare)
      ├── public/
      │    ├── manifest.json             (da creare)
      │    └── icons/
      │         ├── icon-192x192.png     (da creare)
      │         └── icon-512x512.png     (da creare)
      └── src/
           ├── main.tsx                  (da creare)
           ├── App.tsx                   (da creare)
           ├── service-worker.ts         (da creare)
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