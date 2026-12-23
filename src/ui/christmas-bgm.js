// 따뜻한 스윙/재즈 보이싱 기반의 조용한 크리스마스 BGM (외부 파일/저작권 의존 없음)
export function createChristmasBgm() {
  let ctx = null;
  let timer = null;
  let playing = false;
  let step = 0;

  // 따뜻한 Maj7 / m7 / 9th 재즈 코드 진행 (Fmaj7 -> Dm7 -> Gm7 -> C9 -> Fmaj7 -> D7b9 -> Gm7 -> C13)
  const CHORDS = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [146.83, 220.0, 261.63, 349.23], // Dm7
    [196.0, 233.08, 293.66, 349.23], // Gm7
    [130.81, 233.08, 293.66, 329.63], // C9
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [146.83, 207.65, 261.63, 311.13], // D7alt
    [196.0, 233.08, 293.66, 349.23], // Gm7
    [130.81, 220.0, 233.08, 329.63], // C13
  ];

  const MELODY = [
    523.25, 493.88, 440.0, 392.0,
    349.23, 392.0, 440.0, 523.25,
    587.33, 523.25, 466.16, 440.0,
    392.0, 440.0, 349.23, 329.63,
  ];

  function playWarmNote(freq, startTime, duration, gainVal, isChord = false) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = isChord ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isChord ? 620 : 950, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainVal, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function tick() {
    if (!playing || !ctx) return;
    const now = ctx.currentTime + 0.05;
    const chord = CHORDS[step % CHORDS.length];
    chord.forEach((f, i) => playWarmNote(f, now + i * 0.04, 1.45, 0.022, true));

    const m1 = MELODY[(step * 2) % MELODY.length];
    const m2 = MELODY[(step * 2 + 1) % MELODY.length];
    playWarmNote(m1, now + 0.12, 0.75, 0.032, false);
    playWarmNote(m2, now + 0.85, 0.65, 0.026, false);

    step += 1;
  }

  function start() {
    if (playing) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') void ctx.resume();
    playing = true;
    tick();
    timer = setInterval(tick, 1550);
  }

  function stop() {
    playing = false;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  return {
    toggle() {
      if (playing) stop();
      else start();
      return playing;
    },
    isPlaying: () => playing,
  };
}
