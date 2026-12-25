"use client";

/**
 * 종 넘기기 단추다. 카카오톡, 기기 공유 창, 주소 복사 차례로 되는 길을 쓴다.
 * 넘기는 주소에는 울린 횟수(`n`)만 싣는다. 받은 사람은 그다음 번째부터 친다. 분석 이벤트는 보내지 않는다.
 */
import { useState, useSyncExternalStore, type JSX } from "react";

import { KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { canNativeShare, copyShareUrl, nativeShare } from "@/components/omikuji/share-actions";
import type { BellShareCopy } from "@/content/bell";
import { bellPreviewSrc } from "@/lib/bell/art";
import { fillBell } from "@/lib/bell/fill";
import { piecesOf } from "@/lib/bell/pieces";
import { kakaoShareArgs, sendKakaoShare, useKakaoShare } from "@/lib/share/kakao";

const never = () => () => {};

/** 넘기는 주소다. 표지는 착지 기록이 이미 받는 두 가지만 붙인다. */
export function bellPassUrl(pageUrl: string, strikes: number): string {
  const url = new URL(pageUrl);
  if (strikes > 0) url.searchParams.set("n", String(strikes));
  url.searchParams.set("utm_source", "bell_share");
  url.searchParams.set("utm_medium", "share");
  return url.toString();
}

export function BellShare({
  copy,
  pageUrl,
  strikes,
  goal,
  kakaoKey,
  quiet,
  together = false,
}: {
  copy: BellShareCopy;
  pageUrl: string;
  strikes: number;
  goal: number;
  kakaoKey: string | null;
  /** 채운 단추가 따로 있는 때다. */
  quiet: boolean;
  /** 여럿이 치는 종이다. 횟수를 서버가 세므로 주소에 싣지 않는다. */
  together?: boolean;
}): JSX.Element {
  const kakao = useKakaoShare(kakaoKey);
  const canShare = useSyncExternalStore(never, () => canNativeShare(), () => false);
  const [notice, setNotice] = useState<"none" | "copied" | "failed">("none");
  const url = bellPassUrl(pageUrl, together ? 0 : strikes);
  const text = strikes >= goal ? copy.doneText : fillBell(together ? copy.roomText : copy.passText, { n: strikes, next: strikes + 1 });

  const copyUrl = async () => setNotice((await copyShareUrl(url)) === "copied" ? "copied" : "failed");

  const pass = async () => {
    setNotice("none");
    if (kakao === "ready") {
      const imageUrl = new URL(bellPreviewSrc(piecesOf(strikes, goal)), pageUrl).toString();
      if (sendKakaoShare(kakaoShareArgs({ url, title: text, imageUrl }))) return;
    }
    if (canShare && (await nativeShare({ url, file: null, text })) !== "failed") return;
    await copyUrl();
  };

  return (
    <div className="grid gap-2">
      <button type="button" onClick={() => void pass()} data-ux-key="ux.bell.01.pass" className={quiet ? KR_SECONDARY_BUTTON : KR_PRIMARY_BUTTON}>
        <KrIcon name="send" size={20} />
        {copy.pass}
      </button>
      {kakao === "ready" || canShare ? (
        <button type="button" onClick={() => void copyUrl()} data-ux-key="ux.bell.01.copy" className={`${KR_LABEL} mx-auto inline-flex min-h-12 items-center gap-1.5 px-4 underline underline-offset-4`}>
          <KrIcon name="link" size={20} />
          {copy.copy}
        </button>
      ) : null}
      <div role="status" className={`${KR_LABEL} text-center`}>
        {notice === "copied" ? <p>{copy.copied}</p> : null}
        {notice === "failed" ? (
          <>
            <p>{copy.copyFailed}</p>
            <p className="mt-1 break-all select-all">{url}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
