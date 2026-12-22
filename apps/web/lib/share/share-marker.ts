/**
 * 공유 링크에 붙이는 화면 표지(`share=<surface>`)를 만들고 떼고 읽는 순수 모듈이다 (ADR-0076 2.4·6절).
 * 브라우저와 서버가 함께 쓴다. 지금은 스텁이라 주소를 바꾸지 않는다.
 */
import type { ShareMethod } from "@/lib/traffic/share-tag";

export type ShareSurface = "omikuji" | "result" | "match" | "group";

export const SHARE_SURFACES: readonly ["omikuji", "result", "match", "group"] = ["omikuji", "result", "match", "group"];

export const SHARE_MARKER_PARAM = "share";

/** 기존 표지를 모두 지우고 새 표지 하나를 쿼리 끝(해시 앞)에 붙인다. 다른 쿼리 조각은 원문 글자 그대로 둔다. */
export function withShareMarker(url: string, surface: ShareSurface): string {
  void surface;
  return url;
}

/** 표지 조각만 지운다. 쿼리가 비면 `?` 도 뗀다. */
export function stripShareMarker(url: string): string {
  return url;
}

/** `location.search` 꼴에서 값이 네 화면 안인 첫 표지를 낸다. 없으면 null 이다. */
export function shareMarkerOf(search: string): ShareSurface | null {
  void search;
  return null;
}

export type ShareClickMethod = "kakao" | "link" | "system";

/** 출처 표지의 수단을 `share_click` 의 수단으로 옮긴다. copy 는 link, native 는 system 이다. */
export function shareClickMethodOf(method: ShareMethod): ShareClickMethod {
  void method;
  return "link";
}
