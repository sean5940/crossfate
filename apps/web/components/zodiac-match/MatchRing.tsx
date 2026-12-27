/**
 * 열두 띠를 차례대로 고르게 앉힌 둥근 판이다. 사이 하나를 고르면 그 사이의 띠끼리 줄이 이어진다.
 * 라디오와 CSS 만으로 바뀌어 스크립트 없이도 움직인다. 소반과 달리 자리의 간격이 뜻이라 30도씩 똑같이 앉힌다.
 */
import type { JSX } from "react";

import { tiesOf, ZODIAC_PAIRS } from "@crossfate/engines/zodiac-match";

import { KR_BODY, KR_LABEL } from "@/components/newyear/kr-ui";
import { PairText } from "@/components/pair-match/PairText";
import type { RingKey, ZodiacHubText, ZodiacUi } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { listComma } from "@/lib/i18n/word-gap";
import type { SignNames } from "@/lib/zodiac-match/words";
import { kitAssetOfBranch, kitImageSrc } from "@/server/newyear/kit-names";

import { hubKey } from "./keys";

const SIZE = 400;
const CENTER = SIZE / 2;
const ANIMAL = 46;
/** 테두리, 이름, 안쪽 판, 인형, 줄이 닿는 자리의 반지름이다. 이름 고리는 세 글자가 옆으로 누워도 드는 너비다. */
const RADIUS = { rim: 197, name: 171, inner: 146, animal: 121, line: 95 } as const;

/** 두 시·네 시·여덟 시·열 시 자리는 옆으로 누운 이름의 끝이 인형 받침에 닿는다. 그 네 자리만 이름을 위아래로 비켜 놓는다. */
const NAME_SHIFT: Readonly<Partial<Record<number, readonly [x: number, y: number]>>> = { 2: [-4, -9], 4: [-4, 9], 8: [4, 9], 10: [4, -9] };

const BRANCHES = Array.from({ length: 12 }, (_, branch) => branch);

/** 가운데에서 그 띠 쪽으로 `radius` 만큼 나가 `shift` 만큼 비킨 자리다. 서버와 브라우저가 같은 글자를 내게 자릿수를 고정한다. */
function pointOf(branch: number, radius: number, [dx, dy]: readonly [x: number, y: number] = [0, 0]): { x: string; y: string } {
  const angle = ((branch * 30 - 90) * Math.PI) / 180;
  return { x: (CENTER + radius * Math.cos(angle) + dx).toFixed(2), y: (CENTER + radius * Math.sin(angle) + dy).toFixed(2) };
}

/** 좋은 이름은 홍실, 나머지는 청실이다. 색이 안 보여도 고른 이름이 글로 적혀 있다. */
const STROKE: Readonly<Record<RingKey, string>> = {
  yukhap: "stroke-(--kr-somok)",
  samhap: "stroke-(--kr-somok)",
  chung: "stroke-(--kr-jjok)",
  wonjin: "stroke-(--kr-jjok)",
  hae: "stroke-(--kr-jjok)",
};

/** 라디오 차례마다 보이는 층이다. Tailwind 가 찾도록 이름을 다 적는다. */
const SHOWN_WHEN = [
  "hidden group-has-[[data-ring='0']:checked]/ring:block",
  "hidden group-has-[[data-ring='1']:checked]/ring:block",
  "hidden group-has-[[data-ring='2']:checked]/ring:block",
  "hidden group-has-[[data-ring='3']:checked]/ring:block",
  "hidden group-has-[[data-ring='4']:checked]/ring:block",
] as const;

const pairsOf = (key: RingKey) => ZODIAC_PAIRS.filter(([a, b]) => tiesOf(a, b).includes(key));

export function MatchRing({ locale, ui, ring, names }: { locale: ZodiacMatchLocale; ui: ZodiacUi; ring: ZodiacHubText["ring"]; names: SignNames }): JSX.Element {
  return (
    <div className="group/ring mt-4 max-w-[640px]" data-ux-key={hubKey("ring")}>
      <fieldset>
        <legend className="sr-only">{ui.ringLegend}</legend>
        <div className="flex gap-[2px] bg-(--kr-seam-line) p-[2px]">
          {ring.map(({ key, label }, index) => (
            <label
              key={key}
              className={`${KR_LABEL} relative flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-center bg-(--kr-saemosi) px-1 text-center has-checked:bg-(--kr-text) has-checked:font-bold has-checked:text-(--kr-bg) has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-text) dark:bg-(--kr-ottchil-raised) dark:has-checked:bg-(--kr-text)`}
            >
              <input type="radio" name="zodiac-match-ring" value={key} defaultChecked={index === 0} data-ring={index} data-ux-key={hubKey(`ring_${key}`)} className="absolute inset-0 cursor-pointer opacity-0" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="relative mx-auto mt-4 aspect-square w-full max-w-[440px]">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" focusable="false" className="absolute inset-0 h-full w-full">
          <circle cx={CENTER} cy={CENTER} r={RADIUS.rim} className="fill-(--kr-chija) stroke-(--kr-ottchil) dark:fill-(--kr-chija-mid)" strokeWidth={2} />
          <circle cx={CENTER} cy={CENTER} r={RADIUS.inner} className="fill-(--kr-yeonchija) dark:fill-(--kr-mosi-muted)" />
        </svg>
        {ring.map(({ key, label }, index) => {
          const pairs = pairsOf(key);
          return (
            <svg
              key={key}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              role="img"
              aria-label={fmt(ui.ringAlt, { label, pairs: pairs.map(([a, b]) => `${names.tile[a]}·${names.tile[b]}`).join(listComma(locale)) })}
              className={`absolute inset-0 h-full w-full ${SHOWN_WHEN[index]}`}
            >
              {pairs.map(([a, b]) => {
                const [from, to] = [pointOf(a, RADIUS.line), pointOf(b, RADIUS.line)];
                return (
                  <g key={`${a}-${b}`} strokeLinecap="round">
                    <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="stroke-(--kr-ottchil)" strokeWidth={6} />
                    <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className={STROKE[key]} strokeWidth={4} />
                  </g>
                );
              })}
            </svg>
          );
        })}
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 h-full w-full">
          {BRANCHES.map((branch) => {
            const [at, name] = [pointOf(branch, RADIUS.animal), pointOf(branch, RADIUS.name, NAME_SHIFT[branch])];
            return (
              <g key={branch}>
                <image href={kitImageSrc(kitAssetOfBranch(branch), 160)} x={(Number(at.x) - ANIMAL / 2).toFixed(2)} y={(Number(at.y) - ANIMAL / 2).toFixed(2)} width={ANIMAL} height={ANIMAL} />
                <text {...name} textAnchor="middle" dominantBaseline="central" className={`fill-(--kr-ottchil) font-[family-name:var(--kr-font-sans)] font-bold tracking-[-0.02em] ${(names.tile[branch] ?? "").length > 5 ? "text-[13px]" : "text-[15px]"}`}>
                  {names.tile[branch]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {ring.map(({ key, body }, index) => (
        <p key={key} className={`${KR_BODY} mt-4 ${SHOWN_WHEN[index]}`}>
          <PairText text={body} locale={locale} />
        </p>
      ))}
    </div>
  );
}
