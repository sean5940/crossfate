/**
 * 패 그림 열두 장을 `public/sinsal/` 에 굽는 개발 스크립트다. 그림은 `objects.mts` 가 정한다.
 * `corepack pnpm --filter @crossfate/web sinsal:cards` 로 돌린다. 그림을 고쳤으면 `lib/sinsal/cards.ts` 의 판 번호를 올린다.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";

import { CARD_SLUGS, CARD_WIDTHS, cardArtPath } from "../../lib/sinsal/cards.ts";
import { card } from "./inlay.mts";
import { OBJECTS } from "./objects.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../public/", import.meta.url));

for (const slug of CARD_SLUGS) {
  const png = new Resvg(card(OBJECTS[slug]), { fitTo: { mode: "width", value: 960 } }).render().asPng();
  for (const width of CARD_WIDTHS) {
    const file = path.join(PUBLIC_DIR, cardArtPath(slug, width));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, await sharp(png).resize({ width }).webp({ quality: 82, effort: 6 }).toBuffer());
  }
}
