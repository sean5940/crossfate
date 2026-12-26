/** 소반을 띠 궁합과 함께 쓰려고 뽑은 뒤에도 2027년 소반의 HTML 이 그대로인지 본다. 값은 뽑기 전 HTML 의 지문이고 태국어는 해와 사이 이름을 태국 것으로 바꾼 뒤의 지문이다. */
import { createHash } from "node:crypto";

import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import { NEWYEAR_LOCALES } from "@/i18n/newyear-locales";
// 한국어·영어 밖 언어의 글을 채운다.
import "@/server/newyear/locale-packs";

import { DdiSoban, DdiTieLegend } from "../DdiSoban";

/** 그림을 새로 구우면 바뀌는 주소 꼬리는 뺀다. */
const fingerprint = (html: string) => createHash("sha256").update(html.replace(/\?v=[^"&]+/g, "")).digest("hex").slice(0, 16);

it("모든 언어의 소반과 실 뜻풀이가 전과 같은 HTML 을 낸다", () => {
  const seen = Object.fromEntries(
    NEWYEAR_LOCALES.map((locale) => [locale, [fingerprint(renderToStaticMarkup(<DdiSoban locale={locale} />)), fingerprint(renderToStaticMarkup(<DdiTieLegend locale={locale} />))]]),
  );
  expect(seen).toMatchInlineSnapshot(`
    {
      "en": [
        "791f1216ca57aa56",
        "3f650962b65e1e48",
      ],
      "ja": [
        "3a4fba27edbe7210",
        "0378b5f6c44e844d",
      ],
      "ko": [
        "75e1c267877b0345",
        "ac5c7cc916cbcf7f",
      ],
      "th": [
        "e86b7c12e636c96c",
        "81a7631b892e11d4",
      ],
      "vi": [
        "011398c3a5e8df43",
        "a2fa3662bb445798",
      ],
      "zh-hant": [
        "e48ae5a1ec340f44",
        "831c72b3975cea77",
      ],
    }
  `);
});
