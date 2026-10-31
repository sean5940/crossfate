import { describe, expect, it } from "vitest";

import { PAYMENT_PROVIDERS_EFFECTIVE_DATE, applyRevision, legalDocs, termsNotice } from "../legal";

describe("결제대행사 개정 판의 켜고 끄기", () => {
  it("적용일 상수가 아직 null 이라 운영 화면은 지금 판 그대로다", () => {
    expect(PAYMENT_PROVIDERS_EFFECTIVE_DATE).toBeNull();
    expect(legalDocs("ko")).toEqual(legalDocs("ko", undefined, null));
    expect(termsNotice("ko", new Date("2026-11-28T12:00:00+09:00"))).toBeNull();
  });

  it("바탕 문단을 찾지 못하면 조용히 넘어가지 않고 던진다", () => {
    const base = legalDocs("ko", undefined, null).find((d) => d.slug === "terms")!;
    const patch = {
      previousTitle: "{date}",
      upcomingLabel: "",
      upcomingTitle: "",
      notice: { message: "", linkLabel: "" },
      replace: [{ from: "없는 문단", to: ["새 문단"] }],
    };
    expect(() => applyRevision(base, patch, "2026-12-01", "ko")).toThrow(/바탕 문단/);
  });
});
