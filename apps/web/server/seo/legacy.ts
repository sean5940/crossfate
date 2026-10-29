/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// 표지가 꺼졌을 때의 옛 동작(S11): robots 는 전체 허용, 사이트맵은 빈 목록, 대체 주소 없음.
import type { Metadata, MetadataRoute } from "next";

export const LEGACY_ROBOTS: MetadataRoute.Robots = { rules: { userAgent: "*", allow: "/" } };

export const LEGACY_SITEMAP: MetadataRoute.Sitemap = [];

// 반환 꼴 원문이 없어 추정했다. 지금 동작은 대체 주소를 내지 않는다.
export function legacyAlternates(pathname: string): Metadata["alternates"] | undefined {
  return undefined;
}
