"use client";

import type { JSX } from "react";

import { useLinkShare } from "@/components/share/use-link-share";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/i18n/client";

import { recipientUxKey } from "./ux-key";

/**
 * 결과를 만든 사람이 유형 조각에서 바로 보내는 단추다. 아래 공유 상자와 같은 주소·같은 누름 이벤트를 쓴다.
 * 노출 이벤트(`share_view`)는 화면마다 한 번이라 공유 상자만 보낸다.
 */
export function SendResultButton({ resultId, label }: { resultId: string; label: string }): JSX.Element {
  const { t } = useI18n();
  const { copied, share } = useLinkShare({
    path: `/result/${resultId}`,
    surface: "result",
    title: t.share.shareTitle,
    text: t.share.shareText,
  });
  return (
    <Button variant="secondary" uxKey={recipientUxKey("01", "send_button")} onClick={share} className="w-auto!">
      {copied ? t.share.copied : label}
    </Button>
  );
}
