// @vitest-environment jsdom

/**
 * 바뀌기 전과 같아야 하는 동작을 원천 커밋 골든과 견주는 TC 018·019·020 이다 (baseline: green).
 * 이 에픽의 새 심볼과 `support/shared.ts` 는 import 하지 않는다. 스텁 위에서도 통과해야 하기 때문이다.
 * 결제 흐름 기록은 `__golden__/extract-flow.extract.tsx` 와 같은 진입점·대역 구성으로 뜬다.
 * 골든 'paid' 경우의 결제 영역 글에 실패 문구가 들어 있는 것은 원천 커밋에서 그렇게 기록된 값이라 그대로 견준다.
 * 실패 문구는 2026-12-29 에 「카드가 안 됐으면 다른 회사 카드로 해 보세요.」 를 더해 골든 네 곳에도 같은 문장을 넣었다.
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import { checkoutFlowScreenElement } from "@/components/global-launch/__tests__/sale-screens";
import type { PaymentWindowOpener, PaymentWindowResult } from "@/components/global-launch/payment-window";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { refundPolicyPageElement, termsPageElement } from "@/components/open-step/refund-policy-page";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { LEGAL_AGE_CLAUSE_EN, LEGAL_AGE_PHRASES } from "@/server/legal/age-clause";

import { installBrowserStubs, mountElement, payButtonOf, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { FIXTURE_SUBJECTS, GL_KEYS, OTU_KEYS, byKey, checkConsent, found, restoreEnv, stubGlobalLaunchEnv } from "../global-launch/support/widget";
import checkoutFlowLuck from "./__golden__/checkout-flow.luck-deep.ko.json";
import checkoutFlowMatch from "./__golden__/checkout-flow.match-deep.ko.json";
import checkoutTextLuck from "./__golden__/checkout-text.luck-deep.ko.json";
import checkoutTextMatch from "./__golden__/checkout-text.match-deep.ko.json";
import { foldSpaces, normalizePaymentIds } from "./__golden__/golden-text";
import legalPagesEn from "./__golden__/legal-pages.en.json";
import legalPagesKo from "./__golden__/legal-pages.ko.json";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});
afterEach(removeBrowserStubs);
afterEach(restoreEnv);

/** 이 에픽 epic root 가 갈라진 main 커밋이다. 골든 머리 `source_commit` 이 이 값이어야 한다. */
const GOLDEN_SOURCE_COMMIT = "4acae5c3a7280a459a64a5fd249fd0052b2d341d";

/** 제한 사실 문장이다. 안내 설명 문장 목록 G 에서 빼는 한 문장이다. */
const RESTRICTION_SENTENCE = "열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.";

const CONSENT_LABEL_KEY = "ux.open_to_unlock.04.consent_label";

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

const TEXT_GOLDEN = { "luck-deep": checkoutTextLuck, "match-deep": checkoutTextMatch } as const;
const FLOW_GOLDEN = { "luck-deep": checkoutFlowLuck, "match-deep": checkoutFlowMatch } as const;
const LEGAL_GOLDEN = { ko: legalPagesKo, en: legalPagesEn } as const;

/** 거짓 통과 막기: 골든이 원천 커밋 판이고 G(제한 사실 문장을 뺀 안내 문장 목록)가 비어 있지 않다. */
function assertHeadGolden(product: PremiumProduct): void {
  const text = TEXT_GOLDEN[product];
  expect(text.source_commit, `checkout-text.${product} 의 source_commit`).toBe(GOLDEN_SOURCE_COMMIT);
  expect(FLOW_GOLDEN[product].source_commit, `checkout-flow.${product} 의 source_commit`).toBe(GOLDEN_SOURCE_COMMIT);
  const guidance = text.guidance_sentences.filter((sentence) => sentence !== RESTRICTION_SENTENCE);
  expect(guidance.length, `checkout-text.${product} 에서 제한 사실 문장을 뺀 안내 문장 수`).toBeGreaterThan(0);
  expect(text.guidance_sentences, "골든 안내 문장에 제한 사실 문장이 든다").toContain(RESTRICTION_SENTENCE);
  expect(text.consent_label.length, `checkout-text.${product} 의 consent_label`).toBeGreaterThan(0);
}

function textOfKey(root: ParentNode, key: string): Element {
  return found(root.querySelector(`[data-ux-key="${key}"]`), key);
}

/**
 * 골든은 2026-10-23 판이 본문이고 예약된 개정이 없을 때 뽑았다. 그 뒤 무료 공개 개정 판이 예약돼 7일 전부터 공지가 뜨고
 * 적용일부터 새 판이 본문이 된다. 공지 전 날짜로 고정하고 새 판 미리 보기 접힘을 걷어 2026-10-23 판 본문만 견준다.
 * 새 판의 화면은 apps/web/lib/__tests__/freeOpenTerms.test.ts 가 본다.
 */
const PAID_EDITION_IN_FORCE_AT = "2026-12-01T12:00:00+09:00";

function removeUpcomingPreview(root: ParentNode): void {
  found(root.querySelector("#upcoming-version"), "새 판 미리 보기 접힘").remove();
}

const SERVICE_NAME = { ko: "교차운세", en: "Crossfate" } as const;

/**
 * 공통 틀(`data-frame-chrome`)을 뺀 `main` 글이다. 골든을 뽑을 때 `main` 맨 앞에 있던 서비스 이름은 이제 틀의 머리에 있다(ADR-0078 2.7).
 * 틀의 머리에 그 이름이 실제로 있을 때만 옛 자리에 붙인다. 이름이 사라지면 골든과 어긋나 드러난다.
 */
function mainText(root: ParentNode, locale: "ko" | "en"): string {
  const name = SERVICE_NAME[locale];
  const inHeader = Array.from(root.querySelectorAll("header[data-frame-chrome] *")).some((node) => node.textContent?.trim() === name);
  const main = found(root.querySelector("main"), "main 요소").cloneNode(true) as HTMLElement;
  main.querySelectorAll("[data-frame-chrome]").forEach((node) => node.remove());
  return foldSpaces((inHeader ? name : "") + (main.textContent ?? ""));
}

/** 나이 문장만 담은 소제목 줄이다(age-limit-off 테스트 계획 N절 상류 확인 3 의 (ㄷ)). */
const AGE_HEADING_LINES: readonly string[] = ["만 14세 미만 아동", "Children under 14"];

/**
 * age-limit-off 준비 줄: 골든과 지금 렌더 두 쪽에서 나이 문장을 같은 규칙으로 뺀다(테스트 계획 N절 상류 확인 3 둘째 선택지).
 * 문장 끝(. ? !) 뒤에서 나눈 조각 가운데 `LEGAL_AGE_PHRASES` 낱말을 담은 조각, 영어 `LEGAL_AGE_CLAUSE_EN` 과 같은 조각,
 * 나이 소제목 줄을 지운다. 요소가 공백 없이 붙은 글("…주세요.만 14세…")도 나누려고 문장 끝 뒤 공백을 요구하지 않는다.
 * 소제목이 붙어 한 조각이 된 영어 나이 문장도 지우려고 `LEGAL_AGE_CLAUSE_EN` 을 담은 조각을 지운다.
 * 조항 번호만 담은 조각(「3.」)도 지운다. 나이 조항을 조항째 지우면 뒤 번호가 하나씩 당겨지기 때문이다(ADR-0036 2.5).
 * 지운 조각이 없으면 공백만 접은 원래 글과 같다.
 */
function withoutAgeSentences(text: string, locale: "ko" | "en"): string {
  const forbidden: readonly string[] = LEGAL_AGE_PHRASES[locale].forbidden;
  const kept = foldSpaces(text)
    .split(/(?<=[.!?])/)
    .filter((piece) => {
      const sentence = piece.trim();
      if (forbidden.some((phrase) => sentence.includes(phrase))) return false;
      if (locale === "en" && sentence.includes(LEGAL_AGE_CLAUSE_EN)) return false;
      if (/^\d+\.$/.test(sentence)) return false;
      return !AGE_HEADING_LINES.includes(sentence);
    });
  return foldSpaces(kept.join(""));
}

describe("TC-epic-20261102-018 동의 칸 문구와 약관·환불 정책 본문", () => {
  it("TC-epic-20261102-018 상품마다 동의 칸 문구가 골든의 consent_label 과 글자 그대로 같다", async () => {
    for (const product of PRODUCTS) {
      assertHeadGolden(product);
      const root = await mountElement(
        () => checkoutScreenElement({ product, subjectId: FIXTURE_SUBJECTS[product][0], locale: "ko", phase: "idle" }),
        "결제 화면",
      );
      expect(foldSpaces(textOfKey(root, CONSENT_LABEL_KEY).textContent ?? ""), `${product} 동의 칸 문구`).toBe(TEXT_GOLDEN[product].consent_label);
      cleanup();
    }
  });

  it("TC-epic-20261102-018 로케일 ko·en 마다 이용약관과 환불 정책 본문이 골든과 글자 그대로 같다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(PAID_EDITION_IN_FORCE_AT));
    onTestFinished(() => void vi.useRealTimers());
    for (const locale of ["ko", "en"] as const) {
      const golden = { ...LEGAL_GOLDEN[locale], terms: withoutAgeSentences(LEGAL_GOLDEN[locale].terms, locale) };
      expect(golden.source_commit, `legal-pages.${locale} 의 source_commit`).toBe(GOLDEN_SOURCE_COMMIT);
      expect(golden.terms.length, `legal-pages.${locale} 이용약관 골든 길이`).toBeGreaterThan(0);
      expect(golden.refund.length, `legal-pages.${locale} 환불 정책 골든 길이`).toBeGreaterThan(0);

      const terms = await mountElement(() => termsPageElement(locale), `${locale} 이용약관`);
      removeUpcomingPreview(terms);
      expect(withoutAgeSentences(mainText(terms, locale), locale),`${locale} 이용약관 본문`).toBe(golden.terms);
      cleanup();
      const refund = await mountElement(() => refundPolicyPageElement(locale), `${locale} 환불 정책`);
      removeUpcomingPreview(refund);
      expect(mainText(refund, locale),`${locale} 환불 정책 본문`).toBe(golden.refund);
      cleanup();
    }
  });
});

interface RecordingOpener extends PaymentWindowOpener {
  calls: unknown[];
}

/** 첫 호출은 `first`, 그다음 호출은 성공으로 닫히는 결제창 대역이다. */
function openerResolving(first: PaymentWindowResult): RecordingOpener {
  const calls: unknown[] = [];
  return {
    calls,
    open: async (params) => {
      calls.push(params);
      return calls.length === 1 ? first : { kind: "paid", paymentId: "pay-test-opened" };
    },
  };
}

/** 확인 칸 라벨부터 결제 버튼과 그 뒤 형제까지의 글이다. */
function payAreaText(root: ParentNode): string {
  const label = textOfKey(root, CONSENT_LABEL_KEY);
  const button = payButtonOf(root);
  const range = document.createRange();
  range.setStartBefore(label);
  range.setEndAfter(button.parentElement?.lastChild ?? button);
  return foldSpaces(range.toString());
}

interface FlowRun {
  root: HTMLElement;
  store: ReturnType<typeof createMemoryPurchaseStore>;
  opener: RecordingOpener;
  startCalls: { count: number };
}

async function mountFlow(product: PremiumProduct, first: PaymentWindowResult): Promise<FlowRun> {
  const store = createMemoryPurchaseStore([]);
  const opener = openerResolving(first);
  const startCalls = { count: 0 };
  const root = await mountElement(
    () =>
      checkoutFlowScreenElement({
        product,
        subjectId: FIXTURE_SUBJECTS[product][0],
        locale: "ko",
        renderCountry: "KR",
        store,
        opener,
        startCalls,
      }),
    "결제 화면",
  );
  return { root, store, opener, startCalls };
}

function consentChecked(root: ParentNode): boolean {
  return (textOfKey(root, OTU_KEYS.consentCheckbox) as HTMLInputElement).checked;
}

function snapshot(run: FlowRun) {
  const button = payButtonOf(run.root);
  return {
    start_calls: run.startCalls.count,
    opener_calls: run.opener.calls.length,
    store_count: run.store.all().length,
    consent_valid: consentChecked(run.root),
    pay_area_text: payAreaText(run.root),
    pay_disabled: button.disabled,
    pay_aria_busy: button.getAttribute("aria-busy"),
  };
}

/** 열린 결제창에 넘어간 인자다. 결제 아이디는 카운터 값을 지운다. */
function openerArgs(run: FlowRun): unknown {
  return JSON.parse(normalizePaymentIds(JSON.stringify(run.opener.calls)));
}

async function settleTicks(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 100));
}

describe("TC-epic-20261102-019 동의 칸 비움과 채움", () => {
  for (const product of PRODUCTS) {
    it(`TC-epic-20261102-019 ${product}: 동의 칸을 비우면 결제창이 안 열리고 채우면 골든과 같은 결제 요청이 1건 나간다`, async () => {
      assertHeadGolden(product);
      const golden = FLOW_GOLDEN[product];
      expect(golden.empty.opener_calls, "골든 빈 경우의 결제창 호출 수").toBe(0);
      expect(golden.paid.opener_calls, "골든 성공 경우의 결제창 호출 수").toBe(1);

      const emptyRun = await mountFlow(product, { kind: "paid", paymentId: "pay-test-opened" });
      fireEvent.click(payButtonOf(emptyRun.root));
      await settleTicks();
      expect(snapshot(emptyRun), "동의 칸을 비운 채 누른 뒤 기록").toEqual(golden.empty);
      cleanup();

      const paidRun = await mountFlow(product, { kind: "paid", paymentId: "pay-test-opened" });
      checkConsent(paidRun.root);
      const consentCheckedAtPay = consentChecked(paidRun.root);
      fireEvent.click(payButtonOf(paidRun.root));
      await waitFor(() => expect(paidRun.opener.calls).toHaveLength(1));
      await settleTicks();
      const record = found(paidRun.store.all()[0], "구매 기록");
      const paid = {
        ...snapshot(paidRun),
        opener_args: openerArgs(paidRun),
        purchase: {
          product: record.product,
          amount: record.amount,
          subject_id: record.subjectId,
          consent_checked: consentCheckedAtPay,
        },
      };
      expect(paid, "동의 칸을 채우고 누른 뒤 기록").toEqual(golden.paid);
    });
  }
});

describe("TC-epic-20261102-020 결제 실패와 다시 누르기", () => {
  for (const product of PRODUCTS) {
    it(`TC-epic-20261102-020 ${product}: 결제가 실패하면 골든과 같은 실패 표시가 보이고 다시 눌러 결제할 수 있다`, async () => {
      assertHeadGolden(product);
      const golden = FLOW_GOLDEN[product];
      expect(golden.failed.pay_error_role, "골든 실패 표시의 role").toBe("alert");

      const run = await mountFlow(product, { kind: "failed", code: "TEST_FAIL" });
      checkConsent(run.root);
      fireEvent.click(payButtonOf(run.root));
      await waitFor(() => expect(byKey(run.root, GL_KEYS["04.pay_error"])).not.toBeNull());
      await settleTicks();
      const errorNode = textOfKey(run.root, GL_KEYS["04.pay_error"]);
      const button = payButtonOf(run.root);
      expect(
        errorNode.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_PRECEDING,
        "실패 표시가 결제 버튼 뒤에 있다",
      ).toBeGreaterThan(0);
      const failedShot = snapshot(run);
      const payErrorRole = errorNode.getAttribute("role");
      expect(button.disabled, "실패 뒤 결제 버튼 disabled").toBe(false);

      fireEvent.click(payButtonOf(run.root));
      await waitFor(() => expect(run.opener.calls).toHaveLength(2));
      expect(byKey(run.root, GL_KEYS["04.pay_error"]), "다시 누른 뒤 실패 표시가 사라진다").toBeNull();
      expect({ ...failedShot, pay_error_role: payErrorRole, reopen_opener_calls: run.opener.calls.length }, "실패 경우 기록").toEqual(golden.failed);
    });
  }
});
