/**
 * 공유 상자들이 함께 쓰는 표지·누름 도우미다 (ADR-0076 2.4·2.6).
 * `surface` 를 받지 않은 상자는 주소도 이벤트도 표지가 생기기 전과 같다.
 */
import { trackEvent } from "@/lib/analytics/client";
import { shareClickMethodOf, withShareMarker, type ShareSurface } from "@/lib/share/share-marker";
import type { ShareMethod } from "@/lib/traffic/share-tag";

/** `surface` 가 있을 때만 표지를 붙인다. */
export function markedShareUrl(url: string, surface: ShareSurface | undefined): string {
  return surface === undefined ? url : withShareMarker(url, surface);
}

/** `surface` 가 있을 때만 `share_click` 을 보낸다. `method` 는 실제로 쓴 수단이다. */
export function trackShareClick(surface: ShareSurface | undefined, method: ShareMethod): void {
  if (surface !== undefined) trackEvent("share_click", { surface, method: shareClickMethodOf(method) });
}
