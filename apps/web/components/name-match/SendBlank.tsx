/** 내 획수만 놓인 빈 칸을 보내는 단추다. 기기의 공유 창을 먼저 열고 없거나 열지 못하면 글과 주소를 복사한다. */
import { useState, type JSX } from "react";

import { KR_BODY, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { canNativeShare, copyShareUrl, nativeShare } from "@/components/omikuji/share-actions";
import { Button } from "@/components/ui/Button";
import type { NameMatchDeskCopy } from "@/content/name-match";
import { blankUrl } from "@/lib/name-match/link";

import { nameKey } from "./keys";

export function SendBlank({
  copy,
  strokes,
  pageUrl,
  label,
  variant = "primary",
  uxKey,
}: {
  copy: NameMatchDeskCopy["result"];
  /** 늘 「내 이름」 의 획수다. 상대 이름의 획수를 넘기지 않는다. */
  strokes: readonly number[];
  pageUrl: string;
  label: string;
  variant?: "primary" | "link";
  uxKey: string;
}): JSX.Element {
  const [sent, setSent] = useState<{ how: "copied" | "denied"; message: string } | null>(null);
  const url = blankUrl(pageUrl, strokes);
  const message = `${copy.shareText}\n${url}`;
  /** 이름을 바꾸면 앞서 복사한 주소의 안내를 내린다. */
  const notice = sent?.message === message ? sent.how : "none";

  async function send() {
    setSent(null);
    if (canNativeShare() && (await nativeShare({ url, file: null, text: copy.shareText })) !== "failed") return;
    setSent({ how: await copyShareUrl(message), message });
  }

  return (
    <>
      <Button variant={variant} uxKey={nameKey(uxKey)} onClick={() => void send()} className={variant === "link" ? "mt-1" : ""}>
        {variant === "link" ? null : <KrIcon name="send" size={20} />}
        {label}
      </Button>
      <div role="status" className={KR_LABEL}>
        {notice === "none" ? null : <p className="mt-2">{notice === "copied" ? copy.copied : copy.copyFailed}</p>}
        {notice === "denied" ? <p className={`${KR_BODY} mt-1 break-all whitespace-pre-line select-all`}>{message}</p> : null}
      </div>
    </>
  );
}
