// @vitest-environment node
/**
 * 카드에서 들어온 시작 표시 인수 테스트다. TC-epic-20261102-004·006 을 본다.
 *
 * 머리 단언: 각 시험 첫 줄이 `assertHead()` 를 불러 영어가 켜졌는지와 문구 상수(`support/copy.ts`)가 ADR 상수와 같은지 본다.
 * 컨트롤은 소유 쿠키와 시작 인자 없음에서 그룹 만들기 버튼(`FC_CREATE_BUTTON`)이 있다는 것이다.
 * 이 컨트롤이 서야 "다른 브라우저에는 시작 자리가 없다" 가 소유 쿠키 문맥 덕에 의미를 갖는다.
 * 저장소는 `sqliteD1()` 위 `d1Store` 이고 결과 수는 직접 SQL 로 센다(구현 원천을 거치지 않는다).
 * 스텁이 던지거나 null 을 내는 호출은 `settle`·`found` 로 감싸 값으로 비교한다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import InvitePage from "@/app/[locale]/invite/[id]/page";
import { formUxKey } from "@/components/forms/PrivacySummary";
import { friendBoardUxKey } from "@/components/invite/ux-key";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { birthPageElement, submitBirthForm } from "@/components/start-intent/birth-flow";
import { getStartIntentMessages } from "@/components/start-intent/messages";
import { resultPageWithStartElement } from "@/components/start-intent/result-start-element";
import { homeCardHref } from "@/components/home/home-cards";
import { isLocaleEnabled } from "@/i18n/config";
import { d1Store, type D1Database } from "@/lib/db/d1";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { parseStartIntent, pathAfterBirth } from "@/lib/start-intent";

import { found, settle } from "../open-to-unlock/support/assert-helpers";
import { resetContextParts, restoreEnv, stubEnglishEnv, useOwnerOf, useStranger } from "./support/context-parts";
import { START_COPY, assertCopyEqualsAdrConstants } from "./support/copy";
import { BIRTH_FIXTURE } from "./support/fixtures";
import { FC_CREATE_BUTTON, allByKey, byKey, epicKey, findMatchInvite } from "./support/keys";
import { follows, isInFoldedArea, renderStreamDocument, textOfKey, type StreamDocument } from "./support/tc-helpers";

process.env.TZ = "UTC";

const holder = vi.hoisted(() => ({ store: null as unknown }));

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/context-parts")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) =>
  (await import("./support/context-parts")).groupReleasedModuleOf(await importOriginal<object>()),
);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/context-parts")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  store: () => holder.store,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
  matchWithMine: async () => undefined,
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));

vi.setConfig({ testTimeout: 120_000 });

const opened: StreamDocument[] = [];
let db: D1Database;

beforeEach(() => {
  stubEnglishEnv();
  db = sqliteD1();
  holder.store = d1Store(db);
});

afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  resetContextParts();
  restoreEnv();
});

async function assertHead(): Promise<void> {
  expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
  await assertCopyEqualsAdrConstants(["start"]);
}

async function readingCount(): Promise<number> {
  const row = await db.prepare("select count(*) as n from readings").first<{ n: number }>();
  return row?.n ?? -1;
}

/** 요소를 렌더한다. 만들다 던지거나 렌더 중 던지면 assertion 으로 끝낸다. */
async function renderDoc(what: string, make: () => Promise<import("react").ReactElement> | import("react").ReactElement): Promise<Document> {
  const rendered = await settle(() => renderStreamDocument(make()));
  expect(rendered.ok, `${what} 렌더가 던지지 않아야 한다`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  return rendered.value.document;
}

/** 제출해서 결과 아이디와 이동 주소를 받는다. 던지면 assertion 으로 끝낸다. */
async function submit(locale: "ko" | "en", start: string): Promise<{ resultId: string; location: string }> {
  const submitted = await settle(() => submitBirthForm({ locale, start, birth: BIRTH_FIXTURE }));
  expect(submitted.ok, `${locale} ${start} 제출이 던지지 않아야 한다`).toBe(true);
  if (!submitted.ok) throw submitted.error;
  return submitted.value;
}

const SEND_LINK = formUxKey("06", "send_link_share");
const MY_RESULT = friendBoardUxKey("01", "my_result");

async function invitePage(locale: "ko" | "en", id: string) {
  return withI18nProvider(locale, await InvitePage({ params: Promise.resolve({ locale, id }) }));
}

/** 시작 자리가 접힌 구획 안에 있으면 그 구획 제목(`aria-controls` 로 가리키는 단추)이 펼쳐져 있어야 한다. */
function expectSlotNotCollapsed(document: Document, slot: Element): void {
  expect(isInFoldedArea(slot), "시작 자리는 접힌 영역 밖").toBe(false);
  for (let current: Element | null = slot.parentElement; current !== null; current = current.parentElement) {
    if (current.id === "") continue;
    for (const controller of Array.from(document.querySelectorAll(`[aria-controls="${current.id}"]`))) {
      expect(controller.getAttribute("aria-expanded"), "접힌 구획 제목").toBe("true");
    }
  }
}

describe("시작 표시", () => {
  it("TC-epic-20261102-004 그룹 운세 카드로 들어와 생년월일을 내면 결과 1건이 생기고 결과 화면이 그룹 만들기 자리를 시작 자리로 감싼다", async () => {
    await assertHead();
    const before = await readingCount();

    expect(homeCardHref("group", "ko")).toBe("/birth?start=group");
    const birth = await renderDoc("입력 화면", () => birthPageElement("ko", { start: "group" }));
    const intent = found(byKey(birth, epicKey("02.intent_form")), "02.intent_form");
    const title = found(byKey(intent, epicKey("02.intent_title")), "02.intent_title");
    const lead = found(byKey(intent, epicKey("02.intent_lead")), "02.intent_lead");
    const form = found(intent.querySelector("form"), "02.intent_form 안 기존 폼");
    expect(textOfKey(intent, epicKey("02.intent_title"))).toBe(START_COPY.ko.group.birthTitle);
    expect(title.textContent).toContain("그룹");
    expect(follows(title, form), "제목이 폼보다 앞").toBe(true);
    expect(follows(lead, form), "안내가 폼보다 앞").toBe(true);
    expect(form.querySelectorAll('input[type="hidden"][name="start"][value="group"]'), "숨은 start 칸").toHaveLength(1);

    const submitted = await submit("ko", "group");
    expect(await readingCount(), "제출 뒤 개인 결과 수").toBe(before + 1);
    expect(submitted.location).toBe(pathAfterBirth("ko", submitted.resultId, "group"));
    expect(submitted.location).toBe(`/result/${submitted.resultId}?start=group`);

    // 컨트롤: 소유 쿠키와 시작 인자 없음에서 그룹 만들기 버튼이 있다.
    useOwnerOf(submitted.resultId);
    const plain = await renderDoc("시작 인자 없는 결과", () => resultPageWithStartElement("ko", submitted.resultId));
    expect(byKey(plain, FC_CREATE_BUTTON), "컨트롤: 그룹 만들기 버튼").not.toBeNull();
    expect(byKey(plain, epicKey("03.start_slot")), "시작 인자 없으면 시작 자리 없음").toBeNull();
    expect(byKey(plain, epicKey("03.start_heading"))).toBeNull();

    const owner = await renderDoc("소유 쿠키 결과", () => resultPageWithStartElement("ko", submitted.resultId, "group"));
    const slots = allByKey(owner, epicKey("03.start_slot"));
    expect(slots, "03.start_slot 수").toHaveLength(1);
    const slot = found(slots[0], "03.start_slot");
    const heading = found(slot.firstElementChild, "03.start_slot 첫 자식");
    expect(heading.getAttribute("data-ux-key")).toBe(epicKey("03.start_heading"));
    expect(heading.tagName).toBe("H2");
    expect(heading.getAttribute("tabindex")).toBe("-1");
    expect(heading.getAttribute("id")).toBe("start-slot-heading");
    expect(heading.textContent?.trim()).toBe(START_COPY.ko.group.slotHeading);
    const create = found(byKey(slot, FC_CREATE_BUTTON), "시작 자리 안 그룹 만들기 버튼");
    expect(isInFoldedArea(create), "그룹 만들기 버튼은 접힌 영역 밖").toBe(false);
    expectSlotNotCollapsed(owner, slot);

    useStranger();
    const stranger = await renderDoc("다른 브라우저 결과", () => resultPageWithStartElement("ko", submitted.resultId, "group"));
    expect(byKey(stranger, epicKey("03.start_slot")), "다른 브라우저의 시작 자리").toBeNull();
    expect(byKey(stranger, epicKey("03.start_heading"))).toBeNull();
  });

  // 궁합판이 생긴 뒤(2026-12-26, ADR-0135) 궁합으로 시작한 사람은 결과 화면을 거치지 않고 보낼 링크가 있는 자기 초대 화면으로 간다.
  it("TC-epic-20261102-006 궁합 카드로 들어와 생년월일을 내면 결과 1건이 생기고 보낼 링크와 내 운세로 가는 길이 있는 초대 화면으로 간다", async () => {
    await assertHead();

    for (const locale of ["ko", "en"] as const) {
      const before = await readingCount();
      const base = locale === "ko" ? "" : "/en";
      expect(homeCardHref("match", locale)).toBe(`${base}/birth?start=match`);

      const birth = await renderDoc(`${locale} 입력 화면`, () => birthPageElement(locale, { start: "match" }));
      const intent = found(byKey(birth, epicKey("02.intent_form")), `${locale} 02.intent_form`);
      expect(textOfKey(intent, epicKey("02.intent_title"))).toBe(START_COPY[locale].match.birthTitle);
      expect(intent.querySelectorAll('input[name="start"][value="match"]'), `${locale} 숨은 start 칸`).toHaveLength(1);
      expect(found(intent.querySelector('button[type="submit"]'), `${locale} 폼 단추`).textContent).toBe(START_COPY[locale].match.submit);
      // 링크를 받은 친구가 보는 이름이라 닉네임이 어디에 보이는지 알린다.
      expect(found(intent.querySelector("#nickname-hint"), `${locale} 닉네임 안내`).textContent).toBe(START_COPY[locale].match.nicknameHint);

      const submitted = await submit(locale, "match");
      expect(await readingCount(), `${locale} 제출 뒤 개인 결과 수`).toBe(before + 1);
      expect(submitted.location).toBe(`${base}/invite/${submitted.resultId}`);

      useOwnerOf(submitted.resultId);
      // 컨트롤: 개인 운세로 시작한 사람은 전처럼 결과 화면에서 궁합 초대 자리를 만난다.
      const plain = await renderDoc(`${locale} 시작 인자 없는 결과`, () => resultPageWithStartElement(locale, submitted.resultId));
      expect(findMatchInvite(plain, submitted.resultId), `${locale} 컨트롤: 궁합 초대 자리`).not.toBeNull();

      const board = await renderDoc(`${locale} 초대 화면`, () => invitePage(locale, submitted.resultId));
      expect(byKey(board, SEND_LINK), `${locale} 보내기 단추`).not.toBeNull();
      expect(found(byKey(board, MY_RESULT), `${locale} 내 운세 보기`).getAttribute("href")).toBe(`${base}/result/${submitted.resultId}`);

      useStranger();
      const stranger = await renderDoc(`${locale} 다른 브라우저의 초대 화면`, () => invitePage(locale, submitted.resultId));
      expect(byKey(stranger, SEND_LINK), `${locale} 다른 브라우저의 보내기 단추`).toBeNull();
      expect(byKey(stranger, MY_RESULT), `${locale} 다른 브라우저의 내 운세 보기`).toBeNull();
    }
  });

  // 그룹 화면이 영어에도 생겨(2026-12-25) 영어 입력 화면도 그룹 시작 표시를 만들고 결과가 그룹 자리로 이어진다.
  it("TC-epic-20261102-006 시작 인자는 궁합과 그룹을 두 로캘에서 받고 모르는 값은 버리며 영어 그룹 시작도 그룹 만들기 자리로 이어진다", async () => {
    await assertHead();

    for (const locale of ["ko", "en"] as const) {
      expect(parseStartIntent("match", locale), `${locale} 'match'`).toBe("match");
      expect(parseStartIntent("group", locale), `${locale} 'group'`).toBe("group");
      for (const raw of ["", "admin", ["match"], undefined]) {
        expect(parseStartIntent(raw, locale), `${locale} ${JSON.stringify(raw)}`).toBeNull();
      }
    }

    const birth = await renderDoc("영어 그룹 입력 화면", () => birthPageElement("en", { start: "group" }));
    expect(textOfKey(birth, epicKey("02.intent_title")), "영어+그룹 02.intent_title").toBe(getStartIntentMessages("en", "group").birthTitle);
    expect(birth.querySelectorAll('input[type="hidden"][name="start"][value="group"]'), "영어+그룹 숨은 start 칸").toHaveLength(1);

    const submitted = await submit("en", "group");
    expect(submitted.location).toBe(`/en/result/${submitted.resultId}?start=group`);

    useOwnerOf(submitted.resultId);
    const result = await renderDoc("영어 그룹 결과", () => resultPageWithStartElement("en", submitted.resultId, "group"));
    const slot = found(byKey(result, epicKey("03.start_slot")), "영어 03.start_slot");
    expect(textOfKey(slot, epicKey("03.start_heading"))).toBe(getStartIntentMessages("en", "group").slotHeading);
    const create = found(byKey(slot, FC_CREATE_BUTTON), "영어 시작 자리 안 그룹 만들기 버튼");
    expect(create.textContent, "영어 그룹 만들기 버튼 글").not.toMatch(/[가-힣]/);
  });
});
