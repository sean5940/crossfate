// @vitest-environment node
/**
 * 메인 기능 카드 인수 테스트다. TC-epic-20261102-001·002 를 본다.
 *
 * 머리 단언: 각 시험 첫 줄이 `assertHead()` 를 불러 영어가 켜졌는지(`isLocaleEnabled('en')`)와
 * 문구 상수(`support/copy.ts`)가 ADR 상수와 글자 그대로 같은지 본다.
 * 컨트롤은 렌더한 문서에 `main` 이 있다는 것이다. 문서가 비어 거짓 통과하는 일을 막는다.
 * 결과 수 원천은 (가) `{ personal: 300, match: 0 }` 이다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HOME_CARDS, homeCardHref } from "@/components/home/home-cards";
import { homePageElement } from "@/components/home/home-page-element";
import { isLocaleEnabled } from "@/i18n/config";
import { resetReadingCountCache } from "@/server/home/reading-count";

import { found, settle } from "../open-to-unlock/support/assert-helpers";
import { assertCopyEqualsAdrConstants, HOME_COPY } from "./support/copy";
import { restoreEnv, stubEnglishEnv } from "./support/context-parts";
import { allByKey, byKey, epicKey, type EpicKeyName } from "./support/keys";
import { fixedSource, resetReadingCountDoubles, useReadingCountSource } from "./support/reading-count";
import { classOf, follows, isInFoldedArea, renderStreamDocument, textOfKey, type StreamDocument } from "./support/tc-helpers";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/context-parts")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count-source", async (importOriginal) =>
  (await import("./support/reading-count")).readingCountSourceModuleOf(await importOriginal<object>()),
);

vi.setConfig({ testTimeout: 120_000 });

const opened: StreamDocument[] = [];

beforeEach(() => {
  stubEnglishEnv();
  // 그룹 카드는 그룹 단계가 열렸을 때만 그린다. 운영처럼 연 상태에서 카드 셋을 본다.
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  resetReadingCountCache();
  useReadingCountSource(fixedSource({ personal: 300, match: 0 }));
});

afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  resetReadingCountDoubles();
  restoreEnv();
});

async function assertHead(): Promise<void> {
  expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
  await assertCopyEqualsAdrConstants(["home"]);
}

/** 메인을 렌더한다. 던지면 assertion 으로 끝낸다. */
async function renderHome(locale: "ko" | "en"): Promise<Document> {
  const rendered = await settle(() => renderStreamDocument(homePageElement(locale)));
  expect(rendered.ok, `${locale} 메인 렌더가 던지지 않아야 한다`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  expect(rendered.value.document.querySelector("main"), `${locale} 메인 문서에 main 이 있어야 한다`).not.toBeNull();
  return rendered.value.document;
}

type CardId = "personal" | "group" | "match";

/** 카드 목록이 차례대로 하나씩 있고 같은 꼴인지 본다. 이름·설명은 `copy` 가 기대값이다. */
function expectCardShape(document: Document, locale: "ko" | "en", ids: readonly CardId[]): void {
  const list = found(byKey(document, epicKey("01.card_list")), `${locale} 01.card_list`);
  const copy = HOME_COPY[locale].cards as Record<string, { name: string; desc: string }>;
  const cards: Element[] = [];
  const names: Element[] = [];
  const descs: Element[] = [];

  for (const id of ids) {
    const matches = allByKey(list, epicKey(`01.card_${id}` as EpicKeyName));
    expect(matches, `${locale} 01.card_${id} 는 목록 안에 하나`).toHaveLength(1);
    const card = found(matches[0], `${locale} 01.card_${id}`);
    expect(card.tagName, `${locale} ${id} 카드는 a`).toBe("A");
    expect(isInFoldedArea(card), `${locale} ${id} 카드는 접힌 영역 밖`).toBe(false);

    const name = found(byKey(card, epicKey(`01.card_${id}_name` as EpicKeyName)), `${locale} ${id} 이름`);
    const desc = found(byKey(card, epicKey(`01.card_${id}_desc` as EpicKeyName)), `${locale} ${id} 설명`);
    expect(name.tagName, `${locale} ${id} 이름은 h2`).toBe("H2");
    const expected = found(copy[id], `${locale} ${id} 기대 문구`);
    expect(textOfKey(card, epicKey(`01.card_${id}_name` as EpicKeyName))).toBe(expected.name);
    expect(textOfKey(card, epicKey(`01.card_${id}_desc` as EpicKeyName))).toBe(expected.desc);
    expect(expected.name).not.toBe("");
    expect(expected.desc).not.toBe("");

    const stray = Array.from(card.querySelectorAll("[data-ux-key]")).filter((el) => el !== name && el !== desc);
    expect(stray.map((el) => el.getAttribute("data-ux-key")), `${locale} ${id} 카드 안의 다른 Key`).toEqual([]);

    cards.push(card);
    names.push(name);
    descs.push(desc);
  }

  for (let i = 1; i < cards.length; i += 1) {
    expect(follows(found(cards[i - 1], "앞 카드"), found(cards[i], "뒤 카드")), `${locale} 카드 순서`).toBe(true);
  }
  expect(new Set(cards.map(classOf)).size, `${locale} 카드 링크 class 가 모두 같다`).toBe(1);
  expect(new Set(names.map(classOf)).size, `${locale} 이름 class 가 모두 같다`).toBe(1);
  expect(new Set(descs.map(classOf)).size, `${locale} 설명 class 가 모두 같다`).toBe(1);
}

describe("메인 기능 카드", () => {
  it("TC-epic-20261102-001 한국어 메인에 기능 카드 셋이 같은 꼴로 펼침 없이 보인다", async () => {
    await assertHead();
    expect(HOME_CARDS.ko).toEqual(["personal", "group", "match"]);

    const document = await renderHome("ko");

    expectCardShape(document, "ko", ["personal", "group", "match"]);
  });

  it("TC-epic-20261102-002 영어 메인에는 개인 운세·궁합 카드 둘만 있고 그룹 링크가 0개다", async () => {
    await assertHead();
    expect(HOME_CARDS.en).toEqual(["personal", "match"]);

    const document = await renderHome("en");

    expectCardShape(document, "en", ["personal", "match"]);
    expect(byKey(document, epicKey("01.card_group"))).toBeNull();
    expect(byKey(document, epicKey("01.card_group_name"))).toBeNull();
    expect(byKey(document, epicKey("01.card_group_desc"))).toBeNull();
    const hrefs = Array.from(document.querySelectorAll("a")).map((a) => a.getAttribute("href") ?? "");
    expect(hrefs.filter((href) => href.includes("/group/")), "/group/ 링크").toEqual([]);
    expect(hrefs.filter((href) => href.includes("start=group")), "start=group 링크").toEqual([]);
    expect(() => homeCardHref("group", "en")).toThrow();
  });
});
