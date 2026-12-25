/**
 * 한국어 밖 화면의 등급 자리다. 결과와 공유 화면이 함께 쓴다. 서버 컴포넌트다.
 *
 * 다른 언어의 등급 이름은 길 수 있어 그림 옆 칸에 넣으면 낱말이 쪼개진다. 그래서 이름을 한 줄로 먼저 두고 그림과 낙관을 아래에 둔다.
 * 한국어 화면의 한자 낙관 자리에는 한글 이름을 찍고 읽는 법을 그 언어 글자로 적는다.
 */
import type { JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_DISPLAY } from "@/components/newyear/kr-ui";
import type { OmikujiForeignLocale } from "@/server/omikuji/paths";
import type { OmikujiSlipContent } from "@/server/omikuji/result-view";

import { omikujiForeignCopy } from "./copy-by-locale";
import { GradeFigure } from "./GradeFigure";
import { gradeFigureAlt } from "./grade-figure";
import { uxKeyE20261220Result } from "./ux-key";

/** 한글 낙관이다. 한자 낙관처럼 세로로 새기면 두 글자도 두 줄로 갈려 거꾸로 읽히므로 가로로 두 글자씩 새긴다. */
const HANGUL_SEAL_CLASS =
  "flex size-18 items-center justify-center rounded-[2px] border-2 border-(--kr-hongwha) text-(--kr-hongwha) " +
  "font-[family-name:var(--kr-font-serif)] text-[26px] leading-[1.1] font-bold " +
  "min-[1100px]:size-24 min-[1100px]:text-[36px] dark:border-(--kr-jagae-pink) dark:text-(--kr-jagae-pink)";

/** 좁은 폭에서 시의 한 줄이 꺾이면 이어지는 줄을 들여 써 세 줄의 구분을 지킨다. */
export const FOREIGN_VERSE_CLASS = "[&>p]:pl-5 [&>p]:-indent-5";

export function OmikujiForeignGrade(props: {
  view: Pick<OmikujiSlipContent, "grade" | "gradeName">;
  foreign: NonNullable<OmikujiSlipContent["foreign"]>;
  locale: OmikujiForeignLocale;
  size: "narrow" | "wide";
  gradeKey: string;
}): JSX.Element {
  const { view, foreign, locale, size, gradeKey } = props;
  const { readingLabel, readingLang } = omikujiForeignCopy(locale);
  return (
    <div className="mt-4 [overflow-wrap:normal]">
      <h1 data-ux-key={gradeKey} className={KR_DISPLAY}>
        {view.gradeName}
      </h1>
      <div className="mt-4 flex gap-4 min-[1100px]:gap-6">
        <GradeFigure grade={view.grade} alt={gradeFigureAlt(view.grade, view.gradeName, locale)} size={size} />
        <div className="min-w-0">
          <p data-ux-key={uxKeyE20261220Result("grade_hanja")} lang="ko" className={HANGUL_SEAL_CLASS}>
            <span className="w-[2em] text-center break-all">{foreign.gradeKo}</span>
          </p>
          <p className={`mt-2 ${KR_CAPTION} text-(--kr-text-muted)`}>
            {readingLabel}
            <span lang={readingLang} className="inline-block">{foreign.gradeReading}</span>
          </p>
        </div>
      </div>
      <p className={`mt-4 ${KR_BODY}`}>{foreign.description}</p>
    </div>
  );
}
