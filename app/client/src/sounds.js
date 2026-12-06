let ctx;

function context() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(audio, freq, time, duration, type = 'sine', gain = 0.07) {
  const oscillator = audio.createOscillator();
  const amp = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.value = freq;
  amp.gain.setValueAtTime(gain, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + duration);
  oscillator.connect(amp);
  amp.connect(audio.destination);
  oscillator.start(time);
  oscillator.stop(time + duration + 0.02);
}

export function unlockAudio() {
  try {
    context();
  } catch {
    // Audio is optional. Speech still works without it.
  }
}

export function playOk() {
  try {
    const audio = context();
    const time = audio.currentTime;
    tone(audio, 523, time, 0.12);
    tone(audio, 659, time + 0.09, 0.12);
    tone(audio, 784, time + 0.18, 0.18);
  } catch {
    // ignore
  }
}

export function playNo() {
  try {
    const audio = context();
    const time = audio.currentTime;
    tone(audio, 220, time, 0.14, 'triangle', 0.05);
    tone(audio, 174, time + 0.1, 0.16, 'triangle', 0.04);
  } catch {
    // ignore
  }
}

export function playTap() {
  try {
    const audio = context();
    tone(audio, 480, audio.currentTime, 0.05, 'square', 0.03);
  } catch {
    // ignore
  }
}
