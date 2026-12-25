import { useState, type JSX } from "react";

import type { TaekilPurpose } from "@crossfate/engines/date-tools";

import { KR_BODY, KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { markedShareUrl, trackShareClick } from "@/components/share/share-surface";
import { ShareViewTracker } from "@/components/share/ShareViewTracker";
import { Button } from "@/components/ui/Button";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { dateToolHref } from "@/lib/date-tools/entries";

import { dateToolKey } from "./messages";
import { taekilShareText, type SharedPick } from "./share-text";

const key = (name: string) => dateToolKey("taekil", name);

/** 고른 날을 글로 보낸다. 기기의 공유 창을 먼저 쓰고 없으면 복사한다. 주소에는 화면 표지만 붙는다. */
export function TaekilShare({
  copy,
  purpose,
  picks,
}: {
  copy: DateToolScreenCopy;
  purpose: TaekilPurpose;
  picks: readonly SharedPick[];
}): JSX.Element {
  const words = copy.taekil;
  const [notice, setNotice] = useState<"none" | "copied" | "copy_failed">("none");
  const { title, text } = taekilShareText(copy, purpose, picks);
  // 결과는 브라우저에서만 그리므로 렌더 중에 주소를 읽어도 서버와 어긋나지 않는다.
  const url = markedShareUrl(`${window.location.origin}${dateToolHref("taekil", copy.locale)}`, "taekil");
  const message = `${text}\n${url}`;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      setNotice("copy_failed");
      return;
    }
    setNotice("copied");
    trackShareClick("taekil", "copy");
  }

  async function share() {
    setNotice("none");
    if (typeof navigator.share !== "function") return copyMessage();
    try {
      await navigator.share({ title, text, url });
    } catch (error) {
      // 창을 닫았거나 이미 열려 있으면 끝낸 것으로 본다. 창을 열지 못했을 때만 복사로 넘어간다.
      const name = (error as { name?: unknown } | null)?.name;
      if (name === "AbortError" || name === "InvalidStateError") return;
      return copyMessage();
    }
    trackShareClick("taekil", "native");
  }

  return (
    <ShareViewTracker surface="taekil">
      <div className="mt-4 space-y-2">
        <Button variant="secondary" uxKey={key("share")} onClick={() => void share()}>
          <KrIcon name="send" size={20} />
          {words.share}
        </Button>
        <p data-ux-key={key("share_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
          {words.shareNote}
        </p>
        <div role="status" className={KR_LABEL}>
          {notice === "copied" ? (
            <p className="flex items-center gap-1.5">
              <KrIcon name="check" size={20} />
              {words.copied}
            </p>
          ) : null}
          {notice === "copy_failed" ? (
            <>
              <p>{words.copyFailed}</p>
              <p data-ux-key={key("share_text")} className={`${KR_BODY} mt-1 break-all whitespace-pre-wrap select-all`}>
                {message}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </ShareViewTracker>
  );
}
