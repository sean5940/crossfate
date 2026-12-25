/**
 * 출생 시계·음력·태국 출처를 고치기 전 판의 값을 뽑아 비교 기준 JSON 으로 쓴다(ADR-0080 6절 `CalendarBaseDump`).
 * 계산을 고치기 전 커밋에서 한 번 돌린다. git·시계·난수를 읽지 않아 같은 코드면 바이트까지 같은 파일이 나온다.
 *
 * 사용법: `node apps/web/scripts/dump-calendar-base.ts --out <json 경로> --base-commit <sha> [--extra-inputs <json 경로>]`
 * `--extra-inputs` 파일은 `CalendarInputSpec` 배열이다. 표본 1,200건 뒤에 그 순서대로 붙는다.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import { sortedJson } from "./sorted-json.ts";
import type { CalendarBaseDump, CalendarInputSpec } from "../test-support/reading-calendar.ts";

const USAGE =
  "사용법: node apps/web/scripts/dump-calendar-base.ts --out <json 경로> --base-commit <sha> [--extra-inputs <json 경로>]";

/** 음력 달 초하루를 뽑는 음력 해의 범위. 표본 날짜가 걸치는 해다. */
const LUNAR_YEARS = [1920, 2030] as const;

export async function buildCalendarBaseDump(options: {
  baseCommit: string;
  extraInputs?: readonly CalendarInputSpec[];
}): Promise<CalendarBaseDump> {
  // 렌더 대역(ops/subtype-render-hook.mjs)이 화면 모듈을 읽을 때 이 값을 찾는다.
  const { createElement } = await import("react");
  Reflect.set(globalThis, "__subtypeRender", { createElement });

  const { TYPE_KEYS, computeAxes } = await import("@crossfate/axes");
  const engines = await import("@crossfate/engines");
  const { calendarAuditSample, calendarInput, lunarMonthStarts, renderBirthInputFields } = await import(
    "../test-support/reading-calendar.ts"
  );
  const { readingFingerprint } = await import("../test-support/reading-accuracy.ts");
  const { typePagePath } = await import("../server/type-pages/type-page-content.ts");

  const inputs = [
    ...calendarAuditSample(),
    ...(options.extraInputs ?? []).map((spec) => ({ id: spec.id, input: calendarInput(spec) })),
  ];
  const samples: CalendarBaseDump["samples"][number][] = [];
  for (const { id, input } of inputs) {
    samples.push({
      id,
      typeKey: computeAxes(input).typeKey,
      fingerprint: await readingFingerprint(input),
      pillars: engines.computePillars(input),
      instantUtcMs: engines.birthInstant(input)?.utcMs ?? null,
      numerology: engines.computeNumerologyBirth(input).raw,
      thaiDayKey: engines.computeThai(input).raw.day.key,
    });
  }

  const thaiDays = Object.fromEntries(
    Object.entries(engines.THAI_DAYS).map(([key, { direction, avoidColor }]) => [key, { direction, avoidColor }]),
  ) as CalendarBaseDump["thaiDays"];

  return {
    baseCommit: options.baseCommit,
    samples,
    thaiDays,
    lunarMonths: lunarMonthStarts(...LUNAR_YEARS),
    inputFields: { ko: await renderBirthInputFields("ko"), en: await renderBirthInputFields("en") },
    typePagePaths: TYPE_KEYS.map((typeKey) => typePagePath(typeKey)),
  };
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let values: { out?: string; "base-commit"?: string; "extra-inputs"?: string };
  try {
    values = parseArgs({
      args: argv,
      options: { out: { type: "string" }, "base-commit": { type: "string" }, "extra-inputs": { type: "string" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  const { out, "base-commit": baseCommit, "extra-inputs": extraPath } = values;
  if (out === undefined || baseCommit === undefined) {
    return { exitCode: 1, lines: ["--out 과 --base-commit 이 필요하다.", USAGE] };
  }

  try {
    const extraInputs =
      extraPath === undefined ? [] : (JSON.parse(readFileSync(extraPath, "utf8")) as CalendarInputSpec[]);
    const dump = await buildCalendarBaseDump({ baseCommit, extraInputs });
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, sortedJson(dump));
    return {
      exitCode: 0,
      lines: [`덤프를 썼다: ${out} (표본 ${dump.samples.length}건, 음력 달 ${dump.lunarMonths.length}줄)`],
    };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

// 직접 실행할 때만 별칭 해석 hook 과 평 node 렌더 대역 hook 을 건다. 둘 다 이 줄 뒤에 가져오는 모듈에만 걸린다.
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  register(new URL("./ops/subtype-render-hook.mjs", import.meta.url));
  return main(argv);
});
