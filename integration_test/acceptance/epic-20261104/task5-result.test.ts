// @vitest-environment node
/**
 * 결과 화면의 덩어리 순서·h1·유형 풀이 링크·처음 펼침·주 버튼·산 결과의 열어보기 버튼 배치를 서버 렌더 HTML 로 본다.
 * 이 파일의 TC 는 001·002·004·006·008·013 이다.
 *
 * 결과는 생년월일 폼(`createResult`)으로 만들고 `resultPageElement` 를 스트리밍 렌더해 `data-ux-key` 로 찾는다.
 * 렌더가 던져도 TypeError 가 아니라 assertion 실패로 끝나도록 `settle` 로 감싸 `ok` 를 먼저 단언한다.
 * 문구 머리 단언은 각 TC 첫머리에서 부르고 `beforeEach` 는 시험 DB 와 문맥을 되돌리기만 한다.
 *
 * 「이 결과 지우기」 요소는 레지스트리 Key `03.delete_result`(`DELETE_KEY`, 테스트 계획 1절 Key 표기·N절 16)로 찾는다.
 * 그 글은 문구 사전을 import 하지 않고 화면 명세 3절 문구를 옮긴 시험 상수(`RESULT_DELETE_TEXT`)와 견준다.
 * 성별 없이 만든 결과(P3)의 유료 안내 자리는 상류 확인 요청의 답을 기다린다(테스트 계획 TC-001 의 P3 줄).
 * 그래서 P3 는 `03.guide_card`·`paid_slot` 을 뺀 요소의 순서만 보고 `paid_slot` 안(안내 카드·고정 구매 막대)을 단언하지 않는다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import type { ResultReading } from "@/server/result-view/result-reading-source";

import { foldText } from "../epic-20261102/support/tc-helpers";
import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import { childKeys, isBefore } from "../result-expectation-gap/support/html-reading";
import { RESULT_COPY, RESULT_DELETE_TEXT } from "./support/copy";
import { assertResultCopy } from "./support/copy-heads";
import {
  assertCreatorBrowserHead,
  assertSalesOpenHead,
  resetEpicContext,
  useCreatorBrowser,
  useOtherBrowser,
  useSalesOpenKo,
} from "./support/context";
import { isInFoldedRegion, nextElementAfter, renderStreamDocument, type StreamDocument } from "./support/dom";
import { P1, P2, P3, createResult, resetFixtureWorld, seedBoughtResult } from "./support/fixtures";
import {
  ANYONE_OPENS_KEY,
  DELETE_KEY,
  FORTUNE_SUMMARY_KEY,
  OPEN_BUTTON_KEY,
  PAID_SLOT_KEY,
  REACTION_LIST_KEY,
  RESULT_BODY_KEY,
  SECTION_BODY_KEY,
  SECTION_LIST_KEY,
  TIMING_BLOCK_KEY,
  TOC_KEY,
  TYPE_BLOCK_KEY,
  TYPE_NAME_KEY,
  allByKey,
  byKey,
  epicKey,
} from "./support/keys";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 60_000 });

type Browser = "creator" | "other";

const BROWSERS: readonly Browser[] = ["creator", "other"];
const BROWSER_LABEL: Readonly<Record<Browser, string>> = { creator: "만든 브라우저", other: "다른 브라우저" };
const LOCALES: readonly AppLocale[] = ["ko", "en"];
/** 다른 브라우저(링크를 받은 사람)가 보는 제목과 끝 주 버튼 글이다. 2026-12-25 부터 만든 브라우저와 다르다. */
const RECIPIENT_TITLE: Readonly<Record<string, string>> = { ko: "별빛테스트님의 운세", en: "별빛테스트's fortune" };
const RECIPIENT_PRIMARY_BUTTON = "별빛테스트님과 내 궁합 보기";
const PERSONS = [
  ["P1", P1],
  ["P2", P2],
  ["P3", P3],
] as const;
const OPENED_AT = new Date("2026-11-10T00:00:00.000Z");

const opened: StreamDocument[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  resetEpicContext();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 브라우저 문맥을 고르고 결과 화면을 렌더해 문서를 낸다. 렌더가 던지면 assertion 으로 실패한다. */
async function renderResult(what: string, locale: AppLocale, resultId: string, browser: Browser): Promise<Document> {
  if (browser === "creator") {
    useCreatorBrowser(resultId);
    await assertCreatorBrowserHead(resultId);
  } else {
    useOtherBrowser(resultId, "none");
  }
  // 한 브라우저는 한 Cookie 헤더를 보낸다. `request-cookie` 대역이 낸 헤더를 `next/headers` 대역 쿠키에도 그대로 넣어
  // 페이지가 어느 쪽으로 쿠키를 읽든 같은 브라우저로 보게 한다(결과를 만들 때 남은 쿠키는 지운다).
  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const { setFixtureCookieHeader } = await import("@/test-support/epic-20261104/fixtures");
  setFixtureCookieHeader((await readRequestCookieHeader()) ?? "");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const rendered = await settle(() => renderStreamDocument(resultPageElement(locale, resultId)));
  expect(rendered.ok, `${what} 렌더가 던지지 않아야 한다 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  return rendered.value.document;
}

/** `ResultBodyModel` 조립에 넣는 읽기 결과다. 앞 에픽 조립 시험의 `readingWith` 꼴이다. */
function readingWith(featureCount: number): ResultReading {
  const sentences = (prefix: string, count: number) =>
    Array.from({ length: count }, (_, i) => ({ text: `${prefix}${i}`, source: { system: "axis", verdict: "A1_positive", slot: i } }));
  return {
    resultId: "r1",
    locale: "ko",
    typeBlock: { name: "유형", imageSrc: "/types/a.jpg", imageAlt: "유형" },
    yearFortune: sentences("올해", 1),
    personality: { features: sentences("특징", featureCount), others: sentences("기타", 1) },
    birthTimeKnown: true,
    sections: [],
    timing: { band: "mid", text: "시기 문장", source: { system: "axis_e2", verdict: "mid", slot: 0 } },
    typeKey: "발산-순환-속전-확장-만기",
    // 앞 에픽이 `ResultReading.subtype` 을 필수 칸으로 더했고 이 에픽의 조립이 `subtype.code` 를 읽는다. 나눌 수 없는 대유형 꼴이다.
    subtype: { code: "t01-1", typeKey: "발산-순환-속전-확장-만기", n: 1, axis: null },
  } as ResultReading;
}

describe("결과 화면 덩어리 순서와 머리", () => {
  it("TC-epic-20261104-001 사지 않은 결과 화면의 덩어리가 새 순서이고 다른 브라우저에서도 순서가 같다", async () => {
    await assertResultCopy();
    const locale = useSalesOpenKo();
    await assertSalesOpenHead();
    const { RESULT_BODY_CHILD_ORDER } = await import("@/server/result-view/assemble");
    // 이 TC 는 판매가 열린 ko 판만 본다. 지우기 요소의 글은 화면 명세 3절의 ko 문구다.
    expect(locale, "판매가 열린 판의 로캘").toBe("ko");

    for (const [personName, person] of PERSONS) {
      const { resultId } = await createResult(person, locale);
      // P3 의 유료 안내 자리는 상류 답을 기다린다. guide_card 를 순서에서 빼고 paid_slot 안은 어느 쪽으로도 단언하지 않는다.
      const hasGuideCard = personName !== "P3";
      for (const browser of BROWSERS) {
        const what = `${personName} ${BROWSER_LABEL[browser]}`;
        const document = await renderResult(what, locale, resultId, browser);

        // 거짓 통과 방지: 다음 행동과 지우기 요소가 결과 본문 밖에 있는지 먼저 본다.
        const body = found(byKey(document, RESULT_BODY_KEY), `${what} result_body`);
        const nextActions = found(byKey(document, epicKey("03.next_actions")), `${what} next_actions`);
        expect(body.contains(nextActions), `${what} next_actions 가 result_body 밖에 있다`).toBe(false);
        const deleteInBody = allByKey(document, DELETE_KEY).filter((element) => body.contains(element));
        expect(deleteInBody, `${what} result_body 안의 delete_result 수`).toHaveLength(0);

        const afterKey = browser === "creator" ? REACTION_LIST_KEY : TIMING_BLOCK_KEY;
        const byUxKey = (key: string) => () => allByKey(document, key);
        // 결과 본문 안 요소의 순서 몫은 `RESULT_BODY_CHILD_ORDER` 에서 읽는다(AC-result-expectation-gap-2-001, ADR-0054 2.6).
        // 머리(result_title)와 결과 본문 밖 요소(next_actions·delete_result)의 자리는 그대로 둔다.
        const bodySlots: readonly (readonly [string, () => Element[]])[] = RESULT_BODY_CHILD_ORDER.flatMap(
          (key): (readonly [string, () => Element[]])[] => {
            if (key === TYPE_BLOCK_KEY) return [["type_block", byUxKey(TYPE_BLOCK_KEY)]];
            if (key === FORTUNE_SUMMARY_KEY) return [["fortune_summary", byUxKey(FORTUNE_SUMMARY_KEY)]];
            if (key === PAID_SLOT_KEY) return hasGuideCard ? [["guide_card", byUxKey(epicKey("03.guide_card"))]] : [];
            if (key === SECTION_LIST_KEY) return [["section_group_heading", byUxKey(epicKey("03.section_group_heading"))]];
            // 상수의 다섯째 칸(반응 묶음 자리)은 만든 브라우저면 반응 묶음, 다른 브라우저면 시기 특징 덩어리다.
            if (key === REACTION_LIST_KEY || key === TIMING_BLOCK_KEY) return [["after_sections", byUxKey(afterKey)]];
            // 이 시험이 모르는 칸이 상수에 생기면 그 Key 가 화면에 하나 있어야 하는 칸으로 둔다.
            return [[key, byUxKey(key)]];
          },
        );
        const creatorSlots: readonly (readonly [string, () => Element[]])[] = [
          ["result_title", byUxKey(epicKey("03.result_title"))],
          ...bodySlots,
          ["next_actions", byUxKey(epicKey("03.next_actions"))],
          ["delete_result", byUxKey(DELETE_KEY)],
        ];
        // 원문은 여덟 요소가 1개씩인 것을 만든 브라우저에만 요구한다. 다른 브라우저는 보이는 요소끼리 같은 순서면 된다.
        // 「이 결과 지우기」 는 만든 사람에게만 보이므로 다른 브라우저에서는 있을 때만 순서에 넣는다.
        const slots =
          browser === "creator"
            ? creatorSlots
            : creatorSlots.filter(([name, find]) => name !== "delete_result" || find().length > 0);
        const present: [string, Element][] = [];
        for (const [name, find] of slots) {
          const all = find();
          if (name === "section_group_heading") expect(all.length, `${what} ${name} 수`).toBeGreaterThanOrEqual(1);
          else expect(all, `${what} ${name} 수`).toHaveLength(1);
          present.push([name, found(all[0], `${what} ${name}`)]);
        }
        const ordered = [...present].sort((a, b) => (isBefore(a[1], b[1]) ? -1 : 1)).map(([name]) => name);
        expect(ordered, `${what} 문서 순서`).toEqual(slots.map(([name]) => name));

        if (browser === "creator") {
          const deleteResult = found(present.find(([name]) => name === "delete_result")?.[1], `${what} delete_result`);
          expect(nextActions.contains(deleteResult), `${what} delete_result 가 next_actions 안에 있지 않다`).toBe(false);
          expect(isBefore(nextActions, deleteResult), `${what} delete_result 가 next_actions 뒤`).toBe(true);
          expect(foldText(deleteResult.textContent), `${what} delete_result 글`).toBe(RESULT_DELETE_TEXT);
        }

        if (hasGuideCard) {
          const guideCard = found(present.find(([name]) => name === "guide_card")?.[1], `${what} guide_card`);
          expect(guideCard.closest(`[data-ux-key="${PAID_SLOT_KEY}"]`), `${what} guide_card 의 paid_slot 조상`).not.toBeNull();
          expect(childKeys(body), `${what} result_body 직계 자식`).toEqual([...RESULT_BODY_CHILD_ORDER.slice(0, 4), afterKey]);
        }
      }
    }

    const { assembleResultBody } = await import("@/server/result-view/assemble");
    const { getResultLayoutMessages } = await import("@/components/result-layout/messages");
    for (const isCreator of [true, false]) {
      const assembled = await settle(() =>
        assembleResultBody({
          reading: readingWith(6),
          isCreator,
          saved: {},
          messages: getResultLayoutMessages("ko"),
          paidSlotShown: true,
          luckDeepEntryShown: false,
          luckDeepEntryHref: null,
          luckDeepEntryLabel: null,
          purchased: false,
          saleOpen: true,
          salesOffSlot: "notice",
          nickname: "별빛테스트",
          titleFallback: "운세",
          typeSlug: "sample-type",
          groupMessages: RESULT_COPY.ko.sectionGroups,
        }),
      );
      expect(assembled.ok, `isCreator=${isCreator} 조립이 던지지 않아야 한다`).toBe(true);
      if (!assembled.ok) throw assembled.error;
      const model = assembled.value;
      // 덩어리 차례는 `RESULT_BODY_CHILD_ORDER` 에서 읽고 조립 모델로는 있는지만 본다(AC-result-expectation-gap-2-001, ADR-0054 2.6).
      const presentInModel = new Set<string>([
        TYPE_BLOCK_KEY,
        FORTUNE_SUMMARY_KEY,
        ...(model.paidSlotContent !== null ? [PAID_SLOT_KEY] : []),
        ...(model.sectionGroups.length > 0 ? [SECTION_LIST_KEY] : []),
      ]);
      const chunks = [
        ...RESULT_BODY_CHILD_ORDER.slice(0, 4).filter((key) => presentInModel.has(key)),
        model.reactions !== null ? REACTION_LIST_KEY : TIMING_BLOCK_KEY,
      ];
      expect(chunks, `isCreator=${isCreator} 조립 본문 덩어리`).toEqual([
        ...RESULT_BODY_CHILD_ORDER.slice(0, 4),
        isCreator ? REACTION_LIST_KEY : TIMING_BLOCK_KEY,
      ]);
    }
  });

  it("TC-epic-20261104-002 결과 화면에 h1 이 하나다", async () => {
    await assertResultCopy();
    const { resultTitle } = await import("@/server/result-view/assemble");
    const unbought = (await createResult(P1)).resultId;
    const boughtBefore = (await createResult(P1)).resultId;
    await seedBoughtResult(boughtBefore, null);
    const boughtAfter = (await createResult(P1)).resultId;
    await seedBoughtResult(boughtAfter, OPENED_AT);
    const states = [
      ["사지 않음", unbought],
      ["산 결과 열기 전", boughtBefore],
      ["산 결과 연 뒤", boughtAfter],
    ] as const;

    for (const locale of LOCALES) {
      for (const [stateName, resultId] of states) {
        for (const browser of BROWSERS) {
          const what = `${locale} ${stateName} ${BROWSER_LABEL[browser]}`;
          const document = await renderResult(what, locale, resultId, browser);

          const h1s = Array.from(document.querySelectorAll("h1"));
          expect(h1s, `${what} h1 수`).toHaveLength(1);
          const title = found(h1s[0], `${what} h1`);
          expect(title.getAttribute("data-ux-key"), `${what} h1 의 Key`).toBe(epicKey("03.result_title"));
          if (browser === "creator") {
            const expectedTitle = RESULT_COPY[locale].titleTemplate.replace(/\{(닉네임|nickname)\}/, "별빛테스트");
            expect(foldText(title.textContent), `${what} h1 글`).toBe(expectedTitle);
            expect(foldText(title.textContent), `${what} resultTitle 결과`).toBe(resultTitle("별빛테스트", locale, ""));
          } else {
            expect(foldText(title.textContent), `${what} h1 글`).toBe(RECIPIENT_TITLE[locale]);
          }

          for (const heading of allByKey(document, epicKey("03.section_group_heading"))) {
            expect(heading.tagName, `${what} 묶음 소제목 요소`).toMatch(/^H[2-6]$/);
          }
          const guideCard = byKey(document, epicKey("03.guide_card"));
          if (locale === "ko" && stateName === "사지 않음") expect(guideCard, `${what} guide_card`).not.toBeNull();
          if (guideCard !== null) {
            const cardTitle = found(guideCard.querySelector("h1, h2, h3, h4, h5, h6"), `${what} guide_card 제목`);
            expect(cardTitle.tagName, `${what} guide_card 제목 요소`).toMatch(/^H[23]$/);
          }
        }
      }
    }
  });
});

describe("결과 화면 유형 풀이 링크와 처음 펼침과 다음 행동", () => {
  it("TC-epic-20261104-004 유형 풀이 보기가 같은 로캘의 그 유형 해설 페이지를 연다", async () => {
    await assertResultCopy();
    const { typePagePath } = await import("@/server/result-view/assemble");
    const { publicPath } = await import("@/i18n/public-path");
    const { screenTextForTest } = await import("@/test-support/epic-20261104");
    const ids = {
      P1: (await createResult(P1)).resultId,
      P3: (await createResult(P3)).resultId,
    } as const;
    const hrefs = new Map<string, string>();

    for (const locale of LOCALES) {
      for (const personName of ["P1", "P3"] as const) {
        const what = `${locale} ${personName}`;
        const document = await renderResult(what, locale, ids[personName], "other");

        const typeBlock = found(byKey(document, TYPE_BLOCK_KEY), `${what} type_block`);
        const link = found(byKey(typeBlock, epicKey("03.type_link")), `${what} type_link`);
        expect(link.tagName, `${what} type_link 요소`).toBe("A");
        expect(foldText(link.textContent), `${what} type_link 글`).toBe(RESULT_COPY[locale].typeLink);

        const href = link.getAttribute("href") ?? "";
        hrefs.set(`${locale}:${personName}`, href);
        expect(href.startsWith(locale === "ko" ? "/type/" : "/en/type/"), `${what} href 머리 ${href}`).toBe(true);
        const slug = href.split("/").filter((part) => part !== "").pop() ?? "";
        expect(slug, `${what} 유형 slug`).not.toBe("");
        expect(href, `${what} typePagePath`).toBe(typePagePath(locale, slug));
        expect(href, `${what} publicPath`).toBe(publicPath(locale, `/type/${slug}`));

        const typeName = foldText(byKey(document, TYPE_NAME_KEY)?.textContent);
        expect(typeName, `${what} 유형 이름`).not.toBe("");
        const rendered = await settle(() => screenTextForTest("type", { locale, route: href }));
        expect(rendered.ok, `${what} 유형 해설 렌더가 던지지 않아야 한다`).toBe(true);
        if (!rendered.ok) throw rendered.error;
        expect(foldText(rendered.value).includes(typeName), `${what} 유형 해설 글에 ${typeName} 이 들어 있다`).toBe(true);
      }
      expect(hrefs.get(`${locale}:P1`), `${locale} 두 결과의 유형 풀이 주소`).not.toBe(hrefs.get(`${locale}:P3`));
    }
  });

  it("TC-epic-20261104-006 처음 펼친 구획 수가 전체의 절반 미만이다", async () => {
    await assertResultCopy();
    const { getResultLayoutMessages } = await import("@/components/result-layout/messages");
    const { initiallyOpenSectionKeys } = await import("@/server/result-view/section-groups");

    for (const [personName, person] of PERSONS) {
      const { resultId } = await createResult(person);
      for (const browser of BROWSERS) {
        const what = `${personName} ${BROWSER_LABEL[browser]}`;
        const document = await renderResult(what, "ko", resultId, browser);

        const bodies = allByKey(document, SECTION_BODY_KEY);
        expect(bodies.length, `${what} 구획 본문 수`).toBeGreaterThanOrEqual(1);
        const openBodies = bodies.filter((body) => !isInFoldedRegion(body));
        expect(openBodies.length / bodies.length, `${what} 처음 펼친 수 / 전체 수`).toBeLessThan(0.5);
        if (bodies.length >= 3) {
          expect(openBodies, `${what} 처음 펼친 구획 수`).toHaveLength(1);
          const openBody = found(openBodies[0], `${what} 처음 펼친 본문`);
          const toggle = found(document.querySelector(`[aria-controls="${openBody.id}"]`), `${what} 처음 펼친 구획의 제목`);
          expect(foldText(toggle.textContent), `${what} 처음 펼친 구획 제목`).toBe(getResultLayoutMessages("ko").personalityTitle);
        }
      }
    }

    for (let total = 0; total <= 12; total += 1) {
      const keys = initiallyOpenSectionKeys(total);
      expect(keys, `구획 ${total}개일 때 처음 펼칠 키`).toEqual(total >= 3 ? ["personality"] : []);
      if (total > 0) expect(keys.length / total, `구획 ${total}개일 때 펼친 비율`).toBeLessThan(0.5);
    }
  });

  it("TC-epic-20261104-008 다음 행동에서 주 버튼 꼴은 궁합 보러 가기 하나다", async () => {
    await assertResultCopy();
    const { PRIMARY_BUTTON_CLASS } = await import("@/components/result-layout/NextActions");
    const tokens = PRIMARY_BUTTON_CLASS.split(/\s+/).filter((token) => token !== "");
    expect(tokens.length, "주 버튼 클래스 토큰 수").toBeGreaterThanOrEqual(1);
    const unbought = (await createResult(P1)).resultId;
    const bought = (await createResult(P1)).resultId;
    await seedBoughtResult(bought, null);

    for (const [stateName, resultId] of [
      ["사지 않음", unbought],
      ["산 결과 열기 전", bought],
    ] as const) {
      for (const browser of BROWSERS) {
        const what = `${stateName} ${BROWSER_LABEL[browser]}`;
        const document = await renderResult(what, "ko", resultId, browser);

        const nextActions = found(byKey(document, epicKey("03.next_actions")), `${what} next_actions`);
        const actions = Array.from(nextActions.querySelectorAll("a, button"));
        const primaries = actions.filter((element) => {
          const classes = new Set((element.getAttribute("class") ?? "").split(/\s+/));
          return tokens.every((token) => classes.has(token));
        });
        expect(primaries, `${what} 주 버튼 꼴 요소 수`).toHaveLength(1);
        const primary = found(primaries[0], `${what} 주 버튼`);
        expect(primary.getAttribute("data-ux-key"), `${what} 주 버튼 Key`).toBe(epicKey("03.match_button"));
        expect(foldText(primary.textContent), `${what} 주 버튼 글`).toBe(browser === "creator" ? RESULT_COPY.ko.nextPrimaryButton : RECIPIENT_PRIMARY_BUTTON);
        expect(nextActions.firstElementChild === primary, `${what} 주 버튼이 next_actions 의 첫 자식`).toBe(true);
      }
    }
  });

  it("TC-epic-20261104-013 이미 산 결과는 안내 카드 없이 누구나 열기 고지 바로 다음이 열어보기 버튼이다", async () => {
    await assertResultCopy();
    useSalesOpenKo();
    await assertSalesOpenHead();
    const { resultId } = await createResult(P1);
    await seedBoughtResult(resultId, null);

    for (const browser of BROWSERS) {
      const what = BROWSER_LABEL[browser];
      const document = await renderResult(what, "ko", resultId, browser);

      // 산 결과도 새 배치로 그려졌는지 먼저 본다. 옛 배치는 고지와 열어보기 버튼이 이미 붙어 있어 아래 단언만으로는 통과한다.
      expect(allByKey(document, epicKey("03.result_title")), `${what} result_title 수`).toHaveLength(1);
      expect(allByKey(document, epicKey("03.next_actions")), `${what} next_actions 수`).toHaveLength(1);
      expect(allByKey(document, epicKey("03.guide_card")), `${what} guide_card 수`).toHaveLength(0);
      expect(allByKey(document, epicKey("03.sticky_buy_bar")), `${what} sticky_buy_bar 수`).toHaveLength(0);
      const paidSlot = found(byKey(document, PAID_SLOT_KEY), `${what} paid_slot`);
      const parts: Record<string, Element> = {};
      for (const [name, key] of [
        ["목차", TOC_KEY],
        ["누구나 열기 고지", ANYONE_OPENS_KEY],
        ["열어보기 버튼", OPEN_BUTTON_KEY],
      ] as const) {
        const all = allByKey(document, key);
        expect(all, `${what} ${name} 수`).toHaveLength(1);
        parts[name] = found(all[0], `${what} ${name}`);
        expect(paidSlot.contains(parts[name]!), `${what} ${name} 가 paid_slot 안`).toBe(true);
      }
      const notice = found(parts["누구나 열기 고지"], `${what} 고지`);
      const openButton = found(parts["열어보기 버튼"], `${what} 열어보기 버튼`);
      expect(nextElementAfter(notice) === openButton, `${what} 고지의 바로 다음 요소가 열어보기 버튼`).toBe(true);
      expect(notice.nextElementSibling === openButton, `${what} 고지의 nextElementSibling 이 열어보기 버튼`).toBe(true);
      expect(isBefore(found(parts["목차"], `${what} 목차`), notice), `${what} 목차가 고지보다 앞`).toBe(true);
    }
  });
});
