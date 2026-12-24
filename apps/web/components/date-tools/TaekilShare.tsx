import { useState, type JSX } from "react";

import type { TaekilPurpose } from "@crossfate/engines/date-tools";

import { KR_BODY, KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { markedShareUrl, trackShareClick } from "@/components/share/share-surface";
import { ShareViewTracker } from "@/components/share/ShareViewTracker";
import { Button } from "@/components/ui/Button";
import { dateToolHref } from "@/lib/date-tools/entries";

import { dateToolKey } from "./messages";
import { taekilShareText, type SharedPick } from "./share-text";

const key = (name: string) => dateToolKey("taekil", name);

/** 고른 날을 글로 보낸다. 기기의 공유 창을 먼저 쓰고 없으면 복사한다. 주소에는 화면 표지만 붙는다. */
export function TaekilShare({ purpose, picks }: { purpose: TaekilPurpose; picks: readonly SharedPick[] }): JSX.Element {
  const [notice, setNotice] = useState<"none" | "copied" | "copy_failed">("none");
  const { title, text } = taekilShareText(purpose, picks);
  // 결과는 브라우저에서만 그리므로 렌더 중에 주소를 읽어도 서버와 어긋나지 않는다.
  const url = markedShareUrl(`${window.location.origin}${dateToolHref("taekil")}`, "taekil");
  const message = `${text}\n${url}`;

  async function copy() {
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
    if (typeof navigator.share !== "function") return copy();
    try {
      await navigator.share({ title, text, url });
    } catch (error) {
      // 창을 닫았거나 이미 열려 있으면 끝낸 것으로 본다. 창을 열지 못했을 때만 복사로 넘어간다.
      const name = (error as { name?: unknown } | null)?.name;
      if (name === "AbortError" || name === "InvalidStateError") return;
      return copy();
    }
    trackShareClick("taekil", "native");
  }

  return (
    <ShareViewTracker surface="taekil">
      <div className="mt-4 space-y-2">
        <Button variant="secondary" uxKey={key("share")} onClick={() => void share()}>
          <KrIcon name="send" size={20} />
          가족에게 보내기
        </Button>
        <p data-ux-key={key("share_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
          고른 날짜만 보내요. 생년월일은 들어가지 않아요.
        </p>
        <div role="status" className={KR_LABEL}>
          {notice === "copied" ? (
            <p className="flex items-center gap-1.5">
              <KrIcon name="check" size={20} />
              날짜를 복사했어요. 대화창에 붙여 넣어 주세요.
            </p>
          ) : null}
          {notice === "copy_failed" ? (
            <>
              <p>복사하지 못했어요. 아래 글을 길게 눌러 복사해 주세요.</p>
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
