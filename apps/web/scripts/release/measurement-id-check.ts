/**
 * 운영 빌드의 GA4 측정 ID 검사다 (ADR-0055 2.3·6절). 순수 모듈이고 파일은 인자로 받은 경로만 읽는다.
 * 배포 스크립트가 `node` 로 바로 돌리므로 `@/` 별칭 없이 상대 경로로 가져온다(`run.ts` 와 같은 꼴).
 *
 * `build.mjs` 가 이 파일을 strip-types 자식 프로세스로 부른다. 빌드 전에는 `env`, 빌드 뒤에는 `bundle <폴더>` 다.
 * 검사 자리는 `build.mjs` 하나다(`release:build`·`release:run`·`release:dev` 가 모두 그 파일로 빌드한다).
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { GA4_MEASUREMENT_ENV, measurementIdFromEnv } from "../../lib/analytics/measurement-id.ts";

type ReleaseBuildEnvReason = "missing" | "malformed" | "not_in_bundle";

const REASON_TEXT: Readonly<Record<ReleaseBuildEnvReason, string>> = {
  missing: "GA4_MEASUREMENT_ID 가 비었다",
  malformed: "GA4_MEASUREMENT_ID 꼴이 G-로 시작하는 측정 ID 가 아니다",
  not_in_bundle: "GA4_MEASUREMENT_ID 가 빌드 산출물에 들지 않았다",
};

/** 메시지에는 변수 이름과 까닭만 싣고 값은 싣지 않는다. */
export class ReleaseBuildEnvError extends Error {
  readonly variable = "GA4_MEASUREMENT_ID" as const;
  readonly reason: ReleaseBuildEnvReason;

  constructor(reason: ReleaseBuildEnvReason) {
    super(REASON_TEXT[reason]);
    this.name = "ReleaseBuildEnvError";
    this.reason = reason;
  }
}

/** 환경의 측정 ID 가 `measurementIdFromEnv` 꼴이면 그 ID 를, 아니면 `ReleaseBuildEnvError`(missing|malformed)를 던진다. */
export function assertReleaseMeasurementId(env: Readonly<Record<string, string | undefined>>): string {
  const raw = env[GA4_MEASUREMENT_ENV];
  if (raw === undefined || raw.trim() === "") throw new ReleaseBuildEnvError("missing");
  const id = measurementIdFromEnv(env);
  if (id === null) throw new ReleaseBuildEnvError("malformed");
  return id;
}

async function jsFiles(dir: string): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const found: string[] = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await jsFiles(path)));
    else if (entry.isFile() && entry.name.endsWith(".js")) found.push(path);
  }
  return found;
}

/** outputDir 아래 클라이언트 정적 산출물(.js)에 measurementId 글자가 하나라도 있으면 참이다. 폴더가 없으면 거짓이다. */
export async function bundleHasMeasurementId(outputDir: string, measurementId: string): Promise<boolean> {
  if (measurementId === "") return false;
  for (const file of await jsFiles(outputDir)) {
    if ((await readFile(file, "utf8")).includes(measurementId)) return true;
  }
  return false;
}

/** `build.mjs` 가 부르는 입구다. 실패하면 「빌드 실패:」 줄을 남기고 종료 코드 1 로 끝난다. */
async function main(argv: readonly string[]): Promise<number> {
  try {
    const id = assertReleaseMeasurementId(process.env);
    if (argv[0] === "bundle") {
      const dir = argv[1] ?? "";
      if (!(await bundleHasMeasurementId(dir, id))) throw new ReleaseBuildEnvError("not_in_bundle");
    }
    return 0;
  } catch (error) {
    const message = error instanceof ReleaseBuildEnvError ? error.message : "GA4_MEASUREMENT_ID 검사가 예외로 끝났다";
    console.error(`빌드 실패: ${message}`);
    return 1;
  }
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  void main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
