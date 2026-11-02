// @vitest-environment node
/**
 * 반응 저장이 든 판의 개인정보처리방침에 반응 기록 항목이 있는지 본다(TC-029, 2026-11-02 S3 재진입 판).
 *
 * 로캘 `ko`·`en` 둘 다 통과 조건이다. 영어 판을 빼고 한국어 판만으로 통과하는 길을 두지 않는다.
 * - `ko` 는 약관 판 목록의 한국어 판(`KR.ko` 와 다른 `<국가>.ko`)마다 그 나라를 요청 헤더 `cf-ipcountry` 로 준다.
 *   `next/headers` 대체가 아래 `visitor` 상태의 나라를 헤더에 싣는다.
 * - `en` 은 공통 영어 판 `GLOBAL.en` 이다. 영어가 켜진 문맥은 이 파일 안에서만 `@/i18n/config` 를 대체해
 *   `isGlobalLaunchEnabled` 가 true 를 내게 하고 파일 끝(`afterAll`)에서 되돌린다(global-launch 시험이 스위치를 주는 방식).
 *   CI job 환경 값에는 기대지 않는다.
 * 판·로캘별 단언은 `expect.soft` 로 모아 한쪽 판에서 멈추지 않고 두 로캘의 실패가 함께 나오게 한다.
 * `en` 렌더가 `notFound()` 로 끝나면 렌더 성공 단언이 assertion 으로 실패한다.
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterAll, afterEach, expect, it, vi } from "vitest";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";
import { renderToHtmlStream } from "../open-to-unlock/support/page-env";
import { PRIVACY_KO, uxKey } from "./support/copy";
import { countByKeyPrefix, findAllByKey, parseHtml } from "./support/html-reading";

const visitor = vi.hoisted(() => ({ country: null as string | null }));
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
// 영어 판이 열린 문맥: 원래 export 를 펼치고 isGlobalLaunchEnabled 를 true 로 바꾼다.
// 같은 모듈의 켜진 언어 판정(enabledLocales·isEnabledLocale·isLocaleEnabled)은 export 대체를 거치지 않고 환경 값을 직접 읽는다.
// 그래서 환경 값을 바꾸지 않고 그 셋도 스위치를 켠 판정(ko·en 켬)으로 함께 바꾼다.
vi.mock("@/i18n/config", async (importOriginal) => { // isGlobalLaunchEnabled 켬 대체
  const original = await importOriginal<typeof import("@/i18n/config")>();
  const on = (value: string) => value === "ko" || value === "en";
  return {
    ...original,
    isGlobalLaunchEnabled: () => true,
    enabledLocales: () => original.SUPPORTED_LOCALES.filter(on),
    isEnabledLocale: on,
    isLocaleEnabled: on,
  };
});

afterEach(() => {
  visitor.country = null;
});
// 파일 끝에서 대체를 되돌린다. vi.doUnmock 뒤 모듈 캐시를 비운다
afterAll(() => {
  vi.doUnmock("@/i18n/config"); // isGlobalLaunchEnabled 켬 대체를 되돌린다
  vi.resetModules();
});

const JSON_PATH = fileURLToPath(new URL("../../../apps/web/i18n/legal/result-reaction-privacy.json", import.meta.url));
const PREVIOUS_VERSIONS_KEY = "ux.open_to_unlock.03.previous_versions";
const COMMON_ENGLISH_EDITION = "GLOBAL.en";
const EN_COUNTRY = "US";
const LONG_TIMEOUT = 300_000;
const PARTS = ["heading", "fields", "purpose", "retention"] as const;

type PrivacyTexts = { heading: string; fields: string; purpose: string; retention: string };
type Locale = "ko" | "en";

async function renderLegal(locale: Locale, slug: "privacy" | "terms" | "refund", country: string) {
  visitor.country = country;
  const { privacyPageElement } = await import("@/components/reactions/privacy-page-element");
  const { termsPageElement, refundPolicyPageElement } = await import("@/components/open-step/refund-policy-page");
  const make = () => (slug === "privacy" ? privacyPageElement(locale) : slug === "terms" ? termsPageElement(locale) : refundPolicyPageElement(locale));
  const rendered = await settle(async () => renderToHtmlStream(await make()));
  // notFound()·렌더 예외는 여기서 assertion 실패가 된다
  expect.soft(rendered.ok, rendered.ok ? "" : `${slug} ${locale} ${country} 렌더: ${describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? parseHtml(rendered.value) : null;
}

it("TC-result-expectation-gap-029 반응 저장이 든 판의 처리방침에 반응 기록 항목이 있다", async () => {
  // 문구 파일과 상수: JSON 과 상수가 같고 ko·en 두 키가 네 칸을 가진다
  expect.soft(existsSync(JSON_PATH), "result-reaction-privacy.json").toBe(true);
  const fileValues = (existsSync(JSON_PATH) ? JSON.parse(readFileSync(JSON_PATH, "utf8")) : {}) as Record<string, PrivacyTexts | undefined>;

  const { REACTION_PRIVACY_MESSAGES } = await import("@/components/reactions/privacy-messages");
  const messages: Record<Locale, PrivacyTexts | undefined> = { ko: REACTION_PRIVACY_MESSAGES.ko, en: REACTION_PRIVACY_MESSAGES.en };
  for (const locale of ["ko", "en"] as const) {
    expect.soft(messages[locale] ?? null, `REACTION_PRIVACY_MESSAGES.${locale}`).not.toBeNull();
    expect.soft(Object.keys(fileValues[locale] ?? {}).sort(), `JSON ${locale} 칸`).toEqual([...PARTS].sort());
    expect.soft(fileValues[locale], `JSON ${locale} 값과 상수`).toEqual(messages[locale]);
  }
  expect.soft(messages.ko?.heading, "ko 제목").toBe(PRIVACY_KO.heading);
  expect.soft(messages.ko?.fields.startsWith(PRIVACY_KO.fieldsPrefix) ?? false, "ko fields 머리말").toBe(true);
  expect.soft(messages.ko?.purpose.startsWith(PRIVACY_KO.purposePrefix) ?? false, "ko purpose 머리말").toBe(true);
  expect.soft(messages.ko?.retention.startsWith(PRIVACY_KO.retentionPrefix) ?? false, "ko retention 머리말").toBe(true);

  // 판 목록: ko 는 한국어 판마다 그 나라, en 은 공통 영어 판 하나
  const { EDITIONS } = await import("@/lib/legal");
  const { pickLegalEdition } = await import("@/i18n/legal/editions");
  const koCountries = EDITIONS.filter((edition) => edition.locale === "ko").map((edition) => edition.country);
  expect(koCountries.length, "ko 판 수").toBeGreaterThanOrEqual(1);
  expect(pickLegalEdition({ locale: "en", country: EN_COUNTRY }), `en ${EN_COUNTRY} 이 고르는 판`).toBe(COMMON_ENGLISH_EDITION);
  const cases: { locale: Locale; country: string; label: string }[] = [
    ...koCountries.map((country) => ({ locale: "ko" as const, country, label: `ko ${country}.ko` })),
    { locale: "en", country: EN_COUNTRY, label: `en ${COMMON_ENGLISH_EDITION}(${EN_COUNTRY})` },
  ];

  const seen: Record<Locale, number> = { ko: 0, en: 0 };
  for (const { locale, country, label } of cases) {
    const page = await renderLegal(locale, "privacy", country);
    if (page === null) continue;
    seen[locale] += 1;
    const items = findAllByKey(page.document, uxKey("04.reaction_privacy_item"));
    expect.soft(items.length, `${label} 의 04.reaction_privacy_item 수`).toBe(1);
    const item = items[0];
    if (item !== undefined) {
      expect.soft(item.closest(`[data-ux-key="${PREVIOUS_VERSIONS_KEY}"]`), `${label} 항목이 이전 판 접힘 안`).toBeNull();
      const expected = messages[locale];
      for (const part of PARTS) {
        const texts = findAllByKey(item, uxKey(`04.reaction_privacy_${part}`)).map((element) => element.textContent ?? "");
        expect.soft(texts.length, `${label} ${part} 요소 수`).toBe(1);
        // 조항 번호 머리가 붙은 판은 그 머리 뒤가 같다
        expect.soft(expected !== undefined && (texts[0]?.endsWith(expected[part]) ?? false), `${label} ${part} 글`).toBe(true);
      }
      if (locale === "en") {
        // 영어 판 항목을 한국어 값으로 대신 채우지 않는다
        const itemText = item.textContent ?? "";
        for (const part of PARTS) {
          const koText = messages.ko?.[part];
          expect.soft(koText !== undefined && itemText.includes(koText), `${label} 항목에 ko ${part} 글이 있다`).toBe(false);
        }
      }
    }
    page.close();
  }
  expect.soft(seen, "로캘별로 렌더된 처리방침 판 수").toEqual({ ko: koCountries.length, en: 1 });

  // 대조: 이용약관·환불 정책 페이지에는 04.* Key 가 없다
  for (const locale of ["ko", "en"] as const) {
    const country = locale === "ko" ? "KR" : EN_COUNTRY;
    for (const slug of ["terms", "refund"] as const) {
      const page = await renderLegal(locale, slug, country);
      if (page === null) continue;
      expect.soft(countByKeyPrefix(page.document, uxKey("04.")), `${locale} ${slug} 페이지의 04.* Key 수`).toBe(0);
      page.close();
    }
  }
}, LONG_TIMEOUT);
