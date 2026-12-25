// @vitest-environment node
/**
 * 생년월일을 보내기 전에 받는 동의를 본다. 규칙, 서버 거절, 화면의 칸, 칸이 없어야 하는 언어를 함께 고정한다.
 * 화면은 운영 페이지를 그대로 그리고 그 폼의 값으로 운영 제출 처리기를 부른다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import NewyearInputPage from "@/app/[locale]/newyear/page";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { SUPPORTED_LOCALES, type AppLocale } from "@/i18n/config";
import { missingBirthConsents, requiredBirthConsents } from "@/lib/birth-consent";
import { submitMatch, submitReading } from "@/lib/birth-submit";
import { joinGroup } from "@/server/groups/group-actions";
import { fixtureDb, resetFixtureDb, setFixtureCookieHeader } from "@/test-support/epic-20261104/fixtures";
import {
  birthPageElement,
  invitePageElement,
  submitBirthFormForTest,
  submitInviteFormForTest,
} from "@/test-support/epic-20261104/forms";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (original) => ({
  ...(await original<object>()),
  usePathname: () => "/",
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined }),
}));
vi.setConfig({ testTimeout: 60_000 });

const CONSENT_LOCALES = ["zh-hant", "vi"] as const;
const OTHER_LOCALES = ["ko", "en", "ja", "th"] as const satisfies readonly AppLocale[];
const BIRTH = { date: "19940315", unknownTime: "on" };

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("OWNER_SECRET", "test-secret");
  resetFixtureDb();
  setFixtureCookieHeader("");
});

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

function ticked(locale: string): Record<string, string> {
  return Object.fromEntries(requiredBirthConsents(locale).map((field) => [field, "on"]));
}

async function savedRows(): Promise<number> {
  const row = await fixtureDb().prepare("select count(*) as n from readings").first<{ n: number }>();
  return row?.n ?? -1;
}

async function makeInviter(): Promise<string> {
  const made = await submitReading(form({ locale: "ko", ...BIRTH }));
  if (!made.ok) throw new Error(made.error);
  return made.id;
}

/** 동의 칸 하나의 태그다. 서버가 그린 HTML 에서 이름으로 찾는다. */
function consentInputs(html: string): string[] {
  return html.match(/<input[^>]*name="consent[^"]*"[^>]*>/g) ?? [];
}

describe("언어마다 받는 동의", () => {
  it("번체는 칸 하나, 베트남어는 처리와 국외 이전 칸 둘이고 나머지 언어는 없다", () => {
    expect(Object.fromEntries(SUPPORTED_LOCALES.map((locale) => [locale, requiredBirthConsents(locale)]))).toEqual({
      ko: [],
      en: [],
      ja: [],
      "zh-hant": ["consentProcessing"],
      "zh-hans": [],
      th: [],
      vi: ["consentProcessing", "consentTransfer"],
      id: [],
      ar: [],
    });
  });

  it("물려받은 이름을 언어로 넘겨도 요구 목록이 비어 있다", () => {
    expect(requiredBirthConsents("toString")).toEqual([]);
  });

  it("값이 on 인 칸만 동의로 본다", () => {
    expect(missingBirthConsents("vi", form({ consentProcessing: "on", consentTransfer: "off" }))).toEqual(["consentTransfer"]);
    expect(missingBirthConsents("vi", form(ticked("vi")))).toEqual([]);
    expect(missingBirthConsents("ko", form({}))).toEqual([]);
  });

  it("칸마다 문구가 있고 동의를 받지 않는 언어에는 문구가 없다", () => {
    for (const locale of CONSENT_LOCALES) {
      const copy = birthConsentCopy(locale);
      expect(copy?.items.map(({ field }) => field)).toEqual(requiredBirthConsents(locale));
      expect(new Set(copy?.items.map(({ label }) => label)).size).toBe(copy?.items.length);
    }
    for (const locale of OTHER_LOCALES) expect(birthConsentCopy(locale)).toBeUndefined();
  });
});

describe("서버 거절", () => {
  const partial: readonly (readonly [string, Record<string, string>])[] = [
    ["zh-hant", {}],
    ["vi", {}],
    ["vi", { consentProcessing: "on" }],
    ["vi", { consentTransfer: "on" }],
  ];

  it.each(partial)("%s 에서 %j 만 동의하면 개인 결과와 궁합을 저장하지 않고 그 언어 오류를 낸다", async (locale, consents) => {
    const inviterId = await makeInviter();
    const refused = { ok: false, error: birthConsentCopy(locale)?.error, errorField: "consent" };

    expect(await submitReading(form({ locale, ...BIRTH, ...consents }))).toEqual(refused);
    expect(await submitMatch(form({ locale, inviterId, ...BIRTH, ...consents }))).toEqual(refused);
    expect(await savedRows()).toBe(1);
  });

  it("날짜가 틀려도 동의를 먼저 묻는다", async () => {
    expect(await submitReading(form({ locale: "vi", date: "x" }))).toMatchObject({ errorField: "consent" });
    expect(await submitReading(form({ locale: "vi", date: "x", ...ticked("vi") }))).toMatchObject({ errorField: "date" });
  });

  it.each(OTHER_LOCALES)("%s 는 동의 값 없이도 개인 결과와 궁합을 만든다", async (locale) => {
    const inviterId = await makeInviter();
    expect(await submitReading(form({ locale, ...BIRTH }))).toMatchObject({ ok: true });
    expect(await submitMatch(form({ locale, inviterId, ...BIRTH }))).toMatchObject({ ok: true });
  });

  it.each(partial)("%s 에서 %j 만 동의하면 그룹 참여도 그룹을 찾기 전에 거절하고 저장하지 않는다", async (locale, consents) => {
    const join = (given: Record<string, string>) =>
      joinGroup({ groupId: "g1", requestId: "q1", form: form({ locale, ...BIRTH, ...given }), locale });
    expect(await join(consents)).toEqual({ status: "error", code: "invalid_input" });
    // 동의를 다 하면 다음 단계로 넘어가 없는 그룹이라고 답한다.
    expect(await join(ticked(locale))).toEqual({ status: "no_group" });
    expect(await savedRows()).toBe(0);
  });

  it.each(CONSENT_LOCALES)("%s 신년 입력은 동의가 하나라도 빠지면 셈하지 않고 다 있으면 결과를 낸다", async (locale) => {
    const consents = requiredBirthConsents(locale);
    for (const given of [undefined, [], consents.slice(1), "consentProcessing" as never]) {
      expect(await submitNewyearInput(locale, { mode: "year", year: "1990", consents: given })).toEqual({ ok: false, errors: {} });
    }
    expect(await submitNewyearInput(locale, { mode: "year", year: "1990", consents })).toMatchObject({ ok: true });
  });

  it.each(OTHER_LOCALES)("%s 신년 입력은 동의 값 없이 결과를 낸다", async (locale) => {
    expect(await submitNewyearInput(locale, { mode: "year", year: "1990" })).toMatchObject({ ok: true });
  });
});

describe("입력 화면", () => {
  it.each(CONSENT_LOCALES)("%s 개인 결과와 초대 화면에 빈 동의 칸이 있고 방침 링크가 이어진다", async (locale) => {
    const inviterId = await makeInviter();
    for (const page of [await birthPageElement(locale), await invitePageElement(locale, inviterId)]) {
      const html = renderToStaticMarkup(page);
      const inputs = consentInputs(html);
      expect(inputs.map((tag) => /name="([^"]+)"/.exec(tag)?.[1])).toEqual(requiredBirthConsents(locale));
      for (const tag of inputs) {
        expect(tag).toContain('type="checkbox"');
        expect(tag).not.toContain("checked");
      }
      const notice = /<p id="birth-consent-notice"[\s\S]*?<\/p>/.exec(html)?.[0] ?? "";
      expect(notice).toContain(birthConsentCopy(locale)?.notice);
      expect(notice).toContain('href="/en/legal/privacy"');
    }
  });

  it.each(CONSENT_LOCALES)("%s 신년 입력 화면의 동의 안내는 저장한다고 말하지 않는다", async (locale) => {
    const html = renderToStaticMarkup(await NewyearInputPage({ params: Promise.resolve({ locale }) }));
    const inputs = consentInputs(html);
    expect(inputs.map((tag) => /name="([^"]+)"/.exec(tag)?.[1])).toEqual(requiredBirthConsents(locale));
    for (const tag of inputs) expect(tag).not.toContain("checked");
    const notice = /<p id="birth-consent-notice"[\s\S]*?<\/p>/.exec(html)?.[0] ?? "";
    expect(notice).toContain(birthConsentCopy(locale, "newyear")?.notice);
    expect(notice).toContain('href="/en/legal/privacy"');
    // 개인 결과의 안내에는 보관 기간 3년이 있다. 신년 운세는 입력을 저장하지 않는다.
    expect(birthConsentCopy(locale)?.notice).toContain("3");
    expect(notice.replace(/<[^>]+>/g, "")).not.toContain("3");
  });

  it.each(OTHER_LOCALES)("%s 신년 입력 화면에는 동의 칸이 없다", async (locale) => {
    expect(renderToStaticMarkup(await NewyearInputPage({ params: Promise.resolve({ locale }) }))).not.toContain("birth-consent");
  });

  it.each(OTHER_LOCALES)("%s 개인 결과와 초대 화면에는 동의 칸도 안내도 없다", async (locale) => {
    const inviterId = await makeInviter();
    for (const page of [await birthPageElement(locale), await invitePageElement(locale, inviterId)]) {
      const html = renderToStaticMarkup(page);
      expect(consentInputs(html)).toEqual([]);
      expect(html).not.toContain("birth-consent");
    }
  });

  it.each(CONSENT_LOCALES)("%s 화면의 폼에 동의하고 보내면 결과와 궁합이 생긴다", async (locale) => {
    const inviteId = await makeInviter();
    const values = { date: BIRTH.date, ...ticked(locale) };

    const reading = await submitBirthFormForTest({ locale, values, store: "ok" });
    expect(reading).toMatchObject({ outcome: { ok: true }, created: 1 });
    const match = await submitInviteFormForTest({ locale, inviteId, values, store: "ok" });
    expect(match).toMatchObject({ outcome: { ok: true }, created: 1 });
  });
});
