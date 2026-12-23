// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  CALM_CONTROL_PX,
  CALM_OUTLINE,
  CALM_PRIMARY,
  CALM_REMAINING_ROW,
  CALM_SERVICE_NAME_LINE,
  CALM_TOGGLE,
  calmControlKind,
} from "@/components/omikuji/calm";
import { shouldFocusLastResult } from "@/components/omikuji/draw-state";
import { OmikujiServiceNameLine } from "@/components/omikuji/OmikujiServiceNameLine";
import { EPIC_20261119_I2_KEYS, UX_KEY_MAIN_PATH_GUIDE } from "@/components/omikuji/ux-key";
import {
  ACCEPTANCE_SELF_EXCLUDE,
  OMIKUJI_ACCEPTANCE_BASELINE,
  acceptanceDirOf,
  acceptanceFilterArgs,
} from "@/test-support/acceptance-run";

// 구현 상수를 읽지 않고 ADR-0052 6절의 여덟 키를 따로 적는다.
const EIGHT_DIRS = [
  "test/acceptance/omikuji-draw-i2",
  "test/acceptance/omikuji-draw-i3",
  "test/acceptance/omikuji-draw-i4",
  "test/acceptance/omikuji-draw-i5",
  "test/acceptance/omikuji-draw",
  "test/acceptance/epic-20261119",
  "test/acceptance/epic-20261119-i2",
  "integration_test/acceptance/omikuji-draw",
];

describe("epic-20261119-i3 앞 증분 인수 시험 기준 (ADR-0052 2.1)", () => {
  it("omikuji acceptance baseline lists eight directories", () => {
    expect(Object.keys(OMIKUJI_ACCEPTANCE_BASELINE).sort()).toEqual([...EIGHT_DIRS].sort());
    for (const value of Object.values(OMIKUJI_ACCEPTANCE_BASELINE)) {
      expect(Number.isInteger(value) && value >= 1).toBe(true);
    }
  });

  it("omikuji acceptance dirs keep their boundary", () => {
    expect(ACCEPTANCE_SELF_EXCLUDE).toBe("**/acceptance/epic-20261119-i3/**");
    expect(acceptanceFilterArgs(EIGHT_DIRS)).toEqual([
      ...EIGHT_DIRS.map((dir) => `${dir}/`),
      "--exclude",
      "**/acceptance/epic-20261119-i3/**",
    ]);

    const root = "/r/apps/web";
    for (const dir of EIGHT_DIRS) {
      expect(acceptanceDirOf(`${root}/${dir}/a.test.tsx`, EIGHT_DIRS)).toBe(dir);
    }
    expect(acceptanceDirOf(`${root}/test/acceptance/epic-20261119-i3/c.test.ts`, EIGHT_DIRS)).toBeNull();
    // 이름 앞머리만 같은 디렉터리로 새지 않는다.
    expect(acceptanceDirOf(`${root}/test/acceptance/epic-20261119-i2/b.test.ts`, ["test/acceptance/epic-20261119"])).toBeNull();
    expect(
      acceptanceDirOf(`${root}/integration_test/acceptance/omikuji-draw/b.test.ts`, ["test/acceptance/omikuji-draw"]),
    ).toBeNull();
    // 한 파일이 두 키에 맞으면 던진다.
    expect(() =>
      acceptanceDirOf(`${root}/test/acceptance/omikuji-draw/a.test.ts`, ["test/acceptance/omikuji-draw", "acceptance/omikuji-draw"]),
    ).toThrow();
  });
});

function words(className: string): string[] {
  return className.split(/\s+/).filter((word) => word !== "");
}

const WEB_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
/** 세 화면 소스를 훑는 디렉터리다. 라우트 디렉터리 하나 아래에 뽑기·결과·공유 세 라우트가 있다. */
const SCREEN_DIRS = ["components/omikuji", "app/[locale]/omikuji"];

/** 주석을 지운 소스다. 주석에 적은 낱말은 화면에 나가지 않아 세지 않는다. */
function sourceOf(relativePath: string): string {
  return readFileSync(`${WEB_ROOT}${relativePath}`, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => line.replace(/(^|[^:])\/\/.*$/, "$1"))
    .join("\n");
}

/** 디렉터리 아래 `.ts`·`.tsx` 파일의 앱 기준 경로다. `__tests__` 는 뺀다. */
function screenFiles(dir: string): string[] {
  return readdirSync(`${WEB_ROOT}${dir}`, { recursive: true, encoding: "utf8" })
    .filter((path) => /\.tsx?$/.test(path) && !path.split("/").includes("__tests__"))
    .map((path) => `${dir}/${path}`);
}

describe("epic-20261119-i3 차분한 화면 (ADR-0052 6절)", () => {
  it("omikuji calm controls spell radius and height", () => {
    for (const constant of [CALM_PRIMARY, CALM_OUTLINE, CALM_TOGGLE]) {
      expect(words(constant).filter((word) => word.startsWith("rounded-"))).toEqual(["rounded-[8px]"]);
    }
    expect(words(CALM_PRIMARY)).toContain("min-h-[52px]");
    for (const constant of [CALM_OUTLINE, CALM_TOGGLE, CALM_REMAINING_ROW]) {
      expect(words(constant)).toContain("min-h-[44px]");
    }
    expect(CALM_CONTROL_PX).toEqual({ radius: 8, primaryMinHeight: 52, outlineMinHeight: 44, toggleMinHeight: 44 });

    expect(calmControlKind(CALM_PRIMARY)).toBe("primary");
    expect(calmControlKind(CALM_OUTLINE)).toBe("outline");
    expect(calmControlKind(CALM_TOGGLE)).toBe("toggle");
    expect(calmControlKind(`${CALM_OUTLINE} mt-8 w-full`)).toBe("outline");
    expect(calmControlKind("")).toBeNull();
    expect(calmControlKind("rounded-full")).toBeNull();
    // 낱말 하나가 빠지면 어느 종류에도 맞지 않는다.
    for (const constant of [CALM_PRIMARY, CALM_OUTLINE, CALM_TOGGLE]) {
      expect(calmControlKind(words(constant).filter((word) => word !== "rounded-[8px]").join(" "))).toBeNull();
    }
    // 둘 이상에 맞으면 주 버튼, 토글, 테두리 버튼 순서로 고른다.
    expect(calmControlKind(`${CALM_OUTLINE} ${CALM_TOGGLE} ${CALM_PRIMARY}`)).toBe("primary");
    expect(calmControlKind(`${CALM_OUTLINE} ${CALM_TOGGLE}`)).toBe("toggle");
  });

  it("omikuji i3 guide key stays outside the i2 list", () => {
    expect(UX_KEY_MAIN_PATH_GUIDE).toBe("ux.epic_20261119_i3.02.main_path_guide");
    expect(EPIC_20261119_I2_KEYS).not.toContain(UX_KEY_MAIN_PATH_GUIDE);
    expect(EPIC_20261119_I2_KEYS).toHaveLength(32);
  });

  it("omikuji focus moves only on sold-out response", () => {
    expect(shouldFocusLastResult("loading", "exhausted")).toBe(true);
    expect(shouldFocusLastResult("idle", "exhausted")).toBe(false);
    expect(shouldFocusLastResult("exhausted", "exhausted")).toBe(false);
    expect(shouldFocusLastResult("loading", "error")).toBe(false);
    expect(shouldFocusLastResult("loading", "offline")).toBe(false);
  });

  it("omikuji service name line is plain text", () => {
    const lineWords = words(CALM_SERVICE_NAME_LINE);
    for (const word of ["font-display", "text-[17px]", "font-normal", "leading-[1.5]", "py-[10px]", "border-b", "mb-4"]) {
      expect(lineWords).toContain(word);
    }
    expect(lineWords.filter((word) => word.startsWith("rounded-") || word.startsWith("min-h-"))).toEqual([]);
    expect(calmControlKind(CALM_SERVICE_NAME_LINE)).toBeNull();

    const html = renderToStaticMarkup(createElement(OmikujiServiceNameLine));
    expect(html.match(/<p[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/^<p[^>]*>교차운세<\/p>$/);
    expect(html).not.toMatch(/<a[\s>]|<button[\s>]|<h[1-6][\s>]|data-ux-key|tabindex/i);
  });

  it("omikuji screens have no pill controls", () => {
    const files = SCREEN_DIRS.flatMap(screenFiles);
    // 훑는 목록이 비면 아무것도 보지 않고 통과하므로 세 화면 파일이 들었는지 먼저 본다.
    expect(files).toEqual(
      expect.arrayContaining([
        "components/omikuji/OmikujiDrawPanel.tsx",
        "components/omikuji/OmikujiResult.tsx",
        "app/[locale]/omikuji/page.tsx",
        "app/[locale]/omikuji/result/[day]/[n]/page.tsx",
        "app/[locale]/omikuji/s/[shareId]/page.tsx",
      ]),
    );

    const sources = files.map((file) => [file, sourceOf(file)] as const);
    expect(sources.filter(([, text]) => text.includes("rounded-full")).map(([file]) => file)).toEqual([]);
    expect(
      sources.filter(([, text]) => /\b(buttonPrimary|buttonSecondary|buttonOutline)\b/.test(text)).map(([file]) => file),
    ).toEqual([]);
  });

  it("뽑기 화면마다 공통 틀을 한 번만 두른다", () => {
    const counts = [
      "app/[locale]/omikuji/page.tsx",
      "app/[locale]/omikuji/result/[day]/[n]/page.tsx",
      "app/[locale]/omikuji/result/[day]/[n]/not-found.tsx",
      "app/[locale]/omikuji/s/[shareId]/page.tsx",
      "components/omikuji/OmikujiResult.tsx",
      "components/omikuji/OmikujiResultNotFound.tsx",
      "components/omikuji/OmikujiShareNotFound.tsx",
      "components/omikuji/OmikujiDrawPanel.tsx",
      "components/omikuji/OmikujiShared.tsx",
    ].map((file) => [file, (sourceOf(file).match(/<ScreenFrame\b/g) ?? []).length]);

    // 서비스 이름은 공통 틀이 보인다(ADR-0078 6절). 틀은 라우트 파일에서 한 번 두르고 그 안에 놓이는 본문은 두르지 않는다.
    expect(counts).toEqual([
      ["app/[locale]/omikuji/page.tsx", 1],
      ["app/[locale]/omikuji/result/[day]/[n]/page.tsx", 1],
      ["app/[locale]/omikuji/result/[day]/[n]/not-found.tsx", 1],
      ["app/[locale]/omikuji/s/[shareId]/page.tsx", 1],
      ["components/omikuji/OmikujiResult.tsx", 0],
      ["components/omikuji/OmikujiResultNotFound.tsx", 0],
      ["components/omikuji/OmikujiShareNotFound.tsx", 0],
      ["components/omikuji/OmikujiDrawPanel.tsx", 0],
      ["components/omikuji/OmikujiShared.tsx", 0],
    ]);
    for (const page of ["app/[locale]/omikuji/page.tsx", "app/[locale]/omikuji/s/[shareId]/page.tsx"]) {
      expect(sourceOf(page)).not.toContain("meta.brand");
    }
  });
});
