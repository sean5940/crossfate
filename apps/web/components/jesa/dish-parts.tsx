/**
 * 상에 놓는 그릇과 음식의 그림 조각이다. 위에서 내려다본 모양이고 네 상이 같은 그릇을 쓴다.
 * 좌표는 모두 소수 첫째 자리에서 끊는다. 서버와 브라우저, 공유 그림이 같은 그림을 내야 한다.
 */
import type { JSX, ReactNode } from "react";

import type { KrColorToken } from "@/lib/design/kr-tokens";

type Tone = KrColorToken extends `kr-${infer Name}` ? Name : never;

export const c = (tone: Tone): string => `var(--kr-${tone})`;
/** 두 물감을 섞은 색이다. `share` 는 앞 색의 몫(%)이다. 공유 그림도 이 글을 읽어 색으로 바꾼다. */
export const mix = (a: Tone, share: number, b: Tone): string => `color-mix(in srgb, ${c(a)} ${share}%, ${c(b)})`;

/** 붉게 옻칠한 상판의 빛이다. 흰 글자와의 대비가 7.6:1, 노란 안내 글과는 6.0:1 이다. */
export const WOOD = `color-mix(in srgb, ${c("ottchil")} 10%, color-mix(in srgb, ${c("somok")} 38%, ${mix("chija", 20, "ink-muted")}))`;

const n = (value: number): number => Math.round(value * 10) / 10;

/** 그릇의 가운데다. 그림 칸은 100×94 이고 긴 접시만 140×94 다. */
export const MID = { x: 50, y: 44 } as const;

/** 가운데에서 `turn`(0~1) 방향으로 `far` 만큼 떨어진 자리다. */
export function around(turn: number, far: number, x: number = MID.x, y: number = MID.y): { x: number; y: number } {
  const angle = turn * 2 * Math.PI;
  return { x: n(x + far * Math.cos(angle)), y: n(y + far * Math.sin(angle)) };
}

/** 놋그릇은 밥·국·잔에, 흰 사기는 나머지에 쓴다. 한 줄 안에서 그릇만 보고도 갈린다. */
const VESSEL = {
  brass: { side: mix("chija", 62, "ink-muted"), rim: c("chija"), line: mix("chija", 55, "ink-muted"), well: c("chija-mid") },
  white: { side: c("seam"), rim: c("saemosi"), line: c("seam"), well: c("mosi") },
} as const;

export type VesselKind = keyof typeof VESSEL;

/** 굽 있는 둥근 그릇이다. 아래로 옆면이 조금 보여 바닥에서 떠 보인다. `depth` 가 클수록 깊다. */
export function Round({ r, kind = "white", depth = 5, rim = 4, well, children }: { r: number; kind?: VesselKind; depth?: number; rim?: number; well?: string; children?: ReactNode }): JSX.Element {
  const look = VESSEL[kind];
  const { x, y } = MID;
  return (
    <>
      <ellipse cx={x} cy={n(y + depth + 3)} rx={n(r * 0.98)} ry={r} fill={c("ottchil")} opacity="0.28" />
      <circle cx={x} cy={y + depth} r={r} fill={look.side} />
      <circle cx={x} cy={y} r={r} fill={look.rim} stroke={look.side} strokeWidth="0.8" />
      <circle cx={x} cy={y} r={r - rim} fill={well ?? look.well} stroke={look.line} strokeWidth="1" />
      {children}
    </>
  );
}

/** 국물이 담긴 그릇이다. 안쪽 위에 그늘을 두어 깊어 보인다. */
export function Deep({ r, kind, broth, children }: { r: number; kind?: VesselKind; broth: string; children?: ReactNode }): JSX.Element {
  const inner = r - 5;
  const { x, y } = MID;
  return (
    <Round r={r} kind={kind} depth={7} rim={3}>
      <circle cx={x} cy={y} r={inner} fill={broth} />
      <path d={`M${x - inner} ${y}A${inner} ${inner} 0 0 1 ${x + inner} ${y}A${inner} ${inner - 5} 0 0 0 ${x - inner} ${y}Z`} fill={c("ink-muted")} opacity="0.22" />
      {children}
    </Round>
  );
}

/** 한 칸을 차지하는 긴 접시다. */
export function Long({ children }: { children: ReactNode }): JSX.Element {
  const { side, rim, line, well } = VESSEL.white;
  return (
    <>
      <rect x="4" y="19" width="132" height="60" rx="26" fill={c("ottchil")} opacity="0.28" />
      <rect x="4" y="16" width="132" height="59" rx="26" fill={side} />
      <rect x="4" y="12" width="132" height="58" rx="26" fill={rim} stroke={side} strokeWidth="0.8" />
      <rect x="9" y="17" width="122" height="48" rx="21" fill={well} stroke={line} strokeWidth="1" />
      {children}
    </>
  );
}

/** 자리와 돌린 각이다. */
export interface Spot {
  x: number;
  y: number;
  turn?: number;
}

/** 같은 음식을 여러 자리에 놓는다. 뒤에 적은 것이 위에 온다. */
export function Heap({ at, children }: { at: readonly Spot[]; children: (index: number) => ReactNode }): JSX.Element {
  return (
    <>
      {at.map(({ x, y, turn = 0 }, index) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})${turn === 0 ? "" : ` rotate(${turn})`}`}>
          {children(index)}
        </g>
      ))}
    </>
  );
}

/** 가운데 하나와 둘레 여섯이다. 둥근 음식이 접시를 채우는 자리다. */
export const ring = (count: number, far: number, start = 0): Spot[] => Array.from({ length: count }, (_, i) => ({ ...around(start + i / count, far), turn: n((start + i / count) * 360) }));
