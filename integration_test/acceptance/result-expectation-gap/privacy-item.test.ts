// @vitest-environment node
/**
 * 반응 저장이 든 판의 개인정보처리방침에 반응 기록 항목이 있는지 본다(TC-029).
 *
 * 약관 페이지는 요청 헤더 `cf-ipcountry` 로 판을 고른다. `next/headers` 대체가 아래 `visitor` 상태의 나라를 헤더에 싣는다.
 * 문구 파일은 읽기 전에 `existsSync` 를 단언한다.
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, expect, it, vi } from "vitest";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import { renderToHtmlStream } from "../open-to-unlock/support/page-env";
import { PRIVACY_KO, uxKey } from "./support/copy";
import { countByKeyPrefix, findAllByKey, parseHtml } from "./support/html-reading";

const visitor = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_PREVIEW_LOCALES = "en";
  return { country: null as string | null };
});
vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", () => ({
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false, set: () => undefined, delete: () => undefined }),
  headers: async () => {
    const headers = new Headers();
    if (visitor.country !== null) headers.set("cf-ipcountry", visitor.country);
    return headers;
  },
}));

afterEach(() => {
  visitor.country = null;
});

const JSON_PATH = fileURLToPath(new URL("../../../apps/web/i18n/legal/result-reaction-privacy.json", import.meta.url));
const PREVIOUS_VERSIONS_KEY = "ux.open_to_unlock.03.previous_versions";
const LONG_TIMEOUT = 300_000;

type PrivacyTexts = { heading: string; fields: string; purpose: string; retention: string };

async function renderLegal(locale: "ko" | "en", slug: "privacy" | "terms" | "refund", country: string) {
  visitor.country = country;
  const { privacyPageElement } = await import("@/components/reactions/privacy-page-element");
  const { termsPageElement, refundPolicyPageElement } = await import("@/components/open-step/refund-policy-page");
  const make = () => (slug === "privacy" ? privacyPageElement(locale) : slug === "terms" ? termsPageElement(locale) : refundPolicyPageElement(locale));
  const rendered = await settle(async () => renderToHtmlStream(await make()));
  expect(rendered.ok, rendered.ok ? "" : `${slug} ${locale} ${country} 렌더: ${describeError(rendered.error)}`).toBe(true);
  return parseHtml(rendered.ok ? rendered.value : "");
}

it("TC-result-expectation-gap-029 반응 저장이 든 판의 처리방침에 반응 기록 항목이 있다", async () => {
  expect(existsSync(JSON_PATH), "result-reaction-privacy.json").toBe(true);
  const fileValues = (existsSync(JSON_PATH) ? JSON.parse(readFileSync(JSON_PATH, "utf8")) : {}) as Record<string, PrivacyTexts | undefined>;

  const { REACTION_PRIVACY_MESSAGES } = await import("@/components/reactions/privacy-messages");
  const messages = {
    ko: found(REACTION_PRIVACY_MESSAGES.ko, "REACTION_PRIVACY_MESSAGES.ko"),
    en: found(REACTION_PRIVACY_MESSAGES.en, "REACTION_PRIVACY_MESSAGES.en"),
  };
  expect(messages.ko.heading, "ko 제목").toBe(PRIVACY_KO.heading);
  expect(messages.ko.fields.startsWith(PRIVACY_KO.fieldsPrefix), "ko fields 머리말").toBe(true);
  expect(messages.ko.purpose.startsWith(PRIVACY_KO.purposePrefix), "ko purpose 머리말").toBe(true);
  expect(messages.ko.retention.startsWith(PRIVACY_KO.retentionPrefix), "ko retention 머리말").toBe(true);
  expect(fileValues.ko, "JSON ko 값").toEqual(messages.ko);
  expect(fileValues.en, "JSON en 값").toEqual(messages.en);

  const { EDITIONS } = await import("@/lib/legal");
  const cases = (["ko", "en"] as const).flatMap((locale) =>
    EDITIONS.filter((edition) => edition.locale === locale).map((edition) => ({ locale, country: edition.country })),
  );
  expect(cases.filter((entry) => entry.locale === "ko").length, "ko 판 수").toBeGreaterThanOrEqual(1);
  expect(cases.filter((entry) => entry.locale === "en").length, "en 판 수").toBeGreaterThanOrEqual(1);

  for (const { locale, country } of cases) {
    const label = `${locale} ${country}`;
    const { document, close } = await renderLegal(locale, "privacy", country);
    const items = findAllByKey(document, uxKey("04.reaction_privacy_item"));
    expect(items.length, `${label} 의 04.reaction_privacy_item 수`).toBe(1);
    const item = items[0];
    if (item !== undefined) {
      expect(item.closest(`[data-ux-key="${PREVIOUS_VERSIONS_KEY}"]`), `${label} 항목이 이전 판 접힘 안`).toBeNull();
      const expected = messages[locale];
      for (const part of ["heading", "fields", "purpose", "retention"] as const) {
        const texts = findAllByKey(item, uxKey(`04.reaction_privacy_${part}`)).map((element) => element.textContent ?? "");
        expect(texts.length, `${label} ${part} 요소 수`).toBe(1);
        // 조항 번호 머리가 붙은 판은 그 머리 뒤가 같다
        expect(texts[0]?.endsWith(expected[part]) ?? false, `${label} ${part} 글`).toBe(true);
      }
    }
    close();
  }

  // 대조: 이용약관·환불 정책 페이지에는 04.* Key 가 없다
  for (const slug of ["terms", "refund"] as const) {
    const { document, close } = await renderLegal("ko", slug, "KR");
    expect(countByKeyPrefix(document, uxKey("04.")), `${slug} 페이지의 04.* Key 수`).toBe(0);
    close();
  }
}, LONG_TIMEOUT);
