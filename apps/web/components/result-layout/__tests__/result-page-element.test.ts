/**
 * 결과 화면 시험 진입점이 지금의 결과 페이지를 그대로 그리는지 확인한다.
 *
 * 페이지 전체를 감싸는 진입점이라 서버 쪽 의존(요청 헤더·저장소·소유 쿠키·구매·열기 상태·서버 액션)을
 * 모두 고정값으로 바꾼다. 대체가 많은 것은 이 때문이다. 같은 대체를 쓰는 「이어서 보기」 자리도 여기서 본다.
 */

import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import ResultPage from "@/app/[locale]/result/[id]/page";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/ko/result/result-fixture-1",
}));
vi.mock("@/app/actions", () => ({
  unlockReport: async () => ({}),
  pickGender: async () => ({}),
  deleteMyReading: async () => ({}),
  confirmPayment: async () => ({}),
}));
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) =>
    id === "result-fixture-1"
      ? { id, nickname: "시험", input: { date: "1990-05-17", time: "09:30" }, createdAt: "2026-09-06T00:00:00.000Z" }
      : null,
}));
const viewer = vi.hoisted(() => ({ owner: false }));
vi.mock("@/lib/ownership", () => ({
  isOwner: async () => viewer.owner,
  isOwnerInCookieHeader: async () => viewer.owner,
  ownerCookieHeader: async () => "",
}));
vi.mock("@/lib/purchase", () => ({
  findUnlockedPurchase: async () => null,
  paymentAdapter: () => ({ live: false, notice: null }),
}));
vi.mock("@/server/open-step/report-view", () => ({ getReportView: async () => ({ kind: "unchanged" }) }));

// 결과 페이지가 올해 운세 요약에 현재 시각(getNow)을 읽는다. 날짜만 고정해 두 번 그려도 같은 값이 나오게 한다.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(REFERENCE_TIME_2026_09_06);
});
afterAll(() => {
  vi.useRealTimers();
});

describe("결과 화면 진입점", () => {
  it("진입점은 결과 페이지를 같은 인자로 직접 그린 화면과 글자 그대로 같다", async () => {
    const direct = renderToStaticMarkup(
      withI18nProvider("ko", await ResultPage({ params: Promise.resolve({ locale: "ko", id: "result-fixture-1" }) })),
    );

    expect(renderToStaticMarkup(await resultPageElement("ko", "result-fixture-1"))).toBe(direct);
  });

  // 빈 요소를 내는 진입점이 빈 화면끼리의 비교로 통과하지 못하게, 페이지가 그려졌고 새 본문이 들어 있음을 본다.
  it("진입점은 결과 페이지를 그리고 새 결과 본문 구획을 그린다", async () => {
    const html = renderToStaticMarkup(await resultPageElement("ko", "result-fixture-1"));

    expect(html).toContain('data-ux-key="ux.epic_20261104.03.result_title"');
    expect(html).toContain("ux.result_expectation_gap.01.result_body");
  });
});

describe("결과 끝의 「이어서 보기」", () => {
  afterEach(() => {
    viewer.owner = false;
    vi.unstubAllEnvs();
  });

  it("한국어 결과에서는 다음 행동 줄과 결과 지우기 사이에 신년 운세와 날짜 화면 셋이 순서대로 있다", async () => {
    viewer.owner = true;
    const html = renderToStaticMarkup(await resultPageElement("ko", "result-fixture-1"));
    const marks = [
      'data-ux-key="ux.epic_20261104.03.next_actions"',
      ">이어서 보기</h2>",
      'data-ux-key="ux.result_expectation_gap_2.01.next_newyear"',
      'data-ux-key="ux.result_expectation_gap_2.01.next_manseryeok"',
      'data-ux-key="ux.result_expectation_gap_2.01.next_iljin"',
      'data-ux-key="ux.result_expectation_gap_2.01.next_taekil"',
      'data-ux-key="ux.epic_20261104.03.delete_result"',
    ];
    expect(marks.filter((mark) => html.split(mark).length !== 2)).toEqual([]);
    const positions = marks.map((mark) => html.indexOf(mark));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    const hrefs = [...html.matchAll(/<a [^>]*data-date-tool-entry[^>]*>/g)].map(([tag]) => /href="([^"]*)"/.exec(tag)?.[1]);
    expect(hrefs).toEqual(["/manse", "/iljin", "/taekil"]);
  });

  it("영어 결과에도 신년 운세 입구와 날짜 화면 입구 셋이 있다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const html = renderToStaticMarkup(await resultPageElement("en", "result-fixture-1"));
    expect(html).toContain('data-ux-key="ux.epic_20261104.03.next_actions"');
    expect(html).not.toContain("이어서 보기");
    const hrefs = [...html.matchAll(/<a [^>]*data-date-tool-entry[^>]*>/g)].map(([tag]) => /href="([^"]*)"/.exec(tag)?.[1]);
    expect(hrefs).toEqual(["/en/manse", "/en/iljin", "/en/taekil"]);
    expect(html.split(">See next</h2>")).toHaveLength(2);
  });

  it.each(["ja", "zh-hant", "th", "vi"] as const)("%s 결과에 날짜 화면 입구 셋이 있고 신년 입구는 번역이 있는 언어에만 있다", async (locale) => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const html = renderToStaticMarkup(await resultPageElement(locale, "result-fixture-1"));
    const hrefs = [...html.matchAll(/<a [^>]*data-date-tool-entry[^>]*>/g)].map(([tag]) => /href="([^"]*)"/.exec(tag)?.[1]);
    expect(hrefs).toEqual([`/${locale}/manse`, `/${locale}/iljin`, `/${locale}/taekil`]);
    expect(html.includes("next_newyear")).toBe(isNewyearLocale(locale));
  });

  it.each([
    ["ko", "/newyear"],
    ["en", "/en/newyear"],
  ] as const)("%s 결과의 신년 운세 입구는 결과의 생년월일 없이 입력 화면으로 간다", async (locale, href) => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const html = renderToStaticMarkup(await resultPageElement(locale, "result-fixture-1"));
    const tags = (html.match(/<a [^>]*>/g) ?? []).filter((tag) => tag.includes("next_newyear"));
    expect(tags.map((tag) => /href="([^"]*)"/.exec(tag)?.[1])).toEqual([href]);
  });
});

describe("성별 없이 만든 결과의 상세 자리", () => {
  const LOAD_ERROR = 'data-ux-key="ux.epic_20261220.03.load_error"';

  afterEach(() => {
    viewer.owner = false;
    vi.unstubAllEnvs();
  });

  it("영어 결과를 남이 열면 아직 없는 풀이를 고장으로 알리지 않고, 만든 사람에게는 성별 고르기만 보인다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const shared = renderToStaticMarkup(await resultPageElement("en", "result-fixture-1"));
    expect(shared).toContain('data-ux-key="ux.epic_20261104.03.next_actions"');
    expect(shared).not.toContain(LOAD_ERROR);
    expect(shared).not.toContain("data-gender-pick");

    viewer.owner = true;
    const mine = renderToStaticMarkup(await resultPageElement("en", "result-fixture-1"));
    expect(mine).not.toContain(LOAD_ERROR);
    expect(mine).toContain("data-gender-pick");
  });
});
