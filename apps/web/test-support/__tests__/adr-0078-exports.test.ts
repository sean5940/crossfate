/**
 * ADR-0078 6절의 이름·타입·상수를 지금 코드와 견준다.
 * `expectTypeOf` 는 `corepack pnpm typecheck` 가 판정하고 나머지는 vitest 가 판정한다.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ButtonHTMLAttributes, InputHTMLAttributes, JSX, ReactNode } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { LanguageLinks } from "@/components/ui/LanguageLinks";
import { Patch, PatchGrid, type PatchTone } from "@/components/ui/Patch";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { GradeFigure } from "@/components/omikuji/GradeFigure";
import { SCENE_CANVAS_SIZE, SceneFrame } from "@/components/omikuji/SceneFrame";
import {
  SANTONG_SCENE,
  escapedSticks,
  simulateDraw,
  stickGlyphText,
  type OmikujiSimState,
} from "@/components/omikuji/santong-scene";
import type { FeatureExpressionKey } from "@/content/expressions/types";
import type { OmikujiSlipGrade } from "@/content/omikuji/slips.ko";
import type { AppLocale } from "@/i18n/config";
import { OPERATOR_LOCALES, type OperatorLocale } from "@/i18n/locale-route";
import { ANALYTICS_EVENT_PARAM_VALUES, sanitizeEventParams } from "@/lib/analytics/events";
import {
  CONTRAST_PAIRS,
  KR_FONT,
  KR_RADIUS,
  KR_TOKENS,
  contrastRatio,
  krCssVariables,
  type KrColorToken,
  type KrTheme,
} from "@/lib/design/kr-tokens";
import {
  FEATURE_ENTRIES,
  openFeatureEntries,
  type FeatureEntry,
  type FeatureEntryKey,
} from "@/lib/home/feature-entries";
import { HOME_LAYOUT, type HomeLayout } from "@/lib/home/layout";
import { LOCALE_ROUTE_TABLE, hasLocaleRoute, languageAlternateHref } from "@/lib/i18n/language-links";
import { TEXT_STRETCH_ENV, stretchMessages, textStretchFactor } from "@/lib/i18n/stretch";
import { KR_COLORS, type KrColorToken as NewyearKrColorToken } from "@/lib/newyear/kr-tokens";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

/** 6절에서 새로 만드는 이름이다. 경로는 저장소 루트 기준이다. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "apps/web/lib/design/kr-tokens.ts",
    ["KrColorToken", "KrTheme", "KR_TOKENS", "KR_RADIUS", "KR_FONT", "CONTRAST_PAIRS", "contrastRatio", "krCssVariables"],
  ],
  ["apps/web/components/ui/Button.tsx", ["Button"]],
  ["apps/web/components/ui/Patch.tsx", ["PatchTone", "Patch", "PatchGrid"]],
  ["apps/web/components/ui/Field.tsx", ["Field"]],
  ["apps/web/components/ui/ScreenFrame.tsx", ["ScreenFrame"]],
  ["apps/web/components/ui/LanguageLinks.tsx", ["LanguageLinks"]],
  [
    "apps/web/lib/i18n/language-links.ts",
    ["LanguageLink", "languageLinksFor", "LOCALE_ROUTE_TABLE", "hasLocaleRoute", "languageAlternateHref"],
  ],
  ["apps/web/lib/i18n/stretch.ts", ["TEXT_STRETCH_ENV", "stretchMessages", "textStretchFactor"]],
  ["apps/web/lib/home/feature-entries.ts", ["FeatureEntryKey", "FeatureEntry", "FEATURE_ENTRIES", "openFeatureEntries"]],
  ["apps/web/lib/home/layout.ts", ["HOME_LAYOUT", "HomeLayout"]],
  [
    "apps/web/components/omikuji/santong-scene.ts",
    ["SANTONG_SCENE", "OmikujiSimState", "stickGlyphText", "escapedSticks", "simulateDraw"],
  ],
  ["apps/web/components/omikuji/SceneFrame.tsx", ["SCENE_CANVAS_SIZE", "SceneFrame"]],
  ["apps/web/components/omikuji/GradeFigure.tsx", ["GradeFigure"]],
];

function hasExport(source: string, name: string): boolean {
  return new RegExp(`^export (?:type|interface|const|(?:async )?function) ${name}\\b`, "m").test(source);
}

describe("ADR-0078 6절 모듈 경로와 내보내기", () => {
  it.each(EXPORT_TABLE)("%s 가 표의 이름을 모두 내보낸다", (path, names) => {
    const source = readFileSync(join(REPO_ROOT, path), "utf8");
    expect(names.filter((name) => !hasExport(source, name))).toEqual([]);
  });

  it("components/ui.ts 를 가리지 않게 components/ui/ 에 index 파일을 두지 않는다", () => {
    const found = ["index.ts", "index.tsx"].filter((name) => existsSync(join(REPO_ROOT, "apps/web/components/ui", name)));
    expect(found).toEqual([]);
  });
});

describe("ADR-0078 6절 타입", () => {
  it("색 토큰은 신년 화면과 같은 이름을 쓰고 판은 light·dark 다", () => {
    expectTypeOf<KrColorToken>().toEqualTypeOf<NewyearKrColorToken>();
    expectTypeOf<KrTheme>().toEqualTypeOf<"light" | "dark">();
    expectTypeOf(KR_TOKENS).toEqualTypeOf<Readonly<Record<KrTheme, Readonly<Record<KrColorToken, string>>>>>();
    expectTypeOf(CONTRAST_PAIRS).toEqualTypeOf<
      Readonly<
        Record<
          KrTheme,
          ReadonlyArray<{ fg: KrColorToken; bg: KrColorToken; min: 4.5 | 3; role: "text" | "border" | "focus" | "error" }>
        >
      >
    >();
    expectTypeOf(contrastRatio).toEqualTypeOf<(fgHex: string, bgHex: string) => number>();
    expectTypeOf(krCssVariables).toEqualTypeOf<(theme: KrTheme) => string>();
    expect(Object.keys(KR_TOKENS.light).sort()).toEqual(Object.keys(KR_COLORS).sort());
    expect(Object.keys(KR_TOKENS.dark).sort()).toEqual(Object.keys(KR_COLORS).sort());
  });

  it("공통 부품의 props 가 6절과 같다", () => {
    expectTypeOf(Button).parameter(0).toEqualTypeOf<
      { variant?: "primary" | "secondary" | "link"; href?: string; uxKey?: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>
    >();
    expectTypeOf<PatchTone>().toEqualTypeOf<
      | "kr-saemosi"
      | "kr-yeonjjok"
      | "kr-yeonchija"
      | "kr-yeonssuk"
      | "kr-chija"
      | "kr-ottchil-raised"
      | "kr-jjok-night"
      | "kr-ssuk-night"
    >();
    expectTypeOf<PatchTone>().toExtend<KrColorToken>();
    expectTypeOf(Patch).parameter(0).toEqualTypeOf<{
      tone: PatchTone;
      href?: string;
      uxKey?: string;
      weave?: boolean;
      /** ADR-0148 이 더했다. */
      ahead?: boolean;
      children: ReactNode;
      className?: string;
    }>();
    expectTypeOf(PatchGrid).parameter(0).toEqualTypeOf<{ columns: 1 | 2 | 3; children: ReactNode; className?: string }>();
    expectTypeOf(Field).parameter(0).toEqualTypeOf<
      { label: string; error?: string; uxKey?: string } & InputHTMLAttributes<HTMLInputElement>
    >();
    expectTypeOf(ScreenFrame).parameter(0).toEqualTypeOf<{
      locale: AppLocale;
      pathname: string;
      open: readonly OperatorLocale[];
      title?: ReactNode;
      layout?: "single" | "two-column";
      children: ReactNode;
    }>();
    expectTypeOf(LanguageLinks).parameter(0).toEqualTypeOf<{
      locale: AppLocale;
      pathname: string;
      open: readonly OperatorLocale[];
      uxKeyPrefix: string;
    }>();
    expectTypeOf(Button).returns.toEqualTypeOf<JSX.Element>();
    expectTypeOf(Patch).returns.toEqualTypeOf<JSX.Element>();
    expectTypeOf(PatchGrid).returns.toEqualTypeOf<JSX.Element>();
    expectTypeOf(Field).returns.toEqualTypeOf<JSX.Element>();
    expectTypeOf(ScreenFrame).returns.toEqualTypeOf<JSX.Element>();
    expectTypeOf(LanguageLinks).returns.toEqualTypeOf<JSX.Element>();
  });

  it("언어 주소·말 길이·기능 입구 함수의 꼴이 6절과 같다", () => {
    expectTypeOf(LOCALE_ROUTE_TABLE).toEqualTypeOf<Readonly<Record<OperatorLocale, readonly string[]>>>();
    expectTypeOf(hasLocaleRoute).toEqualTypeOf<(locale: OperatorLocale, pathname: string) => boolean>();
    expectTypeOf(languageAlternateHref).toEqualTypeOf<(pathname: string, from: AppLocale, to: OperatorLocale) => string>();
    expect(Object.keys(LOCALE_ROUTE_TABLE).sort()).toEqual([...OPERATOR_LOCALES].sort());

    expectTypeOf(stretchMessages<{ a: string }>).toEqualTypeOf<(messages: { a: string }, factor: number) => { a: string }>();
    expectTypeOf(textStretchFactor).toEqualTypeOf<(env: Record<string, string | undefined>) => number>();

    expectTypeOf<FeatureEntryKey>().toEqualTypeOf<"newyear" | "manseryeok" | "iljin" | "taekil" | "age" | "hwangap" | "pair_match" | "zodiac_match" | "name_match" | "korean_name">();
    expectTypeOf<FeatureEntry>().toEqualTypeOf<{
      key: FeatureEntryKey;
      covers: readonly FeatureExpressionKey[];
      path: string | null;
      uxKey: string | null;
    }>();
    expectTypeOf(FEATURE_ENTRIES).toEqualTypeOf<readonly FeatureEntry[]>();
    expectTypeOf(openFeatureEntries).toEqualTypeOf<
      (locale: AppLocale, open: readonly OperatorLocale[]) => readonly (FeatureEntry & { href: string })[]
    >();
    expectTypeOf<HomeLayout>().toEqualTypeOf<"dashboard" | "jogakbo">();
  });

  it("뽑기 장면·등급 그림의 꼴이 6절과 같고 simulateDraw 만 동작 칸을 더 받는다", () => {
    expectTypeOf(stickGlyphText).toEqualTypeOf<(no: number) => string>();
    expectTypeOf(escapedSticks).toEqualTypeOf<(state: OmikujiSimState) => number>();
    expectTypeOf(simulateDraw).toEqualTypeOf<
      (input: { engine: "rapier" | "spring"; seed: number; action?: "shake" | "hold" }) => Promise<{
        sticksOut: number;
        escaped: number;
      }>
    >();
    expectTypeOf(SceneFrame).parameter(0).toEqualTypeOf<{
      uxKey?: "ux.crossfate_s3_design_md.02.scene_frame";
      children: (host: HTMLElement | null) => ReactNode;
    }>();
    expectTypeOf(GradeFigure).parameter(0).toEqualTypeOf<{ grade: OmikujiSlipGrade; alt: string; size: "narrow" | "wide" }>();
    expectTypeOf(SceneFrame).returns.toEqualTypeOf<JSX.Element>();
    expectTypeOf(GradeFigure).returns.toEqualTypeOf<JSX.Element>();
  });
});

describe("ADR-0078 6절이 값까지 정한 상수", () => {
  it("모서리·글꼴·첫 화면 판 이름·늘리기 변수 이름이 6절과 같다", () => {
    expect(KR_RADIUS).toEqual({ patch: 0, button: 4 });
    expect(KR_FONT).toEqual({ heading: "Hahmlet", body: "Gothic A1" });
    expect(HOME_LAYOUT).toBe("jogakbo");
    expect(TEXT_STRETCH_ENV).toBe("CF_TEXT_STRETCH");
  });

  it("장면 상수와 장면 칸 크기가 6절과 같다", () => {
    expect(SANTONG_SCENE).toEqual({
      model: "/omikuji/santong/santong.glb",
      boxNode: "Santong",
      woodMaterial: "SantongWood",
      stickNode: "Stick",
      glyphNode: "Glyphs",
      box: { H: 2.2, HOLE: [0, 1.1, 0], APO_IN: 0.43, HALF_IN: 1.03, CAP: 0.022 },
      stick: { L: 1.7, glyphStart: 0.085, glyphGap: 0.074 },
      rapier: { walls: 14, hole: [0.13, 0.07], capOffset: 0.07, penetrationCap: 0.13, spawnRadius: 0.33 },
      fallback: {
        still: "/omikuji/santong/santong.webp",
        top: "/omikuji/santong/santong-top.webp",
        stick: "/omikuji/santong/sangaji.webp",
      },
    });
    expect(SCENE_CANVAS_SIZE).toEqual({ narrow: [294, 330], wide: [464, 476] });
  });
});

describe("ADR-0078 6절 분석 이벤트 허용 값", () => {
  it("home_view 는 두 판 이름을 받고 카드·장면 판 값은 그대로다", () => {
    expect(ANALYTICS_EVENT_PARAM_VALUES.home_view).toEqual({ layout: ["dashboard", "jogakbo"] });
    expect(ANALYTICS_EVENT_PARAM_VALUES.home_card_click).toEqual({ card: ["personal", "group", "match"] });
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_render).toEqual({ render: ["webgl", "fallback", "svg_only"] });
  });

  it.each(["dashboard", "jogakbo"] as const)("home_view 의 layout %s 를 버리지 않는다", (layout) => {
    expect(sanitizeEventParams("home_view", { layout })).toEqual({ layout });
  });
});

describe("새 화면 문구 파일의 자리", () => {
  it.each([
    ["home-jogakbo.json", "homeJogakbo"],
    ["frame.json", "frame"],
    ["omikuji-santong.json", "omikujiSantong"],
  ])("%s 가 한국어·영어에 같은 최상위 키 %s 하나로 있다", (file, key) => {
    for (const locale of ["ko", "en"]) {
      const messages: unknown = JSON.parse(readFileSync(join(REPO_ROOT, "apps/web/i18n", locale, file), "utf8"));
      expect(Object.keys(messages as object)).toEqual([key]);
    }
  });
});
