// @vitest-environment node
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { CALM_CAPTURE_HOLDER, CALM_URL_LINE, CALM_WRAP } from "@/components/omikuji/calm";
import { resultEffectsDue, type DrawStage, type DrawStageState } from "@/components/omikuji/draw-stage";
import { EPIC_20261119_I2_KEYS, MOVED_SCREEN_01, MOVED_SCREEN_02_03, MOVED_UX_KEYS, uxKeyE20261119I2 } from "@/components/omikuji/ux-key";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { OMIKUJI_GRADES, showsMainPath } from "@/server/omikuji/grades";
import { PRICE_PATTERN } from "@/server/omikuji/verses";

const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const SKIP_DIRS = new Set(["node_modules", ".next", ".open-next", "dist", "coverage"]);
const SOURCE_EXT = /\.(ts|tsx|mts)$/;

/** `root` 아래 `.ts`·`.tsx`·`.mts` 정규 파일 경로를 모은다. 빌드 산출물 폴더는 건너뛰고 없는 폴더는 빈 목록이다. */
function sourceFiles(root: string): string[] {
  let names: string[];
  try {
    names = readdirSync(root).sort();
  } catch {
    return [];
  }
  const found: string[] = [];
  for (const name of names) {
    const path = join(root, name);
    const stat = lstatSync(path);
    if (stat.isDirectory()) {
      if (!SKIP_DIRS.has(name)) found.push(...sourceFiles(path));
    } else if (stat.isFile() && SOURCE_EXT.test(name)) {
      found.push(path);
    }
  }
  return found;
}

/** 흉 셋이다. 구현의 `HYUNG_GRADES` 를 읽지 않고 따로 적는다. */
const HYUNG = ["sohyung", "junghyung", "daehyung"] as const;

/** 연출 단계 상태를 만든다. 움직임·응답 여부는 이 판정과 상관없어 고정한다. */
function at(stage: DrawStage): DrawStageState {
  return { stage, motion: "full", responded: false };
}

describe("epic-20261119-i2 결과 효과 시점 (ADR-0050 2.2)", () => {
  it("omikuji result effects due once at done", () => {
    // 막대가 올라오는 순간에는 아직 내지 않는다.
    expect(resultEffectsDue(at("shake"), at("pull"), false)).toBe(false);
    // 막대 단계가 끝나 결과 단계로 넘어오는 순간에 낸다.
    expect(resultEffectsDue(at("pull"), at("done"), false)).toBe(true);
    // 같은 요청 키로 이미 냈으면 다시 넘어와도 내지 않는다.
    expect(resultEffectsDue(at("pull"), at("done"), true)).toBe(false);
    // 결과 단계에 머무는 동안 다시 그려져도 내지 않는다.
    expect(resultEffectsDue(at("done"), at("done"), false)).toBe(false);
  });
});

describe("epic-20261119-i2 흉 결과의 본편 길 (ADR-0050 6절)", () => {
  it("omikuji main path only for non-hyung grades", () => {
    expect(Object.fromEntries(OMIKUJI_GRADES.map((grade) => [grade, showsMainPath(grade)]))).toEqual({
      daeun: true,
      jungun: true,
      soun: true,
      botong: true,
      sohyung: false,
      junghyung: false,
      daehyung: false,
    });
  });

  it("omikuji hyung pool has no burn or price words", () => {
    // 뽑히지 않는 글(retired)도 옛 결과로 읽히므로 함께 본다.
    const texts = HYUNG.flatMap((grade) =>
      OMIKUJI_VERSES_KO[grade].flatMap((verse) =>
        [verse.chojang, verse.jungjang, verse.jongjang, verse.reading, verse.todo].map((text) => ({ at: `${grade}#${verse.no}`, text })),
      ),
    );
    expect(texts.length).toBeGreaterThan(0);
    expect(texts.filter(({ text }) => text.includes("불태") || PRICE_PATTERN.test(text)).map(({ at, text }) => `${at}: ${text}`)).toEqual([]);

    const blankTodo = OMIKUJI_GRADES.flatMap((grade) =>
      OMIKUJI_VERSES_KO[grade].filter((verse) => verse.todo.trim() === "").map((verse) => `${grade}#${verse.no}`),
    );
    expect(blankTodo).toEqual([]);
  });
});

/** UX Key 레지스트리 서른둘이다. `ux/keys.md` 2절 값을 글자째 옮겼고 화면 01 열둘, 02 열셋, 03 일곱이다. */
const KEYS_MD_REGISTRY: readonly string[] = [
  "ux.epic_20261119_i2.01.remaining",
  "ux.epic_20261119_i2.01.sound_toggle",
  "ux.epic_20261119_i2.01.bucket",
  "ux.epic_20261119_i2.01.pulled_stick",
  "ux.epic_20261119_i2.01.gauge",
  "ux.epic_20261119_i2.01.shake_start",
  "ux.epic_20261119_i2.01.hold_draw",
  "ux.epic_20261119_i2.01.waiting_message",
  "ux.epic_20261119_i2.01.fail_message",
  "ux.epic_20261119_i2.01.retry_button",
  "ux.epic_20261119_i2.01.sold_out_message",
  "ux.epic_20261119_i2.01.last_result_link",
  "ux.epic_20261119_i2.02.grade_name",
  "ux.epic_20261119_i2.02.result_art",
  "ux.epic_20261119_i2.02.ink_art",
  "ux.epic_20261119_i2.02.reading",
  "ux.epic_20261119_i2.02.today_task",
  "ux.epic_20261119_i2.02.save_image",
  "ux.epic_20261119_i2.02.save_status",
  "ux.epic_20261119_i2.02.share_button",
  "ux.epic_20261119_i2.02.copy_link",
  "ux.epic_20261119_i2.02.redraw",
  "ux.epic_20261119_i2.02.main_path",
  "ux.epic_20261119_i2.02.not_found_title",
  "ux.epic_20261119_i2.02.not_found_link",
  "ux.epic_20261119_i2.03.shared_date",
  "ux.epic_20261119_i2.03.grade_name",
  "ux.epic_20261119_i2.03.ink_art",
  "ux.epic_20261119_i2.03.reading_summary",
  "ux.epic_20261119_i2.03.join_draw",
  "ux.epic_20261119_i2.03.not_found_title",
  "ux.epic_20261119_i2.03.not_found_link",
];

describe("epic-20261119-i2 UX Key 레지스트리 (ADR-0050 2.1)", () => {
  it("omikuji i2 keys unique and complete", () => {
    expect(KEYS_MD_REGISTRY).toHaveLength(32);
    expect(new Set(KEYS_MD_REGISTRY).size).toBe(32);

    expect([...EPIC_20261119_I2_KEYS]).toEqual(KEYS_MD_REGISTRY);
    expect(new Set(EPIC_20261119_I2_KEYS).size).toBe(32);
    expect(EPIC_20261119_I2_KEYS.filter((key) => !key.startsWith("ux.epic_20261119_i2."))).toEqual([]);

    const screens = ["01", "02", "03"].map((screen) => EPIC_20261119_I2_KEYS.filter((key) => key.split(".")[2] === screen).length);
    expect(screens).toEqual([12, 13, 7]);

    // 함수 결과가 목록의 각 값과 같다. 요소 이름 타입은 화면별로 갈려 문자열로 넘긴다.
    const keyOf = uxKeyE20261119I2 as unknown as (screen: string, element: string) => string;
    const fromFunction = KEYS_MD_REGISTRY.map((key) => {
      const [, , screen = "", ...element] = key.split(".");
      return keyOf(screen, element.join("."));
    });
    expect(fromFunction).toEqual(KEYS_MD_REGISTRY);
  });
});

/** 옛 Key 문자열을 조각을 이어 만든다. 이 파일이 옛 문자열 훑기에 걸리지 않게 한다. */
function oldKey(...parts: string[]): string {
  return parts.join(".");
}

/** `key` 가 `text` 에 낱말째 있는지 본다. 남겨 둔 Key `redraw_past` 가 옮긴 Key `redraw` 에 걸리지 않게 뒤에 낱말 글자가 오면 세지 않는다. */
function holdsKey(text: string, key: string): boolean {
  for (let at = text.indexOf(key); at !== -1; at = text.indexOf(key, at + 1)) {
    if (!/\w/.test(text.charAt(at + key.length))) return true;
  }
  return false;
}

describe("epic-20261119-i2 옮긴 Key (ADR-0050 2.1)", () => {
  it("omikuji moved keys leave no old strings", () => {
    // 낱말 경계 판정이 맞는다. 접두만 같은 남긴 Key 는 안 잡고 따옴표·줄 끝으로 끝나는 옛 Key 는 잡는다.
    expect([holdsKey("a.redraw_past", "a.redraw"), holdsKey('"a.redraw_past" "a.redraw"', "a.redraw"), holdsKey("a.redraw", "a.redraw")]).toEqual([false, true, true]);

    expect(MOVED_UX_KEYS).toHaveLength(55);
    expect(new Set(MOVED_UX_KEYS.map((pair) => pair.from)).size).toBe(55);
    // 도착 값은 모두 새 목록 안이고 옛 문자열은 새 목록에 없다.
    expect(MOVED_UX_KEYS.filter((pair) => !KEYS_MD_REGISTRY.includes(pair.to)).map((pair) => pair.to)).toEqual([]);
    expect(MOVED_UX_KEYS.filter((pair) => KEYS_MD_REGISTRY.includes(pair.from)).map((pair) => pair.from)).toEqual([]);
    // 앞 에픽의 옛 문자열 서른둘이 모두 새 값과 짝이다.
    const prevEpic = KEYS_MD_REGISTRY.map((key) => ({ from: oldKey("ux", "epic_20261119", key.slice("ux.epic_20261119_i2.".length)), to: key }));
    expect(prevEpic.filter(({ from, to }) => !MOVED_UX_KEYS.some((pair) => pair.from === from && pair.to === to))).toEqual([]);

    const readAll = (roots: string[]) =>
      roots
        .flatMap((root) => sourceFiles(join(REPO_ROOT, root)))
        .map((file) => [relative(REPO_ROOT, file).split(sep).join("/"), readFileSync(file, "utf8")] as const);
    // 옛 문자열은 모두 두 접두 중 하나로 시작한다. 파일 수천 개를 쉰다섯 번 훑지 않도록 두 접두가 든 파일만 남긴다.
    const oldPrefixes = [oldKey("ux", "epic_20261119", ""), "ux.omikuji_draw"];
    const allContents = readAll(["apps/web", "test", "integration_test"]).filter(([, text]) => oldPrefixes.some((prefix) => text.includes(prefix)));
    const appContents = allContents.filter(([file]) => file.startsWith("apps/web/"));
    // 훑은 범위가 비지 않았고 읽기가 실제로 된다.
    expect(allContents.some(([file]) => file.startsWith("test/"))).toBe(true);
    expect(appContents.find(([file]) => file === "apps/web/components/omikuji/ux-key.ts")?.[1]).toContain("ux.epic_20261119_i2.01.bucket");

    // 이번 에픽이 옮긴 짝은 `apps/web` 만 본다. 앞 증분 인수 시험(`test`·`integration_test`)은 QA 가 새 Key 로 옮길 때까지 옛 글자를 가진다.
    // ADR-0046 두 짝과 앞 에픽 서른두 짝은 세 경로를 모두 본다.
    const appOnly = new Set<unknown>([...MOVED_SCREEN_01, ...MOVED_SCREEN_02_03]);
    for (const pair of MOVED_UX_KEYS) {
      const contents = appOnly.has(pair) ? appContents : allContents;
      const holders = contents.filter(([, text]) => holdsKey(text, pair.from)).map(([file]) => file);
      expect(holders, `옛 Key ${pair.from} 가 남은 파일`).toEqual([]);
    }
  }, 60_000);
});

/**
 * 고정 px 너비 클래스, 음수 margin, 인라인 너비다. 한 군데라도 있으면 좁은 화면에서 가로로 넘칠 수 있다.
 * 음수 margin 은 `sm:`·`[&>p]:` 같은 접두가 붙은 꼴도 잡는다. React 는 style 의 숫자 너비를 px 로 읽어서 `style={{ width: 320 }}` 꼴도 본다.
 */
const OVERFLOW_PRONE: ReadonlyArray<readonly [string, RegExp]> = [
  ["고정 px 너비 클래스", /\b(?:min-|max-)?w-\[[0-9.]+px\]/],
  ["음수 margin", /(?<![\w-])-m[xytblr]?-(?:[0-9[]|px\b)/],
  ["인라인 px 너비", /(?:min-|max-)?[wW]idth\s*:\s*['"]?[0-9.]+px/],
  ["인라인 숫자 너비", /style=\{\{[^}]*?[wW]idth\s*:\s*[0-9.]+\s*[,}]/],
];

/** 블록 주석과 줄 주석을 뺀다. 문자열 안의 `//`(주소)는 앞이 `:` 라서 남긴다. */
function stripComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => line.replace(/(^|[^:])\/\/.*$/, "$1"))
    .join("\n");
}

/** 낱말 `parts` 가운데 클래스 문자열 `value` 에 없는 것이다. `[overflow-wrap:anywhere]` 같은 임의 값 꼴도 받는다. */
function missingClassWords(value: string, parts: readonly string[]): string[] {
  const words = value.split(/\s+/).filter((word) => word !== "");
  return parts.filter((part) => !words.includes(part) && !words.includes(`[${part}]`));
}

describe("epic-20261119-i2 넘침 방지 (ADR-0050 2.4)", () => {
  it("omikuji screens have no overflow-prone classes", () => {
    // 훑는 정규식이 실제로 맞는지 양성과 음성 견본으로 먼저 본다. 안 그러면 0건이 아무것도 증명하지 않는다.
    const hitsOf = (sample: string) => OVERFLOW_PRONE.filter(([, pattern]) => pattern.test(sample)).map(([label]) => label);
    expect(["w-[320px]", ' className="-mt-2"', "sm:-mx-4", "[&>p]:-mt-2", "style={{ width: '320px' }}", "style={{ maxWidth: 320 }}"].map(hitsOf)).toEqual([
      ["고정 px 너비 클래스"],
      ["음수 margin"],
      ["음수 margin"],
      ["음수 margin"],
      ["인라인 px 너비"],
      ["인라인 숫자 너비"],
    ]);
    // 캔버스 크기처럼 style 밖의 숫자 너비와 % 너비는 넘침 위험이 아니다.
    expect(["w-full max-w-md", 'className="mt-2 gap-2"', "style={{ maxWidth: '100%' }}", "{ width: 1080, height: 1350 }"].map(hitsOf)).toEqual([[], [], [], []]);

    const componentDir = join(REPO_ROOT, "apps/web/components/omikuji");
    const routes = ["app/[locale]/omikuji/page.tsx", "app/[locale]/omikuji/result/[day]/[n]/page.tsx", "app/[locale]/omikuji/s/[shareId]/page.tsx"].map((route) =>
      join(REPO_ROOT, "apps/web", route),
    );
    const files = [
      ...sourceFiles(componentDir).filter((file) => !file.includes(`${sep}__tests__${sep}`) && !file.endsWith(`${sep}ux-key.ts`)),
      ...routes,
    ];
    expect(files.length).toBeGreaterThan(routes.length);
    const sources = files.map((file) => [relative(REPO_ROOT, file).split(sep).join("/"), stripComments(readFileSync(file, "utf8"))] as const);

    for (const [label, pattern] of OVERFLOW_PRONE) {
      const hits = sources.filter(([, text]) => pattern.test(text)).map(([file, text]) => `${file}: ${pattern.exec(text)?.[0].trim()}`);
      expect(hits, `${label}이 든 파일`).toEqual([]);
    }

    // `whitespace-nowrap` 은 calm.ts 의 `CALM_URL_LINE` 정의 한 곳뿐이다.
    const nowrap = sources.map(([file, text]) => `${file}=${(text.match(/whitespace-nowrap/g) ?? []).length}`).filter((entry) => !entry.endsWith("=0"));
    expect(nowrap).toEqual(["apps/web/components/omikuji/calm.ts=1"]);

    for (const [name, value] of [["CALM_WRAP", CALM_WRAP], ["CALM_URL_LINE", CALM_URL_LINE], ["CALM_CAPTURE_HOLDER", CALM_CAPTURE_HOLDER]] as const) {
      expect(value.trim().length, `${name} 길이`).toBeGreaterThan(0);
    }
    expect(missingClassWords(CALM_WRAP, ["break-keep", "overflow-wrap:anywhere"])).toEqual([]);
  }, 60_000);
});

/** 연출 단계 이름과 개인 값 글자다. 매개변수 값에 이 글자가 들어가면 안 된다. */
const STAGE_WORDS = ["idle", "shake", "pull", "done"];
const PERSONAL_PATTERNS = [/\d{4}[-./]?\d{1,2}[-./]?\d{1,2}/, /wish|token|birth/i, /소원|생년월일/];

/**
 * 매개변수 허용 값에서 연출 단계 이름이나 개인 값 글자가 든 것을 `칸: 값` 으로 모은다.
 * `input` 의 허용 값 `shake` 는 단계 이름과 글자가 같아 구조 겹이 따로 보고 이 검사는 그 칸을 건너뛴다.
 */
function contentLeaks(values: Readonly<Record<string, readonly string[]>>): string[] {
  return Object.entries(values)
    .filter(([name]) => name !== "input")
    .flatMap(([name, list]) =>
      list
        .filter((value) => STAGE_WORDS.some((word) => value.includes(word)) || PERSONAL_PATTERNS.some((pattern) => pattern.test(value)))
        .map((value) => `${name}: ${value}`),
    );
}

describe("epic-20261119-i2 뽑기 이벤트 매개변수 (ADR-0050 2.5)", () => {
  it("omikuji draw params exclude personal values", () => {
    // 내용 검사가 실제로 걸러 낸다. 견본에서 단계 이름·날짜·소원 글자는 잡히고 `input` 칸과 허용 값은 안 잡힌다.
    expect(contentLeaks({ visit: ["pull"], grade: ["19900101"], draw_index: ["wish"] })).toEqual(["visit: pull", "grade: 19900101", "draw_index: wish"]);
    expect(contentLeaks({ input: ["shake", "alt"], grade: ["daeun"], draw_index: ["1"] })).toEqual([]);

    const names: readonly string[] = ANALYTICS_EVENT_PARAMS.omikuji_draw;
    const required = ["grade", "draw_index", "input"];
    expect(required.filter((name) => !names.includes(name))).toEqual([]);
    // PRD 의 셋에 정본이 더한 `visit` 과 ADR-0057 2.7 이 더한 그린 판 `render` 까지만 허용한다.
    expect(names.filter((name) => ![...required, "visit", "render"].includes(name))).toEqual([]);

    // 구조 겹: 허용 값 표의 칸이 매개변수 이름 안이고 `input` 은 구조 값(`shake`·`alt`)뿐이다.
    const values = ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw;
    expect(values).toBeDefined();
    expect(Object.keys(values ?? {}).filter((name) => !names.includes(name))).toEqual([]);
    expect([...(values?.input ?? [])].sort()).toEqual(["alt", "shake"]);

    // 내용 겹: 나머지 칸에는 단계 이름과 개인 값 글자가 없다. 검사한 칸이 비지 않았다는 것도 본다.
    const checked = Object.entries(values ?? {}).filter(([name]) => name !== "input");
    expect(checked.length).toBeGreaterThan(0);
    expect(contentLeaks(values ?? {})).toEqual([]);
  });
});
