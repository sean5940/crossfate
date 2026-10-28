import type { MetadataRoute } from "next";

import { LEGACY_SITEMAP } from "@/server/seo/legacy";
import { isIndexingReleased } from "@/server/seo/release";
import { buildSitemap } from "@/server/seo/sitemap-entries";

// 표지가 꺼진 동안은 운영 주소 환경값을 읽지 않고 옛 동작(빈 사이트맵)을 낸다.
export default function sitemap(): MetadataRoute.Sitemap {
  return isIndexingReleased() ? buildSitemap() : LEGACY_SITEMAP;
}
