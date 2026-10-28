import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';

export function useMotionEnvironment() {
  const [reduced, setReduced] = useState(true);
  const [foreground, setForeground] = useState(true);
  const [finePointer, setFinePointer] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') {
      const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
      const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
      const sync = () => {
        setReduced(preference.matches);
        setForeground(!document.hidden);
        setFinePointer(pointer.matches);
      };
      sync();
      preference.addEventListener('change', sync);
      pointer.addEventListener('change', sync);
      document.addEventListener('visibilitychange', sync);
      return () => {
        preference.removeEventListener('change', sync);
        pointer.removeEventListener('change', sync);
        document.removeEventListener('visibilitychange', sync);
      };
    }
    let mounted = true;
    const sync = () => {
      void AccessibilityInfo.isReduceMotionEnabled()
        .then((value) => {
          if (mounted) {
            setReduced(value);
            setForeground(AppState.currentState === 'active');
          }
        })
        .catch(() => {
          if (mounted) setReduced(true);
        });
    };
    sync();
    const preference = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduced,
    );
    const app = AppState.addEventListener('change', sync);
    return () => {
      mounted = false;
      preference.remove();
      app.remove();
    };
  }, []);
  return { reduced, foreground, finePointer };
}
