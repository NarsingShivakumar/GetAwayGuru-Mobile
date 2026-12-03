<div align="center">

# 🧭 GetAwayGuru

### A travel discovery and booking app whose look, content and offers are controlled from the backend

Change the theme, titles, tabs, banners, festive animations and discounts from an admin console, **without shipping a new APK**.

![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-persisted%20config-4169E1?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/tests-49%20passing-brightgreen)

</div>

---

## ✨ Highlights

| | |
|---|---|
| 🎨 **Backend-driven UI** | Theme colours, section order, titles, tab labels, banners and feature flags all come from `GET /api/v1/mobile/config`. |
| 🎆 **Festive themes with animation** | Diwali crackers, Christmas snowfall, Holi colour clouds, Anniversary confetti, and more, switched on by the admin. |
| 🏷️ **Offers for any occasion** | Festival, anniversary, seasonal and flash discounts, as coupons or automatic sales. Prices are always computed by the server. |
| 🛡️ **Two separate apps in one** | Travellers get the discovery and booking app. Admins sign in and get their own navigator for packages, offers and campaigns. |
| 📦 **No mocks** | Every screen reads from the Spring Boot backend. Failure demos are set with a backend environment variable, never in the app. |

---

## 📱 For travellers

- **Discovery:** a collapsing header, promo hero banner, colourful mood chips (Budget, Luxury, Couples, Goa, Kerala…), trending destinations, package carousels and an offer marquee.
- **Booking:** image-led cards, clear prices with sale badges, a gesture-driven filter sheet, sorting, search, package detail and a simple checkout.
- **Checkout:** server-side price preview, coupon codes, an idempotent `requestId` so a retry never double-books, and a simulated demo payment.
- **My Trips:** Upcoming, Completed and Cancelled tabs, trip detail, cancel, and finish a pending payment.
- **Saved:** a wishlist and recently viewed packages.
- **Live offers:** festive, anniversary, seasonal and flash deals in one place.
- **Accounts:** register and log in, with a **show / hide password** toggle. The session lives in Keychain / Android Keystore.

## 🛠️ For admins

Sign in with an admin account and the app switches to a separate **admin navigator**:

| Screen | What you can do |
|---|---|
| **Dashboard** | See live and deleted package counts and offers that are on, check the theme travellers see now, and jump to any area. |
| **Packages** | Search, filter (All / Live / Deleted), **add**, **edit**, **delete** (archive) and **restore**. Upload a cover photo from the gallery. |
| **Offers & discounts** | Create coupons or automatic sales (percent or flat) with limits, dates and one-tap templates for Diwali, Christmas, New Year, Holi, Anniversary and Flash sales. |
| **Campaigns & themes** | Create or rename themes with a **live preview**, schedule campaign windows, publish, view history and **roll back**. |
| **Developer** | Check the API address and config status. |

Deleting a package archives it. It disappears for travellers but existing bookings are kept, and you can restore it any time.

---

## 🎆 Themes

The backend sends a `themeName` and a `motif` with each config. The motif decides which animation plays on the hero, once full-screen when a new festive version goes live, and on the booking success screen. Animations switch off automatically when the device has **Reduce Motion** turned on.

| Theme | Occasion | Animation |
|---|---|---|
| **Default · Explore** | Everyday | None |
| **Summer** | Seasonal | Sun |
| **Festival** | Generic festival | Sparkles |
| **Diwali · Festival of Lights** | Diwali | Fireworks (crackers) and diyas |
| **Christmas** | Christmas | Snowfall |
| **New Year** | New Year | Fireworks |
| **Holi** | Holi | Colour clouds |
| **Anniversary** | Brand anniversary | Confetti |
| **Dark** | Night mode | None |

Available motifs: `none`, `sparkles`, `diya`, `fireworks`, `snowfall`, `confetti`, `colours`, `sun`, `rain`.

Every theme is a set of validated tokens (colours, spacing, radius, typography). Text contrast is checked for each bundled theme in the tests.

### How a festive campaign works

```
Admin creates "Diwali" theme  ──►  attaches a coupon (e.g. DIWALI20)  ──►  sets a start/end window
                │
                ▼
  Backend scheduler (every 60 s) switches the theme on at the start and back off at the end
                │
                ▼
  App fetches the new config (ETag / 304), validates it, swaps it atomically
                │
                ▼
  Crackers burst, the hero, titles and offer strip change, and prices show the sale
```

An admin can also publish immediately, which overrides the schedule.

---

## 🧩 Config-driven UI

```
GET /api/v1/mobile/config  ──►  validateConfig()  ──►  one atomic state swap
        ▲  If-None-Match: ETag        │  invalid → keep the last good config
        │                             ▼
 foreground / pull-to-refresh    Theme · Tabs · Section renderer
```

- **Sections:** `hero_banner`, `category_chips`, `destination_grid`, `package_carousel`, `stay_carousel`, `offer_strip`. They are ordered by `order` and hidden by `enabled` or by a feature flag. Unknown types are ignored.
- **Safe by design:** CTAs use an allowlist of actions, icons use an allowlist, and image URLs must be `http(s)` or server-relative. The backend sends an action id, never code or a route.
- **Tabs:** routing uses a stable `screen` id and the label is display-only. The `home` tab can never be removed.
- **Resilient:** the last valid config is cached per server address, and a bundled default covers a first launch with no network. A bad payload is rejected and the previous theme stays.
- **Feature flags** hide UI, and the server still enforces them (for example, `403 FEATURE_DISABLED` on bookings).
- **Admin preview:** draft changes are shown locally before publishing.

---

## 🏗️ Architecture

```
src/
  app/          App root, Redux store, persistence
  api/          RTK Query endpoints, transport, types mirroring the backend DTOs
  config/       MobileConfig types, validator, bundled default + themes, sync (ETag / cache)
  theme/        Token → colour/type builder, useTheme / useFlags / useTitles
  navigation/   User navigator and Admin navigator (separate stacks)
  components/   Design system: Button, Chip, ListingCard, RemoteImage, PasswordField, AppLottie …
  components/festive/   FestiveOverlay (UI-thread particles) + CelebrationHost
  features/
    home/ explore/ details/ booking/ offers/ trips/ wishlist/ auth/ profile/
    admin/      Dashboard, package list and editor, offers, theme editor
```

| Layer | Choice |
|---|---|
| Mobile | React Native 0.88 (CLI, New Architecture, Hermes), React 19, strict TypeScript |
| Navigation | React Navigation 7 (native stack + bottom tabs) |
| State and data | Redux Toolkit, RTK Query |
| Animation | Reanimated 4 + Worklets, Gesture Handler 3, Lottie |
| Storage | Keychain / Keystore for the JWT, AsyncStorage for non-sensitive settings, wishlist and config cache |
| Backend | Java 17, Spring Boot 3.2, Spring Security (JWT), JPA, PostgreSQL |

Types use **utility types** throughout (`Pick`, `Omit`, `Partial`, `Required`, `Record`, indexed access), so every shape has a single source of truth.

---

## 🚀 Getting started

### 1. Run the backend

```bash
export DB_URL=jdbc:postgresql://localhost:5432/getawayguru DB_PASSWORD=...
export JWT_SECRET=$(openssl rand -base64 32)
export ADMIN_PASSWORD='ChangeMe-Admin-123'
export PAYMENT_DEMO_SECRET=$(openssl rand -hex 32)
export PAYMENT_MODE=demo
export SIMULATE_BOOKING=none   # none | conflict | payment-failed | server-error
mvn spring-boot:run
```

On first start it seeds the catalogue, the festive themes, offers and config version 1.

### 2. Run the app

```bash
npm install
cd ios && bundle install && bundle exec pod install && cd ..   # iOS only
npm run android        # or: npm run ios
```

### 3. Point the app at your backend

| Where you run it | Base URL |
|---|---|
| Android emulator | `http://10.0.2.2:8080` (default) |
| iOS simulator | `http://localhost:8080` |
| Android phone over USB | `adb reverse tcp:8080 tcp:8080`, then `http://localhost:8080` |
| Phone on the same Wi-Fi | `http://<your-computer-LAN-IP>:8080` (allow the port in your firewall) |

Change it under **Account → Developer**, or set the default in `src/config/env.ts`. The chosen address is saved on the device.

> Release builds allow plain HTTP only for `10.0.2.2` and `localhost`. Use HTTPS for any real server.

### Sign in as admin

Use `admin` with your `ADMIN_PASSWORD`. The app opens the admin navigator automatically. Any other account opens the traveller app.

### Scripts

| Command | What it does |
|---|---|
| `npm run verify` | Type-check, lint and run the tests |
| `npm test` | Jest unit tests (config validation, themes and contrast, festive motifs, offers, catalogue mapping, package form) |
| `npm run build:apk` | Release APK (configure your keystore first) |

---

## 🔌 API overview

| Feature | Route |
|---|---|
| Register / login | `POST /GetAwayGuru/signup`, `POST /GetAwayGuru/login` |
| Home config (ETag / 304) | `GET /api/v1/mobile/config` |
| Destinations | `GET /GetAwayGuru/destinations` |
| Packages (search, sort, budget, style) | `GET /GetAwayGuru/packages?q&location&category&minPrice&maxPrice&sort&page&size` |
| Package detail and photo | `GET /GetAwayGuru/packages/{id}`, `/image` |
| Live offers and price preview | `GET /api/v1/offers`, `POST /api/v1/offers/preview` |
| Book and pay (demo) | `POST /GetAwayGuru/bookings`, `POST /GetAwayGuru/bookings/{id}/demo-payment` |
| My trips and cancel | `GET /GetAwayGuru/bookings`, `PATCH /GetAwayGuru/bookings/{id}/cancel` |
| **Admin:** packages | `GET/POST /GetAwayGuru/admin/packages`, `PUT/DELETE /GetAwayGuru/admin/packages/{id}`, `POST …/{id}/restore`, `GET …/{id}/image` |
| **Admin:** themes, publish, history, rollback | `/api/v1/admin/mobile/**` |
| **Admin:** offers | `/api/v1/admin/discounts/**` |

Admin routes require a JWT with the `ADMIN` role. Package create and update use `multipart/form-data` with a `package` JSON part and an `image` file (JPEG, PNG, WebP or GIF, up to 5 MB).

See `docs/MOBILE_BACKEND.md` and the Postman collection on the backend branch for details.

---

## 💳 Booking correctness

1. The app asks the server for a **price preview**, so the sale and coupon are computed server-side.
2. `POST /bookings` carries a `requestId`. A retry after a timeout returns the same booking.
3. The demo payment runs through `POST /bookings/{id}/demo-payment` and is clearly labelled as simulated.

The app shows exactly what the server returns: `409 SOLD_OUT` shows a conflict card, `400 INVALID_COUPON` removes the coupon and explains why, `PAYMENT_FAILED` starts a fresh attempt, and `503` offers a retry. To demo failures, restart the backend with `SIMULATE_BOOKING=conflict`, `payment-failed` or `server-error`.

## 🔒 Security

- The JWT is kept in Keychain / Android Keystore, never in AsyncStorage.
- A `401` on an authenticated call clears the session and returns the user to the traveller app.
- Admin routes are protected by role on the server. The app hiding a screen is a convenience, not the security boundary.
- Protected admin images are fetched with the bearer token.

## ♿ Performance and accessibility

- Virtualised lists with stable keys, UI-thread animations, debounced search (350 ms) and skeletons that match the final layout.
- Touch targets of at least 48 dp, screen-reader labels, capped font scaling and Reduce Motion support.

---

## 🧪 Demo script (2–3 minutes)

1. Open the app and scroll. The header collapses and the hero, chips, offer marquee, destinations and packages animate in.
2. Sign in as **admin**. Open **Campaigns & themes**, pick **Diwali** and publish. Crackers burst and the hero, title and offer strip change. Try **Christmas** and **Holi**.
3. In **Offers & discounts**, apply the **Anniversary** template, adjust it and switch it on.
4. In **Packages**, add a package with a photo, edit its price, delete it and restore it.
5. Sign out. In **Explore**, search "kerala", sort by price and use the filter sheet.
6. Open a package, apply a coupon and book. The success screen plays the active theme's effect.
7. Restart the backend with `SIMULATE_BOOKING=conflict` and book again to see the conflict state.

---

## 🩺 Troubleshooting

| Symptom | Fix |
|---|---|
| `Cannot read property 'bytecode' of undefined` | `babel.config.js` must list `react-native-worklets/plugin` last. Use Reanimated 4.8.x with Worklets 0.14.x, then `npx react-native start --reset-cache` and rebuild. |
| "The server took too long to respond" | The base URL is wrong for your device. See the table above, and clear the app's saved data if you changed the default. |
| Photos are blank on a phone | Check `curl -I` on `/GetAwayGuru/packages/{id}/image`. AVIF images only decode on Android 12+; use JPEG, PNG or WebP. |
| Admin photos are blank | Make sure the backend includes the admin image endpoint and has been restarted. |
| Image picker crashes after install | The picker is a native module. Rebuild with `npm run android`. |

## ⚠️ Known limitations

- **Stays:** the backend has no hotel or room inventory yet, so the `stays` flag ships off and stay sections stay hidden.
- Package pages show what the backend stores: name, description, location, category, price and one image. Itinerary, gallery, ratings and inclusions need new backend fields.
- Festive animations should be checked on a mid-range Android device.
- Back up and rotate any secrets that were ever committed to a repository.

## 🗺️ Roadmap

- [ ] Stays and room inventory
- [ ] Itinerary, gallery and reviews on packages
- [ ] Push notifications for campaign launches
- [ ] Real payment gateway
- [ ] iOS polish and release pipeline

---

<div align="center">

Built with React Native and Spring Boot.

</div>