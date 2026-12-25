/**
 * 윤도를 본뜬 둥근 판이다. 맨 위가 자(북)이고 시계 방향으로 30도씩 열두 띠를 앉힌다.
 * 칸에 적을 글은 `views` 로 받고 라디오와 CSS 만으로 바꿔 스크립트 없이도 움직인다.
 * 두 띠를 잇는 선 같은 덧그림은 `overlay` 로 받아 동물과 글자 사이에 그린다. 자리는 `wheelAnimalCenter` 와 `wheelPoint` 로 센다.
 */
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_LABEL } from "@/components/newyear/kr-ui";
import { BRANCH_GLYPHS } from "@/content/date-tools/codes";
import { kitAssetOfBranch, kitImageSrc } from "@/server/newyear/kit-names";

export const WHEEL_SIZE = 400;
const CENTER = WHEEL_SIZE / 2;

/** 고리마다의 바깥 반지름이다. 바깥부터 눈금, 칸의 글, 동물, 글자, 바늘 자리다. */
export const WHEEL_RINGS = { rim: 197, label: 186, animal: 132, letter: 82, needle: 52 } as const;

const ANIMAL = 46;
const BRANCHES = Array.from({ length: 12 }, (_, branch) => branch);

/** 그 띠 방향으로 가운데에서 `radius` 만큼 나간 자리다. 서버와 브라우저가 같은 글자를 내게 자릿수를 고정한다. */
export function wheelPoint(branch: number, radius: number): { x: number; y: number } {
  const angle = ((branch * 30 - 90) * Math.PI) / 180;
  return { x: Number((CENTER + radius * Math.cos(angle)).toFixed(2)), y: Number((CENTER + radius * Math.sin(angle)).toFixed(2)) };
}

/** 그 띠 인형의 한가운데다. 두 띠를 잇는 줄은 이 자리에서 시작한다. */
export const wheelAnimalCenter = (branch: number): { x: number; y: number } => wheelPoint(branch, (WHEEL_RINGS.animal + WHEEL_RINGS.letter) / 2);

export interface WheelView {
  id: string;
  label: string;
  /** 자부터 해까지 열두 칸의 글이다. */
  cells: readonly string[];
  /** 고른 칸 아래에 보이는 설명이다. */
  note?: string;
}

/** 라디오 차례마다 보이는 층이다. Tailwind 가 찾도록 이름을 다 적는다. */
const SHOWN_WHEN = [
  "hidden group-has-[[data-wheel-view='0']:checked]/wheel:block",
  "hidden group-has-[[data-wheel-view='1']:checked]/wheel:block",
  "hidden group-has-[[data-wheel-view='2']:checked]/wheel:block",
] as const;

const INK = "fill-(--kr-ottchil)";

export function ZodiacWheel({
  name,
  alt,
  legend,
  views,
  overlay,
  uxKey,
}: {
  /** 한 쪽에 판이 둘이면 라디오 묶음 이름이 달라야 한다. */
  name: string;
  alt: string;
  legend: string;
  views: readonly WheelView[];
  overlay?: ReactNode;
  uxKey: (name: string) => string;
}): JSX.Element {
  if (views.length > SHOWN_WHEN.length) throw new RangeError(`판에 적을 것은 ${SHOWN_WHEN.length}가지까지다`);
  return (
    <div className="group/wheel" data-ux-key={uxKey("wheel")}>
      {views.length < 2 ? null : (
        <fieldset className="mx-auto max-w-[480px]">
          <legend className="sr-only">{legend}</legend>
          <div className="flex gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {views.map(({ id, label }, index) => (
              <label
                key={id}
                className={`${KR_LABEL} relative flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-center bg-(--kr-saemosi) px-2 text-center has-checked:bg-(--kr-text) has-checked:font-bold has-checked:text-(--kr-bg) has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-text) dark:bg-(--kr-ottchil-raised) dark:has-checked:bg-(--kr-text)`}
              >
                <input
                  type="radio"
                  name={name}
                  value={id}
                  defaultChecked={index === 0}
                  data-wheel-view={index}
                  data-ux-key={uxKey(`wheel_${id}`)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <svg viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`} role="img" aria-label={alt} className="mx-auto mt-4 block w-full max-w-[480px]">
        <circle cx={CENTER} cy={CENTER} r={WHEEL_RINGS.rim} className="fill-(--kr-ottchil) dark:fill-(--kr-ink-muted)" />
        <circle cx={CENTER} cy={CENTER} r={WHEEL_RINGS.label} className="fill-(--kr-chija) dark:fill-(--kr-chija-mid)" />
        <circle cx={CENTER} cy={CENTER} r={WHEEL_RINGS.animal} className="fill-(--kr-yeonchija) dark:fill-(--kr-mosi-muted)" />
        <Ticks />
        {overlay}
        {BRANCHES.map((branch) => {
          const at = wheelAnimalCenter(branch);
          return <image key={branch} href={kitImageSrc(kitAssetOfBranch(branch), 160)} x={(at.x - ANIMAL / 2).toFixed(2)} y={(at.y - ANIMAL / 2).toFixed(2)} width={ANIMAL} height={ANIMAL} />;
        })}
        <circle cx={CENTER} cy={CENTER} r={WHEEL_RINGS.letter} className={INK} />
        {BRANCHES.map((branch) => (
          <text
            key={branch}
            x={CENTER}
            y={CENTER - (WHEEL_RINGS.letter + WHEEL_RINGS.needle) / 2}
            transform={`rotate(${branch * 30} ${CENTER} ${CENTER})`}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-(--kr-chija-mid) font-[family-name:var(--kr-font-ganji)] text-[20px] font-bold"
          >
            {BRANCH_GLYPHS.charAt(branch)}
          </text>
        ))}
        <Needle />
        {views.map(({ id, cells }, index) => (
          <g key={id} data-wheel-layer={id} className={views.length < 2 ? undefined : SHOWN_WHEN[index]}>
            {BRANCHES.map((branch) => (
              <text
                key={branch}
                {...wheelPoint(branch, (WHEEL_RINGS.label + WHEEL_RINGS.animal) / 2)}
                textAnchor="middle"
                dominantBaseline="central"
                className={`${INK} font-[family-name:var(--kr-font-sans)] text-[15px] font-bold tracking-[-0.02em] tabular-nums`}
              >
                {cells[branch]}
              </text>
            ))}
          </g>
        ))}
      </svg>
      {views.map(({ id, note }, index) =>
        note === undefined ? null : (
          <p key={id} className={`${KR_BODY} mx-auto mt-4 max-w-[480px] ${views.length < 2 ? "" : SHOWN_WHEN[index]}`}>
            {note}
          </p>
        ),
      )}
    </div>
  );
}

/** 테의 눈금 스물넷과 띠 사이를 가르는 선이다. */
function Ticks(): JSX.Element {
  return (
    <g>
      {Array.from({ length: 24 }, (_, index) => {
        const at = index / 2;
        const [from, to] = [wheelPoint(at, WHEEL_RINGS.label + 3), wheelPoint(at, WHEEL_RINGS.rim - 3)];
        return <line key={index} x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="stroke-(--kr-chija-mid)" strokeWidth={index % 2 === 0 ? 3 : 1} />;
      })}
      {BRANCHES.map((branch) => {
        const [from, to] = [wheelPoint(branch + 0.5, WHEEL_RINGS.letter), wheelPoint(branch + 0.5, WHEEL_RINGS.label)];
        return <line key={branch} x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="stroke-(--kr-ottchil)" strokeOpacity={0.45} strokeWidth={1} />;
      })}
    </g>
  );
}

/** 북쪽 절반만 붉은 바늘이다. */
function Needle(): JSX.Element {
  return (
    <g>
      <circle cx={CENTER} cy={CENTER} r={WHEEL_RINGS.needle} className="fill-(--kr-saemosi)" />
      <path d={`M${CENTER} ${CENTER - 43}L${CENTER + 7} ${CENTER}H${CENTER - 7}Z`} className="fill-(--kr-hongwha)" />
      <path d={`M${CENTER} ${CENTER + 43}L${CENTER + 7} ${CENTER}H${CENTER - 7}Z`} className={INK} />
      <circle cx={CENTER} cy={CENTER} r={4} className="fill-(--kr-chija)" />
    </g>
  );
}
