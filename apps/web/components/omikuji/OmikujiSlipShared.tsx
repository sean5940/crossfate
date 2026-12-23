/**
 * 열 등급 판 공유 페이지 본문이다 (ADR-0069 2.6). 서버 컴포넌트다.
 *
 * 날짜 줄 → 등급 이름과 한자 → 그림 → 시조 세 줄 → 첫 항목 한 줄 → 구분선 아래 안내와 「나도 뽑아 보기」 차례다.
 * 받은 사람이 할 일은 뽑으러 가는 것 하나라 저장·공유·다시 뽑기·본편 길은 두지 않는다(옛 판 `OmikujiShared` 와 같다).
 * 막대 번호는 뽑은 사람의 화면에만 두고 공유 페이지에는 그리지 않는다.
 */

import type { JSX } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_READING } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { formatDrawDateKo } from "@/server/omikuji/paths";
import type { OmikujiSlipSharedView } from "@/server/omikuji/result-view";

import type { OmikujiSharedCopy } from "./copy";
import { INK_ART_GROUND_CLASS } from "./legacy-paper";
import { uxKeyE20261119I2, uxKeyE20261220Result, uxKeyI2 } from "./ux-key";

const key = (element: string) => uxKeyI2("03", element);

export function OmikujiSlipShared(props: {
  view: OmikujiSlipSharedView;
  copy: OmikujiSharedCopy;
  drawHref: string;
}): JSX.Element {
  const { view, copy, drawHref } = props;
  const [chojang, jungjang, jongjang] = view.poem;
  const first = view.items[0];
  return (
    <div className="max-w-140 [overflow-wrap:anywhere]">
      <TrackOnMount event="omikuji_shared_view" params={{ grade: view.grade }} />
      <p data-ux-key={uxKeyE20261119I2("03", "shared_date")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
        {formatDrawDateKo(view.kstDay)}
      </p>
      <div className="mt-1 flex items-baseline gap-3">
        <h1 data-ux-key={uxKeyE20261119I2("03", "grade_name")} className={KR_DISPLAY}>
          {view.gradeName}
        </h1>
        <p
          data-ux-key={uxKeyE20261220Result("grade_hanja")}
          lang="zh-Hant"
          className="font-[family-name:var(--kr-font-seal)] text-[24px] leading-[32px] font-bold text-(--kr-hongwha) dark:text-(--kr-jagae-pink)"
        >
          {view.gradeHanja}
        </p>
      </div>
      <PatchGrid columns={1} className="mt-4">
        <Patch tone="kr-saemosi" weave>
          <figure data-ux-key={key("result_art")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
            <img
              src={view.art.src}
              alt={view.art.alt}
              className={`mx-auto block h-28 w-full object-contain ${INK_ART_GROUND_CLASS}`}
            />
            <div className={`mt-3 ${KR_READING}`}>
              <p data-ux-key={key("sijo_chojang")}>{chojang}</p>
              <p data-ux-key={key("sijo_jungjang")}>{jungjang}</p>
              <p data-ux-key={key("sijo_jongjang")}>{jongjang}</p>
            </div>
          </figure>
        </Patch>
      </PatchGrid>
      {first !== undefined && (
        <p data-ux-key={uxKeyE20261119I2("03", "reading_summary")} className={`mt-4 ${KR_BODY}`}>
          <span className="font-bold">{first.label}</span> {first.line}
        </p>
      )}
      <div className="mt-4 border-t border-(--kr-seam-line) pt-4">
        <p className={KR_BODY}>{copy.tryHint}</p>
        <Button href={drawHref} uxKey={uxKeyE20261119I2("03", "join_draw")} className="mt-3">
          {copy.tryButton}
        </Button>
      </div>
    </div>
  );
}
