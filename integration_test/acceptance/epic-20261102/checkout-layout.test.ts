// @vitest-environment node
/**
 * 결제 화면 배치 인수 테스트다. TC-epic-20261102-013·017 을 본다.
 *
 * 머리 단언: 각 시험 첫 줄이 `assertHead()` 를 불러 영어가 켜졌는지와 문구 상수(`support/copy.ts`)가 ADR 상수와 같은지,
 * 결제 화면이 있는 로케일 목록(`isPaidSaleOpen`)이 `ko` 를 담는지 본다.
 * 컨트롤은 결제 버튼(`OTU_PAY_BUTTON`)이 렌더마다 하나 있다는 것이다. 화면이 비어 거짓 통과하는 일을 막는다.
 * 제한 사실 문장의 글자 비교는 한국어 화면에서만 한다. 상수가 한국어 문장이기 때문이다.
 * 바뀌기 전 청약철회 안내 W 는 골든 `checkout-text.<product>.ko.json` 에서 읽는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import {
  CHECKOUT_RESTRICTION_SENTENCE_KO,
  OPEN_STEP_CHECKOUT_MESSAGES_KO,
  splitWithdrawalNotice,
} from "@/components/open-step/checkout-messages";
import { isGlobalLaunchEnabled, isLocaleEnabled } from "@/i18n/config";
import { isPaidSaleOpen } from "@/server/paid-sale/paid-sale-gate";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { FIXTURE_SUBJECTS } from "../open-to-unlock/support/fixtures";
import { found, settle } from "../open-to-unlock/support/assert-helpers";
import goldenLuck from "../../../test/acceptance/epic-20261102/__golden__/checkout-text.luck-deep.ko.json";
import goldenMatch from "../../../test/acceptance/epic-20261102/__golden__/checkout-text.match-deep.ko.json";
import { restoreEnv, stubEnglishEnv } from "./support/context-parts";
import { RESTRICTION_SENTENCE, assertCopyEqualsAdrConstants } from "./support/copy";
import {
  OTU_CONSENT_CHECKBOX,
  OTU_CONSENT_LABEL,
  OTU_PAY_BUTTON,
  OTU_WITHDRAWAL_NOTICE,
  PAY_ERROR,
  PAY_PROGRESS,
  allByKey,
  byKey,
  epicKey,
} from "./support/keys";
import { follows, isInFoldedArea, renderStreamDocument, textOfKey, type StreamDocument } from "./support/tc-helpers";

process.env.TZ = "UTC";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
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
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));

vi.setConfig({ testTimeout: 120_000 });

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const GOLDEN = { "luck-deep": goldenLuck, "match-deep": goldenMatch } as const;
const PHASES = ["idle", "pending", "failed"] as const;

const opened: StreamDocument[] = [];

beforeEach(() => stubEnglishEnv());
afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  restoreEnv();
});

/** 결제 화면이 있는 로케일이다. 한국어를 담는지 단언한다. */
function paidLocales(): string[] {
  const locales = ["ko", "en"].filter((locale) => isPaidSaleOpen(locale, isGlobalLaunchEnabled()));
  expect(locales, "결제 화면이 있는 로케일").toContain("ko");
  return locales;
}

async function assertHead(): Promise<string[]> {
  expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
  await assertCopyEqualsAdrConstants(["fold"]);
  return paidLocales();
}

async function renderCheckout(what: string, input: Parameters<typeof checkoutScreenElement>[0]): Promise<Document> {
  const rendered = await settle(() => renderStreamDocument(checkoutScreenElement(input)));
  expect(rendered.ok, `${what} 렌더가 던지지 않아야 한다`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  expect(allByKey(rendered.value.document, OTU_PAY_BUTTON), `${what} 컨트롤: 결제 버튼`).toHaveLength(1);
  return rendered.value.document;
}

describe("결제 화면 배치", () => {
  it("TC-epic-20261102-013 결제 화면의 제한 사실 문장과 동의 칸이 결제 버튼 바로 앞 접힘 밖에 있다", async () => {
    const locales = await assertHead();

    for (const locale of locales) {
      for (const product of PRODUCTS) {
        for (const phase of PHASES) {
          const what = `${locale} ${product} ${phase}`;
          const document = await renderCheckout(what, { product, subjectId: FIXTURE_SUBJECTS[product][0], locale, phase });

          const sentenceKey = epicKey("04.restriction_sentence");
          const parts = {
            sentence: allByKey(document, sentenceKey),
            label: allByKey(document, OTU_CONSENT_LABEL),
            checkbox: allByKey(document, OTU_CONSENT_CHECKBOX),
            pay: allByKey(document, OTU_PAY_BUTTON),
          };
          for (const [name, elements] of Object.entries(parts)) expect(elements, `${what} ${name} 수`).toHaveLength(1);
          const sentence = found(parts.sentence[0], `${what} 제한 사실 문장`);
          const label = found(parts.label[0], `${what} 동의 칸 문구`);
          const checkbox = found(parts.checkbox[0], `${what} 동의 칸`);
          const pay = found(parts.pay[0], `${what} 결제 버튼`);
          const fold = byKey(document, epicKey("04.notice_fold"));

          for (const [name, element] of Object.entries({ sentence, label, checkbox, pay })) {
            expect(isInFoldedArea(element), `${what} ${name} 는 접힌 영역 밖`).toBe(false);
            expect(fold?.contains(element) ?? false, `${what} ${name} 는 04.notice_fold 의 자손이 아니다`).toBe(false);
          }
          expect(pay.previousElementSibling, `${what} 결제 버튼 바로 앞`).toBe(label);
          expect(label.previousElementSibling, `${what} 동의 문구 바로 앞`).toBe(sentence);
          expect(label.contains(checkbox), `${what} 동의 칸은 문구 안`).toBe(true);
          if (locale === "ko") expect(textOfKey(document, sentenceKey)).toBe(RESTRICTION_SENTENCE);

          if (phase === "pending") {
            const progress = found(byKey(document, PAY_PROGRESS), `${what} 진행 표시`);
            expect(pay.contains(progress), `${what} 진행 표시는 결제 버튼 안`).toBe(true);
          }
          if (phase === "failed") {
            const error = found(byKey(document, PAY_ERROR), `${what} 실패 표시`);
            expect(pay.contains(error), `${what} 실패 표시는 결제 버튼 밖`).toBe(false);
            expect(follows(pay, error), `${what} 실패 표시는 결제 버튼 뒤`).toBe(true);
          }

          const foldElement = found(fold, `${what} 04.notice_fold`);
          const refund = found(byKey(document, epicKey("04.refund_link")), `${what} 04.refund_link`);
          expect(follows(foldElement, sentence), `${what} 접힘이 제한 사실 문장보다 앞`).toBe(true);
          expect(follows(refund, sentence), `${what} 환불 링크가 제한 사실 문장보다 앞`).toBe(true);
        }
      }
    }
  });

  it("TC-epic-20261102-017 제한 사실 문장은 지금 청약철회 안내의 둘째 문장 그대로이고 두 요소를 이으면 지금 글과 같다", async () => {
    await assertHead();
    const original = OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice;

    expect(original, "골든 luck-deep 청약철회 안내").toBe(GOLDEN["luck-deep"].withdrawal_notice);
    expect(original, "골든 match-deep 청약철회 안내").toBe(GOLDEN["match-deep"].withdrawal_notice);
    const split = splitWithdrawalNotice(original);
    expect(split.restriction).toBe(RESTRICTION_SENTENCE);
    expect(split.restriction).toBe(CHECKOUT_RESTRICTION_SENTENCE_KO);
    expect(`${split.beforeOpen} ${split.restriction}`).toBe(original);
    expect(() => splitWithdrawalNotice("마침표가 없는 한 문장")).toThrow();
  });

  it("TC-epic-20261102-017 결제 화면에서 제한 사실 문장 요소와 청약철회 안내 요소가 나뉜 글을 그대로 보인다", async () => {
    const locales = await assertHead();
    const { beforeOpen } = splitWithdrawalNotice(OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice);

    for (const locale of locales) {
      for (const product of PRODUCTS) {
        const what = `${locale} ${product}`;
        const document = await renderCheckout(what, { product, subjectId: FIXTURE_SUBJECTS[product][0], locale, phase: "idle" });
        expect(byKey(document, epicKey("04.restriction_sentence")), `${what} 제한 사실 문장`).not.toBeNull();
        if (locale !== "ko") continue;
        expect(textOfKey(document, epicKey("04.restriction_sentence"))).toBe(RESTRICTION_SENTENCE);
        expect(textOfKey(document, OTU_WITHDRAWAL_NOTICE)).toBe(beforeOpen);
      }
    }
  });
});
