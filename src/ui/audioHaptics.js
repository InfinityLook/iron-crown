let hapticsEnabled = true;

export function vibrate(ms = 12) {
  if (hapticsEnabled && navigator.vibrate) {
    navigator.vibrate(ms);
  }
}

export function setHaptics(enabled) {
  hapticsEnabled = enabled;
}
