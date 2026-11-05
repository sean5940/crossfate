/**
 * luck-deep 결제 진입이 가는 곳. 구현 전 스텁이다(ADR-0027 6절).
 *
 * ADR 은 따로 된 결제 화면을 가정했지만 luck-deep 은 결과 페이지 안 결제 구획(`#paywall`)에서 판다.
 * 그래서 목적지가 페이지에 무엇이 그려졌는지에 달려 셋째 인자로 받는다(`offerCheckoutHref` 와 같은 갈래).
 * 빼면 결제 구획이 그려진 것으로 본다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";

export type LuckDeepCheckoutTarget =
  | { kind: "link"; href: string }
  | { kind: "form"; action: string; fields: Readonly<Record<string, string>> };

export function luckDeepCheckoutTarget(
  locale: AppLocale,
  resultId: string,
  render: { paywallRendered: boolean; genderPickRendered?: boolean } = { paywallRendered: true },
): LuckDeepCheckoutTarget {
  void locale;
  void resultId;
  void render;
  return { kind: "link", href: "" };
}
