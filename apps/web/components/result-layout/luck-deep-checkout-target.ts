/**
 * luck-deep 진입이 가는 곳 (ADR-0027·0029 6절). 스텁이라 주소가 빈 문자열인 링크를 낸다.
 * 지금 결과 화면 진입은 `luck-deep-checkout-href.ts` 의 판매 자리 앵커를 쓰며 이 파일을 읽지 않는다.
 */
import type { AppLocale } from "@/i18n/config";

export function luckDeepCheckoutTarget(locale: AppLocale, resultId: string): { kind: "link"; href: string } {
  void locale;
  void resultId;
  return { kind: "link", href: "" };
}
