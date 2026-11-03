/**
 * 분석 이벤트 이름·허용 값·주소 정리. 지금은 몸체 없는 스텁이라 타입 기본값만 돌려준다.
 * 부수 효과가 없고 서버·브라우저가 함께 쓴다.
 */
import type { HomeCardId } from "@/components/home/messages";

export type CheckoutProduct = "luck-deep" | "match-deep";

export interface AnalyticsEventParamMap {
  home_view: { layout: "dashboard" };
  home_card_click: { card: HomeCardId };
  checkout_view: { product: CheckoutProduct };
  purchase_button_click: { product: CheckoutProduct };
}

export type AnalyticsEventName = keyof AnalyticsEventParamMap;

export const ANALYTICS_EVENT_PARAMS = {} as Readonly<
  Record<
    AnalyticsEventName,
    readonly ["layout"] | readonly ["card"] | readonly ["product"]
  >
>;

export const ANALYTICS_PARAM_VALUES = {} as Readonly<{
  layout: readonly ["dashboard"];
  card: readonly ["personal", "group", "match"];
  product: readonly ["luck-deep", "match-deep"];
}>;

export function sanitizeEventParams<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
): Record<string, string> | null {
  void name;
  void params;
  return null;
}

export function sanitizePageUrl(href: string, siteOrigin: string): string {
  void href;
  void siteOrigin;
  return "";
}

export function pageKind(
  pathname: string,
): "home" | "birth" | "result" | "match" | "legal" | "other" {
  void pathname;
  return "other";
}
