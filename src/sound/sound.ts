export type Sound =
  | 'strike'
  | 'space'
  | 'back'
  | 'return'
  | 'bell'
  | 'click'
  | 'shift'
  | 'feed'
  | 'jam';

const voice = {
  ring: 2350,
  thud: 165,
  click: 3100,
  ringLevel: 0.1,
  thudLevel: 0.75,
  clickLevel: 0.9,
  decay: 0.07,
  bell: 2093,
};

let context: AudioContext | undefined;
let output: AudioNode | undefined;
let noise: AudioBuffer | undefined;

function connect() {
  if (typeof AudioContext === 'undefined') return;
  if (!context) {
    context = new AudioContext();
    const limiter = context.createDynamicsCompressor();
    limiter.connect(context.destination);
    output = limiter;

    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let index = 0; index < samples.length; index++) {
      samples[index] = Math.random() * 2 - 1;
    }
  }
  if (context.state === 'suspended') void context.resume();
  return { context, output: output!, noise: noise! };
}

type Audio = NonNullable<ReturnType<typeof connect>>;

function envelope(audio: Audio, at: number, level: number, decay: number) {
  const gain = audio.context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(Math.max(level, 0.0002), at + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  gain.connect(audio.output);
  return gain;
}

function playNoise(
  audio: Audio,
  at: number,
  frequency: number,
  q: number,
  level: number,
  decay: number,
) {
  const source = audio.context.createBufferSource();
  source.buffer = audio.noise;
  const filter = audio.context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = q;
  source.connect(filter).connect(envelope(audio, at, level, decay));
  source.start(at, Math.random() * 0.5, decay + 0.02);
}

function playTone(
  audio: Audio,
  at: number,
  type: OscillatorType,
  frequency: number,
  level: number,
  decay: number,
  endFrequency = frequency,
) {
  const tone = audio.context.createOscillator();
  tone.type = type;
  tone.frequency.setValueAtTime(frequency, at);
  tone.frequency.exponentialRampToValueAtTime(endFrequency, at + decay);
  tone.connect(envelope(audio, at, level, decay));
  tone.start(at);
  tone.stop(at + decay + 0.02);
}

const vary = (value: number, amount: number) =>
  value * (1 + (Math.random() - 0.5) * amount);

function strike(audio: Audio, at: number) {
  const click = vary(voice.click, 0.2);
  playNoise(audio, at, click, 1.2, voice.clickLevel, voice.decay);
  playTone(
    audio,
    at,
    'sine',
    vary(voice.thud, 0.12),
    voice.thudLevel,
    voice.decay * 1.6,
    voice.thud * 0.6,
  );
  const ring = vary(voice.ring, 0.06);
  playTone(audio, at, 'triangle', ring, voice.ringLevel, voice.decay);
  playNoise(audio, at + 0.045, click * 0.5, 2, voice.clickLevel * 0.25, 0.025);
}

function carriage(audio: Audio, at: number) {
  for (let tooth = 0; tooth < 12; tooth++) {
    const time = at + 0.02 + tooth * 0.022;
    playNoise(audio, time, vary(2600, 0.2), 4, 0.22, 0.014);
  }
  playNoise(audio, at, 500, 0.6, 0.12, 0.3);
  playNoise(audio, at + 0.3, 1300, 1, 0.6, 0.07);
  playTone(audio, at + 0.3, 'sine', 120, 0.6, 0.1, 70);
}

export function playSound(sound: Sound) {
  const audio = connect();
  if (!audio) return;
  const at = audio.context.currentTime;

  switch (sound) {
    case 'strike':
      strike(audio, at);
      break;
    case 'space':
      playNoise(audio, at, voice.click * 0.35, 1, 0.4, 0.05);
      playTone(audio, at, 'sine', voice.thud * 0.8, 0.35, 0.08, 60);
      break;
    case 'click':
      playNoise(audio, at, vary(2400, 0.2), 5, 0.4, 0.02);
      playNoise(audio, at + 0.03, 1500, 4, 0.25, 0.02);
      break;
    case 'shift':
      playTone(audio, at, 'sine', 130, 0.45, 0.07, 80);
      playNoise(audio, at, 900, 1, 0.2, 0.04);
      break;
    case 'feed':
      for (let tooth = 0; tooth < 9; tooth++) {
        playNoise(audio, at + tooth * 0.035, vary(2200, 0.2), 5, 0.2, 0.016);
      }
      playNoise(audio, at, 3800, 0.5, 0.06, 0.34);
      break;
    case 'back':
      playNoise(audio, at, voice.click * 0.6, 3, 0.35, 0.025);
      break;
    case 'jam':
      strike(audio, at);
      playNoise(audio, at + 0.03, 1800, 3, 0.7, 0.05);
      playNoise(audio, at + 0.07, 2900, 6, 0.4, 0.03);
      playTone(audio, at + 0.03, 'triangle', 1480, 0.12, 0.12);
      break;
    case 'return':
      carriage(audio, at);
      break;
    case 'bell':
      playTone(audio, at, 'sine', voice.bell, 0.22, 0.9);
      playTone(audio, at, 'sine', voice.bell * 2.76, 0.08, 0.4);
      break;
  }
}
