// @vitest-environment node
/**
 * 초대 화면의 역할별 배치, 개인정보 요약 자리, 생년월일 화면의 칸 순서를 서버 렌더 HTML 로 본다.
 * 렌더는 `invitePageElement`·`birthPageElement` 가 운영 route 전체를 그린 결과를 스트리밍으로 끝까지 읽은 문서다.
 * 새 Key 와 새 export 가 아직 없는 TASK-0a 스텁 위에서는 요소 조회 단언에서 실패하는 것이 정상이다.
 * 요소는 `found` 로 먼저 있다고 단언한 뒤에 속성을 읽고, 던질 수 있는 호출(`roleOf`)은 `settle` 로 감싸 값으로 견준다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";

import { found, settle } from "../open-to-unlock/support/assert-helpers";
import { foldText, follows } from "../epic-20261102/support/tc-helpers";
import { assertCreatorBrowserHead, resetEpicContext, useCreatorBrowser, useOtherBrowser } from "./support/context";
import { BIRTH_COPY, INVITE_COPY } from "./support/copy";
import { assertInviteCopy } from "./support/copy-heads";
import { nextElementAfter, renderStreamDocument, type StreamDocument } from "./support/dom";
import { P1, createResult, resetFixtureWorld } from "./support/fixtures";
import { allByKey, byKey, epicKey, type EpicKeyName } from "./support/keys";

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

beforeEach(async () => {
  await resetFixtureWorld();
});

const opened: StreamDocument[] = [];

afterEach(() => {
  for (const rendered of opened.splice(0)) rendered.close();
  resetEpicContext();
});

// node 환경에는 전역 Node 가 없어 문서 위치 비트를 숫자로 쓴다.
const POSITION_PRECEDING = 2;
const POSITION_CONTAINS = 8;

/** 다른 결과의 소유 쿠키 문맥(`useOtherBrowser(…, "other-result")`)이 내는 쿠키의 결과 아이디다. */
const OTHER_RESULT_ID = "r-other";

function entry() {
  return import("@/test-support/epic-20261104");
}

/** P1 결과를 만들고 그 결과의 초대를 만든다. */
async function seedInvite(locale: AppLocale): Promise<{ resultId: string; inviteId: string }> {
  const { seedInviteForTest } = await entry();
  const { resultId } = await createResult(P1);
  const { inviteId } = await seedInviteForTest(locale, resultId);
  return { resultId, inviteId };
}

async function renderInvite(locale: AppLocale, inviteId: string, creatorResultIds: readonly string[]): Promise<Document> {
  const { invitePageElement } = await entry();
  const rendered = await renderStreamDocument(invitePageElement(locale, inviteId, creatorResultIds.length === 0 ? undefined : { creatorResultIds }));
  opened.push(rendered);
  return rendered.document;
}

async function renderBirth(locale: AppLocale, start: string | undefined): Promise<Document> {
  const { birthPageElement } = await entry();
  const rendered = await renderStreamDocument(birthPageElement(locale, start === undefined ? undefined : { start }));
  opened.push(rendered);
  return rendered.document;
}

/** 숨은 칸을 뺀 입력 칸을 문서 순서로 낸다. */
function inputsOf(form: Element): Element[] {
  return Array.from(form.querySelectorAll("input, select, textarea")).filter((element) => element.getAttribute("type") !== "hidden");
}

/** `form` 의 직계 자식 가운데 `element` 를 품은 것의 순번이다. 폼 밖이면 -1 이다. */
function childIndexIn(form: Element, element: Element): number {
  let current: Element | null = element;
  while (current !== null && current.parentElement !== form) current = current.parentElement;
  return current === null ? -1 : Array.from(form.children).indexOf(current);
}

/** `target` 보다 문서 순서로 앞에 있는 상자 요소의 수다. 조상이 이미 센 상자 안의 상자와 공통 틀(`data-frame-chrome`) 안은 세지 않는다. */
async function countBoxesBefore(target: Element): Promise<number> {
  const { isBoxedElement } = await import("@/components/checkout/boxed");
  const counted: Element[] = [];
  for (const element of Array.from(target.ownerDocument.body.querySelectorAll("*"))) {
    const position = target.compareDocumentPosition(element);
    const isBefore = (position & POSITION_PRECEDING) !== 0 && (position & POSITION_CONTAINS) === 0;
    if (!isBefore || !isBoxedElement(element)) continue;
    if (element.closest("[data-frame-chrome]") !== null) continue;
    if (counted.some((box) => box.contains(element))) continue;
    counted.push(element);
  }
  return counted.length;
}

/** 현재 문맥의 쿠키 헤더로 초대 역할을 읽는다. 던지면 `{ ok: false }` 로 담는다. */
async function roleOfInContext(inviteId: string, inviterResultId: string) {
  const { getInviteRoleCheck } = await import("@/server/invite/invite-role");
  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const cookieHeader = await readRequestCookieHeader();
  return settle(() => getInviteRoleCheck().roleOf({ inviteId, inviterResultId }, cookieHeader));
}

describe("받은 사람 초대 화면", () => {
  const contexts = [
    { label: "쿠키가 없는 브라우저", kind: "none", creatorResultIds: [] as string[] },
    { label: "다른 결과의 소유 쿠키만 가진 브라우저", kind: "other-result", creatorResultIds: [OTHER_RESULT_ID] },
  ] as const;

  for (const { label, kind, creatorResultIds } of contexts) {
    it(`TC-epic-20261104-022 ${label}에서 초대 화면을 열면 보낼 링크 상자가 없고 폼 앞 상자가 하나 이하이며 역할은 받은 사람이다`, async () => {
      await assertInviteCopy();
      const { resultId, inviteId } = await seedInvite("ko");
      useOtherBrowser(resultId, kind);

      const document = await renderInvite("ko", inviteId, creatorResultIds);

      const form = found(byKey(document, epicKey("06.invite_form")), "06.invite_form");
      const title = found(byKey(document, epicKey("06.form_title")), "06.form_title");
      const birthField = found(byKey(document, epicKey("06.birth_field")), "06.birth_field");
      expect(allByKey(document, epicKey("06.send_link_box")), "보낼 링크 상자").toHaveLength(0);
      expect(foldText(title.textContent)).toBe(INVITE_COPY.titleGuest);
      const firstInput = found(inputsOf(form)[0], "폼의 첫 입력 칸");
      expect(birthField === firstInput || birthField.contains(firstInput), "생년월일 칸이 폼의 첫 입력 칸").toBe(true);
      expect(await countBoxesBefore(form), "폼보다 앞 상자 수").toBeLessThanOrEqual(1);
      expect(await roleOfInContext(inviteId, resultId)).toEqual({ ok: true, value: "guest" });
    });
  }
});

describe("초대를 만든 브라우저의 초대 화면", () => {
  it("TC-epic-20261104-023 만든 브라우저에서 초대 화면을 열면 보낼 링크 상자가 폼보다 앞이고 공유·복사 버튼이 그 안에 있으며 역할은 만든 사람이다", async () => {
    const { resultId, inviteId } = await seedInvite("ko");
    useCreatorBrowser(resultId);
    await assertCreatorBrowserHead(resultId);
    await assertInviteCopy();

    const document = await renderInvite("ko", inviteId, [resultId]);

    const boxes = allByKey(document, epicKey("06.send_link_box"));
    expect(boxes, "보낼 링크 상자").toHaveLength(1);
    const box = found(boxes[0], "06.send_link_box");
    const share = found(byKey(document, epicKey("06.send_link_share")), "06.send_link_share");
    const copy = found(byKey(document, epicKey("06.send_link_copy")), "06.send_link_copy");
    const form = found(byKey(document, epicKey("06.invite_form")), "06.invite_form");
    const title = found(byKey(document, epicKey("06.form_title")), "06.form_title");
    expect(follows(box, form), "보낼 링크 상자가 폼보다 앞").toBe(true);
    // 뒤따름 비트는 조상·자손도 참으로 읽히므로 두 요소가 서로를 품지 않는다는 것을 따로 본다.
    expect([box.contains(form), form.contains(box)], "상자와 폼이 서로를 품는다").toEqual([false, false]);
    expect([box.contains(share), box.contains(copy)], "공유·복사 버튼이 상자 안").toEqual([true, true]);
    expect(foldText(title.textContent)).toBe(INVITE_COPY.titleOwner);
    expect(await roleOfInContext(inviteId, resultId)).toEqual({ ok: true, value: "owner" });
  });

  it("TC-epic-20261104-023 소유 쿠키가 있으면 owner 를 내고 쿠키가 null 이거나 소유 확인이 던지면 던지지 않고 guest 를 낸다", async () => {
    const { resultId, inviteId } = await seedInvite("ko");
    useCreatorBrowser(resultId);
    const { getInviteRoleCheck } = await import("@/server/invite/invite-role");
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
    const creatorCheck = await import("@/server/result-view/creator-check");
    const cookieHeader = await readRequestCookieHeader();
    const roleWith = (header: string | null) => settle(() => getInviteRoleCheck().roleOf({ inviteId, inviterResultId: resultId }, header));

    const withCookie = await roleWith(cookieHeader);
    const withNullCookie = await roleWith(null);
    const failingCheck = { isCreator: async (): Promise<boolean> => { throw new Error("소유 확인 실패(시험 대역)"); } };
    const spy = vi.spyOn(creatorCheck, "getCreatorCheck").mockReturnValue(failingCheck as unknown as ReturnType<typeof creatorCheck.getCreatorCheck>);
    let whenCheckThrows;
    try {
      whenCheckThrows = await roleWith(cookieHeader);
    } finally {
      spy.mockRestore();
    }

    expect([withCookie, withNullCookie, whenCheckThrows]).toEqual([
      { ok: true, value: "owner" },
      { ok: true, value: "guest" },
      { ok: true, value: "guest" },
    ]);
  });
});

type PrivacyScreen = { label: string; nn: "02" | "06"; formKey: EpicKeyName; start?: string; invite: boolean };

const PRIVACY_SCREENS: readonly PrivacyScreen[] = [
  { label: "생년월일", nn: "02", formKey: "02.birth_form", invite: false },
  { label: "궁합으로 시작한 생년월일", nn: "02", formKey: "02.birth_form", start: "match", invite: false },
  { label: "받은 사람 초대", nn: "06", formKey: "06.invite_form", invite: true },
];

/** 처리방침 페이지 첫 제목(h1)이다. 스텁 위에서 로캘마다 렌더해 읽어 정한 값이다. */
const PRIVACY_TITLE: Record<"ko" | "en", string> = { ko: "개인정보처리방침", en: "Privacy Policy" };

/** 지금 처리방침 페이지의 주소 끝(`/legal/privacy`)이다. 운영 코드에 같은 이름의 상수가 없어 시험 상수로 둔다. */
const PRIVACY_POLICY_SLUG = "privacy";

describe("개인정보 요약과 안내 전문의 자리", () => {
  for (const locale of ["ko", "en"] as const) {
    for (const screen of PRIVACY_SCREENS) {
      it(`TC-epic-20261104-024 ${locale} ${screen.label} 화면은 개인정보 요약과 처리방침 링크가 첫 칸 앞이고 안내 전문이 제출 버튼 바로 앞이다`, async () => {
        let document: Document;
        if (screen.invite) {
          const { resultId, inviteId } = await seedInvite(locale);
          useOtherBrowser(resultId, "none");
          document = await renderInvite(locale, inviteId, []);
        } else {
          document = await renderBirth(locale, screen.start);
        }

        const summary = found(byKey(document, epicKey(`${screen.nn}.privacy_summary` as EpicKeyName)), `${screen.nn}.privacy_summary`);
        const link = found(byKey(document, epicKey(`${screen.nn}.privacy_policy_link` as EpicKeyName)), `${screen.nn}.privacy_policy_link`);
        const notice = found(byKey(document, epicKey(`${screen.nn}.privacy_notice` as EpicKeyName)), `${screen.nn}.privacy_notice`);
        const submit = found(byKey(document, epicKey(`${screen.nn}.submit_button` as EpicKeyName)), `${screen.nn}.submit_button`);
        const form = found(byKey(document, epicKey(screen.formKey)), screen.formKey);
        const firstInput = found(inputsOf(form)[0], "폼의 첫 입력 칸");
        expect(summary.contains(link), "처리방침 링크가 요약 안").toBe(true);
        expect(follows(summary, firstInput), "요약이 첫 입력 칸보다 앞").toBe(true);
        expect(nextElementAfter(notice), "안내 전문 바로 다음 요소").toBe(submit);
        expect(notice.nextElementSibling, "안내 전문의 nextElementSibling").toBe(submit);

        const { getFormPrivacyMessages, privacyPolicyHref } = await import("@/components/forms/PrivacySummary");
        const messages = getFormPrivacyMessages(locale);
        expect(foldText(summary.textContent)).toContain(messages.summary);
        expect(foldText(link.textContent)).toBe(messages.policyLink);
        if (locale === "ko") {
          const expected = screen.invite ? INVITE_COPY : BIRTH_COPY;
          expect(foldText(summary.textContent)).toContain(expected.privacySummary);
          expect(foldText(link.textContent)).toBe(expected.privacyLink);
        }
        const href = found(link.getAttribute("href"), "처리방침 링크 href");
        expect(href).toBe(privacyPolicyHref(locale));
        expect(href, "독립 계산한 처리방침 주소(운영 함수와 같은 식을 쓰지 않는다)").toBe(locale === "ko" ? `/legal/${PRIVACY_POLICY_SLUG}` : `/en/legal/${PRIVACY_POLICY_SLUG}`);
        expect(href).not.toContain("#");
        if (locale === "en") expect(href.startsWith("/en/")).toBe(true);

        const { privacyPageElement } = await import("@/components/legal/privacy-page-element");
        const policy = await renderStreamDocument(privacyPageElement(locale));
        opened.push(policy);
        expect(foldText(policy.document.body.textContent), "처리방침 페이지 글").not.toBe("");
        expect(foldText(policy.document.querySelector("h1")?.textContent)).toBe(PRIVACY_TITLE[locale]);
      });
    }
  }
});

describe("생년월일 화면의 칸 순서", () => {
  for (const locale of ["ko", "en"] as const) {
    for (const start of [undefined, "match"] as const) {
      it(`TC-epic-20261104-025 ${locale} ${start === undefined ? "생년월일" : "궁합으로 시작한 생년월일"} 화면은 첫 입력 칸이 생년월일이고 닉네임이 마지막이며 폼 자식이 정해진 순서다`, async () => {
        const document = await renderBirth(locale, start);

        const form = found(byKey(document, epicKey("02.birth_form")), "02.birth_form");
        expect(form.tagName, "02.birth_form 요소").toBe("FORM");
        const birthField = found(byKey(document, epicKey("02.birth_field")), "02.birth_field");
        const summary = found(byKey(document, epicKey("02.privacy_summary")), "02.privacy_summary");
        const notice = found(byKey(document, epicKey("02.privacy_notice")), "02.privacy_notice");
        const submit = found(byKey(document, epicKey("02.submit_button")), "02.submit_button");
        const inputs = inputsOf(form);
        const firstInput = found(inputs[0], "폼의 첫 입력 칸");
        const nickname = found(form.querySelector('[name="nickname"]'), "닉네임 칸");
        expect(birthField === firstInput || birthField.contains(firstInput), "생년월일 칸이 폼의 첫 입력 칸").toBe(true);
        expect(follows(birthField, nickname), "닉네임 칸이 생년월일 칸 뒤").toBe(true);
        expect(inputs[inputs.length - 1], "폼의 마지막 입력 칸").toBe(nickname);
        const order = [summary, birthField, notice, submit].map((element) => childIndexIn(form, element));
        expect(order.every((index) => index >= 0), "네 요소가 모두 폼의 자식 안").toBe(true);
        expect(order, "개인정보 요약, 생년월일 칸, 안내 전문, 제출 버튼 순").toEqual([...order].sort((a, b) => a - b));
        expect(new Set(order).size).toBe(4);
      });
    }
  }
});
