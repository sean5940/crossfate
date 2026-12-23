/**
 * 뽑기 결과를 열지 못했을 때의 오류 상태다 (ADR-0042 6절, UX-crossfate-s3-design-md-03 error). 서버 컴포넌트다.
 * 기록을 찾지 못한 404 화면(`not-found.tsx`)과 문구·저장소 오류가 이 화면 하나를 함께 쓴다. 공통 틀은 라우트가 두른다.
 * 채운 버튼은 같은 주소를 다시 부르고 테두리 링크는 뽑기 화면으로 간다. 이벤트를 보내지 않고 쿠키를 읽지 않는다.
 */

import type { JSX } from "react";

import { KR_BODY, KR_HEADLINE, KR_PRIMARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { omikujiPath } from "@/server/omikuji/paths";

import { OMIKUJI_SLIP_RESULT_COPY_KO, type OmikujiSlipResultCopy } from "./copy";
import { OmikujiReloadButton } from "./OmikujiReloadButton";
import { uxKeyE20261220I2Result } from "./ux-key";

export function OmikujiResultNotFound(props: { copy?: OmikujiSlipResultCopy; drawHref?: string }): JSX.Element {
  const { copy = OMIKUJI_SLIP_RESULT_COPY_KO, drawHref = omikujiPath() } = props;
  return (
    <div className="max-w-140 [overflow-wrap:anywhere]">
      {/* 404 응답에도 색인·링크 따라가기 제외를 본문으로 단다(React 19 가 head 로 올린다). ADR-0044 2.1 */}
      <meta name="robots" content="noindex, nofollow" />
      <PatchGrid columns={3}>
        <Blank className="col-span-2 h-22 bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)" />
        <Blank className="bg-(--kr-yeonchija) dark:bg-(--kr-ottchil-raised)" />
        <Patch tone="kr-saemosi" weave className="col-span-3">
          <div role="alert" className="flex gap-3 text-(--kr-somok) dark:text-(--kr-mosi)">
            <KrIcon name="warning" size={24} className="mt-1 shrink-0" />
            <h1 data-ux-key={uxKeyE20261220I2Result("open_fail")} className={`min-w-0 ${KR_HEADLINE}`}>
              {copy.openFail}
            </h1>
          </div>
          <p className={`mt-3 ${KR_BODY}`}>{copy.openFailKept}</p>
          <OmikujiReloadButton
            label={copy.openRetry}
            uxKey={uxKeyE20261220I2Result("open_retry")}
            className={`${KR_PRIMARY_BUTTON} mt-6`}
          />
          <Button variant="secondary" href={drawHref} uxKey={uxKeyE20261220I2Result("back_to_draw")} className="mt-3">
            {copy.backToDraw}
          </Button>
        </Patch>
        <Blank className="h-14 bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)" />
        <Blank className="col-span-2 bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)" />
      </PatchGrid>
    </div>
  );
}

/** 등급 그림이 없는 자리를 채우는 빈 조각이다. */
function Blank({ className }: { className: string }): JSX.Element {
  return <span aria-hidden="true" className={`block min-w-0 ${className}`} />;
}
