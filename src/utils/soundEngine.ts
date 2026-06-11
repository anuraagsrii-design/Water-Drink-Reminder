/**
 * Synthesizes and plays water reminder alarm alerts using the Web Audio API.
 * This avoids large media asset file sizes while remaining 100% customizable on-device.
 */
export function playAlertSound(type: 'chime' | 'wave' | 'beep' | 'gong', volume: number = 0.3) {
  try {
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) return;
    const ctx = new AudioCtxClass();
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);

    const now = ctx.currentTime;

    switch (type) {
      case 'chime': {
        // Double crystal chime - high frequencies decaying
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        const gain2 = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1100, now);
        gain1.gain.setValueAtTime(volume * 0.6, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1400, now + 0.08);
        gain2.gain.setValueAtTime(volume * 0.4, now + 0.08);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.6);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.7);
        break;
      }
      case 'wave': {
        // Fluid sound simulated with narrow filtering band and sliding frequency
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const waveGain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        // Frequency sweep mimicking fluid wave pitch sliding up
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.6);
        osc.frequency.exponentialRampToValueAtTime(160, now + 1.2);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, now);
        filter.frequency.linearRampToValueAtTime(800, now + 0.6);

        waveGain.gain.setValueAtTime(volume * 0.1, now);
        waveGain.gain.linearRampToValueAtTime(volume * 0.8, now + 0.5);
        waveGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(filter);
        filter.connect(waveGain);
        waveGain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 1.2);
        break;
      }
      case 'beep': {
        // Digital prompt chirp
        const osc = ctx.createOscillator();
        const gainNode2 = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(950, now);
        osc.frequency.setValueAtTime(1250, now + 0.08);

        gainNode2.gain.setValueAtTime(volume * 0.5, now);
        gainNode2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gainNode2);
        gainNode2.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
        break;
      }
      case 'gong': {
        // Deep resonating zen gong bell sound
        const osc = ctx.createOscillator();
        const resonantOsc = ctx.createOscillator();
        const gNode = ctx.createGain();
        const rNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now); // Deep bowl sustain
        gNode.gain.setValueAtTime(volume * 0.7, now);
        gNode.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

        resonantOsc.type = 'triangle';
        resonantOsc.frequency.setValueAtTime(184, now); // Inter-beating warmth
        rNode.gain.setValueAtTime(volume * 0.25, now);
        rNode.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

        osc.connect(gNode);
        gNode.connect(ctx.destination);

        resonantOsc.connect(rNode);
        rNode.connect(ctx.destination);

        osc.start(now);
        resonantOsc.start(now);

        osc.stop(now + 1.6);
        resonantOsc.stop(now + 1.6);
        break;
      }
    }
  } catch (error) {
    console.warn("Audio Context playback failed during selection: ", error);
  }
}

/**
 * Triggers vibration on the device, adjusting strength using vibration pulse duration.
 */
export function triggerVibrationFeedback(strength: number) {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return;
  if (strength <= 0) return;

  // Map strength (0-100) to single brief pulse duration (10–180ms)
  const duration = Math.max(10, Math.round((strength / 100) * 180));
  navigator.vibrate(duration);
}

/**
 * Returns a vibration pattern array [vibrate, pause, vibrate] based on strength
 */
export function getAlarmVibrationPattern(strength: number): number[] {
  if (strength <= 0) return [0];
  const active = Math.max(15, Math.round((strength / 100) * 250));
  const pause = Math.max(40, Math.round((100 - strength) * 3 + 80));
  return [active, pause, active];
}
