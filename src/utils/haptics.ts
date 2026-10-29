export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'error';

/**
 * Triggers a device vibration on Android or iOS 17.4+ Safari Taptic switch pulse.
 */
export const triggerHaptic = (type: HapticType = 'light') => {
  if (typeof window === 'undefined') return;

  // 1. Standard Vibration API (Android Chrome / Samsung Internet)
  if (window.navigator && typeof window.navigator.vibrate === 'function') {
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
      return;
    } catch {
      // Fall through
    }
  }

  // 2. iOS 17.4+ Safari WebKit Taptic Engine fallback via hidden <input type="checkbox" switch>
  try {
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    if (!isIOS || typeof document === 'undefined') return;

    let label = document.getElementById('academix-ios-haptic-trigger') as HTMLLabelElement | null;
    if (!label) {
      label = document.createElement('label');
      label.id = 'academix-ios-haptic-trigger';
      label.setAttribute('aria-hidden', 'true');
      label.style.position = 'fixed';
      label.style.opacity = '0';
      label.style.pointerEvents = 'none';
      label.style.left = '-9999px';
      label.style.top = '-9999px';

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('switch', '');
      label.appendChild(input);
      document.body.appendChild(label);
    }
    label.click();
  } catch {
    // Ignore on older browsers
  }
};

