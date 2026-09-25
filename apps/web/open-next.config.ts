/**
 * OpenNext Cloudflare 어댑터 설정.
 *
 * 앱을 Cloudflare Workers 위에서 돌리기 위한 것이다. Vercel 대신 여기에
 * 올리면 무료 요금제로도 상업적 이용이 되고, 동아시아 엣지망이라 일본·대만
 * 접근도 빠르다.
 *
 * 지금은 기본 설정만 둔다. 결과 저장은 D1(wrangler.jsonc 의 DB 바인딩)을
 * 쓰고, 증분 캐시 저장소(R2·KV)는 아직 붙이지 않는다. 필요해지면 여기에 더한다.
 */
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig();
