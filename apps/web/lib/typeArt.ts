/**
 * 유형 그림을 다룬다.
 *
 * 그림은 유형마다 화면용 webp 와 공유 이미지용 jpg 한 쌍(`public/types/<이름>.webp`·`.jpg`)이다.
 * 주소는 `lib/design/type-art-path.ts` 가 정하고 파일은 `scripts/import-type-art.mjs` 가 넣는다.
 * 공유 이미지용 jpg 는 `lib/design/type-art-server.ts` 가 data URI 로 싣는다.
 *
 * 예전에는 파일이 실제로 있는지 `node:fs` 로 봤는데, Cloudflare Workers
 * 에는 그런 파일 읽기가 없다(`fs.readFile is not implemented`). 그래서
 * 있는지 여부는 유형 목록으로 판단한다.
 */

import { headers } from "next/headers";

import { TYPE_ART_FILES } from "@crossfate/narrate";

/**
 * 서른두 유형이 저마다 그림을 가진다. 목록에 있는 그림 이름을 모아 둔다.
 *
 * `scripts/import-type-art.mjs` 가 서른두 쌍이 다 있을 때만 넣고,
 * `lib/design/__tests__/type-art.test.ts` 가 그림이 빠짐없이 있는지 지킨다.
 * 그러니 유형 목록에 있는 이름이면 그림이 있다고 봐도 된다.
 */
const KNOWN_ART = new Set(TYPE_ART_FILES);

export function hasTypeArt(art: string): boolean {
  return KNOWN_ART.has(art);
}

/**
 * 지금 요청이 들어온 주소를 알아낸다.
 *
 * 공유 이미지가 자기 그림을 가져올 때 절대 주소가 필요하다. 배포 주소를
 * 따로 설정하지 않아도 되도록 요청 헤더에서 뽑는다.
 */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("host") ?? "localhost";
  // 로컬은 http 로 고정한다. 프리뷰에서 x-forwarded-proto 가 https 로 와도
  // 실제 포트는 http 라, 그대로 믿으면 self-fetch 가 TLS 에서 막힌다.
  const isLocal = host.startsWith("localhost") || host.startsWith("127.");
  const proto = isLocal ? "http" : (h.get("x-forwarded-proto") ?? "https");
  return `${proto}://${host}`;
}
