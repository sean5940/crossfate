// @vitest-environment node
/**
 * 옛 UX Key 문자열 잔존 검사 인수 시험이다. TC-epic-20261119-i2-012 를 다룬다(oracle: integration).
 * `apps/web/`·`test/`·`integration_test/` 의 소스·시험·문서 파일 어디에도 앞 증분 UX Key 32개의 옛 문자열이 없는지 본다.
 *
 * 옛 문자열은 레지스트리 32개의 화면·요소 이름에 옛 접두 조각을 이어 붙여 만든다.
 * 이 파일에는 옛 문자열이 글자째 없어서 자기 자신을 훑어도 걸리지 않는다.
 * 일치가 있으면 파일 경로·줄 번호·옛 문자열을 실패 메시지에 낸다. 앞 증분 시험 가운데 아직 고치지 않은 곳을 찾는 용도다.
 */

import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { runSteps } from "../omikuji-draw-i5/support/helpers";

// 도우미 묶음이 서버 모듈을 끌어오므로 `server-only` 를 빈 모듈로 바꾼다.
vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const SCAN_ROOTS = ["apps/web", "test", "integration_test"].map((dir) => join(REPO_ROOT, dir));
const SKIP_DIRS = new Set(["node_modules", ".next", ".open-next", "coverage"]);
const EXTENSIONS = /\.(ts|tsx|js|mjs|json|md)$/;

const OLD_PREFIX = "ux.epic_" + "20261119.";

/** 레지스트리 32개의 화면 번호와 요소 이름이다(ux/keys.md 2절). 레지스트리에 없는 요소는 넣지 않는다. */
const REGISTRY_PARTS: ReadonlyArray<readonly [string, readonly string[]]> = [
  [
    "01",
    [
      "remaining",
      "sound_toggle",
      "bucket",
      "pulled_stick",
      "gauge",
      "shake_start",
      "hold_draw",
      "waiting_message",
      "fail_message",
      "retry_button",
      "sold_out_message",
      "last_result_link",
    ],
  ],
  [
    "02",
    [
      "grade_name",
      "result_art",
      "ink_art",
      "reading",
      "today_task",
      "save_image",
      "save_status",
      "share_button",
      "copy_link",
      "redraw",
      "main_path",
      "not_found_title",
      "not_found_link",
    ],
  ],
  ["03", ["shared_date", "grade_name", "ink_art", "reading_summary", "join_draw", "not_found_title", "not_found_link"]],
];

/** 옛 문자열 32개다. */
const OLD_KEYS: readonly string[] = REGISTRY_PARTS.flatMap(([screen, elements]) => elements.map((element) => OLD_PREFIX + screen + "." + element));

/** `dir` 아래 대상 확장자의 정규 파일 경로다. 뺄 디렉터리와 심볼릭 링크는 건너뛴다. */
function scanFiles(dir: string): string[] {
  const found: string[] = [];
  let names: string[];
  try {
    names = readdirSync(dir).sort();
  } catch {
    return found;
  }
  for (const name of names) {
    const path = join(dir, name);
    const stat = lstatSync(path);
    if (stat.isDirectory()) {
      if (!SKIP_DIRS.has(name)) found.push(...scanFiles(path));
    } else if (stat.isFile() && EXTENSIONS.test(name)) {
      found.push(path);
    }
  }
  return found;
}

describe("epic-20261119-i2 옛 UX Key 잔존", () => {
  it("TC-epic-20261119-i2-012 소스와 시험 파일 어디에도 앞 증분 UX Key 32개의 옛 문자열이 남아 있지 않다", async () => {
    expect(OLD_KEYS, "머리: 옛 문자열 개수").toHaveLength(32);
    expect(new Set(OLD_KEYS).size, "머리: 옛 문자열 중복 없는 개수").toBe(32);

    const files = SCAN_ROOTS.flatMap((root) => scanFiles(root));
    const relPaths = files.map((path) => relative(REPO_ROOT, path).split(sep).join("/"));

    await runSteps([
      [
        "(전제) 훑는 범위가 비어 있지 않다",
        () => {
          expect(relPaths.filter((path) => path.startsWith("test/acceptance/")).length, "test/acceptance/ 에서 읽은 파일 수").toBeGreaterThan(0);
          expect(relPaths.filter((path) => path.startsWith("apps/web/components/omikuji/")).length, "apps/web/components/omikuji/ 에서 읽은 파일 수").toBeGreaterThan(0);
        },
      ],
      [
        "(관측) 옛 문자열 일치 0건",
        () => {
          const matches: string[] = [];
          files.forEach((path, index) => {
            const text = readFileSync(path, "utf8");
            if (!text.includes(OLD_PREFIX)) return;
            text.split("\n").forEach((line, lineIndex) => {
              for (const old of OLD_KEYS) {
                if (line.includes(old)) matches.push(`${relPaths[index]}:${lineIndex + 1} ${old}`);
              }
            });
          });
          expect(matches.length, `옛 문자열 일치 ${matches.length}건:\n${matches.join("\n")}`).toBe(0);
        },
      ],
    ]);
  });
});
