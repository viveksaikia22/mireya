import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FoldHorizontal,
  Monitor,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react';
import { useFoldableLayout } from '../hooks/useFoldableLayout';
import { PWAInstallButton } from './PWAInstallButton';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorSeed = 'indigo' | 'sage' | 'amber' | 'rose';

interface DeviceInstallViewProps {
  themeMode: ThemeMode;
  colorSeed: ColorSeed;
  onThemeModeChange: (mode: ThemeMode) => void;
  onColorSeedChange: (seed: ColorSeed) => void;
  onEnterNightstand: () => void;
}

const SEEDS: { id: ColorSeed; label: string; note: string; swatch: string }[] = [
  { id: 'indigo', label: 'Midnight Indigo', note: 'Balanced twilight blue', swatch: '#5871C9' },
  { id: 'sage', label: 'Forest Sage', note: 'Soft eucalyptus calm', swatch: '#4B8E72' },
  { id: 'amber', label: 'Dusk Amber', note: 'Low blue-light warm glow', swatch: '#B97A3D' },
  { id: 'rose', label: 'Quiet Rose', note: 'Muted evening mauve', swatch: '#9A679D' },
];

const APK_BUILD_SCRIPT = `#!/usr/bin/env bash
set -euo pipefail

# Build Mireya as a standalone local Android APK via Capacitor
echo "1/4 Installing Capacitor Android wrapper..."
npm install @capacitor/core @capacitor/cli @capacitor/android

echo "2/4 Building offline web bundle..."
npm run build

echo "3/4 Adding Android project (foldable & Material 3 ready)..."
if [ ! -d "android" ]; then
  npx cap add android
fi
npx cap sync android

echo "4/4 Compiling local debug APK via Gradle..."
cd android
./gradlew assembleDebug

echo ""
echo "APK ready at: android/app/build/outputs/apk/debug/app-debug.apk"
echo "Transfer to your Galaxy Fold or Android phone and tap to install."
`;

export const DeviceInstallView: React.FC<DeviceInstallViewProps> = ({
  themeMode,
  colorSeed,
  onThemeModeChange,
  onColorSeedChange,
  onEnterNightstand,
}) => {
  const foldable = useFoldableLayout();
  const [copiedCmd, setCopiedCmd] = useState(false);

  const downloadFile = (filename: string, content: string, mime = 'text/plain') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyCommands = async () => {
    const cmd =
      'npm install @capacitor/core @capacitor/cli @capacitor/android && npm run build && npx cap add android && npx cap sync android && cd android && ./gradlew assembleDebug';
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      /* clipboard blocked in sandbox */
    }
  };

  const sizeClassLabel =
    foldable.sizeClass === 'compact'
      ? 'Compact Phone / Fold Cover Screen'
      : foldable.sizeClass === 'medium'
      ? 'Unfolded Inner Display / Medium Split'
      : 'Expanded Dual-Pane Layout';

  return (
    <div className="space-y-8 pb-2">
      {/* Appearance & Material You Theme */}
      <section>
        <div className="mb-3.5">
          <h2 className="font-display text-lg font-bold tracking-tight">
            Material 3 Appearance
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
            Choose light or nocturnal dark mode and your preferred Material You palette
          </p>
        </div>

        {/* 3D Recessed Tray Theme Mode Selector */}
        <div className="tactile-well grid grid-cols-3 gap-2 p-2 rounded-full">
          {(
            [
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = themeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onThemeModeChange(id)}
                className={`min-h-[44px] rounded-full flex items-center justify-center gap-2 text-sm font-semibold ${
                  active ? 'tactile-key-active' : 'hover:opacity-80 transition-opacity'
                }`}
                style={!active ? { color: 'var(--md-on-surface-muted)' } : undefined}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* 3D Dynamic Color Seed Switches */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SEEDS.map((s) => {
            const active = colorSeed === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onColorSeedChange(s.id)}
                className={`rounded-[24px] p-4 text-left min-h-[82px] ${
                  active ? 'tactile-box-active' : 'tactile-box tactile-box-interactive'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="h-6 w-6 rounded-full block shrink-0 shadow-inner border border-white/40"
                    style={{ backgroundColor: s.swatch }}
                  />
                  {active && (
                    <span className="tactile-knob-lit h-6 w-6 rounded-full flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="mt-3 font-display text-sm font-bold leading-tight">
                  {s.label}
                </div>
                <div
                  className="text-[11px] mt-0.5 leading-snug"
                  style={{ color: 'var(--md-on-surface-muted)' }}
                >
                  {s.note}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Foldable & Screen Adaptation */}
      <section className="tactile-box rounded-[28px] p-5">
        <div className="flex items-start gap-3.5">
          <div className="tactile-knob flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
            <FoldHorizontal className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
          </div>
          <div>
            <h3 className="font-display text-base font-bold">
              Foldable & Adaptive Layout
            </h3>
            <p
              className="text-xs mt-1 leading-relaxed"
              style={{ color: 'var(--md-on-surface-muted)' }}
            >
              Automatically adapts between standard phone / Galaxy Fold cover screens (bottom bar +
              sheet) and unfolded inner displays (navigation rail + hinge-aware dual-pane mixer).
            </p>
            <div
              className="mt-2.5 text-xs font-mono-tabular"
              style={{ color: 'var(--md-on-surface-muted)' }}
            >
              Current display: {sizeClassLabel} · {foldable.width} × {foldable.height}px
            </div>
          </div>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={onEnterNightstand}
            className="tactile-key min-h-[44px] px-5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
          >
            <Moon className="w-4 h-4" />
            <span>Preview Foldable Flex / Nightstand Mode</span>
          </button>
        </div>
      </section>

      {/* Install Locally on Android (WebAPK + Local APK Build Kit) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight">
            Install Locally on Android
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
            All 18 sounds are synthesized locally with Web Audio — zero internet required after
            install
          </p>
        </div>

        {/* Option 1: Direct Android WebAPK Install */}
        <div className="tactile-box rounded-[28px] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="tactile-knob flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                <Smartphone className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold">
                  Option 1 · Instant Android Install (Offline WebAPK)
                </h3>
                <p
                  className="text-xs mt-1 leading-relaxed"
                  style={{ color: 'var(--md-on-surface-muted)' }}
                >
                  Open this app in Chrome or Samsung Internet on your phone, then tap Install App
                  (or Browser Menu → Add to Home Screen). Android compiles a native standalone
                  WebAPK in your app drawer that works completely offline.
                </p>
              </div>
            </div>
            <div className="shrink-0">
              <PWAInstallButton />
            </div>
          </div>
        </div>

        {/* Option 2: Build Standalone Downloadable .apk Locally */}
        <div className="tactile-box rounded-[28px] p-5">
          <div className="flex items-start gap-3.5">
            <div className="tactile-knob flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
              <FileCode2 className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-sm font-bold">
                Option 2 · Compile Standalone Local APK (Capacitor)
              </h3>
              <p
                className="text-xs mt-1 leading-relaxed"
                style={{ color: 'var(--md-on-surface-muted)' }}
              >
                Need a sideloadable <span className="font-mono-tabular">app-debug.apk</span> file
                to keep on disk without a browser? Export this project and run the Capacitor Android
                build script on your computer with Android Studio / JDK 17 installed.
              </p>

              <div
                className="tactile-well mt-3.5 rounded-2xl p-3.5 font-mono-tabular text-[11px] leading-relaxed overflow-x-auto"
                style={{ color: 'var(--md-on-surface)' }}
              >
                <div>npm install @capacitor/core @capacitor/cli @capacitor/android</div>
                <div>npm run build &amp;&amp; npx cap add android &amp;&amp; npx cap sync android</div>
                <div>cd android &amp;&amp; ./gradlew assembleDebug</div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadFile('build-android-apk.sh', APK_BUILD_SCRIPT)}
                  className="tactile-btn-primary min-h-[44px] px-5 rounded-full text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Download build-android-apk.sh</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyCommands()}
                  className="tactile-key min-h-[44px] px-5 rounded-full text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  {copiedCmd ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCmd ? 'Copied commands' : 'Copy build commands'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
