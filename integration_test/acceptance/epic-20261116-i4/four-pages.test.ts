// @vitest-environment node
/**
 * TC-epic-20261116-i4-009(integration): 배포 전 판에서 네 유형 페이지(ko)를 서버 렌더하면 다섯 절 문장이 그 판의 typePageSentences 와 같고
 * 매·제비 두 장 네 절에 같은 문장이 0개다. AC-005 의 운영 주소 확인(TC-005)을 대신하지 않는다.
 *
 * 머리 단언(통과해야 한다, `beforeAll`): 네 유형이 한국어 이름으로 모두 찾아진다 / 각 `/type/<slug>` 퍼센트 인코딩 경로가
 * TC-005 `web-path` 와 같다 / 같은 문장 쌍 셈이 실제로 같은 쌍을 세고 다른 쌍은 세지 않는다.
 * 본문 관측 (가)~(다)를 `expect.soft` 로 모두 단언한다.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { EXPECTED_SECTIONS, loadAxes, loadNarrate, squash, type Section } from "./support/heads";
import { enableEnglishEnv, findFiveSections, h1Texts, renderTypePage } from "./support/type-page";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 600_000 });

const ID = "TC-epic-20261116-i4-009";

/** venture-brief A-epic-20261116-i4-01 네 유형과 TC-005 `web-path` 의 같은 장 주소다(두 TC 가 같은 장을 본다). */
const FOUR: readonly { name: string; webPath: string }[] = [
  { name: "구름을 딛는 매", webPath: "/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4" },
  { name: "새벽의 제비", webPath: "/type/%EC%83%88%EB%B2%BD%EC%9D%98-%EC%A0%9C%EB%B9%84" },
  { name: "밤의 부엉이", webPath: "/type/%EB%B0%A4%EC%9D%98-%EB%B6%80%EC%97%89%EC%9D%B4" },
  { name: "안개 속 여우", webPath: "/type/%EC%95%88%EA%B0%9C-%EC%86%8D-%EC%97%AC%EC%9A%B0" },
];
/** 매·제비 두 장이 견주는 절이다(흐름 절은 견주지 않는다). */
const COMPARED_SECTIONS: readonly Section[] = ["personality", "love", "career", "wealth"];

let typeKeyOf: Record<string, string>;

/** 두 문장 목록 묶음 사이 정규화 문장이 같은 쌍의 수를 센다. */
function sameSentencePairs(left: readonly string[], right: readonly string[], normalize: (text: string) => string): { a: string; b: string }[] {
  const pairs: { a: string; b: string }[] = [];
  for (const a of left) for (const b of right) if (normalize(a) === normalize(b)) pairs.push({ a, b });
  return pairs;
}

async function headChecks(): Promise<void> {
  const { TYPE_KEYS } = await loadAxes();
  const { typeNames, normalizeSentenceForOverlap } = await loadNarrate();
  const { toSlug } = await import("@/lib/typeSlug");
  const names = typeNames("ko");

  typeKeyOf = {};
  const notFound: string[] = [];
  for (const { name } of FOUR) {
    const typeKey = TYPE_KEYS.find((candidate) => names[candidate]?.name === name);
    if (typeKey === undefined) notFound.push(name);
    else typeKeyOf[name] = typeKey;
  }
  expect(notFound, "머리: 한국어 유형 이름으로 찾지 못한 유형").toEqual([]);
  expect(new Set(Object.values(typeKeyOf)).size, "머리: 찾은 유형 키 수").toBe(FOUR.length);

  for (const { name, webPath } of FOUR) {
    expect(`/type/${toSlug(name)}`, `머리: 「${name}」 의 퍼센트 인코딩 경로가 TC-005 web-path 와 같다`).toBe(webPath);
  }
  // release.json 스모크 경로가 네 장 가운데 하나다.
  expect(FOUR.map((item) => item.webPath), "머리: 스모크 경로").toContain("/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4");

  // 같은 문장 쌍 셈이 실제로 같은 쌍을 세고 다른 쌍은 세지 않는다.
  const normalize = (text: string) => normalizeSentenceForOverlap(text, "ko");
  expect(sameSentencePairs(["돈이 모여요"], [" 돈이, 모여요. "], normalize).length, "머리: 정규화하면 같은 문장 쌍").toBe(1);
  expect(sameSentencePairs(["돈이 모여요"], ["돈을 아껴 써요"], normalize).length, "머리: 다른 문장 쌍").toBe(0);
}

describe("네 유형 페이지(ko) 배포 전 판", () => {
  beforeAll(() => {
    // 한국어 판만 그리지만 다른 TC 와 같은 렌더 환경을 맞춘다. 끝에서 되돌린다.
    enableEnglishEnv();
  });
  beforeAll(headChecks);
  afterAll(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it(`${ID} 네 유형 페이지 다섯 절이 typePageSentences 와 같고 매·제비 두 장 네 절에 같은 문장이 없다`, async () => {
    const { typePageSentences, normalizeSentenceForOverlap } = await loadNarrate();
    const { typePageUxKey } = await import("@/server/type-pages/ux-key");
    const keys = { personality: typePageUxKey("personality_section"), wealth: typePageUxKey("wealth_section") };
    const lists: Record<string, Record<Section, readonly string[]>> = {};

    for (const { name } of FOUR) {
      const typeKey = typeKeyOf[name]!;
      lists[name] = Object.fromEntries(EXPECTED_SECTIONS.map((section) => [section, typePageSentences(typeKey as never, section, "ko")])) as Record<Section, readonly string[]>;
      const page = await renderTypePage("ko", typeKey);
      if (page.html === null) {
        expect.soft(page.error, `${ID} 「${name}」 렌더`).toBeNull();
        continue;
      }
      // (가) h1 이 유형 이름이다.
      expect.soft(h1Texts(page.html), `「${name}」 h1`).toEqual([name]);
      // (나) 다섯 절 문장이 그 판의 typePageSentences 와 정규화가 같다.
      const found = findFiveSections(page.html, "ko", keys);
      const problems: string[] = [];
      for (const section of EXPECTED_SECTIONS) {
        const entry = found[section];
        if (entry.count !== 1 || entry.titleCount !== 1) {
          problems.push(`${section}: 절 본문 ${entry.count}곳 제목 ${entry.titleCount}곳`);
          continue;
        }
        if ((await squash(entry.text, "ko")) !== (await squash(lists[name]![section].join(" "), "ko"))) problems.push(`${section}: 렌더한 글이 typePageSentences 와 다르다`);
      }
      expect.soft(problems, `「${name}」(${typeKey}) 다섯 절 어긋난 곳 ${problems.length}건`).toEqual([]);
    }

    // (다) 매·제비 두 장의 성격·애정·직업·재물 절 문장 가운데 정규화가 같은 쌍이 0개다.
    const [hawk, swallow] = [lists["구름을 딛는 매"], lists["새벽의 제비"]];
    const union = (byName: Record<Section, readonly string[]> | undefined) => COMPARED_SECTIONS.flatMap((section) => byName?.[section] ?? []);
    const pairs = sameSentencePairs(union(hawk), union(swallow), (text) => normalizeSentenceForOverlap(text, "ko"));
    expect.soft(union(hawk).length, "(다) 매 네 절 문장 수").toBeGreaterThan(0);
    expect.soft(union(swallow).length, "(다) 제비 네 절 문장 수").toBeGreaterThan(0);
    expect.soft(
      pairs.slice(0, 3).map((pair) => pair.a),
      `(다) 매·제비 네 절에서 정규화가 같은 문장 쌍 ${pairs.length}개(앞 셋의 글)`,
    ).toEqual([]);
  });
});
