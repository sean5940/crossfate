/**
 * 유형 그림이 실제로 있는지 확인한다.
 *
 * 없는 그림을 불러오게 두면 화면은 문양으로 물러서지만 콘솔에 404 가 쌓인다.
 * 서버에서 미리 확인해 넘기면 헛된 요청이 아예 나가지 않는다.
 *
 * 서른두 장을 한 번에 만들지 않아도 되도록 파일 하나하나를 따로 본다.
 */

import { existsSync } from "node:fs";
import path from "node:path";

const ART_DIR = path.join(process.cwd(), "public", "types");

/** 같은 파일을 여러 번 묻게 되므로 한 번 본 것은 기억해 둔다. */
const cache = new Map<string, boolean>();

export function hasTypeArt(art: string): boolean {
  const cached = cache.get(art);
  if (cached !== undefined) return cached;

  const exists = existsSync(path.join(ART_DIR, art));
  cache.set(art, exists);
  return exists;
}
