/**
 * 배포 실행기 명령 줄 진입점 (ADR-0043 2.1).
 *
 *   run     --merge-commit <sha> --merge-commit-at <ISO 8601> [--approvals <수>] [--declared <이름,…>] [--record <파일>]
 *           [--epic <key>] [--env production|test]                                                                     종료 코드 0·1·2·3·4
 *   doctor                                                                                                              종료 코드 0·2
 *   migrate --merge-commit <sha> [--declared <이름,…>] [--record <파일>]                                                 종료 코드 0·1
 *   dev     --commit <sha> --record <파일>                                                                                종료 코드 0·1·2
 *   promote --commit <sha> --version <후보> --expect-active <판> --expect-migrations <이름,…> --approvals <수>
 *           --merge-commit-at <ISO 8601> --record <파일> [--epic <key>] [--env production|test]                           종료 코드 0·1·2·3·4
 *
 * `run`·`migrate` 의 `--record` 파일은 `{ "deployed": ReleaseDeployedRecord | null, "migration": ReleaseMigrationRecord | null, "report": string[], "productionOrigin"?: string }` 이다.
 * `productionOrigin` 은 `run` 만 적는다. 하네스 S6 가 이 값을 운영 주소로 읽어 S7 측정 상태에 넘긴다(없으면 workers.dev 주소로 떨어진다).
 * `run` 은 앞 칸 뒤에 `epics`·`migrationEvent`·`measurement` 를 더 적는다(ADR-0058 6절).
 * `--env` 는 측정 이벤트의 판이다. 기본 `production` 이고 `test` 는 GA4 로 보내지 않는다(ADR-0058 2.1).
 * `dev`·`promote` 는 운영 승인 관문의 두 단계다(계약 `release-stages/v1`, `stages.ts`). 기록 꼴은 `DevStageRecord`·`PromoteStageRecord` 다.
 * `--expect-migrations ''` 는 「이관 없음」 이다. 인자를 읽지 못해 멈추면 `changed: none` 기록을 쓴다(아무것도 바꾸기 전이다).
 * stdin 을 읽지 않는다. 사람 입력을 기다리는 자리가 없다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node --experimental-strip-types apps/web/scripts/release/cli.ts`).
 * 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭·`enum`·매개변수 속성을 쓰지 않는다.
 */

import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { parseIsoWithOffset, systemClock } from "../../server/time.ts";
import { createBrowserSmokeDriver } from "./browser-smoke-driver.ts";
import { createCloudflareReleaseTarget, type CommandRunner } from "./cloudflare-target.ts";
import { checkDeployCredentials, formatDoctor } from "./doctor.ts";
import { runDevStage } from "./dev-stage.ts";
import { createGitLog } from "./git-log.ts";
import { createFileMigrationJournal, defaultJournalDir } from "./journal.ts";
import { createGa4MeasurementSender } from "./measurement.ts";
import { createProcessRunner } from "./process-runner.ts";
import { runPromoteStage } from "./promote-stage.ts";
import { redactSecrets } from "./redact.ts";
import { doctorDeps, readEnvProduction, runMigrateStep, runRelease, type ReleaseDeps, type ReleaseResult } from "./run.ts";
import { parseMigrationList, STAGES_CONTRACT, type StageDeps } from "./stages.ts";
import type { MeasurementEnv, ReleaseConfig } from "./types.ts";

const WEB_DIR = fileURLToPath(new URL("../../", import.meta.url));
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

const USAGE = [
  "사용: node --experimental-strip-types apps/web/scripts/release/cli.ts <run|doctor|migrate|dev|promote> [인자]",
  "  run     --merge-commit <sha> --merge-commit-at <ISO 8601> [--approvals <수>] [--declared <이름,…>] [--record <파일>] [--epic <key>] [--env production|test]",
  "  doctor",
  "  migrate --merge-commit <sha> [--declared <이름,…>] [--record <파일>]",
  "  dev     --commit <sha> --record <파일>",
  "  promote --commit <sha> --version <후보> --expect-active <판> --expect-migrations <이름,…> --approvals <수> --merge-commit-at <ISO 8601> --record <파일> [--epic <key>] [--env production|test]",
];

const SUBCOMMANDS = ["run", "doctor", "migrate", "dev", "promote"] as const;

const OPTIONS = {
  "merge-commit": { type: "string" },
  "merge-commit-at": { type: "string" },
  approvals: { type: "string" },
  declared: { type: "string" },
  record: { type: "string" },
  commit: { type: "string" },
  version: { type: "string" },
  "expect-active": { type: "string" },
  "expect-migrations": { type: "string" },
  epic: { type: "string" },
  env: { type: "string" },
} as const;

const MEASUREMENT_ENVS: readonly MeasurementEnv[] = ["production", "test"];

/** `--env` 값을 읽는다. 빼면 `production` 이고 두 값 밖이면 null 이다(사용법 오류). */
function parseMeasurementEnv(raw: string | undefined): MeasurementEnv | null {
  if (raw === undefined) return "production";
  return MEASUREMENT_ENVS.find((name) => name === raw) ?? null;
}

const ENV_USAGE_ERROR = "--env 는 production 이나 test 여야 한다.";

/** `--epic` 이 빈 글이면 넘기지 않는다. 그때는 git 에서 찾은 병합만 쓴다(ADR-0058 2.1). */
function epicOption(raw: string | undefined): { epic?: string } {
  const epic = raw?.trim() ?? "";
  return epic === "" ? {} : { epic };
}

/**
 * JSONC 글에서 주석과 꼬리 쉼표를 지운다. 문자열 안의 `//`(주소 따위)는 그대로 둔다.
 */
function stripJsonc(text: string): string {
  let out = "";
  let inString = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!;
    const next = text[index + 1];
    if (inString) {
      out += char;
      if (char === "\\" && next !== undefined) {
        out += next;
        index += 1;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }
    if (char === '"') {
      inString = true;
      out += char;
    } else if (char === "/" && next === "/") {
      while (index < text.length && text[index] !== "\n") index += 1;
      out += "\n";
    } else if (char === "/" && next === "*") {
      const end = text.indexOf("*/", index + 2);
      index = end < 0 ? text.length : end + 1;
    } else {
      out += char;
    }
  }
  return out.replace(/,(\s*[}\]])/g, "$1");
}

/**
 * `wrangler.jsonc` 의 `env.<envName>.d1_databases` 에서 `database_id` 를 읽는다(ADR-0058 6절).
 * `databaseName` 을 주면 그 이름의 항목을 고르고 없으면 첫 항목이다. 어댑터의 행동 확인이 이름으로 DB 를 찾아서다.
 * 없거나 읽지 못하면 null 이다. 사전 점검이 그 null 을 「미리보기 설정」 빠짐으로 본다.
 */
export function previewDatabaseIdFromWrangler(text: string, envName: string, databaseName?: string): string | null {
  try {
    const parsed = JSON.parse(stripJsonc(text)) as {
      env?: Record<string, { d1_databases?: Array<{ database_id?: unknown; database_name?: unknown }> }>;
    };
    const databases = parsed.env?.[envName]?.d1_databases ?? [];
    const picked = databases.find((item) => databaseName !== undefined && item.database_name === databaseName) ?? databases[0];
    const id = picked?.database_id;
    return typeof id === "string" && id !== "" ? id : null;
  } catch {
    return null;
  }
}

function readPreviewDatabaseId(config: ReleaseConfig): string | null {
  try {
    return previewDatabaseIdFromWrangler(readFileSync(`${WEB_DIR}wrangler.jsonc`, "utf8"), config.previewEnv, config.d1.preview);
  } catch {
    return null;
  }
}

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
  record: { deployed: unknown; migration: unknown; report: string[]; productionOrigin?: string } & Record<string, unknown>,
  env: Env,
): void {
  if (path === undefined) return;
  writeFileSync(path, redactSecrets(JSON.stringify(record, null, 2), env), "utf8");
}

/**
 * `run` 기록 파일의 새 칸이다(ADR-0058 6절). 앞 칸(`deployed`·`migration`·`report`) 뒤에 붙인다.
 * 에픽 칸의 이벤트 이름은 `event` 다. 하네스가 `epics[].report` 를 그 에픽의 리포트로 옮긴다.
 */
function releaseRecordExtras(result: ReleaseResult): Record<string, unknown> {
  return {
    epics: result.epics.map((entry) => ({ epic: entry.epic, carried: entry.carried, report: entry.report, event: entry.deployed })),
    migrationEvent: result.migrationEvent,
    measurement: result.measurement,
  };
}

function writeJson(path: string | undefined, record: unknown, env: Env): void {
  if (path === undefined || path === "") return;
  writeFileSync(path, redactSecrets(JSON.stringify(record, null, 2), env), "utf8");
}

/**
 * ADR-0058 6절의 새 의존 다섯이다. 실제 git·GA4·이관 파일·`.env.production`·`wrangler.jsonc` 에 잇는다.
 * 측정 ID(`GA4_MEASUREMENT_ID`)는 `.env.production` 에 있어 그 값을 깔고 프로세스 환경을 위에 얹는다.
 * API secret(`GA4_MP_API_SECRET`)은 비밀이라 프로세스 환경에서만 온다.
 */
function releaseExtras(
  runner: CommandRunner,
  env: Env,
  config: ReleaseConfig,
): Pick<ReleaseDeps, "git" | "sender" | "readMigrationSql" | "readEnvFile" | "previewDatabaseId"> {
  return {
    git: createGitLog({ runner, cwd: REPO_ROOT }),
    sender: createGa4MeasurementSender({ env: { ...readEnvProduction(), ...env }, measurementEnvName: "GA4_MEASUREMENT_ID", fetch }),
    readMigrationSql: (name) => Promise.resolve(readFileSync(`${WEB_DIR}migrations/${name}`, "utf8")),
    readEnvFile: () => Promise.resolve(readEnvProduction()),
    previewDatabaseId: readPreviewDatabaseId(config),
  };
}

/** 바깥 세계와 이어진 의존을 만든다. `run`·`doctor`·`dev`·`promote` 가 같은 것을 쓴다. */
function realDeps(config: ReleaseConfig, env: Env, log: (line: string) => void): StageDeps {
  const runner = createProcessRunner();
  return {
    ...releaseExtras(runner, env, config),
    target: createCloudflareReleaseTarget({ runner, fetch, config, env, cwd: WEB_DIR }),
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
    log,
    journal: createFileMigrationJournal(defaultJournalDir()),
  };
}

type Values = { [K in keyof typeof OPTIONS]?: string };

/**
 * 두 단계 함수 밖에서 멈출 때의 기록이다. 커밋을 모르면 계약 기록을 쓸 수 없어 쓰지 않는다.
 * `changed` 는 함수에 들어가기 전이면 `none`, 함수가 뜻밖에 던졌으면 `unknown` 이다.
 */
function stageHaltRecord(
  subcommand: "dev" | "promote",
  values: Values,
  reason: string,
  origin: string,
  changed: "none" | "unknown" = "none",
): unknown {
  const report = [`- 끝난 꼴: 중간 멈춤`, `- 사유: ${reason}`];
  if (subcommand === "dev") {
    return { contract: STAGES_CONTRACT, stage: "dev", commit: values.commit, preview: null, candidate: null, active: null, pendingMigrations: null, productionOrigin: origin, report };
  }
  return {
    contract: STAGES_CONTRACT,
    stage: "promote",
    commit: values.commit,
    changed,
    versionId: null,
    previousVersionId: values["expect-active"] ?? null,
    migration: null,
    deployed: null,
    productionOrigin: origin,
    report,
  };
}

async function runStage(
  subcommand: "dev" | "promote",
  values: Values,
  env: Env,
  out: (line: string) => void,
  makeDeps: (config: ReleaseConfig, env: Env, log: (line: string) => void) => StageDeps,
): Promise<number> {
  let origin = "";
  const stop = (reason: string): number => {
    out(`실패: ${reason}`);
    if (values.commit !== undefined && values.commit !== "") writeJson(values.record, stageHaltRecord(subcommand, values, reason, origin), env);
    return 1;
  };
  let config: ReleaseConfig;
  try {
    config = loadConfig();
    origin = config.productionOrigin;
  } catch (error) {
    return stop(`배포 설정을 읽지 못했다: ${error instanceof Error ? error.message : String(error)}`);
  }
  const commit = values.commit;
  if (commit === undefined || commit === "") return stop("--commit 이 필요하다.");
  if (values.record === undefined || values.record === "") return stop("--record 가 필요하다.");

  if (subcommand === "dev") {
    const result = await runDevStage({ commit }, makeDeps(config, env, out));
    writeJson(values.record, result.record, env);
    return result.exitCode;
  }

  const version = values.version ?? "";
  const expectActive = values["expect-active"] ?? "";
  const rawMigrations = values["expect-migrations"];
  if (version === "" || expectActive === "") return stop("--version 과 --expect-active 가 필요하다.");
  if (rawMigrations === undefined) return stop("--expect-migrations 가 필요하다. 이관이 없으면 빈 글을 넘긴다.");
  const measurementEnv = parseMeasurementEnv(values.env);
  if (measurementEnv === null) return stop(ENV_USAGE_ERROR);
  const approvals = Number(values.approvals);
  if (values.approvals === undefined || !Number.isInteger(approvals) || approvals < 0) return stop("--approvals 는 0 이상의 정수여야 한다.");
  let mergeCommitAt: Date;
  try {
    mergeCommitAt = parseIsoWithOffset(values["merge-commit-at"] ?? "");
  } catch {
    return stop("--merge-commit-at 은 오프셋이 든 시각이어야 한다 (예: 2026-12-01T00:00:00+09:00).");
  }
  const result = await runPromoteStage(
    {
      commit,
      version,
      expectActive,
      expectMigrations: parseMigrationList(rawMigrations),
      approvals,
      mergeCommitAt,
      ...epicOption(values.epic),
      env: measurementEnv,
    },
    makeDeps(config, env, out),
  );
  writeJson(values.record, result.record, env);
  return result.exitCode;
}

/**
 * 종료 코드와 별개로 출력 줄은 `log` 로 낸다. 비밀 값은 가려서 낸다.
 * `stageDeps` 는 시험이 두 단계의 바깥 세계를 대역으로 바꿀 때만 넣는다.
 */
export async function main(
  argv: readonly string[],
  io: { env?: Env; log?: (line: string) => void; stageDeps?: (config: ReleaseConfig, env: Env, log: (line: string) => void) => StageDeps } = {},
): Promise<number> {
  const env = withSiteUrl(io.env ?? process.env);
  const out = (line: string) => (io.log ?? console.log)(redactSecrets(line, env));

  // 패키지 관리자가 `--` 구분자를 그대로 넘기는 판이 있어 첫 구분자는 버린다.
  const [first, ...afterSub] = argv;
  const rest = afterSub[0] === "--" ? afterSub.slice(1) : afterSub;
  const subcommand = SUBCOMMANDS.find((name) => name === first);
  if (subcommand === undefined) {
    for (const line of USAGE) out(line);
    return 1;
  }

  let values: Values;
  try {
    values = parseArgs({ args: rest, options: OPTIONS, strict: true, allowPositionals: false }).values;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    out(`실패: ${reason}`);
    for (const line of USAGE) out(line);
    if (subcommand === "dev" || subcommand === "promote") {
      // 인자를 못 읽었어도 커밋과 기록 자리를 알면 「바꾸기 전」 기록을 남긴다. 아무것도 돌지 않았다.
      const at = (name: string): string | undefined => (rest.indexOf(name) >= 0 ? rest[rest.indexOf(name) + 1] : undefined);
      const commit = at("--commit");
      if (commit !== undefined && commit !== "") {
        writeJson(at("--record"), stageHaltRecord(subcommand, { commit, "expect-active": at("--expect-active") }, reason, "", "none"), env);
      }
    }
    return subcommand === "doctor" ? 2 : 1;
  }

  if (subcommand === "dev" || subcommand === "promote") {
    try {
      return await runStage(subcommand, values, env, out, io.stageDeps ?? realDeps);
    } catch (error) {
      // 두 단계 함수는 throw 하지 않는다. 여기에 오면 운영을 어디까지 바꿨는지 모른다.
      const reason = error instanceof Error ? error.message : String(error);
      out(`실패: ${reason}`);
      if (values.commit !== undefined && values.commit !== "") {
        writeJson(values.record, stageHaltRecord(subcommand, values, reason, "", "unknown"), env);
      }
      return 1;
    }
  }

  try {
    const config = loadConfig();
    const makeDeps = io.stageDeps ?? realDeps;

    if (subcommand === "doctor") {
      // 사전 점검은 `run` 이 차례 첫머리에서 보는 다섯 항목과 같은 의존을 본다(ADR-0058 2.6).
      const result = await checkDeployCredentials(env, doctorDeps(makeDeps(config, env, out)));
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
      const runner = createProcessRunner();
      const target = createCloudflareReleaseTarget({ runner, fetch, config, env, cwd: WEB_DIR });
      const result = await runMigrateStep({ mergeCommit, declaredMigrations }, { target, clock: systemClock, env, log: out });
      writeRecord(values.record, { deployed: null, migration: result.migration, report: [] }, env);
      return result.exitCode;
    }

    const measurementEnv = parseMeasurementEnv(values.env);
    if (measurementEnv === null) {
      out(`실패: ${ENV_USAGE_ERROR}`);
      for (const line of USAGE) out(line);
      return 1;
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
      { mergeCommit, mergeCommitAt, declaredMigrations, humanApprovals, ...epicOption(values.epic), env: measurementEnv },
      makeDeps(config, env, out),
    );
    for (const line of result.report) out(line);
    writeRecord(
      values.record,
      {
        deployed: result.deployed,
        migration: result.migration,
        report: result.report,
        productionOrigin: config.productionOrigin,
        ...releaseRecordExtras(result),
      },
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
