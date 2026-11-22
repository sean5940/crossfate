/**
 * 배포 실행기 명령 줄 진입점 (ADR-0043 2.1).
 *
 *   run     --merge-commit <sha> --merge-commit-at <ISO 8601> [--approvals <수>] [--declared <이름,…>] [--record <파일>]  종료 코드 0·1·2·3·4
 *   doctor                                                                                                              종료 코드 0·2
 *   migrate --merge-commit <sha> [--declared <이름,…>] [--record <파일>]                                                 종료 코드 0·1
 *
 * `--record` 파일은 `{ "deployed": ReleaseDeployedRecord | null, "migration": ReleaseMigrationRecord | null, "report": string[], "productionOrigin"?: string }` 이다.
 * `productionOrigin` 은 `run` 만 적는다. 하네스 S6 가 이 값을 운영 주소로 읽어 S7 측정 상태에 넘긴다(없으면 workers.dev 주소로 떨어진다).
 * stdin 을 읽지 않는다. 사람 입력을 기다리는 자리가 없다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node --experimental-strip-types apps/web/scripts/release/cli.ts`).
 * 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭·`enum`·매개변수 속성을 쓰지 않는다.
 */

import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { parseIsoWithOffset, systemClock } from "../../server/time.ts";
import { createCloudflareReleaseTarget } from "./cloudflare-target.ts";
import { checkDeployCredentials, formatDoctor } from "./doctor.ts";
import { createBrowserSmokeDriver } from "./preview-smoke.ts";
import { createProcessRunner } from "./process-runner.ts";
import { redactSecrets } from "./redact.ts";
import { runMigrateStep, runRelease } from "./run.ts";
import type { ReleaseConfig } from "./types.ts";

const WEB_DIR = fileURLToPath(new URL("../../", import.meta.url));
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

const USAGE = [
  "사용: node --experimental-strip-types apps/web/scripts/release/cli.ts <run|doctor|migrate> [인자]",
  "  run     --merge-commit <sha> --merge-commit-at <ISO 8601> [--approvals <수>] [--declared <이름,…>] [--record <파일>]",
  "  doctor",
  "  migrate --merge-commit <sha> [--declared <이름,…>] [--record <파일>]",
];

const OPTIONS = {
  "merge-commit": { type: "string" },
  "merge-commit-at": { type: "string" },
  approvals: { type: "string" },
  declared: { type: "string" },
  record: { type: "string" },
} as const;

type Env = Readonly<Record<string, string | undefined>>;

function loadConfig(): ReleaseConfig {
  return JSON.parse(readFileSync(`${WEB_DIR}release.config.json`, "utf8")) as ReleaseConfig;
}

/** 사이트 주소 변수가 비면 S6 가 넘기는 `SDLC_SITE_URL` 로 채운다(ADR-0043 2.9). */
function withSiteUrl(env: Env): Env {
  const current = env.NEXT_PUBLIC_SITE_URL;
  if (current !== undefined && current !== "") return env;
  const fallback = env.SDLC_SITE_URL;
  return fallback !== undefined && fallback !== "" ? { ...env, NEXT_PUBLIC_SITE_URL: fallback } : env;
}

function splitDeclared(raw: string | undefined): string[] {
  if (raw === undefined) return [];
  return raw
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "");
}

function writeRecord(
  path: string | undefined,
  record: { deployed: unknown; migration: unknown; report: string[]; productionOrigin?: string },
  env: Env,
): void {
  if (path === undefined) return;
  writeFileSync(path, redactSecrets(JSON.stringify(record, null, 2), env), "utf8");
}

/** 종료 코드와 별개로 출력 줄은 `log` 로 낸다. 비밀 값은 가려서 낸다. */
export async function main(
  argv: readonly string[],
  io: { env?: Env; log?: (line: string) => void } = {},
): Promise<number> {
  const env = withSiteUrl(io.env ?? process.env);
  const out = (line: string) => (io.log ?? console.log)(redactSecrets(line, env));

  // 패키지 관리자가 `--` 구분자를 그대로 넘기는 판이 있어 첫 구분자는 버린다.
  const [subcommand, ...afterSub] = argv;
  const rest = afterSub[0] === "--" ? afterSub.slice(1) : afterSub;
  if (subcommand !== "run" && subcommand !== "doctor" && subcommand !== "migrate") {
    for (const line of USAGE) out(line);
    return 1;
  }

  let values: { [K in keyof typeof OPTIONS]?: string };
  try {
    values = parseArgs({ args: rest, options: OPTIONS, strict: true, allowPositionals: false }).values;
  } catch (error) {
    out(`실패: ${error instanceof Error ? error.message : String(error)}`);
    for (const line of USAGE) out(line);
    return subcommand === "doctor" ? 2 : 1;
  }

  try {
    const config = loadConfig();
    const runner = createProcessRunner();
    const target = createCloudflareReleaseTarget({ runner, config, env, cwd: WEB_DIR });

    if (subcommand === "doctor") {
      const result = await checkDeployCredentials(env, {
        whoami: () => target.whoami(),
        configAccountId: null,
      });
      for (const line of formatDoctor(result)) out(line);
      return result.ok ? 0 : 2;
    }

    const mergeCommit = values["merge-commit"];
    if (mergeCommit === undefined || mergeCommit === "") {
      out("실패: --merge-commit 이 필요하다.");
      return 1;
    }
    const declaredMigrations = splitDeclared(values.declared);

    if (subcommand === "migrate") {
      const result = await runMigrateStep({ mergeCommit, declaredMigrations }, { target, clock: systemClock, env, log: out });
      writeRecord(values.record, { deployed: null, migration: result.migration, report: [] }, env);
      return result.exitCode;
    }

    const mergeCommitAtRaw = values["merge-commit-at"];
    if (mergeCommitAtRaw === undefined) {
      out("실패: --merge-commit-at 이 필요하다. 오프셋이 든 시각을 적는다 (예: 2026-12-01T00:00:00+09:00).");
      return 1;
    }
    const mergeCommitAt = parseIsoWithOffset(mergeCommitAtRaw);

    let humanApprovals = 0;
    if (values.approvals !== undefined) {
      humanApprovals = Number(values.approvals);
      if (!Number.isInteger(humanApprovals) || humanApprovals < 0) {
        out("실패: --approvals 는 0 이상의 정수여야 한다.");
        return 1;
      }
    }

    const result = await runRelease(
      { mergeCommit, mergeCommitAt, declaredMigrations, humanApprovals },
      {
        target,
        smoke: createBrowserSmokeDriver(),
        probe: {
          async get(url) {
            try {
              const response = await fetch(url, { redirect: "manual" });
              return response.status;
            } catch {
              return null;
            }
          },
        },
        clock: systemClock,
        sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
        env,
        config,
        configAccountId: null,
        async build() {
          const build = await runner.run("node", ["apps/web/scripts/release/build.mjs"], { cwd: REPO_ROOT, env });
          if (build.code !== 0) throw new Error("빌드 실패");
        },
        log: out,
      },
    );
    for (const line of result.report) out(line);
    writeRecord(
      values.record,
      { deployed: result.deployed, migration: result.migration, report: result.report, productionOrigin: config.productionOrigin },
      env,
    );
    return result.exitCode;
  } catch (error) {
    out(`실패: ${error instanceof Error ? error.message : String(error)}`);
    return subcommand === "doctor" ? 2 : 1;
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
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
