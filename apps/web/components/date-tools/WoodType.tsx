// 여덟 글자를 새긴 조선 나무 활자다. 서버가 그리는 보기 표와 브라우저의 결과가 함께 쓴다.
import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import {
  BRANCH_ELEMENT,
  BRANCH_GLYPHS,
  BRANCHES,
  STEM_ELEMENT,
  STEM_GLYPHS,
  STEMS,
  type Branch,
  type SajuElement,
  type Stem,
} from "@/content/date-tools/codes";

export type GanjiLetter = { stem: Stem } | { branch: Branch };

export function glyphOf(letter: GanjiLetter): string {
  return "stem" in letter ? STEM_GLYPHS.charAt(STEMS.indexOf(letter.stem)) : BRANCH_GLYPHS.charAt(BRANCHES.indexOf(letter.branch));
}

export function elementOf(letter: GanjiLetter): SajuElement {
  return "stem" in letter ? STEM_ELEMENT[letter.stem] : BRANCH_ELEMENT[letter.branch];
}

/** 활자 발에 두르는 오행 색이다. 색은 거들 뿐이고 오행 이름을 늘 함께 적는다. 두 판에서 같은 색이다. */
export const ELEMENT_BAND: Readonly<Record<SajuElement, string>> = {
  목: "bg-(--kr-ssuk) text-(--kr-saemosi)",
  화: "bg-(--kr-somok) text-(--kr-saemosi)",
  토: "bg-(--kr-chija) text-(--kr-ottchil)",
  금: "bg-(--kr-saemosi) text-(--kr-ottchil)",
  수: "bg-(--kr-jjok-night) text-(--kr-mosi)",
};

/** 나를 뜻하는 활자는 먹을 묻힌 듯 뒤집는다. 어두운 판에서는 가장 밝은 활자가 된다. */
const FACE = {
  plain: "bg-(--kr-yeonchija) text-(--kr-ottchil) dark:bg-(--kr-ink-muted) dark:text-(--kr-mosi)",
  me: "bg-(--kr-ottchil) text-(--kr-saemosi) dark:bg-(--kr-chija) dark:text-(--kr-ottchil)",
  lit: "bg-(--kr-jagae) text-(--kr-ottchil)",
} as const;

const SIDE = {
  plain: "border-(--kr-chija-mid) dark:border-(--kr-seam-night)",
  me: "border-(--kr-ink-muted) dark:border-(--kr-chija-mid)",
  lit: "border-(--kr-jagae-deep)",
} as const;

export function WoodType({
  letter,
  sound,
  element,
  named = false,
  me = false,
  lit = false,
  stacked = false,
  uxKey,
  size = "cell",
}: {
  letter: GanjiLetter;
  /** 읽는 소리다. 한자만 보고 읽는 번체 화면은 비워 둔다. */
  sound: string | null;
  /** 한자가 곧 간지 이름인 언어다. 이름을 찾는 자리와 읽어 주는 글이 한자 쪽이다. */
  named?: boolean;
  element: string;
  me?: boolean;
  /** 신살 화면이 찾은 글자다. 자개빛으로 켠다. */
  lit?: boolean;
  /** 소리와 오행을 두 줄로 나눈다. 로마자나 태국 글자로 적는 언어다. */
  stacked?: boolean;
  /** 간지 이름을 담은 자리에 붙인다. */
  uxKey?: string;
  size?: "cell" | "large";
}): JSX.Element {
  const look = lit ? "lit" : me ? "me" : "plain";
  const glyph = glyphOf(letter);
  const large = size === "large";
  return (
    <span className={`block border-r-[3px] border-b-[3px] ${SIDE[look]}`}>
      <span
        lang="zh-Hant"
        // 같은 글자를 두 번 읽어 주지 않는다.
        aria-hidden={named ? undefined : true}
        data-ux-key={named ? uxKey : undefined}
        className={`block text-center font-[family-name:var(--kr-font-ganji)] font-bold ${FACE[look]} ${
          large ? "py-3 text-[96px] leading-[112px]" : "py-1 text-[36px] leading-[44px]"
        }`}
      >
        {glyph}
      </span>
      <span
        className={`${KR_CAPTION} flex flex-wrap items-center justify-center px-0.5 py-0.5 text-center ${ELEMENT_BAND[elementOf(letter)]} ${
          large ? "min-h-8" : ""
        }`}
      >
        {sound === null ? null : (
          <span
            data-ux-key={named ? undefined : uxKey}
            aria-hidden={named || undefined}
            className={`font-bold ${stacked ? "capitalize" : ""} ${stacked && !large ? "w-full" : ""}`}
          >
            {sound}
          </span>
        )}
        {sound !== null && !(stacked && !large) ? <span aria-hidden="true">·</span> : null}
        <span>{element}</span>
      </span>
    </span>
  );
}
