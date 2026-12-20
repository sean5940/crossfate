// @vitest-environment node
/**
 * 영어 결제 막기 인수 테스트: 영어 화면에 구매 진입점이 없고 결제 시작이 거절됨(060), 결제 판정 함수가 표와 같음(061).
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_OPS, PROD_ORIGIN, TYPE_SLUGS } from "./support/constants";
import { resetSeoStore, SEED_INVITE_ID, SEED_MATCH_ID, SEED_RESULT_ID } from "./fixtures/private-pages";
import { CHECKOUT_HREF_SAMPLES } from "./fixtures/payment-stub";
import { pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, errorText, renderOutcome, stubEnvs } from "./support/tc-helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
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
  resetSeoStore();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

/** 기존 유료 상품 하나다. */
const PRODUCT = "luck-deep" as const;

/** 선택자에 맞는 요소 수다. 선택자가 잘못돼 던지면 -1 이다. */
function countMatches(doc: Document, selector: string): number {
  try {
    return doc.querySelectorAll(selector).length;
  } catch {
    return -1;
  }
}

describe("영어 결제 막기", () => {
  it("TC-seo-geo-aeo-060 영어 화면에는 구매 진입점이 없고 영어 결제 시작은 주문·결제 요청 없이 거절된다", async () => {
    const entry = await attempt(() => import("@/server/paid-sale/paid-entry"));
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    const flows = await attempt(() => import("@/test-support/locale-flows"));
    for (const [name, mod] of [["paid-entry", entry], ["guide-routing", routing], ["locale-flows", flows]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!entry.ok || !routing.ok || !flows.ok) return;

    type Closed = { error?: unknown; checkout?: unknown };
    const startUnlock = async (locale: string | null) => {
      const formData = flows.value.unlockReportFormForTest({ product: PRODUCT, subjectId: SEED_RESULT_ID, locale });
      return attempt(() => flows.value.runUnlockReportForTest({ formData }));
    };

    // 스텁 값이 한꺼번에 보이도록 먼저 모아서 단언한다.
    const koRun = await startUnlock("ko");
    expect(koRun.ok, `locale ko 결제 시작 호출 ${koRun.ok ? "" : errorText(koRun.error)}`).toBe(true);
    if (!koRun.ok) return;
    const koResult = koRun.value.result as Closed;
    const koMoved = koRun.value.purchasesCreated >= 1 || "checkout" in koResult;
    const stubProbes: string[] = [];
    if (entry.value.PAID_ENTRY_SITES.length === 0) stubProbes.push("PAID_ENTRY_SITES 길이 0 (스텁 [], 1 이상 기대)");
    if (!koMoved) {
      stubProbes.push(`ko 결제 시작 관측: purchasesCreated ${koRun.value.purchasesCreated}, checkout 없음 (스텁 0, 구매 기록이 1 이상이거나 반환에 checkout 이 있어야 함)`);
    }
    expect(stubProbes, "결제 진입점 목록과 한국어 결제 시작이 스텁 값을 낸다").toEqual([]);
    expect(koResult.error, "locale ko 반환이 paid_locale_closed 아님").not.toBe("paid_locale_closed");

    // 영어와 언어 없음·빈 값은 거절하고 기록·결제 요청이 0이다.
    for (const locale of ["en", null, ""] as const) {
      const run = await startUnlock(locale);
      expect(run.ok, `locale ${JSON.stringify(locale)} 결제 시작 호출 ${run.ok ? "" : errorText(run.error)}`).toBe(true);
      if (!run.ok) continue;
      const label = `locale ${JSON.stringify(locale)}`;
      expect(run.value.result, `${label} 반환`).toEqual({ error: "paid_locale_closed" });
      expect(run.value.result, `${label} 반환에 checkout 없음`).not.toHaveProperty("checkout");
      expect(run.value.purchasesCreated, `${label} 구매 기록 증가`).toBe(0);
      expect(run.value.providerCalls, `${label} 결제 대행사 호출`).toBe(0);
    }

    // 한국어 대조군: 결과·궁합 화면에서 구매 진입점이 보여야 한다.
    const koScreens: [string, string][] = [
      ["한국어 결과", pp("ko", `/result/${SEED_RESULT_ID}`)],
      ["한국어 궁합", pp("ko", `/match/${SEED_MATCH_ID}`)],
    ];
    for (const [name, path] of koScreens) {
      const page = await renderOutcome(PROD_ORIGIN + path);
      expect(page.state, `${name} 렌더 ${page.error}`).toBe("ok");
      const doc = new JSDOM(page.html).window.document;
      expect(entry.value.countPaidEntryPoints(doc), `${name}의 구매 진입점 수`).toBeGreaterThanOrEqual(1);
    }

    const firstEnglishGuide = getGuideArticles().find((a) => a.lang === "en");
    expect(firstEnglishGuide, "첫 영어 해설 글").toBeDefined();
    const englishScreens: [string, string][] = [
      ["영어 홈", pp("en", "")],
      ["영어 생년월일 입력", routing.value.birthInputPath("en")],
      ["영어 결과", pp("en", `/result/${SEED_RESULT_ID}`)],
      ["영어 궁합", pp("en", `/match/${SEED_MATCH_ID}`)],
      ["영어 초대", pp("en", `/invite/${SEED_INVITE_ID}`)],
      ["영어 유형", pp("en", `/type/${TYPE_SLUGS.en[0]}`)],
      ["영어 해설 글", pp("en", `/guides/${firstEnglishGuide?.slug ?? ""}`)],
    ];
    const problems: string[] = [];
    for (const [name, path] of englishScreens) {
      const page = await renderOutcome(PROD_ORIGIN + path);
      if (page.state !== "ok") {
        problems.push(`${name}(${path}): ${page.state} ${page.error}`);
        continue;
      }
      const doc = new JSDOM(page.html).window.document;
      const points = entry.value.countPaidEntryPoints(doc);
      const selected = entry.value.PAID_ENTRY_SITES.reduce((sum, site) => sum + Math.max(countMatches(doc, site.selector), 0), 0);
      const hrefs = [...doc.querySelectorAll("a[href]")].filter((a) => entry.value.isCheckoutHref(a.getAttribute("href") ?? "")).length;
      if (points !== 0) problems.push(`${name}: 구매 진입점 ${points}개`);
      if (selected !== 0) problems.push(`${name}: 진입점 선택자에 맞는 요소 ${selected}개`);
      if (hrefs !== 0) problems.push(`${name}: 결제 주소 링크 ${hrefs}개`);
    }
    expect(problems, `영어 화면 어긋남 ${problems.length}건`).toEqual([]);
  }, 120_000);
});

/** 선택자 하나(태그·#id·.class·[속성="값"] 조합)에 맞는 요소를 만든다. */
function elementMatching(doc: Document, selector: string): Element {
  const tag = /^[a-z][a-z0-9-]*/i.exec(selector)?.[0] ?? "div";
  const el = doc.createElement(tag);
  const id = /#([\w-]+)/.exec(selector)?.[1];
  if (id) el.setAttribute("id", id);
  for (const match of selector.matchAll(/\.([\w-]+)/g)) el.classList.add(match[1] ?? "");
  for (const match of selector.matchAll(/\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g)) el.setAttribute(match[1] ?? "", match[2] ?? "");
  return el;
}

describe("유료 결제 판정", () => {
  it("TC-seo-geo-aeo-061 유료 결제 판정 함수와 결제 주소 판정이 표와 같다", async () => {
    const gate = await attempt(() => import("@/server/paid-sale/paid-sale-gate"));
    const entry = await attempt(() => import("@/server/paid-sale/paid-entry"));
    for (const [name, mod] of [["paid-sale-gate", gate], ["paid-entry", entry]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!gate.ok || !entry.ok) return;

    // 진입점 선택자 목록을 맨 앞에서 본다. 결제 링크 표본이 비면 아래 결제 주소 단언이 비어 스텁에서도 통과하므로 첫 실패가 PAID_ENTRY_SITES 스텁 값에서 나오게 한다.
    const sites = entry.value.PAID_ENTRY_SITES;
    expect(sites.length, "구매 진입점 선택자 목록 PAID_ENTRY_SITES 길이(스텁이면 0)").toBeGreaterThan(0);
    expect(sites.some((s) => s.page === "result"), "result 진입점").toBe(true);
    expect(sites.some((s) => s.page === "match"), "match 진입점").toBe(true);

    // 결제 주소 판정은 표본과 그 표본에 운영 주소를 붙인 절대 주소 전부가 참이고 결제 화면이 아닌 주소는 거짓이다. 표본이 없으면 앞 단언은 비어 있다.
    const notJudged = [...CHECKOUT_HREF_SAMPLES, ...CHECKOUT_HREF_SAMPLES.map((href) => PROD_ORIGIN + href)].filter((href) => !entry.value.isCheckoutHref(href));
    expect(notJudged, `결제 주소로 판정되지 않은 표본 (CHECKOUT_LINK_PATTERNS ${entry.value.CHECKOUT_LINK_PATTERNS.length}개)`).toEqual([]);
    const notCheckout = ["/type/x", "/en/result/x", "/en/guides/x", "/"];
    const wronglyJudged = notCheckout.filter((href) => entry.value.isCheckoutHref(href));
    expect(wronglyJudged, "결제 주소로 잘못 판정된 주소").toEqual([]);

    const open = (l: string) => gate.value.isPaidSaleOpen(l);
    expect([open("ko"), open("en"), open("ja"), open("")], "isPaidSaleOpen ko·en·ja·빈 값").toEqual([true, false, false, false]);

    const omit = (l: string, purchased: boolean) => gate.value.shouldOmitPaidOffer(l, purchased);
    expect([omit("ko", true), omit("ko", false), omit("en", true), omit("en", false)], "shouldOmitPaidOffer 표").toEqual([false, false, false, true]);

    const closed = { error: "paid_locale_closed" };
    const reject = (v: Parameters<typeof gate.value.paidCheckoutRejection>[0]) => gate.value.paidCheckoutRejection(v);
    expect(reject("ko"), "paidCheckoutRejection ko").toBeNull();
    for (const [name, value] of [["en", "en"], ["빈 값", ""], ["null", null], ["undefined", undefined], ["File", new File([], "x")]] as const) {
      expect(reject(value), `paidCheckoutRejection ${name}`).toEqual(closed);
    }
    expect(gate.value.PAID_LOCALE_CLOSED, "PAID_LOCALE_CLOSED").toBe("paid_locale_closed");

    const unreadable = sites.filter((s) => countMatches(new JSDOM("<body></body>").window.document, s.selector) < 0).map((s) => s.selector);
    expect(unreadable, "querySelectorAll 이 던지는 선택자").toEqual([]);

    // 조각: (1) 첫 선택자에 맞는 요소 하나, (2) 표본이 있으면 그 요소 안의 결제 주소 a 하나와 요소 밖의 결제 주소 a 하나, (3) 결제 주소가 아닌 a 하나.
    // 손으로 센 기대값: 안의 a 는 요소와 겹쳐 한 번만 세고 (3)은 세지 않는다. 표본이 있으면 요소 + 밖의 a 로 2, 없으면 요소 하나로 1이다.
    const dom = new JSDOM("<body></body>");
    const doc = dom.window.document;
    expect(entry.value.countPaidEntryPoints(doc), "빈 문서의 진입점 수").toBe(0);
    const site = elementMatching(doc, sites[0]?.selector ?? "");
    const notCheckoutLink = doc.createElement("a");
    notCheckoutLink.setAttribute("href", "/type/x");
    doc.body.append(site, notCheckoutLink);
    if (CHECKOUT_HREF_SAMPLES.length > 0) {
      const inner = doc.createElement("a");
      inner.setAttribute("href", CHECKOUT_HREF_SAMPLES[0] ?? "");
      site.appendChild(inner);
      const loose = doc.createElement("a");
      loose.setAttribute("href", CHECKOUT_HREF_SAMPLES[CHECKOUT_HREF_SAMPLES.length > 1 ? 1 : 0] ?? "");
      doc.body.append(loose);
    }
    expect(doc.body.querySelectorAll(sites[0]?.selector ?? "*").length, "조각이 첫 선택자에 맞음").toBeGreaterThanOrEqual(1);
    expect(entry.value.countPaidEntryPoints(doc), "겹친 요소를 한 번만 센 진입점 수").toBe(CHECKOUT_HREF_SAMPLES.length > 0 ? 2 : 1);
  });
});
