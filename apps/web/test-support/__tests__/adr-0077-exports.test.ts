/**
 * ADR-0077 6절이 정한 공개 이름이 모두 있는지, 시그니처가 맞는지, 스텁이 거짓 통과를 내지 않는지 확인한다.
 * 이름은 `.planning/epics/newyear-screens/context/TASK-0a.md` 1절 순서로 든다.
 *
 * 「스텁은 결과를 내지 않는다」 묶음은 구현이 들어오면 깨진다. 그 자리를 구현한 PR 이 해당 줄을 지운다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { SamjaeStage, SolarDate } from "@crossfate/engines";
import type { ReactElement, ReactNode } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import type { BirthConsentProps } from "@/components/forms/BirthConsent";
import { LottieWait } from "@/components/newyear/LottieWait";
import { NewyearForm } from "@/components/newyear/NewyearForm";
import { NewyearMyResult } from "@/components/newyear/NewyearMyResult";
import { NewyearResultSheet } from "@/components/newyear/NewyearResultSheet";
import { NewyearShareActions, pickShareMethod, type NewyearShareMethod } from "@/components/newyear/NewyearShareActions";
import { newyearOgElement } from "@/components/newyear/newyear-og";
import { listNewyearTextsEn } from "@/content/newyear/readings.en";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES, sanitizeEventParams } from "@/lib/analytics/events";
import { KR_COLORS, KR_THEMES, krThemeCss } from "@/lib/newyear/kr-tokens";
import { kakaoShareArgs, useKakaoShare, type KakaoShareStatus } from "@/lib/share/kakao";
import { kakaoJsKey } from "@/server/kakao-key";
import {
  DDI_SLUGS,
  NEWYEAR_INPUT_STORAGE_KEY,
  NEWYEAR_INPUT_YEAR_RANGE,
  NEWYEAR_PUBLIC_BIRTH_YEARS,
  NEWYEAR_TARGET_YEAR,
  branchOfSlug,
  ddiBirthYears,
  ddiSlugOf,
  targetYearStage,
  type DdiSlug,
} from "@/server/newyear/constants";
import { validateNewyearInput, yearOnlyBirth, type NewyearFieldErrors, type NewyearFormInput } from "@/server/newyear/input";
import {
  KIT_ASSETS,
  kitAltKey,
  kitAssetOfBranch,
  kitFileName,
  kitImageSrc,
  kitOgDataUri,
  type KitAsset,
  type KitSize,
  type KitSlotRole,
} from "@/server/newyear/kit";
import { NEWYEAR_MOTION_BUDGET, SEAL_STAMP_ATTR } from "@/server/newyear/motion";
import { birthPagePath, newyearDdiPagePath, newyearInputPath, newyearMyResultPath } from "@/server/newyear/paths";
import {
  newyearOgImageUrl,
  newyearSharePath,
  newyearShareTitle,
  newyearShareUrl,
  parseShareToken,
  shareTokenOf,
  type ShareToken,
} from "@/server/newyear/share";
import { newyearTexts, oneLineSummary, type NewyearLocale, type NewyearTexts } from "@/server/newyear/texts";
import {
  buildNewyearView,
  buildSharedNewyearView,
  type NewyearSubmitResult,
  type NewyearView,
} from "@/server/newyear/view";
import { listPublicPages, publicPageSlugs } from "@/server/seo/public-pages";
import { KAKAO_TEST_JS_KEY, withKakaoKeyForTest } from "@/test-support/kakao";
import * as entry from "@/test-support/newyear-screens";

import { checkKitOutputs } from "../../../../scripts/import-newyear-kit.mjs";
import { checkMotionOutputs } from "../../../../scripts/import-newyear-motion.mjs";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

/** 파일(저장소 뿌리 기준)과 그 파일이 내보내야 하는 이름. `default` 는 기본 내보내기다. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "apps/web/server/newyear/constants.ts",
    [
      "NEWYEAR_TARGET_YEAR",
      "NEWYEAR_INPUT_YEAR_RANGE",
      "NEWYEAR_PUBLIC_BIRTH_YEARS",
      "DdiSlug",
      "DDI_SLUGS",
      "DDI_HANJA",
      "DDI_NAMES_EN",
      "ddiSlugOf",
      "branchOfSlug",
      "ddiBirthYears",
      "targetYearStage",
      "NEWYEAR_INPUT_STORAGE_KEY",
    ],
  ],
  [
    "apps/web/server/newyear/input.ts",
    ["NewyearFormInput", "NewyearField", "NewyearInputError", "NewyearFieldErrors", "validateNewyearInput", "yearOnlyBirth"],
  ],
  ["apps/web/server/newyear/texts.ts", ["NewyearLocale", "NewyearTexts", "newyearTexts", "oneLineSummary", "ONE_LINE_SUMMARY_MAX"]],
  [
    "apps/web/content/newyear/readings.en.ts",
    [
      "TOJEONG_READINGS_EN",
      "DDI_YEAR_READINGS_EN",
      "SAMJAE_STAGE_TEXTS_EN",
      "BASIS_SPLIT_TEXT_EN",
      "TOJEONG_BASIS_TEXT_EN",
      "DDI_BASIS_TEXT_EN",
      "NEWYEAR_DISCLAIMER_EN",
      "listNewyearTextsEn",
    ],
  ],
  [
    "apps/web/server/newyear/view.ts",
    ["DdiCard", "NewyearView", "NewyearSubmitResult", "buildNewyearView", "buildSharedNewyearView"],
  ],
  [
    "apps/web/server/newyear/share.ts",
    [
      "ShareToken",
      "shareTokenOf",
      "parseShareToken",
      "newyearSharePath",
      "newyearShareUrl",
      "newyearOgImageUrl",
      "newyearShareTitle",
    ],
  ],
  ["apps/web/server/newyear/paths.ts", ["newyearInputPath", "newyearMyResultPath", "newyearFamilyPath", "newyearDdiPagePath", "birthPagePath"]],
  ["apps/web/app/[locale]/newyear/actions.ts", ["submitNewyearInput"]],
  ["apps/web/app/[locale]/newyear/layout.tsx", ["default"]],
  ["apps/web/app/[locale]/newyear/page.tsx", ["generateMetadata", "default"]],
  ["apps/web/app/[locale]/newyear/me/page.tsx", ["metadata", "default"]],
  ["apps/web/app/[locale]/newyear/r/[token]/page.tsx", ["generateMetadata", "default"]],
  ["apps/web/app/[locale]/newyear/r/[token]/opengraph-image.tsx", ["size", "contentType", "default"]],
  ["apps/web/app/[locale]/newyear/ddi/[slug]/page.tsx", ["generateStaticParams", "generateMetadata", "default"]],
  ["apps/web/components/newyear/NewyearForm.tsx", ["NewyearForm"]],
  ["apps/web/components/newyear/NewyearMyResult.tsx", ["NewyearResultState", "NewyearMyResult"]],
  ["apps/web/components/newyear/LottieWait.tsx", ["LottieWaitState", "LottieWait"]],
  [
    "apps/web/server/newyear/motion.ts",
    ["NEWYEAR_MOTION_FILE", "MOTION_VERSION", "newyearMotionSrc", "NEWYEAR_MOTION_BUDGET", "SEAL_STAMP_ATTR"],
  ],
  ["apps/web/server/newyear/motion-version.ts", ["MOTION_VERSION"]],
  ["scripts/import-newyear-motion.mjs", ["checkMotionOutputs"]],
  ["apps/web/components/newyear/NewyearResultError.tsx", ["NewyearResultError"]],
  ["apps/web/components/newyear/NewyearResultSheet.tsx", ["NewyearResultSheet"]],
  ["apps/web/components/newyear/NewyearShareActions.tsx", ["NewyearShareMethod", "pickShareMethod", "NewyearShareActions"]],
  ["apps/web/components/newyear/newyear-og.tsx", ["newyearOgElement"]],
  [
    "apps/web/server/newyear/kit.ts",
    [
      "KitAsset",
      "KIT_ASSETS",
      "KitSize",
      "KIT_HEAD_ASSET",
      "KIT_BOOK_ASSET",
      "kitAssetOfBranch",
      "kitFileName",
      "kitImageSrc",
      "KIT_VERSION",
      "kitOgDataUri",
      "KitSlotRole",
      "kitAltKey",
    ],
  ],
  ["apps/web/server/newyear/kit-version.ts", ["KIT_VERSION"]],
  ["scripts/import-newyear-kit.mjs", ["checkKitOutputs"]],
  ["apps/web/components/newyear/KitFigure.tsx", ["KitSurface", "KitFigure"]],
  [
    "apps/web/lib/newyear/kr-tokens.ts",
    ["KrColorToken", "KR_COLORS", "krCssVariables", "KrTheme", "KrRoleVar", "KR_THEMES", "krThemeCss"],
  ],
  ["apps/web/components/newyear/fonts.ts", ["krSerif", "krSans", "krSeal", "KR_SEAL_TTF_PATH", "KR_SEAL_GLYPHS"]],
  ["apps/web/components/newyear/JagaeBand.tsx", ["JagaeBand"]],
  ["apps/web/components/newyear/JagaeHero.tsx", ["JagaeHero"]],
  ["apps/web/components/newyear/JogakHeroDay.tsx", ["JogakHeroDay"]],
  ["apps/web/server/seo/public-pages.ts", ["PublicPageKind", "publicPageSlugs"]],
  ["apps/web/server/seo/page-seo.ts", ["newyearDdiPageTitle", "newyearDdiPageDescription", "newyearDdiPageHeading"]],
  [
    "apps/web/test-support/newyear-screens.ts",
    [
      "fetchNewyearPageForTest",
      "submitNewyearForTest",
      "newyearServerWritesForTest",
      "newyearOgElementForTest",
      "fetchNewyearOgImageForTest",
      "renderNewyearResultForTest",
      "renderNewyearMyResultForTest",
      "renderNewyearDdiPageForTest",
      "renderNewyearSharedPageForTest",
      "KitSlot",
      "newyearKitSlotsForTest",
      "newyearAssetUrlsForTest",
      "fetchNewyearAssetForTest",
      "renderNewyearLoadingForTest",
      "LottieSlot",
      "newyearLottieSlotsForTest",
      "newyearMotionBudgetForTest",
      "NEWYEAR_MOTION_URL_PATTERN",
    ],
  ],
  // 카카오 도우미다. ADR-0060 의 이름이고 앱 코드에 처음 생긴다.
  ["apps/web/lib/share/kakao.ts", ["KakaoShareStatus", "useKakaoShare", "kakaoShareArgs"]],
  ["apps/web/server/kakao-key.ts", ["kakaoJsKey"]],
  ["apps/web/test-support/kakao.ts", ["KAKAO_TEST_JS_KEY", "withKakaoKeyForTest"]],
];

/** 선언하며 내보낸 줄, 기본 내보내기, 다시 내보낸 줄을 모두 찾는다. */
function hasExport(source: string, name: string): boolean {
  if (name === "default") return /^export default (?:async )?function\b/m.test(source);
  const declared = new RegExp(`^export (?:type|interface|const|(?:async )?function) ${name}\\b`, "m");
  const reexported = new RegExp(`^export (?:type )?\\{[^}]*\\b${name}\\b[^}]*\\}`, "m");
  return declared.test(source) || reexported.test(source);
}

const DATE_INPUT: NewyearFormInput = { mode: "date", calendar: "solar", year: "1984", month: "3", day: "10", leap: false };
const YEAR_INPUT: NewyearFormInput = { mode: "year", year: "1984" };

describe("ADR-0077 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 가 표의 이름을 모두 내보낸다", (file, names) => {
    const source = readFileSync(`${REPO_ROOT}${file}`, "utf8");
    expect(names.filter((name) => !hasExport(source, name))).toEqual([]);
  });

  it.each(["newyear", "newyear-ddi", "newyear-family", "newyear-kit", "home-newyear-entry"])("문구 파일 %s 는 두 언어가 같은 최상위 키를 갖는다", (name) => {
    const [ko, en] = ["ko", "en"].map((locale) =>
      Object.keys(JSON.parse(readFileSync(`${REPO_ROOT}apps/web/i18n/${locale}/${name}.json`, "utf8")) as object),
    );
    expect(ko).toHaveLength(1);
    expect(en).toEqual(ko);
  });
});

describe("시그니처", () => {
  it("순수 함수가 6절의 인자와 반환 타입을 갖는다", () => {
    expectTypeOf(ddiSlugOf).toEqualTypeOf<(branch: number) => DdiSlug>();
    expectTypeOf(branchOfSlug).toEqualTypeOf<(slug: string) => number | null>();
    expectTypeOf(ddiBirthYears).toEqualTypeOf<(branch: number) => readonly number[]>();
    expectTypeOf(targetYearStage).toEqualTypeOf<(branch: number) => SamjaeStage>();
    expectTypeOf(yearOnlyBirth).toEqualTypeOf<(year: number) => SolarDate>();
    expectTypeOf(buildNewyearView).toEqualTypeOf<(locale: NewyearLocale, input: NewyearFormInput) => NewyearSubmitResult>();
    expectTypeOf(buildSharedNewyearView).toEqualTypeOf<(locale: NewyearLocale, token: string) => NewyearView | null>();
    expectTypeOf(submitNewyearInput).toEqualTypeOf<
      (locale: NewyearLocale, input: NewyearFormInput) => Promise<NewyearSubmitResult>
    >();
    expectTypeOf(kitAssetOfBranch).toEqualTypeOf<(branch: number) => KitAsset>();
    expectTypeOf(pickShareMethod).toEqualTypeOf<(kakaoStatus: KakaoShareStatus, hasWebShare: boolean) => NewyearShareMethod>();
  });

  it("입력·글·그림·주소·공유 함수가 6절의 타입을 갖는다", () => {
    expectTypeOf(validateNewyearInput).toEqualTypeOf<(input: NewyearFormInput) => NewyearFieldErrors>();
    expectTypeOf(newyearTexts).toEqualTypeOf<(locale: NewyearLocale) => NewyearTexts>();
    expectTypeOf(oneLineSummary).toEqualTypeOf<(text: string, max: number) => string>();
    expectTypeOf(kitFileName).toEqualTypeOf<(asset: KitAsset, size: KitSize | "og") => string>();
    expectTypeOf(kitImageSrc).toEqualTypeOf<(asset: KitAsset, size: KitSize) => string>();
    expectTypeOf(kitOgDataUri).toEqualTypeOf<(asset: Exclude<KitAsset, "book-tojeong">) => Promise<string>>();
    expectTypeOf(kitAltKey).toEqualTypeOf<(role: KitSlotRole, asset: KitAsset) => string>();
    for (const path of [newyearInputPath, newyearMyResultPath, birthPagePath]) {
      expectTypeOf(path).toEqualTypeOf<(locale: NewyearLocale) => string>();
    }
    expectTypeOf(newyearDdiPagePath).toEqualTypeOf<(locale: NewyearLocale, slug: DdiSlug) => string>();
    expectTypeOf(shareTokenOf).toEqualTypeOf<(guaKey: string | null, branch: number) => string>();
    expectTypeOf(parseShareToken).toEqualTypeOf<(token: string) => ShareToken | null>();
    for (const url of [newyearSharePath, newyearShareUrl, newyearOgImageUrl, newyearShareTitle]) {
      expectTypeOf(url).toEqualTypeOf<(locale: NewyearLocale, value: string) => string>();
    }
  });

  it("부품이 6절의 props 를 받는다", () => {
    type Submit = typeof submitNewyearInput;
    // `consent` 는 번체와 베트남어에서만 넘기는 동의 칸이다. ADR 뒤에 더했고 넘기지 않으면 6절의 화면 그대로다.
    // 나머지 선택 칸은 토정비결 조견표 쪽(`/newyear/tojeong`)과 신년 첫 쪽의 예시 결과가 쓴다.
    expectTypeOf(NewyearForm).parameter(0).toEqualTypeOf<{
      locale: NewyearLocale;
      submit: Submit;
      consent?: Omit<BirthConsentProps, "missing" | "onCheck">;
      dateOnly?: boolean;
      backHref?: string;
      head?: ReactNode;
      lead?: string | null;
      note?: string | null;
      aside?: ReactNode;
    }>();
    // `bell` 은 쪽이 그려서 넘기는 종 입구다. 철이 아니면 비어 있고 6절의 화면 그대로다.
    expectTypeOf(NewyearMyResult).parameter(0).toEqualTypeOf<{
      locale: NewyearLocale;
      kakaoKey: string | null;
      submit: Submit;
      bell?: ReactNode;
    }>();
    expectTypeOf(NewyearResultSheet).parameter(0).toEqualTypeOf<{
      view: NewyearView;
      kakaoKey: string | null;
      shared: boolean;
      bell?: ReactNode;
    }>();
    expectTypeOf(NewyearShareActions).parameter(0).toEqualTypeOf<{
      locale: NewyearLocale;
      kind: "tojeong" | "ddi";
      shareUrl: string;
      title: string;
      imageUrl: string;
      kakaoKey: string | null;
      quiet?: boolean;
    }>();
    expectTypeOf(LottieWait).parameter(0).toEqualTypeOf<{ startAfterMs?: number }>();
    expectTypeOf(newyearOgElement).returns.toEqualTypeOf<Promise<ReactElement>>();
  });

  it("카카오 도우미와 시험 진입점이 약속한 타입을 갖는다", () => {
    expectTypeOf(useKakaoShare).toEqualTypeOf<(kakaoKey: string | null) => KakaoShareStatus>();
    expectTypeOf(kakaoShareArgs).parameter(0).toEqualTypeOf<{ url: string; title: string; imageUrl: string }>();
    expectTypeOf(kakaoJsKey).toEqualTypeOf<() => string | null>();
    expectTypeOf(KAKAO_TEST_JS_KEY).toExtend<string>();
    expectTypeOf(withKakaoKeyForTest<number>).returns.toEqualTypeOf<Promise<number>>();
    expectTypeOf(entry.fetchNewyearPageForTest).returns.toEqualTypeOf<
      Promise<{ status: number; html: string; headers: Headers }>
    >();
    expectTypeOf(entry.newyearOgElementForTest).returns.toEqualTypeOf<Promise<ReactElement | null>>();
    expectTypeOf(entry.submitNewyearForTest).toEqualTypeOf<typeof submitNewyearInput>();
  });
});

describe("ADR-0077 이 값을 정한 상수", () => {
  it("보려는 해와 두 해 범위", () => {
    expect(NEWYEAR_TARGET_YEAR).toBe(2027);
    expect(NEWYEAR_INPUT_YEAR_RANGE).toEqual({ min: 1940, max: 2027 });
    expect(NEWYEAR_PUBLIC_BIRTH_YEARS).toEqual({ min: 1950, max: 2027 });
    expect(NEWYEAR_INPUT_STORAGE_KEY).toBe("crossfate.newyear.input");
  });

  it("움직임 용량 상한과 낙관 속성", () => {
    expect(NEWYEAR_MOTION_BUDGET).toEqual({ playerGzipBytes: 61440, animationBytes: 40960 });
    expect(SEAL_STAMP_ATTR).toBe("data-seal-stamp");
  });

  it("한국 판 색 토큰은 27개이고 두 판의 역할 키가 같다", () => {
    expect(Object.keys(KR_COLORS)).toHaveLength(27);
    expect(Object.keys(KR_THEMES.day).sort()).toEqual(Object.keys(KR_THEMES.night).sort());
  });
});

describe("이벤트 표 열네 줄", () => {
  const LANG = ["ko", "en", "ja", "zh-hant", "th", "vi"];
  const KIND = ["tojeong", "ddi"];
  const EVENTS = {
    newyear_content_view: { surface: ["result", "ddi_page"], lang: LANG },
    newyear_form_view: { lang: LANG },
    newyear_result_view: { lang: LANG, input: ["birth_date", "birth_year"] },
    ddi_page_view: { lang: LANG },
    ddi_page_cta_click: { lang: LANG },
    newyear_share_view: { kind: KIND, lang: LANG },
    newyear_share: { kind: KIND, method: ["kakao", "web_share", "copy"], lang: LANG },
    newyear_shared_open: { lang: LANG },
    newyear_cross_view: { kind: KIND, lang: LANG },
    newyear_cross_click: { kind: KIND, lang: LANG },
    tojeong_form_view: {},
    tojeong_result_view: { year: ["2027"], calendar_input: ["solar", "lunar"] },
    tojeong_month_view: {},
    // 2026-12-25 처리방침에 맞춰 삼재 단계와 입춘 갈림을 뺐다. 태어난 해를 좁히는 값이다.
    ddi_result_view: {},
  } as const;

  it.each(Object.entries(EVENTS))("%s 의 매개변수와 허용 값이 표와 같다", (name, values) => {
    const event = name as keyof typeof EVENTS;
    expect(ANALYTICS_EVENT_PARAMS[event]).toEqual(Object.keys(values));
    expect((ANALYTICS_EVENT_PARAM_VALUES as Record<string, unknown>)[event] ?? {}).toEqual(values);
  });

  it("허용 값은 거르기를 지나고 다른 값은 막힌다", () => {
    expect(sanitizeEventParams("newyear_share", { kind: "ddi", method: "web_share", lang: "en" })).toEqual({
      kind: "ddi",
      method: "web_share",
      lang: "en",
    });
    expect(sanitizeEventParams("tojeong_result_view", { year: "2027", calendar_input: "lunar" })).toEqual({
      year: "2027",
      calendar_input: "lunar",
    });
    expect(sanitizeEventParams("newyear_share", { kind: "ddi", method: "native", lang: "en" } as never)).toBeNull();
  });
});

describe("구현된 자리는 값을 낸다", () => {
  it.each([DATE_INPUT, YEAR_INPUT])("submitNewyearInput 이 두 언어 모두 성공한다: $mode", async (input) => {
    for (const locale of ["ko", "en"] as const) expect((await submitNewyearInput(locale, input)).ok).toBe(true);
  });

  it("띠 열둘과 그림 열셋과 영어 글이 있다", () => {
    expect(DDI_SLUGS).toHaveLength(12);
    expect(publicPageSlugs("newyear_ddi")).toEqual(DDI_SLUGS);
    expect(KIT_ASSETS).toHaveLength(13);
    expect(listNewyearTextsEn().length).toBeGreaterThan(144 * 13);
    expect(newyearTexts("en").tojeongReading("811").ok).toBe(true);
    expect(krThemeCss("[data-kr-theme]")).toContain("prefers-color-scheme: dark");
  });

  it("반입 점검 둘이 통과한다", () => {
    expect(checkKitOutputs(`${REPO_ROOT}apps/web/public/newyear/kit`)).toEqual({ ok: true, problems: [] });
    expect(checkMotionOutputs(`${REPO_ROOT}apps/web/public/newyear/motion`)).toEqual({ ok: true, problems: [] });
  });
});

describe("공개 페이지 등록표", () => {
  it("띠 쪽 열둘이 띠 차례대로 있다", () => {
    expect(listPublicPages().filter((page) => page.kind === "newyear_ddi").map((page) => page.key)).toEqual(
      DDI_SLUGS.map((slug) => `newyear_ddi:${slug}`),
    );
  });
});
