import { useMemo, useState } from 'react';
import { wrappedData } from './data/wrappedData';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { CountdownLock } from './components/CountdownLock';
import { StoryShell } from './components/StoryShell';

function isDevPreviewEnabled(): boolean {
  if (!import.meta.env.DEV) return false;
  const params = new URLSearchParams(window.location.search);
  const preview = params.get('preview');
  return preview === '1' || preview === 'true';
}

export function App() {
  const devPreview = useMemo(() => isDevPreviewEnabled(), []);
  const alreadyPastMidnight = useMemo(() => {
    const unlockAt = new Date(wrappedData.unlockDateLocal).getTime();
    return Date.now() >= unlockAt;
  }, []);

  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    () => devPreview || alreadyPastMidnight
  );

  const music = useBackgroundMusic(wrappedData.ourSong.audioSrc);

  const handleUnlock = () => {
    music.startPlayback();
    setIsUnlocked(true);
  };

  if (!isUnlocked) {
    return <CountdownLock data={wrappedData} onUnlock={handleUnlock} />;
  }

  return (
    <StoryShell
      data={wrappedData}
      music={music}
      canPreviewCountdown={import.meta.env.DEV}
      onShowCountdown={() => setIsUnlocked(false)}
    />
  );
}

export default App;
