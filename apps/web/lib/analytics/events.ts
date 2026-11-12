/**
 * 분석 이벤트 이름·허용 값·주소 정리.
 * 부수 효과가 없고 서버·브라우저가 함께 쓴다.
 */
import { TYPE_KEYS } from "@crossfate/axes";
import type { TypeKey } from "@crossfate/axes";

import type { HomeCardId } from "@/components/home/messages";
import { SUPPORTED_LOCALES } from "@/i18n/config";
import { TRAIT_AXES } from "@/server/result-view/timing-item";
import type { TraitAxis } from "@/server/result-view/timing-item";

export type CheckoutProduct = "luck-deep" | "match-deep";

export interface AnalyticsEventParamMap {
  home_view: { layout: "dashboard" };
  home_card_click: { card: HomeCardId };
  checkout_view: { product: CheckoutProduct };
  purchase_button_click: { product: CheckoutProduct };
  result_view: { type_key: TypeKey; type_changed: "true" | "false" };
  result_section_view: { section: "timing" };
  trait_feedback: { axis: TraitAxis; value: "yes" | "no" };
}

export type AnalyticsEventName = keyof AnalyticsEventParamMap;

export const ANALYTICS_EVENT_PARAMS = {
  home_view: ["layout"],
  home_card_click: ["card"],
  checkout_view: ["product"],
  purchase_button_click: ["product"],
  result_view: ["type_key", "type_changed"],
  result_section_view: ["section"],
  trait_feedback: ["axis", "value"],
} as const satisfies Readonly<Record<AnalyticsEventName, readonly string[]>>;

export const ANALYTICS_PARAM_VALUES = {
  layout: ["dashboard"],
  card: ["personal", "group", "match"],
  product: ["luck-deep", "match-deep"],
  type_key: TYPE_KEYS,
  type_changed: ["true", "false"],
  section: ["timing"],
  axis: TRAIT_AXES,
  value: ["yes", "no"],
} as const;

/** 이벤트의 허용 키 전부가 허용 값 안일 때만 그 키들을 담은 새 객체를 낸다. 하나라도 밖이면 null 이다. */
export function sanitizeEventParams<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
): Record<string, string> | null {
  const keys: readonly string[] = ANALYTICS_EVENT_PARAMS[name];
  const allowedValues: Readonly<Record<string, readonly string[]>> = ANALYTICS_PARAM_VALUES;
  const sanitized: Record<string, string> = {};
  for (const key of keys) {
    const value = (params as Record<string, unknown>)[key];
    const allowed = allowedValues[key];
    if (typeof value !== "string" || allowed === undefined || !allowed.includes(value)) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`분석 이벤트 ${name} 의 ${key} 값이 허용 목록 밖이라 보내지 않는다`);
      }
      return null;
    }
    sanitized[key] = value;
  }
  return sanitized;
}

/** 아이디가 따라붙는 경로 키워드. 이 목록 밖 경로의 아이디는 지우지 못하므로 새 이벤트 자리가 생기면 함께 고친다. */
const ID_FOLLOWS = new Set(["result", "match", "group", "report", "checkout", "payment", "invite"]);

export function sanitizePageUrl(href: string, siteOrigin: string): string {
  if (href === "") return "";
  try {
    const url = new URL(href);
    const siteUrlOrigin = new URL(siteOrigin).origin;
    if (url.origin !== siteUrlOrigin) return `${url.origin}/`;
    const parts = url.pathname.split("/");
    const masked = parts.map((part, index) =>
      index > 0 && ID_FOLLOWS.has(parts[index - 1] ?? "") ? "_" : part,
    );
    return `${url.origin}${masked.join("/")}`;
  } catch {
    return "";
  }
}

export function pageKind(
  pathname: string,
): "home" | "birth" | "result" | "match" | "legal" | "other" {
  const parts = pathname.split("/").filter((part) => part !== "");
  if (parts[0] !== undefined && (SUPPORTED_LOCALES as readonly string[]).includes(parts[0])) {
    parts.shift();
  }
  const first = parts[0];
  if (first === undefined) return "home";
  if (first === "birth" || first === "result" || first === "match" || first === "legal") {
    return first;
  }
  return "other";
}
