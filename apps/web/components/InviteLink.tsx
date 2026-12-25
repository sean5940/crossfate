"use client";

import type { JSX } from "react";

import { useI18n } from "@/i18n/client";
import type { SendCopy } from "@/i18n/friend-board";
import { publicPath } from "@/i18n/public-path";
import { tagShareUrl } from "@/lib/traffic/share-tag";

import { formUxKey } from "./forms/PrivacySummary";
import { KR_LABEL } from "./newyear/kr-ui";
import { CopyNoticeLine, useSendLink } from "./share/send-link";
import { Button } from "./ui/Button";

/** 안내가 없는 동안에는 자리를 차지하지 않는다. 화면을 읽어 주는 도구가 바뀐 글을 알아채게 요소는 남겨 둔다. */
const COPY_NOTICE_CLASS = `${KR_LABEL} [&:not(:empty)]:mt-3`;

/** 초대 링크 하나를 여러 친구에게 보내는 단추 한 쌍이다. 상자와 주소 줄은 감싼 `SendLinkBox` 가 그린다. */
export function InviteLink({
  readingId,
  copy,
  image,
  kakaoKey,
}: {
  readingId: string;
  copy: SendCopy;
  /** 카카오톡 말풍선에 싣는 그림의 경로 */
  image: string;
  kakaoKey: string | null;
}): JSX.Element {
  const { locale, t } = useI18n();
  const { shareText, copy: copyLabel } = t.inviteLink;
  // 초대받은 사람도 초대한 사람과 같은 언어로 연다. 나가는 링크에는 실제로 나간 수단의 표지를 붙인다(ADR-0034 2.1).
  const { opening, send, copyLink, notice } = useSendLink({
    url: publicPath(locale, `/invite/${readingId}`),
    text: shareText,
    image,
    kakaoKey,
    tag: tagShareUrl,
  });

  return (
    <>
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-2">
        <Button aria-disabled={opening || undefined} onClick={send} uxKey={formUxKey("06", "send_link_share")} className="px-3! aria-disabled:opacity-60">
          {copy.send}
        </Button>
        <Button
          variant="secondary"
          onClick={copyLink}
          uxKey={formUxKey("06", "send_link_copy")}
          // 좁은 단추에 맞춰 줄인 이름은 무엇을 복사하는지 빠져 있다.
          aria-label={copy.copyAria === copyLabel ? undefined : copy.copyAria}
          className="px-3!"
        >
          {copyLabel}
        </Button>
      </div>
      <CopyNoticeLine notice={notice} copied={{ text: copy.textCopied, link: copy.linkCopied }} copyFailed={copy.copyFailed} className={COPY_NOTICE_CLASS} />
    </>
  );
}
