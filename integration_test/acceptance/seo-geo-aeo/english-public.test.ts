// @vitest-environment node
/**
 * 영어 공개 인수 테스트: 영어 공개 페이지가 영어로 열림(057), 영어 생년월일 입력에서 무료 결과·궁합·초대가 영어 공개 경로로 열림(059).
 */

import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { absoluteModulePath } from "../open-to-unlock/support/page-env";
import { COMPARE_PATHS, EN_HEADING_KEYS, ENV_OPS, LEGAL_PATHS, N_CMP, N_SYS, PROD_ORIGIN, SYSTEM_PATHS, TYPE_SLUGS } from "./support/constants";
import { renderLocaleLayout, htmlLangOf } from "./support/page-call";
import { CALENDAR_PATHS, CAREFUL_YEAR_PATHS, DATE_TOOL_PATHS, JIBANG_PATHS, KOREAN_NAME_PATHS, LUNAR_PATHS, METHOD_PATHS, NAME_MATCH_PATHS, NEWYEAR_DDI_SLUGS, PAIR_MATCH_PATHS, SONNAL_PATHS, bellCount, birthYearPaths,hubCount, newyearCardCount, newyearDdiCount, newyearDdiIndexCount, newyearEntryCount, newyearFamilyCount, newyearGreetingsCount, newyearTojeongCount, omikujiCount, pp, WHAT_TO_CALL_PATHS, ZODIAC_MATCH_PATHS, ZODIAC_PATHS } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, errorText, firstH1Text, renderOutcome, stubEnvs } from "./support/tc-helpers";

/** epic-20261102 메인 대시보드의 영어 소개 제목. 메인 첫 h1 이다. */
const EN_HOME_INTRO_TITLE = "Four readings from one birth date";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
// 홈이 부르는 connection() 은 요청 범위 밖에서 던지므로 아무것도 하지 않는 함수로 바꾼다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("./fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

beforeEach(() => {
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

/** 점으로 이은 키를 JSON 에서 찾는다. 평평한 키와 중첩 키를 모두 본다. 문자열이 아니면 null 이다. */
function jsonValue(json: unknown, dottedKey: string): string | null {
  if (json !== null && typeof json === "object" && dottedKey in (json as object)) {
    const flat = (json as Record<string, unknown>)[dottedKey];
    return typeof flat === "string" ? flat : null;
  }
  let node: unknown = json;
  for (const part of dottedKey.split(".")) {
    if (node === null || typeof node !== "object") return null;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : null;
}

/** 루트 레이아웃을 그 언어로 렌더해 `html[lang]` 을 읽는다. 렌더가 실패하면 실패 이유를 글로 낸다. */
async function htmlLangOfLayout(locale: string): Promise<string> {
  const layout = await attempt(() => renderLocaleLayout(locale));
  if (!layout.ok) return `(레이아웃 렌더 실패 ${errorText(layout.error)})`;
  if (layout.value.html === null) return "(레이아웃 404)";
  return htmlLangOf(layout.value.html);
}

describe("영어 공개 페이지", () => {
  it("TC-seo-geo-aeo-057 운영 언어 설정에서 영어 공개 페이지가 영어로 열린다", async () => {
    const englishGuides = getGuideArticles().filter((a) => a.lang === "en");
    expect(englishGuides.length, "영어 해설 글 수").toBe(8);

    const seo = await attempt(() => import("@/server/seo/page-seo"));
    const pub = await attempt(() => import("@/server/seo/public-pages"));
    const locales = await attempt(() => import("@/server/seo/locales"));
    for (const [name, mod] of [["page-seo", seo], ["public-pages", pub], ["locales", locales]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    const pages = pub.ok ? pub.value.listPublicPages(ENV_OPS) : [];
    expect(pages.length, "등록표 항목 수").toBeGreaterThan(0);

    const ui = await attempt(() => JSON.parse(readFileSync(absoluteModulePath("apps/web/i18n/en/ui.json"), "utf8")) as unknown);
    expect(ui.ok, `영어 문구 파일 읽기 ${ui.ok ? "" : errorText(ui.error)}`).toBe(true);

    // 홈 + 유형 목록 + 유형 32 + 띠별 신년 쪽 12 + 신년 입구 + 띠별 모음 + 연하장 + 인사말 + 토정비결 조견표 + 가족 띠 화면 + 산통 + 제야의 종 + 2027년 소개 + 2027년 달력 + 한국 이름 둘 + 계산 방법 + 음력 변환 + 지방 쓰는 법 + 띠 순서 + 네 나라의 조심하는 해 + 띠 궁합 열셋 + 두 생일 궁합 + 이름 궁합 +날짜 도구 셋 + 손 없는 날 14 + 체계 해설 + 비교 + 해설 글 목록 + 영어 해설 글. 영어판 약관은 렌더 대상이 아니다.
    const expectedRenders = 1 + hubCount("en") + 32 + newyearDdiCount("en") + newyearEntryCount("en") + newyearDdiIndexCount("en") + newyearCardCount("en") + newyearGreetingsCount("en") + newyearTojeongCount("en") + newyearFamilyCount("en") + omikujiCount("en") + bellCount("en") + birthYearPaths("en").length + DATE_TOOL_PATHS.length + SONNAL_PATHS.length + CALENDAR_PATHS.length + KOREAN_NAME_PATHS.length + WHAT_TO_CALL_PATHS.length + METHOD_PATHS.length + LUNAR_PATHS.length + JIBANG_PATHS.length + ZODIAC_PATHS.length + CAREFUL_YEAR_PATHS.length + ZODIAC_MATCH_PATHS.length + PAIR_MATCH_PATHS.length + NAME_MATCH_PATHS.length + N_SYS + N_CMP + 1 + englishGuides.length;
    const counted = await attempt(() => (pub.ok ? pub.value.countPublicPages("en", ENV_OPS) : -1));
    expect(counted.ok, `countPublicPages 호출 ${counted.ok ? "" : errorText(counted.error)}`).toBe(true);
    expect((counted.ok ? counted.value : -1) - (LEGAL_PATHS.en ?? []).length, "countPublicPages('en') 에서 약관 몫을 뺀 수(스텁이면 0)").toBe(expectedRenders);

    const paths = [
      pp("en", ""),
      pp("en", "/type"),
      ...TYPE_SLUGS.en.map((s) => pp("en", `/type/${s}`)),
      ...NEWYEAR_DDI_SLUGS.map((s) => pp("en", `/newyear/ddi/${s}`)),
      pp("en", "/newyear"),
      pp("en", "/newyear/ddi"),
      pp("en", "/newyear/card"),
      pp("en", "/newyear/greetings"),
      pp("en", "/newyear/tojeong"),
      pp("en", "/newyear/family"),
      pp("en", "/santong"),
      pp("en", "/bell"),
      ...birthYearPaths("en").map((p) => pp("en", p)),
      ...CALENDAR_PATHS.map((p) => pp("en", p)),
      ...KOREAN_NAME_PATHS.map((p) => pp("en", p)),
      ...WHAT_TO_CALL_PATHS.map((p) => pp("en", p)),
      ...ZODIAC_MATCH_PATHS.map((p) => pp("en", p)),
      ...PAIR_MATCH_PATHS.map((p) => pp("en", p)),
      ...NAME_MATCH_PATHS.map((p) => pp("en", p)),
      ...METHOD_PATHS.map((p) => pp("en", p)),
      ...LUNAR_PATHS.map((p) => pp("en", p)),
      ...JIBANG_PATHS.map((p) => pp("en", p)),
      ...ZODIAC_PATHS.map((p) => pp("en", p)),
      ...CAREFUL_YEAR_PATHS.map((p) => pp("en", p)),
      ...DATE_TOOL_PATHS.map((p) => pp("en", p)),
      ...SONNAL_PATHS.map((p) => pp("en", p)),
      ...SYSTEM_PATHS.map((p) => pp("en", p)),
      ...COMPARE_PATHS.map((p) => pp("en", p)),
      pp("en", "/guides"),
      ...englishGuides.map((a) => pp("en", `/guides/${a.slug}`)),
    ];

    const problems: string[] = [];
    let rendered = 0;
    for (const path of paths) {
      const page = await renderOutcome(PROD_ORIGIN + path);
      if (page.state !== "ok") {
        problems.push(`${path}: ${page.state} ${page.error}`);
        continue;
      }
      rendered += 1;
      const h1 = firstH1Text(page.html);
      if (path.startsWith("/en/guides/")) {
        const article = englishGuides.find((a) => path === pp("en", `/guides/${a.slug}`));
        if (h1 !== article?.title) problems.push(`${path}: h1 이 글 title 과 다름`);
      } else if (path === "/en/guides") {
        if (h1 !== "Guides") problems.push(`${path}: h1 이 Guides 아님 (${h1})`);
      } else if (path === "/en") {
        // epic-20261102 가 메인 첫 h1 을 사이트 이름(home.title)에서 대시보드 소개 제목으로 바꿨다.
        // 사이트 이름은 JSON-LD name 으로 남으므로 여기서는 h1 이 영어 소개 제목인지만 본다.
        // 기대값은 epic-20261102 인수 시험 문구 상수(support/copy.ts 의 en introTitle)와 같은 글이다.
        const homeTitle = ui.ok ? jsonValue(ui.value, EN_HEADING_KEYS[0]) : null;
        if (homeTitle === null) problems.push(`${path}: 문구 파일에 home.title 이 없음`);
        if (h1 !== EN_HOME_INTRO_TITLE) problems.push(`${path}: h1 이 영어 소개 제목이 아님 (${h1})`);
      } else {
        const entry = pages.find((p) => p.paths.get("en") === path);
        const heading = entry !== undefined && seo.ok ? seo.value.publicPageHeading(entry, "en") : null;
        if (h1 !== heading) problems.push(`${path}: h1 이 publicPageHeading 과 다름 (${h1} / ${heading})`);
      }
    }
    expect(problems.slice(0, 10), `영어 렌더 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);
    expect(rendered, "렌더 수").toBe(expectedRenders);
    expect(paths.length, "렌더 대상 수").toBe(expectedRenders);

    const lang = await htmlLangOfLayout("en");
    expect(lang, "html lang").toBe(locales.ok ? locales.value.hreflangOf("en") : "(locales 불러오기 실패)");
    expect(lang, "html lang 이 en").toBe("en");
  }, 300_000);
});

describe("영어 무료 흐름", () => {
  it("TC-seo-geo-aeo-059 영어 생년월일 입력에서 무료 결과·궁합·초대가 영어 공개 경로로 열린다", async () => {
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    const flows = await attempt(() => import("@/test-support/locale-flows"));
    const pathMod = await attempt(() => import("@/i18n/public-path"));
    for (const [name, mod] of [["guide-routing", routing], ["locale-flows", flows], ["public-path", pathMod]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!routing.ok || !flows.ok || !pathMod.ok) return;

    const birthPath = routing.value.birthInputPath("en");
    expect(birthPath.startsWith("/en"), "birthInputPath('en')").toBe(true);
    const birth = await renderOutcome(PROD_ORIGIN + birthPath);
    expect(birth.state, `영어 생년월일 입력 렌더 ${birth.error}`).toBe("ok");

    const en = await attempt(() => flows.value.createFreeResultForTest({ birthDate: "1990-05-17", locale: "en" }));
    const ko = await attempt(() => flows.value.createFreeResultForTest({ birthDate: "1990-05-17", locale: "ko" }));
    const match = await attempt(() => flows.value.createMatchForTest({ inviterBirthDate: "1990-05-17", partnerBirthDate: "1992-11-03", locale: "en" }));
    for (const [name, r] of [["영어 결과", en], ["한국어 결과", ko], ["영어 궁합", match]] as const) {
      expect(r.ok, `${name} 만들기 ${r.ok ? "" : errorText(r.error)}`).toBe(true);
    }
    if (!en.ok || !ko.ok || !match.ok) return;

    expect(en.value.resultId, "영어 결과 id").not.toBe("");
    expect(en.value.path, "영어 결과 path").toBe(`/en/result/${en.value.resultId}`);
    expect(ko.value.path, "한국어 대조군 path").toBe(`/result/${ko.value.resultId}`);
    expect(match.value.invitePath.startsWith("/en/invite/"), "invitePath").toBe(true);
    expect(match.value.matchPath.startsWith("/en/match/"), "matchPath").toBe(true);

    for (const [name, path] of [["결과", en.value.path], ["초대", match.value.invitePath], ["궁합", match.value.matchPath]] as const) {
      const page = await renderOutcome(PROD_ORIGIN + path);
      expect(page.state, `${name} 렌더 ${page.error}`).toBe("ok");
      expect(pathMod.value.splitPublicPath(path, ENV_OPS)?.locale, `${name} splitPublicPath locale`).toBe("en");
    }

    expect(await htmlLangOfLayout("en"), "html lang").toBe("en");
  }, 120_000);
});
