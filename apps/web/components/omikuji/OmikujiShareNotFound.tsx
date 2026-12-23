/**
 * 공유 페이지의 「찾을 수 없음」 보기다 (ADR-0041 2.3·6절, UX-omikuji-draw-i2-03). 서버 컴포넌트다.
 * 막다른 화면이라 뽑기 화면으로 가는 버튼을 유일한 행동인 주 버튼으로 둔다.
 * 보기 이벤트를 보내지 않는다. 공통 틀은 라우트가 두른다.
 */

import type { JSX } from "react";

import { KR_BODY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";

import type { OmikujiSharedCopy } from "./copy";
import { uxKeyE20261119I2, uxKeyI2 } from "./ux-key";

export function OmikujiShareNotFound(props: { copy: OmikujiSharedCopy; drawHref: string }): JSX.Element {
  const { copy, drawHref } = props;
  return (
    <PatchGrid columns={1} className="max-w-140 [overflow-wrap:anywhere]">
      <Patch tone="kr-saemosi" weave>
        <h1 data-ux-key={uxKeyE20261119I2("03", "not_found_title")} className={KR_HEADLINE}>
          {copy.notFoundTitle}
        </h1>
        <p data-ux-key={uxKeyI2("03", "not_found_message")} className={`mt-3 ${KR_BODY}`}>
          {copy.notFoundMessage}
        </p>
        <Button href={drawHref} uxKey={uxKeyE20261119I2("03", "not_found_link")} className="mt-6">
          {copy.notFoundLink}
        </Button>
      </Patch>
    </PatchGrid>
  );
}
