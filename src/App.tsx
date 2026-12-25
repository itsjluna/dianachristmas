import { useEffect, useMemo, useState } from 'react';
import { wrappedData, type WrappedConfig } from './data/wrappedData';
import { CountdownLock } from './components/CountdownLock';
import { StoryShell } from './components/StoryShell';
import { parseLocalUnlockDate } from './utils/unlockTime';

/**
 * Private secret route allowing the author to inspect the unlocked Replay
 * and Countdown toggle in production before Christmas midnight.
 * Public visitors on `/` remain locked behind the countdown until Dec 25 00:00.
 */
const SECRET_PREVIEW_PATH = '/ctrl-201-244-x9k7m';

function isSecretPreviewRoute(): boolean {
  const normalized = window.location.pathname.replace(/\/+$/, '');
  return normalized === SECRET_PREVIEW_PATH;
}

function isDevPreviewEnabled(): boolean {
  if (!import.meta.env.DEV) return false;
  const params = new URLSearchParams(window.location.search);
  const preview = params.get('preview');
  return preview === '1' || preview === 'true';
}

export function App() {
  const secretPreview = useMemo(() => isSecretPreviewRoute(), []);
  const devPreview = useMemo(() => isDevPreviewEnabled(), []);
  const canPreviewControls = import.meta.env.DEV || secretPreview;

  const alreadyPastMidnight = useMemo(() => {
    const unlockAt = parseLocalUnlockDate(wrappedData.unlockDateLocal).getTime();
    return Date.now() >= unlockAt;
  }, []);

  const [liveData, setLiveData] = useState<WrappedConfig>(wrappedData);

  // Keep live editor state in sync when wrappedData.ts updates via Vite HMR
  useEffect(() => {
    setLiveData(wrappedData);
  }, [wrappedData]);

  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    () => secretPreview || devPreview || alreadyPastMidnight
  );
  const [autoStartAudio, setAutoStartAudio] = useState(false);

  const handleUnlock = () => {
    setAutoStartAudio(true);
    setIsUnlocked(true);
  };

  if (!isUnlocked) {
    return (
      <CountdownLock
        data={liveData}
        onUnlock={handleUnlock}
        canPreviewUnlock={canPreviewControls}
      />
    );
  }

  return (
    <StoryShell
      data={liveData}
      onUpdateData={import.meta.env.DEV ? setLiveData : undefined}
      onResetData={import.meta.env.DEV ? () => setLiveData(wrappedData) : undefined}
      autoStartAudio={autoStartAudio}
      canPreviewCountdown={canPreviewControls}
      onShowCountdown={() => setIsUnlocked(false)}
    />
  );
}

export default App;
