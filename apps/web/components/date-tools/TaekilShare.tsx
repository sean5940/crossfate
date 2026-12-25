import type { JSX } from "react";

import type { TaekilPurpose } from "@crossfate/engines/date-tools";

import { markedShareUrl } from "@/components/share/share-surface";
import { ShareViewTracker } from "@/components/share/ShareViewTracker";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { dateToolHref } from "@/lib/date-tools/entries";

import { dateToolKey } from "./messages";
import { taekilShareText, type SharedPick } from "./share-text";
import { ShareMessage } from "./ShareMessage";

const key = (name: string) => dateToolKey("taekil", name);

/** 고른 날을 글로 보낸다. 주소에는 화면 표지만 붙는다. */
export function TaekilShare({
  copy,
  purpose,
  picks,
}: {
  copy: DateToolScreenCopy;
  purpose: TaekilPurpose;
  picks: readonly SharedPick[];
}): JSX.Element {
  const { share, shareNote: note, copied, copyFailed } = copy.taekil;
  const { title, text } = taekilShareText(copy, purpose, picks);
  // 결과는 브라우저에서만 그리므로 렌더 중에 주소를 읽어도 서버와 어긋나지 않는다.
  const url = markedShareUrl(`${window.location.origin}${dateToolHref("taekil", copy.locale)}`, "taekil");
  return (
    <ShareViewTracker surface="taekil">
      <ShareMessage title={title} text={text} url={url} surface="taekil" words={{ share, note, copied, copyFailed }} uxKey={key} />
    </ShareViewTracker>
  );
}
