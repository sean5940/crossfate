/**
 * 공유 링크로 남의 결과를 연 사람이 가장 먼저 보는 조각이다. 서버 컴포넌트다.
 *
 * 공유 그림에서 본 유형 이름을 먼저 보이고 바로 아래에서 자기 생년월일을 넣으러 간다.
 * 본문(`result_body`) 차례는 정해져 있어 그 밖, 제목 바로 아래에 둔다. 여기 실리는 값은 모두 본문에도 있다.
 */
import type { JSX } from "react";
import type { Locale } from "@crossfate/narrate";

import { KR_BODY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { localePath } from "@/i18n/config";

import { matchWithLabel, recipientCopy, typeOfLabel } from "./copy";
import { recipientUxKey } from "./ux-key";

export function RecipientResultEntry({
  locale,
  resultId,
  nickname,
  typeName,
  typeImageSrc,
  birthCellName,
}: {
  locale: Locale;
  resultId: string;
  nickname: string | undefined;
  typeName: string;
  typeImageSrc: string;
  birthCellName: string | undefined;
}): JSX.Element {
  const copy = recipientCopy(locale);
  return (
    // 두 단 폭에서는 아래 본문의 왼쪽 단과 폭이 같다. 좁은 폭의 틀은 이 값보다 좁아 영향이 없다.
    <PatchGrid columns={1} className="mb-8 max-w-(--result-frame-single)">
      {/* 채운 단추의 경계가 어두운 쑥색 위에서 흐려져 치자 톤을 쓴다. */}
      <Patch tone="kr-yeonchija" weave uxKey={recipientUxKey("01", "entry")}>
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={typeImageSrc} alt="" width={96} height={96} className={`size-24 shrink-0 ${TYPE_ART_FRAME_CLASS}`} />
          <div className="min-w-0 break-keep wrap-break-word">
            <p className={KR_LABEL}>{typeOfLabel(locale, nickname)}</p>
            <h2 className={`${KR_HEADLINE} mt-1 text-balance`}>{typeName}</h2>
            {birthCellName && <p className={`${KR_LABEL} mt-1`}>{birthCellName}</p>}
          </div>
        </div>
        <p className={`${KR_BODY} mt-4 break-keep`}>{copy.entryBody}</p>
        <Button href={localePath(locale, `/invite/${resultId}`)} uxKey={recipientUxKey("01", "match_button")} className="mt-3">
          {matchWithLabel(locale, nickname)}
        </Button>
        {/* 링크의 누르는 높이 48 은 두고 글자 아래에 남는 만큼 당겨 조각의 위아래 여백을 맞춘다. */}
        <div className="mt-1 -mb-3 text-center">
          <Button variant="link" href={localePath(locale, "/birth")} uxKey={recipientUxKey("01", "own_reading")}>
            {copy.ownReading}
          </Button>
        </div>
      </Patch>
    </PatchGrid>
  );
}
