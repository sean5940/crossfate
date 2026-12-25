/**
 * 공유 링크에 붙이는 화면 표지(`share=<surface>`)를 만들고 떼고 읽는 순수 모듈이다 (ADR-0076 2.4·6절).
 * 브라우저와 서버가 함께 쓴다. 다른 쿼리 조각은 `share-tag.ts` 처럼 원문 글자 그대로 둔다.
 */
import type { ShareMethod } from "@/lib/traffic/share-tag";

export type ShareSurface = "omikuji" | "result" | "match" | "group" | "taekil";

export const SHARE_SURFACES: readonly ["omikuji", "result", "match", "group", "taekil"] = [
  "omikuji",
  "result",
  "match",
  "group",
  "taekil",
];

export const SHARE_MARKER_PARAM = "share";

function isMarkerPart(part: string): boolean {
  return part === SHARE_MARKER_PARAM || part.startsWith(`${SHARE_MARKER_PARAM}=`);
}

/** 쿼리 조각 목록만 바꾸고 경로와 해시는 그대로 다시 잇는다. 남은 조각이 없으면 `?` 도 뗀다. */
function mapQuery(url: string, change: (parts: string[]) => string[]): string {
  const hashAt = url.indexOf("#");
  const beforeHash = hashAt < 0 ? url : url.slice(0, hashAt);
  const hash = hashAt < 0 ? "" : url.slice(hashAt);
  const queryAt = beforeHash.indexOf("?");
  const base = queryAt < 0 ? beforeHash : beforeHash.slice(0, queryAt);
  const parts = queryAt < 0 ? [] : beforeHash.slice(queryAt + 1).split("&");
  const next = change(parts).filter((part) => part !== "");
  return next.length === 0 ? `${base}${hash}` : `${base}?${next.join("&")}${hash}`;
}

/** 기존 표지를 모두 지우고 새 표지 하나를 쿼리 끝(해시 앞)에 붙인다. 다른 쿼리 조각은 원문 글자 그대로 둔다. */
export function withShareMarker(url: string, surface: ShareSurface): string {
  return mapQuery(url, (parts) => [...parts.filter((part) => !isMarkerPart(part)), `${SHARE_MARKER_PARAM}=${surface}`]);
}

/** 표지 조각만 지운다. 쿼리가 비면 `?` 도 뗀다. 지울 것이 없으면 입력 그대로다. */
export function stripShareMarker(url: string): string {
  let found = false;
  const stripped = mapQuery(url, (parts) => {
    const kept = parts.filter((part) => !isMarkerPart(part));
    found = kept.length !== parts.length;
    return kept;
  });
  return found ? stripped : url;
}

/** 한국어 밖 산통의 공유 주소가 쓰는 표지 값이다. 주소는 대화방에 글자로 보여 산통 이름으로 적고 읽을 때는 뽑기 화면으로 센다. */
const SANTONG_MARKER = "santong";

/** `location.search` 꼴에서 값이 위 화면 목록에 든 첫 표지를 낸다. 없으면 null 이다. */
export function shareMarkerOf(search: string): ShareSurface | null {
  const values = new URLSearchParams(search).getAll(SHARE_MARKER_PARAM);
  for (const value of values) {
    if (value === SANTONG_MARKER) return "omikuji";
    const surface = SHARE_SURFACES.find((known) => known === value);
    if (surface !== undefined) return surface;
  }
  return null;
}

export type ShareClickMethod = "kakao" | "link" | "system";

const CLICK_METHOD: Readonly<Record<ShareMethod, ShareClickMethod>> = { kakao: "kakao", copy: "link", native: "system" };

/** 출처 표지의 수단을 `share_click` 의 수단으로 옮긴다. copy 는 link, native 는 system 이다. */
export function shareClickMethodOf(method: ShareMethod): ShareClickMethod {
  return CLICK_METHOD[method];
}
