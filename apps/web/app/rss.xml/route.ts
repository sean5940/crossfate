import { isIndexingReleased } from "@/server/seo/release";
import { buildRss, RSS_CONTENT_TYPE } from "@/server/seo/rss";

export const dynamic = "force-static";

// 표지가 꺼진 동안은 운영 주소 환경값을 읽지 않고 404 를 낸다.
export function GET(): Response {
  if (!isIndexingReleased()) return new Response(null, { status: 404 });
  return new Response(buildRss(), { status: 200, headers: { "content-type": RSS_CONTENT_TYPE } });
}
