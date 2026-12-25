// @vitest-environment node
/**
 * 이름마다 출처 주소가 있고 모은 주소가 확인 기록과 같은지 보는 인수 테스트다. TC-local-expressions-008 을 본다.
 * 주소는 열지 않고 글자로만 견준다.
 */

import { readdirSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { collectExpressionSources } from "@/content/expressions/check";
import { featureExpressions, omikujiExpressions } from "@/content/expressions/index";
import { EXPRESSION_LOCALES } from "@/content/expressions/types";
import { OMIKUJI_FORTUNE_ITEMS_V2 } from "@/content/omikuji/slips-v2.ko";

import { SOURCE_URLS } from "./support/expression-tables";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const EXPRESSIONS_DIR = resolve(import.meta.dirname, "../../../apps/web/content/expressions");
/** 이 에픽 다음에 더한 언어의 꼬리를 단 파일이다. 세 언어는 산통 자료만 있고 기능 소개(`features.*`)는 아직 없다. */
const NEXT_LOCALE_FILE = /[._-](?:zh[-_]?hant|th|vi)\.[^.]+$/i;

describe("TC-local-expressions-008 이름의 출처", () => {
  it("TC-local-expressions-008 이름 항목마다 https 출처가 있고 모은 주소가 확인 기록과 같으며 다음 증분 언어 파일이 없다", () => {
    expect([...EXPRESSION_LOCALES], "자료 언어").toEqual(["en", "ja"]);
    const names = EXPRESSION_LOCALES.flatMap((locale) => {
      const pack = omikujiExpressions(locale);
      return [
        { path: `${locale}.name`, sources: pack.name.sources },
        ...Object.entries(pack.grades).map(([key, { name }]) => ({ path: `${locale}.grades.${key}`, sources: name.sources })),
        ...Object.entries(pack.items).map(([key, { name }]) => ({ path: `${locale}.items.${key}`, sources: name.sources })),
        ...Object.entries(featureExpressions(locale)).map(([key, { name }]) => ({
          path: `${locale}.features.${key}`,
          sources: name.sources,
        })),
      ];
    });
    expect(names, "이름 항목 수").toHaveLength((1 + 10 + 5 + OMIKUJI_FORTUNE_ITEMS_V2.length) * EXPRESSION_LOCALES.length);
    expect(
      names.filter(({ sources }) => sources.length === 0 || !sources.every((url) => url.startsWith("https://"))).map(({ path }) => path),
      "출처가 없거나 https 가 아닌 이름",
    ).toEqual([]);

    const collected = new Set(collectExpressionSources().map(({ url }) => url));
    expect(collected.size, "모은 주소 수").toBeGreaterThan(0);
    expect([...collected].sort(), "모은 주소와 확인 기록").toEqual([...SOURCE_URLS].sort());
    expect([...new Set(names.flatMap(({ sources }) => sources))].sort(), "자료의 주소와 확인 기록").toEqual([...SOURCE_URLS].sort());

    expect(["omikuji.zh-hant.ts", "features.th.ts", "omikuji.vi.ts"].every((file) => NEXT_LOCALE_FILE.test(file)), "파일 이름 검사 대조").toBe(true);
    const files = readdirSync(EXPRESSIONS_DIR);
    expect(files, "자료 디렉터리").toContain("omikuji.en.ts");
    expect(files.filter((file) => NEXT_LOCALE_FILE.test(file)).sort(), "다음 증분 언어 파일").toEqual(["omikuji.th.ts", "omikuji.vi.ts", "omikuji.zh-hant.ts"]);
  });
});
