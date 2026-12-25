// @vitest-environment node
/**
 * 대표 주소와 언어별 대체 주소 인수 테스트: 쿼리와 무관한 대표 주소(005), 유형 페이지 대체 주소(006),
 * 한쪽 언어판만 있는 글(007), 사이트맵 안 대체 주소 집합(050).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ENV_JA, ENV_OPS, OFF_LOCALES, PROD_ORIGIN, TYPE_SLUGS } from "./support/constants";
import { expectedPublicUrls } from "./support/public-urls";
import { attempt, errorText, metadataOf, setDiff, stubEnvs } from "./support/tc-helpers";

const useFixture = vi.hoisted(() => ({ value: false }));

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
// 나이표 묶음은 제목의 해를 요청 받은 때로 정해 generateMetadata 가 connection() 을 부른다. 요청 범위 밖에서는 던지므로 바꾼다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));
// 007 만 글 픽스처를 쓰고 나머지는 실제 글 출처를 쓴다.
vi.mock("@/server/guides/guide-source", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/guides/guide-source")>();
  const fixtures = (await import("./fixtures/guides")).guideSourceModule;
  return { ...real, getGuideArticles: () => (useFixture.value ? fixtures.getGuideArticles() : real.getGuideArticles()) };
});

beforeEach(() => {
  useFixture.value = false;
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
});

afterEach(() => {
  useFixture.value = false;
  vi.unstubAllEnvs();
});

function canonicalOf(meta: { alternates?: { canonical?: unknown } }): unknown {
  return meta.alternates?.canonical;
}

describe("대표 주소", () => {
  it("TC-seo-geo-aeo-005 공개 페이지의 대표 주소는 쿼리가 있어도 자기 언어판의 운영 주소 하나다", async () => {
    const urls = expectedPublicUrls();
    expect(urls.length, "대표 주소를 볼 공개 주소 수").toBeGreaterThan(0);

    const pub = await attempt(() => import("@/server/seo/public-pages"));
    expect(pub.ok, pub.ok ? "" : errorText(pub.error)).toBe(true);
    const alt = await attempt(() => import("@/server/seo/alternates"));
    expect(alt.ok, alt.ok ? "" : errorText(alt.error)).toBe(true);
    const pages = pub.ok ? pub.value.listPublicPages(ENV_OPS) : [];
    expect(pages.length, "등록표 항목 수").toBeGreaterThan(0);

    const problems: string[] = [];
    for (const url of urls) {
      const plain = await attempt(() => metadataOf(url));
      const queried = await attempt(() => metadataOf(url, { utm_source: "test" }));
      if (!plain.ok || !queried.ok) {
        problems.push(`${url}: generateMetadata 호출 실패`);
        continue;
      }
      for (const [name, meta] of [["쿼리 없음", plain.value], ["utm_source", queried.value]] as const) {
        const canonical = canonicalOf(meta);
        if (typeof canonical !== "string") problems.push(`${url}: ${name} canonical 이 문자열이 아님`);
        else if (canonical !== url) problems.push(`${url}: ${name} canonical 이 ${canonical}`);
        else if (canonical.includes("?") || canonical.includes("utm_source")) problems.push(`${url}: ${name} canonical 에 쿼리`);
      }

      const pathname = new URL(url).pathname;
      const hit = pages.find((p) => [...p.paths].some(([, path]) => path === pathname));
      const locale = hit === undefined ? undefined : [...hit.paths].find(([, path]) => path === pathname)?.[0];
      if (hit === undefined || locale === undefined) {
        problems.push(`${url}: 등록표에서 찾지 못함`);
        continue;
      }
      const viaAlt = await attempt(() => alt.ok ? alt.value.pageAlternates(hit, locale).canonical : "");
      if (!viaAlt.ok || viaAlt.value !== url) problems.push(`${url}: pageAlternates canonical 이 ${viaAlt.ok ? viaAlt.value : errorText(viaAlt.error)}`);
    }
    expect(problems.slice(0, 10), `대표 주소가 어긋난 ${problems.length}건 (앞 10건)`).toEqual([]);
  }, 300_000);
});

describe("언어별 대체 주소", () => {
  it("TC-seo-geo-aeo-006 유형 페이지의 대체 주소가 한국어·영어판과 x-default 를 언어마다 똑같이 낸다", async () => {
    const koSlug = TYPE_SLUGS.ko[0] ?? "none";
    const enSlug = TYPE_SLUGS.en[0] ?? "none";
    const koUrl = `${PROD_ORIGIN}/type/${koSlug}`;
    const enUrl = `${PROD_ORIGIN}/en/type/${enSlug}`;

    const ko = await attempt(() => metadataOf(koUrl));
    const en = await attempt(() => metadataOf(enUrl));
    expect(ko.ok, ko.ok ? "" : errorText(ko.error)).toBe(true);
    expect(en.ok, en.ok ? "" : errorText(en.error)).toBe(true);
    const koLanguages = ko.ok ? ko.value.alternates?.languages : undefined;
    const enLanguages = en.ok ? en.value.alternates?.languages : undefined;
    expect(koLanguages, "한국어판 alternates.languages").toBeDefined();
    expect(enLanguages, "영어판 alternates.languages").toBeDefined();
    expect(koLanguages, "두 응답의 languages").toEqual(enLanguages);

    const locales = await attempt(() => import("@/server/seo/locales"));
    expect(locales.ok, locales.ok ? "" : errorText(locales.error)).toBe(true);
    expect(locales.ok && locales.value.hreflangOf("ko"), "hreflangOf('ko')").toBe("ko");
    expect(locales.ok && locales.value.hreflangOf("en"), "hreflangOf('en')").toBe("en");
    expect(koLanguages).toEqual({ ko: koUrl, en: enUrl, "x-default": koUrl });

    const values = Object.values(koLanguages ?? {}).map(String);
    for (const off of OFF_LOCALES) {
      expect(values.filter((v) => v.includes(`/${off}/`) || v.endsWith(`/${off}`)), `꺼진 언어 ${off} 주소`).toEqual([]);
    }
  });

  it("TC-seo-geo-aeo-007 한쪽 언어판만 있는 해설 글의 대체 주소에는 그 언어판만 있다", async () => {
    useFixture.value = true;
    const koOnly = await attempt(() => metadataOf(`${PROD_ORIGIN}/guides/fixture-ko-only`));
    const enOnly = await attempt(() => metadataOf(`${PROD_ORIGIN}/en/guides/fixture-en-only`));
    const pair = await attempt(() => metadataOf(`${PROD_ORIGIN}/guides/fixture-pair`));
    for (const [name, r] of [["ko 단독", koOnly], ["en 단독", enOnly], ["짝", pair]] as const) {
      expect(r.ok, `${name} generateMetadata ${r.ok ? "" : errorText(r.error)}`).toBe(true);
    }

    const koOnlyLanguages = koOnly.ok ? (koOnly.value.alternates?.languages ?? {}) : {};
    expect(Object.keys(koOnlyLanguages).sort(), "fixture-ko-only 의 languages 키").toEqual(["ko", "x-default"]);
    expect(koOnlyLanguages).toEqual({
      ko: `${PROD_ORIGIN}/guides/fixture-ko-only`,
      "x-default": `${PROD_ORIGIN}/guides/fixture-ko-only`,
    });

    const enOnlyLanguages = enOnly.ok ? (enOnly.value.alternates?.languages ?? {}) : {};
    expect(Object.keys(enOnlyLanguages), "fixture-en-only 의 languages 키").toEqual(["en"]);
    expect(enOnlyLanguages).toEqual({ en: `${PROD_ORIGIN}/en/guides/fixture-en-only` });

    const pairLanguages = pair.ok ? (pair.value.alternates?.languages ?? {}) : {};
    expect(Object.keys(pairLanguages).sort(), "대조군 fixture-pair 의 languages 키").toEqual(["en", "ko", "x-default"]);
  });
});

type PairSets = Map<string, Set<string>>;

interface AlternatesMeasure {
  m: number;
  k: number;
  n: number;
}

/** 사이트맵 주소마다 (hreflang, 주소) 쌍 집합을 모은다. 메타데이터를 얻지 못하면 빈 집합이다. */
async function collectPairSets(urls: readonly string[]): Promise<PairSets> {
  const sets: PairSets = new Map();
  for (const url of urls) {
    const meta = await attempt(() => metadataOf(url));
    const languages = meta.ok ? (meta.value.alternates?.languages ?? {}) : {};
    sets.set(url, new Set(Object.entries(languages).map(([hreflang, address]) => `${hreflang}|${String(address)}`)));
  }
  return sets;
}

/** `대체 주소 어긋남 <m>, 사이트맵 밖 <k>, 검사 <n>` 의 세 수를 센다. */
function measureAlternates(sets: PairSets): AlternatesMeasure {
  let m = 0;
  let k = 0;
  for (const pairs of sets.values()) {
    for (const pair of pairs) {
      const address = pair.slice(pair.indexOf("|") + 1);
      const other = sets.get(address);
      if (other === undefined) k += 1;
      if (other === undefined || setDiff([...other], [...pairs]) !== "") m += 1;
    }
  }
  return { m, k, n: sets.size };
}

async function sitemapUrls(): Promise<string[]> {
  const entries = await attempt(async () => (await import("@/app/sitemap")).default() as { url: string }[]);
  expect(entries.ok, entries.ok ? "" : errorText(entries.error)).toBe(true);
  return (entries.ok ? entries.value : []).map((e) => e.url);
}

describe("사이트맵 안 대체 주소 집합", () => {
  it("TC-seo-geo-aeo-050 사이트맵 공개 페이지의 언어별 대체 주소 집합이 서로 같고 모두 사이트맵 안이다", async () => {
    for (const [name, env] of [["ENV_OPS", ENV_OPS], ["ENV_JA", ENV_JA]] as const) {
      stubEnvs({ ...env });
      const urls = await sitemapUrls();
      expect(urls.length, `${name} 사이트맵 항목 수`).toBeGreaterThan(0);

      const sets = await collectPairSets(urls);
      const measured = measureAlternates(sets);
      console.info(`${name} 대체 주소 어긋남 ${measured.m}, 사이트맵 밖 ${measured.k}, 검사 ${measured.n}`);

      const richest = [...sets.entries()].find(([, pairs]) => pairs.size >= 2);
      expect(richest, `${name} 대조군으로 쓸 대체 주소가 둘 이상인 페이지`).toBeDefined();
      if (richest !== undefined) {
        const control: PairSets = new Map(sets);
        control.set(richest[0], new Set([...richest[1]].slice(1)));
        expect(measureAlternates(control).m, `${name} 대조군: 한 쌍을 빼면 어긋남`).toBeGreaterThanOrEqual(1);
      }

      expect({ m: measured.m, k: measured.k, n: measured.n }, `${name} 측정`).toEqual({ m: 0, k: 0, n: urls.length });
    }
  }, 300_000);
});
