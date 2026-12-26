/**
 * Zero-dependency Web Audio API grand orchestral fanfare synced to the
 * 8.8-second IntroSplash timeline (D major cinematic progression).
 */

function createHallSend(ctx, destination) {
  const input = ctx.createGain();
  const wet = ctx.createGain();
  wet.gain.value = 0.18;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1200;

  const taps = [0.055, 0.097, 0.151];
  taps.forEach((time, idx) => {
    const delay = ctx.createDelay(0.5);
    delay.delayTime.value = time;
    const fb = ctx.createGain();
    fb.gain.value = 0.2 - idx * 0.04;
    input.connect(delay);
    delay.connect(filter);
    filter.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
  });

  wet.connect(destination);
  return input;
}

function schedulePadVoice(ctx, dryOut, wetOut, freq, startTime, duration, peakGain, detuneCents = 0) {
  if (duration <= 0.05) return;
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  oscA.type = "sine";
  oscB.type = "triangle";
  oscA.frequency.setValueAtTime(freq, startTime);
  oscB.frequency.setValueAtTime(freq, startTime);
  oscA.detune.setValueAtTime(detuneCents - 3, startTime);
  oscB.detune.setValueAtTime(detuneCents + 3, startTime);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(240, startTime);
  filter.frequency.exponentialRampToValueAtTime(760, startTime + Math.min(1.8, duration * 0.48));
  filter.frequency.exponentialRampToValueAtTime(320, startTime + duration);

  const gain = ctx.createGain();
  const attack = Math.min(0.95, duration * 0.35);
  const release = Math.min(1.1, duration * 0.4);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain * 0.55, startTime + attack);
  gain.gain.setValueAtTime(peakGain * 0.55, Math.max(startTime + attack, startTime + duration - release));
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(gain);
  gain.connect(dryOut);
  gain.connect(wetOut);

  oscA.start(startTime);
  oscB.start(startTime);
  oscA.stop(startTime + duration + 0.05);
  oscB.stop(startTime + duration + 0.05);
}

function scheduleBellNote(ctx, dryOut, wetOut, freq, startTime, duration, peakGain) {
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  osc.type = "sine";
  harmonic.type = "triangle";
  osc.frequency.setValueAtTime(freq, startTime);
  harmonic.frequency.setValueAtTime(freq * 2, startTime);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.22, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain * 0.55, startTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  harmonic.connect(harmGain);
  harmGain.connect(gain);
  gain.connect(dryOut);
  gain.connect(wetOut);

  osc.start(startTime);
  harmonic.start(startTime);
  osc.stop(startTime + duration + 0.05);
  harmonic.stop(startTime + duration + 0.05);
}

function scheduleTimpaniHit(ctx, dryOut, wetOut, freq, startTime, peakGain) {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq * 1.18, startTime);
  osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.14);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain * 0.5, startTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.1);

  osc.connect(gain);
  gain.connect(dryOut);
  gain.connect(wetOut);

  osc.start(startTime);
  osc.stop(startTime + 1.15);
}

export function createIntroOrchestra(onStateChange) {
  const AudioCtx =
    typeof window !== "undefined" &&
    (window.AudioContext || window.webkitAudioContext);
  if (!AudioCtx) {
    return {
      start: () => false,
      toggleMute: () => false,
      stop: () => {},
      getStatus: () => "unsupported",
    };
  }

  let ctx = null;
  let master = null;
  let scheduled = false;
  let muted = false;
  let stopped = false;
  let status = "idle";

  const notify = (next) => {
    status = next;
    onStateChange?.(next);
  };

  const scheduleScore = (offsetSec = 0) => {
    if (!ctx || !master || scheduled) return;
    scheduled = true;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.ratio.value = 3;
    compressor.connect(master);

    const dry = ctx.createGain();
    dry.gain.value = 0.78;
    dry.connect(compressor);

    const wet = createHallSend(ctx, compressor);
    const t0 = ctx.currentTime - offsetSec;

    const addPad = (freq, start, dur, gain, detune = 0) => {
      const end = start + dur;
      if (end <= offsetSec + 0.05) return;
      const clippedStart = Math.max(start, offsetSec);
      schedulePadVoice(ctx, dry, wet, freq, t0 + clippedStart, end - clippedStart, gain, detune);
    };

    const addBell = (freq, start, dur, gain) => {
      if (start < offsetSec - 0.05) return;
      scheduleBellNote(ctx, dry, wet, freq, t0 + start, dur, gain);
    };

    const addTimpani = (freq, start, gain) => {
      if (start < offsetSec - 0.05) return;
      scheduleTimpaniHit(ctx, dry, wet, freq, t0 + start, gain);
    };

    // Movement 1 (0.0s - 2.6s): Deep cosmic string/brass swell (D2 + A2 + D3)
    addPad(73.42, 0.05, 4.7, 0.14, -4);
    addPad(110.0, 0.25, 4.5, 0.1, 4);
    addPad(146.83, 0.5, 4.3, 0.09, 0);
    addTimpani(73.42, 0.15, 0.2);

    // Movement 2 (2.6s - 4.8s): Celesta / harp arpeggio as IEEE forms
    const arp = [
      [293.66, 2.55],
      [369.99, 2.85],
      [440.0, 3.15],
      [587.33, 3.45],
      [659.25, 3.85],
      [739.99, 4.2],
      [880.0, 4.55],
    ];
    arp.forEach(([freq, at]) => addBell(freq, at, 1.45, 0.095));

    // Movement 3 (4.8s - 6.8s): Rising brass & string crescendo (G major -> A major)
    addPad(98.0, 4.75, 2.1, 0.13, -3);
    addPad(196.0, 4.8, 2.05, 0.09, 5);
    addPad(246.94, 4.9, 1.95, 0.085, -2);
    addPad(293.66, 5.0, 1.85, 0.08, 4);
    addTimpani(98.0, 4.8, 0.22);
    addTimpani(110.0, 5.8, 0.24);

    // Movement 4 (6.7s - 9.2s): Grand D-major logo reveal chord & shimmer
    addPad(73.42, 6.65, 2.75, 0.16, 0);
    addPad(146.83, 6.68, 2.72, 0.12, -5);
    addPad(220.0, 6.7, 2.7, 0.11, 5);
    addPad(293.66, 6.72, 2.68, 0.1, -3);
    addPad(369.99, 6.75, 2.65, 0.085, 4);
    addPad(440.0, 6.78, 2.62, 0.08, 0);
    addTimpani(73.42, 6.7, 0.3);
    addBell(587.33, 6.72, 2.2, 0.11);
    addBell(880.0, 6.9, 2.1, 0.08);
    addBell(1174.66, 7.15, 2.0, 0.055);
  };

  const ensureContext = () => {
    if (!ctx) {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = muted ? 0.0001 : 0.36;
      master.connect(ctx.destination);
    }
  };

  const start = async (elapsedSec = 0) => {
    if (stopped) return false;
    try {
      ensureContext();
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      if (ctx.state === "running") {
        scheduleScore(elapsedSec);
        notify(muted ? "muted" : "playing");
        return true;
      }
      notify("blocked");
      return false;
    } catch {
      notify("blocked");
      return false;
    }
  };

  const toggleMute = async (elapsedSec = 0) => {
    if (stopped) return status;
    ensureContext();
    if (ctx.state === "suspended") {
      muted = false;
      await start(elapsedSec);
      return status;
    }
    muted = !muted;
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0.0001 : 0.36, ctx.currentTime, 0.08);
    }
    notify(muted ? "muted" : "playing");
    return status;
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (master && ctx) {
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
      } catch {
        // Ignore fade errors on teardown
      }
    }
    const closingCtx = ctx;
    ctx = null;
    master = null;
    if (closingCtx) {
      window.setTimeout(() => {
        closingCtx.close().catch(() => {});
      }, 650);
    }
  };

  return {
    start,
    toggleMute,
    stop,
    getStatus: () => status,
  };
}
