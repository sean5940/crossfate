/**
 * 결과 계산을 고치기 전 판의 값을 뽑아 비교 기준 JSON 으로 쓴다(ADR 6절 `ReadingBaseDump`).
 * 계산을 고치기 전 커밋에서 한 번 돌린다. git·시계·난수를 읽지 않아 같은 코드면 바이트까지 같은 파일이 나온다.
 *
 * 사용법: `node apps/web/scripts/dump-reading-base.ts --out <json 경로> --base-commit <sha> [--moon-times <json 경로>]`
 * `--moon-times` 파일은 `[{ "utc": "<ISO 시각>", "lat"?: 수, "lon"?: 수 }]` 꼴이다. 주지 않으면 정해진 시각 240개를 쓴다.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import type { ReadingBaseDump } from "../test-support/reading-accuracy.ts";

const USAGE =
  "사용법: node apps/web/scripts/dump-reading-base.ts --out <json 경로> --base-commit <sha> [--moon-times <json 경로>]";

const SEOUL = { lat: 37.5665, lon: 126.978 };
const MOON_TIME_COUNT = 240;
/** 1920-01-01 부터 2030-12-31 까지의 일수. */
const MOON_DAY_SPAN = 40_542;
/** 공유 행에 적는 고정 시각. 저장 코드가 적은 실제 시각은 돌릴 때마다 달라 이 값으로 바꾼다. */
const SHARE_CREATED_AT = "2026-09-06T00:00:00.000Z";

const PERSONAL_COUNT = 12;
const GROUP_COUNT = 10;
const COMPAT_COUNT = 10;
/** 제목은 늦은 쪽인데 E2 는 이른 쪽인 결과를 개인·그룹·궁합마다 이만큼 넣는다. */
const CONFLICT_COUNT = 3;

export interface MoonTimeInput {
  utc: string;
  lat?: number;
  lon?: number;
}

type LegacyShare = ReadingBaseDump["legacyShares"][number];

export function defaultMoonTimes(): MoonTimeInput[] {
  return Array.from({ length: MOON_TIME_COUNT }, (_, i) => {
    const day = Math.floor((i * MOON_DAY_SPAN) / (MOON_TIME_COUNT - 1));
    return { utc: new Date(Date.UTC(1920, 0, 1 + day, (i * 5) % 24, (i * 17) % 60)).toISOString() };
  });
}

const auditId = (n: number) => `audit-${String(n).padStart(4, "0")}`;
const shareId = (kind: string, n: number) => `audit-${kind}-${String(n).padStart(2, "0")}`;

/** 공유마다 어느 표본이 들어가는지 정한다. */
function planShares(samples: ReadingBaseDump["samples"]) {
  const groups = Array.from({ length: GROUP_COUNT }, (_, k) => [0, 1, 2, 3].map((n) => auditId(40 * k + n)));
  const compats = Array.from({ length: COMPAT_COUNT }, (_, k) => [auditId(100 * k + 1), auditId(100 * k + 2)]);

  // 앞 세 그룹·궁합의 첫 사람을 바꿔 넣으므로 남는 사람과 겹치지 않는 표본에서 고른다.
  const seated = new Set([...groups, ...compats].flatMap((ids) => ids.slice(1)));
  const conflicts = samples
    .filter((s) => (s.subAxes.E1 + s.subAxes.E2 + s.subAxes.E3) / 3 >= 0 && s.subAxes.E2 > 0 && !seated.has(s.id))
    .slice(0, CONFLICT_COUNT)
    .map((s) => s.id);
  if (conflicts.length < CONFLICT_COUNT) throw new Error("제목과 E2 가 어긋나는 표본이 모자란다.");
  conflicts.forEach((id, k) => {
    groups[k]![0] = id;
    compats[k]![0] = id;
  });

  const rest = samples.filter((s) => !conflicts.includes(s.id)).slice(0, PERSONAL_COUNT - CONFLICT_COUNT);
  return { personal: [...conflicts, ...rest.map((s) => s.id)], groups, compats };
}

export async function buildReadingBaseDump(options: {
  baseCommit: string;
  moonTimes?: readonly MoonTimeInput[];
}): Promise<ReadingBaseDump> {
  // 판정 모듈은 확장자 없는 상대 import 를 써서 평 node 로는 정적으로 못 푼다. hook 을 건 뒤에 가져온다.
  const { TYPE_KEYS, computeAxes } = await import("@crossfate/axes");
  const { BRANCHES, STEMS, branchTenGod, computeThai } = await import("@crossfate/engines");
  const { ascendantAt, auditSample, moonLongitudeAt, resultSentences, sunLongitudeAt } = await import(
    "../test-support/reading-accuracy.ts"
  );
  const { typePagePath } = await import("../server/type-pages/type-page-content.ts");
  const { sqliteD1 } = await import("../lib/__tests__/sqliteD1.ts");
  const { d1Store } = await import("../lib/db/d1.ts");
  const { createD1GroupStore } = await import("../server/groups/d1-group-store.ts");

  const inputs = new Map(auditSample().map(({ id, input }) => [id, input]));
  const samples: ReadingBaseDump["samples"][number][] = [];
  for (const [id, input] of inputs) {
    const axes = computeAxes(input);
    const { timingTitle, codes } = await resultSentences(input, "ko");
    samples.push({
      id,
      typeKey: axes.typeKey,
      subAxes: axes.subAxes,
      e2: axes.e2.value,
      thaiDayKey: computeThai(input).raw.day.key,
      timingTitle,
      sentenceCodes: codes,
    });
  }

  /** 운영 저장 코드로 빈 DB 에 쓰고 행을 읽는다. 무작위 아이디와 시각만 정해진 값으로 바꾼다. */
  const share = async (kind: LegacyShare["kind"], id: string, sampleIds: readonly string[]): Promise<LegacyShare> => {
    const db = sqliteD1();
    const store = d1Store(db);
    const stableIds = new Map<unknown, string>();
    const stored: string[] = [];
    for (const sampleId of sampleIds) {
      const saved = await store.saveReading(inputs.get(sampleId)!);
      stableIds.set(saved.id, sampleId);
      stored.push(saved.id);
    }
    const tables = ["readings"];
    if (kind === "compat") {
      stableIds.set((await store.saveMatch(stored[0]!, stored[1]!)).id, id);
      tables.push("matches");
    }
    if (kind === "group") {
      const groups = createD1GroupStore(db);
      const now = new Date(SHARE_CREATED_AT);
      await groups.createGroup({ id, creatorResultId: stored[0]!, requestId: `${id}-create`, now });
      for (const [i, resultId] of stored.slice(1).entries()) {
        const added = await groups.addMember({ groupId: id, resultId, requestId: `${id}-join-${i + 2}`, now });
        if (added.result !== "added") throw new Error(`그룹 ${id} 에 넣지 못했다: ${added.result}`);
      }
      tables.push("work_groups", "work_group_members");
    }
    const rows: Record<string, unknown>[] = [];
    for (const table of tables) {
      const { results } = await db.prepare(`select * from ${table} order by rowid`).run<Record<string, unknown>>();
      for (const row of results) {
        const columns = Object.entries(row).map(([name, value]) => [
          name,
          name === "created_at" ? SHARE_CREATED_AT : (stableIds.get(value) ?? value),
        ]);
        rows.push({ table, ...Object.fromEntries(columns) });
      }
    }
    return { kind, id, rows };
  };

  const plan = planShares(samples);
  const legacyShares: LegacyShare[] = [];
  for (const id of plan.personal) legacyShares.push(await share("personal", id, [id]));
  for (const [k, ids] of plan.groups.entries()) legacyShares.push(await share("group", shareId("group", k), ids));
  for (const [k, ids] of plan.compats.entries()) legacyShares.push(await share("compat", shareId("match", k), ids));

  return {
    baseCommit: options.baseCommit,
    samples,
    branchTenGods: STEMS.flatMap((dayMaster) =>
      BRANCHES.map((branch) => ({ dayMaster, branch, tenGod: branchTenGod(dayMaster, branch) })),
    ),
    moonTimes: (options.moonTimes ?? defaultMoonTimes()).map(({ utc, lat = SEOUL.lat, lon = SEOUL.lon }) => {
      const at = new Date(utc);
      return { utc, sun: sunLongitudeAt(at), moon: moonLongitudeAt(at), asc: ascendantAt(at, lat, lon), lat, lon };
    }),
    typePagePaths: TYPE_KEYS.map((typeKey) => typePagePath(typeKey)),
    legacyShares,
  };
}

/** 객체 키를 이름순으로 세운다. 배열 순서는 그대로 둔다. */
function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, item]) => [key, sortKeys(item)]),
  );
}

function readMoonTimes(file: string): MoonTimeInput[] {
  const values = JSON.parse(readFileSync(file, "utf8")) as unknown;
  if (!Array.isArray(values)) throw new Error("--moon-times 파일은 배열이어야 한다.");
  for (const value of values as Partial<MoonTimeInput>[]) {
    // 시간대가 없으면 돌리는 기계의 시간대로 읽혀 덤프가 달라진다.
    if (typeof value?.utc !== "string" || !/T.*(Z|[+-]\d{2}:\d{2})$/.test(value.utc) || Number.isNaN(Date.parse(value.utc))) {
      throw new Error(`--moon-times 의 utc 는 시간대가 붙은 ISO 시각이어야 한다: ${JSON.stringify(value)}`);
    }
  }
  return values as MoonTimeInput[];
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let values: { out?: string; "base-commit"?: string; "moon-times"?: string };
  try {
    values = parseArgs({
      args: argv,
      options: { out: { type: "string" }, "base-commit": { type: "string" }, "moon-times": { type: "string" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  const { out, "base-commit": baseCommit, "moon-times": moonTimesFile } = values;
  if (out === undefined || baseCommit === undefined) {
    return { exitCode: 1, lines: ["--out 과 --base-commit 이 필요하다.", USAGE] };
  }

  try {
    const dump = await buildReadingBaseDump({
      baseCommit,
      ...(moonTimesFile === undefined ? {} : { moonTimes: readMoonTimes(moonTimesFile) }),
    });
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(sortKeys(dump), null, 2)}\n`);
    const shares = (kind: LegacyShare["kind"]) => dump.legacyShares.filter((s) => s.kind === kind).length;
    return {
      exitCode: 0,
      lines: [
        `덤프를 썼다: ${out}`,
        `표본 ${dump.samples.length} 지지 십신 ${dump.branchTenGods.length} 하늘 위치 ${dump.moonTimes.length} 유형 페이지 ${dump.typePagePaths.length}`,
        `공유 결과 개인 ${shares("personal")} 그룹 ${shares("group")} 궁합 ${shares("compat")}`,
      ],
    };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(ops/alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
