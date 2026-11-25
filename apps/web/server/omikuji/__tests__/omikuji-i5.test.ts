/**
 * 필수 게이트(비인수) 시험이다 (ADR-0046 2.1·2.2, TC-omikuji-draw-i5-001·002).
 * 옮긴 UX Key 의 옛 문자열이 소스에 남지 않았는지, 흉 끝맺음 검사가 위반 풀을 실제로 잡는지 본다.
 * 소리 시험은 `omikuji-i5-sound.test.ts` 에 있다.
 */

import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { MOVED_SCREEN_01, MOVED_SCREEN_02_03, MOVED_UX_KEYS } from "@/components/omikuji/ux-key";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { hyungPoolWithClosings } from "@/test-support/omikuji";

import { hyungClosingViolations } from "../verses";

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

describe("omikuji moved keys leave no old strings", () => {
  it("omikuji moved keys leave no old strings", () => {
    expect(MOVED_UX_KEYS.length).toBeGreaterThan(0);
    // 옛 Key 는 모두 `ux.<증분 이름>` 머리로 시작한다. 쉰다섯 짝을 파일마다 훑지 않도록 그 머리가 든 파일만 남긴다.
    const heads = [...new Set(MOVED_UX_KEYS.map((pair) => pair.from.split(".").slice(0, 2).join(".")))];
    const readAll = (roots: string[]) =>
      roots
        .flatMap((root) => sourceFiles(join(REPO_ROOT, root)))
        .map((file) => [relative(REPO_ROOT, file), readFileSync(file, "utf8")] as const)
        .filter(([, text]) => heads.some((head) => text.includes(head)));
    const appContents = readAll(["apps/web"]);
    const allContents = readAll(["apps/web", "test", "integration_test"]);
    expect(appContents.length).toBeGreaterThan(0);
    // 이 에픽(epic-20261119)이 옮긴 짝은 `apps/web` 만 본다. 앞 증분 인수 시험(`test`·`integration_test`)은
    // 시험 수정 요청으로 QA 가 새 Key 로 옮길 때까지 옛 글자를 가진다(ADR-0047 2.5, 에픽 TASK-2 V2).
    const epicPairs = new Set<unknown>([...MOVED_SCREEN_01, ...MOVED_SCREEN_02_03]);
    for (const pair of MOVED_UX_KEYS) {
      const contents = epicPairs.has(pair) ? appContents : allContents;
      // 뒤에 낱말 글자가 이어지면 세지 않는다. 남겨 둔 Key `redraw_past` 가 옮긴 Key `redraw` 에 걸리지 않게 한다.
      const oldKey = new RegExp(`${pair.from.replace(/\./g, "\\.")}(?!\\w)`);
      const holders = contents.filter(([, text]) => text.includes(pair.from) && oldKey.test(text)).map(([file]) => file);
      expect(holders, `옛 Key ${pair.from} 가 남은 파일`).toEqual([]);
    }
  }, 60_000);
});

describe("omikuji hyung closing check rejects violations", () => {
  const DISTINCT = ["있어요", "좋아요", "괜찮아요", "쉬어요", "맞아요", "돌아와요", "남아요", "풀려요", "깊어요", "가벼워요", "따뜻해요", "고요해요"];

  it("omikuji hyung closing check rejects violations", () => {
    // 음성: 실제 풀은 위반이 없다.
    expect(hyungClosingViolations(OMIKUJI_VERSES_KO)).toEqual([]);
    // 양성: 같은 어절 4편.
    const sameFour = hyungPoolWithClosings(["와요", "와요", "와요", "와요", ...DISTINCT.slice(0, 5)]);
    expect(hyungClosingViolations(sameFour).length).toBeGreaterThanOrEqual(1);
    // 경계: 같은 어절 3편은 통과한다.
    const sameThree = hyungPoolWithClosings(["와요", "와요", "와요", ...DISTINCT.slice(0, 6)]);
    expect(hyungClosingViolations(sameThree)).toEqual([]);
    // 양성: 걷혀요 1편도 위반이다.
    const oneClear = hyungPoolWithClosings(["걷혀요", ...DISTINCT.slice(0, 8)]);
    expect(hyungClosingViolations(oneClear).length).toBeGreaterThanOrEqual(1);
  });
});
