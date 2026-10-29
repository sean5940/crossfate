// @vitest-environment node
/**
 * 접속 갈래 판정 인수 테스트다. TC-global-launch-021(진입점의 나라 헤더 처리)·022(나라 목록과 갈래 판정)를 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `isLocaleEnabled('en')` 이 true 인지 본다.
 * 이 파일은 화면을 그리지 않아 `payButtonCount`·`hangulCount('Life 원 Flow')` 는 부르지 않는다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { isLocaleEnabled } from "@/i18n/config";
import { ACCESS_COUNTRY_HEADER, TEST_COUNTRY_HEADER, readAccessCountry, withAccessCountryHeader } from "@/lib/geo/access-country";
import {
  BLOCKED_COUNTRY_CODES,
  EU_MEMBER_COUNTRY_CODES,
  EU_UK_COUNTRY_CODES,
  EU_UK_DEPENDENT_TERRITORY_CODES,
  UNKNOWN_COUNTRY_CODES,
  classifyAccess,
} from "@/lib/geo/sale-region";

import { DEPENDENT_TERRITORY_TABLE, EU_MEMBER_TABLE, EU_UK_TABLE } from "./support/countries";
import { expectHeads } from "./support/keys";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));

afterEach(restoreEnv);
afterEach(() => expectHeads({ isLocaleEnabled }));

/** 손님이 보낸 나라 헤더와 시험 나라 헤더를 둘 다 단 요청이다. */
function guestRequest(): Request {
  return new Request("https://example.test/", { headers: { [ACCESS_COUNTRY_HEADER]: "US", [TEST_COUNTRY_HEADER]: "US" } });
}

describe("TC-global-launch-021 진입점의 나라 헤더", () => {
  it("TC-global-launch-021 시험 환경 값이 없으면 손님이 보낸 나라 헤더 US 를 버리고 Cloudflare 가 알린 DE 를 쓴다", () => {
    const forwarded = withAccessCountryHeader(guestRequest(), "de", {});

    expect(readAccessCountry(forwarded.headers), "읽은 나라").toBe("DE");
    expect(forwarded.headers.get(TEST_COUNTRY_HEADER), "시험 나라 헤더").toBeNull();
  });

  it("TC-global-launch-021 시험 환경 값이 있으면 시험 나라 헤더 US 를 읽고 시험 나라 헤더는 지운다", () => {
    const forwarded = withAccessCountryHeader(guestRequest(), "de", { ALLOW_TEST_COUNTRY: "1" });

    expect(readAccessCountry(forwarded.headers), "읽은 나라").toBe("US");
    expect(forwarded.headers.get(TEST_COUNTRY_HEADER), "시험 나라 헤더").toBeNull();
  });

  it("TC-global-launch-021 Cloudflare 가 나라를 알리지 않으면 손님이 보낸 나라 헤더를 지워 나라 없음으로 읽힌다", () => {
    const forwarded = withAccessCountryHeader(guestRequest(), undefined, {});

    expect(forwarded.headers.get(ACCESS_COUNTRY_HEADER), "나라 헤더").toBeNull();
    expect(readAccessCountry(forwarded.headers), "읽은 나라").toBeNull();
  });
});

describe("TC-global-launch-022 접속 갈래 판정", () => {
  it("TC-global-launch-022 나라 코드 상수는 PRD 용어집의 독립 표와 순서·개수가 같다", () => {
    expect(EU_MEMBER_COUNTRY_CODES, "EU 회원국").toEqual([...EU_MEMBER_TABLE]);
    expect(EU_MEMBER_COUNTRY_CODES, "EU 회원국 수").toHaveLength(27);
    expect(EU_UK_DEPENDENT_TERRITORY_CODES, "딸린 지역").toEqual([...DEPENDENT_TERRITORY_TABLE]);
    expect(EU_UK_DEPENDENT_TERRITORY_CODES, "딸린 지역 수").toHaveLength(10);
    expect(EU_UK_COUNTRY_CODES, "EU·영국 전체").toEqual([...EU_UK_TABLE]);
    expect(EU_UK_COUNTRY_CODES, "EU·영국 전체 수").toHaveLength(38);
    expect([...UNKNOWN_COUNTRY_CODES].sort(), "나라 모름 코드").toEqual(["T1", "XX"]);
    expect([...BLOCKED_COUNTRY_CODES].sort(), "막는 나라").toEqual(["CN", "QA", "SA"]);
  });

  it("TC-global-launch-022 독립 표 38개는 eu_uk 이고 KR 의 대소문자·공백 변형은 kr 이고 SA·QA·CN 은 blocked 다", () => {
    const wrongEuUk = EU_UK_TABLE.filter((code) => classifyAccess(code) !== "eu_uk");
    const wrongKr = ["KR", "kr", " kr "].filter((code) => classifyAccess(code) !== "kr");
    const wrongBlocked = ["SA", "QA", "CN"].filter((code) => classifyAccess(code) !== "blocked");

    expect(wrongEuUk, "eu_uk 가 아닌 독립 표 코드").toEqual([]);
    expect(wrongKr, "kr 이 아닌 KR 변형").toEqual([]);
    expect(wrongBlocked, "blocked 가 아닌 코드").toEqual([]);
  });

  it("TC-global-launch-022 US·SG·JP·AU·BR·MF 는 overseas 이고 나라 정보가 없거나 형식이 틀린 값은 unknown 이다", () => {
    const wrongOverseas = ["US", "SG", "JP", "AU", "BR", "MF"].filter((code) => classifyAccess(code) !== "overseas");
    const unknownInputs = [null, undefined, "", "XX", "xx", "T1", "USA", "1A"];
    const wrongUnknown = unknownInputs.filter((code) => classifyAccess(code) !== "unknown").map(String);

    expect(wrongOverseas, "overseas 가 아닌 코드").toEqual([]);
    expect(wrongUnknown, "unknown 이 아닌 입력").toEqual([]);
  });
});
