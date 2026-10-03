export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'error';

/**
 * Triggers a device vibration if supported. Great for iOS/Android native feel.
 */
export const triggerHaptic = (type: HapticType = 'light') => {
  if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
    try {
      switch (type) {
        case 'light':
          window.navigator.vibrate(10);
          break;
        case 'medium':
          window.navigator.vibrate(30);
          break;
        case 'heavy':
          window.navigator.vibrate(50);
          break;
        case 'success':
          window.navigator.vibrate([15, 60, 20]);
          break;
        case 'error':
          window.navigator.vibrate([50, 50, 50]);
          break;
        default:
          window.navigator.vibrate(10);
      }
    } catch (e) {
      // Ignore errors on devices where vibrate is restricted or unsupported
    }
  }
};
