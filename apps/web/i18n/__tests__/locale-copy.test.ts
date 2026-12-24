import { describe, expect, it } from "vitest";

import { calculationBasisNotice } from "@crossfate/narrate";

import { getConsentMessages, privacyGa4Href } from "@/components/analytics/messages";
import { getFormPrivacyMessages, privacyPolicyHref, splitNoticeSentences } from "@/components/forms/PrivacySummary";
import { homeJogakboCopy } from "@/components/home/jogakbo-copy";
import { getHomeMessages } from "@/components/home/messages";
import { getInviteFormMessages } from "@/components/invite/InvitePageBody";
import { getReactionMessages } from "@/components/reactions/messages";
import { getResultLayoutMessages, getResultServiceName } from "@/components/result-layout/messages";
import { getStartIntentMessages } from "@/components/start-intent/messages";
import { frameCopy } from "@/components/ui/frame-copy";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { copyLocaleOf, type TranslatedLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { timingTextOf } from "@/server/results/timing-reading";

const LOCALES: readonly TranslatedLocale[] = ["ja", "zh-hant", "th", "vi"];
const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;

/** 화면이 언어마다 고르는 글을 한데 모은다. */
function screenCopy(locale: TranslatedLocale) {
  return {
    basis: calculationBasisNotice(locale),
    birthConsent: birthConsentCopy(locale),
    consent: getConsentMessages(locale),
    formPrivacy: getFormPrivacyMessages(locale),
    frame: frameCopy(locale),
    home: getHomeMessages(locale),
    homeJogakbo: homeJogakboCopy(locale),
    invite: getInviteFormMessages(locale),
    reaction: getReactionMessages(locale),
    resultLayout: getResultLayoutMessages(locale),
    startMatch: getStartIntentMessages(locale, "match"),
    timing: (["early", "mid", "late"] as const).map((band) => timingTextOf(band, locale)),
    ui: getMessages(locale).ui,
  };
}

function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`));
}

describe.each(LOCALES)("%s 화면 글", (locale) => {
  it("한글이 남지 않는다", () => {
    expect(strings(screenCopy(locale)).filter(([, text]) => HANGUL.test(text))).toEqual([]);
  });

  it("영어 글을 그대로 두지 않는다", () => {
    const { basis, birthConsent, consent, formPrivacy, home, invite, reaction, resultLayout, startMatch, timing } = screenCopy(locale);
    const latinOnly = strings({ basis, birthConsent, consent, formPrivacy, home, invite, reaction, resultLayout, startMatch, timing }).filter(
      ([, text]) => /^[\x20-\x7e\u2019\u2013\u2026]+$/.test(text) && text.includes(" ") && !text.startsWith("http"),
    );
    // 베트남어에는 성조가 없는 낱말만으로 된 짧은 글이 있을 수 있어 세 낱말까지는 넘긴다.
    expect(latinOnly.filter(([, text]) => text.split(" ").length > 3)).toEqual([]);
  });

  it("서비스 이름도 한국어로 물러서지 않는다", () => {
    expect(getResultServiceName(locale)).not.toMatch(HANGUL);
  });

  it("약관은 공통 영어 판으로 잇는다", () => {
    expect(privacyPolicyHref(locale)).toBe("/en/legal/privacy");
    expect(privacyGa4Href(locale)).toBe("/en/legal/privacy#google-analytics");
  });
});

it("번역이 없는 글은 한국어가 아니라 영어다", () => {
  expect(["ko", "en", ...LOCALES, "id", "ar"].map(copyLocaleOf)).toEqual(["ko", "en", "en", "en", "en", "en", "en", "en"]);
});

it("일본어와 중국어 안내도 문장마다 나눈다", () => {
  expect(splitNoticeSentences("一つ目です。二つ目です。")).toEqual(["一つ目です。", "二つ目です。"]);
  expect(splitNoticeSentences("One. Two!")).toEqual(["One.", "Two!"]);
});
