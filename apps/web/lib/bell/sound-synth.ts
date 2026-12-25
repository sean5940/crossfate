/**
 * 종소리를 셈해서 만드는 순수 모듈이다. 녹음을 쓰지 않는다.
 *
 * 부분음의 높이는 성덕대왕신종을 잰 논문 값이다(김석현 외, 한국소음진동공학회논문집 12권 7호, 2002).
 * 처음 세기는 한 실험의 한 열만 쓴다: 종 겉의 진동(김석현, 같은 논문집 13권 8호, 2003). 그래프에서 읽어 2dB 안팎의 오차가 있다.
 * 줄어드는 시간은 350Hz 아래가 자료 값이고 그 위는 「10초에서 20초 사이에 거의 사라진다」 는 관찰 안에서 정했다.
 * 그 실험에 값이 없는 600Hz 위의 부분음, 쌍 사이의 세기 차이, 타격음은 재어 둔 값이 없어 우리가 정했다.
 */

/** [높이(Hz), 짝의 높이(Hz) 또는 null, 처음 세기(dB, 2003년 진동), 60dB 줄어드는 시간(초)] */
export const BELL_PARTIALS: readonly (readonly [number, number | null, number, number])[] = [
  [64.07, 64.42, 153, 130],
  [168.52, 168.63, 160, 22],
  [189.34, 190.55, 139, 9],
  [227.99, 228.34, 136, 12],
  [281.93, 282.61, 145, 12],
  [347.27, 348.79, 144, 10],
  [353, null, 142, 13],
  [368.4, null, 143, 13],
  [418.4, null, 140, 12.5],
  [435, null, 133, 12],
  [461, 465, 136, 12],
  [473.3, null, 128, 12],
  [494, null, 127, 11.5],
  [502, 505, 147, 11.5],
  [530, null, 145, 11],
  [560.7, null, 141, 10.5],
  [567.3, null, 134, 10.5],
  [581.7, null, 140, 10],
  // 여기부터는 세기 자료가 없어 위 부분음보다 낮게 우리가 정했다.
  [640, null, 136, 7],
  [676, null, 136, 6.5],
  [694, null, 134, 6.5],
  [743, null, 133, 6],
  [766, 771, 134, 5.5],
  [837, null, 131, 5],
];

/** 가장 센 부분음(168.52Hz)의 세기다. 나머지는 이 값과의 차이로 크기를 정한다. */
const REFERENCE_DB = 160;
/** 쌍 가운데 약한 쪽의 비율. 1 이면 맥놀이의 골에서 소리가 끊기고 0 이면 맥놀이가 없다. */
const PAIR_RATIO = 0.62;
/**
 * 작은 스피커는 200Hz 아래를 거의 못 낸다. 그 위를 조금 올려 휴대폰에서도 종으로 들리게 한다.
 * 300Hz 위는 12dB 올리고 그 아래는 그대로 둔다.
 */
const SMALL_SPEAKER_LIFT_DB = 12;

export const BELL_SECONDS = 18;
export const BELL_PEAK = 0.86;
const FADE_OUT_SECONDS = 5;

/** 나무가 쇠를 때리는 순간의 소리다. [높이, 크기, 60dB 줄어드는 시간] */
const STRIKE_TONES: readonly (readonly [number, number, number])[] = [
  [984, 0.09, 1.6],
  [1187, 0.075, 1.1],
  [1543, 0.05, 0.7],
  [2110, 0.032, 0.42],
  [2890, 0.02, 0.26],
];

/** 60dB 줄어드는 시간을 지수 감쇠 상수로 바꾼다. */
const LN_1000 = Math.log(1000);

/** 사인파 하나를 더한다. 매 샘플 sin 을 부르지 않고 회전으로 이어 가 휴대폰에서도 금방 끝난다. */
function addTone(out: Float32Array, rate: number, hz: number, amp: number, decay60: number, phase: number, attack: number): void {
  const w = (2 * Math.PI * hz) / rate;
  const k = Math.exp(-LN_1000 / (decay60 * rate));
  const cw = Math.cos(w) * k, sw = Math.sin(w) * k;
  let re = amp * Math.cos(phase), im = amp * Math.sin(phase);
  const rise = Math.max(1, Math.round(attack * rate));
  for (let i = 0; i < out.length; i += 1) {
    const gain = i < rise ? i / rise : 1;
    out[i] = (out[i] ?? 0) + im * gain;
    const next = re * cw - im * sw;
    im = re * sw + im * cw;
    re = next;
  }
}

/** 부분음 하나의 크기다. */
export function partialAmplitude(hz: number, db: number): number {
  const lift = hz >= 300 ? SMALL_SPEAKER_LIFT_DB : hz > 200 ? (SMALL_SPEAKER_LIFT_DB * (hz - 200)) / 100 : 0;
  return 10 ** ((db - REFERENCE_DB + lift) / 20);
}

/** 한 번 친 종소리의 파형이다. 같은 인자면 같은 값이 나온다. */
export function renderBell(rate: number, seconds: number = BELL_SECONDS): Float32Array {
  const steps = renderBellSteps(rate, seconds);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/** `renderBell` 을 부분음 하나마다 끊어 만든다. 화면이 멈추지 않게 틈틈이 이어 부른다. */
export function* renderBellSteps(rate: number, seconds: number = BELL_SECONDS): Generator<void, Float32Array, void> {
  const out = new Float32Array(Math.round(rate * seconds));
  for (const [i, [hz, pair, db, decay]] of BELL_PARTIALS.entries()) {
    const amp = partialAmplitude(hz, db);
    // 낮은 소리는 천천히 피어난다. 쌍은 같은 위상에서 시작해 친 순간이 가장 크다.
    const attack = hz < 100 ? 0.03 : 0.004;
    const phase = (i * 2.399963) % (2 * Math.PI);
    const main = pair === null ? amp : amp / (1 + PAIR_RATIO);
    addTone(out, rate, hz, main, decay, phase, attack);
    if (pair !== null) addTone(out, rate, pair, main * PAIR_RATIO, decay, phase, attack);
    yield;
  }
  STRIKE_TONES.forEach(([hz, amp, decay], i) => addTone(out, rate, hz, amp, decay, i, 0.001));
  // 나무 끝이 닿는 둔한 소리: 낮은 쪽만 남긴 짧은 잡음
  let seed = 33, low = 0;
  const knock = Math.min(out.length, Math.round(rate * 0.09));
  for (let i = 0; i < knock; i += 1) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    low += ((seed / 2 ** 31 - 1) - low) * Math.min(1, 5000 / rate);
    out[i] = (out[i] ?? 0) + low * 0.55 * Math.exp((-i / rate) * 55) * Math.min(1, i / (rate * 0.0015));
  }
  const fade = Math.round(rate * Math.min(FADE_OUT_SECONDS, seconds / 3));
  let peak = 0;
  for (let i = 0; i < out.length; i += 1) {
    const left = out.length - 1 - i;
    if (left < fade) out[i] = (out[i] ?? 0) * Math.sin((Math.PI / 2) * (left / fade)) ** 2;
    peak = Math.max(peak, Math.abs(out[i] ?? 0));
  }
  if (peak > 0) for (let i = 0; i < out.length; i += 1) out[i] = ((out[i] ?? 0) * BELL_PEAK) / peak;
  return out;
}
