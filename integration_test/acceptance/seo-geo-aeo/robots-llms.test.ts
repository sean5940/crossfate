// @vitest-environment node
/**
 * robots.txt 와 llms.txt 인수 테스트: 세 라우트가 이동·rewrite 를 거치지 않음(002), robots 허용·차단(004), llms.txt 내용(018).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { requireFromWeb } from "../open-to-unlock/support/web-modules";
import { ENV_JA, ENV_KO, ENV_OPS, PROD_ORIGIN, ROBOTS_UAS, LEGAL_PATHS } from "./support/constants";
import { pathOf, privateLike, restOf, underPath } from "./support/paths";
import { AGE_YEAR_PATHS, BIRTH_YEAR_PATHS, CALENDAR_PATHS, CAREFUL_YEAR_PATHS, DAEBOREUM_PATHS, DATE_TOOL_PATHS, GANJI_PATHS, HWANGAP_PATHS, JEOLGI_PATHS, JESA_PATHS, KOREAN_NAME_PATHS, LUNAR_PATHS, METHOD_PATHS, NAME_MATCH_PATHS, OMIKUJI_URL_EN, OMIKUJI_URL_KO, PAIR_MATCH_PATHS, SEOLLAL_PATHS, SINSAL_PATHS, SONNAL_PATHS, TYPE_HUB_URL_EN, TYPE_HUB_URL_KO, WHAT_TO_CALL_PATHS, YUT_PATHS, ZODIAC_MATCH_PATHS, ZODIAC_PATHS, expectedCount, expectedPublicUrls, hubCount, omikujiCount } from "./support/public-urls";
import { robotsAllows, robotsSitemaps } from "./support/robots";
import { robotsText } from "./support/serialize";
import { attempt, errorText, mdLinks, setDiff, stubEnvs } from "./support/tc-helpers";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

/** 제목의 해가 해마다 바뀌는 쪽이다. llms.txt 는 빌드 때 굳으므로 해가 없는 이름을 싣는다. */
const YEARLESS_NAMES: Readonly<Record<string, string>> = {
  "/age": "만 나이 계산기와 나이표",
  "/hwangap": "환갑·칠순·팔순 나이",
  "/daeboreum": "정월대보름 달 뜨는 시각",
  "/seollal": "설날 날짜와 연휴",
  "/yut": "윷놀이 규칙과 윷 던지기",
  "/jeolgi": "24절기 날짜와 시간",
  "/jeolgi/ipchun": "입춘 날짜와 입춘대길 입춘첩 인쇄",
  "/samjae": "올해와 내년의 삼재띠",
  "/newyear/greetings": "연말·새해 인사말",
  "/en/newyear/greetings": "Happy New Year in Korean",
  "/careful-year": "네 나라의 조심하는 해",
  "/en/careful-year": "Unlucky Years in Four Places",
  ...Object.fromEntries(AGE_YEAR_PATHS.map((path) => [path, `${path.slice("/age/".length)}년생 나이와 띠`])),
};

const THREE_PATHS =["/sitemap.xml", "/robots.txt", "/llms.txt"] as const;

beforeEach(() => {
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

interface Rule {
  source: string;
  destination?: string;
}

/** Next 가 규칙의 `source` 를 경로에 맞춰 보는 함수(path-to-regexp)로 판정한다. 읽지 못하는 source 는 맞지 않는 것으로 본다. */
function sourceMatches(source: string, path: string): boolean {
  try {
    const { match } = requireFromWeb("next/dist/compiled/path-to-regexp") as {
      match: (pattern: string, options?: object) => (target: string) => false | object;
    };
    return match(source, { decode: decodeURIComponent })(path) !== false;
  } catch {
    return false;
  }
}

/** `rewrites()` 가 배열이거나 단계별 객체여도 규칙을 한 배열로 편다. */
function flattenRewrites(raw: unknown): Rule[] {
  if (Array.isArray(raw)) return raw as Rule[];
  if (raw === null || typeof raw !== "object") return [];
  return Object.values(raw as Record<string, unknown>).flatMap((v) => (Array.isArray(v) ? (v as Rule[]) : []));
}

describe("세 라우트의 이동·rewrite", () => {
  it("TC-seo-geo-aeo-002 사이트맵·robots.txt·llms.txt 는 언어판 이동과 한국어 rewrite 를 거치지 않는다", async () => {
    const problems: string[] = [];
    const statuses: number[] = [];

    for (const [name, env] of [["ENV_OPS", ENV_OPS], ["ENV_JA", ENV_JA]] as const) {
      stubEnvs({ ...env });
      const redirectsMod = await attempt(() => import("@/server/guides/guide-redirects"));
      if (!redirectsMod.ok) {
        problems.push(`${name}: guide-redirects 불러오기 실패 ${errorText(redirectsMod.error)}`);
      } else {
        for (const path of THREE_PATHS) {
          if (redirectsMod.value.guideRedirectFor(path, env) !== null) problems.push(`${name}: guideRedirectFor(${path}) 가 null 아님`);
        }
        for (const rule of redirectsMod.value.guideRedirectsForConfig(env)) {
          if (THREE_PATHS.some((p) => sourceMatches(rule.source, p))) problems.push(`${name}: 이동 규칙 ${rule.source} 가 세 경로에 맞음`);
        }
      }

      const config = await attempt(async () => (await import("@/next.config")).default);
      if (!config.ok) {
        problems.push(`${name}: next.config 불러오기 실패 ${errorText(config.error)}`);
      } else {
        const cfg = config.value as { redirects?: () => Promise<Rule[]>; rewrites?: () => Promise<unknown> };
        const redirects = cfg.redirects ? await cfg.redirects() : [];
        for (const rule of redirects) {
          if (THREE_PATHS.some((p) => sourceMatches(rule.source, p))) problems.push(`${name}: redirects() 규칙 ${rule.source} 가 세 경로에 맞음`);
        }
        const rewrites = flattenRewrites(cfg.rewrites ? await cfg.rewrites() : []);
        for (const rule of rewrites) {
          const toKo = /^\/ko(\/|$)/.test(rule.destination ?? "");
          if (toKo && THREE_PATHS.some((p) => sourceMatches(rule.source, p))) problems.push(`${name}: rewrite ${rule.source} 가 세 경로를 /ko 로 옮김`);
        }
      }

      const route = await attempt(async () => (await import("@/app/llms.txt/route")).GET());
      statuses.push(route.ok ? route.value.status : -1);
    }

    expect(problems).toEqual([]);
    expect(statuses, "ENV_OPS·ENV_JA 두 번의 llms.txt GET 상태").toEqual([200, 200]);
  });
});

const PRIVATE_DISALLOW = ["/result/", "/match/", "/invite/", "/en/result/", "/en/match/", "/en/invite/"];

describe("robots.txt", () => {
  it("TC-seo-geo-aeo-004 robots.txt 가 열 개 user-agent 모두에 공개 페이지를 열고 사이트맵 한 줄을 알린다", async () => {
    const robots = await attempt(async () => (await import("@/app/robots")).default());
    expect(robots.ok, robots.ok ? "" : errorText(robots.error)).toBe(true);
    const text = robotsText(robots.ok ? robots.value : {});
    const paths = expectedPublicUrls().map((u) => new URL(u).pathname);
    expect(paths.length, "판정할 경로 수").toBeGreaterThan(0);

    const blocked = ROBOTS_UAS.flatMap((ua) => paths.filter((p) => !robotsAllows(text, ua, p)).map((p) => `${ua} ${p}`));
    expect(blocked, "막힌 (user-agent, 경로)").toEqual([]);
    expect(robotsSitemaps(text), "Sitemap 줄").toEqual([`${PROD_ORIGIN}/sitemap.xml`]);

    const valueOf = (field: string) =>
      text
        .split(/\r?\n/)
        .map((line) => new RegExp(`^${field}:\\s*(.*)$`, "i").exec(line)?.[1]?.trim())
        .filter((v): v is string => v !== undefined);
    expect(valueOf("User-agent"), "User-agent 줄").toEqual(["*"]);
    const disallow = valueOf("Disallow");
    expect(setDiff(disallow, PRIVATE_DISALLOW), "Disallow 값 집합과 비공개 여섯 경로의 차이").toBe("");

    const rules = await attempt(async () => (await import("@/server/seo/robots-rules")).privateDisallowPaths(ENV_OPS));
    expect(rules.ok, rules.ok ? "" : errorText(rules.error)).toBe(true);
    expect(setDiff(disallow, rules.ok ? rules.value : []), "Disallow 값 집합과 privateDisallowPaths 의 차이").toBe("");

    const ruleValues = [...valueOf("Disallow"), ...valueOf("Allow")];
    expect(ruleValues.some((v) => v.includes("*") || v.includes("$")), "규칙 값의 * 와 $").toBe(false);
    expect(ruleValues.some((v) => v.startsWith("/ko/")), "규칙 값의 /ko/ 접두").toBe(false);
  });
});

/** 링크 주소를 llms.txt 에서 나뉜 순서의 등급으로 바꾼다: 홈 0 → 체계 해설 1 → 비교 2 → 유형 3 → 띠별 신년 쪽과 신년 입구·띠별 모음·연하장·가족 띠 화면 4 → 목록 5 → 글 6. */
function rankOf(url: string): number {
  const path = restOf(pathOf(url));
  if (path === "/") return 0;
  if (underPath(path, "/system") && path !== "/system") return 1;
  if (underPath(path, "/compare") && path !== "/compare") return 2;
  if (underPath(path, "/type") && path !== "/type") return 3;
  if (underPath(path, "/newyear/ddi") && path !== "/newyear/ddi") return 4;
  if (path === "/bell" || path === "/newyear" || path === "/newyear/ddi" || path === "/newyear/card" || path === "/newyear/greetings" || path === "/newyear/tojeong" || path === "/newyear/family") return 4;
  if (path === "/guides") return 5;
  if (underPath(path, "/guides")) return 6;
  return 9;
}

async function callLlms() {
  return attempt(async () => {
    const res = (await import("@/app/llms.txt/route")).GET();
    return { status: res.status, contentType: res.headers.get("content-type"), text: await res.text() };
  });
}

/** 절 제목 줄로 본문을 나눠 절별 본문을 낸다. */
function sectionsOf(text: string): Map<string, string> {
  const out = new Map<string, string>();
  let name = "";
  for (const line of text.split("\n")) {
    if (line.startsWith("## ")) {
      name = line;
      out.set(name, "");
    } else if (name !== "") {
      out.set(name, `${out.get(name)}${line}\n`);
    }
  }
  return out;
}

describe("llms.txt", () => {
  it("TC-seo-geo-aeo-018 llms.txt 가 서비스 설명과 공개 페이지 한국어·영어판 링크를 담는다", async () => {
    const res = await callLlms();
    expect(res.ok, res.ok ? "" : errorText(res.error)).toBe(true);
    const { status, contentType, text } = res.ok ? res.value : { status: 0, contentType: null, text: "" };
    expect(status).toBe(200);
    expect(contentType).toBe("text/markdown; charset=utf-8");

    const lines = text.split("\n");
    expect(lines[0]).toBe("# crossfate");
    const second = lines.slice(1).find((l) => l.trim() !== "") ?? "";
    expect(second.startsWith("> ")).toBe(true);
    const seo = await attempt(() => import("@/server/seo/page-seo"));
    expect(seo.ok, seo.ok ? "" : errorText(seo.error)).toBe(true);
    expect(second.slice(2)).toBe(seo.ok ? seo.value.homeDescription("en") : "(page-seo 불러오기 실패)");

    expect(lines.filter((l) => l === "## 한국어"), "## 한국어 절 수").toHaveLength(1);
    expect(lines.filter((l) => l === "## English"), "## English 절 수").toHaveLength(1);
    const sections = sectionsOf(text);
    const legal = new Set((["ko", "en"] as const).flatMap((l) => LEGAL_PATHS[l]!.map((p) => PROD_ORIGIN + (l === "ko" ? p : `/${l}${p}`))));
    const pagesMod = await attempt(() => import("@/server/seo/public-pages"));
    const pages = pagesMod.ok ? pagesMod.value.listPublicPages(ENV_OPS) : [];

    for (const [lang, heading] of [["ko", "## 한국어"], ["en", "## English"]] as const) {
      const links = mdLinks(sections.get(heading) ?? "");
      // 유형 허브와 뽑기 화면은 llms.txt 에 싣지 않으므로 기대 주소와 개수에서 뺀다.
      const expected = expectedPublicUrls([lang]).filter((u) => !legal.has(u) && u !== TYPE_HUB_URL_KO && u !== TYPE_HUB_URL_EN && u !== OMIKUJI_URL_KO && u !== OMIKUJI_URL_EN);
      expect(links.length, `${heading} 절 링크 수(기대 개수에서 약관·허브·뽑기 화면 몫을 뺀 값)`).toBe(
        expectedCount(lang) - LEGAL_PATHS[lang]!.length - hubCount(lang) - omikujiCount(lang),
      );
      expect(links.filter((l) => pathOf(l.url) === "/type"), `${heading} 절의 /type 링크 수`).toHaveLength(0);
      expect(setDiff(links.map((l) => pathOf(l.url)), expected.map(pathOf)), `${heading} 절 링크 경로 집합의 차이`).toBe("");
      // 날짜 화면 셋과 나이표 묶음이 목록의 어디에 오는지는 명세가 정하지 않아 나머지 주소의 차례만 본다. 있는지는 위 집합 단언이 본다.
      const ranks = links.filter((l) => ![...DATE_TOOL_PATHS, ...SONNAL_PATHS, ...CALENDAR_PATHS, ...BIRTH_YEAR_PATHS, ...SINSAL_PATHS, ...KOREAN_NAME_PATHS, ...WHAT_TO_CALL_PATHS, ...METHOD_PATHS, ...LUNAR_PATHS, ...ZODIAC_PATHS, ...CAREFUL_YEAR_PATHS, ...ZODIAC_MATCH_PATHS, ...PAIR_MATCH_PATHS, ...NAME_MATCH_PATHS, ...HWANGAP_PATHS, ...DAEBOREUM_PATHS, ...SEOLLAL_PATHS, ...YUT_PATHS, ...JESA_PATHS, ...JEOLGI_PATHS, ...GANJI_PATHS].includes(restOf(pathOf(l.url)))).map((l) => rankOf(l.url));
      expect(ranks, `${heading} 절 링크 차례`).toEqual([...ranks].sort((a, b) => a - b));
      if (lang === "ko") expect(links[0]?.url).toBe(`${PROD_ORIGIN}/`);

      for (const link of links) {
        const page = pages.find((p) => pathOf(PROD_ORIGIN + (p.paths.get(lang) ?? "/\0")) === pathOf(link.url));
        const title = seo.ok && page !== undefined ? seo.value.publicPageTitle(page, lang) : "(등록표에 없는 주소)";
        expect(link.title, `${link.url} 의 링크 글`).toBe(YEARLESS_NAMES[pathOf(link.url)] ?? title);
      }
    }

    expect(mdLinks(text).filter((l) => privateLike(pathOf(l.url))), "비공개 경로 링크").toEqual([]);
    for (const url of legal) expect(text.includes(url), `약관 ${url}`).toBe(false);
    expect(text.endsWith("\n")).toBe(true);

    stubEnvs({ ...ENV_KO, ENABLED_LOCALES: undefined });
    const ko = await callLlms();
    expect(ko.ok && ko.value.text.includes("## English"), "ENV_KO 에서 ## English 절").toBe(false);
    expect(ko.ok, "ENV_KO 호출").toBe(true);
  });
});
