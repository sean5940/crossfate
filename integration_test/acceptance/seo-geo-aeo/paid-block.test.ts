// @vitest-environment node
/**
 * 영어 결제 막기 인수 테스트: 영어 화면에 구매 진입점이 없고 결제 시작이 거절됨(060), 결제 판정 함수가 표와 같음(061).
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_OPS, PROD_ORIGIN, TYPE_SLUGS } from "./support/constants";
import { resetSeoStore, SEED_INVITE_ID, SEED_MATCH_ID, SEED_RESULT_ID } from "./fixtures/private-pages";
import { preparedRequests, recordedPurchases, resetPayment, storedPurchases } from "./fixtures/payment-stub";
import { pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, errorText, renderOutcome, stubEnvs } from "./support/tc-helpers";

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
vi.mock("@/lib/purchase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/purchase")>()),
  ...(await import("./fixtures/payment-stub")).paymentAdapterModule,
}));

beforeEach(() => {
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
  resetSeoStore();
  resetPayment();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

/** 기존 유료 상품 하나다. */
const PRODUCT = "luck-deep" as const;

interface Counts {
  stored: number;
  recorded: number;
  prepared: number;
}

async function snapshot(): Promise<Counts> {
  return { stored: await storedPurchases(), recorded: recordedPurchases(), prepared: preparedRequests() };
}

describe("영어 결제 막기", () => {
  it("TC-seo-geo-aeo-060 영어 화면에는 구매 진입점이 없고 영어 결제 페이지는 404, 영어 결제 시작은 주문·결제 요청 없이 거절된다", async () => {
    const entry = await attempt(() => import("@/server/paid-sale/paid-entry"));
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    const flows = await attempt(() => import("@/test-support/locale-flows"));
    const actions = await attempt(() => import("@/app/actions"));
    for (const [name, mod] of [["paid-entry", entry], ["guide-routing", routing], ["locale-flows", flows], ["actions", actions]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!entry.ok || !routing.ok || !flows.ok || !actions.ok) return;

    expect(entry.value.PAID_ENTRY_SITES.length, "구매 진입점 선택자 목록").toBeGreaterThan(0);

    // 한국어 대조군: 구매 버튼이 보여야 한다.
    const koResult = await renderOutcome(PROD_ORIGIN + pp("ko", `/result/${SEED_RESULT_ID}`));
    expect(koResult.state, `한국어 결과 렌더 ${koResult.error}`).toBe("ok");
    const koDoc = new JSDOM(koResult.html).window.document;
    expect(entry.value.countPaidEntryPoints(koDoc), "한국어 결과의 구매 진입점 수").toBeGreaterThanOrEqual(1);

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
      const hrefs = [...doc.querySelectorAll("a[href]")].filter((a) => entry.value.isCheckoutHref(a.getAttribute("href") ?? "")).length;
      if (points !== 0) problems.push(`${name}: 구매 진입점 ${points}개`);
      if (hrefs !== 0) problems.push(`${name}: 결제 주소 링크 ${hrefs}개`);
    }
    expect(problems, `영어 화면 어긋남 ${problems.length}건`).toEqual([]);

    // 결제 페이지: 영어는 404, 한국어는 열린다. 계약 내용 화면은 결제 페이지 주소 꼴에 들어 함께 본다.
    const enCheckout = entry.value.checkoutPagePath("en", PRODUCT, SEED_RESULT_ID);
    const koCheckout = entry.value.checkoutPagePath("ko", PRODUCT, SEED_RESULT_ID);
    expect(enCheckout.startsWith("/en"), `영어 결제 페이지 주소 (${enCheckout})`).toBe(true);
    expect(koCheckout.length, "한국어 결제 페이지 주소 길이").toBeGreaterThan(0);
    expect(koCheckout.startsWith("/ko"), "한국어 결제 페이지 주소가 /ko 로 시작하지 않음").toBe(false);
    expect((await renderOutcome(PROD_ORIGIN + enCheckout)).state, "영어 결제 페이지").toBe("not_found");
    expect((await renderOutcome(PROD_ORIGIN + koCheckout)).state, "한국어 결제 페이지").toBe("ok");

    // 결제 시작: 영어와 언어 없음은 거절하고 기록·결제 요청이 0이다. 한국어는 지금 길로 넘어간다.
    type Reply = Record<string, unknown> | undefined;
    const call = async (locale: string | null) => {
      const before = await attempt(snapshot);
      const form = flows.value.unlockReportFormForTest({ product: PRODUCT, subjectId: SEED_RESULT_ID, locale });
      const reply = await attempt(() => actions.value.unlockReport(undefined as never, form) as Promise<Reply>);
      const after = await attempt(snapshot);
      return { before, reply, after };
    };
    for (const locale of ["en", null] as const) {
      const run = await call(locale);
      expect(run.reply.ok, `locale ${String(locale)} 호출 ${run.reply.ok ? "" : errorText(run.reply.error)}`).toBe(true);
      expect(run.before.ok && run.after.ok, "구매 기록 수 측정").toBe(true);
      expect(run.reply.value, `locale ${String(locale)} 반환`).toEqual({ error: "paid_locale_closed" });
      expect(run.reply.value, `locale ${String(locale)} 반환에 checkout 없음`).not.toHaveProperty("checkout");
      expect(run.after.value?.stored, `locale ${String(locale)} 구매 기록 증가`).toBe(run.before.value?.stored);
      expect(run.after.value?.recorded, `locale ${String(locale)} 기록 호출 증가`).toBe(run.before.value?.recorded);
      expect(run.after.value?.prepared, `locale ${String(locale)} 결제 요청 값 생성`).toBe(run.before.value?.prepared);
    }

    const ko = await call("ko");
    expect(ko.reply.ok, `locale ko 호출 ${ko.reply.ok ? "" : errorText(ko.reply.error)}`).toBe(true);
    expect(ko.reply.value?.error, "locale ko 반환이 paid_locale_closed 아님").not.toBe("paid_locale_closed");
    const moved =
      (ko.after.value?.stored ?? 0) > (ko.before.value?.stored ?? 0) ||
      (ko.after.value?.recorded ?? 0) > (ko.before.value?.recorded ?? 0) ||
      (ko.reply.value !== undefined && "checkout" in ko.reply.value);
    expect(moved, "locale ko 는 지금 길로 넘어감(구매 기록이 늘거나 반환에 checkout)").toBe(true);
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

    const koPath = entry.value.checkoutPagePath("ko", PRODUCT, "x");
    const enPath = entry.value.checkoutPagePath("en", PRODUCT, "x");
    expect(enPath.startsWith("/en"), `영어 결제 페이지 주소 (${enPath})`).toBe(true);
    expect(koPath.length, "한국어 결제 페이지 주소 길이").toBeGreaterThan(0);
    expect(koPath.startsWith("/ko"), "한국어 결제 페이지 주소가 /ko 로 시작하지 않음").toBe(false);
    const hrefs = [koPath, enPath, PROD_ORIGIN + koPath, PROD_ORIGIN + enPath, "/type/x", "/en/result/x"];
    expect(hrefs.map((h) => entry.value.isCheckoutHref(h)), "isCheckoutHref 표").toEqual([true, true, true, true, false, false]);

    const sites = entry.value.PAID_ENTRY_SITES;
    expect(sites.length, "구매 진입점 선택자 목록").toBeGreaterThan(0);
    expect(sites.some((s) => s.page === "result"), "result 진입점").toBe(true);
    expect(sites.some((s) => s.page === "match"), "match 진입점").toBe(true);

    // 선택자에 맞는 요소 하나(안에 결제 주소 a 하나) + 따로 둔 결제 주소 a 하나. 안의 a 는 요소와 겹쳐 한 번만 세어 2다.
    const dom = new JSDOM("<body></body>");
    const doc = dom.window.document;
    const site = elementMatching(doc, sites[0]?.selector ?? "");
    const inner = doc.createElement("a");
    inner.setAttribute("href", koPath);
    site.appendChild(inner);
    const loose = doc.createElement("a");
    loose.setAttribute("href", enPath);
    doc.body.append(site, loose);
    expect(doc.body.querySelectorAll(sites[0]?.selector ?? "*").length, "조각이 첫 선택자에 맞음").toBeGreaterThanOrEqual(1);
    expect(entry.value.countPaidEntryPoints(doc), "겹친 요소를 한 번만 센 진입점 수").toBe(2);
  });
});
