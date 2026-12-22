"use client";

import { useEffect, useState } from "react";
import type { JSX } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { epicUxKey } from "@/components/checkout/ux-key";
import { UX_KEY_MATCH_FREE_NOTICE } from "@/components/omikuji/ux-key";
import { shareUxKey } from "@/components/share-ux-key";
import { markedShareUrl, trackShareClick } from "@/components/share/share-surface";
import { ShareViewTracker, useInsideShareView } from "@/components/share/ShareViewTracker";
import { useI18n } from "@/i18n/client";
import type { AppLocale } from "@/i18n/config";
import resultDictionary from "@/i18n/epic-20261104-result.json";
import { publicPath } from "@/i18n/public-path";
import { getResultScreenMessages, isEpicDictionaryLocale } from "@/i18n/result-screen";
import { trackEvent } from "@/lib/analytics/client";
import type { ShareSurface } from "@/lib/share/share-marker";
import { tagShareUrl } from "@/lib/traffic/share-tag";
import { isFreeOpen } from "@/server/paid-sale/free-open";

import { card } from "./ui";

/**
 * 결과와 궁합 공유.
 *
 * 공유는 부가 기능이 아니라 제품의 축이다. 링크 복사와 기본 공유 시트를 붙였다.
 * 궁합은 생년월일을 다시 넣으면 새 궁합이 되어 다시 결제해야 하므로, 산 궁합을
 * 다시 여는 길이 이 링크뿐이라는 것을 문구로 알린다.
 */
export function ShareBar({
  path,
  kind = "result",
  surface,
}: {
  path: string;
  kind?: "result" | "match";
  /** 공유 링크에 붙일 화면 표지(ADR-0076 6절). 있으면 `share_view`·`share_click` 도 보낸다. */
  surface?: ShareSurface;
}) {
  const { locale, t: messages } = useI18n();
  const buttons = messages.share;
  const t = kind === "match" ? buttons.match : buttons;
  const [copied, setCopied] = useState(false);

  // 받은 사람도 보낸 사람과 같은 언어로 연다.
  const url =
    typeof window === "undefined" ? "" : `${window.location.origin}${publicPath(locale, path)}`;

  // 나가는 링크에는 실제로 나간 수단의 표지를 붙인다(ADR-0034 2.1). 공유 시트가 없어 복사로 대신해도 copy 다.
  async function copy() {
    trackShareClick(surface, "copy");
    try {
      await navigator.clipboard.writeText(markedShareUrl(tagShareUrl(url, "copy"), surface));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 권한이 없으면 조용히 넘어간다. 주소창에서 직접 복사하면 된다.
    }
  }

  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }
    trackShareClick(surface, "native");
    try {
      await navigator.share({
        title: t.shareTitle,
        text: t.shareText,
        url: markedShareUrl(tagShareUrl(url, "native"), surface),
      });
    } catch {
      // 사용자가 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  const box = (
    <div data-ux-key={shareUxKey("01", "share_box")} className={`mt-14 ${card} p-5`}>
      <div className="text-[15px] font-semibold">{t.title}</div>
      <div className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.note}
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          data-ux-key={shareUxKey("01", "share_button")}
          onClick={share}
          // 연한 금색 바탕 위 금색 글자는 4.23:1 이라 기준 4.5:1 에 모자랐다(S5 대비 점검). 궁합 공유 상자의 카카오톡 버튼과 같은 진한 글자색을 쓴다.
          className="h-11 flex-1 rounded-full bg-[var(--color-gold)]/15 text-[14px] font-semibold text-[var(--color-gold-soft)]"
        >
          {buttons.share}
        </button>
        <button
          type="button"
          data-ux-key={shareUxKey("01", "copy_button")}
          onClick={copy}
          className="h-11 flex-1 rounded-full border border-[var(--color-line)] text-[14px] font-semibold text-[var(--color-text)]"
        >
          {copied ? buttons.copied : buttons.copy}
        </button>
      </div>
    </div>
  );
  return surface === undefined ? box : <ShareViewTracker surface={surface}>{box}</ShareViewTracker>;
}

export type MatchShareState = "locked" | "unlocked";

export type MatchShareMethod = "kakao" | "copy" | "native";

export interface MatchShareBoxProps {
  state: MatchShareState;
  /** origin 없는 궁합 공개 경로(`publicPath(locale, '/match/' + id)`). 마운트 뒤 지금 주소의 origin 을 붙여 보낸다. */
  url: string;
  title: string;
  /** 제목 아래 안내 한 줄. 연 궁합만 「다시 결제해야 해요」 안내를 넘긴다. 무료 열기면 그 자리에 무료 안내를 그린다. */
  note?: string;
  /** 공유 링크에 붙일 화면 표지(ADR-0076 6절). 있으면 `share_view`·`share_click` 도 보낸다. */
  surface?: ShareSurface;
}

/** 카카오 SDK 가운데 이 상자가 부르는 것만 적는다. SDK 는 이 앱이 불러오지 않아 없을 수 있다. */
interface KakaoShareSdk {
  Share: { sendScrap(options: { requestUrl: string }): void };
}

/**
 * 화면 로캘의 버튼 이름이다. 링크 복사는 ko·en 이 이 에픽 새 문구이고 그 밖 로캘은 그 로캘 `ui.json` 의 기존 글(`share.copy`)이다.
 * 카카오톡·다른 앱 버튼은 ko·en 밖 로캘이 그 로캘 파일(`i18n/<로캘>/result-screen.json`)에서 읽는다.
 */
function matchShareLabels(locale: string, existingCopy: string): { shareKakao: string; shareCopy: string; shareNative: string } {
  const { shareKakao, shareNative } = getResultScreenMessages(locale).match;
  const shareCopy = isEpicDictionaryLocale(locale) ? resultDictionary[locale].match.shareCopy : existingCopy;
  return { shareKakao, shareCopy, shareNative };
}

const SHARE_BUTTON = "h-11 flex-1 touch-manipulation rounded-full text-[14px] font-semibold break-keep";

/**
 * 궁합 화면 공유 상자 (ADR-0029 6절). 잠긴 궁합과 연 궁합이 같은 부품·같은 Key 를 쓴다.
 * 카카오톡 버튼은 카카오 SDK(`window.Kakao`)가 있을 때만, 다른 앱 버튼은 `navigator.share` 가 있을 때만 그린다.
 * 둘 다 마운트 뒤에 정해 서버와 브라우저의 첫 화면이 같다. 버튼을 누르면 공유보다 `match_share_click` 을 먼저 보낸다.
 * 클립보드가 막히면 결과 공유 상자처럼 아무것도 띄우지 않는다.
 * `section` 의 ref 는 `match_share_box_view` 관찰이 이미 쓴다. `share_view` 도 같은 요소를 같은 기준으로 보므로 그 관찰에 이어서 보낸다.
 */
export function MatchShareBox({ state, url, title, note, surface }: MatchShareBoxProps): JSX.Element {
  const { locale, t: messages } = useI18n();
  const insideShareView = useInsideShareView();
  const labels = matchShareLabels(locale, messages.share.copy);
  const [browser, setBrowser] = useState<{ origin: string; kakao: KakaoShareSdk | null; nativeShare: boolean }>({
    origin: "",
    kakao: null,
    nativeShare: false,
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sdk = (window as unknown as { Kakao?: KakaoShareSdk }).Kakao;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- origin·카카오 SDK·기기 공유는 브라우저에만 있어 마운트 직후 한 번 읽는다
    setBrowser({
      origin: window.location.origin,
      kakao: typeof sdk?.Share?.sendScrap === "function" ? sdk : null,
      nativeShare: typeof navigator.share === "function",
    });
  }, []);

  const { kakao, nativeShare } = browser;
  const fullUrl = `${browser.origin}${url}`;
  const click = (method: MatchShareMethod) => {
    trackEvent("match_share_click", { state, method });
    trackShareClick(surface, method);
  };

  async function copy() {
    click("copy");
    try {
      await navigator.clipboard.writeText(markedShareUrl(tagShareUrl(fullUrl, "copy"), surface));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 권한이 없으면 조용히 넘어간다. 위의 주소를 길게 눌러 복사하면 된다.
    }
  }

  function sendKakao() {
    click("kakao");
    // 화면 표지를 붙이는 카카오 주소에는 utm 을 붙이지 않는다(ADR-0076 2.4).
    const requestUrl = surface === undefined ? tagShareUrl(fullUrl, "kakao") : markedShareUrl(fullUrl, surface);
    kakao?.Share.sendScrap({ requestUrl });
  }

  async function share() {
    click("native");
    try {
      await navigator.share({
        title: messages.share.match.shareTitle,
        text: messages.share.match.shareText,
        url: markedShareUrl(tagShareUrl(fullUrl, "native"), surface),
      });
    } catch {
      // 사용자가 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  const trackShareView = () => {
    if (surface !== undefined && !insideShareView) trackEvent("share_view", { surface });
  };

  return (
    <TrackOnFirstView event="match_share_box_view" params={{ state }} threshold={0.5} onTracked={trackShareView}>
      <section
        data-ux-key={epicUxKey("07", "share_box")}
        className={`mt-14 ${card} p-4`}
      >
        <h2 data-ux-key={epicUxKey("07", "share_title")} className="text-[14px] font-semibold break-keep text-[var(--color-text)]">
          {title}
        </h2>
        {note &&
          (isFreeOpen() ? (
            <p data-ux-key={UX_KEY_MATCH_FREE_NOTICE} className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
              {messages.share.match.freeNote}
            </p>
          ) : (
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">{note}</p>
          ))}
        <a
          href={url}
          data-ux-key={shareUxKey("02", "share_url")}
          className="mt-1 block truncate text-[14px] font-semibold text-[var(--color-gold)] underline underline-offset-2"
        >
          {markedShareUrl(fullUrl, surface)}
        </a>
        <div className="mt-3 flex gap-2">
          {kakao && (
            <button
              type="button"
              data-ux-key={epicUxKey("07", "share_kakao")}
              onClick={sendKakao}
              className={`${SHARE_BUTTON} bg-[var(--color-gold)]/15 text-[var(--color-gold-soft)]`}
            >
              {labels.shareKakao}
            </button>
          )}
          <button
            type="button"
            data-ux-key={epicUxKey("07", "share_copy")}
            onClick={copy}
            className={`${SHARE_BUTTON} border border-[var(--color-line)] text-[var(--color-text)]`}
          >
            {copied ? messages.share.copied : labels.shareCopy}
          </button>
        </div>
        {nativeShare && (
          <button
            type="button"
            data-ux-key={epicUxKey("07", "share_native")}
            onClick={share}
            className={`${SHARE_BUTTON} mt-2 w-full border border-[var(--color-line)] text-[var(--color-text)]`}
          >
            {labels.shareNative}
          </button>
        )}
      </section>
    </TrackOnFirstView>
  );
}

/** 궁합 화면 대표 주소. 쿼리·해시가 없다. 버튼이 내보낼 때는 이 주소에 출처 표지를 덧붙인다(`tagShareUrl`). */
export function matchShareUrl(origin: string, locale: AppLocale, matchId: string): string {
  return `${origin}${publicPath(locale, `/match/${matchId}`)}`;
}
