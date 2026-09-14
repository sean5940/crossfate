/**
 * 유형 그림이 실제로 있는지 확인한다.
 *
 * 없는 그림을 불러오게 두면 화면은 문양으로 물러서지만 콘솔에 404 가 쌓인다.
 * 서버에서 미리 확인해 넘기면 헛된 요청이 아예 나가지 않는다.
 *
 * 서른두 장을 한 번에 만들지 않아도 되도록 파일 하나하나를 따로 본다.
 */

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

const ART_DIR = path.join(process.cwd(), "public", "types");

/**
 * 같은 파일을 여러 번 묻게 되므로 한 번 본 것은 기억해 둔다.
 *
 * 다만 개발 중에는 기억하지 않는다. 그림을 새로 넣고도 서버를 다시 띄워야
 * 보이면 만드는 사람이 헷갈린다. 배포된 뒤에는 파일이 바뀌지 않으므로
 * 그때만 기억한다.
 */
const cache = new Map<string, boolean>();
const remember = process.env.NODE_ENV === "production";

export function hasTypeArt(art: string): boolean {
  if (remember) {
    const cached = cache.get(art);
    if (cached !== undefined) return cached;
  }

  const exists = existsSync(path.join(ART_DIR, art));
  if (remember) cache.set(art, exists);
  return exists;
}

/**
 * 공유 이미지에 넣을 그림을 data URL 로 읽는다.
 *
 * 공유 이미지를 그리는 Satori 는 웹피를 읽지 못해서 같은 그림을 jpeg 로
 * 따로 둔다. `scripts/import-type-art.mjs` 가 웹피와 함께 만든다.
 *
 * 없으면 null 을 돌려주고, 공유 이미지는 문양으로 물러선다.
 */
const SHARE_DIR = path.join(process.cwd(), "assets", "type-art");
const shareCache = new Map<string, string | null>();

export async function shareArtSrc(art: string): Promise<string | null> {
  if (remember && shareCache.has(art)) return shareCache.get(art)!;

  const file = path.join(SHARE_DIR, art.replace(/\.webp$/, ".jpg"));
  const src = await readFile(file, "base64")
    .then((data) => `data:image/jpeg;base64,${data}`)
    .catch(() => null);

  if (remember) shareCache.set(art, src);
  return src;
}
