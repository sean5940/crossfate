// @vitest-environment jsdom

/**
 * 바뀌는 화면이 원천 커밋 골든의 글을 어디에 두는지 보는 TC 014·040 이다.
 * 스텁 위에서는 접힘 요소와 GA4 항목이 없어서 assertion 으로 실패해야 한다.
 * 040 은 GA4 절을 뺀 본문 비교만으로는 스텁에서 통과하므로 같은 `it` 안 뒤쪽에 `06.retention` 단언을 둔다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { privacyPageElement } from "@/components/legal/privacy-page-element";
import { refundPolicyPageElement } from "@/components/open-step/refund-policy-page";
import { formatRetention } from "@/components/legal/PrivacyGa4Section";
import { CHECKOUT_FOLDED_SENTENCES_KO } from "@/components/open-step/checkout-messages";
import { GA4_DATA_RETENTION_MONTHS } from "@/lib/analytics/settings";
import { publicPath } from "@/i18n/public-path";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { LEGAL_AGE_CLAUSE_EN, LEGAL_AGE_PHRASES } from "@/server/legal/age-clause";

import { assertCopyEqualsAdrConstants, RESTRICTION_SENTENCE } from "../../../integration_test/acceptance/epic-20261102/support/copy";
import { EPIC_KEYS, OTU_CONSENT_LABEL, OTU_DELIVERY_METHOD, OTU_ANYONE_OPENS_NOTICE, OTU_WITHDRAWAL_NOTICE, byKey } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { FIXTURE_SUBJECTS, found, restoreEnv, stubGlobalLaunchEnv } from "../global-launch/support/widget";
import { foldSpaces } from "./__golden__/golden-text";
import checkoutTextLuck from "./__golden__/checkout-text.luck-deep.ko.json";
import checkoutTextMatch from "./__golden__/checkout-text.match-deep.ko.json";
import legalPagesKo from "./__golden__/legal-pages.ko.json";
import privacyPageEn from "./__golden__/privacy-page.en.json";
import privacyPageKo from "./__golden__/privacy-page.ko.json";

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

const GOLDEN_SOURCE_COMMIT = "4acae5c3a7280a459a64a5fd249fd0052b2d341d";

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const TEXT_GOLDEN = { "luck-deep": checkoutTextLuck, "match-deep": checkoutTextMatch } as const;
const PRIVACY_GOLDEN = { ko: privacyPageKo, en: privacyPageEn } as const;

/** 접힌 영역을 걷어낸 글이다. `hidden`·`aria-hidden="true"`·닫힌 `details` 안은 화면에 안 보이므로 뺀다. */
function visibleText(root: HTMLElement): string {
  const copy = root.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[hidden], [aria-hidden="true"], details:not([open])').forEach((node) => node.remove());
  return foldSpaces(copy.textContent ?? "");
}

function isHidden(node: Element): boolean {
  return node.closest('[hidden], [aria-hidden="true"], details:not([open])') !== null;
}

const SERVICE_NAME = { ko: "교차운세", en: "Crossfate" } as const;

/**
 * 공통 틀(`data-frame-chrome`)을 뺀 `main` 사본이다. 골든을 뽑을 때 `main` 맨 앞에 있던 서비스 이름은 이제 틀의 머리에 있다(ADR-0078 2.7).
 * 틀의 머리에 그 이름이 실제로 있을 때만 옛 자리에 붙인다. 이름이 사라지면 골든과 어긋나 드러난다.
 */
function mainWithoutFrame(root: ParentNode, locale: "ko" | "en", what: string): HTMLElement {
  const name = SERVICE_NAME[locale];
  const inHeader = Array.from(root.querySelectorAll("header[data-frame-chrome] *")).some((node) => node.textContent?.trim() === name);
  const main = found(root.querySelector("main"), what).cloneNode(true) as HTMLElement;
  main.querySelectorAll("[data-frame-chrome]").forEach((node) => node.remove());
  if (inHeader) main.prepend(name);
  return main;
}

/** 나이 문장만 담은 소제목 줄이다(age-limit-off 테스트 계획 N절 상류 확인 3 의 (ㄷ)). */
const AGE_HEADING_LINES: readonly string[] = ["만 14세 미만 아동", "Children under 14"];

/**
 * age-limit-off 준비 줄: 골든과 지금 렌더 두 쪽에서 나이 문장을 같은 규칙으로 뺀다(테스트 계획 N절 상류 확인 3 둘째 선택지).
 * 문장 끝(. ? !) 뒤에서 나눈 조각 가운데 `LEGAL_AGE_PHRASES` 낱말을 담은 조각, 영어 `LEGAL_AGE_CLAUSE_EN` 과 같은 조각,
 * 나이 소제목 줄을 지운다. 요소가 공백 없이 붙은 글("…않습니다.만 14세…")도 나누려고 문장 끝 뒤 공백을 요구하지 않는다.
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

describe("TC-epic-20261102-014 안내 설명 문장의 자리", () => {
  for (const product of PRODUCTS) {
    it(`TC-epic-20261102-014 ${product}: 바뀌기 전 안내 설명 문장은 처음 렌더에서 안 보이고 접힘 안이나 환불 정책 페이지에 있다`, async () => {
      // 머리 단언: 골든이 원천 커밋 판이고 G 가 비어 있지 않으며 문구 상수가 ADR 상수와 같다.
      const golden = TEXT_GOLDEN[product];
      expect(golden.source_commit, `checkout-text.${product} 의 source_commit`).toBe(GOLDEN_SOURCE_COMMIT);
      expect(golden.guidance_sentences, "골든 안내 문장에 제한 사실 문장이 든다").toContain(RESTRICTION_SENTENCE);
      const guidance = golden.guidance_sentences.filter((sentence) => sentence !== RESTRICTION_SENTENCE);
      expect(guidance.length, "제한 사실 문장을 뺀 안내 문장 목록 G").toBeGreaterThan(0);
      await assertCopyEqualsAdrConstants(["fold"]);

      const screen = await mountElement(
        () => checkoutScreenElement({ product, subjectId: FIXTURE_SUBJECTS[product][0], locale: "ko", phase: "idle" }),
        "결제 화면",
      );

      // (가) 접힌 영역 밖의 글에 G 의 문장이 없다.
      const outside = visibleText(screen);
      for (const sentence of guidance) {
        expect(outside.includes(sentence), `접힘 밖 글에 있으면 안 되는 문장: ${sentence}`).toBe(false);
      }

      // (나) 접힘 본문 안이나 환불 정책 페이지 본문 안에 있다.
      const fold = found(byKey(screen, EPIC_KEYS["04.notice_fold"]), "04.notice_fold");
      const foldBody = foldSpaces(
        Array.from(fold.querySelectorAll("[hidden]"))
          .map((node) => node.textContent ?? "")
          .join(" "),
      );
      const refundLink = found(byKey(screen, EPIC_KEYS["04.refund_link"]), "04.refund_link");
      expect(refundLink.tagName, "04.refund_link 요소 종류").toBe("A");
      expect(isHidden(refundLink), "04.refund_link 가 숨어 있다").toBe(false);
      expect(refundLink.getAttribute("href"), "04.refund_link 의 href").toBe(publicPath("ko", "/legal/refund"));
      expect(refundLink.hasAttribute("target"), "04.refund_link 의 target").toBe(false);
      // 골든은 2026-10-23 판이 본문이고 예약된 개정이 없을 때 뽑았다. 무료 공개 개정 공지(2026-12-23) 전 날짜로 고정하고
      // 새 판 미리 보기 접힘을 걷어 그 판 본문만 견준다. 새 판의 화면은 apps/web/lib/__tests__/freeOpenTerms.test.ts 가 본다.
      vi.useFakeTimers({ toFake: ["Date"] });
      onTestFinished(() => void vi.useRealTimers());
      vi.setSystemTime(new Date("2026-12-01T12:00:00+09:00"));
      const refundPage = await mountElement(() => refundPolicyPageElement("ko"), "환불 정책 페이지");
      found(refundPage.querySelector("#upcoming-version"), "새 판 미리 보기 접힘").remove();
      const refundText = foldSpaces(mainWithoutFrame(refundPage, "ko", "환불 정책 main").textContent ?? "");
      expect(refundText, "환불 정책 페이지 본문").toBe(legalPagesKo.refund);
      for (const sentence of guidance) {
        expect(foldBody.includes(sentence) || refundText.includes(sentence), `접힘 본문이나 환불 정책에 있어야 하는 문장: ${sentence}`).toBe(true);
      }

      expect([...CHECKOUT_FOLDED_SENTENCES_KO], "CHECKOUT_FOLDED_SENTENCES_KO").toEqual(guidance);

      // 접힘 본문 안 세 요소는 이 차례이고 모두 숨어 있으며 토글은 숨어 있지 않다.
      const parts = [OTU_DELIVERY_METHOD, OTU_WITHDRAWAL_NOTICE, OTU_ANYONE_OPENS_NOTICE].map((key) => found(byKey(screen, key), key));
      for (const part of parts) expect(isHidden(part), `${part.getAttribute("data-ux-key")} 가 숨어 있다`).toBe(true);
      expect(((parts[0]?.compareDocumentPosition(parts[1] as Element) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0, "안내 요소 차례 1→2").toBe(true);
      expect(((parts[1]?.compareDocumentPosition(parts[2] as Element) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0, "안내 요소 차례 2→3").toBe(true);
      const toggle = found(byKey(screen, EPIC_KEYS["04.notice_toggle"]), "04.notice_toggle");
      expect(isHidden(toggle), "04.notice_toggle 이 숨어 있다").toBe(false);
      expect(found(byKey(screen, OTU_CONSENT_LABEL), "동의 칸 문구").textContent, "동의 칸 문구는 바뀌기 전과 같다").toBe(golden.consent_label);
      cleanup();
    });
  }
});

describe("TC-epic-20261102-040 처리방침의 GA4 항목 밖 본문", () => {
  for (const locale of ["ko", "en"] as const) {
    it(`TC-epic-20261102-040 ${locale}: GA4 절을 뺀 본문은 골든과 같고 보유 기간 글은 GA4 설정 상수에서 나온다`, async () => {
      // 머리 단언: 바뀐 판에서 뽑은 골든을 막고 문구 상수가 ADR 상수와 같다.
      const golden = { ...PRIVACY_GOLDEN[locale], main_text: withoutAgeSentences(PRIVACY_GOLDEN[locale].main_text, locale) };
      expect(golden.source_commit, `privacy-page.${locale} 의 source_commit`).toBe(GOLDEN_SOURCE_COMMIT);
      expect(golden.main_text.length, `privacy-page.${locale} 본문 길이`).toBeGreaterThan(0);
      expect(golden.main_text.includes("Google Analytics"), `privacy-page.${locale} 골든이 GA4 항목을 담는다`).toBe(false);
      await assertCopyEqualsAdrConstants(["privacy"]);

      // 골든은 2026-11-06 개정 적용 전 판에서 뽑았다. 실제 시각으로 그리면 적용일이 지난 뒤
      // 개정판(직장 그룹 조항)이 나와 GA4 절과 상관없는 차이로 실패하므로 적용 전 날짜로 고정한다.
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-11-05T12:00:00+09:00"));
      let page: Awaited<ReturnType<typeof mountElement>>;
      try {
        page = await mountElement(() => privacyPageElement(locale), `${locale} 처리방침`);
      } finally {
        vi.useRealTimers();
      }
      const main = mainWithoutFrame(page, locale, "main 요소");
      // 영어 골든은 예약된 개정이 없을 때 뽑았다. 2027년 1월 판의 미리 보기 접힘을 걷고 그 판 본문만 견준다.
      if (locale === "en") found(main.querySelector("#upcoming-version"), "새 판 미리 보기 접힘").remove();
      main.querySelectorAll(`[data-ux-key="${EPIC_KEYS["06.ga4_section"]}"]`).forEach((node) => node.remove());
      main.textContent = withoutAgeSentences(main.textContent ?? "", locale);
      expect(foldSpaces(main.textContent ?? ""), `${locale} GA4 절을 뺀 본문`).toBe(golden.main_text);

      const retention = found(byKey(page, EPIC_KEYS["06.retention"]), "06.retention");
      expect(GA4_DATA_RETENTION_MONTHS, "GA4_DATA_RETENTION_MONTHS").toBe(14);
      const expected = formatRetention(locale);
      expect(expected.length, "formatRetention 결과 길이").toBeGreaterThan(0);
      expect(foldSpaces(retention.textContent ?? ""), "06.retention 텍스트").toContain(expected);
      expect(expected, "formatRetention 에 14").toContain("14");
      const custom = formatRetention(locale, 3);
      expect(custom, "formatRetention(3) 에 3").toContain("3");
      expect(custom, "formatRetention(3) 에 14 가 없다").not.toContain("14");
    });
  }
});
