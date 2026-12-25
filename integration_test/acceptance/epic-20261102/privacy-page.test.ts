// @vitest-environment node
/**
 * 개인정보처리방침 GA4 항목 인수 테스트다. TC-epic-20261102-039 를 본다.
 *
 * 머리 단언: 각 시험 첫 줄이 `assertHead()` 를 불러 영어가 켜졌는지와 문구 상수(`support/copy.ts`)가 ADR 상수와 같은지 본다.
 * 컨트롤은 렌더한 문서에 `main` 이 있다는 것이다. 처리방침 페이지가 비어 거짓 통과하는 일을 막는다.
 * 기대 문구는 `support/copy.ts` 의 `PRIVACY_GA4_COPY` 에서 읽는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getConsentMessages, privacyGa4Href } from "@/components/analytics/messages";
import { formatEffectiveDate, formatRetention, getPrivacyGa4Messages } from "@/components/legal/PrivacyGa4Section";
import { privacyPageElement } from "@/components/legal/privacy-page-element";
import { isLocaleEnabled } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { PRIVACY_SLUG } from "@/i18n/legal/editions";
import { PRIVACY_GA4_EFFECTIVE_DATE } from "@/lib/analytics/settings";

import { found, settle } from "../open-to-unlock/support/assert-helpers";
import { restoreEnv, stubEnglishEnv } from "./support/context-parts";
import { PRIVACY_GA4_COPY, assertCopyEqualsAdrConstants } from "./support/copy";
import { allByKey, byKey, epicKey, type EpicKeyName } from "./support/keys";
import { follows, renderStreamDocument, textOfKey, type StreamDocument } from "./support/tc-helpers";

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

vi.setConfig({ testTimeout: 120_000 });

const opened: StreamDocument[] = [];

// 이 시험의 문구는 2027-01-08 전에 본문이던 글이다. 그날 바뀌는 새 글은 apps/web/lib/__tests__/privacy2027.test.ts 가 본다.
beforeEach(() => {
  stubEnglishEnv();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-01T12:00:00+09:00"));
});
afterEach(() => {
  vi.useRealTimers();
  for (const doc of opened.splice(0)) doc.close();
  restoreEnv();
});

async function assertHead(): Promise<void> {
  expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
  await assertCopyEqualsAdrConstants(["privacy"]);
}

async function renderPrivacy(locale: "ko" | "en"): Promise<Document> {
  const rendered = await settle(() => renderStreamDocument(privacyPageElement(locale)));
  expect(rendered.ok, `${locale} 처리방침 렌더가 던지지 않아야 한다`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  expect(rendered.value.document.querySelector("main"), `${locale} 처리방침 문서에 main 이 있어야 한다`).not.toBeNull();
  return rendered.value.document;
}

const key = (name: EpicKeyName): string => epicKey(name);

describe("처리방침 GA4 항목", () => {
  it("TC-epic-20261102-039 처리방침에 GA4 항목 다섯과 개정 시행일이 있고 배너 링크가 그 자리로 연다", async () => {
    await assertHead();
    const texts: Record<string, string> = {};

    for (const locale of ["ko", "en"] as const) {
      const copy = PRIVACY_GA4_COPY[locale];
      const document = await renderPrivacy(locale);

      expect(allByKey(document, key("06.ga4_section")), `${locale} 06.ga4_section 수`).toHaveLength(1);
      const section = found(byKey(document, key("06.ga4_section")), `${locale} 06.ga4_section`);
      const heading = found(byKey(section, key("06.ga4_heading")), `${locale} 06.ga4_heading`);
      expect(heading.tagName).toBe("H2");
      expect(heading.getAttribute("id")).toBe("google-analytics");
      expect(heading.getAttribute("tabindex")).toBe("-1");

      const href = privacyGa4Href(locale);
      expect(href.endsWith("#google-analytics"), `${locale} 배너 링크 해시`).toBe(true);
      expect(href.split("#")[0], `${locale} 배너 링크 경로`).toBe(publicPath(locale, `/legal/${PRIVACY_SLUG}`));
      if (locale === "ko") expect(href).not.toContain("/en/");
      else expect(href.startsWith("/en/")).toBe(true);

      expect(PRIVACY_GA4_EFFECTIVE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const messages = getPrivacyGa4Messages(locale);
      expect(textOfKey(section, key("06.effective_date"))).toBe(
        formatEffectiveDate(PRIVACY_GA4_EFFECTIVE_DATE, locale, messages.effectiveDateTemplate),
      );

      const order = ["06.processed_items", "06.purpose", "06.retention", "06.transfer", "06.withdrawal"] as const;
      const elements = order.map((name) => found(byKey(section, key(name)), `${locale} ${name}`));
      for (let i = 1; i < elements.length; i += 1) {
        expect(follows(found(elements[i - 1], "앞 항목"), found(elements[i], "뒤 항목")), `${locale} 항목 순서`).toBe(true);
      }
      for (const [i, element] of elements.entries()) {
        const previous = element.previousElementSibling;
        expect(previous?.tagName, `${locale} ${order[i]} 앞 소제목`).toBe("H3");
        expect(previous?.textContent?.trim() ?? "", `${locale} ${order[i]} 소제목 글`).not.toBe("");
      }

      expect(textOfKey(section, key("06.processed_items"))).toBe(copy.processedItems);
      expect(textOfKey(section, key("06.purpose"))).toBe(copy.purpose);
      expect(textOfKey(section, key("06.retention"))).toContain(formatRetention(locale));
      expect(textOfKey(section, key("06.retention"))).toBe(copy.retention);

      const transfer = found(byKey(section, key("06.transfer")), `${locale} 06.transfer`);
      expect(transfer.tagName, `${locale} 06.transfer`).toBe("DL");
      const transferParts = {
        "06.transfer_recipient": copy.transfer.recipient,
        "06.transfer_country": copy.transfer.country,
        "06.transfer_items": copy.transfer.items,
        "06.transfer_method": copy.transfer.method,
      } as const;
      for (const [name, expected] of Object.entries(transferParts)) {
        const dd = found(byKey(transfer, key(name as EpicKeyName)), `${locale} ${name}`);
        expect(dd.tagName, `${locale} ${name} 태그`).toBe("DD");
        expect(textOfKey(transfer, key(name as EpicKeyName))).toBe(expected);
      }

      const withdrawalText = found(textOfKey(section, key("06.withdrawal_text")), `${locale} 06.withdrawal_text`);
      expect(withdrawalText).toBe(copy.withdrawal);
      // 테스트 계획은 쿠키 설정 이름이 문장에 나오는지만 정한다. 영어 원문은 문장 안이라 소문자로 쓰므로 대소문자는 보지 않는다.
      const lowered = withdrawalText.toLowerCase();
      expect(
        lowered.includes(getConsentMessages(locale).cookieSettings.toLowerCase()) ||
          lowered.includes(messages.cookieSettingsLink.toLowerCase()),
        `${locale} 쿠키 설정 이름`,
      ).toBe(true);
      const withdrawal = found(byKey(section, key("06.withdrawal")), `${locale} 06.withdrawal`);
      const link = found(byKey(withdrawal, key("06.cookie_settings_link")), `${locale} 06.cookie_settings_link`);
      expect(link.tagName).toBe("BUTTON");

      texts[locale] = found(textOfKey(document, key("06.ga4_section")), `${locale} 06.ga4_section 글`);
    }

    expect(texts.ko, "ko 와 en 의 GA4 항목 글").not.toBe(texts.en);
  });

  it("TC-epic-20261102-039 개정 시행일 형식 함수는 한국어와 영어 날짜 꼴을 낸다", async () => {
    await assertHead();

    for (const locale of ["ko", "en"] as const) {
      const messages = getPrivacyGa4Messages(locale);
      expect(formatEffectiveDate("2026-11-16", locale, messages.effectiveDateTemplate)).toBe(PRIVACY_GA4_COPY[locale].effectiveDateExample);
    }
  });
});
