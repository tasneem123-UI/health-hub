# Health Hub

بوابة طبية بالإنجليزي والعربي: المريض يبحث عن طبيب ويحجز ويتابع مواعيده، وفريق المنشأة يدير الأطباء والخدمات والجداول والحجوزات حسب الصلاحيات.

An npm-workspaces monorepo with **Next.js App Router, TypeScript, Tailwind CSS 4, and TanStack Query 5** in the frontend, and the existing **Express / Mongoose / MongoDB** API.

The interface defaults to **English**, with an Arabic option in the globe dropdown in the navbar and on the sign-in page. Switching language preserves the current page and form state, updates text, dates and numbers, and changes the layout between LTR and RTL. The selected language is saved in a one-year `health-hub.locale` cookie; the Next.js root layout reads it so refreshes render the correct language and direction immediately. A missing or unsupported preference defaults to English.

## Run locally

Requires Node.js 22.12+ and MongoDB. Run all commands from the repository root.

```sh
npm install
npm run setup
```

`setup` creates `apps/api/.env` with a generated JWT secret and a local MongoDB URI. It keeps existing configuration and copies an existing root `.env` into the API workspace when present. Change `MONGO_URI` in `apps/api/.env` to use your database.

Start your existing MongoDB, or use Docker Desktop with the included local database:

```sh
docker compose up -d mongo
npm run dev
```

If MongoDB is already running, only `npm run dev` is needed. Docker is optional. On Windows PowerShell with script execution disabled, use `npm.cmd` in place of `npm`.

| Application      | Local URL                      |
| ---------------- | ------------------------------ |
| Next.js frontend | http://127.0.0.1:3000          |
| Express API      | http://127.0.0.1:5000          |
| Swagger          | http://127.0.0.1:5000/api-docs |

`npm run dev` starts both workspaces. `npm run dev:api` and `npm run dev:web` start them separately. The UI has loading, empty, retry, error and success states; it displays actual API data without seeded records or simulated statistics.

## First working flow

1. Register a **provider** account, open المنشآت الطبية, and create a clinic or hospital.
2. Open its workspace. Add a doctor with a specialty; optionally add departments, specialties and services.
3. In الجداول, select the doctor and add future appointment periods. A session can be divided into 1–100 equal slots; times are entered in the device's local timezone and sent as UTC ISO strings.
4. Register a **patient** account in a separate browser session. Search for the doctor, select an available slot, and send the booking request.
5. The patient sees the appointment as pending. The provider can confirm it from the organization's الحجوزات tab. A confirmed visit can be completed, cancelled, or marked as no-show.
6. Either authorized staff or the patient can cancel an active booking. Cancellation frees its slot for booking again.

Staff are existing user accounts added by an admin using the account ID shown on the profile page. Organization roles are independent of patient/provider account type. A doctor directory entry is a care provider's record; it is not automatically linked to a staff login, matching the existing backend model.

## Architecture

```text
apps/
  api/                     # Existing CommonJS Express backend
    app.js                 # Routes/middleware; importable without opening a DB/server
    server.js              # Environment validation, DB connection, HTTP startup
    config/ models/ routes/ services/ middlewares/ utils/ test/
  web/
    src/
      app/                 # Next.js routes, layouts, providers and Tailwind styles
        (portal)/          # Authenticated patient/provider pages
          workspace/[organizationId]/
      features/
        auth/
        doctors/
        organizations/
        appointments/
        schedules/
        departments/
        specialties/
        services/
        members/
        patients/
        notifications/
        dashboard/         # Composes other feature hooks; no duplicate API layer
      shared/
        lib/               # Typed HTTP client, token storage, date formatting
        ui/                # Shared controls, dialogs and query states
        i18n/              # Typed dictionaries, locale provider and globe dropdown
      test/
scripts/                   # Local setup and isolated integration test
```

Every API-backed feature owns its `services.ts`, `hooks.ts`, UI components, and types. The flow is:

```text
Feature UI → feature custom hook → feature service → shared HTTP client → Express
```

For example, `features/services/ServicesPage.tsx` calls `useMedicalServices` / `useCreateMedicalService`; those hooks call `medicalServicesService`. UI components do not call `fetch` or import service modules. TanStack Query owns server state, cache keys include organization IDs and search filters, and successful mutations invalidate affected resources. Booking conflicts refresh availability without pretending that a request succeeded.

UI copy lives in `apps/web/src/shared/i18n/messages/en.ts` and `ar.ts`, grouped by feature using keys such as `booking.title`. `useI18n()` supplies the translator and locale-aware formatters. Translation keys and named interpolation values are checked by TypeScript; the Arabic dictionary must contain the same keys as English, and tests check matching interpolation placeholders. Add or update copy in both dictionaries instead of embedding language checks in feature components. Known API errors are translated when displayed so an existing error changes with the selected language. User-entered names, specialties and other API content are preserved as entered.

## Access rules

| Capability                                                                            | Required access                 |
| ------------------------------------------------------------------------------------- | ------------------------------- |
| Search organizations, doctors, specialties; view available slots                      | Signed-in user                  |
| Book/cancel own appointments, update patient profile                                  | Patient account                 |
| Create an organization                                                                | Provider account; becomes ADMIN |
| View organization doctors, departments, specialties and services                      | Organization member             |
| Create doctors, departments, specialties, services; edit organization; manage members | ADMIN                           |
| Create and view doctor schedules                                                      | ADMIN or DOCTOR                 |
| List organization appointments and update their statuses                              | ADMIN, DOCTOR or RECEPTIONIST   |

The API remains the authority for access checks. The UI uses `/api/auth/me` to discover memberships and hide unavailable actions. Owners and the acting admin's own membership cannot be removed or demoted. Notifications are read-only because the existing API has no mark-as-read endpoint. No rescheduling action is offered without a matching backend operation.

## API compatibility and corrections

Existing endpoint paths remain available under `/api`. The following additive endpoints enable the frontend:

- `GET /api/auth/me`: user without password and populated organization memberships.
- `GET /api/appointments/organization/:organizationId`: organization bookings with doctor, schedule, organization and patient name, guarded by staff roles.
- `GET /api/organizations/:organizationId/specialties`: organization specialty records, guarded by membership.

`GET /api/appointments/my` now populates doctor, schedule and organization details. Auth responses exclude password hashes and registration defaults consistently to PATIENT. Booking atomically claims only future free slots, compensates failed appointment inserts, and retains the existing unique index for active appointments. Status changes validate transitions and compare the current status to prevent conflicting updates. Cancelled slots are released by both cancellation paths. Schedule creation checks doctor ownership and time ordering. `swagger-ui-express`, previously imported but undeclared, is now a backend dependency.

The existing `RESCHEDULED` schema value is retained for compatibility, but new transitions are `REQUESTED → CONFIRMED/CANCELLED` and `CONFIRMED → COMPLETED/CANCELLED/NO_SHOW`. Terminal appointments cannot reopen. For deployment that requires transactional guarantees across process/database failures, MongoDB transactions and a replica set should replace the local-development compensation strategy.

## Environment and production

API environment template: `apps/api/.env.example`. The optional frontend template is `apps/web/.env.example`; Next.js works with its defaults without copying it.

- `API_URL`: server-side Express origin used by the Next.js `/api` rewrite; defaults to `http://127.0.0.1:5000`. Set it before building for deployment.
- `NEXT_PUBLIC_API_URL`: browser API base path; defaults to `/api`. With the default rewrite, frontend and API calls share the browser origin.
- `CLIENT_ORIGIN`: comma-separated allowed frontend origins if calling Express directly.
- `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES`, `PORT`: API-only settings. Never put secrets in `NEXT_PUBLIC_*` variables.

The existing Bearer JWT mechanism is preserved. Only the token is kept in browser `sessionStorage`; user data and memberships are fetched from the API. Logout clears the query cache and cancels requests; API 401 responses expire the current session. A production auth hardening step would be migrating to secure HttpOnly cookies with the appropriate CSRF protection.

```sh
npm run build
npm start
# In a second terminal:
npm run start:web
```

Deploy the Next.js and Express workspaces as separate Node.js services and point `API_URL` at Express. The MongoDB service in `compose.yaml` is for local development and binds only to loopback.

## Validation

```sh
npm run check
npm run test:integration
```

`check` runs Next.js route type generation, strict TypeScript, API tests with Node's test runner, frontend tests with Vitest/Testing Library, and the production build. Unit/component tests do not require MongoDB. They cover booking conflicts, failed inserts, cancellations, role guards, auth response safety, UI-to-hook-to-service requests and cache invalidation.

`test:integration` launches an isolated MongoDB using `mongodb-memory-server-core`, creates its own test users and records, and exercises the real HTTP routes and database indexes from registration to cancellation/rebooking. The first run downloads a MongoDB binary into ignored `.cache/mongodb` and requires network access. It never connects to `MONGO_URI` or changes your development database.

`npm run format` formats the source with Prettier.
