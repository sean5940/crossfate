/**
 * 유형 그림을 다룬다.
 *
 * 그림은 두 벌이다. 화면에 쓰는 웹피(`public/types/<이름>.webp`)와 공유
 * 이미지에 쓰는 jpeg(`public/types/<이름>.jpg`)다. 공유 이미지를 그리는
 * Satori 가 웹피를 읽지 못해서 jpeg 를 따로 둔다. 둘 다
 * `scripts/import-type-art.mjs` 가 만든다.
 *
 * 예전에는 파일이 실제로 있는지 `node:fs` 로 봤는데, Cloudflare Workers
 * 에는 그런 파일 읽기가 없다(`fs.readFile is not implemented`). 그래서
 * 파일 시스템을 건드리지 않는다. 있는지 여부는 유형 목록으로 판단하고,
 * 공유 이미지용 그림은 자기 주소로 가져온다.
 */

import { headers } from "next/headers";

import { TYPE_NAMES } from "@crossfate/narrate";

import { ART_VERSION } from "./artVersion";

/**
 * 서른두 유형이 저마다 그림을 가진다. 목록에 있는 그림 이름을 모아 둔다.
 *
 * `scripts/import-type-art.mjs` 가 서른두 장을 모두 넣고,
 * `lib/__tests__/typeArt.test.ts` 가 웹피와 jpeg 가 짝을 이루는지 지킨다.
 * 그러니 유형 목록에 있는 이름이면 그림이 있다고 봐도 된다.
 */
const KNOWN_ART = new Set(Object.values(TYPE_NAMES).map((t) => t.art));

export function hasTypeArt(art: string): boolean {
  return KNOWN_ART.has(art);
}

/**
 * 공유 이미지에 넣을 그림을 data URL 로 가져온다.
 *
 * 정적 자산으로 서빙되는 jpeg 를 자기 주소로 fetch 해서 base64 로 담는다.
 * 파일을 직접 읽지 않으므로 Cloudflare Workers 와 일반 Node 양쪽에서
 * 똑같이 돈다. 못 가져오면 null 을 주고, 공유 이미지는 문양으로 물러선다.
 *
 * `origin` 은 지금 요청이 들어온 주소다. 자기 자신에게 요청하는 셈이라
 * 배포 주소가 따로 없어도 된다.
 */
const shareCache = new Map<string, string | null>();
const remember = process.env.NODE_ENV === "production";

export async function shareArtSrc(
  art: string,
  origin: string,
): Promise<string | null> {
  if (remember && shareCache.has(art)) return shareCache.get(art)!;

  const name = art.replace(/\.webp$/, ".jpg");
  let src: string | null = null;
  try {
    // 화면과 같은 주소를 써서 CDN 캐시를 함께 쓴다.
    const res = await fetch(new URL(`/types/${name}?v=${ART_VERSION}`, origin));
    if (res.ok) {
      const bytes = Buffer.from(await res.arrayBuffer()).toString("base64");
      src = `data:image/jpeg;base64,${bytes}`;
    }
  } catch {
    src = null;
  }

  if (remember) shareCache.set(art, src);
  return src;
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
