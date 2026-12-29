/** 펼쳐 둔 카드 그림이 낡지 않았는지 가리는 해시다. 그림을 만드는 스크립트와 그림을 지키는 시험이 함께 쓴다. */
import { createHash } from "node:crypto";

import { NEWYEAR_CARD_LOCALES } from "../../i18n/newyear-card-locales.ts";
import { cardScene } from "../../lib/newyear/card-scene.ts";
import { shelfFile, shelfStyle } from "../../lib/newyear/card-shelf.ts";
import { KR_COLORS, type KrColorToken } from "../../lib/newyear/kr-tokens.ts";
import { DDI_SLUGS } from "../../server/newyear/constants.ts";
import { kitAssetOfBranch, kitImageSrc } from "../../server/newyear/kit-names.ts";

const LENGTH = 10;

/** 그림에 적힌 글을 뺀 나머지다. 조각과 글의 자리와 색, 띠마다의 모양, 인형 그림 가운데 하나라도 바뀌면 값이 바뀐다. 글과 줄은 시험이 따로 견준다. */
export function drawingHash(): string {
  const sample = { hello: "가", text: "가", name: "", seal: ["가", "가"], address: "가" } as const;
  const cards = DDI_SLUGS.map((_, branch) => [cardScene(shelfStyle(branch), sample), kitImageSrc(kitAssetOfBranch(branch), 720)]);
  const colored = JSON.stringify(cards, (key, value: unknown) => (key === "fill" || key === "stroke" ? KR_COLORS[value as KrColorToken] : value));
  return createHash("sha256").update(colored).digest("hex").slice(0, LENGTH);
}

/** 그림 예순 장의 이름과 내용이다. `read` 는 `shelfFile` 이 낸 이름으로 그림을 읽는다. */
export function picturesHash(read: (file: string) => Uint8Array): string {
  const hash = createHash("sha256");
  for (const locale of NEWYEAR_CARD_LOCALES) {
    for (const slug of DDI_SLUGS) {
      const file = shelfFile(locale, slug);
      hash.update(file).update(read(file));
    }
  }
  return hash.digest("hex").slice(0, LENGTH);
}
