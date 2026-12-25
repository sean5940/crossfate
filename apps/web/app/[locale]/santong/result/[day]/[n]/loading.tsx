/**
 * 결과를 읽는 동안 보이는 화면이다(UX-crossfate-s3-design-md-03 loading). 자리만 잡고 움직이는 그림은 두지 않는다.
 * 이 파일이 있으면 본문이 흘러 나가므로 없는 기록의 응답 코드는 200 이 된다. 색인은 404 화면의 robots 메타가 막는다.
 * `open` 은 빈 목록으로 넘긴다. 이 화면이 본문과 한 HTML 에 함께 실려 언어 고르기가 둘이 되기 때문이다.
 */
import type { JSX } from "react";

import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { OmikujiLocalePick } from "@/components/omikuji/OmikujiLocalePick";
import { screensByLocale } from "@/components/omikuji/screens-by-locale";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { omikujiPath, type OmikujiLocale } from "@/server/omikuji/paths";

const BAR = "block bg-(--kr-skeleton) dark:bg-(--kr-ink-muted)";
const POEM_BARS = ["w-full", "w-11/12", "w-10/12"];
const ITEM_BARS = ["w-full", "w-10/12", "w-11/12", "w-9/12", "w-full"];

export default function Loading(): JSX.Element {
  return <OmikujiLocalePick screens={screensByLocale((locale) => <Screen locale={locale} />)} />;
}

function Screen({ locale }: { locale: OmikujiLocale }): JSX.Element {
  const { head, slipResult } = omikujiCopy(locale);
  return (
    <ScreenFrame
      locale={locale}
      pathname={`${omikujiPath(locale)}/result/0/0`}
      open={[]}
      title={<OmikujiFrameTitle title={head.resultTitle} backHref={omikujiPath(locale)} backLabel={head.resultBack} />}
    >
      <p role="status" className="sr-only">
        {slipResult.opening}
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
