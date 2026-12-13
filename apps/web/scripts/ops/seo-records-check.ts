/**
 * 운영 기록 검사 CLI다. `--dir` 의 `query-research.md`·`ops-log.md`·`metrics.md` 를 읽어 단계별 규칙으로 검사한다.
 * 문제마다 `<AC> <파일>: <문장>` 한 줄을 내고 하나라도 있으면 종료 코드 1이다.
 * ADR-0064 2.5 의 「검색 도구」 덧붙인 열(sitemap_read_count·checked_on·epic)과 「색인 조건 확인」 표 꼴도 단계와 상관없이 본다.
 * 덧붙인 열이 빈 옛 줄은 그 검사를 받지 않는다(`server/seo-ops/records.ts`).
 *
 * 운영자가 `node apps/web/scripts/ops/seo-records-check.ts` 로 직접 돌린다(tsx 없음).
 * 상대 import 에 `.ts` 를 붙이고 `@/` 별칭을 쓰지 않는다. 지워도 남는 문법만 쓴다.
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { checkSeoRecords, parseSeoRecords } from "../../server/seo-ops/records.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/seo-records-check.ts --stage <baseline|deployed|judged> [--dir <디렉터리>]";
const DEFAULT_DIR = ".planning/epics/seo-geo-aeo";
const STAGES = ["baseline", "deployed", "judged"] as const;
type Stage = (typeof STAGES)[number];

/** 저장소 뿌리다. 운영자가 어느 디렉터리에서 돌려도 git 경로가 같은 파일을 가리키게 한다. */
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

/** 첫 커밋 날짜를 못 읽은 글이다. 검사기는 이 글의 날짜 검사를 건너뛰므로 끝에 경고로 알린다. */
const unreadable = new Set<string>();

/** 해설 글 소스에서 그 slug 가 처음 들어간 커밋의 KST 날짜다. 값이 안 나오면 null 이다. */
function firstCommitOf(slug: string, lang: "ko" | "en"): string | null {
  const date = readFirstCommit(slug, lang);
  if (date === null) unreadable.add(`${slug} (${lang})`);
  return date;
}

function readFirstCommit(slug: string, lang: "ko" | "en"): string | null {
  try {
    const out = execFileSync(
      "git",
      [
        "log",
        "--reverse",
        "-S",
        `slug: "${slug}"`,
        "--date=format-local:%Y-%m-%d",
        "--format=%cd",
        "--",
        `apps/web/content/guides/articles.${lang}.ts`,
      ],
      { cwd: REPO_ROOT, encoding: "utf8", env: { ...process.env, TZ: "Asia/Seoul" }, stdio: ["ignore", "pipe", "ignore"] },
    );
    return out.split("\n")[0]?.trim() || null;
  } catch {
    return null;
  }
}

export async function main(argv: string[]): Promise<OpsResult> {
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: { stage: { type: "string" }, dir: { type: "string" }, help: { type: "boolean" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (values.help) return { exitCode: 0, lines: [USAGE] };

  const stage = values.stage;
  if (stage === undefined || !(STAGES as readonly string[]).includes(stage)) {
    return { exitCode: 1, lines: ["--stage 는 baseline, deployed, judged 중 하나여야 한다.", USAGE] };
  }

  const dir = values.dir ?? join(REPO_ROOT, DEFAULT_DIR);
  let files;
  try {
    files = {
      queryResearch: readFileSync(join(dir, "query-research.md"), "utf8"),
      opsLog: readFileSync(join(dir, "ops-log.md"), "utf8"),
      metrics: readFileSync(join(dir, "metrics.md"), "utf8"),
    };
  } catch (error) {
    return { exitCode: 1, lines: [`기록 파일을 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }

  const problems = checkSeoRecords(parseSeoRecords(files), { stage: stage as Stage, firstCommitOf });
  const warning =
    unreadable.size === 0
      ? []
      : [`경고: 글 ${unreadable.size}편의 첫 커밋 날짜를 git 에서 읽지 못해 researched_on 날짜 검사를 건너뛰었다: ${[...unreadable].join(", ")}`];
  if (problems.length === 0) return { exitCode: 0, lines: [`문제 없음 (stage=${stage})`, ...warning] };
  return { exitCode: 1, lines: [...problems.map((p) => `${p.ac} ${p.file}: ${p.message}`), ...warning] };
}

runAsEntry(import.meta.url, main);
