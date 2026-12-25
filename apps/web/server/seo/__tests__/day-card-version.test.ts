/** 저장 단추가 쓰는 카드 그림의 판이 지금 카드 내용과 맞는지 본다. 판이 낡으면 옛 그림이 1년 동안 남는다. */
import { createHash } from "node:crypto";

import { expect, it } from "vitest";

import { STEMS } from "@/content/date-tools/codes";
import { DAY_CARD_VERSION } from "@/lib/date-tools/shared-day";

import { shareCardHash } from "../share-card";
import { dayShareCard } from "../share-cards";

it("카드 예순 장의 지문을 모은 값과 판이 같다", () => {
  const prints = (["ko", "en", "ja", "zh-hant", "th", "vi"] as const).flatMap((locale) =>
    STEMS.map((stem) => shareCardHash(dayShareCard(stem, locale), locale)),
  );
  expect(new Set(prints).size).toBe(60);
  expect(DAY_CARD_VERSION).toBe(createHash("sha256").update(prints.join()).digest("hex").slice(0, 8));
});
