/**
 * 결과를 기다리는 움직임 파일을 들여오는 스크립트의 자리다(ADR-0077 2.14·6절).
 *
 *   node scripts/import-newyear-motion.mjs <gfx-06.lottie 경로> [--check]
 *
 * 아직 아무것도 쓰지 않는다. 점검은 늘 실패하고 종료 코드는 1 이다.
 */
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * 움직임 JSON 과 용량 상한을 점검한다. `lottiePath` 가 있으면 원본 해시도 본다.
 *
 * @param {string} publicMotionDir
 * @param {string} [lottiePath]
 * @returns {{ ok: boolean, problems: string[] }}
 */
export function checkMotionOutputs(publicMotionDir, lottiePath) {
  void publicMotionDir;
  void lottiePath;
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
  console.error("not implemented: node scripts/import-newyear-motion.mjs <gfx-06.lottie 경로> [--check]");
  process.exitCode = 1;
}
