// @vitest-environment node
/**
 * 로또 번호 관련 문구에서 금지 표현이 0건이라고 문구 시험이 보고하는지 본다. TC-fortune-calendar-083.
 * 이 결과는 ADR-0008 배포 순서 2 의 조건이다. `LOTTO_BANNED_PHRASES_KO` 를 바꾸면 이 시험이 같은 빌드에서 green 이어야 한다.
 * 스텁 위에서는 표면 목록이 비어 금지 표현 0건이 저절로 통과한다. 그래서 표면에 정해진 문구가 모두 든다는 확인과
 * 금지 표현을 넣은 대조군이 1건으로 세어진다는 확인을 0건 단언보다 먼저 한다.
 *
 * Key 는 화면 명세 01·02 의 레지스트리와 먼저 맞춘다. 문구는 UXDR-0005 2절 표와 UXDR-0006 2절 표(결제 화면 열한 칸 포함)와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.01.section_title  uxkey:ux.fortune_calendar.01.lotto_lines  uxkey:ux.fortune_calendar.01.lotto_note
 *   uxkey:ux.fortune_calendar.02.product_description
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { periodCheckoutMessagesKo } from "@/components/fortune-calendar/messages";
import { periodCheckoutScreenElement } from "@/components/fortune-calendar/__tests__/period-screens";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { ADVICE_BANNED_PHRASES_KO, LOTTO_BANNED_PHRASES_KO, countBannedMatches, lottoCopySurfaces } from "@/server/fortune-calendar/lotto-copy";
import { WEEK_DEEP_SECTION_TITLES } from "@/server/fortune-calendar/weekly-content";

import { prepareStores, registryKey, renderMatchPage } from "./support/b07-page";
import { DEEP_AREA_QUERY, WEEK_DEEP_MESSAGES_CANONICAL, areaItems, valueOf } from "./support/b08-week-deep";
import { describeThrown } from "./support/b11-deep-reading";
import { kstAt } from "./support/dates";
import { htmlToText } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
import { purchaseSeed } from "./support/purchases";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));
// 결제 화면은 서버 액션 모듈을 불러온다. 이 시험은 문구만 읽으므로 빈 함수로 바꾼다.
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => ({}) }));

afterEach(resetFortuneCalendar);

const KEY_PAIRS = [
  { actual: fcKey("01", "section_title"), registry: "uxkey:ux.fortune_calendar.01.section_title" },
  { actual: fcKey("01", "lotto_lines"), registry: "uxkey:ux.fortune_calendar.01.lotto_lines" },
  { actual: fcKey("01", "lotto_note"), registry: "uxkey:ux.fortune_calendar.01.lotto_note" },
  { actual: fcKey("02", "product_description"), registry: "uxkey:ux.fortune_calendar.02.product_description" },
] as const;
const [SECTION_TITLE, LOTTO_LINES, LOTTO_NOTE, CHECKOUT_DESCRIPTION] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string, string, string];

const SIX_PHRASES = ["행운 번호", "당첨", "확률", "적중", "분석으로 고른", "운이 좋은 번호"];

// UXDR-0006 2절 표(화면 명세 02 3절)의 이번 주 상세 결제 화면 문구 열한 칸이다.
// 문장 칸은 결제 화면 문구 상수에서 읽는다. 문장이 바뀌어도 이 시험이 글자 때문에 깨지지 않는다.
const WEEK_CHECKOUT_COPY = periodCheckoutMessagesKo("week-deep", "2026-10-12");
const CHECKOUT_CANON: Record<string, string> = {
  productName: WEEK_CHECKOUT_COPY.productName,
  target: "대상: 이 궁합 · 10월 12일(월)부터 시작하는 주",
  price: "1,000원 · 한 번만 결제",
  description: WEEK_CHECKOUT_COPY.description,
  deliveryMethodHeading: "상품 제공 방법",
  deliveryMethod: WEEK_CHECKOUT_COPY.deliveryMethod,
  withdrawalHeading: "청약철회 안내",
  withdrawalNotice: WEEK_CHECKOUT_COPY.withdrawalNotice,
  openNotice: WEEK_CHECKOUT_COPY.openNotice,
  consentLabel: WEEK_CHECKOUT_COPY.consentLabel,
  payButton: "결제하기",
};

const LOTTO_NOTE_TEXT = "재미로 보는 번호예요.";

describe("로또 번호 관련 문구", () => {
  it("TC-fortune-calendar-083 로또 번호 관련 문구에서 금지 표현 0건을 문구 시험이 보고한다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual({ ...periodCheckoutMessagesKo("week-deep", "2026-10-12") }, CHECKOUT_CANON);
    expect(LOTTO_BANNED_PHRASES_KO, "금지 표현 목록은 UXDR-0006 2절의 여섯 표현을 담는다").toEqual(expect.arrayContaining(SIX_PHRASES));

    // 표면 목록에 정해진 문구가 모두 든다.
    const surfaces = await settle(() => lottoCopySurfaces());
    const listed = surfaces.ok ? surfaces.value : [];
    const lottoTitle = WEEK_DEEP_SECTION_TITLES.filter((title) => title.includes("로또"));
    const required = [
      ...lottoTitle,
      LOTTO_NOTE_TEXT,
      ...Object.values(CHECKOUT_CANON),
      WEEK_DEEP_MESSAGES_CANONICAL.intro ?? "",
    ];
    const missing = required.filter((text) => text === "" || !listed.some((surface) => surface.text.includes(text)));
    expect(lottoTitle, "로또 섹션 제목").toHaveLength(1);
    expect({ thrown: surfaces.ok ? null : describeThrown(surfaces.thrown), missing }, "표면 목록에 빠진 문구").toEqual({ thrown: null, missing: [] });

    // 대조군: 금지 표현 하나를 넣은 표면은 1건으로 세어진다.
    const phrase = LOTTO_BANNED_PHRASES_KO[0] ?? "";
    const control = countBannedMatches([...listed, { name: "대조 픽스처", text: `이번 주 ${phrase} 를 알려 드려요` }], [...LOTTO_BANNED_PHRASES_KO, ...ADVICE_BANNED_PHRASES_KO]);
    expect({ count: control.count, phrase: control.hits[0]?.phrase }, "대조군").toEqual({ count: 1, phrase });

    // 표면 목록의 금지 표현 수
    const counted = countBannedMatches(listed, [...LOTTO_BANNED_PHRASES_KO, ...ADVICE_BANNED_PHRASES_KO]);
    expect({ count: counted.count, hits: counted.hits }, "표면 목록의 금지 표현").toEqual({ count: 0, hits: [] });

    // 화면에 그려진 글: 결제 화면(02)과 연 뒤 이번 주 상세의 로또 칸
    const screen = await settle(async () => {
      const { renderPageElement } = await import("../open-to-unlock/support/page-env");
      const element = await periodCheckoutScreenElement({ product: "week-deep", subjectId: "m-fc-x", locale: "ko", now: kstAt("2026-10-14") });
      return htmlToText(await renderPageElement(element));
    });
    prepareStores({ now: kstAt("2026-10-15"), purchases: [purchaseSeed("week-deep", "opened")] });
    const opened = await renderMatchPage();
    const lottoTexts = [
      ...(areaItems(opened.html, DEEP_AREA_QUERY, SECTION_TITLE) ?? []),
      ...(areaItems(opened.html, DEEP_AREA_QUERY, LOTTO_LINES) ?? []),
      ...(areaItems(opened.html, DEEP_AREA_QUERY, LOTTO_NOTE) ?? []),
    ];
    const screenText = valueOf(screen, "결제 화면 렌더");
    expect({ screenHasDescription: screenText.includes(CHECKOUT_CANON.description ?? "|"), lottoNote: areaItems(opened.html, DEEP_AREA_QUERY, LOTTO_NOTE) }, "그려진 글").toEqual({
      screenHasDescription: true,
      lottoNote: [LOTTO_NOTE_TEXT],
    });
    const rendered = countBannedMatches(
      [
        { name: "02 결제 화면", text: screenText },
        { name: "연 뒤 로또 칸", text: lottoTexts.join(" ") },
      ],
      [...LOTTO_BANNED_PHRASES_KO, ...ADVICE_BANNED_PHRASES_KO],
    );
    expect({ count: rendered.count, hits: rendered.hits }, "그려진 글의 금지 표현").toEqual({ count: 0, hits: [] });
  });
});
