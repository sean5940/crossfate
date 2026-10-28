// TASK-0a 스텁, 표지 판정과 비공개 경로 차단은 TASK-7 이 채운다. 지금은 옛 동작(전체 허용)을 낸다.
import type { MetadataRoute } from "next";

import { LEGACY_ROBOTS } from "@/server/seo/legacy";

export default function robots(): MetadataRoute.Robots {
  return LEGACY_ROBOTS;
}
