/** 멍석 위에 놓이거나 뜬 가락 넷과, 표 안에 나란히 세운 작은 가락 넷이다. */
import type { JSX } from "react";

import type { Placed } from "@/lib/yut/flight";
import { MAT } from "@/lib/yut/poses";
import type { Sticks } from "@/lib/yut/throw";

import { Mat, Stick, StickShadow } from "./Mat";

const RISE = 30;
const GROW = 0.32;

const n = (value: number): number => Math.round(value * 100) / 100;

/** 그려진 가락의 면이 곧 결과다. 결과 글은 이 그림과 같은 값을 읽는다. */
export function PlacedSticks({ places, marked }: { places: readonly Placed[]; marked: boolean }): JSX.Element {
  return (
    <>
      {places.map(({ x, y, angle, lift }, index) => (
        <g key={index} transform={`translate(${n(x + 3 + lift * 12)} ${n(y + 4 + lift * 16)}) rotate(${n(angle)})`} opacity={n(0.32 - lift * 0.16)}>
          <StickShadow />
        </g>
      ))}
      {places.map(({ x, y, angle, lift, girth, belly }, index) => {
        const scale = 1 + lift * GROW;
        return (
          <g key={index} data-yut-stick="" transform={`translate(${n(x)} ${n(y - lift * RISE)}) rotate(${n(angle)}) scale(${n(scale)} ${n(scale * girth)})`}>
            <Stick belly={belly} marked={marked && index === 0} />
          </g>
        );
      })}
    </>
  );
}

export function MatScene({ places, marked, className }: { places: readonly Placed[]; marked: boolean; className?: string }): JSX.Element {
  return (
    <svg viewBox={`0 0 ${MAT.width} ${MAT.height}`} aria-hidden="true" focusable="false" data-ux-key="ux.yut.01.mat" className={className}>
      <Mat {...MAT} id="yut-mat" />
      <PlacedSticks places={places} marked={marked} />
    </svg>
  );
}

const SLOT = 36;

export function SmallSticks({ up, className }: { up: Sticks; className: string }): JSX.Element {
  return (
    <svg viewBox={`0 0 ${SLOT * 4} 126`} aria-hidden="true" focusable="false" className={className}>
      {up.map((belly, index) => (
        <g key={index} transform={`translate(${SLOT * (index + 0.5)} 63) rotate(-90)`}>
          <Stick belly={belly} />
        </g>
      ))}
    </svg>
  );
}
