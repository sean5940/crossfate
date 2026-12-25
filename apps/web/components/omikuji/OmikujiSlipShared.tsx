/**
 * 열 등급 판 공유 페이지 본문이다 (ADR-0069 2.6). 서버 컴포넌트다.
 *
 * 연치자 조각(날짜 줄 → 등급 그림과 이름·한자 낙관) → 모시 조각(「나도 뽑아 보기」 와 안내) → 모시 조각(시조 세 줄 → 첫 항목 한 줄) 차례다.
 * 받은 사람이 처음 보는 화면에 단추가 들어오게 시조보다 먼저 둔다.
 * 뽑은 사람이 본 결과 화면(`OmikujiSlipResult`)과 같은 그림과 짜임이라 받은 사람이 같은 결과를 본다.
 * 받은 사람이 할 일은 뽑으러 가는 것 하나라 저장·공유·다시 뽑기·본편 길은 두지 않는다(옛 판 `OmikujiShared` 와 같다).
 * 막대 번호는 뽑은 사람의 화면에만 두고 공유 페이지에는 그리지 않는다.
 */

import type { JSX } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_READING } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { OmikujiLocale } from "@/server/omikuji/paths";
import type { OmikujiSlipSharedView } from "@/server/omikuji/result-view";

import type { OmikujiSharedCopy } from "./copy";
import { omikujiCopy } from "./copy-by-locale";
import { gradeFigureAlt } from "./grade-figure";
import { GradeFigure } from "./GradeFigure";
import { GRADE_SEAL_CLASS } from "./grade-seal";
import { FOREIGN_VERSE_CLASS, OmikujiForeignGrade } from "./OmikujiForeignGrade";
import { uxKeyE20261119I2, uxKeyE20261220Result, uxKeyI2 } from "./ux-key";

const key = (element: string) => uxKeyI2("03", element);

export function OmikujiSlipShared(props: {
  view: OmikujiSlipSharedView;
  copy: OmikujiSharedCopy;
  drawHref: string;
  locale?: OmikujiLocale;
}): JSX.Element {
  const { view, copy, drawHref, locale = "ko" } = props;
  const [chojang, jungjang, jongjang] = view.poem;
  const first = view.items[0];
  return (
    <div className="max-w-140 [overflow-wrap:anywhere]">
      <TrackOnMount event="omikuji_shared_view" params={{ grade: view.grade }} />
      <PatchGrid columns={1}>
        <Patch tone="kr-yeonchija" weave>
          <p data-ux-key={uxKeyE20261119I2("03", "shared_date")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
            {omikujiCopy(locale).drawDate(view.kstDay)}
          </p>
          {locale === "ko" || view.foreign === undefined ? (
            <div className="mt-3 flex gap-4">
              <figure data-ux-key={key("result_art")} className="shrink-0">
                <GradeFigure grade={view.grade} alt={gradeFigureAlt(view.grade, view.gradeName)} size="narrow" />
              </figure>
              <div className="min-w-0">
                <h1 data-ux-key={uxKeyE20261119I2("03", "grade_name")} className={KR_DISPLAY}>
                  {view.gradeName}
                </h1>
                <p data-ux-key={uxKeyE20261220Result("grade_hanja")} lang="zh-Hant" className={GRADE_SEAL_CLASS}>
                  {view.gradeHanja}
                </p>
            </div>
            </div>
          ) : (
            <OmikujiForeignGrade view={view} foreign={view.foreign} locale={locale} size="narrow" gradeKey={uxKeyE20261119I2("03", "grade_name")} />
          )}
        </Patch>
        {/* 등급 조각과 색이 같으면 한 덩어리로 보인다. 연쑥은 어두운 판에서 단추와의 대비가 3 에 못 미친다(2.76). */}
        {/* 영어 안내는 석 줄이라 단추를 먼저 둬야 쿠키 안내 위에 보인다. */}
        <Patch tone="kr-saemosi" weave>
          <Button href={drawHref} uxKey={uxKeyE20261119I2("03", "join_draw")}>
            {copy.tryButton}
          </Button>
          <p className={`mt-3 ${KR_BODY}`}>{copy.tryHint}</p>
        </Patch>
        <Patch tone="kr-saemosi" weave>
          <div className={locale === "ko" ? KR_READING : `${KR_READING} ${FOREIGN_VERSE_CLASS}`}>
            <p data-ux-key={key("sijo_chojang")}>{chojang}</p>
            <p data-ux-key={key("sijo_jungjang")}>{jungjang}</p>
            <p data-ux-key={key("sijo_jongjang")}>{jongjang}</p>
          </div>
          {first !== undefined && (
            <p data-ux-key={uxKeyE20261119I2("03", "reading_summary")} className={`mt-4 border-t border-(--kr-seam-line) pt-4 ${KR_BODY}`}>
              <span className="font-bold">{first.label}</span> {first.line}
            </p>
          )}
        </Patch>
      </PatchGrid>
    </div>
  );
}
