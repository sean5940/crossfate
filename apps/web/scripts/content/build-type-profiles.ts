/**
 * 유형별 체계 값 통계 파일(`type-system-profiles.generated.json`)을 만드는 CLI.
 *
 * 사용법: `node apps/web/scripts/content/build-type-profiles.ts [--check]`
 *
 * 인자가 없으면 1950~2009 년 모든 날짜 × 성별 없음·여성·남성(65,745 입력)에 유형 계산을 돌려 파일을 쓴다.
 * `--check` 는 파일을 쓰지 않고 다시 계산한 결과가 파일과 같은 바이트인지만 본다(다르면 종료 코드 1).
 * 어느 쪽이든 표준 출력에 유형마다 한 줄씩 네 체계의 끌린 값을 낸다. 문구를 쓰는 사람이 이 줄을 읽는다.
 * 체계 하나의 최대 끌림이 1.1 보다 작으면 표준 오류에 `weak_system <체계> <최대 끌림>` 을 내고 종료 코드 1 로 끝낸다.
 * 이때 파일은 쓰지 않는다(ADR-0032 2.1 「끌림이 약한 체계」).
 *
 * Node 가 타입만 지우고 읽으므로 상대 import 에 `.ts` 를 붙인다. 패키지와 서버 모듈은 모듈 해석 hook 을 건 뒤에
 * 동적으로 가져온다(`ops/alias-hook.mjs`). 정적 import 는 hook 보다 먼저 풀려 확장자 없는 경로에서 멈춘다.
 */

import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import type { TypeProfilesFile } from "../../server/type-pages/type-profiles.ts";

const USAGE = "사용법: node apps/web/scripts/content/build-type-profiles.ts [--check]";

export const GENERATED_FILE = fileURLToPath(new URL("../../content/type-pages/type-system-profiles.generated.json", import.meta.url));

/** 체계 하나의 최대 끌림이 이 값보다 작으면 그 체계는 어느 유형에서도 뚜렷이 끌리지 않는 것이다. */
export const WEAK_LIFT_MAX = 1.1;

export interface BuildResult {
  exitCode: 0 | 1;
  stdout: string[];
  stderr: string[];
}

export interface BuildDeps {
  /** 시험이 통계를 바꿔 넣는다. 기본값은 65,745 입력 전체를 훑는 `buildTypeProfiles` 다. */
  build?: () => TypeProfilesFile;
  readText?: (path: string) => string;
  writeText?: (path: string, text: string) => void;
}

export async function runBuildTypeProfiles(argv: string[], deps: BuildDeps = {}): Promise<BuildResult> {
  let check: boolean;
  try {
    check = parseArgs({ args: argv, options: { check: { type: "boolean" } }, strict: true }).values.check === true;
  } catch (error) {
    return { exitCode: 1, stdout: [], stderr: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  const profiles = await import("../../server/type-pages/type-profiles.ts");
  const values = await import("../../server/type-pages/system-values.ts");
  const { build = () => profiles.buildTypeProfiles(), readText = (path) => readFileSync(path, "utf8"), writeText = writeFileSync } = deps;
  try {
    const file = build();
    const stdout = Object.entries(file.types).map(([typeKey, profile]) => {
      const leading = values.SYSTEM_ORDER.map(
        (system) =>
          `${values.SYSTEM_NAMES_KO[system]} ${profile.leading[system].map((value) => values.SYSTEM_VALUE_SHORT_KO[system][value]).join("·")}`,
      );
      return [typeKey, ...leading, `입력 ${profile.inputs}`, `예시 ${profile.examples.length}`].join(" | ");
    });

    const weak = values.SYSTEM_ORDER.filter((system) => file.maxLiftBySystem[system] < WEAK_LIFT_MAX);
    if (weak.length > 0) {
      return { exitCode: 1, stdout, stderr: weak.map((system) => `weak_system ${system} ${file.maxLiftBySystem[system]}`) };
    }

    const text = profiles.serializeTypeProfiles(file);
    if (check) {
      if (readText(GENERATED_FILE) !== text) {
        return {
          exitCode: 1,
          stdout,
          stderr: ["type-system-profiles.generated.json 이 계산 결과와 다르다. 인자 없이 다시 돌려 파일을 새로 쓴다."],
        };
      }
      return { exitCode: 0, stdout: [...stdout, "OK"], stderr: [] };
    }
    writeText(GENERATED_FILE, text);
    return { exitCode: 0, stdout: [...stdout, `wrote ${Buffer.byteLength(text)}`], stderr: [] };
  } catch (error) {
    return { exitCode: 1, stdout: [], stderr: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
}

function isEntryFile(moduleUrl: string): boolean {
  const entry = process.argv[1];
  if (entry === undefined) return false;
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}

if (isEntryFile(import.meta.url)) {
  register(new URL("../ops/alias-hook.mjs", import.meta.url));
  runBuildTypeProfiles(process.argv.slice(2)).then(({ exitCode, stdout, stderr }) => {
    for (const line of stdout) console.log(line);
    for (const line of stderr) console.error(line);
    process.exitCode = exitCode;
  });
}
