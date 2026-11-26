/**
 * 공유 이미지에 싣는 유형 그림 jpg 의 data URI 를 만든다(Product ADR-0051 2.3·6절). 서버에서만 부른다.
 *
 * Satori 가 웹피를 못 읽어 jpg 를 쓴다. 파일 바이트를 그대로 base64 로 싣고 다시 인코딩하지 않는다.
 *
 * 바이트를 얻는 길은 둘이다.
 * 1. 정적 자산을 자기 주소로 fetch 한다. 운영(Cloudflare Workers)에는 파일 읽기가 없어 이 길만 선다.
 *    2026-11-13 전 운영 코드(`e7968547^` 보다 앞, 커밋 49c1dadc 부터)가 jpg 를 얻던 길과 같다.
 * 2. 자기 주소 fetch 가 실패하면 Node 파일 읽기로 `apps/web/public/types/<이름>.jpg` 를 읽는다.
 *    요청 문맥도 서버도 없는 시험이 이 함수를 바로 부를 때 쓰는 길이다.
 * 둘 다 실패하면 던진다. 공유 이미지 라우트는 받아서 문양으로 물러선다.
 */
import type { TypeKey } from "@crossfate/axes";

import { requestOrigin } from "../typeArt";
import { typeArtFileName } from "./type-art";
import { typeArtUrlForFile } from "./type-art-path";

const JPEG_DATA_PREFIX = "data:image/jpeg;base64,";

/** 운영에서만 기억한다. 개발 중에는 그림을 바꾸면 바로 보여야 한다. */
const remember = process.env.NODE_ENV === "production";
const cache = new Map<TypeKey, string>();

export async function typeArtDataUri(typeKey: TypeKey): Promise<string> {
  const cached = remember ? cache.get(typeKey) : undefined;
  if (cached !== undefined) return cached;

  const fileName = typeArtFileName(typeKey, "jpg");
  const bytes = (await fetchSelf(fileName)) ?? (await readLocal(fileName));
  if (bytes === null) throw new Error(`유형 그림 jpg 를 얻지 못했다: ${fileName}`);

  const uri = `${JPEG_DATA_PREFIX}${Buffer.from(bytes).toString("base64")}`;
  if (remember) cache.set(typeKey, uri);
  return uri;
}

/** 화면과 같은 판 값 쿼리를 붙여 CDN 캐시를 함께 쓴다. 요청 문맥이 없거나 응답이 그림이 아니면 null 이다. */
async function fetchSelf(fileName: string): Promise<Uint8Array | null> {
  try {
    // 응답이 걸려도 공유 이미지가 제때 문양으로 물러서게 상한을 둔다.
    const res = await fetch(new URL(typeArtUrlForFile(fileName), await requestOrigin()), { signal: AbortSignal.timeout(5_000) });
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    return isJpeg(bytes) ? bytes : null;
  } catch {
    return null;
  }
}

/** cwd 가 저장소 루트(시험)든 `apps/web`(next dev)이든 찾는다. 파일 읽기가 없는 실행 환경에서는 null 이다. */
async function readLocal(fileName: string): Promise<Uint8Array | null> {
  try {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    for (const base of [join(process.cwd(), "public"), join(process.cwd(), "apps", "web", "public")]) {
      try {
        const bytes = new Uint8Array(await readFile(join(base, "types", fileName)));
        // 다른 앱 폴더의 public 을 잘못 집지 않게 jpg 머리를 본다.
        if (isJpeg(bytes)) return bytes;
      } catch {
        // 다음 자리를 본다.
      }
    }
  } catch {
    // 파일 읽기 모듈이 없는 실행 환경이다.
  }
  return null;
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
