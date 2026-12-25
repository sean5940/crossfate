/** 이름 카드의 그림을 SVG 글로 쓰는 작은 도구다. 서버·브라우저·굽는 스크립트가 함께 쓰는 순수 모듈이다. */
import { KR_TOKENS, type KrColorToken } from "@/lib/design/kr-tokens";

export const INK = KR_TOKENS.light;

/** 세로 카드(4:5)다. */
export const CARD = { width: 1080, height: 1350 } as const;

export type Point = readonly [number, number];

/** 정수로 고정한다. 서버와 브라우저의 소수점이 달라 그림이 어긋나지 않게 한다. */
const n = (value: number): string => String(Math.round(value));

/** 씨앗이 같으면 늘 같은 차례로 나온다. 같은 카드는 언제 그려도 같은 그림이다. */
export function dice(seed: number): (low: number, high: number) => number {
  let state = (seed * 2654435761) >>> 0;
  return (low, high) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return low + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (high - low);
  };
}

export function loop(points: readonly Point[]): string {
  return `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
}

export function line(points: readonly Point[]): string {
  return `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`;
}

export function path(d: string, look: string): string {
  return `<path d="${d}" ${look}/>`;
}

export function fill(d: string, color: KrColorToken, more = ""): string {
  return path(d, `fill="${INK[color]}"${more === "" ? "" : ` ${more}`}`);
}

export function stroke(d: string, color: KrColorToken, width: number, more = ""): string {
  return path(d, `fill="none" stroke="${INK[color]}" stroke-width="${width}"${more === "" ? "" : ` ${more}`}`);
}

export function group(transform: string, body: string): string {
  return `<g transform="${transform}">${body}</g>`;
}

/** 한 변이 1000 인 글자 윤곽선을 왼쪽 위 (x, y) 에 한 변 size 로 놓는다. */
export function glyphAt(x: number, y: number, size: number): string {
  return `translate(${n(x)} ${n(y)}) scale(${(size / 1000).toFixed(3)})`;
}

/** 고르지 않은 모시 올이다. 화면의 `KrWeave` 와 같은 결을 카드 크기로 키웠다. */
export function weave(id: string, color: KrColorToken, opacity: number, area: string): string {
  const threads = [1, 5, 11, 15, 21, 27, 31, 38];
  const lines = threads.map((at, i) => `M${at} 0V42M0 ${at}H42${i === 7 ? `M${at + 1} 0V42M0 ${at + 1}H42` : ""}`).join("");
  return (
    `<pattern id="${id}" width="42" height="42" patternUnits="userSpaceOnUse"><path d="${lines}" stroke="${INK[color]}" stroke-width="1.4"/></pattern>` +
    `<path d="${area}" fill="url(#${id})" opacity="${opacity}"/>`
  );
}
