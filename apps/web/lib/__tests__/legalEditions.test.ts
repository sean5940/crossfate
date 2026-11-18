import { describe, expect, it } from "vitest";

import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import clauses from "@/i18n/legal/global-en-clauses.json";
import {
  COMMON_ENGLISH_LEGAL_EDITION,
  findPastEdition,
  legalEditionHref,
  legalHref,
  pickLegalEdition,
} from "@/i18n/legal/editions";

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

describe("지난 판 주소와 조회", () => {
  it("처리방침의 2026-11-06 판 주소는 /ko/legal/privacy/editions/2026-11-06 이다", () => {
    expect(legalEditionHref("ko", "privacy", "2026-11-06")).toBe("/ko/legal/privacy/editions/2026-11-06");
  });

  it("처리방침 이전 판 가운데 2026-11-06 을 찾으면 그 판 본문을 돌려준다", () => {
    const past = findPastEdition({ locale: "ko", country: "KR", slug: "privacy", effectiveDate: "2026-11-06" });
    expect(past?.effectiveDate).toBe("2026-11-06");
    expect(past?.body.updatedAt).toBe("2026-11-06");
    expect(past?.body.title).toBe("2026년 11월 6일부터 적용한 방침");
  });

  it("이전 판에 없는 날짜를 찾으면 null 을 돌려준다", () => {
    expect(findPastEdition({ locale: "ko", country: "KR", slug: "privacy", effectiveDate: "2020-01-01" })).toBeNull();
  });
});

describe("COMMON_ENGLISH_LEGAL_MESSAGES", () => {
  it("global-en-clauses.json 과 글자 그대로 같다", () => {
    expect(clauses).toStrictEqual(COMMON_ENGLISH_LEGAL_MESSAGES);
  });
});
