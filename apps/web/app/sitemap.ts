// TASK-0a 스텁, 표지 판정과 등록표 연결은 TASK-7 이 채운다. 지금은 옛 동작(빈 사이트맵)을 낸다.
import type { MetadataRoute } from "next";

import { LEGACY_SITEMAP } from "@/server/seo/legacy";

export default function sitemap(): MetadataRoute.Sitemap {
  return LEGACY_SITEMAP;
}
