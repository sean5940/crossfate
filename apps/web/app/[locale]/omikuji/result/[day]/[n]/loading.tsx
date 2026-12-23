/**
 * 결과를 읽는 동안 보이는 화면이다(UX-crossfate-s3-design-md-03 loading). 자리만 잡고 움직이는 그림은 두지 않는다.
 * 이 파일이 있으면 본문이 흘러 나가므로 없는 기록의 응답 코드는 200 이 된다. 색인은 404 화면의 robots 메타가 막는다.
 */
import type { JSX } from "react";

import { OMIKUJI_HEAD_COPY_KO, OMIKUJI_SLIP_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { omikujiPath } from "@/server/omikuji/paths";

const BAR = "block bg-(--kr-skeleton) dark:bg-(--kr-ink-muted)";
const POEM_BARS = ["w-full", "w-11/12", "w-10/12"];
const ITEM_BARS = ["w-full", "w-10/12", "w-11/12", "w-9/12", "w-full"];

export default function Loading(): JSX.Element {
  return (
    <ScreenFrame
      locale="ko"
      pathname="/omikuji/result/0/0"
      open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
      title={
        <OmikujiFrameTitle
          title={OMIKUJI_HEAD_COPY_KO.resultTitle}
          backHref={omikujiPath()}
          backLabel={OMIKUJI_HEAD_COPY_KO.resultBack}
        />
      }
    >
      <p role="status" className="sr-only">
        {OMIKUJI_SLIP_RESULT_COPY_KO.opening}
      </p>
      <div aria-hidden="true" className="max-w-140">
        <PatchGrid columns={1}>
          <Patch tone="kr-yeonchija">
            <span className={`${BAR} h-10 w-full`} />
            <span className="mt-4 flex gap-4">
              <span className={`${BAR} size-38 shrink-0 min-[1100px]:size-60`} />
              <span className={`${BAR} h-10 w-20`} />
            </span>
          </Patch>
          <Patch tone="kr-saemosi" className="flex flex-col gap-4">
            {POEM_BARS.map((width) => (
              <span key={width} className={`${BAR} h-4 ${width}`} />
            ))}
          </Patch>
          <Patch tone="kr-saemosi" className="flex flex-col gap-6">
            {ITEM_BARS.map((width, index) => (
              <span key={index} className={`${BAR} h-4 ${width}`} />
            ))}
          </Patch>
        </PatchGrid>
      </div>
    </ScreenFrame>
  );
}
