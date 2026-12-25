/**
 * 만세력·오늘의 일진·택일 화면의 주소다(ADR-0081 6절). 입구 글은 언어마다 달라 `content/date-tools` 에 있다.
 */
import type { AppLocale } from "../../i18n/config";
import { publicPath } from "../../i18n/public-path";

export type DateTool = "manse" | "iljin" | "taekil";

/** 입구가 놓이는 화면이다. */
export type DateToolPlace = "home" | "result";

/** 입구에 놓는 차례다. `path` 는 언어 접두어가 없는 경로다. */
export const DATE_TOOL_ENTRIES: readonly { tool: DateTool; path: "/manse" | "/iljin" | "/taekil" }[] = [
  { tool: "manse", path: "/manse" },
  { tool: "iljin", path: "/iljin" },
  { tool: "taekil", path: "/taekil" },
];

/** 화면의 공개 주소다. 한국어는 접두어가 없고 다른 언어는 `/en/manse` 꼴이다. */
export function dateToolHref(tool: DateTool, locale: AppLocale): string {
  return publicPath(locale, `/${tool}`);
}
