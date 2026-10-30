import { describe, expect, it } from "vitest";

import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import clauses from "@/i18n/legal/global-en-clauses.json";
import { COMMON_ENGLISH_LEGAL_EDITION, legalHref, pickLegalEdition } from "@/i18n/legal/editions";

import { editionFor } from "../legal";

describe("pickLegalEdition", () => {
  it.each(["US", "SG", "JP", "KR", null, "DE"])("영어 화면은 접속 나라가 %s 여도 공통 영어 판 GLOBAL.en 을 돌려준다", (country) => {
    expect(pickLegalEdition({ locale: "en", country })).toBe("GLOBAL.en");
    expect(COMMON_ENGLISH_LEGAL_EDITION).toBe("GLOBAL.en");
  });

  it.each(["KR", "JP", "TW", "US", null, "XX"])("한국어 화면은 접속 나라가 %s 여도 editionFor 가 고른 판의 이름을 돌려준다", (country) => {
    const edition = editionFor("ko", country);
    const expected = edition ? `${edition.country}.${edition.locale}` : "";
    expect(pickLegalEdition({ locale: "ko", country })).toBe(expected);
  });

  it("한국어 판이 있는 접속 나라 KR 에서는 KR.ko 를 돌려준다", () => {
    expect(pickLegalEdition({ locale: "ko", country: "KR" })).toBe("KR.ko");
  });
});

describe("legalHref", () => {
  it("로케일과 slug 로 /로케일/legal/slug 주소를 만든다", () => {
    expect(legalHref("en", "refund")).toBe("/en/legal/refund");
    expect(legalHref("ko", "terms")).toBe("/ko/legal/terms");
  });
});

describe("COMMON_ENGLISH_LEGAL_MESSAGES", () => {
  it("global-en-clauses.json 과 글자 그대로 같다", () => {
    expect(clauses).toStrictEqual(COMMON_ENGLISH_LEGAL_MESSAGES);
  });
});
