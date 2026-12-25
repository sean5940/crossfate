/**
 * 열 등급 판 뽑기 결과 본문이다 (ADR-0069 2.6, UX-crossfate-s3-design-md-03). 서버 컴포넌트다.
 *
 * 번호 줄 → 등급 그림 → 등급 이름과 한자 낙관 → 시조 → 항목 → 본편 버튼 → 저장·공유 → 다시 뽑기 차례다.
 * 폭 1100 부터 읽는 조각은 왼쪽, 누르는 것은 오른쪽 단에 둔다. 공통 틀은 라우트가 두른다.
 * 항목 이름·줄 수·글은 보기 값을 그대로 그린다. 첫 문구 판 기록에는 이사·구설이 없어 여덟 줄이다.
 * 채운 버튼은 본편 길 하나라 저장·공유·다시 뽑기는 테두리 버튼이다.
 * 클라이언트 컴포넌트에는 문자열·숫자와 문자열만 든 객체만 넘긴다(옛 판 `OmikujiResult` 와 같은 이유).
 */

import type { JSX } from "react";

import {
  KR_BODY,
  KR_BRAND,
  KR_CAPTION,
  KR_DISPLAY,
  KR_LABEL,
  KR_PRIMARY_BUTTON,
  KR_READING,
} from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { OmikujiLocale } from "@/server/omikuji/paths";
import type { OmikujiSlipResultView } from "@/server/omikuji/result-view";

import type { OmikujiResultCopy, OmikujiSlipResultCopy } from "./copy";
import { omikujiActionTexts } from "./client-texts-by-locale";
import { omikujiCopy } from "./copy-by-locale";
import { gradeFigureAlt } from "./grade-figure";
import { GradeFigure } from "./GradeFigure";
import { GRADE_SEAL_CLASS } from "./grade-seal";
import { OmikujiDrawTracker } from "./OmikujiDrawTracker";
import { FOREIGN_VERSE_CLASS, OmikujiForeignGrade } from "./OmikujiForeignGrade";
import { OmikujiResultActions } from "./OmikujiResultActions";
import { OmikujiSajuCta } from "./OmikujiSajuCta";
import { buildSlipShareImageSpec } from "./slip-image-spec";
import { UX_KEY_MAIN_PATH_GUIDE, uxKeyE20261119I2, uxKeyE20261220Result, uxKeyI3, uxKeyI4 } from "./ux-key";

/** 다시 뽑기에 보일 남은 횟수다. 1·2 밖의 값(다 쓴 0 포함)이면 null 이라 버튼을 그리지 않는다. */
function redrawCount(remainingToday: number): 1 | 2 | null {
  return remainingToday === 1 || remainingToday === 2 ? remainingToday : null;
}

export function OmikujiSlipResult(props: {
  view: OmikujiSlipResultView;
  shareUrl: string;
  sajuHref: string;
  redrawHref: string;
  /** 화면 틀의 언어다. 글은 `view` 가 이미 그 언어다. */
  locale?: OmikujiLocale;
  copy?: OmikujiResultCopy;
  slipCopy?: OmikujiSlipResultCopy;
}): JSX.Element {
  const { view, shareUrl, sajuHref, redrawHref, locale = "ko" } = props;
  const localeCopy = omikujiCopy(locale);
  const { copy = localeCopy.slipFrame, slipCopy = localeCopy.slipResult } = props;
  const [chojang, jungjang, jongjang] = view.poem;
  const isFirstEdition = !view.items.some(({ item }) => item === "move");
  const itemHeading = isFirstEdition ? slipCopy.itemListLabelLegacy : slipCopy.itemListLabel;
  return (
    <div className="grid gap-6 [overflow-wrap:anywhere] min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)] min-[1100px]:items-start">
      <OmikujiDrawTracker kstDay={view.kstDay} drawIndex={view.drawIndex} grade={view.grade} />
      <PatchGrid columns={1}>
        <Patch tone="kr-yeonchija" weave>
          <p
            data-ux-key={uxKeyE20261220Result("stick_line")}
            className={`${KR_BRAND} border-[1.5px] border-(--kr-jjok) px-3 py-1.5 text-center dark:border-(--kr-jagae)`}
          >
            {view.stickLine}
          </p>
          <p className={`mt-2 ${KR_CAPTION} text-(--kr-text-muted)`}>
            {view.isPast || isFirstEdition ? localeCopy.pastSlipLine(view.kstDay) : copy.ordinal(view.drawIndex)}
          </p>
          {locale === "ko" || view.foreign === undefined ? (
            <div className="mt-4 flex gap-4 min-[1100px]:gap-6">
              <GradeFigure grade={view.grade} alt={gradeFigureAlt(view.grade, view.gradeName)} size="wide" />
              <div className="min-w-0">
                <h1 data-ux-key={uxKeyE20261119I2("02", "grade_name")} className={KR_DISPLAY}>
                  {view.gradeName}
                </h1>
                <p data-ux-key={uxKeyE20261220Result("grade_hanja")} lang="zh-Hant" className={GRADE_SEAL_CLASS}>
                  {view.gradeHanja}
                </p>
            </div>
            </div>
          ) : (
            <OmikujiForeignGrade view={view} foreign={view.foreign} locale={locale} size="wide" gradeKey={uxKeyE20261119I2("02", "grade_name")} />
          )}
        </Patch>
        <Patch tone="kr-saemosi" weave>
          <h2 className={`${KR_LABEL} text-(--kr-text-muted)`}>{slipCopy.poemHeading}</h2>
          <div className={`mt-2 ${KR_READING}${locale === "ko" ? "" : ` ${FOREIGN_VERSE_CLASS}`}`}>
            <p data-ux-key={uxKeyI3("02", "sijo_chojang")}>{chojang}</p>
            <p data-ux-key={uxKeyI3("02", "sijo_jungjang")}>{jungjang}</p>
            <p data-ux-key={uxKeyI3("02", "sijo_jongjang")}>{jongjang}</p>
          </div>
        </Patch>
        <Patch tone="kr-saemosi" weave>
          <h2 className={KR_BRAND}>{itemHeading}</h2>
          <dl data-ux-key={uxKeyE20261220Result("item_list")} aria-label={itemHeading} className="mt-2">
            {view.items.map(({ item, label, line, uxKey }) => (
              <div key={item} data-ux-key={uxKey} className="flex gap-3 border-b border-(--kr-seam-line) py-3 last:border-b-0 last:pb-0">
                <dt className={`${locale === "ko" ? "w-22" : "w-24"} shrink-0 ${KR_LABEL} pt-0.5`}>{label}</dt>
                <dd className={`min-w-0 ${KR_BODY}`}>{line}</dd>
              </div>
            ))}
          </dl>
        </Patch>
      </PatchGrid>
      <div className="min-w-0">
        <PatchGrid columns={1}>
          <Patch tone="kr-yeonjjok" weave>
            <p data-ux-key={UX_KEY_MAIN_PATH_GUIDE} className={KR_BODY}>
              {slipCopy.sajuLead}
            </p>
            <div className="mt-4">
              <OmikujiSajuCta grade={view.grade} href={sajuHref} label={slipCopy.sajuCta} className={KR_PRIMARY_BUTTON} />
            </div>
          </Patch>
        </PatchGrid>
        <OmikujiResultActions
          spec={buildSlipShareImageSpec(view, copy, locale)}
          url={shareUrl}
          grade={view.grade}
          texts={omikujiActionTexts(locale, view.gradeName, true)}
          saveVariant="outline"
        />
        <NextDraw view={view} redrawHref={redrawHref} copy={copy} nextDrawNote={slipCopy.nextDrawNote} />
        <p className={`mt-6 ${KR_CAPTION} text-(--kr-text-muted)`}>{slipCopy.entertainmentNote}</p>
      </div>
    </div>
  );
}

/** 다시 뽑기 자리다. 지난 날짜면 오늘 뽑으러 가는 링크, 오늘 세 번을 다 썼으면 안내 글이다. */
function NextDraw({ view, redrawHref, copy, nextDrawNote }: {
  view: OmikujiSlipResultView;
  redrawHref: string;
  copy: OmikujiResultCopy;
  nextDrawNote: string;
}): JSX.Element {
  if (view.isPast) {
    return (
      <Button variant="secondary" href={redrawHref} uxKey={uxKeyI4("02", "redraw_past")} className="mt-6">
        {copy.redrawPast}
      </Button>
    );
  }
  const left = redrawCount(view.remainingToday);
  if (left === null) return <p className={`mt-6 ${KR_LABEL}`}>{nextDrawNote}</p>;
  return (
    <Button variant="secondary" href={redrawHref} uxKey={uxKeyE20261119I2("02", "redraw")} className="mt-6">
      {copy.redraw(left)}
    </Button>
  );
}
