"use client";

import { useState, useSyncExternalStore } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { KR_CAPTION, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { trackEvent } from "@/lib/analytics/client";
import { kakaoShareArgs, sendKakaoShare, useKakaoShare, type KakaoShareStatus } from "@/lib/share/kakao";
import type { NewyearLocale } from "@/server/newyear/texts";

export type NewyearShareMethod = "kakao" | "web_share" | "copy";

/** 주 버튼이 쓸 공유 길을 고른다. 카카오톡, 기기 공유 창, 주소 복사 차례다. */
export function pickShareMethod(kakaoStatus: KakaoShareStatus, hasWebShare: boolean): NewyearShareMethod {
  if (kakaoStatus === "ready") return "kakao";
  return hasWebShare ? "web_share" : "copy";
}

const LABEL_KEYS = { kakao: "kakao", web_share: "webShare", copy: "copyPrimary" } as const;

const noSubscription = () => () => {};
const hasWebShareNow = () => typeof navigator.share === "function";

type Notice = "none" | "ready" | "copied" | "copy_failed";

/**
 * 공유 버튼이다(ADR-0077 6절). 첫 그리기는 서버와 같은 「주소 복사」 이고 그린 뒤에 기기 기능을 본다.
 * 보내는 길이 주소 복사뿐이면 버튼 하나만 남긴다. 카카오톡은 누른 뒤에 받으니 받지 못하면 그때 다음 길로 넘어간다.
 */
export function NewyearShareActions({
  locale,
  kind,
  shareUrl,
  title,
  imageUrl,
  kakaoKey,
  quiet = false,
}: {
  locale: NewyearLocale;
  kind: "tojeong" | "ddi";
  shareUrl: string;
  title: string;
  imageUrl: string;
  kakaoKey: string | null;
  /** 주 버튼이 따로 있는 화면에서 채움 없이 그린다. 한 화면의 채운 버튼은 하나다. */
  quiet?: boolean;
}) {
  const { share } = newyearCopy(locale);
  const kakaoStatus = useKakaoShare(kakaoKey);
  const hasWebShare = useSyncExternalStore(noSubscription, hasWebShareNow, () => false);
  const onDevice = useSyncExternalStore(noSubscription, () => true, () => false);
  const method = pickShareMethod(kakaoStatus, hasWebShare);
  const copyOnly = onDevice && method === "copy" && kakaoStatus === "unavailable";
  const [notice, setNotice] = useState<Notice>("none");
  const [opening, setOpening] = useState(false);

  const track = (used: NewyearShareMethod) => trackEvent("newyear_share", { kind, method: used, lang: locale });

  const copyUrl = async () => {
    setNotice("none");
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      setNotice("copy_failed");
      return;
    }
    setNotice("copied");
    track("copy");
  };

  /** 창을 닫으면 끝낸 것으로 본다. 창을 열지 못했을 때만 주소 복사로 넘어간다. */
  const shareOnDevice = async () => {
    if (!hasWebShareNow()) return copyUrl();
    try {
      await navigator.share({ title, url: shareUrl });
    } catch (error) {
      // DOMException 이 Error 를 잇지 않는 환경도 있어 이름만 본다. InvalidStateError 는 이미 창이 열려 있다는 뜻이다.
      const name = (error as { name?: unknown } | null)?.name;
      if (name === "AbortError" || name === "InvalidStateError") return;
      return copyUrl();
    }
    track("web_share");
  };

  const onPrimary = async () => {
    if (opening) return;
    setNotice("none");
    if (method === "kakao") {
      setOpening(true);
      const sent = await sendKakaoShare(kakaoKey, kakaoShareArgs({ url: shareUrl, title, imageUrl }));
      setOpening(false);
      if (sent) {
        setNotice("ready");
        track("kakao");
        return;
      }
    }
    return method === "copy" ? copyUrl() : shareOnDevice();
  };

  return (
    <TrackOnFirstView event="newyear_share_view" params={{ kind, lang: locale }}>
      <div className="grid gap-2">
        <button
          type="button"
          aria-disabled={opening || undefined}
          onClick={() => void onPrimary()}
          data-ux-key="ux.newyear_screens.02.share_kakao"
          data-share-method={method}
          className={`${quiet ? KR_SECONDARY_BUTTON : KR_PRIMARY_BUTTON} aria-disabled:opacity-60`}
        >
          <KrIcon name={method === "copy" ? "link" : "send"} size={20} />
          {share[LABEL_KEYS[method]]}
        </button>
        {copyOnly ? null : (
          <button
            type="button"
            onClick={() => void copyUrl()}
            data-ux-key="ux.newyear_screens.02.share_copy"
            className={KR_SECONDARY_BUTTON}
          >
            <KrIcon name="link" size={20} />
            {share.copy}
          </button>
        )}
        <div role="status" className={KR_LABEL}>
          {notice === "ready" ? <p>{share.ready}</p> : null}
          {notice === "copied" ? (
            <p className="flex items-center gap-1.5">
              <KrIcon name="check" size={20} />
              {share.copied}
            </p>
          ) : null}
          {notice === "copy_failed" ? (
            <>
              <p>{share.copyFailed}</p>
              <p className="mt-1 break-all select-all">{shareUrl}</p>
            </>
          ) : null}
        </div>
        <p className={KR_CAPTION}>{share.note}</p>
      </div>
    </TrackOnFirstView>
  );
}
