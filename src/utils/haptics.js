const MIN_INTERVAL_MS = 200;
let lastTriggerTime = 0;

const canVibrate = () =>
  typeof window !== 'undefined' &&
  typeof window.navigator !== 'undefined' &&
  typeof window.navigator.vibrate === 'function';

const vibrate = (pattern) => {
  if (!canVibrate()) {
    return;
  }

  const now = Date.now();
  if (now - lastTriggerTime < MIN_INTERVAL_MS) {
    return;
  }

  window.navigator.vibrate(pattern);
  lastTriggerTime = now;
};

export const triggerToastHaptic = () => vibrate([12]);

export const triggerTaskCompleteHaptic = () => vibrate([8, 4, 8]);

export const triggerCustomHaptic = (pattern) => {
  if (!Array.isArray(pattern)) {
    return;
  }
  vibrate(pattern);
};
