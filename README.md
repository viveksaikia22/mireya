<div align="center">
  <img src="public/icon.svg" alt="Mireya icon" width="76" height="76" />
  <h1>Mireya</h1>
  <p><strong>Offline-first sleep &amp; meditation soundscape mixer with tactile 3D ceramic UI, gentle fade-out sleep timer, and foldable Android support.</strong></p>
</div>

---

## Application Snapshots

### Nocturnal Dark Mode (Unfolded Foldable / Tablet / Desktop Dual-Pane)
<p align="center">
  <img src="./docs/screenshots/mireya-dark.svg" alt="Mireya Dark Mode Snapshot" width="100%" />
</p>

### Porcelain Light Mode (Tactile 3D Ceramic Switches)
<p align="center">
  <img src="./docs/screenshots/mireya-light.svg" alt="Mireya Light Mode Snapshot" width="100%" />
</p>

---

## Key Features

- **18 Offline Synthesized Soundscapes** — Powered by a real-time procedural Web Audio API engine (`src/audio/SoundEngine.ts`). Zero external audio files, zero loop clicks, and 100% offline playback once installed.
- **Multi-Layer Sound Mixing** — Toggle any combination of sounds simultaneously, adjust individual channel volumes, and save custom bedtime blends locally in `localStorage`.
- **Smart Sleep Timer with 30s Fade-Out** — Choose from `5m`, `15m`, `30m`, `45m`, `60m`, `90m`, `2h`, or custom durations, extend on the fly (`+5m` / `+15m`), and drift off as master volume smoothly fades out over the final 30 seconds before stopping.
- **Curated Scenes & Guided Breathing** — Includes 8 hand-tuned sleep & focus mixes (4 with atmospheric photography) plus a visual breathing pacer supporting **4-7-8 Sleep Breath**, **Box Breathing (4-4-4-4)**, and **Coherent 5.5s**.
- **Material Design 3 × Tactile 3D Ceramic UI** — Supports **Light**, **Dark**, and **System** themes across 4 Material You dynamic color palettes (*Midnight Indigo*, *Forest Sage*, *Dusk Amber* low-blue-light, and *Quiet Rose*) with soft rounded typography (**Quicksand** & **Nunito**).
- **Foldable & Rectangular Phone Adaptive Layouts**:
  - **Compact Phones & Fold Cover Screens (`< 640px`):** Thumb-friendly bottom navigation bar, floating mini-player capsule, and slide-up Material 3 mixer sheet.
  - **Unfolded Foldables (e.g., Galaxy Z Fold) & Tablets (`>= 640px`):** Material 3 navigation rail + hinge-aware dual-pane master-detail split (Sound Library on the left, persistent Active Mix & Sleep Timer on the right).
  - **Flex / Tabletop Nightstand Mode:** Automatically responds to half-folded `vertical-viewport-segments: 2` posture (or opens via one tap), placing a dimmable nocturnal clock & timer on the top half and oversized bedside controls on the flat bottom half.
- **Android Lock-Screen Controls** — Integrates the browser Media Session API for play/pause/stop controls on Android notifications and cover screens.

---

## Included Sound Library (18 Instruments)

| Category | Sounds |
| :--- | :--- |
| **Colored Noise** | White Noise · Pink Noise (`1/f`) · Brown Noise (`1/f²`) · Green Noise (`500 Hz`) |
| **Rain & Storm** | Gentle Rain · Window Downpour · Distant Thunder · Rain on Tent |
| **Nature** | Ocean Waves · Hearth Fire · Pine Wind · Night Crickets · Forest Stream |
| **Comfort & Zen** | Bedroom Fan · Night Flight · Singing Bowl (`174 Hz`) · Delta Sleep (`2.5 Hz` binaural) · Theta Drone (`6 Hz` binaural) |

---

## Local Development

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev

# Type-check & build for production
npm run lint
npm run build
```

---

## Installing on Mobile (Android & iOS)

### Option 1: Instant Offline PWA / Android WebAPK
1. Deploy or host the production build over HTTPS.
2. **Android (Chrome / Samsung Internet):** Tap **Install App** inside Mireya (or browser menu → **Add to Home screen**) to install it as a standalone offline app in your app drawer.
3. **iOS / iPadOS (Safari):** Tap **Share → Add to Home Screen**. *(Tip: on iOS Safari, ensure the silent switch is off or use headphones, and use Mireya's dimmed Nightstand Mode if keeping audio active overnight.)*

### Option 2: Compile a Standalone Local Android `.apk` (or Google Play `.aab`)
Mireya includes a preconfigured `capacitor.config.json` (`appId: app.mireya.sleepsounds`). With Node.js and **Android Studio** installed locally:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android

# Build a sideloadable debug APK locally:
cd android && ./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```

For **Google Play Store** publishing, open the `android/` directory in Android Studio and select **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**.

---

## Tech Stack

- **Framework:** React 19 · TypeScript · Vite
- **Styling:** Tailwind CSS v4 · Material 3 Tonal Tokens · Custom 3D Tactile Ceramic CSS
- **Audio Engine:** Native Web Audio API (procedural synthesis, `DynamicsCompressorNode`, `AnalyserNode`, Media Session API)
- **Offline & Mobile Packaging:** `vite-plugin-pwa` (Workbox precaching + Web App Manifest) · Capacitor Android config

---

## Project Structure

```text
├── capacitor.config.json        # Android APK / Google Play Capacitor config
├── docs/screenshots/            # README UI snapshots (Dark & Light modes)
├── public/                      # PWA icons (SVG, 192px, 512px, maskable, Apple touch)
└── src/
    ├── audio/SoundEngine.ts     # Offline procedural 18-sound Web Audio synthesizer
    ├── data/sounds.ts           # Sound catalog, curated presets & breathing patterns
    ├── hooks/
    │   ├── useFoldableLayout.ts # Material 3 window size classes & fold posture hook
    │   └── usePWAInstall.ts     # Android/iOS PWA install prompt & offline detection
    └── components/
        ├── SoundTile.tsx        # 3D ceramic sound switch with glowing active knob
        ├── ActiveMixerPanel.tsx # Visualizer trough, sleep timer & layer sliders
        ├── PresetsView.tsx      # Featured scene photography & saved custom mixes
        ├── MeditateView.tsx     # Guided 4-7-8 / Box / Coherent breathing pacer
        ├── TabletopNightstand.tsx # Foldable Flex/Tabletop dimmed bedside clock mode
        ├── DeviceInstallView.tsx  # Theme/seed switcher & local APK build script export
        └── PWAInstallButton.tsx   # In-app install trigger & offline indicator
```
