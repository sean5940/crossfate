/**
 * 종소리 파형을 WAV 로 뜨고 귀 대신 숫자로 잰다.
 * `node --experimental-strip-types scripts/bell-art/measure-sound.ts <WAV 를 둘 폴더>`
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { BELL_PARTIALS, renderBell } from "../../lib/bell/sound-synth.ts";

const RATE = 44100;
const dir = process.argv[2] ?? ".";

/** 한 높이의 세기를 창 하나에서 잰다(괴르첼). */
function level(x: Float32Array, from: number, seconds: number, hz: number): number {
  const a = Math.round(from * RATE), n = Math.min(x.length - a, Math.round(seconds * RATE));
  let re = 0, im = 0;
  for (let i = 0; i < n; i += 1) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n), t = (2 * Math.PI * hz * i) / RATE, v = (x[a + i] ?? 0) * w;
    re += v * Math.cos(t);
    im -= v * Math.sin(t);
  }
  return (4 * Math.hypot(re, im)) / n;
}
const db = (v: number) => (20 * Math.log10(Math.max(v, 1e-9))).toFixed(1);

function wav(x: Float32Array): Buffer {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
}

/** 두 짝의 소리 크기가 오르내리는 골 사이의 시간(초) */
function beat(x: Float32Array, hz: number, until: number, window: number): number[] {
  const env: number[] = [];
  const hop = window / 16;
  for (let t = 0; t + window < until; t += hop) env.push(level(x, t, window, hz));
  const dips: number[] = [];
  for (let i = 1; i < env.length - 1; i += 1) if ((env[i] ?? 0) < (env[i - 1] ?? 0) && (env[i] ?? 0) <= (env[i + 1] ?? 0)) dips.push(i * hop);
  return dips.slice(1).map((d, i) => Number((d - (dips[i] ?? 0)).toFixed(2)));
}

const started = performance.now();
const x = renderBell(RATE);
console.log(`만드는 데 ${(performance.now() - started).toFixed(0)}ms, 길이 ${(x.length / RATE).toFixed(1)}초`);
await mkdir(dir, { recursive: true });
await writeFile(path.join(dir, "bell-strike.wav"), wav(x));
console.log("가장 큰 값", Math.max(...x.reduce((m, v) => [Math.max(m[0] ?? 0, Math.abs(v))], [0])).toFixed(3));
let peakAt = 0;
x.forEach((v, i) => { if (Math.abs(v) > Math.abs(x[peakAt] ?? 0)) peakAt = i; });
console.log(`가장 큰 때 ${((peakAt / RATE) * 1000).toFixed(1)}ms`);
console.log("부분음 세기(dB, 친 뒤 0.1~1.1초):", BELL_PARTIALS.map(([hz]) => `${hz}:${db(level(x, 0.1, 1, hz))}`).join("  "));
console.log("64Hz 골 사이(초)", beat(x, 64.24, 13, 0.6), "이론", (1 / (64.42 - 64.07)).toFixed(2));
console.log("282Hz 골 사이(초)", beat(x, 282.27, 9, 0.4), "이론", (1 / (282.61 - 281.93)).toFixed(2));
const rms = (from: number, to: number, high: boolean) => {
  let sum = 0, prev = 0, hp = 0, hp2 = 0, prev2 = 0;
  const k = Math.exp((-2 * Math.PI * 300) / RATE);
  for (let i = Math.max(0, Math.round((from - 0.2) * RATE)); i < to * RATE; i += 1) {
    const v = x[i] ?? 0;
    hp = k * (hp + v - prev); prev = v;
    hp2 = k * (hp2 + hp - prev2); prev2 = hp;
    if (i >= from * RATE) sum += (high ? hp2 : v) ** 2;
  }
  return Math.sqrt(sum / ((to - from) * RATE));
};
for (const t of [0, 0.5, 1, 2, 4, 6, 8, 12, 16]) console.log(`${t}초  전체 ${db(rms(t, t + 0.4, false))}dB  작은 스피커(300Hz 위) ${db(rms(t, t + 0.4, true))}dB`);
