// @vitest-environment node
/**
 * 영어 운영 확인 스크립트 인수 테스트: 확인 대상 목록이 영어 공개 페이지·생년월일 입력·결제 페이지를 덮음(062).
 */

import { describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_OPS, PROD_ORIGIN } from "./support/constants";
import { expectedPublicUrls, pp } from "./support/public-urls";
import { attempt, errorText, setDiff } from "./support/tc-helpers";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

interface Target {
  check: string;
  path: string;
  expectedHeading?: string;
}

describe("영어 운영 확인 대상", () => {
  it("TC-seo-geo-aeo-062 영어 운영 확인 스크립트의 대상 목록이 영어 공개 페이지·생년월일 입력·결제 페이지를 덮는다", async () => {
    const smoke = await attempt(() => import("@/scripts/ops/seo-english-smoke"));
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    const seo = await attempt(() => import("@/server/seo/page-seo"));
    const pub = await attempt(() => import("@/server/seo/public-pages"));
    const entry = await attempt(() => import("@/server/paid-sale/paid-entry"));
    for (const [name, mod] of [["seo-english-smoke", smoke], ["guide-routing", routing], ["page-seo", seo], ["public-pages", pub], ["paid-entry", entry]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!smoke.ok || !routing.ok || !seo.ok || !pub.ok || !entry.ok) return;

    const targets = (await attempt(() => smoke.value.englishSmokeTargets() as readonly Target[]));
    expect(targets.ok, `englishSmokeTargets 호출 ${targets.ok ? "" : errorText(targets.error)}`).toBe(true);
    const all = targets.ok ? targets.value : [];
    expect(all.length, "확인 대상 수").toBeGreaterThan(0);

    const pageTargets = all.filter((t) => t.check === "page");
    const expectedPaths = expectedPublicUrls(["en"]).map((u) => u.slice(PROD_ORIGIN.length));
    expect(setDiff(pageTargets.map((t) => t.path), expectedPaths), "page 대상 경로 집합").toBe("");
    expect(pageTargets.length, "page 대상 수").toBe(46);

    const pages = pub.value.listPublicPages(ENV_OPS);
    const englishGuides = getGuideArticles().filter((a) => a.lang === "en");
    const headingProblems: string[] = [];
    for (const target of pageTargets) {
      const guide = englishGuides.find((a) => target.path === pp("en", `/guides/${a.slug}`));
      let expected: string | null;
      if (guide) expected = guide.title;
      else if (target.path === pp("en", "/guides")) expected = "Guides";
      else {
        const page = pages.find((p) => p.paths.get("en") === target.path);
        expected = page === undefined ? null : seo.value.publicPageHeading(page, "en");
      }
      if (target.expectedHeading !== expected) headingProblems.push(`${target.path}: ${String(target.expectedHeading)} / ${String(expected)}`);
    }
    expect(headingProblems.slice(0, 10), `expectedHeading 어긋남 ${headingProblems.length}건 (앞 10건)`).toEqual([]);

    const paidEntryPaths = all.filter((t) => t.check === "paid_entry").map((t) => t.path);
    expect(paidEntryPaths, "paid_entry 대상에 영어 홈").toContain("/en");
    expect(paidEntryPaths, "paid_entry 대상에 영어 생년월일 입력").toContain(routing.value.birthInputPath("en"));

    const checkout = all.filter((t) => t.check === "checkout_404");
    expect(checkout.length, "checkout_404 대상 수").toBeGreaterThanOrEqual(1);
    for (const t of checkout) {
      expect(entry.value.isCheckoutHref(t.path), `checkout_404 경로 ${t.path} 가 결제 주소 꼴`).toBe(true);
      expect(t.path.startsWith("/en"), `checkout_404 경로 ${t.path} 가 /en 으로 시작`).toBe(true);
    }

    const koPrefixed = all.filter((t) => t.path === "/ko" || t.path.startsWith("/ko/"));
    expect(koPrefixed.map((t) => t.path), "/ko 로 시작하는 경로").toEqual([]);
  });
});
