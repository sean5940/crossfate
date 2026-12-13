/**
 * ADR-0064 6절이 정한 새 공개 이름이 모두 있는지 확인한다(선례 `adr-0055-exports.test.ts`).
 * 「실제」 는 몸체가 있는 심볼이고 「스텁」 은 뒤 task 가 몸체를 채울 함수이며 「타입」 은 값이 없는 타입 이름이다.
 * 스텁의 반환값은 여기서 단언하지 않는다. 동작은 각 모듈 곁의 시험과 인수 시험이 본다.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  NOINDEX_ROBOTS,
  canonicalOf,
  checkHomeVerification,
  checkRobots,
  checkSitemapUrl,
  classifyLink,
  extractSameSiteLinks,
  hasNoindex,
  parseRobotsTxt,
  robotsTxtFromRules,
  sitemapLocs,
  sitemapXmlFromEntries,
} from "../../server/seo/indexability";
import { siteVerificationValues } from "../../server/seo/verification";
import { assertReleaseSiteVerification, homeHtmlHasVerification } from "../../scripts/release/site-verification-check";
import { runIndexCheck } from "../../scripts/ops/seo-index-check";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

type Status = "실제" | "스텁" | "타입";

const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "apps/web/server/seo/indexability.ts",
    [
      ["NOINDEX_ROBOTS", "실제"],
      ["ResponseView", "타입"],
      ["hasNoindex", "스텁"],
      ["canonicalOf", "스텁"],
      ["sitemapLocs", "스텁"],
      ["sitemapXmlFromEntries", "스텁"],
      ["robotsTxtFromRules", "스텁"],
      ["RobotsView", "타입"],
      ["parseRobotsTxt", "스텁"],
      ["extractSameSiteLinks", "스텁"],
      ["LinkIndexState", "타입"],
      ["classifyLink", "스텁"],
      ["UrlIndexProblem", "타입"],
      ["checkSitemapUrl", "스텁"],
      ["checkRobots", "스텁"],
      ["checkHomeVerification", "스텁"],
    ],
  ],
  ["apps/web/server/seo/verification.ts", [["siteVerificationValues", "스텁"]]],
  [
    "apps/web/scripts/release/site-verification-check.ts",
    [
      ["assertReleaseSiteVerification", "스텁"],
      ["homeHtmlHasVerification", "스텁"],
    ],
  ],
  ["apps/web/scripts/ops/seo-index-check.ts", [["runIndexCheck", "스텁"]]],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|class|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0064 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(join(REPO_ROOT, file), "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("판정 모듈은 순수 모듈이라 server-only 를 가져오지 않는다", () => {
    const source = readFileSync(join(REPO_ROOT, "apps/web/server/seo/indexability.ts"), "utf8");
    expect(source).not.toMatch(/["']server-only["']/);
  });

  it("scripts 아래 두 모듈은 node 가 바로 돌 수 있게 `@/` 별칭을 쓰지 않는다", () => {
    for (const file of ["apps/web/scripts/release/site-verification-check.ts", "apps/web/scripts/ops/seo-index-check.ts"]) {
      const source = readFileSync(join(REPO_ROOT, file), "utf8");
      expect(source, file).not.toMatch(/from ["']@\//);
    }
  });
});

describe("ADR-0064 실제 심볼의 값", () => {
  it("NOINDEX_ROBOTS 는 색인만 막고 링크는 따라가게 둔다", () => {
    expect(NOINDEX_ROBOTS).toEqual({ index: false, follow: true });
  });
});

describe("ADR-0064 스텁 심볼의 꼴", () => {
  it("함수 이름들이 함수다", () => {
    const fns = {
      hasNoindex,
      canonicalOf,
      sitemapLocs,
      sitemapXmlFromEntries,
      robotsTxtFromRules,
      parseRobotsTxt,
      extractSameSiteLinks,
      classifyLink,
      checkSitemapUrl,
      checkRobots,
      checkHomeVerification,
      siteVerificationValues,
      assertReleaseSiteVerification,
      homeHtmlHasVerification,
      runIndexCheck,
    };
    for (const [name, fn] of Object.entries(fns)) expect(typeof fn, name).toBe("function");
  });
});
