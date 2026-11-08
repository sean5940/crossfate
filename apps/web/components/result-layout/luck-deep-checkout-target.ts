/**
 * luck-deep 결제 진입이 가는 곳(ADR-0027 2.4). 유료 안내 자리의 구매 버튼과 시기 아래 진입이 함께 쓴다.
 *
 * ADR 은 따로 된 결제 화면을 가정했지만 luck-deep 은 결과 페이지 안 결제 구획(`#paywall`)에서 판다.
 * 그래서 목적지가 페이지에 무엇이 그려졌는지에 달려 셋째 인자로 받는다(`offerCheckoutHref` 와 같은 갈래).
 * 빼면 결제 구획이 그려진 것으로 본다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";

import { offerCheckoutHref } from "@/components/global-launch/offer-href";

export type LuckDeepCheckoutTarget =
  | { kind: "link"; href: string }
  | { kind: "form"; action: string; fields: Readonly<Record<string, string>> };

export function luckDeepCheckoutTarget(
  locale: AppLocale,
  resultId: string,
  render: { paywallRendered: boolean; genderPickRendered?: boolean } = { paywallRendered: true },
): LuckDeepCheckoutTarget {
  return {
    kind: "link",
    href: offerCheckoutHref({
      locale,
      product: "luck-deep",
      subjectId: resultId,
      paywallRendered: render.paywallRendered,
      genderPickRendered: render.genderPickRendered,
    }),
  };
}

/** 링크 목적지의 주소다. 지금은 늘 링크라 그대로 낸다. 폼으로 바뀌면 이 함수를 쓰는 곳을 다시 본다. */
export function luckDeepCheckoutHref(target: LuckDeepCheckoutTarget): string {
  return target.kind === "link" ? target.href : target.action;
}
