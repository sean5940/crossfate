/**
 * 첫 화면 주인공 조각이다. 제목과 한 문장은 한 벌만 두고 양옆 장식만 판에 따라 바꾼다.
 * 글자는 가운데 칸에만 놓여 어두운 판에서도 자개 위에 겹치지 않는다.
 */
import { Fragment, type JSX } from "react";

import { JAGAE_PIECE, jagaeTone } from "@/components/newyear/JagaeHero";
import { KR_BODY, KR_DISPLAY } from "@/components/newyear/kr-ui";
import type { SupportedLocale } from "@/i18n/config";

/** 밝은 판의 옆 조각이다. 왼쪽과 오른쪽의 솔기 높이가 서로 엇갈린다. */
const DAY_SIDES = {
  left: {
    rows: "grid-rows-[20fr_62fr_18fr]",
    tones: ["bg-(--kr-yeonchija)", "bg-(--kr-chija-mid)", "bg-(--kr-yeonjjok)"],
  },
  right: {
    rows: "grid-rows-[20fr_24fr_56fr]",
    tones: ["bg-(--kr-yeonssuk)", "bg-(--kr-yeonchija)", "bg-(--kr-chija-mid)"],
  },
} as const;

/** 옆 칸 한 줄에 쌓을 자개 조각 수다. 칸보다 긴 몫은 온전한 조각째 가려진다. */
const NIGHT_PIECES = 24;

function NightColumn({ shift, className = "" }: { shift: number; className?: string }) {
  return (
    <span className={`h-full w-6 flex-col flex-wrap content-start justify-center overflow-hidden ${className}`}>
      {Array.from({ length: NIGHT_PIECES }, (_, index) => (
        <svg key={index} width={24} height={20} viewBox="0 0 24 20" className="block shrink-0" focusable="false">
          <path d={JAGAE_PIECE} {...jagaeTone(index + shift)} />
        </svg>
      ))}
    </span>
  );
}

function HeroSide({ side }: { side: "left" | "right" }) {
  const { rows, tones } = DAY_SIDES[side];
  const shift = side === "left" ? 0 : 2;
  return (
    <div aria-hidden="true" className="relative">
      <div data-kr-day-only="" className={`absolute inset-0 grid gap-[2px] ${rows}`}>
        {tones.map((tone) => (
          <span key={tone} className={`relative ${tone}`}>
            {/* 홑겹 모시에 겹친 시접이 비치는 띠다. */}
            <span className="absolute inset-0 border-[3px] border-(--kr-seam-day) opacity-[0.28]" />
          </span>
        ))}
      </div>
      <div data-kr-night-only="" className="absolute inset-0 bg-(--kr-ottchil) py-2">
        <div className="flex h-full justify-center">
          <NightColumn shift={shift} className="flex" />
          <NightColumn shift={shift + 3} className="hidden min-[1100px]:flex" />
        </div>
      </div>
    </div>
  );
}

/** 태국어는 띄어쓰기가 구절 사이에만 있다. 구절마다 묶어 「ความ/รัก」 처럼 낱말 가운데에서 줄이 갈리지 않게 한다. */
function titlePhrases(title: string, locale: SupportedLocale): JSX.Element[] | string {
  if (locale !== "th") return title;
  return title.split(" ").map((phrase, index) => (
    <Fragment key={phrase}>
      {index > 0 && " "}
      <span className="inline-block">{phrase}</span>
    </Fragment>
  ));
}

export function HomeHero({ title, lead, locale }: { title: string; lead: string; locale: SupportedLocale }): JSX.Element {
  return (
    <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] gap-[2px] bg-(--kr-seam-line) px-[2px] pt-[2px] min-[1100px]:grid-cols-[64px_minmax(0,1fr)_64px]">
      <HeroSide side="left" />
      <div className="bg-(--kr-chija) px-4 py-5 dark:bg-(--kr-ottchil)">
        <h1 data-ux-key="ux.epic_20261102.01.intro_title" className={`${KR_DISPLAY} text-balance`}>
          {titlePhrases(title, locale)}
        </h1>
        <p data-ux-key="ux.crossfate_s3_design_md.01.lead" className={`${KR_BODY} mt-2`}>
          {lead}
        </p>
      </div>
      <HeroSide side="right" />
    </div>
  );
}
