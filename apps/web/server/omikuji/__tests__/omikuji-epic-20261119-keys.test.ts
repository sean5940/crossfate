/**
 * 필수 게이트(비인수) 시험이다 (ADR-0047 6절, 에픽 epic-20261119 TASK-2 V2).
 * 이 에픽의 UX Key 레지스트리가 서른둘이고 서로 다른지, 옮긴 Key 의 옛 문자열이 소스에 남지 않았는지 본다.
 * 옛 문자열 시험은 `omikuji-i5.test.ts` 에 있던 것을 그대로 옮겼다.
 */

import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  EPIC_20261119_KEYS,
  MOVED_SCREEN_01,
  MOVED_SCREEN_02_03,
  MOVED_UX_KEYS,
} from "@/components/omikuji/ux-key";

const SELF = fileURLToPath(import.meta.url);
const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const SKIP_DIRS = new Set(["node_modules", ".next", ".open-next", "dist", "coverage"]);
const SOURCE_EXT = /\.(ts|tsx|mts)$/;

/** `root` 아래 `.ts`·`.tsx`·`.mts` 정규 파일을 모은다. 빌드 산출물 디렉터리와 이 파일은 뺀다. 없는 디렉터리는 빈 목록이다. */
function sourceFiles(root: string): string[] {
  let names: string[];
  try {
    names = readdirSync(root);
  } catch {
    return [];
  }
  const found: string[] = [];
  for (const name of names) {
    const path = join(root, name);
    const stat = lstatSync(path);
    if (stat.isDirectory()) {
      if (!SKIP_DIRS.has(name)) found.push(...sourceFiles(path));
    } else if (stat.isFile() && SOURCE_EXT.test(name) && path !== SELF) {
      found.push(path);
    }
  }
  return found;
}

describe("omikuji epic keys unique", () => {
  it("omikuji epic keys unique", () => {
    expect(EPIC_20261119_KEYS).toHaveLength(32);
    expect(new Set(EPIC_20261119_KEYS).size).toBe(32);
    expect(EPIC_20261119_KEYS.filter((key) => !key.startsWith("ux.epic_20261119."))).toEqual([]);
    const perScreen = (screen: string) => EPIC_20261119_KEYS.filter((key) => key.startsWith(`ux.epic_20261119.${screen}.`)).length;
    expect([perScreen("01"), perScreen("02"), perScreen("03")]).toEqual([12, 13, 7]);

    const movedTo = MOVED_SCREEN_02_03.map((pair) => pair.to);
    expect(movedTo).toHaveLength(19);
    expect(new Set(movedTo).size).toBe(19);
    expect(movedTo.filter((key) => !EPIC_20261119_KEYS.includes(key))).toEqual([]);
  });
});

describe("omikuji moved keys leave no old strings", () => {
  it("omikuji moved keys leave no old strings", () => {
    expect(MOVED_UX_KEYS.length).toBeGreaterThan(0);
    const readAll = (roots: string[]) =>
      roots
        .flatMap((root) => sourceFiles(join(REPO_ROOT, root)))
        .map((file) => [relative(REPO_ROOT, file), readFileSync(file, "utf8")] as const);
    const appContents = readAll(["apps/web"]);
    const allContents = readAll(["apps/web", "test", "integration_test"]);
    expect(appContents.length).toBeGreaterThan(0);
    // 이 에픽(epic-20261119)이 옮긴 짝은 `apps/web` 만 본다. 앞 증분 인수 시험(`test`·`integration_test`)은
    // 시험 수정 요청으로 QA 가 새 Key 로 옮길 때까지 옛 글자를 가진다(ADR-0047 2.5, 에픽 TASK-2 V2).
    const epicPairs = new Set<unknown>([...MOVED_SCREEN_01, ...MOVED_SCREEN_02_03]);
    for (const pair of MOVED_UX_KEYS) {
      const contents = epicPairs.has(pair) ? appContents : allContents;
      // 옛 Key 가 더 긴 Key 의 앞부분일 때(`…02.redraw` 와 그대로 두는 `…02.redraw_past`) 오탐하지 않게 Key 끝 경계까지 본다.
      const oldKey = new RegExp(`${pair.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9_])`);
      const holders = contents.filter(([, text]) => oldKey.test(text)).map(([file]) => file);
      expect(holders, `옛 Key ${pair.from} 가 남은 파일`).toEqual([]);
    }
  });
});
