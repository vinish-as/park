// Web Audio API utility for contactless gate, SMS notifications, and 10-minute parking alerts

// Shared AudioContext helper with unlock support
function getAudioContext(): AudioContext | null {
  try {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxClass) return null;
    const ctx = new AudioCtxClass();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

/**
 * High-tech pleasant dual-tone chime when gate access is granted
 */
export function playGateSuccessSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.setValueAtTime(880.0, now + 0.12); // A5

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880.0, now);
    osc2.frequency.setValueAtTime(1174.66, now + 0.12); // D6

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.4);
    osc2.stop(now + 0.4);
  } catch {
    // Silent fallback
  }
}

/**
 * Gate access denied buzzer
 */
export function playGateDeniedSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now); // A3 low alert
    osc.frequency.setValueAtTime(164.81, now + 0.15); // E3

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  } catch {
    // Silent fallback
  }
}

/**
 * Smartphone SMS Message Received notification chime (Modern tri-tone chime)
 */
export function playSMSAlertSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 3 harmonic notes in ascending melody (E5 -> G#5 -> B5 -> E6)
    const notes = [
      { freq: 659.25, time: 0.0, dur: 0.12 }, // E5
      { freq: 830.61, time: 0.1, dur: 0.12 }, // G#5
      { freq: 987.77, time: 0.2, dur: 0.12 }, // B5
      { freq: 1318.51, time: 0.3, dur: 0.35 }, // E6
    ];

    notes.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.22, now + time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + dur);
    });
  } catch {
    // Silent fallback
  }
}
// Alarm State Management
let isMutedState = false;
try {
  const saved = localStorage.getItem('smartpark_alarm_muted');
  if (saved !== null) {
    isMutedState = JSON.parse(saved);
  }
} catch {}

const muteListeners = new Set<(muted: boolean) => void>();

export function isAlarmMuted(): boolean {
  return isMutedState;
}

export function setAlarmMuted(muted: boolean) {
  isMutedState = muted;
  try {
    localStorage.setItem('smartpark_alarm_muted', JSON.stringify(muted));
  } catch {}
  muteListeners.forEach((fn) => fn(muted));
}

export function toggleAlarmMuted(): boolean {
  setAlarmMuted(!isMutedState);
  return isMutedState;
}

export function subscribeAlarmMute(fn: (muted: boolean) => void): () => void {
  muteListeners.add(fn);
  return () => muteListeners.delete(fn);
}

/**
 * 5-Minute Parking Expiry Warning Alert Sound (Urgent multi-frequency attention alert)
 */
export function playFiveMinuteWarningSound(force = false) {
  if (isMutedState && !force) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Three rapid attention-grabbing high beeps
    const beeps = [
      { start: 0.0, end: 0.12, freq1: 1050, freq2: 1350 },
      { start: 0.18, end: 0.30, freq1: 1050, freq2: 1350 },
      { start: 0.36, end: 0.55, freq1: 1350, freq2: 1650 },
    ];

    beeps.forEach(({ start, end, freq1, freq2 }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq1, now + start);
      osc.frequency.linearRampToValueAtTime(freq2, now + end);

      gain.gain.setValueAtTime(0.3, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + end);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + start);
      osc.stop(now + end);
    });
  } catch {
    // Silent fallback
  }
}

/**
 * Continuous / Pulsing Alarm Sound (repeats every interval until stopped or muted)
 */
let alarmIntervalId: number | null = null;

export function startContinuousAlarm() {
  if (alarmIntervalId !== null) return;
  // Fire immediately
  playFiveMinuteWarningSound();
  alarmIntervalId = window.setInterval(() => {
    if (!isMutedState) {
      playFiveMinuteWarningSound();
    }
  }, 4500);
}

export function stopContinuousAlarm() {
  if (alarmIntervalId !== null) {
    clearInterval(alarmIntervalId);
    alarmIntervalId = null;
  }
}

/**
 * 10-Minute / 5-Minute Warning Sound alias for backwards compatibility
 */
export const playTenMinuteWarningSound = playFiveMinuteWarningSound;

/**
 * High-satisfaction Payment / Penalty cleared confirmation chime
 */
export function playFinePaidSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const chords = [
      { freq: 523.25, time: 0.0, dur: 0.15 }, // C5
      { freq: 659.25, time: 0.08, dur: 0.15 }, // E5
      { freq: 783.99, time: 0.16, dur: 0.18 }, // G5
      { freq: 1046.5, time: 0.24, dur: 0.45 }, // C6
    ];

    chords.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.2, now + time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + dur);
    });
  } catch {
    // Silent fallback
  }
}

