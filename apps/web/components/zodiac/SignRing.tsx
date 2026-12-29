/**
 * 열두 띠를 차례대로 고르게 앉힌 둥근 판이다. 보기 하나를 고르면 그 보기의 줄이 가운데에 이어진다.
 * 라디오와 CSS 만으로 바뀌어 스크립트 없이도 움직인다. 소반과 달리 자리의 간격이 뜻이라 30도씩 똑같이 앉힌다.
 */
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_LABEL } from "@/components/newyear/kr-ui";
import { kitAssetOfBranch, kitImageSrc } from "@/server/newyear/kit-names";

const SIZE = 400;
const CENTER = SIZE / 2;
const ANIMAL = 46;
/** 테두리, 이름, 안쪽 판, 인형, 줄이 닿는 자리의 반지름이다. 이름 고리는 세 글자가 옆으로 누워도 드는 너비다. */
export const RING_RADIUS = { rim: 197, name: 171, inner: 146, animal: 121, line: 95 } as const;

/** 두 시·네 시·여덟 시·열 시 자리는 옆으로 누운 이름의 끝이 인형 받침에 닿는다. 그 네 자리만 이름을 위아래로 비켜 놓는다. */
const NAME_SHIFT: Readonly<Partial<Record<number, readonly [x: number, y: number]>>> = { 2: [-4, -9], 4: [-4, 9], 8: [4, 9], 10: [4, -9] };

const BRANCHES = Array.from({ length: 12 }, (_, branch) => branch);

/** 가운데에서 그 띠 쪽으로 `radius` 만큼 나가 `shift` 만큼 비킨 자리다. 서버와 브라우저가 같은 글자를 내게 자릿수를 고정한다. */
export function ringPoint(branch: number, radius: number, [dx, dy]: readonly [x: number, y: number] = [0, 0]): { x: string; y: string } {
  const angle = ((branch * 30 - 90) * Math.PI) / 180;
  return { x: (CENTER + radius * Math.cos(angle) + dx).toFixed(2), y: (CENTER + radius * Math.sin(angle) + dy).toFixed(2) };
}

/** 라디오 차례마다 보이는 층이다. Tailwind 가 찾도록 이름을 다 적는다. */
const SHOWN_WHEN = [
  "hidden group-has-[[data-ring='0']:checked]/ring:block",
  "hidden group-has-[[data-ring='1']:checked]/ring:block",
  "hidden group-has-[[data-ring='2']:checked]/ring:block",
  "hidden group-has-[[data-ring='3']:checked]/ring:block",
  "hidden group-has-[[data-ring='4']:checked]/ring:block",
] as const;

/** 두 띠를 잇는 줄이다. 어느 바탕에서도 보이게 먹선을 한 겹 깐다. */
export function RingLine({ from, to, stroke, width = 4 }: { from: number; to: number; stroke: string; width?: number }): JSX.Element {
  const [a, b] = [ringPoint(from, RING_RADIUS.line), ringPoint(to, RING_RADIUS.line)];
  return (
    <g strokeLinecap="round">
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-(--kr-ottchil)" strokeWidth={width + 2} />
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={stroke} strokeWidth={width} />
    </g>
  );
}

export interface RingView {
  id: string;
  label: string;
  /** 그림이 말하는 것을 글로 적는다. */
  alt: string;
  /** 인형 아래에 그리는 줄과 표시다. */
  lines: ReactNode;
  note: ReactNode;
}

export function SignRing({
  name,
  legend,
  uxKey,
  tiles,
  views,
}: {
  /** 라디오 묶음의 이름이다. 한 쪽에 판이 둘이면 달라야 한다. */
  name: string;
  legend: string;
  uxKey: (name: string) => string;
  /** 판에 적는 짧은 띠 이름 열둘이다. */
  tiles: readonly string[];
  views: readonly RingView[];
}): JSX.Element {
  if (views.length > SHOWN_WHEN.length) throw new RangeError(`판의 보기는 ${SHOWN_WHEN.length}가지까지다`);
  return (
    <div className="group/ring mt-4 max-w-[640px]" data-ux-key={uxKey("ring")}>
      <fieldset>
        <legend className="sr-only">{legend}</legend>
        <div className="flex gap-[2px] bg-(--kr-seam-line) p-[2px]">
          {views.map(({ id, label }, index) => (
            <label
              key={id}
              className={`${KR_LABEL} relative flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-center bg-(--kr-saemosi) px-1 text-center has-checked:bg-(--kr-text) has-checked:font-bold has-checked:text-(--kr-bg) has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-text) dark:bg-(--kr-ottchil-raised) dark:has-checked:bg-(--kr-text)`}
            >
              <input type="radio" name={name} value={id} defaultChecked={index === 0} data-ring={index} data-ux-key={uxKey(`ring_${id}`)} className="absolute inset-0 cursor-pointer opacity-0" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="relative mx-auto mt-4 aspect-square w-full max-w-[440px]">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" focusable="false" className="absolute inset-0 h-full w-full">
          <circle cx={CENTER} cy={CENTER} r={RING_RADIUS.rim} className="fill-(--kr-chija) stroke-(--kr-ottchil) dark:fill-(--kr-chija-mid)" strokeWidth={2} />
          <circle cx={CENTER} cy={CENTER} r={RING_RADIUS.inner} className="fill-(--kr-yeonchija) dark:fill-(--kr-mosi-muted)" />
        </svg>
        {views.map(({ id, alt, lines }, index) => (
          <svg key={id} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={alt} className={`absolute inset-0 h-full w-full ${SHOWN_WHEN[index]}`}>
            {lines}
          </svg>
        ))}
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 h-full w-full">
          {BRANCHES.map((branch) => {
            const [at, tile] = [ringPoint(branch, RING_RADIUS.animal), ringPoint(branch, RING_RADIUS.name, NAME_SHIFT[branch])];
            return (
              <g key={branch}>
                <image href={kitImageSrc(kitAssetOfBranch(branch), 160)} x={(Number(at.x) - ANIMAL / 2).toFixed(2)} y={(Number(at.y) - ANIMAL / 2).toFixed(2)} width={ANIMAL} height={ANIMAL} />
                <text {...tile} textAnchor="middle" dominantBaseline="central" className={`fill-(--kr-ottchil) font-[family-name:var(--kr-font-sans)] font-bold tracking-[-0.02em] ${(tiles[branch] ?? "").length > 5 ? "text-[13px]" : "text-[15px]"}`}>
                  {tiles[branch]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {views.map(({ id, note }, index) => (
        <p key={id} className={`${KR_BODY} mt-4 ${SHOWN_WHEN[index]}`}>
          {note}
        </p>
      ))}
    </div>
  );
}
