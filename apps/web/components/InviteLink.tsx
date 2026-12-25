"use client";

import { useState } from "react";

import { useI18n } from "@/i18n/client";
import { publicPath } from "@/i18n/public-path";
import { tagShareUrl } from "@/lib/traffic/share-tag";

import { formUxKey } from "./forms/PrivacySummary";
import { Button } from "./ui/Button";

/** 초대 링크를 복사해 상대에게 보낸다. */
export function InviteLink({ readingId }: { readingId: string }) {
  const { locale, t: messages } = useI18n();
  const t = messages.inviteLink;
  const [copied, setCopied] = useState(false);

  // 초대받은 사람도 초대한 사람과 같은 언어로 연다.
  const url =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${publicPath(locale, `/invite/${readingId}`)}`;

  // 나가는 링크에는 실제로 나간 수단의 표지를 붙인다(ADR-0034 2.1). 공유 시트가 없어 복사로 대신해도 copy 다.
  async function copy() {
    try {
      await navigator.clipboard.writeText(tagShareUrl(url, "copy"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드를 못 쓰면 주소창에서 직접 복사하면 된다.
    }
  }

  // 메신저로 바로 보내는 길이 복사보다 짧다. 공유 시트가 없는 브라우저는 복사로 대신한다.
  async function share() {
    if (typeof navigator.share !== "function") {
      await copy();
      return;
    }
    try {
      // 받는 사람이 읽을 글이다. 상자의 이름과 설명(`title`·`body`)은 보내는 사람에게 하는 말이라 내보내지 않는다.
      await navigator.share({ title: messages.share.match.shareTitle, text: t.shareText, url: tagShareUrl(url, "native") });
    } catch {
      // 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  // 상자·이름·주소 줄은 감싼 `SendLinkBox` 가 그린다. 여기서는 버튼 한 쌍만 낸다.
  return (
    <>
      <Button variant="secondary" onClick={share} uxKey={formUxKey("06", "send_link_share")}>
        {messages.share.share}
      </Button>
      <Button variant="secondary" onClick={copy} uxKey={formUxKey("06", "send_link_copy")}>
        <span aria-live="polite">{copied ? t.copied : t.copy}</span>
      </Button>
    </>
  );
}
