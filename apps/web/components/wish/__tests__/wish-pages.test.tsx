// @vitest-environment node
/** 두 화면을 서버가 그린 그대로 본다. 스위치의 네 상태와 새지 말아야 할 값을 지킨다. */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import OrderPage, { generateMetadata as orderMetadata } from "@/app/[locale]/bell/wish/page";
import LegalEditionPage from "@/app/[locale]/legal/[slug]/editions/[date]/page";
import WishPage, { generateMetadata } from "@/app/[locale]/wish/[key]/page";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { wishSetCookieValue } from "@/lib/ownership";
import { createMemoryPaidWishStore } from "@/server/wish/memory-wish-store";
import { NOW, OWN, WISH, minutes, startWish } from "@/server/wish/__tests__/support";
import type { PaidWishStore } from "@/server/wish/wish-store";

import { copy } from "./support";

const request = vi.hoisted(() => ({ cookie: "" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(request.cookie === "" ? {} : { cookie: request.cookie }) }));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), connection: async () => {} }));
vi.mock("next/navigation", async (original) => ({ ...(await original<typeof import("next/navigation")>()), useRouter: () => ({ push: () => {} }) }));

const ENV = {
  NEXT_PUBLIC_SITE_URL: "https://crossfate.app",
  ENABLED_LOCALES: "ko,en,ja",
  GLOBAL_LAUNCH: "on",
  OWNER_SECRET: "owner-test",
  PORTONE_API_SECRET: "a",
  PORTONE_WEBHOOK_SECRET: "w",
  PORTONE_STORE_ID: "s",
  PORTONE_CHANNEL_KEY: "c",
  PORTONE_CHANNEL_TYPE: "LIVE",
};
const shared = globalThis as { __paidWishStore?: PaidWishStore };
let store: PaidWishStore;

beforeEach(() => {
  for (const [name, value] of Object.entries(ENV)) vi.stubEnv(name, value);
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  store = createMemoryPaidWishStore();
  shared.__paidWishStore = store;
  request.cookie = "";
});
afterEach(() => {
  delete shared.__paidWishStore;
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const markup = (page: React.ReactNode) =>
  renderToStaticMarkup(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      {page}
    </I18nProvider>,
  );
const isNotFound = { digest: expect.stringContaining("404") };

describe("쓰기 화면의 네 상태", () => {
  const props = (locale = "ko", pay?: string) => ({ params: Promise.resolve({ locale }), searchParams: Promise.resolve(pay === undefined ? {} : { pay }) });
  const at = (now: string, sales: string) => {
    vi.setSystemTime(new Date(now));
    vi.stubEnv("WISH_SALES", sales);
  };

  it.each([
    ["파는 날 전", "2026-12-27T23:59:59+09:00", "on"],
    ["운영에 시험 값을 넣었을 때", "2026-12-27T12:00:00+09:00", "test"],
  ])("%s 에는 없는 주소다", async (_, now, sales) => {
    at(now, sales);
    await expect(OrderPage(props())).rejects.toMatchObject(isNotFound);
    await expect(orderMetadata(props())).rejects.toMatchObject(isNotFound);
  });

  it("파는 동안에는 첫 걸음을 그리고 검색에 넣지 않는다", async () => {
    at("2027-01-20T12:00:00+09:00", "on");
    expect(markup(await OrderPage(props()))).toContain(copy.order.whom);
    expect(await orderMetadata(props())).toMatchObject({ robots: { index: false, follow: false } });
    await expect(OrderPage(props("en"))).rejects.toMatchObject(isNotFound);
  });

  const LINKS = { terms: "/legal/terms/editions/2027-01-08", refund: "/legal/refund/editions/2027-01-08", privacy: "/legal/privacy/editions/2027-01-08" };
  it.each([
    ["2026-12-28T00:00:00+09:00", LINKS],
    ["2027-01-07T23:59:59+09:00", LINKS],
    ["2027-01-08T00:00:00+09:00", null],
  ])("%s 에 쓰는 사람에게 넘기는 새 판의 주소가 맞다", async (now, early) => {
    at(now, "on");
    const page = await OrderPage(props());
    expect(page.props.children.props.early).toEqual(early);
    expect(markup(page)).toContain(copy.order.whom);
  });

  it.each(["terms", "refund", "privacy"])("그 주소는 파는 첫 순간부터 %s 의 1월 8일 판을 보인다. 적용일부터는 문서 화면으로 보낸다", async (slug) => {
    const open = () => LegalEditionPage({ params: Promise.resolve({ locale: "ko", slug, date: "2027-01-08" }) });
    // 12월 29일까지 문서 화면은 12월 30일 판만 미리 보인다. 그때도 동의받을 글이 이 주소에 있어야 한다.
    for (const now of ["2026-12-28T00:00:00+09:00", "2026-12-30T00:00:00+09:00", "2027-01-07T23:59:59+09:00"]) {
      at(now, "on");
      const shown = markup(await open());
      expect(shown, now).toMatch(/2027년 1월 8일부터 적용할 (약관|정책|방침)/);
      expect(shown, now).toContain("1,000원 소원지");
    }
    at("2027-01-08T00:00:00+09:00", "on");
    await expect(open()).rejects.toMatchObject({ digest: expect.stringContaining(`/legal/${slug};`) });
  });

  it("결제가 안 된 채 돌아온 화면은 쓰던 글이 있는지 모르는 서버가 두 줄만 그린다", async () => {
    at("2027-01-20T12:00:00+09:00", "on");
    const shown = markup(await OrderPage(props("ko", "stopped")));
    const { title, money, lost, kept } = copy.pay.stopped;
    for (const text of [title, money]) expect(shown).toContain(text);
    for (const text of [lost, kept, copy.order.title, copy.order.whom, copy.pay.title]) expect(shown).not.toContain(text);
  });

  it.each([
    ["껐을 때", "2027-01-20T12:00:00+09:00", "off", copy.closed.off],
    ["끝났을 때", "2027-02-15T12:00:00+09:00", "on", copy.closed.ended],
  ])("%s 에는 까닭과 종 화면으로 가는 길만 있다", async (_, now, sales, text) => {
    at(now, sales);
    const shown = markup(await OrderPage(props()));
    expect(shown).toContain(text);
    expect(shown).toContain('href="/bell"');
    expect(shown).not.toContain(copy.order.whom);
    // 닫기 직전에 낸 사람이 돌아왔으면 확인하고 있다고 먼저 알린다.
    expect(markup(await OrderPage(props("ko", "checking")))).toContain(copy.pay.checking);
  });
});

describe("소원지 한 장", () => {
  const props = (key: string = WISH.key, locale = "ko") => ({ params: Promise.resolve({ locale, key }) });
  const hang = async () => {
    await startWish(store, { body: OWN, openWanted: false });
    await store.settle({ id: WISH.id, paymentId: WISH.paymentId, transactionId: null, paidAt: NOW.toISOString(), hang: { body: OWN, openWanted: false, review: null, checkedAt: null, now: NOW } });
  };
  const shown = async () => ({ html: markup(await WishPage(props())), meta: await generateMetadata(props()) });
  const cardOf = (meta: Awaited<ReturnType<typeof generateMetadata>>) => (meta.openGraph as { title: string }).title;

  it("서버가 그린 화면과 카드에 글과 결제 번호와 소원지 번호가 없다", async () => {
    await hang();
    for (const cookie of ["", (await wishSetCookieValue(WISH.id, NOW))!.split(";")[0]!]) {
      request.cookie = cookie;
      const { html, meta } = await shown();
      for (const secret of [OWN, WISH.paymentId, WISH.id]) expect(html + JSON.stringify(meta)).not.toContain(secret);
      expect(html.includes(copy.sheet.send)).toBe(cookie !== "");
      expect(html.includes(copy.sheet.unfold)).toBe(cookie === "");
    }
  });

  it("카드에만 누구 앞인지 적고 탭 제목은 늘 같다. 검색에도 넣지 않고 앞 주소도 넘기지 않는다", async () => {
    await hang();
    const { meta } = await shown();
    expect(cardOf(meta)).toBe("엄마 앞으로 건 소원지가 왔어요");
    expect(meta).toMatchObject({ title: copy.sheet.tab, robots: { index: false, follow: false }, referrer: "origin" });
  });

  it.each([
    [1, copy.card.self],
    [9, "우리 집 앞으로 건 소원지가 왔어요"],
  ])("%i번 자리의 카드 제목이 맞다", async (whom, title) => {
    await startWish(store, { whom, body: OWN, openWanted: false });
    await store.settle({ id: WISH.id, paymentId: WISH.paymentId, transactionId: null, paidAt: NOW.toISOString(), hang: { body: OWN, openWanted: false, review: null, checkedAt: null, now: NOW } });
    expect(cardOf((await shown()).meta)).toBe(title);
  });

  it("내렸거나 아직 걸리지 않았거나 없는 소원지의 카드에는 누구 앞인지 적지 않는다", async () => {
    expect(cardOf((await shown()).meta)).toBe(copy.card.none);
    await startWish(store);
    expect(cardOf((await shown()).meta)).toBe(copy.card.none);
    await hang();
    await store.refund(WISH.paymentId, minutes(1));
    const { html, meta } = await shown();
    expect(cardOf(meta)).toBe(copy.card.none);
    expect(html).toContain(copy.closed.down);
  });

  it("판매를 꺼도 열리고 꼴이 틀린 열쇠와 다른 언어는 404 다", async () => {
    vi.stubEnv("WISH_SALES", "off");
    await hang();
    expect((await shown()).html).toContain(copy.sheet.unfold);
    for (const wrong of [props("short"), props(WISH.id), props(WISH.key, "en")]) await expect(WishPage(wrong)).rejects.toMatchObject(isNotFound);
  });

  it("저장소가 답하지 않아도 화면은 뜬다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    shared.__paidWishStore = { ...store, findByKey: async () => Promise.reject(new Error(OWN)) };
    expect((await shown()).html).toContain("</main>");
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(OWN);
  });
});
