/**
 * 신년 그림의 이름·주소와 공유 이미지용 PNG 다(ADR-0077 6절). 서버에서만 가져온다.
 *
 * 브라우저에서도 도는 부품은 `./kit-names` 를 쓴다.
 */
import { requestOrigin } from "../../lib/typeArt";

import { kitFileName, kitUrlForFile, type KitAsset } from "./kit-names";

export type { KitAsset, KitSize, KitSlotRole } from "./kit-names";
export {
  KIT_ASSETS,
  KIT_BOOK_ASSET,
  KIT_HEAD_ASSET,
  KIT_VERSION,
  kitAltKey,
  kitAssetOfBranch,
  kitFileName,
  kitImageSrc,
} from "./kit-names";

const PNG_DATA_PREFIX = "data:image/png;base64,";
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];

/** 운영에서만 기억한다. 개발 중에는 그림을 바꾸면 바로 보여야 한다. */
const remember = process.env.NODE_ENV === "production";
const cache = new Map<KitAsset, string>();

/**
 * 공유 이미지에 넣는 PNG data URI 다. `typeArtDataUri` 처럼 자기 주소를 fetch 해 읽고 실패하면 파일을 읽는다.
 * 둘 다 실패하면 던진다.
 *
 * ADR-0077 6절은 동기로 적었지만 Workers 에서 정적 자산을 동기로 읽을 길이 없어 비동기다.
 */
export async function kitOgDataUri(asset: Exclude<KitAsset, "book-tojeong">): Promise<string> {
  const cached = remember ? cache.get(asset) : undefined;
  if (cached !== undefined) return cached;

  const fileName = kitFileName(asset, "og");
  const bytes = (await fetchSelf(fileName)) ?? (await readLocal(fileName));
  if (bytes === null) throw new Error(`신년 그림 png 를 얻지 못했다: ${fileName}`);

  const uri = `${PNG_DATA_PREFIX}${Buffer.from(bytes).toString("base64")}`;
  if (remember) cache.set(asset, uri);
  return uri;
}

/** 요청 문맥이 없거나 응답이 PNG 가 아니면 null 이다. */
async function fetchSelf(fileName: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(new URL(kitUrlForFile(fileName), await requestOrigin()), { signal: AbortSignal.timeout(5_000) });
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    return isPng(bytes) ? bytes : null;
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
        const bytes = new Uint8Array(await readFile(join(base, "newyear", "kit", fileName)));
        if (isPng(bytes)) return bytes;
      } catch {
        // 다음 자리를 본다.
      }
    }
  } catch {
    // 파일 읽기 모듈이 없는 실행 환경이다.
  }
  return null;
}

function isPng(bytes: Uint8Array): boolean {
  return PNG_SIGNATURE.every((byte, i) => bytes[i] === byte);
}
