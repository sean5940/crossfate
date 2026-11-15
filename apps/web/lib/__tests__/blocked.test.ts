import { describe, expect, it } from "vitest";

import blockedCopy from "@/i18n/blocked.json";

import { blockedResponse, isBlockedCountry } from "../geo/blocked";

const KO_LINE = blockedCopy.lines.find((line) => line.lang === "ko")!.text;

describe("지역 차단", () => {
  it("사우디·카타르·중국 본토에서 들어오면 막는다", () => {
    expect(["SA", "QA", "CN", "cn"].map(isBlockedCountry)).toEqual([true, true, true, true]);
  });

  it("대만·홍콩·한국과 나라를 모르는 접속은 막지 않는다", () => {
    expect(["TW", "HK", "KR", "AE", "", null, undefined].map(isBlockedCountry)).toEqual([
      false, false, false, false, false, false, false,
    ]);
  });

  it("막힌 곳에는 451 안내 화면을 캐시 없이 돌려준다", async () => {
    const res = blockedResponse();
    expect(res.status).toBe(451);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const html = await res.text();
    expect(html).toContain(KO_LINE);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('name="robots" content="noindex"');
  });
});
