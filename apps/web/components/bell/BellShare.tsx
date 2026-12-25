"use client";

/**
 * 종과 소원지를 보내는 단추다. 카카오톡, 기기 공유 창, 글과 주소 복사 차례로 되는 길을 쓴다.
 * 넘기는 주소에는 울린 횟수(`n`)나 소원 번호(`w`)만 싣는다. 분석 이벤트는 보내지 않는다.
 */
import { useState, useSyncExternalStore, type JSX } from "react";

import { KR_CAPTION, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { canNativeShare, copyShareUrl, nativeShare } from "@/components/omikuji/share-actions";
import type { BellShareCopy } from "@/content/bell";
import { bellPreviewSrc } from "@/lib/bell/art";
import { fillBell } from "@/lib/bell/fill";
import { piecesOf } from "@/lib/bell/pieces";
import { kakaoShareArgs, sendKakaoShare, useKakaoShare } from "@/lib/share/kakao";

const never = () => () => {};

/** 넘기는 주소다. 표지는 착지 기록이 이미 받는 두 가지만 붙인다. */
function shareUrl(pageUrl: string, name: "n" | "w", value: number): string {
  const url = new URL(pageUrl);
  if (value > 0) url.searchParams.set(name, String(value));
  url.searchParams.set("utm_source", "bell_share");
  url.searchParams.set("utm_medium", "share");
  return url.toString();
}

export function bellPassUrl(pageUrl: string, strikes: number): string {
  return shareUrl(pageUrl, "n", strikes);
}

/** 소원을 보내는 주소다. 받은 사람은 종 아래에서 그 소원을 먼저 읽는다. */
export function bellWishUrl(pageUrl: string, wish: number): string {
  return shareUrl(pageUrl, "w", wish);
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
  return (
    <ShareLink
      copy={copy}
      label={copy.pass}
      url={bellPassUrl(pageUrl, together ? 0 : strikes)}
      text={strikes >= goal ? copy.doneText : fillBell(together ? copy.roomText : copy.passText, { n: strikes, next: strikes + 1 })}
      image={bellPreviewSrc(piecesOf(strikes, goal))}
      kakaoKey={kakaoKey}
      quiet={quiet}
      uxKeys={{ pass: "ux.bell.01.pass", copy: "ux.bell.01.copy" }}
    />
  );
}

/** 주소 하나를 글과 함께 보내는 단추와 주소 복사다. */
export function ShareLink({
  copy,
  label,
  url,
  text,
  image,
  kakaoKey,
  quiet,
  uxKeys,
  note,
}: {
  copy: Pick<BellShareCopy, "copy" | "copied" | "copyFailed">;
  label: string;
  url: string;
  text: string;
  /** 카카오톡 말풍선에 싣는 그림의 경로 */
  image: string;
  kakaoKey: string | null;
  quiet: boolean;
  uxKeys: { pass: string; copy: string };
  /** 보내는 단추 바로 아래에 작게 적는 글 */
  note?: string;
}): JSX.Element {
  const kakao = useKakaoShare(kakaoKey);
  const canShare = useSyncExternalStore(never, () => canNativeShare(), () => false);
  const [notice, setNotice] = useState<{ copied: boolean; message: string } | null>(null);
  const [opening, setOpening] = useState(false);

  const copyOut = async (message: string) => setNotice({ copied: (await copyShareUrl(message)) === "copied", message });

  const pass = async () => {
    setNotice(null);
    if (kakao === "ready") {
      setOpening(true);
      const imageUrl = new URL(image, url).toString();
      const sent = await sendKakaoShare(kakaoKey, kakaoShareArgs({ url, title: text, imageUrl }));
      setOpening(false);
      if (sent) return;
    }
    if (canShare && (await nativeShare({ url, file: null, text })) !== "failed") return;
    await copyOut(`${text}\n${url}`);
  };

  return (
    <div className="grid gap-2">
      <button type="button" disabled={opening} onClick={() => void pass()} data-ux-key={uxKeys.pass} className={`${quiet ? KR_SECONDARY_BUTTON : KR_PRIMARY_BUTTON} disabled:opacity-60`}>
        <KrIcon name="send" size={20} />
        {label}
      </button>
      {note === undefined ? null : <p className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>{note}</p>}
      {kakao === "ready" || canShare ? (
        <button type="button" onClick={() => void copyOut(url)} data-ux-key={uxKeys.copy} className={`${KR_LABEL} mx-auto inline-flex min-h-12 items-center gap-1.5 px-4 underline underline-offset-4`}>
          <KrIcon name="link" size={20} />
          {copy.copy}
        </button>
      ) : null}
      <div role="status" className={`${KR_LABEL} text-center`}>
        {notice?.copied ? <p>{copy.copied}</p> : null}
        {notice?.copied === false ? (
          <>
            <p>{copy.copyFailed}</p>
            <p className="mt-1 break-all whitespace-pre-line select-all">{notice.message}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
