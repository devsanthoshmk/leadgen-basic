# LeadGen

**LeadGen** (`leadgen-basic` v2.0.0) is an open-source, cross-platform **B2B lead generation app** built with **Ionic Vue** and **Capacitor**. It combines a **Google Maps scraper**, an on-device **LinkedIn company search scraper**, **multi-source lead enrichment**, local **outreach priority scoring**, and **15-column Excel (`.xlsx`) export**—running completely on-device with no external backend or scraping APIs.

---

## Features

- **Google Maps & Local Search Scraping** (`src/services/scraper.js`, `src/services/mapsV2.js`)
  - Extracts business names, categories, ratings, review counts, addresses, websites, and phone numbers from Google Local Search (`udm=1`) with CID detail enrichment (`/async/lcl_akp`) and automatic Google Maps V2 interstitial fallback.
  - Normalizes phone numbers with `libphonenumber-js`.
- **On-Device LinkedIn Company Search** (`src/services/linkedin.js`)
  - Queries LinkedIn Voyager GraphQL company search directly from the device using an authenticated session.
  - **Android Native Auth & Security**: In-app WebView login (`LinkedInLoginActivity.java`, `LinkedInSessionPlugin.java`) with **AES-256-GCM Android Keystore** session encryption and automatic OTP extraction via `LeadGenNotificationService.java` (`NotificationListenerService`) or clipboard.
  - Includes an optional USB/local dev bridge (`scripts/linkedin-bridge.mjs`) for browser-based development.
- **Multi-Source Deduplication & Merging** (`src/services/combined.js`, `src/services/leadSource.js`)
  - Matches and merges Google Maps and LinkedIn results by normalized company name and verified city/location into unified `Google Maps + LinkedIn` leads.
- **Local 100-Point Outreach Priority Scoring** (`src/services/leadScoring.js`)
  - Scores every lead from `0` to `100` (`scoreVersion: 2`) across **Search Fit** (up to 45 pts), **Reachability** (up to 35 pts for phone, website, LinkedIn profile, and address), and **Credibility** (up to 20 pts from Google ratings/reviews and LinkedIn followers).
  - Assigns **Priority Bands** (`Top`, `High`, `Moderate`, `Low`), **Evidence Coverage** (`High`, `Moderate`, `Limited`), and human-readable **Priority Reasons**.
- **Three Search Providers & Three Modes** (`src/views/HomePage.vue`)
  - **Providers**: `Combined`, `Google Maps`, and `LinkedIn`.
  - **Modes**:
    - `Fast` — Scrapes search result pages only (Google Maps only) for maximum speed.
    - `Auto` *(default)* — Enriches phone numbers when missing; searches up to 3 LinkedIn pages.
    - `Deep` — Enriches every Google Maps listing missing a phone number; searches up to 5 LinkedIn pages.
- **15-Column Excel (`.xlsx`) Export** (`src/services/excel.js`, `SaveToDownloadsPlugin.java`)
  - Generates `.xlsx` workbooks with `write-excel-file`.
  - On Android, saves directly to the `Downloads` folder via MediaStore, posts a local notification, and opens the system share sheet.
- **On-Device Cache & Background Execution**
  - Stores search cache and pause/resume state in `localStorage`.
  - Uses an Android foreground service (`@capawesome-team/capacitor-android-foreground-service`) for reliable background searches.

---

## Excel Export Columns

Every exported `.xlsx` file includes 15 columns:

| # | Column | Description |
|---|--------|-------------|
| 1 | `Name` | Business or company name |
| 2 | `Source` | `Google Maps`, `LinkedIn`, or `Google Maps + LinkedIn` |
| 3 | `Outreach Priority` | Local 0–100 lead score |
| 4 | `Priority Reasons` | Summary of why the lead scored as it did |
| 5 | `Priority Band` | `Top`, `High`, `Moderate`, or `Low` |
| 6 | `Evidence Coverage` | `High`, `Moderate`, or `Limited` |
| 7 | `Score Version` | Scoring model version (`2`) |
| 8 | `Category` | Business category or LinkedIn industry/location |
| 9 | `No. Of Reviews` | Total Google review count |
| 10 | `Stars` | Google star rating |
| 11 | `Phone Number` | Normalized phone number |
| 12 | `Address` | Physical street address |
| 13 | `Place Website` | Business website URL |
| 14 | `LinkedIn Profile` | LinkedIn company page URL |
| 15 | `LinkedIn Followers` | LinkedIn follower count |

---

## Tech Stack

- **Frontend**: Vue 3, Ionic Vue 8, Vite 5
- **Mobile Runtime**: Capacitor 8 (`CapacitorHttp`, `Filesystem`, `LocalNotifications`, `Share`, Android Foreground Service)
- **Android**: `com.devsanthoshmk.leadgen` (Java plugins for Keystore-encrypted LinkedIn WebView auth, OTP notification listener, and MediaStore Downloads export)
- **Utilities**: `write-excel-file`, `libphonenumber-js`
- **Testing**: Vitest (`test:unit`), Cypress (`test:e2e`), ESLint (`lint`)

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (CI uses Node 22) and **npm**
- **JDK 21** and **Android SDK** (for Android APK builds)
- **Xcode 15+** on macOS (optional, for iOS builds)

### Install & Run

```bash
git clone https://github.com/devsanthoshmk/leadgen-basic.git
cd leadgen-basic
npm install
```

Start the Vite development server:

```bash
npm run dev
```

> **Note:** Direct Google Search and LinkedIn requests are blocked by browser CORS policies in standard web browsers. Full on-device scraping runs on the native Android/iOS app via `CapacitorHttp`.

### Build & Export Android APK

Sync web assets to the Android project:

```bash
npm run build:android
```

Build a debug APK (`android/app/build/outputs/apk/debug/app-debug.apk`):

```bash
npm run export:android
```

Build and run on a connected Android device/emulator:

```bash
npm run run:android
```

Build and sign a release APK (requires `release.keystore` in the project root):

```bash
npm run export:android:release
npm run sign:android
```

### Run Tests

```bash
npm run test:unit
```

### Optional: LinkedIn Dev Bridge

For testing LinkedIn company search from a browser or emulator during development, start the local bridge (`scripts/linkedin-bridge.mjs`) and set `VITE_LINKEDIN_BRIDGE_URL`:

```bash
LI_COOKIE="..." LI_CSRF_TOKEN="..." node scripts/linkedin-bridge.mjs
```

Listens on `127.0.0.1:8765` by default (override port with `LEADGEN_LINKEDIN_PORT`).

---

## GitHub Actions Release Workflow

`.github/workflows/release.yml` automatically builds the Android APK and publishes a GitHub Release whenever a `v*` tag is pushed (or triggered manually via `workflow_dispatch`):

- Uses **Node.js 22**, **JDK 21**, and the Android SDK.
- Runs `npm ci`, `npx vite build`, and `npx cap sync android`.
- Builds a signed release APK when `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` secrets are configured, or falls back to a debug APK otherwise.

---

## Note

This is the open-source basic edition (`leadgen-basic`). For the complete or enterprise version of this software, please contact **[connectwithsanthoshmk@gmail.com](mailto:connectwithsanthoshmk@gmail.com)** or reach out on Instagram **@mksantho.sh**.
