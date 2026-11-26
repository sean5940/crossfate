// @vitest-environment node
/**
 * TC-epic-20261116-i3-004(integration): 유형 페이지 32장(ko·en)의 화면 Key 문자열이 typePageUxKey 한 함수의 출력과 같고
 * 그 함수의 출력이 앞 에픽 레지스트리 값과 같다.
 *
 * 머리 단언(통과해야 한다, 본문 묶음의 `beforeAll`): `REG` 가 비어 있지 않다 / `TYPE_PAGE_UX_ELEMENTS` 가 21개이고 중복이 없다 /
 * 렌더 결과의 `data-ux-key` 값 하나를 바꾼 사본이 대조에서 어긋난다.
 * 머리는 `typePageUxKey` 출력을 견주지 않는다. 본문 대조는 그 함수 호출을 감싸 기대값과 다른 값이 단언에서 실패하게 한다.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LOCALES, REPO_ROOT, loadAxes } from "./support/heads";
import { enableBaseRenderEnv } from "./support/regression-after";
import { renderTypePage, uxKeySet, uxKeyElements } from "./support/tc001-004-type-page-render";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 600_000 });

beforeAll(() => {
  // 영어 판 렌더에 필요한 환경. 끝에서 되돌린다.
  enableBaseRenderEnv();
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const ID = "TC-epic-20261116-i3-004";
const INTRO_PREFIX = "ux.type_intro_pages_32.01.";
const I2_PREFIX = "ux.epic_20261116_i2.02.";

/**
 * 앞 에픽 두 레지스트리 파일(`type-intro-pages-32/ux/keys.md`·`epic-20261116-i2/ux/keys.md`)의 UXKEY 값 가운데
 * 접두가 위 둘인 것이다. Product 저장소는 이 시험이 읽지 못해 `context/TASK-1.md` 2.4 의 21개 요소 목록으로 적었다.
 */
const INTRO_ELEMENTS = [
  "page_title", "cta_top", "systems_section", "systems_heading", "system_item", "system_name", "system_value", "system_body",
  "cta_systems", "example_section", "example_heading", "example_item", "faq_section", "faq_heading", "faq_item", "faq_question",
  "faq_answer", "cta_bottom", "hub_link",
] as const;
const I2_ELEMENTS = ["personality_section", "wealth_section"] as const;
const REG: ReadonlySet<string> = new Set([...INTRO_ELEMENTS.map((name) => INTRO_PREFIX + name), ...I2_ELEMENTS.map((name) => I2_PREFIX + name)]);

/**
 * 유형 페이지 틀(전역 출시 본문 감싸개)이 그리는 Key 다. 유형 페이지 요소가 아니라 `typePageUxKey` 의 몫이 아니므로
 * (나)의 부분집합 대조에서 뺀다. 이 한 값 밖의 Key 는 모두 출력 집합 안에 있어야 한다.
 */
const PAGE_FRAME_KEYS: ReadonlySet<string> = new Set(["ux.global_launch.06.content"]);

/** 한국어 판 모든 유형 페이지가 담아야 하는 요소(테스트 계획 TC-004 (나)). */
const KO_REQUIRED = ["page_title", "cta_top", "systems_section", "example_section", "faq_section", "cta_bottom", "personality_section", "wealth_section"] as const;

/** `typePageUxKey` 를 부른다. 함수가 없거나 던지면 기대값과 다른 문자열을 돌려 단언에서 실패하게 한다. */
async function uxKeyOf(element: string): Promise<string> {
  try {
    const module = (await import("@/server/type-pages/ux-key")) as Record<string, unknown>;
    if (typeof module.typePageUxKey !== "function") return "<typePageUxKey 없음>";
    return String((module.typePageUxKey as (name: string) => unknown)(element));
  } catch (error) {
    return `<typePageUxKey 호출 실패: ${error instanceof Error ? error.message : String(error)}>`;
  }
}

/** `values` 가운데 `allowed` 에 없는 값 목록이다. 한 값만 바뀐 집합이 이 대조에서 어긋나는지가 머리 단언이다. */
function notAllowed(values: Iterable<string>, allowed: ReadonlySet<string>): string[] {
  return [...values].filter((value) => !allowed.has(value));
}

async function typePageUxElements(): Promise<readonly string[]> {
  const module = (await import("@/server/type-pages/ux-key")) as Record<string, unknown>;
  return (module.TYPE_PAGE_UX_ELEMENTS ?? []) as readonly string[];
}

/** 모든 (로캘, 유형) 렌더 결과의 `data-ux-key` 요소 목록이다. 렌더에 실패한 장은 `problems` 에 적는다. */
async function renderAll(problems: string[]): Promise<{ locale: "ko" | "en"; typeKey: string; keys: string[] }[]> {
  const { TYPE_KEYS } = await loadAxes();
  const pages: { locale: "ko" | "en"; typeKey: string; keys: string[] }[] = [];
  for (const locale of LOCALES) {
    for (const typeKey of TYPE_KEYS) {
      const page = await renderTypePage(locale, typeKey);
      if (page.html === null) problems.push(`${locale}/${typeKey}: 페이지를 렌더하지 못했다(${page.error})`);
      else pages.push({ locale, typeKey, keys: uxKeyElements(page.html).map((element) => element.key) });
    }
  }
  return pages;
}

function sourceFilesOutsideUxKey(): string[] {
  const roots = ["apps/web/components/type-pages", "apps/web/server/type-pages", "apps/web/app/[locale]/type"].map((dir) => resolve(REPO_ROOT, dir));
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "__tests__") walk(path);
      } else if (/\.tsx?$/.test(entry.name) && entry.name !== "ux-key.ts") files.push(path);
    }
  };
  for (const root of roots) walk(root);
  return files;
}

/** 주석을 뺀 글에서 앞 에픽 두 접두로 시작하는 문자열 리터럴(따옴표·역따옴표로 연 것)의 수. */
function keyLiteralCount(source: string): number {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  return (code.match(/["'`]ux\.(?:type_intro_pages_32\.01|epic_20261116_i2\.02)\./g) ?? []).length;
}

/**
 * 머리 단언. 본문 시험 묶음의 `beforeAll` 에서 돈다. 머리가 통과해야 본문 시험이 자기 단언까지 간다.
 * 머리를 TC-ID 를 단 별도 시험으로 두면 스텁 위에서 green 이라 red-first 판정이 그 TC 를 막는다.
 */
async function headChecks(): Promise<void> {
  {
    // 레지스트리 집합이 비어 있지 않고 TYPE_PAGE_UX_ELEMENTS 가 21개이며 중복이 없다.
    const elements = await typePageUxElements();
    expect(REG.size, "머리: REG 크기").toBeGreaterThan(0);
    expect(elements.length, "머리: TYPE_PAGE_UX_ELEMENTS 길이").toBe(21);
    expect(new Set(elements).size, "머리: TYPE_PAGE_UX_ELEMENTS 서로 다른 값 수").toBe(21);
  }
  {
    // 렌더 결과의 data-ux-key 값 하나를 바꾼 사본의 집합은 대조에서 어긋난다.
    const { TYPE_KEYS } = await loadAxes();
    const page = await renderTypePage("ko", TYPE_KEYS[0]!);
    expect(page.error, "머리: 한국어 첫 유형 페이지 렌더").toBeNull();
    const rendered = uxKeySet(page.html!);
    expect(rendered.size, "머리: 렌더 결과의 data-ux-key 값 수").toBeGreaterThan(0);
    expect(notAllowed(rendered, rendered), "머리: 바꾸지 않은 집합은 대조에서 어긋나지 않는다").toEqual([]);
    const [first, ...rest] = [...rendered];
    const changed = new Set([`${first}.바꾼값`, ...rest]);
    expect(notAllowed(changed, rendered), "머리: 값 하나를 바꾼 사본은 대조에서 어긋난다").toEqual([`${first}.바꾼값`]);
  }
}

describe("유형 페이지 화면 Key", () => {
  beforeAll(headChecks);

  it(`${ID} (가) typePageUxKey 출력 21개가 서로 다르고 레지스트리 값 집합과 같으며 접두가 요소에 맞다`, async () => {
    const elements = await typePageUxElements();
    const outputs = new Map<string, string>();
    for (const element of elements) outputs.set(element, await uxKeyOf(element));
    const problems: string[] = [];
    for (const [element, output] of outputs) {
      const prefix = (I2_ELEMENTS as readonly string[]).includes(element) ? I2_PREFIX : INTRO_PREFIX;
      if (output !== prefix + element) problems.push(`${element}: 출력 ${JSON.stringify(output)} / 기대 ${JSON.stringify(prefix + element)}`);
    }
    const outputSet = new Set(outputs.values());
    expect(outputSet.size, "출력 문자열의 서로 다른 수").toBe(elements.length);
    expect(notAllowed(outputSet, REG), "출력 가운데 REG 에 없는 값").toEqual([]);
    expect(notAllowed(REG, outputSet), "REG 가운데 출력에 없는 값").toEqual([]);
    expect(problems, "요소마다 접두와 이름이 맞는지").toEqual([]);
  });

  it(`${ID} (나) 렌더한 모든 유형 페이지(ko·en)의 data-ux-key 값이 typePageUxKey 출력 집합 안에 든다`, async () => {
    const outputSet = new Set<string>();
    for (const element of await typePageUxElements()) outputSet.add(await uxKeyOf(element));
    const problems: string[] = [];
    const { TYPE_KEYS } = await loadAxes();
    const pages = await renderAll(problems);
    expect(pages.length, "렌더에 성공한 장 수").toBe(LOCALES.length * TYPE_KEYS.length);
    for (const { locale, typeKey, keys } of pages) {
      const outside = notAllowed(keys.filter((key) => !PAGE_FRAME_KEYS.has(key)), outputSet);
      if (outside.length > 0) problems.push(`${locale}/${typeKey}: 출력 집합 밖 Key ${JSON.stringify([...new Set(outside)])}`);
    }
    expect(problems.slice(0, 5), `(나) 출력 집합 밖 Key 가 있는 장 ${problems.length}곳(앞 다섯)`).toEqual([]);
  });

  it(`${ID} (나) 한국어 유형 페이지 32장이 모두 제목·세 CTA·세 절 요소의 Key 를 담는다`, async () => {
    const problems: string[] = [];
    const { TYPE_KEYS } = await loadAxes();
    const pages = (await renderAll(problems)).filter((page) => page.locale === "ko");
    expect(pages.length, "렌더에 성공한 한국어 장 수").toBe(TYPE_KEYS.length);
    const required = new Map<string, string>();
    for (const element of KO_REQUIRED) required.set(element, await uxKeyOf(element));
    for (const { typeKey, keys } of pages) {
      const missing = [...required].filter(([, key]) => !keys.includes(key)).map(([element, key]) => `${element}=${JSON.stringify(key)}`);
      if (missing.length > 0) problems.push(`ko/${typeKey}: 없는 Key ${missing.join(", ")}`);
    }
    expect(problems.slice(0, 5), `(나) 필수 Key 가 빠진 한국어 장 ${problems.length}곳(앞 다섯)`).toEqual([]);
  });

  it(`${ID} (나) 유형 페이지마다 성격·재물 절 Key 요소가 정확히 1개씩이다`, async () => {
    const keys = [await uxKeyOf("personality_section"), await uxKeyOf("wealth_section")];
    const problems: string[] = [];
    const { TYPE_KEYS } = await loadAxes();
    const pages = await renderAll(problems);
    expect(pages.length, "렌더에 성공한 장 수").toBe(LOCALES.length * TYPE_KEYS.length);
    for (const { locale, typeKey, keys: pageKeys } of pages) {
      for (const key of keys) {
        const count = pageKeys.filter((candidate) => candidate === key).length;
        if (count !== 1) problems.push(`${locale}/${typeKey}: ${JSON.stringify(key)} 요소 ${count}개`);
      }
    }
    expect(problems.slice(0, 5), `(나) 정확히 1개가 아닌 곳 ${problems.length}곳(앞 다섯)`).toEqual([]);
  });

  it(`${ID} (다) ux-key.ts 밖의 유형 페이지 소스에 두 접두로 시작하는 Key 문자열 리터럴이 0개다`, () => {
    // 세는 함수가 실제로 리터럴을 세는지 먼저 본다. 읽은 파일이 0개이거나 세는 식이 늘 0이면 아래 단언이 늘 통과한다.
    expect(keyLiteralCount(`const a = "${INTRO_PREFIX}page_title"; const b = \`${I2_PREFIX}x\`; // "${INTRO_PREFIX}c"`), "세기 식 점검(주석 안은 뺀다)").toBe(2);
    const uxKeySource = readFileSync(resolve(REPO_ROOT, "apps/web/server/type-pages/ux-key.ts"), "utf8");
    expect(keyLiteralCount(uxKeySource), "ux-key.ts 안의 Key 문자열 리터럴 수(세기 식이 소스에서 리터럴을 찾는지 본다)").toBeGreaterThan(0);

    const files = sourceFilesOutsideUxKey();
    expect(files.length, "훑은 소스 파일 수").toBeGreaterThan(0);
    const hits = files
      .map((file) => ({ file: file.slice(REPO_ROOT.length + 1), count: keyLiteralCount(readFileSync(file, "utf8")) }))
      .filter((item) => item.count > 0);
    expect(hits, `ux-key.ts 밖 Key 문자열 리터럴 ${hits.reduce((sum, item) => sum + item.count, 0)}개`).toEqual([]);
  });
});
