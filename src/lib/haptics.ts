/** Small haptic tap where supported (Android; iOS Safari ignores it silently). */
export function buzz(pattern: number | number[] = 15) {
  try { navigator.vibrate?.(pattern); } catch { /* not supported */ }
}
