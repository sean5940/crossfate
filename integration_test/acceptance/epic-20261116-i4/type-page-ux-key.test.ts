// @vitest-environment node
/**
 * TC-epic-20261116-i4-007(integration): 유형 페이지 32장(ko·en)의 화면 Key 문자열이 typePageUxKey 한 함수의 출력과 같고
 * 그 출력이 앞 에픽 레지스트리 값과 같다.
 *
 * 머리 단언(통과해야 한다, `beforeAll`): `REG` 가 비어 있지 않다 / `TYPE_PAGE_UX_ELEMENTS` 에 중복이 없다 /
 * 이 에픽 Key 상수가 접두 `ux.epic_20261116_i4.01.` 이 아니다 / 렌더 결과 Key 값 하나를 바꾼 사본이 대조에서 어긋난다.
 * 머리는 `typePageUxKey` 출력과 렌더 결과의 값 자체를 견주지 않는다. 본문 관측 (가)~(다)를 `expect.soft` 로 모두 단언한다.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { I2_ELEMENTS, I2_PREFIX, INTRO_PREFIX, LOCALES, REG, REPO_ROOT, SHARED_SENTENCES_KEY_REG, loadAxes } from "./support/heads";
import { enableEnglishEnv, renderTypePage, uxKeyElements, uxKeySet } from "./support/type-page";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 600_000 });

const ID = "TC-epic-20261116-i4-007";

/**
 * 유형 페이지 요소가 아니라 `typePageUxKey` 의 몫이 아닌 Key 둘이다. (나)의 부분집합 대조에서 뺀다.
 * 앞의 것은 유형 페이지 틀(전역 출시 본문 감싸개)이 그리고 뒤의 것은 한국어 유형 그림 컴포넌트(`TYPE_ART_UX_KEYS.typePageArt`,
 * 에픽 epic-20261122 레지스트리)가 그린다. 뒤의 것을 빼지 않으면 B 에서도 ko 32장이 모두 어긋나
 * 이 에픽이 무엇을 바꾸든 이 시험이 계속 red 로 남는다. 기준 파일 `typePageUxKeys` 와의 같음은 이 둘을 포함해 따로 견준다.
 */
const NON_ELEMENT_KEYS: ReadonlySet<string> = new Set(["ux.global_launch.06.content", "ux.epic_20261122.02.type_art"]);

/** 모든 화면이 함께 쓰는 공통 틀(머리·바닥·서랍)의 Key 접두다. 유형 페이지 본문이 아니라 (나)의 두 대조에서 뺀다(ADR-0078 2.10). */
const FRAME_KEY_PREFIX = "ux.crossfate_s3_design_md.frame.";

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

/** 유형 페이지 소스 가운데 `typePageUxKey` 정의 파일(`ux-key.ts`)을 뺀 파일이다. 시험 폴더는 뺀다. */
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

/** 주석을 뺀 글에서 앞 에픽 두 접두로 시작하는 문자열 리터럴(따옴표·역따옴표로 연 것)의 수다. */
function keyLiteralCount(source: string): number {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  return (code.match(/["'`]ux\.(?:type_intro_pages_32\.01|epic_20261116_i2\.02)\./g) ?? []).length;
}

/** 머리 단언이다. `beforeAll` 에서 돈다. */
async function headChecks(): Promise<void> {
  const elements = await typePageUxElements();
  expect(REG.size, "머리: REG 크기").toBeGreaterThan(0);
  expect(elements.length, "머리: TYPE_PAGE_UX_ELEMENTS 길이").toBeGreaterThan(0);
  expect(new Set(elements).size, "머리: TYPE_PAGE_UX_ELEMENTS 서로 다른 값 수").toBe(elements.length);

  // 이 에픽은 유형 페이지에 새 Key 를 더하지 않는다(UXDR-0049). 이 에픽의 Key 상수는 접두 `ux.epic_20261116_i4.01.` 이 아니다.
  const { SHARED_SENTENCES_UX_KEY } = await import("@/components/result-layout/shared-sentences");
  expect([SHARED_SENTENCES_KEY_REG, SHARED_SENTENCES_UX_KEY].filter((key) => key.startsWith("ux.epic_20261116_i4.01.")), "머리: 접두 ux.epic_20261116_i4.01. 인 Key").toEqual([]);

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

describe("유형 페이지 화면 Key", () => {
  beforeAll(() => {
    // 영어 판 렌더에 필요한 환경이다. 끝에서 되돌린다.
    enableEnglishEnv();
  });
  beforeAll(headChecks);
  afterAll(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it(`${ID} 유형 페이지 32장(ko·en)의 Key 가 typePageUxKey 출력이고 그 출력이 앞 에픽 레지스트리 값이다`, async () => {
    const { TYPE_KEYS } = await loadAxes();
    const elements = await typePageUxElements();

    // (가) 요소마다 typePageUxKey 를 부른다. 출력 집합이 REG 와 같고 요소마다 출력이 서로 다르다.
    const outputs = new Map<string, string>();
    for (const element of elements) outputs.set(element, await uxKeyOf(element));
    const outputSet = new Set(outputs.values());
    {
      const prefixProblems: string[] = [];
      for (const [element, output] of outputs) {
        const prefix = (I2_ELEMENTS as readonly string[]).includes(element) ? I2_PREFIX : INTRO_PREFIX;
        if (output !== prefix + element) prefixProblems.push(`${element}: 출력 ${JSON.stringify(output)} / 기대 ${JSON.stringify(prefix + element)}`);
      }
      expect.soft(outputSet.size, "(가) 출력 문자열의 서로 다른 수").toBe(elements.length);
      expect.soft(notAllowed(outputSet, REG), "(가) 출력 가운데 REG 에 없는 값").toEqual([]);
      expect.soft(notAllowed(REG, outputSet), "(가) REG 가운데 출력에 없는 값").toEqual([]);
      expect.soft(prefixProblems.slice(0, 5), `(가) 요소마다 접두와 이름이 맞는지 어긋난 곳 ${prefixProblems.length}건`).toEqual([]);
    }

    // (나) 로캘마다 32장을 서버 렌더해 [data-ux-key] 값 목록 S[locale][typeKey] 를 모은다.
    {
      const { readSubtypeRegressionBase, diffTypePageUxKeys } = await import("@/test-support/subtype-regression");
      const before = await readSubtypeRegressionBase();
      const sectionKeys = [outputs.get("personality_section") ?? "", outputs.get("wealth_section") ?? ""];
      const problems: string[] = [];
      const rendered = { ko: {} as Record<string, readonly string[]>, en: {} as Record<string, readonly string[]> };
      let pageCount = 0;
      for (const locale of LOCALES) {
        for (const typeKey of TYPE_KEYS) {
          const page = await renderTypePage(locale, typeKey);
          if (page.html === null) {
            problems.push(`${locale}/${typeKey}: 페이지를 렌더하지 못했다(${page.error})`);
            continue;
          }
          pageCount += 1;
          const keys = uxKeyElements(page.html).map((element) => element.key).filter((key) => !key.startsWith(FRAME_KEY_PREFIX));
          rendered[locale][typeKey] = keys;
          const outside = notAllowed(keys.filter((key) => !NON_ELEMENT_KEYS.has(key)), outputSet);
          if (outside.length > 0) problems.push(`${locale}/${typeKey}: 출력 집합 밖 Key ${JSON.stringify([...new Set(outside)])}`);
          for (const key of sectionKeys) {
            const count = keys.filter((candidate) => candidate === key).length;
            if (count !== 1) problems.push(`${locale}/${typeKey}: ${JSON.stringify(key)} 요소 ${count}개`);
          }
        }
      }
      expect.soft(pageCount, "(나) 렌더에 성공한 장 수").toBe(LOCALES.length * TYPE_KEYS.length);
      expect.soft(problems.slice(0, 5), `(나) 어긋난 곳 ${problems.length}건(앞 다섯)`).toEqual([]);
      // 영어 유형 페이지는 PR #1139 부터 한국어와 같은 절을 같은 차례로 낸다. 그래서 영어도 한국어 기준과 견준다.
      const base = { ...before, typePageUxKeys: { ko: before.typePageUxKeys.ko, en: before.typePageUxKeys.ko } } as typeof before;
      const diff = diffTypePageUxKeys(base, { ...before, typePageUxKeys: rendered } as typeof before);
      expect.soft(diff.slice(0, 5), `(나) 기준 파일 typePageUxKeys 와 다른 장 ${diff.length}곳(앞 다섯)`).toEqual([]);
    }

    // (다) 유형 페이지 소스에서 앞 에픽 두 접두로 시작하는 문자열 리터럴이 typePageUxKey 정의 파일 밖에 있는지 센다.
    {
      // 세는 식이 실제로 리터럴을 세는지 먼저 본다. 읽은 파일이 0개이거나 세는 식이 늘 0이면 아래 단언이 늘 통과한다.
      expect.soft(keyLiteralCount(`const a = "${INTRO_PREFIX}page_title"; const b = \`${I2_PREFIX}x\`; // "${INTRO_PREFIX}c"`), "(다) 세기 식 점검(주석 안은 뺀다)").toBe(2);
      const uxKeySource = readFileSync(resolve(REPO_ROOT, "apps/web/server/type-pages/ux-key.ts"), "utf8");
      expect.soft(keyLiteralCount(uxKeySource), "(다) ux-key.ts 안의 Key 문자열 리터럴 수(세기 식이 소스에서 리터럴을 찾는지 본다)").toBeGreaterThan(0);
      const files = sourceFilesOutsideUxKey();
      expect.soft(files.length, "(다) 훑은 소스 파일 수").toBeGreaterThan(0);
      const hits = files
        .map((file) => ({ file: file.slice(REPO_ROOT.length + 1), count: keyLiteralCount(readFileSync(file, "utf8")) }))
        .filter((item) => item.count > 0);
      expect.soft(hits, `(다) ux-key.ts 밖 Key 문자열 리터럴 ${hits.reduce((sum, item) => sum + item.count, 0)}개`).toEqual([]);
    }
  });
});
