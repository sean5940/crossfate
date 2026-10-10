/**
 * 결제 대조 스크립트의 순수 판정: 인자와 조회 기간 해석.
 * 네트워크와 파일을 만지지 않고 현재 시각도 인자로 받는다.
 */

import { parseArgs } from "node:util";

// refund-rules.mjs 의 ENV_NAME_PATTERN 과 같은 식이다. 한쪽만 고치지 않는다.
const ENV_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/;
// 시간대가 없는 시각은 실행한 컴퓨터의 시간대로 읽혀 조회 기간이 달라지므로 받지 않는다.
// 날짜만 적은 값을 new Date 에 넣으면 UTC 자정이 된다.
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const TIME_FORMAT_HINT = "YYYY-MM-DD 이거나 시간대(Z 또는 +09:00)가 붙은 ISO 8601 시각이어야 한다.";
// 결제 직후 아직 확인하지 않은 결제를 D1 에 없는 결제로 오인하지 않도록 기본 종료 시각을 현재보다 앞에 둔다.
const DEFAULT_UNTIL_LAG_MS = 10 * 60 * 1000;

const OPTIONS = {
  from: { type: "string" },
  until: { type: "string" },
  local: { type: "boolean" },
  remote: { type: "boolean" },
  env: { type: "string" },
  "d1-json": { type: "string" },
  store: { type: "string" },
  help: { type: "boolean" },
};

function readInstant(value) {
  if (!DATE_ONLY_PATTERN.test(value) && !DATE_TIME_PATTERN.test(value)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * @param {string[]} argv
 * @param {Record<string, string | undefined>} env
 * @param {Date} now 기본 --until 을 정하는 기준 시각
 * @returns {{ ok: true, help: true } | { ok: true, args: object } | { ok: false, message: string }}
 */
export function parseReconcileArgs(argv, env, now) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: OPTIONS, allowPositionals: false, strict: true });
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
  const { values } = parsed;
  if (values.help) return { ok: true, help: true };

  if (values.from === undefined) return { ok: false, message: "--from 을 줘야 한다." };
  const from = readInstant(values.from);
  if (!from) return { ok: false, message: `--from 은 ${TIME_FORMAT_HINT}` };

  const until = values.until === undefined ? new Date(now.getTime() - DEFAULT_UNTIL_LAG_MS) : readInstant(values.until);
  if (!until) return { ok: false, message: `--until 은 ${TIME_FORMAT_HINT}` };
  if (from.getTime() >= until.getTime()) {
    return { ok: false, message: "--from 은 --until 보다 앞이어야 한다 (--until 을 생략하면 현재보다 10분 앞이다)." };
  }

  // --d1-json 으로 D1 을 파일에서 읽을 때도 취소 명령 예시에 넣을 D1 대상이 필요하다.
  if (Boolean(values.local) === Boolean(values.remote)) {
    return { ok: false, message: "--local 과 --remote 중 정확히 하나를 줘야 한다." };
  }

  if (values.env !== undefined && !ENV_NAME_PATTERN.test(values.env)) {
    return { ok: false, message: "--env 이름 형식이 맞지 않는다." };
  }

  if (!env.PORTONE_API_SECRET) {
    return { ok: false, message: "환경 변수 PORTONE_API_SECRET 이 비어 있다." };
  }

  return {
    ok: true,
    args: {
      from: from.toISOString(),
      until: until.toISOString(),
      target: values.local ? "local" : "remote",
      wranglerEnv: values.env ?? null,
      d1JsonPath: values["d1-json"] ?? null,
      storeId: values.store || env.PORTONE_STORE_ID || null,
    },
  };
}
