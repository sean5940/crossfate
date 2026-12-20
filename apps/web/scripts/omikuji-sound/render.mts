/**
 * 뽑기 화면의 효과음 두 개를 합성하는 개발 스크립트다 (ADR-0042 2.7·6절).
 *
 * 외부 음원 없이 시드 고정 난수(`createSeededRandom`)의 잡음과 감쇠 포락선으로 16비트 모노 22050Hz PCM WAV 를 만든다.
 * 같은 시드면 같은 바이트가 나온다. 결과 파일은 저장소에 두고 빌드는 이 스크립트를 부르지 않는다.
 * - shake: 산가지가 부딪는 마른 소리. 짧은 잡음 펄스 네 개와 그 사이 틈.
 * - open: 종이를 펴는 소리. 낮은 쪽만 남긴 잡음이 천천히 올라왔다가 느리게 사라진다.
 *
 * `corepack pnpm --filter @crossfate/web omikuji:sounds [-- --out <폴더>]` 로 돌린다. 기본 출력은 `public/omikuji/sound/` 이다.
 * node 가 타입만 지우고 돌리므로 상대 import 에 `.ts` 를 붙인다. `random.ts` 가 끌어오는 `@/` 별칭과 확장자 없는 import 는
 * package.json 스크립트가 `--import` 로 거는 `scripts/ops/alias-hook.mjs` 가 푼다.
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { OMIKUJI_SOUND_MAX_MS, type SoundCue } from "../../components/omikuji/sound.ts";
import type { RandomSource } from "../../server/omikuji/random.ts";
import { createSeededRandom } from "../../test-support/seeded-random.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";

export const OMIKUJI_SOUND_SAMPLE_RATE = 22050;

const DEFAULT_SEED = 20261119;
/** 가장 큰 샘플의 크기다. 1 에 붙이면 기기 스피커에서 찢어지게 들린다. */
const PEAK = 0.8;
const DURATION_S: Record<SoundCue, number> = { shake: 0.32, open: 0.7 };

/** -1 이상 1 미만의 잡음 값을 낸다. */
function noise(random: RandomSource): number {
  return (random() / 2 ** 32) * 2 - 1;
}

/** 펄스 네 개가 시작하는 시각(초)이다. 앞 두 번은 가깝고 뒤 두 번은 조금 벌어져 손으로 흔든 박자처럼 들린다. */
const SHAKE_PULSE_STARTS_S = [0, 0.075, 0.16, 0.235];

function shakeSamples(random: RandomSource, length: number): Float64Array {
  const out = new Float64Array(length);
  for (const start of SHAKE_PULSE_STARTS_S) {
    // 펄스마다 길이 25~40ms, 세기, 나무가 울리는 높이를 조금씩 달리한다.
    const pulseLength = Math.round((0.025 + 0.015 * (random() / 2 ** 32)) * OMIKUJI_SOUND_SAMPLE_RATE);
    const gain = 0.6 + 0.4 * (random() / 2 ** 32);
    const knockHz = 1800 + 600 * (random() / 2 ** 32);
    const first = Math.round(start * OMIKUJI_SOUND_SAMPLE_RATE);
    let previous = 0;
    for (let i = 0; i < pulseLength && first + i < length; i += 1) {
      const t = i / OMIKUJI_SOUND_SAMPLE_RATE;
      const raw = noise(random);
      // 앞 샘플과의 차이만 남겨 낮은 소리를 덜어 낸다. 마른 소리가 된다.
      const dry = raw - previous;
      previous = raw;
      const knock = 0.5 * Math.sin(2 * Math.PI * knockHz * t) * Math.exp(-t / 0.006);
      out[first + i] = gain * (dry * Math.exp(-t / 0.008) + knock);
    }
  }
  return out;
}

function openSamples(random: RandomSource, length: number): Float64Array {
  const out = new Float64Array(length);
  const attackS = 0.08;
  const fadeS = 0.02;
  const endS = length / OMIKUJI_SOUND_SAMPLE_RATE;
  let low = 0;
  for (let i = 0; i < length; i += 1) {
    const t = i / OMIKUJI_SOUND_SAMPLE_RATE;
    // 한 극 낮은 통과로 높은 쪽을 덜어 종이가 스치는 부드러운 소리로 만든다.
    low += 0.25 * (noise(random) - low);
    const envelope = t < attackS ? t / attackS : Math.exp(-(t - attackS) / 0.25);
    // 종이가 펴지며 바스락거리는 느낌으로 진폭을 조금 흔든다. 끝 20ms 는 0 으로 줄여 딸깍 소리를 막는다.
    const wobble = 1 + 0.2 * Math.sin(2 * Math.PI * 11 * t);
    const tail = Math.min(1, (endS - t) / fadeS);
    out[i] = low * envelope * wobble * tail;
  }
  return out;
}

/** 가장 큰 샘플이 `PEAK` 가 되게 키운 뒤 16비트 정수로 바꿔 WAV 머리 44바이트를 붙인다. */
function encodeWav(samples: Float64Array): Uint8Array {
  const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  const scale = peak === 0 ? 0 : PEAK / peak;
  const dataBytes = samples.length * 2;
  const bytes = new Uint8Array(44 + dataBytes);
  const view = new DataView(bytes.buffer);
  const ascii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };
  ascii(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  ascii(8, "WAVE");
  ascii(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // 모노
  view.setUint32(24, OMIKUJI_SOUND_SAMPLE_RATE, true);
  view.setUint32(28, OMIKUJI_SOUND_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, "data");
  view.setUint32(40, dataBytes, true);
  samples.forEach((value, i) => view.setInt16(44 + i * 2, Math.round(value * scale * 32767), true));
  return bytes;
}

/** 소리 하나의 WAV 바이트다. 같은 시드면 같은 바이트다. */
export function synthesizeCue(cue: SoundCue, seed: number = DEFAULT_SEED): Uint8Array {
  const random = createSeededRandom(seed);
  const length = Math.round(DURATION_S[cue] * OMIKUJI_SOUND_SAMPLE_RATE);
  return encodeWav(cue === "shake" ? shakeSamples(random, length) : openSamples(random, length));
}

const USAGE = "사용: corepack pnpm --filter @crossfate/web omikuji:sounds [-- --out <폴더>]";
const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));

export async function main(argv: string[]): Promise<OpsResult> {
  let out: string;
  try {
    // pnpm 은 `omikuji:sounds -- --out <폴더>` 의 `--` 를 그대로 넘긴다.
    const args = argv[0] === "--" ? argv.slice(1) : argv;
    const { values } = parseArgs({ args, options: { out: { type: "string" } }, strict: true });
    out = path.resolve(values.out ?? path.join(WEB_ROOT, "public/omikuji/sound"));
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }

  await mkdir(out, { recursive: true });
  const lines: string[] = [];
  for (const cue of ["shake", "open"] as const) {
    const bytes = synthesizeCue(cue);
    const ms = ((bytes.length - 44) / 2 / OMIKUJI_SOUND_SAMPLE_RATE) * 1000;
    if (ms > OMIKUJI_SOUND_MAX_MS[cue]) {
      return { exitCode: 1, lines: [`${cue}.wav 가 ${ms.toFixed(1)}ms 로 상한 ${OMIKUJI_SOUND_MAX_MS[cue]}ms 를 넘어 쓰지 않았다.`] };
    }
    await writeFile(path.join(out, `${cue}.wav`), bytes);
    lines.push(`${cue}.wav ${ms.toFixed(1)}ms ${bytes.length}바이트`);
  }
  lines.push(`두 파일을 ${out} 에 썼다.`);
  return { exitCode: 0, lines };
}

runAsEntry(import.meta.url, main);
