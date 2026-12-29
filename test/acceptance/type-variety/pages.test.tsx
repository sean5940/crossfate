/** 홈·유형 페이지와 검색에 잡히는 주소(TC-008). */

import type { ReactElement } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { CAREFUL_YEAR_PATHS, GANJI_PATHS, JEOLGI_PATHS, JESA_PATHS, KOREAN_NAME_PATHS, METHOD_PATHS, NAME_MATCH_PATHS, SINSAL_PATHS, WHAT_TO_CALL_PATHS, ZODIAC_MATCH_PATHS, ZODIAC_PATHS } from "../../../integration_test/acceptance/seo-geo-aeo/support/public-urls";

import { CELL_COUNT, loadEngines, loadNarrate, loadReadingAccuracy, loadTypeVariety, loadTypeVarietyBase } from "./support/variety";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock(
  "@/node_modules/next/cache.js",
  async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule,
);
// 홈은 요청을 기다리는 `connection()` 을 부른다. 시험에는 요청이 없어 바로 끝나게 한다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  connection: async () => undefined,
}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

let restoreNetwork: () => void = () => undefined;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
});

afterAll(() => restoreNetwork());

async function htmlOf(page: ReactElement): Promise<string> {
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  const { ReactDOMServer } = await import("../../../integration_test/acceptance/open-to-unlock/support/web-modules");
  const stream = await ReactDOMServer.renderToReadableStream(await withI18nProvider("ko", page));
  await stream.allReady;
  return new Response(stream).text();
}

describe("검색에 잡히는 화면", () => {
  it("TC-type-variety-008 배포 첫 화면에 서비스 이름이, 유형 페이지에 유형 이름이 보이고 사이트맵·유형 페이지 주소 목록이 바꾸기 전과 같다", async () => {
    const { default: Home } = await import("@/app/[locale]/page");
    const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
    const home = await htmlOf(await Home({ params: Promise.resolve({ locale: "ko" }) }));
    expect(home, "홈 HTML").toContain("교차운세");
    const typePage = await htmlOf(await TypePage({ params: Promise.resolve({ locale: "ko", slug: "구름을-딛는-매" }) }));
    expect(typePage, "유형 페이지 HTML").toContain("구름을 딛는 매");

    const dump = await (await loadTypeVariety()).loadTypeVarietyBaseDump();
    const base = await loadTypeVarietyBase();
    const [sitemap, typePages] = [await base.sitemapPaths(), await base.typePagePaths()];
    // 이 에픽 뒤에 다른 결정으로 더한 주소다(신년 입구는 ADR-0085, 가족 띠 화면, 띠별 모음, 영어 산통, 영어 유형 목록, 영어 날짜 도구, 한국어 나이표 묶음, 2027년 달력, 한국어 신살 쪽, 영어 한국 이름 쪽, 계산 방법 쪽, 음력 변환, 띠 순서, 두 생일 궁합, 이름 궁합, 한국어 환갑 쪽, 정월대보름 쪽, 설날 쪽, 윷놀이 쪽, 제사 쪽, 절기 쪽, 육십갑자 쪽은 그 뒤).
    const sonnal = Array.from({ length: 13 }, (_, i) => `/taekil/sonnal/${i === 0 ? "2026-12" : `2027-${String(i).padStart(2, "0")}`}`);
    const englishTools = ["/manse", "/iljin", "/taekil", "/taekil/sonnal", ...sonnal].map((path) => `/en${path}`);
    const byYear = ["/year/2027", "/en/year/2027", "/year/2028",...Array.from({ length: 12 }, (_, i) => `/age/${1988 + i}`)];
    const addedLater = ["/newyear", "/en/newyear", "/newyear/family", "/en/newyear/family", "/newyear/ddi", "/en/newyear/ddi", "/newyear/card", "/en/newyear/card", "/newyear/greetings", "/en/newyear/greetings", "/newyear/tojeong", "/en/newyear/tojeong", "/en/santong", "/en/type", "/taekil/sonnal", ...sonnal, ...englishTools, "/bell", "/en/bell", "/calendar/2027", "/en/calendar/2027", "/lunar", "/en/lunar", "/match", "/en/match", "/age", "/hwangap", "/daeboreum", "/seollal", "/yut", "/samjae", ...byYear, ...SINSAL_PATHS, ...JESA_PATHS, "/en/jesa/jibang",...JEOLGI_PATHS, ...GANJI_PATHS, ...NAME_MATCH_PATHS.flatMap((path) => [path, `/en${path}`]), ...[...KOREAN_NAME_PATHS, ...WHAT_TO_CALL_PATHS].map((path) => `/en${path}`), ...METHOD_PATHS.flatMap((path) => [path, `/en${path}`]), ...ZODIAC_PATHS.flatMap((path) => [path, `/en${path}`]), ...CAREFUL_YEAR_PATHS.flatMap((path) => [path, `/en${path}`]), ...ZODIAC_MATCH_PATHS.flatMap((path) => [path, `/en${path}`])];
    expect([...sitemap].sort(), "사이트맵 주소").toEqual([...dump.sitemapPaths, ...addedLater].sort());
    expect([...typePages].sort(), "유형 페이지 주소").toEqual([...dump.typePagePaths].sort());
    expect(new Set(typePages).size, "유형 페이지 주소 수").toBe(32);

    const { allBirthCells } = await loadEngines();
    const { birthCellText } = await loadNarrate();
    const names = allBirthCells()
      .map((cell) => birthCellText(cell).name.replaceAll(" ", "-"))
      .filter((name) => name !== "");
    // 손 없는 날의 달, 해 소개와 달력의 해, 태어난 해는 달력 숫자라 칸 번호가 아니다.
    const calendar = [...sonnal, ...byYear, "/calendar/2027"];
    const exposed = [...sitemap, ...typePages].filter((address) => !calendar.includes(address.replace(/^\/en/, ""))).filter((address) => {
      const readable = decodeURIComponent(address);
      const hasCellNumber = readable.split(/[/\-_=?]/).some((part) => /^\d+$/.test(part) && Number(part) < CELL_COUNT);
      return hasCellNumber || names.some((name) => readable.includes(name));
    });
    expect(exposed, "칸 이름이나 번호를 담은 주소").toEqual([]);
  });
});
