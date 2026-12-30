import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onOpenInstallTab?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  onOpenInstallTab,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="tactile-btn-primary inline-flex items-center justify-center gap-2 rounded-full font-semibold text-sm whitespace-nowrap shrink-0 min-h-[44px] px-4"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="tactile-key inline-flex items-center justify-center gap-2 rounded-full font-semibold text-sm whitespace-nowrap shrink-0 min-h-[44px] px-4"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
            <div className="tactile-box w-full max-w-sm rounded-[28px] p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-lg font-bold">Add Mireya to Home Screen</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close instructions"
                  className="tactile-knob flex h-10 w-10 items-center justify-center rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol
                className="mt-4 space-y-2.5 text-sm leading-relaxed list-decimal list-inside"
                style={{ color: 'var(--md-on-surface-muted)' }}
              >
                <li>Tap the Share icon in Safari.</li>
                <li>Scroll down and tap Add to Home Screen.</li>
                <li>Open Mireya offline anytime directly from your home screen.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="tactile-btn-primary mt-6 w-full min-h-[44px] rounded-full font-semibold text-sm"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (onOpenInstallTab) {
    return (
      <button
        type="button"
        onClick={onOpenInstallTab}
        className="tactile-key inline-flex items-center justify-center gap-2 rounded-full font-semibold text-xs whitespace-nowrap shrink-0 min-h-[44px] px-4 w-full"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'APK' : 'Install / APK'}</span>
      </button>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="tactile-box-active fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline mode active — all sounds play locally</span>
    </div>
  );
};
