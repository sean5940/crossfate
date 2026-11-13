// @vitest-environment node
/**
 * 결과 읽기 인수 테스트가 node 환경에서 기대는 사실을 확인하는 파일이다.
 * HTML 문자열을 JSDOM 으로 읽어 data-ux-key 요소를 찾고 문서 순서·숨김을 판정하는지,
 * 문구 상수 견주기가 다른 값과 없는 키를 항목으로 내는지,
 * result-reading-source 를 대체하면 모르는 id 에 null 을 내고 픽스처 id 에 만들기 함수를 부르는지,
 * request-cookie 대체가 문맥마다 다른 값을 내고 다른 브라우저 문맥 셋이 서로 다른지,
 * reaction-store 대체가 넘긴 저장소를 그대로 내는지와 구매 저장소 failNext·구매 상태 셋이 선 대로 도는지,
 * 대표 결과 고르기가 반응 항목 수로 R_MAIN·R_SECOND·k1·k2 를 고르는지를 본다.
 * 구현 task 가 스텁을 채워도 이 파일이 깨지면 안 되므로 스텁 몸체에 기대는 단언은 두지 않는다.
 * 입력 목록·만들기 함수·고르기 함수를 직접 넘겨 지원 모듈 자체의 동작만 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { ReactionItem } from "@/server/result-view/reaction-items";
import type { ResultReading } from "@/server/result-view/result-reading-source";

// 워크스페이스 패키지는 루트에서 이름으로 풀리지 않아 상대 경로로 가져온다(fortune-calendar/support/b27-reading-source.ts 와 같다).
import { TYPE_KEYS } from "../../../packages/narrate/src/index";

import { LAYOUT_KO, diffCopy } from "./support/copy";
import { attributeValues, childKeys, countByKeyPrefix, findByKey, isBefore, isHidden, parseHtml, textsByKey } from "./support/html-reading";
import {
  creatorContext,
  otherBrowserContexts,
  restoreOwnerSecret,
  tamperLastChar,
  useBrowserContext,
  useOwnerSecret,
} from "./support/browser-context";
import { englishConfigModule } from "./support/english-context";
import {
  createReadingSource,
  pickRepresentatives,
  readingIdOf,
  resetReadingVariants,
  useReadingSource,
  withReading,
} from "./support/reading-fixture";
import { purchaseStoreFor, useReactionStore } from "./support/store-swap";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 앞 에픽 env.test.ts 와 같이 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("./support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) =>
  (await import("./support/store-swap")).reactionStoreModule(await importOriginal()),
);
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-swap")).holderPurchaseStoreModule);

afterEach(() => {
  restoreOwnerSecret();
  resetReadingVariants();
});

describe("env: HTML 읽기 도우미", () => {
  it("env: node 파일에서 HTML 문자열을 JSDOM 으로 읽어 [data-ux-key=\"x\"] 를 찾는다", () => {
    const { document, close } = parseHtml('<div data-ux-key="x">본문</div>');

    const found = findByKey(document, "x");
    close();

    expect(found?.tagName).toBe("DIV");
  });

  it("env: 문서 순서 판정은 앞 요소는 참이고 뒤 요소는 거짓이다", () => {
    const { document, close } = parseHtml('<div><p data-ux-key="a"></p><p data-ux-key="b"></p></div>');
    const a = findByKey(document, "a") as Element;
    const b = findByKey(document, "b") as Element;

    const result = { aBeforeB: isBefore(a, b), bBeforeA: isBefore(b, a), childKeys: childKeys(a.parentElement as Element) };
    close();

    expect(result).toEqual({ aBeforeB: true, bBeforeA: false, childKeys: ["a", "b"] });
  });

  it("env: 숨김 판정은 조상에 hidden 이 있는 요소만 참이다", () => {
    const { document, close } = parseHtml(
      '<section hidden><p data-ux-key="inside"></p></section><p data-ux-key="outside"></p>',
    );

    const result = {
      inside: isHidden(findByKey(document, "inside") as Element),
      outside: isHidden(findByKey(document, "outside") as Element),
    };
    close();

    expect(result).toEqual({ inside: true, outside: false });
  });

  it("env: 텍스트와 속성 값 모으기가 같은 키 요소 여럿을 문서 순서로 낸다", () => {
    const { document, close } = parseHtml(
      '<ul><li data-ux-key="ux.x.line" id="first">하나</li><li data-ux-key="ux.x.line" id="second">둘</li><li data-ux-key="ux.y.other">셋</li></ul>',
    );

    const result = {
      texts: textsByKey(document, "ux.x.line"),
      ids: attributeValues(document, "id"),
      prefixed: countByKeyPrefix(document, "ux.x."),
    };
    close();

    expect(result).toEqual({ texts: ["하나", "둘"], ids: ["first", "second"], prefixed: 2 });
  });
});

describe("env: 문구 상수 견주기", () => {
  it("env: diffCopy 는 같은 값이면 빈 배열이고 다른 값과 없는 키는 항목으로 낸다", () => {
    const same = diffCopy(LAYOUT_KO, { ...LAYOUT_KO });
    const different = diffCopy(LAYOUT_KO, {
      personalityTitle: "성격",
      loading: LAYOUT_KO.loading,
      birthTimeNotice: LAYOUT_KO.birthTimeNotice,
    });

    expect(same).toEqual([]);
    expect(different).toEqual([
      `fortuneSummaryTitle: 기대 "${LAYOUT_KO.fortuneSummaryTitle}" 실제 (없음)`,
      `personalityTitle: 기대 "${LAYOUT_KO.personalityTitle}" 실제 "성격"`,
    ]);
  });
});

// 결과 읽기의 timing·typeKey 는 e2-e3-54-23 이 필수 칸으로 바꾼다(ADR-0027 2.7). 지금 선택 칸이어도 채워 두면 바꾸기 전과 뒤 모두 선다.
const STUB_TYPE_KEY = TYPE_KEYS[0] as (typeof TYPE_KEYS)[number];
const stubReading = (resultId: string): ResultReading => ({
  resultId,
  locale: "ko",
  typeBlock: { name: "", imageSrc: "", imageAlt: "" },
  yearFortune: [],
  birthTimeKnown: true,
  personality: { features: [], others: [] },
  sections: [],
  timing: { band: "early", text: "", source: { system: "axis_e2", verdict: "early", slot: 0 } },
  typeKey: STUB_TYPE_KEY,
});

describe("env: 읽기 원천 대체", () => {
  const inputs = [{ id: "a", input: { marker: "입력 a" } as never }];

  it("env: 읽기 원천을 대체하면 모르는 id 에 null 을 내고 만들기 함수를 부르지 않는다", async () => {
    const build = vi.fn(async () => stubReading("x"));
    useReadingSource(createReadingSource({ inputs, build }));
    const { getResultReadingSource } = await import("@/server/result-view/result-reading-source");

    const unknown = await getResultReadingSource().reading("r-unknown", "ko");
    const missingInput = await getResultReadingSource().reading(readingIdOf("b"), "ko");

    expect({ unknown, missingInput, calls: build.mock.calls.length }).toEqual({ unknown: null, missingInput: null, calls: 0 });
  });

  it("env: 읽기 원천을 대체하면 픽스처 id 에 만들기 함수를 입력·로캘·기준 시각으로 부른다", async () => {
    const built = stubReading("r-reg-a");
    const build = vi.fn(async () => built);
    useReadingSource(createReadingSource({ inputs, build }));
    const { getResultReadingSource } = await import("@/server/result-view/result-reading-source");
    const { SELECTION_REFERENCE_TIME } = await import("@/server/results/selection-snapshot");

    const reading = await getResultReadingSource().reading(readingIdOf("a"), "en");

    expect(reading).toBe(built);
    expect(build.mock.calls).toEqual([[inputs[0]?.input, "en", SELECTION_REFERENCE_TIME]]);
  });
});

describe("env: 읽기 변형과 영어 문맥", () => {
  const inputs = [{ id: "a", input: { marker: "입력 a" } as never }];
  const base: ResultReading = { ...stubReading("r-reg-a"), typeBlock: { name: "기본 이름", imageSrc: "/a.jpg", imageAlt: "그림" } };
  const source = () => createReadingSource({ inputs, build: async () => base });

  it("env: 읽기 변형은 patch 한 칸만 바꾸고 나머지는 base 와 같으며 resultId 는 변형 id 다", async () => {
    const variantId = withReading(readingIdOf("a"), { birthTimeKnown: false });

    const variant = await source().reading(variantId, "ko");

    expect(variantId).not.toBe(readingIdOf("a"));
    expect(variant).toEqual({ ...base, birthTimeKnown: false, resultId: variantId });
  });

  it("env: 읽기 변형의 함수 patch 는 base 읽기와 로캘을 받는다", async () => {
    const variantId = withReading(readingIdOf("a"), (given, locale) => ({
      typeBlock: { ...given.typeBlock, name: `${given.typeBlock.name}-${locale}` },
    }));

    const variant = await source().reading(variantId, "en");

    expect(variant?.typeBlock.name).toBe("기본 이름-en");
  });

  it("env: 모르는 base 의 읽기 변형은 null 이다", async () => {
    const variantId = withReading(readingIdOf("missing"), { birthTimeKnown: false });

    expect(await source().reading(variantId, "ko")).toBeNull();
  });

  it("env: 영어 문맥은 enabledLocales 에 en 을 담고 globalLaunch 는 옵션이 참일 때만 true 를 낸다", async () => {
    const original = await vi.importActual<typeof import("@/i18n/config")>("@/i18n/config");

    const byDefault = englishConfigModule(original);
    const launched = englishConfigModule(original, { globalLaunch: true });

    expect(byDefault.enabledLocales()).toContain("en");
    expect(byDefault.isEnabledLocale("en")).toBe(true);
    expect(byDefault.isGlobalLaunchEnabled()).toBe(original.isGlobalLaunchEnabled());
    expect(launched.isGlobalLaunchEnabled()).toBe(true);
  });
});

describe("env: 브라우저 문맥 대체", () => {
  it("env: 요청 쿠키 대체가 문맥마다 다른 값을 낸다", async () => {
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
    const [none, otherResult] = otherBrowserContexts("r-main");

    useBrowserContext(creatorContext("r-main"));
    const creator = await readRequestCookieHeader();
    useBrowserContext(none ?? null);
    const noCookie = await readRequestCookieHeader();
    useBrowserContext(otherResult ?? null);
    const other = await readRequestCookieHeader();

    expect(creator).toMatch(/^own_r-main=/);
    expect(noCookie).toBeNull();
    expect(other).toMatch(/^own_r-other=/);
  });

  it("env: 다른 브라우저 문맥 셋은 서로 다르고 (다)는 창작자 값과 끝 글자 하나만 다르다", () => {
    const creator = creatorContext("r-main").cookie as string;
    const [none, otherResult, tampered] = otherBrowserContexts("r-main");

    expect(new Set([none?.cookie, otherResult?.cookie, tampered?.cookie]).size).toBe(3);
    expect(tampered?.cookie).not.toBe(creator);
    expect(tampered?.cookie?.slice(0, -1)).toBe(creator.slice(0, -1));
    expect(tamperLastChar("abcA")).toBe("abcQ");
    expect(tamperLastChar("abcd")).toBe("abcA");
  });

  it("env: 시험 열쇠를 두고 되돌리면 OWNER_SECRET 이 처음 값으로 돌아온다", () => {
    const before = process.env.OWNER_SECRET;

    useOwnerSecret();
    const during = process.env.OWNER_SECRET;
    restoreOwnerSecret();

    expect(during).toBe("open-to-unlock-test-owner-secret");
    expect(process.env.OWNER_SECRET).toBe(before);
  });
});

describe("env: 저장소 대체", () => {
  it("env: 반응 저장소 대체는 넘긴 메모리 저장소를 그대로 내고 failNext 가 함수다", async () => {
    const store = createMemoryReactionStore();
    useReactionStore(store);
    const { getReactionStore } = await import("@/server/reactions/reaction-store");

    const swapped = getReactionStore();

    expect(swapped).toBe(store);
    expect(typeof store.failNext).toBe("function");
  });

  it("env: 구매 저장소 failNext 는 다음 호출 하나만 던진다", async () => {
    const store = purchaseStoreFor("none", "r-main");
    store.failNext("findBySubject");

    const first = store.findBySubject("luck-deep", "r-main");
    const second = await store.findBySubject("luck-deep", "r-main");

    await expect(first).rejects.toThrow();
    expect(second).toBeNull();
  });

  it("env: 구매 상태 셋이 사지 않음·열기 전·연 구매를 가른다", async () => {
    const none = await purchaseStoreFor("none", "r-main").findBySubject("luck-deep", "r-main");
    const beforeOpen = await purchaseStoreFor("before-open", "r-main").findBySubject("luck-deep", "r-main");
    const opened = await purchaseStoreFor("opened", "r-main").findBySubject("luck-deep", "r-main");

    expect(none).toBeNull();
    expect(beforeOpen?.paymentConfirmedAt).not.toBeNull();
    expect(beforeOpen?.openedAt).toBeNull();
    expect(opened?.openedAt).not.toBeNull();
  });

  it("env: 구매 상태 셋에 결제 확인 전은 확인 시각이 없는 행이고 환불은 환불 시각이 있는 확인된 행이다", async () => {
    const unconfirmed = await purchaseStoreFor("unconfirmed", "r-main").findBySubject("luck-deep", "r-main");
    const refunded = await purchaseStoreFor("refunded", "r-main").findBySubject("luck-deep", "r-main");

    expect({
      unconfirmed: { product: unconfirmed?.product, confirmedAt: unconfirmed?.paymentConfirmedAt, refundedAt: unconfirmed?.refundedAt },
      refundedProduct: refunded?.product,
      refundedConfirmed: refunded?.paymentConfirmedAt !== null,
      refundedAtSet: refunded?.refundedAt !== null,
    }).toEqual({
      unconfirmed: { product: "luck-deep", confirmedAt: null, refundedAt: null },
      refundedProduct: "luck-deep",
      refundedConfirmed: true,
      refundedAtSet: true,
    });
  });
});

describe("env: 대표 결과 고르기", () => {
  // 반응 항목 수가 특징 문장 수와 같은 고르기 대역이다. itemKey 는 `k<차례>-<id>` 꼴이다.
  const entry = (id: string, featureCount: number) => ({
    id,
    reading: {
      ...stubReading(id),
      personality: {
        features: Array.from({ length: featureCount }, (_, index) => ({
          text: `문장 ${index}`,
          source: { system: "s", verdict: "v", slot: index },
        })),
        others: [],
      },
    } satisfies ResultReading,
  });
  const pick = (features: ResultReading["personality"]["features"]): readonly ReactionItem[] =>
    features.map((feature, index) => ({ itemKey: `k${index}`, text: feature.text, source: feature.source }));

  it("env: 대표 결과 고르기는 반응 항목 4개인 첫 결과를 R_MAIN 으로 고른다", () => {
    const picked = pickRepresentatives([entry("a", 3), entry("b", 4), entry("c", 4), entry("d", 3)], pick);

    expect(picked).toEqual({ R_MAIN: "b", R_SECOND: "c", k1: "k0", k2: "k1" });
  });

  it("env: 대표 결과 고르기는 4개인 결과가 없으면 3개인 첫 결과로 물러난다", () => {
    const picked = pickRepresentatives([entry("a", 2), entry("b", 3), entry("c", 3)], pick);

    expect(picked).toEqual({ R_MAIN: "b", R_SECOND: "c", k1: "k0", k2: "k1" });
  });

  it("env: 대표 결과 고르기는 읽기 목록이 비었거나 해당이 없으면 전부 null 이다", () => {
    const nothing = { R_MAIN: null, R_SECOND: null, k1: null, k2: null };

    expect(pickRepresentatives([], pick)).toEqual(nothing);
    expect(pickRepresentatives([entry("a", 2)], pick)).toEqual(nothing);
  });
});
