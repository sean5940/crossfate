// @vitest-environment node
/**
 * 공통 영어 약관 인수 테스트다. TC-global-launch-027·028·029 를 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `hangulCount('Life 원 Flow')` 가 1 인지,
 * 이 에픽 Key 문자열이 레지스트리와 같은지, 027·029 가 기대값으로 쓰는 공통 영어 약관 상수가 화면 명세 3절과 글자 그대로 같은지 본다.
 * 결제 통화 그대로 환불 문장(`refundSameCurrency`)은 머리 단언에서 빼고 029 본문에서 견준다. 027·028 이 그 문장에 묶이지 않게 하려는 것이다.
 * 028 의 결제 화면 고지는 렌더한 화면을 `SPEC_EN` 과 바로 견주므로 머리에서 결제 화면 문구 상수를 따로 보지 않는다.
 * 이 파일은 결제창 요소를 세지 않아 `payButtonCount` 는 부르지 않는다.
 * 약관 JSON(`GLOBAL.en.json`·`global-en-clauses.json`)은 구현 task 가 만들기 전이라 없다. 읽기를 `settle` 로 감싸 assertion 으로 실패하게 한다.
 */

import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";

import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import { hangulCount, localePageElement, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import { REFUND_POLICY_SLUG, TERMS_SLUG } from "@/components/open-step/refund-policy-page";
import { COMMON_ENGLISH_LEGAL_EDITION, legalHref, pickLegalEdition } from "@/i18n/legal/editions";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import { collapse, keysInOrder, linksContaining, hrefOfKey, readArea, textOfKey } from "./support/b9-12-dom";
import { GL_KEYS, expectHeads, SPEC_EN } from "./support/keys";
import { innerHtmlOfKey, renderHtml } from "./support/render";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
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
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));

vi.setConfig({ testTimeout: 120_000 });

afterEach(restoreEnv);
afterEach(() => expectHeads({ hangulCount, keys: true, specEn: "legal" }));

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const HANGUL = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;

const OTU_CLAUSE_OPEN_START = "ux.open_to_unlock.03.clause_open_start";
const OTU_CLAUSE_REFUND_WINDOW = "ux.open_to_unlock.03.clause_refund_window";
const OTU_CLAUSE_TOC_PREVIEW = "ux.open_to_unlock.03.clause_toc_preview";

/** 약관 JSON 을 읽는다. 없거나 깨졌으면 `{ ok: false }` 다. */
function readLegalJson(fileName: string) {
  return settle(async () => JSON.parse(await readFile(resolve(REPO_ROOT, "apps/web/i18n/legal", fileName), "utf8")) as unknown);
}

/** JSON 안 모든 문자열이다. */
function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(allStrings);
  return [];
}

function firstHangulPiece(text: string): string {
  return text.match(/\S*[ㄱ-ㅎㅏ-ㅣ가-힣]\S*/)?.[0] ?? "";
}

describe("TC-global-launch-027 en 약관 세 페이지", () => {
  const COUNTRIES = ["US", "SG", "JP", "KR"] as const;
  const PAGES = ["terms", "privacy", "refund"] as const;

  it("TC-global-launch-027 en 약관 세 페이지는 US·SG·JP·KR 에서 같은 본문이고 한글이 없으며 공통 영어판 JSON 에도 한글이 없다", async () => {
    for (const page of PAGES) {
      const bodies: string[] = [];
      for (const country of COUNTRIES) {
        const rendered = await renderHtml(() => localePageElement({ page, locale: "en", country }));
        expect(rendered.ok, `${page} ${country} 렌더 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
        const html = rendered.ok ? rendered.value : "";
        bodies.push(found(innerHtmlOfKey(html, GL_KEYS["05.legal_body"]), `${page} ${country} 약관 본문`));
        const text = found(
          readArea(html, GL_KEYS["05.legal_body"], (body) => visibleText(body)),
          `${page} ${country} 약관 본문 글`,
        );
        expect(hangulCount(text), `${page} ${country} 한글 글자 수, 첫 조각: ${firstHangulPiece(text)}`).toBe(0);
      }
      expect(new Set(bodies).size, `${page} 네 나라 본문이 글자 그대로 같다`).toBe(1);
    }

    for (const country of [...COUNTRIES, null, "DE"]) {
      expect(pickLegalEdition({ locale: "en", country }), `pickLegalEdition en ${country}`).toBe("GLOBAL.en");
    }
    expect(COMMON_ENGLISH_LEGAL_EDITION, "COMMON_ENGLISH_LEGAL_EDITION").toBe("GLOBAL.en");

    const json = await readLegalJson("GLOBAL.en.json");
    expect(json.ok, `GLOBAL.en.json 읽기 ${json.ok ? "" : describeError(json.error)}`).toBe(true);
    const withHangul = (json.ok ? allStrings(json.value) : []).filter((text) => HANGUL.test(text));
    expect(withHangul.length, `GLOBAL.en.json 에서 한글이 든 문자열: ${withHangul.slice(0, 2).join(" | ")}`).toBe(0);
  });
});

describe("TC-global-launch-028 en 결제 화면의 고지와 약관 링크", () => {
  const SCREENS = [
    { country: "US", page: "checkout_luck" },
    { country: "US", page: "checkout_match" },
    { country: "KR", page: "checkout_luck" },
    { country: "KR", page: "checkout_match" },
  ] as const;

  const NOTICES = [
    ["consent_label", SPEC_EN.openStepCheckout.consentLabel],
    ["withdrawal_notice", SPEC_EN.openStepCheckout.withdrawalNotice],
    ["anyone_opens_notice", SPEC_EN.openStepCheckout.anyoneOpensNotice],
    ["delivery_method", SPEC_EN.openStepCheckout.deliveryMethod],
    ["pay_button", SPEC_EN.openStepCheckout.payButton],
  ] as const;

  it("TC-global-launch-028 en 결제 화면 네 개는 고지 다섯 요소가 영어 문구이고 약관·환불 링크가 /en/legal 로 간다", async () => {
    for (const { country, page } of SCREENS) {
      const what = `${country} ${page}`;
      const rendered = await renderHtml(() => localePageElement({ page, locale: "en", country, params: { id: "en-subject" } }));
      expect(rendered.ok, `${what} 렌더 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
      const html = rendered.ok ? rendered.value : "";

      const keys = keysInOrder(html);
      expect(keys, `${what} 결제 확인 칸 Key`).toContain("ux.open_to_unlock.04.consent_checkbox");
      for (const [element, expected] of NOTICES) {
        const key = `ux.open_to_unlock.04.${element}`;
        expect(keys, `${what} ${element} Key`).toContain(key);
        const text = found(textOfKey(html, key), `${what} ${element} 글`);
        expect(text, `${what} ${element} 글`).toBe(collapse(expected));
        const visible = found(
          readArea(html, key, (element) => visibleText(element)),
          `${what} ${element}`,
        );
        expect(hangulCount(visible), `${what} ${element} 한글 글자 수`).toBe(0);
      }

      const termsHref = found(hrefOfKey(html, GL_KEYS["04.terms_link"]), `${what} 약관 링크`);
      const refundHref = found(hrefOfKey(html, GL_KEYS["04.refund_link"]), `${what} 환불 링크`);
      expect(termsHref, `${what} 약관 링크 주소`).toBe(legalHref("en", TERMS_SLUG));
      expect(refundHref, `${what} 환불 링크 주소`).toBe(legalHref("en", REFUND_POLICY_SLUG));
      expect(termsHref.startsWith("/en/legal/"), `${what} 약관 링크가 /en/legal/ 로 시작 ${termsHref}`).toBe(true);
      expect(refundHref.startsWith("/en/legal/"), `${what} 환불 링크가 /en/legal/ 로 시작 ${refundHref}`).toBe(true);

      const legalLinks = linksContaining(html, "/legal/");
      expect(legalLinks.length, `${what} 약관 링크 수`).toBeGreaterThan(0);
      const stray = legalLinks.filter((href) => !href.startsWith("/en/legal/"));
      expect(stray, `${what} 에서 /en/legal/ 이 아닌 약관 링크`).toEqual([]);
    }
  });
});

describe("TC-global-launch-029 en 환불 정책 문장", () => {
  it("TC-global-launch-029 en 환불 정책은 열어보기 시작·환불 기간·결제 통화 그대로 환불 문장을 영어로 담고 문서 순서가 맞다", async () => {
    const clauses = await readLegalJson("global-en-clauses.json");
    expect(clauses.ok, `global-en-clauses.json 읽기 ${clauses.ok ? "" : describeError(clauses.error)}`).toBe(true);
    expect(clauses.ok ? clauses.value : null, "global-en-clauses.json 이 공통 영어 약관 문구와 같다").toStrictEqual(COMMON_ENGLISH_LEGAL_MESSAGES);
    expect(COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency, "공통 영어 약관의 결제 통화 그대로 환불 문장이 화면 명세 3절과 같다").toBe(
      SPEC_EN.legal.refundSameCurrency,
    );

    // 열어보기 절은 2026-10-23 판이 본문일 때만 따로 붙는다. 2026-12-30 부터는 무료 공개 개정 판이 본문이라 그 전 날짜로 고정한다.
    // 새 판이 같은 기준을 담는지는 apps/web/lib/__tests__/freeOpenTerms.test.ts 가 본다.
    vi.useFakeTimers({ toFake: ["Date"] });
    onTestFinished(() => void vi.useRealTimers());
    vi.setSystemTime(new Date("2026-12-01T12:00:00+09:00"));
    const rendered = await renderHtml(() => localePageElement({ page: "refund", locale: "en", country: "US" }));
    expect(rendered.ok, `환불 정책 렌더 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
    const html = rendered.ok ? rendered.value : "";

    const keys = keysInOrder(html);
    const sentences = [
      [OTU_CLAUSE_OPEN_START, SPEC_EN.legal.clauseOpenStart],
      [OTU_CLAUSE_REFUND_WINDOW, SPEC_EN.legal.clauseRefundWindow],
      [GL_KEYS["05.refund_same_currency"], SPEC_EN.legal.refundSameCurrency],
    ] as const;
    const bodyKeys = found(
      readArea(html, GL_KEYS["05.legal_body"], (body) =>
        Array.from(body.querySelectorAll("[data-ux-key]")).map((element) => element.getAttribute("data-ux-key") ?? ""),
      ),
      "약관 본문",
    );
    for (const [key, expected] of sentences) {
      expect(bodyKeys, `${key} 가 약관 본문 안에 있다`).toContain(key);
      expect(textOfKey(html, key), `${key} 글`).toBe(collapse(expected));
    }
    expect(keys.indexOf(GL_KEYS["05.refund_same_currency"]), "결제 통화 그대로 환불 문장이 목차 미리 보기 문장 뒤").toBeGreaterThan(
      keys.indexOf(OTU_CLAUSE_TOC_PREVIEW),
    );
    expect(keys, "목차 미리 보기 문장 Key").toContain(OTU_CLAUSE_TOC_PREVIEW);

    expect(SPEC_EN.legal.clauseOpenStart, "열어보기 시작 문장 뜻").toMatch(/open/i);
    expect(SPEC_EN.legal.clauseOpenStart, "열어보기 시작 문장 뜻").toMatch(/change of mind/i);
    expect(SPEC_EN.legal.clauseRefundWindow, "환불 기간 문장 뜻").toMatch(/KST/);
    expect(SPEC_EN.legal.clauseRefundWindow, "환불 기간 문장 뜻").toMatch(/7/);
    expect(SPEC_EN.legal.clauseRefundWindow, "환불 기간 문장 뜻").toMatch(/full refund/i);
    expect(SPEC_EN.legal.refundSameCurrency, "결제 통화 그대로 환불 문장 뜻").toMatch(/currency/i);
    // 2026-11-06 재계획: 판매 스위치를 켠 판의 달러 결제와 원화 결제를 한 문장에 함께 담는다(화면 명세 3절).
    expect(SPEC_EN.legal.refundSameCurrency, "결제 통화 그대로 환불 문장에 달러가 있다").toMatch(/(US\$|USD|dollar)/i);

    for (const [key] of sentences) {
      const visible = found(
        readArea(html, key, (element) => visibleText(element)),
        key,
      );
      expect(hangulCount(visible), `${key} 한글 글자 수`).toBe(0);
    }
  });
});
