// @vitest-environment node
/**
 * UX Key 정리와 흉 끝맺음 검사 인수 시험이다. TC-omikuji-draw-i5-001·002 를 다룬다(oracle: integration).
 * 001 은 시험·헬퍼 소스에 첫 증분 꾹 눌러서 뽑기 단추의 옛 Key 가 없고 현재 Key 로 그 단추를 찾으며 옮긴 Key 목록에 그 쌍이 있는지 본다.
 * 002 는 흉 끝맺음 검사가 같은 끝 어절 4편 이상이나 걷혀요로 끝나는 풀이를 위반으로 내고 실제 풀은 위반이 없으며 바뀌지 않는지 본다.
 *
 * 관측 항목 (1)(2)(3)… 은 TC 마다 `it` 하나 안에서 `runSteps` 로 차례로 돈다. 앞 항목이 실패해도 뒤 항목이 돌고 하나라도 실패하면 AssertionError 로 끝난다.
 * 이름은 TC-ID 로 시작하고 끝에 항목 표지를 단다.
 * 머리 단언은 이 파일의 TC 가 쓰는 값(`uxKeyI4`·흉 끝맺음 상수·`endWordOf` 성질)만 견준다. `uxKeyI5` 와 저장 상태 문단 쌍은 보지 않는다.
 * 옛 Key 는 support 상수(조각 이어 붙이기)에서만 가져온다. 글자째 적으면 이 파일이 소스 훑기에 걸린다.
 */

import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { MOVED_UX_KEYS, uxKeyI4 } from "@/components/omikuji/ux-key";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { HYUNG_CLOSING_CLEAR_MAX, HYUNG_CLOSING_MAX_SAME, hyungClosingViolations } from "@/server/omikuji/verses";
import { hyungPoolWithClosings } from "@/test-support/omikuji";

import { HYUNG, OLD_HOLD } from "./support/constants";
import { endWordOf, runSteps } from "./support/helpers";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

// ---- TC-omikuji-draw-i5-001 ----

/** 첫 증분 단추 Key 가 이 증분 앞에서 한 번 옮겨 간 값이다(테스트 안 독립 상수). 옮긴 Key 쌍의 `to` 다. */
const NEW_HOLD = "ux.omikuji_draw_i4.01.hold_draw";
/**
 * 지금 꾹 눌러서 뽑기 단추 Key 다(테스트 안 독립 상수). epic-20261119 가 단추 Key 를 한 번 더 옮겼다(ADR-0047 6절).
 * 인수 시험이 단추를 찾는 값이라 (2)가 이 값이 시험에 나온 횟수를 센다.
 */
const CURRENT_HOLD = "ux.epic_20261119_i2.01.hold_draw";

const SELF = fileURLToPath(import.meta.url);
const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const ACC_I2 = join(REPO_ROOT, "test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts");
const ACC_I2_SUPPORT = join(REPO_ROOT, "test/acceptance/omikuji-draw-i2/support");

const SKIP_DIRS = new Set(["node_modules", ".next", ".open-next", "dist", "coverage"]);
const SOURCE_EXT = /\.(ts|tsx|mts)$/;

/** `path` 가 디렉터리면 참이다. 없으면 거짓이다. */
function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

/** `path` 가 정규 파일이면 참이다. 없거나 심볼릭 링크면 거짓이다. */
function isRegularFile(path: string): boolean {
  try {
    return lstatSync(path).isFile();
  } catch {
    return false;
  }
}

/** `root` 아래 `.ts`·`.tsx`·`.mts` 정규 파일을 모두 모은다. 빌드 산출물 디렉터리와 이 파일 자신은 뺀다. 없는 디렉터리는 빈 목록이다. */
function sourceFiles(root: string): string[] {
  if (!isDir(root)) return [];
  const found: string[] = [];
  for (const name of readdirSync(root)) {
    const path = join(root, name);
    if (isDir(path)) {
      if (!SKIP_DIRS.has(name)) found.push(...sourceFiles(path));
    } else if (SOURCE_EXT.test(name) && isRegularFile(path) && path !== SELF) {
      found.push(path);
    }
  }
  return found;
}

/** `text` 안에 `needle` 이 몇 번 나오는지 센다. */
function occurrences(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

/** TC-001 의 전제다: 현재 Key 상수가 Key 함수 값과 같고 읽을 앞 증분 공유 페이지 시험과 헬퍼 디렉터리가 있다. */
function assertTc001Premise(): void {
  expect(uxKeyI4("01", "hold_draw"), "전제: uxKeyI4('01', 'hold_draw')").toBe(NEW_HOLD);
  expect(isRegularFile(ACC_I2), `전제: ${relative(REPO_ROOT, ACC_I2)} 이 있다`).toBe(true);
  expect(isDir(ACC_I2_SUPPORT), `전제: ${relative(REPO_ROOT, ACC_I2_SUPPORT)} 디렉터리가 있다`).toBe(true);
}

describe("TC-omikuji-draw-i5-001 앞 증분 UX Key 정리", () => {
  it("TC-omikuji-draw-i5-001 옛 단추 Key 가 없고 현재 Key 로 단추를 찾으며 옮긴 Key 쌍이 있다 (1)(2)(3)", async () => {
    assertTc001Premise();
    await runSteps([
      ["(1)", tc001Item1],
      ["(2)", tc001Item2],
      ["(3)", tc001Item3],
    ]);
  });
});

function tc001Item1(): void {
  {
    const files = [...sourceFiles(join(REPO_ROOT, "test")), ...sourceFiles(join(REPO_ROOT, "integration_test"))];
    expect(files.length, "(1) 훑은 파일 수").toBeGreaterThan(0);

    const holders = files.filter((file) => readFileSync(file, "utf8").includes(OLD_HOLD)).map((file) => relative(REPO_ROOT, file));
    expect(holders, "(1) 옛 단추 Key 가 든 파일").toEqual([]);
  }
}

function tc001Item2(): void {
  {
    // 테스트 계획은 앞 증분 공유 페이지 시험(ACC_I2)과 그 support/ 만 보라 했지만 그 둘에는 단추 Key 가 없다.
    // 그래서 S4a 주(context/TASK-0d.md 2절)대로 대상을 test/acceptance·integration_test/acceptance 아래 시험·헬퍼 전체로 넓힌다.
    const files = [...sourceFiles(join(REPO_ROOT, "test/acceptance")), ...sourceFiles(join(REPO_ROOT, "integration_test/acceptance"))];
    expect(files.length, "(2) 훑은 파일 수").toBeGreaterThan(0);

    const count = files.reduce((sum, file) => sum + occurrences(readFileSync(file, "utf8"), CURRENT_HOLD), 0);
    expect(count, "(2) 인수 시험·헬퍼에 현재 단추 Key 가 나온 횟수").toBeGreaterThanOrEqual(1);
  }
}

function tc001Item3(): void {
  expect(Array.isArray(MOVED_UX_KEYS), "(3) MOVED_UX_KEYS 가 배열이다").toBe(true);

  // 도착 값은 이 증분(epic-20261119-i2)이 옮긴 현재 단추 Key 다. ADR-0050 2.6 이 `MOVED_UX_KEYS` 의 `to` 를 모두 새 목록 안으로 정한다.
  const pairs = (Array.isArray(MOVED_UX_KEYS) ? MOVED_UX_KEYS : []).filter((pair) => pair.from === OLD_HOLD && pair.to === CURRENT_HOLD);
  expect(pairs, "(3) 옛 단추 Key → 현재 단추 Key 쌍").toHaveLength(1);
}

// ---- TC-omikuji-draw-i5-002 ----

type VersePool = Readonly<Record<string, readonly { reading: string; retired?: boolean }[] | undefined>>;

/** 서로 다른 닫는 말 열두 개다(테스트 안 독립 상수). `와요`·`걷혀요` 는 없다. */
const DISTINCT = ["있어요", "좋아요", "괜찮아요", "쉬어요", "맞아요", "돌아와요", "남아요", "풀려요", "깊어요", "가벼워요", "따뜻해요", "고요해요"] as const;

/** 시험 전에 적어 둔 실제 풀의 지문이다. */
const SNAPSHOT = JSON.stringify(OMIKUJI_VERSES_KO);

/** 흉 세 단계에서 `retired` 가 아닌 풀이의 끝 어절별 편수다. */
function endWordCounts(pool: VersePool): Map<string, number> {
  const counts = new Map<string, number>();
  for (const grade of HYUNG) {
    for (const verse of pool[grade] ?? []) {
      if (verse.retired === true) continue;
      const word = endWordOf(verse.reading);
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  return counts;
}

/** 끝 어절별 편수 가운데 가장 큰 값이다. 비었으면 0 이다. */
function maxCount(counts: Map<string, number>): number {
  return Math.max(0, ...counts.values());
}

/** 흉 풀이를 셀 때 넘긴 풀이 수와 실제로 센 풀이 수가 같아야 분포 단언이 뜻을 가진다. */
function totalCount(counts: Map<string, number>): number {
  return [...counts.values()].reduce((sum, n) => sum + n, 0);
}

/** TC-002 의 전제다: 테스트 안 끝 어절 판정이 약속대로 움직이고 닫는 말 목록이 서로 다른 열두 개다. */
function assertTc002Premise(): void {
  expect(endWordOf("오늘은 쉬어 가요. 구름은 내일이면 걷혀요."), "전제: endWordOf 걷혀요").toBe("걷혀요");
  expect(endWordOf("이미 충분히 잘하고 있어요!"), "전제: endWordOf 있어요").toBe("있어요");
  expect(new Set(DISTINCT).size, "전제: DISTINCT 가 서로 다른 열두 개다").toBe(12);
  expect(DISTINCT.filter((word) => word === "와요" || word === "걷혀요"), "전제: DISTINCT 에 와요·걷혀요가 없다").toEqual([]);
}

const SAME_FOUR = ["와요", "와요", "와요", "와요", ...DISTINCT.slice(0, 5)];
const SAME_THREE = ["와요", "와요", "와요", ...DISTINCT.slice(0, 6)];
const ONE_CLEAR = ["걷혀요", ...DISTINCT.slice(0, 8)];

describe("TC-omikuji-draw-i5-002 흉 끝맺음 검사", () => {
  it("TC-omikuji-draw-i5-002 흉 끝맺음 기준과 풀 검사: 상수·실제 풀·4편·3편·걷혀요·불변 (전제)(1)(2)(3)(4)(5)", async () => {
    assertTc002Premise();
    await runSteps([
      ["(전제)", tc002Premise],
      ["(1)", tc002Item1],
      ["(2)", tc002Item2],
      ["(3)", tc002Item3],
      ["(4)", tc002Item4],
      ["(5)", tc002Item5],
    ]);
  });
});

function tc002Premise(): void {
  expect(HYUNG_CLOSING_MAX_SAME, "전제: HYUNG_CLOSING_MAX_SAME").toBe(3);
  expect(HYUNG_CLOSING_CLEAR_MAX, "전제: HYUNG_CLOSING_CLEAR_MAX").toBe(0);
}

function tc002Item1(): void {
  {
    const live = endWordCounts(OMIKUJI_VERSES_KO as unknown as VersePool);
    expect(totalCount(live), "(1) 실제 흉 풀이 수").toBeGreaterThan(0);
    expect(maxCount(live), "(1) 실제 흉 풀에서 같은 끝 어절 최다 편수").toBeLessThanOrEqual(3);
    expect(live.get("걷혀요") ?? 0, "(1) 실제 흉 풀에서 걷혀요로 끝나는 풀이 수").toBe(0);

    expect(hyungClosingViolations(OMIKUJI_VERSES_KO), "(1) hyungClosingViolations(OMIKUJI_VERSES_KO)").toEqual([]);
    expect(hyungClosingViolations(), "(1) hyungClosingViolations()").toEqual([]);
  }
}

function tc002Item2(): void {
  {
    const pool = hyungPoolWithClosings(SAME_FOUR);
    const counts = endWordCounts(pool as unknown as VersePool);
    expect(totalCount(counts), "(2) 시험 풀의 흉 풀이 수").toBe(9);
    expect(counts.get("와요"), "(2) 시험 풀에서 와요로 끝나는 풀이 수").toBe(4);

    expect(hyungClosingViolations(pool as never).length, "(2) 같은 끝 어절 4편인 풀의 위반 수").toBeGreaterThanOrEqual(1);
  }
}

function tc002Item3(): void {
  {
    const pool = hyungPoolWithClosings(SAME_THREE);
    const counts = endWordCounts(pool as unknown as VersePool);
    expect(totalCount(counts), "(3) 시험 풀의 흉 풀이 수").toBe(9);
    expect(counts.get("와요"), "(3) 시험 풀에서 와요로 끝나는 풀이 수").toBe(3);
    expect(maxCount(counts), "(3) 시험 풀에서 같은 끝 어절 최다 편수").toBeLessThanOrEqual(3);

    expect(hyungClosingViolations(pool as never), "(3) 같은 끝 어절 3편인 풀의 위반").toEqual([]);
  }
}

function tc002Item4(): void {
  {
    const pool = hyungPoolWithClosings(ONE_CLEAR);
    const counts = endWordCounts(pool as unknown as VersePool);
    expect(totalCount(counts), "(4) 시험 풀의 흉 풀이 수").toBe(9);
    expect(counts.get("걷혀요"), "(4) 시험 풀에서 걷혀요로 끝나는 풀이 수").toBe(1);
    expect(maxCount(counts), "(4) 시험 풀에서 같은 끝 어절 최다 편수(중복 없음)").toBe(1);

    expect(hyungClosingViolations(pool as never).length, "(4) 걷혀요 1편인 풀의 위반 수").toBeGreaterThanOrEqual(1);
  }
}

function tc002Item5(): void {
  {
    // 이 항목만 돌려도 뜻이 서도록 (1)~(4) 의 호출을 모두 다시 한 뒤 지문을 견준다.
    hyungClosingViolations(OMIKUJI_VERSES_KO);
    hyungClosingViolations();
    for (const closings of [SAME_FOUR, SAME_THREE, ONE_CLEAR]) hyungClosingViolations(hyungPoolWithClosings(closings) as never);

    expect(JSON.stringify(OMIKUJI_VERSES_KO) === SNAPSHOT, "(5) 실제 문구 풀 지문이 시험 전과 같다").toBe(true);
  }
}
