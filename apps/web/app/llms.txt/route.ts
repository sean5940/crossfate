import { buildLlmsTxt, LLMS_TXT_CONTENT_TYPE } from "@/server/seo/llms-txt";
import { isIndexingReleased } from "@/server/seo/release";

export const dynamic = "force-static";

// 표지가 꺼진 동안은 운영 주소 환경값을 읽지 않고 옛 동작(404)을 낸다.
export function GET(): Response {
  if (!isIndexingReleased()) return new Response(null, { status: 404 });
  return new Response(buildLlmsTxt(), { status: 200, headers: { "content-type": LLMS_TXT_CONTENT_TYPE } });
}
