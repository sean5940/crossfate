/**
 * 공개 경로 조립과 경로 비교 도우미.
 * 구현 모듈을 import 하지 않는다. 골든 렌더가 에픽 전 코드에서도 읽을 수 있어야 해서다.
 */

import { PROD_ORIGIN, SUPPORTED_LOCALES_LIT } from "./constants";

export function pp(l: string, rest: string): string {
  if (l === "ko") return rest === "" ? "/" : rest;
  return `/${l}${rest}`;
}

/** 주소에서 경로만 꺼내고 끝 슬래시 하나를 뗀다. 뿌리 `/` 는 그대로 둔다. */
export function pathOf(url: string): string {
  const { pathname } = new URL(url, PROD_ORIGIN);
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function underPath(path: string, base: string): boolean {
  return path === base || path.startsWith(`${base}/`);
}

/** 첫 조각이 ko 가 아닌 지원 언어면 그 조각을 뗀 나머지(비면 `/`), 아니면 path 그대로다. */
export function restOf(path: string): string {
  const [first = ""] = path.split("/").filter((part) => part !== "");
  if (first !== "ko" && (SUPPORTED_LOCALES_LIT as readonly string[]).includes(first)) {
    const rest = path.slice(path.indexOf(first) + first.length);
    return rest === "" ? "/" : rest;
  }
  return path;
}

/** restOf(path) 의 첫 조각이 result·match·invite 가운데 하나인 경로다. `/match` 한 마디는 누구나 보는 궁합 쪽이라 뺀다. */
export function privateLike(path: string): boolean {
  const [first = "", ...rest] = restOf(path).split("/").filter((part) => part !== "");
  return first === "result" || first === "invite" || (first === "match" && rest.length > 0);
}
