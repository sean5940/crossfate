/**
 * 만세력·오늘의 일진·택일 화면의 주소와 입구 글(ADR-0081 6절).
 * Worker 진입점이 이 파일을 부르므로 `@/` 별칭 없이 상대 경로만 쓴다.
 */
import { publicPath } from "../../i18n/public-path";
import { isSonnalPath } from "./sonnal";

export type DateTool = "manse" | "iljin" | "taekil";

/** 입구가 놓이는 화면이다. */
export type DateToolPlace = "home" | "result";

export const DATE_TOOL_ENTRIES: readonly {
  tool: DateTool;
  path: "/manse" | "/iljin" | "/taekil";
  name: string;
  description: string;
}[] = [
  { tool: "manse", path: "/manse", name: "만세력", description: "내 사주 네 기둥과 대운을 표로 봐요" },
  { tool: "iljin", path: "/iljin", name: "오늘의 일진", description: "오늘이 내 일간과 어떤 날인지 봐요" },
  { tool: "taekil", path: "/taekil", name: "택일", description: "이사·혼인·개업·계약 날을 골라요" },
];

/** 화면의 공개 주소. 세 화면은 한국어에만 있어 언어 접두어가 붙지 않는다. */
export function dateToolHref(tool: DateTool): string {
  return publicPath("ko", `/${tool}`);
}

/** 어느 언어 신호에서도 옮기지 않을 한국어 전용 주소인지 본다. 손 없는 날 쪽도 한국어에만 있다. 끝에 `/` 가 붙은 주소도 같은 화면이다. */
export function koreanOnlyPath(pathname: string): boolean {
  return isSonnalPath(pathname) || DATE_TOOL_ENTRIES.some(({ path }) => pathname === path || pathname === `${path}/`);
}
