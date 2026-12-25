/** 새끼줄에 매단 나무 이름표 세 장이다. 아이가 태어난 집 문에 치던 금줄과 조선 사람이 차던 호패에서 가져왔다. */
import type { JSX } from "react";

import type { KoreanName } from "@crossfate/engines/korean-name";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { KoreanNameCopy, NameTexts } from "@/content/korean-name";
import type { KoreanNameLocale } from "@/i18n/korean-name-locales";
import { meaningOf, readingOf } from "@/lib/korean-name/card-name";
import { eraLine } from "@/lib/korean-name/era";

import { HANGUL_FONT } from "./fonts";
import { nameKey } from "./keys";

/** 왼쪽으로 꼰 짚 두 가닥이다. 금줄은 여느 새끼와 반대로 왼쪽으로 꼰다. */
function rope(width: number): { strands: string; wisps: string; slips: readonly number[] } {
  const sag = (x: number): number => 12 + 40 * (x / width) * (1 - x / width);
  const strands: string[] = [];
  const wisps: string[] = [];
  for (let x = -8; x < width + 8; x += 9) {
    const y = sag(Math.min(width, Math.max(0, x)));
    strands.push(`M${x} ${Math.round(y - 5)}q9 -1 14 10q-9 1 -14 -10z`);
    if (x % 5 === 0) wisps.push(`M${x + 6} ${Math.round(y + 4)}l${(x % 3) * 3 - 2} ${8 + (x % 4) * 2}`);
    if (x % 7 === 0) wisps.push(`M${x + 4} ${Math.round(y - 4)}l${(x % 4) * 2 - 6} -7`);
  }
  return { strands: strands.join(""), wisps: wisps.join(""), slips: [0.18, 0.5, 0.82].map((at) => Math.round(width * at)) };
}

function StrawRope({ width, className }: { width: number; className: string }): JSX.Element {
  const { strands, wisps, slips } = rope(width);
  return (
    <svg viewBox={`0 0 ${width} 64`} aria-hidden="true" className={`w-full ${className}`}>
      <path d={wisps} fill="none" className="stroke-(--kr-seam-day)" strokeWidth="1.5" strokeLinecap="round" />
      <path d={strands} className="fill-(--kr-chija-mid) stroke-(--kr-seam-day)" strokeWidth="1.5" strokeLinejoin="round" />
      {/* 줄 사이에 끼운 흰 한지다. */}
      {slips.map((x) => (
        <path key={x} d={`M${x} 20l10 1l-1 13l5 1l-1 14l5 1l-2 13l-9 -2l1 -13l-5 -1l1 -13l-5 -1z`} className="fill-(--kr-saemosi) stroke-(--kr-seam-day)" strokeWidth="1" />
      ))}
    </svg>
  );
}

const GRAIN =
  "M0 14C80 6 190 22 400 12M0 34C120 28 220 44 400 34M0 57C60 50 150 47 210 57S340 68 400 58M0 80C120 88 260 72 400 82M0 104C90 98 200 114 400 102M0 126C140 134 260 118 400 128M150 57C170 50 200 50 214 57S172 66 150 57";

/** 네 귀를 접은 나무판이다. */
const CHAMFER = "[clip-path:polygon(12px_0,calc(100%-12px)_0,100%_12px,100%_calc(100%-12px),calc(100%-12px)_100%,12px_100%,0_calc(100%-12px),0_12px)]";

const LOOK = {
  plain: {
    side: "bg-(--kr-seam-day) dark:bg-(--kr-seam-night)",
    face: "bg-(--kr-yeonchija) text-(--kr-ottchil) dark:bg-(--kr-ink-muted) dark:text-(--kr-mosi)",
    grain: "stroke-(--kr-chija-mid) opacity-40 dark:stroke-(--kr-mosi-muted) dark:opacity-10",
  },
  chosen: {
    side: "bg-(--kr-ink-muted) dark:bg-(--kr-chija-mid)",
    face: "bg-(--kr-ottchil) text-(--kr-saemosi) dark:bg-(--kr-chija) dark:text-(--kr-ottchil)",
    grain: "stroke-(--kr-ink-muted) opacity-30 dark:stroke-(--kr-seam-day) dark:opacity-20",
  },
} as const;

/** 판을 꿰어 다음 판까지 내려가는 끈 두 줄이다. */
function Cords(): JSX.Element {
  return (
    <>
      {["left-7", "right-7"].map((side) => (
        <span key={side} aria-hidden="true" className={`absolute top-0 ${side} z-10 h-9 w-[3px] rounded-full bg-(--kr-seam-day)`} />
      ))}
    </>
  );
}

export function NameTags({
  names,
  chosen,
  locale,
  copy,
  texts,
  busy,
  onPick,
}: {
  names: readonly KoreanName[];
  chosen: number | null;
  locale: KoreanNameLocale;
  copy: KoreanNameCopy;
  texts: NameTexts;
  busy: boolean;
  onPick: (name: KoreanName) => void;
}): JSX.Element {
  return (
    <div className="min-w-0">
      <StrawRope width={360} className="min-[840px]:hidden" />
      <StrawRope width={920} className="max-[839px]:hidden" />
      <ul className="-mt-9 grid grid-cols-[minmax(0,1fr)] px-2 min-[840px]:grid-cols-[repeat(3,minmax(0,1fr))] min-[840px]:gap-5">
        {names.map((name) => {
          const picked = name.id === chosen;
          const look = LOOK[picked ? "chosen" : "plain"];
          return (
            <li key={name.id} className="group/tag relative flex min-w-0 pt-5">
              <Cords />
              <button
                type="button"
                data-ux-key={nameKey("tag")}
                aria-pressed={picked}
                disabled={busy}
                onClick={() => onPick(name)}
                // 귀를 접느라 테두리 밖이 잘린다. 초점은 판 안쪽에 두른다.
                className={`${CHAMFER} ${look.side} flex w-full min-w-0 cursor-pointer p-[3px] pb-[6px] text-left focus-visible:outline-none!`}
              >
                <span
                  className={`${CHAMFER} ${look.face} relative isolate block w-full min-w-0 px-4 pt-7 pb-3 group-has-focus-visible/tag:shadow-[inset_0_0_0_4px_var(--kr-hongwha)]`}
                >
                  <svg viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full">
                    <path d={GRAIN} fill="none" strokeWidth="1.5" className={look.grain} />
                  </svg>
                  <span className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 min-[840px]:block">
                    <span lang="ko" className={`${HANGUL_FONT} text-[56px] leading-[64px] whitespace-nowrap min-[840px]:text-[72px] min-[840px]:leading-[88px]`}>
                      {name.hangul}
                    </span>
                    <span className="block min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className={KR_BRAND}>{readingOf(name, locale)}</span>
                        <span className={KR_CAPTION}>{copy.result.feel[name.feel]}</span>
                      </span>
                      <span className={`${KR_BODY} block leading-[22px]!`}>{meaningOf(name, texts)}</span>
                    </span>
                  </span>
                  <span className={`${KR_CAPTION} mt-2 block`}>{eraLine(copy.era, name)}</span>
                  <span className={`${KR_LABEL} mt-1 block font-bold underline underline-offset-4`}>{picked ? copy.result.made : copy.result.make}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
