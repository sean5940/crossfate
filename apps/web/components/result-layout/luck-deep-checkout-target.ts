/**
 * luck-deep 진입이 가는 곳 (ADR-0027·0029 6절). 그 결과의 luck-deep 결제 화면으로 가는 링크다.
 * 지금 결과 화면 진입은 `luck-deep-checkout-href.ts` 의 판매 자리 앵커를 쓰며 이 파일을 읽지 않는다.
 */
import type { AppLocale } from "@/i18n/config";
import { premiumCheckoutPath } from "@/components/premium/checkout-path";

export function luckDeepCheckoutTarget(locale: AppLocale, resultId: string): { kind: "link"; href: string } {
  return { kind: "link", href: premiumCheckoutPath("luck-deep", locale, resultId) };
}
