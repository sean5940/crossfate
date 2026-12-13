/**
 * ADR-0055 6절이 정한 새 공개 이름이 모두 있는지 확인한다(선례 `adr-0054-exports.test.ts`).
 * 「실제」 는 몸체가 있는 심볼이고 「타입」 은 값이 없는 타입 이름이다. TASK-1 이 스텁 다섯의 몸체를 채웠다.
 * 함수의 반환값은 여기서 단언하지 않는다. 동작은 각 모듈 곁의 시험과 인수 시험이 본다.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { JSX, ReactNode } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";

import type { AppLocale } from "../../i18n/config";
import {
  HOME_OMIKUJI_ENTRY_COPY_KO,
  HOME_OMIKUJI_ENTRY_LOCALES,
  HOME_OMIKUJI_ENTRY_PLACEMENT,
  HOME_OMIKUJI_ENTRY_UX_KEYS,
  homeOmikujiEntryHref,
  type HomeOmikujiEntryCopy,
} from "../../components/home/omikuji-entry";
import { HomeOmikujiEntry, type HomeOmikujiEntryProps } from "../../components/home/HomeOmikujiEntry";
import { HomeOmikujiEntryLink, type HomeOmikujiEntryLinkProps } from "../../components/home/HomeOmikujiEntryLink";
import {
  ReleaseBuildEnvError,
  assertReleaseMeasurementId,
  bundleHasMeasurementId,
} from "../../scripts/release/measurement-id-check";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

type Status = "실제" | "스텁" | "타입";

const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "apps/web/components/home/omikuji-entry.ts",
    [
      ["HOME_OMIKUJI_ENTRY_LOCALES", "실제"],
      ["HOME_OMIKUJI_ENTRY_UX_KEYS", "실제"],
      ["HOME_OMIKUJI_ENTRY_PLACEMENT", "실제"],
      ["HomeOmikujiEntryCopy", "타입"],
      ["HOME_OMIKUJI_ENTRY_COPY_KO", "실제"],
      ["homeOmikujiEntryHref", "실제"],
    ],
  ],
  [
    "apps/web/components/home/HomeOmikujiEntry.tsx",
    [
      ["HomeOmikujiEntryProps", "타입"],
      ["HomeOmikujiEntry", "실제"],
    ],
  ],
  [
    "apps/web/components/home/HomeOmikujiEntryLink.tsx",
    [
      ["HomeOmikujiEntryLinkProps", "타입"],
      ["HomeOmikujiEntryLink", "실제"],
    ],
  ],
  [
    "apps/web/scripts/release/measurement-id-check.ts",
    [
      ["ReleaseBuildEnvError", "실제"],
      ["assertReleaseMeasurementId", "실제"],
      ["bundleHasMeasurementId", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|class|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0055 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(join(REPO_ROOT, file), "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("한 파일 안에서 표의 이름이 서로 겹치지 않는다", () => {
    const repeated = EXPORT_TABLE.flatMap(([file, names]) =>
      names.filter(([name], index) => names.findIndex(([other]) => other === name) !== index).map(([name]) => `${file}:${name}`),
    );
    expect(repeated).toEqual([]);
  });

  it("입구 링크는 클라이언트 컴포넌트이고 입구 묶음은 서버 컴포넌트다", () => {
    const link = readFileSync(join(REPO_ROOT, "apps/web/components/home/HomeOmikujiEntryLink.tsx"), "utf8");
    const entry = readFileSync(join(REPO_ROOT, "apps/web/components/home/HomeOmikujiEntry.tsx"), "utf8");
    expect(link.trimStart().startsWith('"use client"')).toBe(true);
    expect(entry).not.toMatch(/^["']use client["']/m);
  });

  it("측정 ID 검사 모듈은 node 가 바로 돌 수 있게 `@/` 별칭을 쓰지 않는다", () => {
    const source = readFileSync(join(REPO_ROOT, "apps/web/scripts/release/measurement-id-check.ts"), "utf8");
    expect(source).not.toMatch(/from ["']@\//);
  });
});

describe("ADR-0055 실제 심볼의 값", () => {
  it("입구를 그리는 언어는 한국어 하나다", () => {
    expect(HOME_OMIKUJI_ENTRY_LOCALES).toEqual(["ko"]);
  });

  it("입구 Key 둘이 레지스트리 값과 같다", () => {
    expect(HOME_OMIKUJI_ENTRY_UX_KEYS).toEqual({
      lead: "ux.ko_omikuji_2026_11.01.omikuji_entry_lead",
      link: "ux.ko_omikuji_2026_11.01.omikuji_entry",
    });
  });

  it("누름 이벤트의 자리 값은 home 이다", () => {
    expect(HOME_OMIKUJI_ENTRY_PLACEMENT).toBe("home");
  });

  it("한국어 입구 문구는 승인된 두 문장 그대로다", () => {
    expect(HOME_OMIKUJI_ENTRY_COPY_KO).toEqual({
      lead: "생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요.",
      link: "흔들어 오늘의 운세 뽑기",
    });
  });

  it("측정 ID 오류는 Error 이고 변수 이름과 까닭 칸을 갖되 메시지에 값을 싣지 않는다", () => {
    for (const reason of ["missing", "malformed", "not_in_bundle"] as const) {
      const error = new ReleaseBuildEnvError(reason);
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(ReleaseBuildEnvError);
      expect(error.variable).toBe("GA4_MEASUREMENT_ID");
      expect(error.reason).toBe(reason);
      expect(error.message).not.toMatch(/G-[A-Z0-9]/);
    }
  });
});

describe("ADR-0055 스텁 심볼의 꼴", () => {
  it("함수 이름들이 함수다", () => {
    for (const fn of [homeOmikujiEntryHref, HomeOmikujiEntry, HomeOmikujiEntryLink, assertReleaseMeasurementId, bundleHasMeasurementId]) {
      expect(typeof fn).toBe("function");
    }
  });

  it("시그니처가 6절과 같다", () => {
    expectTypeOf(homeOmikujiEntryHref).parameters.toEqualTypeOf<[AppLocale]>();
    expectTypeOf(homeOmikujiEntryHref).returns.toEqualTypeOf<string | null>();

    expectTypeOf<HomeOmikujiEntryCopy>().toEqualTypeOf<{ lead: string; link: string }>();
    expectTypeOf<HomeOmikujiEntryProps>().toEqualTypeOf<{ locale: AppLocale; copy?: HomeOmikujiEntryCopy }>();
    expectTypeOf(HomeOmikujiEntry).parameters.toEqualTypeOf<[HomeOmikujiEntryProps]>();
    expectTypeOf(HomeOmikujiEntry).returns.toEqualTypeOf<JSX.Element | null>();

    expectTypeOf<HomeOmikujiEntryLinkProps>().toEqualTypeOf<{ href: string; className?: string; children: ReactNode }>();
    expectTypeOf(HomeOmikujiEntryLink).parameters.toEqualTypeOf<[HomeOmikujiEntryLinkProps]>();
    expectTypeOf(HomeOmikujiEntryLink).returns.toEqualTypeOf<JSX.Element>();

    expectTypeOf(assertReleaseMeasurementId).parameters.toEqualTypeOf<[Readonly<Record<string, string | undefined>>]>();
    expectTypeOf(assertReleaseMeasurementId).returns.toEqualTypeOf<string>();
    expectTypeOf(bundleHasMeasurementId).parameters.toEqualTypeOf<[string, string]>();
    expectTypeOf(bundleHasMeasurementId).returns.toEqualTypeOf<Promise<boolean>>();

    // ADR-0064 6절이 두 소유 확인 이름을 더했다. 까닭만 넘기면 지금처럼 GA4_MEASUREMENT_ID 다(위 시험).
    expectTypeOf<ReleaseBuildEnvError["variable"]>().toEqualTypeOf<
      "GA4_MEASUREMENT_ID" | "GOOGLE_SITE_VERIFICATION" | "NAVER_SITE_VERIFICATION"
    >();
    expectTypeOf<ReleaseBuildEnvError["reason"]>().toEqualTypeOf<"missing" | "malformed" | "not_in_bundle">();
  });
});
