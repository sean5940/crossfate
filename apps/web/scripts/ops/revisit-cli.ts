/**
 * 재열람 운영 스크립트 셋(`weekly-revisit`·`yearly-revisit`·`revisit-mondays`)이 같이 쓰는 인자 해석과 저장소 열기다.
 *
 * 기존 세 스크립트와 달리 `--local`·`--remote` 를 꼭 받지 않는다. 시험이 `--local`·`--remote` 없이 `main` 을 부르고
 * 앱의 저장소 getter 를 대체하기 때문이다. 대상 인자를 주면 wrangler 로 부르는 D1 위의 어댑터(`revisit-wrangler.ts`)를 쓰고,
 * 주지 않으면 getter 길이다. getter 길은 D1 바인딩이 없는 Node 직접 실행에서 빈 결과를 낸다. 운영은 늘 `--remote` 를 준다.
 *
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 값으로 쓰지 않는다.
 */

import { parseArgs } from "node:util";

import { createWranglerD1 } from "../../../../scripts/ops/refund-adapters.mjs";
import { isWeekKey, kstDateKey, weekStartsAt } from "../../server/fortune-calendar/kst-period.ts";
import { getResultCreatedSource } from "../../server/metrics/result-created-source.ts";
import type { ResultCreatedSource } from "../../server/metrics/result-created-source.ts";
import { getRevisitReportStore } from "../../server/metrics/revisit-store.ts";
import type { RevisitReportStore } from "../../server/metrics/revisit-store.ts";
import { getWeeklyViewStore } from "../../server/metrics/weekly-views.ts";
import type { WeeklyViewStore } from "../../server/metrics/weekly-views.ts";
import { getSmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import type { SmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import type { OpsResult, OpsTarget } from "./ops-cli.ts";
import {
  createWranglerResultCreatedSource,
  createWranglerRevisitReportStore,
  createWranglerSmokeMarkerSource,
  createWranglerWeeklyViewStore,
} from "./revisit-wrangler.ts";

export type RevisitFlag = "week" | "since" | "until" | "record";

export interface RevisitArgs {
  week: string | null;
  since: string | null;
  until: string | null;
  record: boolean;
  /** 대상 인자를 안 줬으면 null 이다. 그때는 앱의 저장소 getter 를 쓴다. */
  target: OpsTarget | null;
  wranglerEnv: string | null;
}

export interface RevisitStores {
  views: WeeklyViewStore;
  reports: RevisitReportStore;
  results: ResultCreatedSource;
  /** `yearly-revisit` 만 쓴다. 표지 결과를 분모와 분자에서 뺀다. */
  markers: Pick<SmokeMarkerStore, "listMarkedResultIds">;
}

export interface RevisitDeps {
  now?: () => Date;
  /** 시험이 저장소 셋을 직접 넘긴다. 기본값은 대상 인자에 따라 wrangler 어댑터나 앱 getter 다. */
  openStores?: (target: OpsTarget | null, wranglerEnv: string | null) => RevisitStores;
}

export type RevisitParse = { ok: true; value: RevisitArgs } | { ok: false; message: string };

const OPTIONS = {
  week: { type: "string" },
  since: { type: "string" },
  until: { type: "string" },
  record: { type: "boolean" },
  local: { type: "boolean" },
  remote: { type: "boolean" },
  env: { type: "string" },
} as const;

const ENV_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(raw: string): boolean {
  return DATE_PATTERN.test(raw) && kstDateKey(weekStartsAt(raw)) === raw;
}

/** `accepted` 밖 인자를 주면 오류이고 `required` 인자가 없어도 오류다. */
export function parseRevisitArgs(
  argv: string[],
  accepted: readonly RevisitFlag[],
  required: readonly RevisitFlag[],
): RevisitParse {
  let values;
  try {
    values = parseArgs({ args: argv, options: OPTIONS, strict: true }).values;
  } catch (error) {
    return { ok: false, message: `인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}` };
  }

  for (const flag of ["week", "since", "until", "record"] as const) {
    if (values[flag] !== undefined && !accepted.includes(flag)) {
      return { ok: false, message: `--${flag} 은 이 스크립트가 받지 않는 인자다.` };
    }
  }
  for (const flag of required) {
    if (values[flag] === undefined) return { ok: false, message: `--${flag} 이 필요하다.` };
  }
  if (values.local && values.remote) {
    return { ok: false, message: "--local 과 --remote 는 함께 줄 수 없다." };
  }
  if (values.env !== undefined && !ENV_NAME_PATTERN.test(values.env)) {
    return { ok: false, message: "--env 이름 형식이 맞지 않는다." };
  }
  for (const flag of ["week", "since", "until"] as const) {
    const raw = values[flag];
    if (raw !== undefined && !isRealDate(raw)) {
      return { ok: false, message: `--${flag} 값 "${raw}" 은 실제 날짜의 YYYY-MM-DD 여야 한다.` };
    }
  }
  if (values.week !== undefined && !isWeekKey(values.week)) {
    return { ok: false, message: `--week 값 "${values.week}" 은 월요일이어야 한다.` };
  }

  return {
    ok: true,
    value: {
      week: values.week ?? null,
      since: values.since ?? null,
      until: values.until ?? null,
      record: Boolean(values.record),
      target: values.local ? "local" : values.remote ? "remote" : null,
      wranglerEnv: values.env ?? null,
    },
  };
}

/** 대상 인자가 있으면 wrangler 어댑터를, 없으면 앱의 저장소 getter 를 쓴다. */
export function openRevisitStores(target: OpsTarget | null, wranglerEnv: string | null): RevisitStores {
  if (target === null) {
    return {
      views: getWeeklyViewStore(),
      reports: getRevisitReportStore(),
      results: getResultCreatedSource(),
      markers: getSmokeMarkerStore(),
    };
  }
  // `refund-adapters.mjs` 의 기본값 `wranglerEnv = null` 을 타입 추론이 null 만 받는 것으로 읽는다. 실제로는 환경 이름 문자열도 받는다.
  const d1 = createWranglerD1({ target, wranglerEnv: wranglerEnv as null });
  return {
    views: createWranglerWeeklyViewStore(d1),
    reports: createWranglerRevisitReportStore(d1),
    results: createWranglerResultCreatedSource(d1),
    markers: createWranglerSmokeMarkerSource(d1),
  };
}

/**
 * 인자 오류면 오류 한 줄 뒤에 사용법 줄을 붙여 종료 코드 1 로 끝내고 저장소는 열지 않는다.
 * 인자가 맞으면 저장소를 열어 `body` 를 부른다. 던진 오류는 `실패:` 한 줄과 종료 코드 1 이다.
 */
export async function runRevisit(
  usage: string,
  parsed: RevisitParse,
  deps: RevisitDeps,
  body: (args: RevisitArgs, stores: RevisitStores, now: Date) => Promise<OpsResult>,
): Promise<OpsResult> {
  if (!parsed.ok) return { exitCode: 1, lines: [parsed.message, usage] };

  const { openStores = openRevisitStores, now = () => new Date() } = deps;
  try {
    return await body(parsed.value, openStores(parsed.value.target, parsed.value.wranglerEnv), now());
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
}
