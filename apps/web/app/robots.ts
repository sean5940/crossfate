import type { MetadataRoute } from "next";

import { LEGACY_ROBOTS } from "@/server/seo/legacy";
import { isIndexingReleased } from "@/server/seo/release";
import { buildRobots } from "@/server/seo/robots-rules";

// 표지가 꺼진 동안은 운영 주소 환경값을 읽지 않고 옛 동작(전체 허용)을 낸다.
export default function robots(): MetadataRoute.Robots {
  return isIndexingReleased() ? buildRobots() : LEGACY_ROBOTS;
}
