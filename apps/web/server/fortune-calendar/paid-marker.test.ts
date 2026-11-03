import { describe, expect, it, vi } from "vitest";
import type { GroupStore } from "@/server/groups/group-store";
import type { PeriodProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

// 그룹 멤버 판정(viewer.ts)이 server-only 를 끌어오므로 route 테스트와 같은 방식으로 비운다. 판정은 메모리 대역 저장소로 본다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import {
  formatPaidMarker,
  parsePaidMarker,
  periodCheckoutPath,
  periodConfirmRedirect,
  periodReturnPath,
  type PaidMarker,
} from "./products";

// 2026-10-14 12:00 KST. 지금 주는 2026-10-12, 지금 해는 2026
const NOW = new Date("2026-10-14T03:00:00Z");

describe("formatPaidMarker·parsePaidMarker 왕복", () => {
  const cases: Array<[PaidMarker, string]> = [
    [{ kind: "week", week: "2026-10-12" }, "week:2026-10-12"],
    [{ kind: "year", year: 2026 }, "year:2026"],
    [{ kind: "group", year: 2027 }, "group:2027"],
    [{ kind: "kept", groupId: "g-abc", year: 2027 }, "kept:g-abc:2027"],
  ];

  it.each(cases)("표지 %j 를 글자로 만들고 다시 읽으면 같은 표지가 나온다", (marker, text) => {
    expect(formatPaidMarker(marker)).toBe(text);
    expect(parsePaidMarker(text)).toEqual(marker);
  });

  it.each([
    "week:garbage",
    "week:2026-10-13",
    "year:26",
    "group:2027:1",
    "kept:2027",
    "kept::2027",
    "kept:a:b:2027",
    "other:2026",
    "",
  ])("깨진 표지 %j 를 읽으면 null 이다", (raw) => {
    expect(parsePaidMarker(raw)).toBeNull();
  });

  it("표지가 없으면 null 이다", () => {
    expect(parsePaidMarker(undefined)).toBeNull();
  });
});

describe("periodReturnPath", () => {
  it("지금 주를 산 궁합은 &week 없이 궁합 주소로 돌아온다", () => {
    expect(
      periodReturnPath({ product: "week-deep", subjectId: "m-fc-x", locale: "ko", periodKey: "2026-10-12", now: NOW }),
    ).toBe("/ko/match/m-fc-x?paid=week:2026-10-12");
  });

  it("지난 주를 산 궁합은 &week 로 그 주를 가리킨다", () => {
    expect(
      periodReturnPath({ product: "week-deep", subjectId: "m-fc-x", locale: "ko", periodKey: "2026-10-05", now: NOW }),
    ).toBe("/ko/match/m-fc-x?paid=week:2026-10-05&week=2026-10-05");
  });

  it("지금 해를 산 결과는 &year 없이 결과 주소로 돌아온다", () => {
    expect(periodReturnPath({ product: "year-deep", subjectId: "r-x", locale: "ko", periodKey: "2026", now: NOW })).toBe(
      "/ko/result/r-x?paid=year:2026",
    );
  });

  it("지난 해를 산 결과는 &year 로 그 해를 가리킨다", () => {
    expect(periodReturnPath({ product: "year-deep", subjectId: "r-x", locale: "ko", periodKey: "2025", now: NOW })).toBe(
      "/ko/result/r-x?paid=year:2025&year=2025",
    );
  });

  it("그룹에 남아 있는 구매자는 그룹 주소로 돌아온다", () => {
    expect(
      periodReturnPath({
        product: "group-deep",
        subjectId: "g-1",
        locale: "ko",
        periodKey: "2026",
        now: NOW,
        groupStillMember: true,
      }),
    ).toBe("/ko/group/g-1?paid=group:2026");
  });

  it("그룹의 지난 해 구매는 &year 로 그 해를 가리킨다", () => {
    expect(
      periodReturnPath({
        product: "group-deep",
        subjectId: "g-1",
        locale: "ko",
        periodKey: "2025",
        now: NOW,
        groupStillMember: true,
      }),
    ).toBe("/ko/group/g-1?paid=group:2025&year=2025");
  });

  it("그룹을 떠난 구매자는 자기 결과 주소에 kept 표지를 달고 돌아온다", () => {
    expect(
      periodReturnPath({
        product: "group-deep",
        subjectId: "g-1",
        locale: "ko",
        periodKey: "2027",
        now: NOW,
        viewerResultId: "r-me",
        groupStillMember: false,
      }),
    ).toBe("/ko/result/r-me?paid=kept:g-1:2027");
  });

  it("그룹을 떠났는데 viewerResultId 가 없으면 던진다", () => {
    expect(() =>
      periodReturnPath({ product: "group-deep", subjectId: "g-1", locale: "ko", periodKey: "2027", now: NOW }),
    ).toThrow();
  });
});

describe("periodConfirmRedirect", () => {
  const rowOf = (product: PeriodProduct, subjectId: string, periodKey: string | null): PurchaseRecord =>
    ({ id: "pay-1", product, subjectId, periodKey }) as PurchaseRecord;

  it.each([
    ["week-deep", "m-1", "2026-10-12"],
    ["week-deep", "m-1", "2026-10-05"],
    ["year-deep", "r-1", "2026"],
    ["year-deep", "r-1", "2025"],
  ] as const)("%s 결제 확인 행(%s·%s)은 같은 시각의 periodReturnPath 와 같은 같은 사이트 경로를 낸다", async (product, subjectId, periodKey) => {
    const redirect = await periodConfirmRedirect({ purchase: rowOf(product, subjectId, periodKey), locale: "ko", now: NOW });

    expect(redirect).toBe(periodReturnPath({ product, subjectId, locale: "ko", periodKey, now: NOW }));
    expect(redirect.startsWith("/")).toBe(true);
    expect(redirect).not.toContain("//");
    expect(redirect).not.toMatch(/^[a-z][a-z0-9+.-]*:/i);
  });

  it("지금 주를 넘긴 행은 지난 주 자리 표시를 붙이고 지금 주 행은 붙이지 않는다", async () => {
    const past = await periodConfirmRedirect({ purchase: rowOf("week-deep", "m-1", "2026-10-05"), locale: "ko", now: NOW });
    const current = await periodConfirmRedirect({ purchase: rowOf("week-deep", "m-1", "2026-10-12"), locale: "ko", now: NOW });

    expect(past).toBe("/ko/match/m-1?paid=week:2026-10-05&week=2026-10-05");
    expect(current).toBe("/ko/match/m-1?paid=week:2026-10-12");
  });

  const groupRow = (periodKey: string, viewerResultId?: string): PurchaseRecord =>
    ({ id: "pay-1", product: "group-deep", subjectId: "g-1", periodKey, viewerResultId }) as PurchaseRecord;
  const groupsOf = (...resultIds: string[]) =>
    ({ listMembers: async () => resultIds.map((resultId) => ({ resultId })) }) as unknown as GroupStore;

  it("지금도 그룹 멤버인 구매자는 그룹 주소로 돌아온다", async () => {
    const redirect = await periodConfirmRedirect(
      { purchase: groupRow("2026", "r-me"), locale: "ko", now: NOW },
      { groups: groupsOf("r-other", "r-me") },
    );

    expect(redirect).toBe("/ko/group/g-1?paid=group:2026");
  });

  it("그룹을 떠난 구매자는 자기 결과 주소에 kept 표지를 달고 돌아온다", async () => {
    const redirect = await periodConfirmRedirect(
      { purchase: groupRow("2026", "r-me"), locale: "ko", now: NOW },
      { groups: groupsOf("r-other") },
    );

    expect(redirect).toBe("/ko/result/r-me?paid=kept:g-1:2026");
  });

  it("viewerResultId 없는 group-deep 행은 던진다", async () => {
    await expect(periodConfirmRedirect({ purchase: groupRow("2026"), locale: "ko", now: NOW }, { groups: groupsOf("r-me") })).rejects.toThrow(
      "viewerResultId",
    );
  });

  it("기간 상품이 아닌 행·periodKey 없는 행은 던진다", async () => {
    await expect(
      periodConfirmRedirect({ purchase: { id: "p", product: "luck-deep", subjectId: "r-1" } as PurchaseRecord, locale: "ko", now: NOW }),
    ).rejects.toThrow("기간 상품이 아니라");
    await expect(periodConfirmRedirect({ purchase: rowOf("week-deep", "m-1", null), locale: "ko", now: NOW })).rejects.toThrow("periodKey");
  });
});

describe("periodCheckoutPath", () => {
  it("한국어는 접두어 없이 상품마다 다른 결제 화면 주소를 낸다", () => {
    expect(
      (["week-deep", "year-deep", "group-deep"] as const).map((product) =>
        periodCheckoutPath({ product, subjectId: "id-1", locale: "ko" }),
      ),
    ).toEqual([
      "/match/id-1/checkout?product=week-deep",
      "/result/id-1/checkout?product=year-deep",
      "/group/id-1/checkout?product=group-deep",
    ]);
  });

  it("한국어가 아닌 로캘은 주소 앞에 로캘을 붙인다", () => {
    expect(periodCheckoutPath({ product: "year-deep", subjectId: "id-1", locale: "en" })).toBe(
      "/en/result/id-1/checkout?product=year-deep",
    );
  });
});
