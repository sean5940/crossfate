// @vitest-environment node
/**
 * TC-age-limit-off-004 약관·처리방침 두 언어판의 나이 문장이 기본값과 맞고 법정대리인 동의 문장이 없다(TASK-2).
 *
 * 머리 단언은 이 TC 의 상수(TASK-0a 가 채운 `AGE_LIMIT_OFF_UX_KEYS.ageClause`·`LEGAL_AGE_CLAUSE_EN`·`LEGAL_AGE_PHRASES`)와
 * 골든 `legal-before.json` 만 견준다. 판정 낱말이 옛 문서에서 왔는지 먼저 본다(빈 목록·없는 낱말로 거짓 통과하는 일을 막는다).
 * 본문 텍스트는 `main` 텍스트에서 공백을 접은 값이다. 렌더 시각은 골든과 같은 T0 다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { privacyPageElement } from "@/components/legal/privacy-page-element";
import { termsPageElement } from "@/components/open-step/refund-policy-page";
import { isLocaleEnabled } from "@/i18n/config";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";
import { LEGAL_AGE_CLAUSE_EN, LEGAL_AGE_PHRASES } from "@/server/legal/age-clause";

import { renderStreamDocument, type StreamDocument } from "../epic-20261102/support/tc-helpers";
import { restoreEnv, stubGlobalLaunchEnv } from "../global-launch/support/switch";
import legalBefore from "./__golden__/legal-before.json";
import { GOLDEN_SOURCE_COMMIT } from "./__golden__/golden-write";
import { byKey, fold, occurrences, sentences } from "./support/text";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("../open-to-unlock/support/page-env")).libDbModule }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const T0_ISO = "2026-11-20T12:00:00+09:00";
/** 테스트 안 최소 낱말(목록과 별도). en 은 대소문자를 보지 않는다. */
const MIN_PHRASES = { ko: ["14세 미만"], en: ["under 14", "under the age of 14"] } as const;

const opened: StreamDocument[] = [];

beforeEach(() => stubGlobalLaunchEnv());
afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  vi.useRealTimers();
  restoreEnv();
});

/** 동의 문장: ko 는 법정대리인과 (동의|확인)을 담고 「동의 없이」 가 없는 문장, en 은 (parent|guardian)과 (consent|verif)를 담고 without 이 없는 문장이다. */
function consentSentences(locale: "ko" | "en", text: string): string[] {
  return sentences(text).filter((sentence) => {
    if (locale === "ko") return sentence.includes("법정대리인") && (sentence.includes("동의") || sentence.includes("확인")) && !sentence.includes("동의 없이");
    const lower = sentence.toLowerCase();
    return (lower.includes("parent") || lower.includes("guardian")) && (lower.includes("consent") || lower.includes("verif")) && !lower.includes("without");
  });
}

function countPhrases(text: string, phrases: readonly string[], ignoreCase: boolean): Record<string, number> {
  const body = ignoreCase ? text.toLowerCase() : text;
  return Object.fromEntries(phrases.map((phrase) => [phrase, occurrences(body, ignoreCase ? phrase.toLowerCase() : phrase)]));
}

async function renderAtT0(make: () => Promise<import("react").JSX.Element>): Promise<{ doc: Document; text: string }> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(T0_ISO));
  try {
    const rendered = await renderStreamDocument(make());
    opened.push(rendered);
    const main = rendered.document.querySelector("main");
    expect(main, "본문 main 요소").not.toBeNull();
    return { doc: rendered.document, text: fold(main?.textContent) };
  } finally {
    vi.useRealTimers();
  }
}

function assertHead(): void {
  expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
  expect(legalBefore.source_commit, "legal-before.json 의 source_commit").toBe(GOLDEN_SOURCE_COMMIT);
  expect(AGE_LIMIT_OFF_UX_KEYS.ageClause).toBe("ux.age_limit_off.02.age_clause");
  expect(LEGAL_AGE_CLAUSE_EN).toBe("Children under 13 may not use this service.");
  expect([...LEGAL_AGE_PHRASES.en.required]).toEqual(["under 13"]);
  for (const locale of ["ko", "en"] as const) {
    const forbidden: readonly string[] = LEGAL_AGE_PHRASES[locale].forbidden;
    expect(forbidden.length, `${locale} forbidden 이 비지 않는다`).toBeGreaterThan(0);
    const golden = legalBefore.pages[locale];
    for (const phrase of forbidden) {
      expect(golden.terms.includes(phrase) || golden.privacy.includes(phrase), `${locale} 낱말 「${phrase}」 가 옛 두 문서 가운데 하나에 있다`).toBe(true);
    }
  }
  // 대조: 옛 한국어 본문에는 최소 낱말이 있다(옛 판의 문장이 지워졌다는 근거).
  expect(occurrences(legalBefore.pages.ko.terms + legalBefore.pages.ko.privacy, "14세 미만"), "골든 한국어 본문의 「14세 미만」").toBeGreaterThan(0);
}

describe("TC-age-limit-off-004 약관·처리방침 나이 문장", () => {
  it("TC-age-limit-off-004 한국어 두 문서에 만 14세 미만 문장이 없고 영어 두 문서는 만 13세 문장 하나로 바뀌며 네 문서에 법정대리인 동의 문장이 없다", async () => {
    assertHead();

    const pages = {
      ko: { terms: await renderAtT0(() => termsPageElement("ko")), privacy: await renderAtT0(() => privacyPageElement("ko")) },
      en: { terms: await renderAtT0(() => termsPageElement("en")), privacy: await renderAtT0(() => privacyPageElement("en")) },
    };

    for (const doc of ["terms", "privacy"] as const) {
      const { text } = pages.ko[doc];
      const forbidden = countPhrases(text, [...LEGAL_AGE_PHRASES.ko.forbidden, ...MIN_PHRASES.ko], false);
      expect(forbidden, `ko ${doc} 나이 낱말 등장 수`).toEqual(Object.fromEntries(Object.keys(forbidden).map((phrase) => [phrase, 0])));
    }

    for (const doc of ["terms", "privacy"] as const) {
      const { doc: document, text } = pages.en[doc];
      expect(sentences(text).filter((sentence) => sentence.includes("under 13")).length, `en ${doc} 의 under 13 문장 수`).toBeGreaterThan(0);
      const clauses = byKey(document, AGE_LIMIT_OFF_UX_KEYS.ageClause);
      expect(clauses.length, `en ${doc} 의 02.age_clause 요소 수`).toBeGreaterThan(0);
      for (const clause of clauses) expect(fold(clause.textContent), `en ${doc} 02.age_clause 텍스트`).toBe(LEGAL_AGE_CLAUSE_EN);
      const forbidden = countPhrases(text, [...LEGAL_AGE_PHRASES.en.forbidden, ...MIN_PHRASES.en], true);
      expect(forbidden, `en ${doc} 나이 낱말 등장 수`).toEqual(Object.fromEntries(Object.keys(forbidden).map((phrase) => [phrase, 0])));
    }

    for (const locale of ["ko", "en"] as const) {
      for (const doc of ["terms", "privacy"] as const) {
        expect(consentSentences(locale, pages[locale][doc].text), `${locale} ${doc} 의 법정대리인 동의 문장`).toEqual([]);
      }
    }
  });
});
