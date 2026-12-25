/**
 * 결과별 공유 페이지 본문이다 (ADR-0041 2.3·6절, UX-omikuji-draw-i2-03). 서버 컴포넌트다.
 *
 * 날짜 줄 → 단계 이름 → 화선지 판 → 풀이 첫 문장 → 구분선 아래 안내 한 줄과 「나도 뽑아 보기」 차례로 그린다.
 * 받은 사람이 할 일은 뽑으러 가는 것 하나라 저장·공유·다시 뽑기·본편 길은 두지 않는다.
 * 화선지 판 안은 수묵화 → 시조 세 줄 → 낙관 차례이고 낙관은 수묵화 오른쪽 위에 겹쳐 찍는다.
 * 수묵화 칸을 낮게 둬 375px 첫 화면 안에 주 버튼이 들게 한다(UXDR-0033).
 */

import type { JSX } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_READING } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { OMIKUJI_GRADE_NAMES_KO } from "@/server/omikuji/grades";
import type { OmikujiLocale } from "@/server/omikuji/paths";
import type { OmikujiSharedView } from "@/server/omikuji/result-view";

import type { OmikujiSharedCopy } from "./copy";
import { omikujiCopy } from "./copy-by-locale";
import { OMIKUJI_LEGACY_NOTE_EN } from "./copy.en";
import { INK_ART_GROUND_CLASS, LEGACY_PAPER_CLASS, LEGACY_SEAL_ON_ART_CLASS } from "./legacy-paper";
import { uxKeyE20261119I2, uxKeyI2 } from "./ux-key";

const key = (element: string) => uxKeyI2("03", element);

export function OmikujiShared(props: {
  view: OmikujiSharedView;
  copy: OmikujiSharedCopy;
  drawHref: string;
  locale?: OmikujiLocale;
}): JSX.Element {
  const { view, copy, drawHref, locale = "ko" } = props;
  // 옛 판의 시조와 풀이는 한국어뿐이다. 영어 화면에서는 원문임을 밝히고 언어를 표시한다.
  const original = locale === "ko" ? undefined : "ko";
  const [chojang, jungjang, jongjang] = view.sijo;
  return (
    <div className="max-w-140 [overflow-wrap:anywhere]">
      <TrackOnMount event="omikuji_shared_view" params={{ grade: view.grade }} />
      <p data-ux-key={uxKeyE20261119I2("03", "shared_date")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
        {omikujiCopy(locale).drawDate(view.kstDay)}
      </p>
      <h1 data-ux-key={uxKeyE20261119I2("03", "grade_name")} className={`mt-1 ${KR_DISPLAY}`}>
        {view.gradeName}
      </h1>
      <figure data-ux-key={key("result_art")} className={`${LEGACY_PAPER_CLASS} mt-4`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
        <img
          data-ux-key={uxKeyE20261119I2("03", "ink_art")}
          src={view.inkSrc}
          alt={view.inkAlt}
          className={`h-24 w-full object-contain ${INK_ART_GROUND_CLASS}`}
        />
        <div lang={original} className={`mt-3 ${KR_READING}`}>
          <p data-ux-key={key("sijo_chojang")}>{chojang}</p>
          <p data-ux-key={key("sijo_jungjang")}>{jungjang}</p>
          <p data-ux-key={key("sijo_jongjang")}>{jongjang}</p>
        </div>
        <span aria-hidden="true" className={`absolute top-4 right-4 ${LEGACY_SEAL_ON_ART_CLASS}`}>
          {OMIKUJI_GRADE_NAMES_KO[view.grade]}
        </span>
      </figure>
      {original !== undefined && <p className={`mt-4 ${KR_CAPTION} text-(--kr-text-muted)`}>{OMIKUJI_LEGACY_NOTE_EN}</p>}
      <p lang={original} data-ux-key={uxKeyE20261119I2("03", "reading_summary")} className={`mt-4 ${KR_BODY}`}>
        {view.readingSummary}
      </p>
      <div className="mt-4 border-t border-(--kr-seam-line) pt-4">
        <p className={KR_BODY}>{copy.tryHint}</p>
        <Button href={drawHref} uxKey={uxKeyE20261119I2("03", "join_draw")} className="mt-3">
          {copy.tryButton}
        </Button>
      </div>
    </div>
  );
}
