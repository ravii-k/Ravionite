// Two answering phrases over a quiet D–A drone. Each slot is an eighth note.
const PHRASE = [
  0, null, 7, 9, 14, null, 12, null, 7, null, null, 4, 2, null, null, null,
  7, null, 12, null, 14, 16, 14, null, 9, null, 7, 4, 0, null, null, null,
];
const STEP_SECONDS = 0.38;

function pluck(ctx, output, pitch, time) {
  const hz = 146.83 * 2 ** (pitch / 12);
  // The upper partial dies away first, like the attack on a plucked string.
  for (const [ratio, level, tail] of [[1, 0.15, 0.95], [2, 0.045, 0.36], [3, 0.028, 0.16]]) {
    const string = ctx.createOscillator();
    const envelope = ctx.createGain();
    string.frequency.value = hz * ratio;
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(level, time + 0.009);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + tail);
    string.connect(envelope).connect(output);
    string.onended = () => {
      string.disconnect();
      envelope.disconnect();
    };
    string.start(time);
    string.stop(time + tail);
  }
}

function startMusic(ctx) {
  const output = ctx.createGain();
  output.gain.setValueAtTime(0, ctx.currentTime);
  output.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 0.18);
  output.connect(ctx.destination);

  const drones = [73.42, 110].map((hz, index) => {
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = index ? 0.019 : 0.038;
    tone.frequency.value = hz;
    tone.connect(gain).connect(output);
    tone.start();
    return tone;
  });

  let step = 0;
  let next = ctx.currentTime + 0.03;
  function schedule() {
    // Drop elapsed beats after a long scheduling stall.
    if (next < ctx.currentTime) next = ctx.currentTime + 0.02;
    while (next < ctx.currentTime + 0.22) {
      const pitch = PHRASE[step];
      if (pitch !== null) pluck(ctx, output, pitch, next);
      step = (step + 1) % PHRASE.length;
      next += STEP_SECONDS;
    }
  }
  schedule();
  const timer = window.setInterval(schedule, 100);
  return () => {
    window.clearInterval(timer);
    output.disconnect();
    for (const tone of drones) {
      tone.stop();
      tone.disconnect();
    }
  };
}

export function setupSound(button) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const label = button.querySelector('.sound-label');
  let ctx;
  let enabled = false;
  let version = 0;
  let watchdog;
  let stopMusic;

  function display(text) {
    label.textContent = text;
    button.setAttribute('aria-pressed', String(enabled));
  }

  display(Audio ? 'Sound off' : 'Sound unavailable');
  if (!Audio) {
    button.disabled = true;
    return;
  }

  function silence() {
    stopMusic?.();
    stopMusic = undefined;
    ctx?.suspend().catch(() => {});
  }

  async function sync() {
    const request = ++version;
    window.clearTimeout(watchdog);
    if (!enabled || document.hidden) {
      silence();
      return;
    }

    function blocked() {
      if (request !== version) return;
      ++version;
      window.clearTimeout(watchdog);
      enabled = false;
      silence();
      display('Sound blocked · retry');
    }

    try {
      ctx ??= new Audio();
      // Some browsers leave resume() pending until they allow playback.
      watchdog = window.setTimeout(blocked, 2500);
      await ctx.resume();
      if (request !== version) return;
      window.clearTimeout(watchdog);
      stopMusic ??= startMusic(ctx);
    } catch {
      blocked();
    }
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    display(enabled ? 'Sound on' : 'Sound off');
    sync();
  });
  document.addEventListener('visibilitychange', sync);
}
