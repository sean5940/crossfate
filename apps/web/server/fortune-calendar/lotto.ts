/**
 * 로또 번호 생성이다 (ADR-0005 6절 `lotto.ts`).
 * 보안 난수가 아니고 결제 판정에 쓰지 않는다. 씨앗 문자열은 `<LOTTO_SEED_PREFIX>|<matchId>|<week>` 다.
 * 씨앗 문자열을 xmur3 로 접어 32비트 상태 넷을 얻고 sfc32 에 넣는다. 정수 연산뿐이라 어느 런타임에서도 같은 줄이 나온다.
 */

import type { WeekKey } from "./kst-period";

/** 오름차순 여섯 수 */
export type LottoLine = readonly [number, number, number, number, number, number];

export const LOTTO_SEED_PREFIX = "fortune-calendar/lotto/v1";

const LINE_COUNT = 5;
const NUMBER_COUNT = 45;
const NUMBERS_PER_LINE = 6;

/** 같은 줄을 버리고 다시 뽑는 횟수까지 합친 시도 상한이다. 8백만 가지가 넘는 조합이라 정상 경로에서는 닿지 않는다. */
const MAX_ATTEMPTS = 200;

/** 문자열을 32비트 정수 상태를 차례로 내는 함수로 접는다 */
function xmur3(text: string): () => number {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

/** 상태 넷에서 [0, 1) 난수를 차례로 내는 함수다 */
function sfc32(a0: number, b0: number, c0: number, d0: number): () => number {
  let a = a0;
  let b = b0;
  let c = c0;
  let d = d0;
  return () => {
    const t0 = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    const t = (t0 + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}

/** 1~45 에서 부분 Fisher–Yates 로 여섯 수를 뽑아 오름차순으로 적는다 */
function drawOneLine(nextRandom: () => number): LottoLine {
  const pool = Array.from({ length: NUMBER_COUNT }, (_, index) => index + 1);
  for (let i = 0; i < NUMBERS_PER_LINE; i += 1) {
    const j = i + Math.floor(nextRandom() * (NUMBER_COUNT - i));
    const picked = pool[j] ?? 0;
    pool[j] = pool[i] ?? 0;
    pool[i] = picked;
  }
  return pool.slice(0, NUMBERS_PER_LINE).sort((x, y) => x - y) as unknown as LottoLine;
}

/**
 * 난수열 하나에서 서로 다른 다섯 줄을 뽑는다. 앞서 나온 줄과 같으면 그 줄을 버리고 같은 난수열에서 다시 뽑는다.
 * 시도 상한을 넘기면 던진다.
 */
export function drawLottoLines(nextRandom: () => number): readonly LottoLine[] {
  const lines: LottoLine[] = [];
  const seen = new Set<string>();
  for (let attempt = 0; attempt < MAX_ATTEMPTS && lines.length < LINE_COUNT; attempt += 1) {
    const line = drawOneLine(nextRandom);
    const key = line.join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(line);
  }
  if (lines.length < LINE_COUNT) throw new Error(`로또 줄을 ${MAX_ATTEMPTS}번 안에 ${LINE_COUNT}줄 뽑지 못했다`);
  return lines;
}

/** 다섯 줄이고 서로 다르다. */
export function lottoLines(matchId: string, week: WeekKey): readonly LottoLine[] {
  const seed = xmur3(`${LOTTO_SEED_PREFIX}|${matchId}|${week}`);
  return drawLottoLines(sfc32(seed(), seed(), seed(), seed()));
}

/** '3 · 11 · 19 · 24 · 32 · 41' */
export function formatLottoLine(line: LottoLine): string {
  return line.join(" · ");
}
