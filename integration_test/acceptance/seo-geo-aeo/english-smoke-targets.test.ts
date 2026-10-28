// @vitest-environment node
/**
 * 영어 운영 확인 스크립트 인수 테스트: 확인 대상 목록이 영어 공개 페이지·생년월일 입력·결제 진입 확인을 덮음(062).
 */

import { describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_OPS, LEGAL_PATHS, PROD_ORIGIN } from "./support/constants";
import { expectedPublicUrls, pp } from "./support/public-urls";
import { attempt, errorText, setDiff } from "./support/tc-helpers";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

interface Target {
  check: string;
  path: string;
  expectedHeading?: string | null;
}

/** 확인 대상의 종류다. 구현의 `EnglishCheckRow['check']` 를 읽지 않고 리터럴로 둔다. */
const CHECK_KINDS = ["page", "paid_entry", "result_flow"];
const RESULT_PATH = "/en/result/r-seo";

describe("영어 운영 확인 대상", () => {
  it("TC-seo-geo-aeo-062 영어 운영 확인 스크립트의 대상 목록이 영어 공개 페이지·생년월일 입력·결제 진입 확인을 덮는다", async () => {
    const smoke = await attempt(() => import("@/scripts/ops/seo-english-smoke"));
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    const seo = await attempt(() => import("@/server/seo/page-seo"));
    const pub = await attempt(() => import("@/server/seo/public-pages"));
    for (const [name, mod] of [["seo-english-smoke", smoke], ["guide-routing", routing], ["page-seo", seo], ["public-pages", pub]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!smoke.ok || !routing.ok || !seo.ok || !pub.ok) return;

    const targets = (await attempt(() => smoke.value.englishSmokeTargets() as readonly Target[]));
    expect(targets.ok, `englishSmokeTargets 호출 ${targets.ok ? "" : errorText(targets.error)}`).toBe(true);
    const all = targets.ok ? targets.value : [];
    expect(all.length, "englishSmokeTargets() 가 낸 확인 대상 수(스텁이면 0)").toBeGreaterThan(0);

    const pageTargets = all.filter((t) => t.check === "page");
    // 약관은 확인 대상이 아니다. 영어판 약관은 지금 없지만 있어도 뺀다.
    const legalPaths = (LEGAL_PATHS.en ?? []).map((p) => pp("en", p));
    const expectedPaths = expectedPublicUrls(["en"])
      .map((u) => u.slice(PROD_ORIGIN.length))
      .filter((p) => !legalPaths.includes(p));
    expect(setDiff(pageTargets.map((t) => t.path), expectedPaths), "page 대상 경로 집합").toBe("");
    expect(pageTargets.length, "page 대상 수").toBe(expectedPaths.length);
    expect(all.filter((t) => !CHECK_KINDS.includes(t.check)).map((t) => t.check), "page·paid_entry·result_flow 밖의 종류").toEqual([]);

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
    expect(setDiff(paidEntryPaths, ["/en", routing.value.birthInputPath("en")]), "paid_entry 대상 경로 집합(영어 홈과 영어 생년월일 입력)").toBe("");
    expect(paidEntryPaths.length, "paid_entry 대상 수").toBe(2);

    // 결과 경로를 주면 그 경로가 paid_entry 한 줄로만 더해진다.
    const withResult = await attempt(() => smoke.value.englishSmokeTargets(RESULT_PATH) as readonly Target[]);
    expect(withResult.ok, `englishSmokeTargets(결과 경로) 호출 ${withResult.ok ? "" : errorText(withResult.error)}`).toBe(true);
    const key = (t: Target) => `${t.check} ${t.path}`;
    const before = new Set(all.map(key));
    const added = (withResult.ok ? withResult.value : []).filter((t) => !before.has(key(t)));
    expect(added.map(key), "결과 경로를 주었을 때 더해진 확인 대상").toEqual([`paid_entry ${RESULT_PATH}`]);
    expect(withResult.ok ? withResult.value.length : 0, "결과 경로를 준 확인 대상 수").toBe(all.length + 1);

    const koPrefixed = all.filter((t) => t.path === "/ko" || t.path.startsWith("/ko/"));
    expect(koPrefixed.map((t) => t.path), "/ko 로 시작하는 경로").toEqual([]);
  });
});
