"use client";

/** 링크 하나를 글과 함께 보내는 동작이다. 카카오톡, 기기 공유 창, 글과 주소 복사 차례로 되는 길을 쓴다. 분석 이벤트는 보내지 않는다. */
import { useEffect, useRef, useState, useSyncExternalStore, type JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { canNativeShare, copyShareUrl, nativeShare } from "@/components/omikuji/share-actions";
import { kakaoShareArgs, sendKakaoShare, useKakaoShare } from "@/lib/share/kakao";
import type { ShareMethod } from "@/lib/traffic/share-tag";

export interface SendLinkInput {
  /** 절대 주소이거나 `/` 로 시작하는 경로다. 경로에는 누른 때의 origin 을 붙인다. */
  url: string;
  text: string;
  /** 카카오톡 말풍선에 싣는 그림의 경로 */
  image: string;
  kakaoKey: string | null;
  /** 나가는 주소에 보낸 수단의 표지를 붙인다. 넘기지 않으면 주소를 그대로 보낸다. */
  tag?: (url: string, method: ShareMethod) => string;
}

export interface CopyNotice {
  /** `text` 는 글과 주소, `link` 는 주소만 복사한 때다. */
  kind: "text" | "link";
  copied: boolean;
  message: string;
}

const never = () => () => {};

export function useSendLink({ url, text, image, kakaoKey, tag }: SendLinkInput): {
  /** 카카오톡이나 공유 창으로 보낼 수 있다. 거짓이면 보내기도 복사로 끝난다. */
  canSend: boolean;
  opening: boolean;
  send: () => Promise<void>;
  copyLink: () => Promise<void>;
  notice: CopyNotice | null;
} {
  const kakao = useKakaoShare(kakaoKey);
  const canShare = useSyncExternalStore(never, () => canNativeShare(), () => false);
  const [done, setDone] = useState<(CopyNotice & { of: string }) | null>(null);
  const [opening, setOpening] = useState(false);

  const sources = { text: `${text}\n${url}`, link: url };
  const outgoing = (method: ShareMethod) => {
    const absolute = url.startsWith("/") ? `${window.location.origin}${url}` : url;
    return tag ? tag(absolute, method) : absolute;
  };
  const copyOut = async (kind: CopyNotice["kind"]) => {
    const message = kind === "text" ? `${text}\n${outgoing("copy")}` : outgoing("copy");
    setDone({ kind, copied: (await copyShareUrl(message)) === "copied", message, of: sources[kind] });
  };

  const send = async () => {
    if (opening) return;
    setDone(null);
    if (kakao === "ready") {
      setOpening(true);
      const target = outgoing("kakao");
      const sent = await sendKakaoShare(kakaoKey, kakaoShareArgs({ url: target, title: text, imageUrl: new URL(image, target).toString() }));
      setOpening(false);
      if (sent) return;
    }
    if (canShare && (await nativeShare({ url: outgoing("native"), file: null, text })) !== "failed") return;
    await copyOut("text");
  };

  return {
    canSend: kakao === "ready" || canShare,
    opening,
    send,
    copyLink: () => copyOut("link"),
    // 휴가나 지역을 바꿔 보낼 글이 달라지면 앞서 복사한 글의 안내를 내린다.
    notice: done !== null && sources[done.kind] === done.of ? done : null,
  };
}

/** 복사한 뒤의 안내다. 복사가 막히면 골라서 복사할 수 있게 글을 그대로 보인다. */
export function CopyNoticeLine({
  notice,
  copied,
  copyFailed,
  className,
}: {
  notice: CopyNotice | null;
  copied: Readonly<Record<CopyNotice["kind"], string>>;
  copyFailed: string;
  className?: string;
}): JSX.Element {
  const line = useRef<HTMLDivElement>(null);

  // 처음 온 사람은 화면 아래를 쿠키 안내가 가린다. 안내 글이 그 뒤에 숨으면 보이는 데까지 올린다.
  useEffect(() => {
    if (notice !== null) line.current?.scrollIntoView?.({ block: "nearest" });
  }, [notice]);

  return (
    <div ref={line} role="status" className={className ?? `${KR_LABEL} text-center`}>
      {notice?.copied ? <p>{copied[notice.kind]}</p> : null}
      {notice?.copied === false ? (
        <>
          <p>{copyFailed}</p>
          <p className="mt-1 break-all whitespace-pre-line select-all">{notice.message}</p>
        </>
      ) : null}
    </div>
  );
}
