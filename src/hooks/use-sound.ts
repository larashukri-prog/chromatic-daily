import { useEffect, useSyncExternalStore } from 'react';
import { sound, SOUND_STORAGE_KEY } from '@/lib/sound';

export function useSound() {
  const enabled = useSyncExternalStore(sound.subscribe, sound.getSnapshot, () => false);

  useEffect(() => {
    const prepare = () => { void sound.prepare(); };
    const visibility = () => { if (document.hidden) sound.stop(); };
    const storage = (event: StorageEvent) => {
      // Re-read in another tab without initializing audio outside a gesture.
      if (event.key === SOUND_STORAGE_KEY || event.key === null) sound.refreshPreference();
    };
    window.addEventListener('pointerdown', prepare, { capture: true });
    window.addEventListener('keydown', prepare, { capture: true });
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('storage', storage);
    return () => {
      window.removeEventListener('pointerdown', prepare, { capture: true });
      window.removeEventListener('keydown', prepare, { capture: true });
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('storage', storage);
      sound.stop();
    };
  }, []);

  return { enabled, toggle: () => sound.setEnabled(!sound.getSnapshot()) };
}