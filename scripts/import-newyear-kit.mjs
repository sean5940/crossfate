/**
 * 신년 그림 13장을 크기별 사본으로 들여오는 스크립트의 자리다(ADR-0077 6절).
 *
 *   node scripts/import-newyear-kit.mjs <render 디렉토리> [--check]
 *
 * 아직 아무것도 쓰지 않는다. 점검은 늘 실패하고 종료 코드는 1 이다.
 */
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * 사본과 매니페스트를 점검한다. `renderDir` 가 있으면 원본 해시도 본다.
 *
 * @param {string} publicKitDir
 * @param {string} [renderDir]
 * @returns {{ ok: boolean, problems: string[] }}
 */
export function checkKitOutputs(publicKitDir, renderDir) {
  void publicKitDir;
  void renderDir;
  return { ok: false, problems: ["not implemented"] };
}

/** 이 파일을 직접 실행했을 때만 참이다. */
function isDirectRun() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  console.error("not implemented: node scripts/import-newyear-kit.mjs <render 디렉토리> [--check]");
  process.exitCode = 1;
}
