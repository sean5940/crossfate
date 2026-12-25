import { useState, type JSX, type ReactNode } from "react";

import { KR_BODY, KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { trackShareClick } from "@/components/share/share-surface";
import { Button } from "@/components/ui/Button";
import type { ShareSurface } from "@/lib/share/share-marker";

export interface ShareWords {
  share: string;
  note: string;
  copied: string;
  copyFailed: string;
}

/** 글과 주소를 보낸다. 기기의 공유 창을 먼저 쓰고 없으면 복사한다. `surface` 가 없으면 세지 않는다. */
export function ShareMessage({
  title,
  text,
  url,
  surface,
  words,
  uxKey,
  beside,
  look = "secondary",
}: {
  title: string;
  text: string;
  url: string;
  surface?: ShareSurface;
  words: ShareWords;
  uxKey: (name: string) => string;
  /** 보내기 버튼 옆에 나란히 놓을 버튼이다. */
  beside?: ReactNode;
  /** 그 화면의 주 행동이 보내기면 `primary` 다. */
  look?: "primary" | "secondary";
}): JSX.Element {
  const [notice, setNotice] = useState<"none" | "copied" | "copy_failed">("none");
  const message = `${text}\n${url}`;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      setNotice("copy_failed");
      return;
    }
    setNotice("copied");
    trackShareClick(surface, "copy");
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
    trackShareClick(surface, "native");
  }

  const send = (
    <Button variant={look} uxKey={uxKey("share")} onClick={() => void share()}>
      <KrIcon name="send" size={20} />
      {words.share}
    </Button>
  );
  return (
    <div className="mt-4 space-y-2">
      {beside ? (
        <div className="grid grid-cols-2 gap-2">
          {beside}
          {send}
        </div>
      ) : (
        send
      )}
      <p data-ux-key={uxKey("share_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
        {words.note}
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
            <p data-ux-key={uxKey("share_text")} className={`${KR_BODY} mt-1 break-all whitespace-pre-wrap select-all`}>
              {message}
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
