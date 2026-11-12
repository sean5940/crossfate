// @vitest-environment node
/**
 * TC-011 의 시간대 확인 스크립트다. 이름에 `.test.` 가 없어 부모 실행은 수집하지 않고 `runInTimezone` 이 띄운 자식만 돈다.
 *
 * 자식이 받은 시간대에서 아래를 계산해 `TZ_PROBE_OUT` 경로에 JSON 으로 쓴다.
 * - `offset`: `new Date(0).getTimezoneOffset()`
 * - `kstYears`: t1·t2·2026-12-31 23:59:59.999 KST·2027-01-01 0시 KST 를 `kstYear` 에 넣은 값
 * - `sentences`: P1~P6 마다 t1·t2·2026-07-01 0시 KST·2027-07-01 0시 KST 로 부른 `yearFortuneText(입력, "ko", 시각)`
 * 계산이 틀려도 던지지 않고 값을 그대로 쓴다. 판정은 부모 TC 가 한다.
 */

import { writeFileSync } from "node:fs";

import { it } from "vitest";

import { loadAxes, loadNarrate } from "./support/axes-access";
import { P1, P2, P3, P4, P5, P6 } from "./support/fixtures";

const KST_YEAR_TIMES = ["2026-12-31T14:59:59Z", "2026-12-31T15:00:00Z", "2026-12-31T23:59:59.999+09:00", "2027-01-01T00:00:00+09:00"];
const SENTENCE_TIMES = ["2026-12-31T14:59:59Z", "2026-12-31T15:00:00Z", "2026-07-01T00:00:00+09:00", "2027-07-01T00:00:00+09:00"];
const INPUTS = { P1, P2, P3, P4, P5, P6 };

it("tz probe", async () => {
  const out = process.env.TZ_PROBE_OUT;
  if (out === undefined) throw new Error("TZ_PROBE_OUT 이 없다. runInTimezone 으로 띄워야 한다");

  const { kstYear } = await loadAxes();
  const { yearFortuneText } = await loadNarrate();

  const sentences = Object.fromEntries(
    Object.entries(INPUTS).map(([label, input]) => [label, SENTENCE_TIMES.map((at) => yearFortuneText(input, "ko", new Date(at)))]),
  );

  writeFileSync(
    out,
    JSON.stringify({
      offset: new Date(0).getTimezoneOffset(),
      tz: process.env.TZ ?? null,
      kstYears: KST_YEAR_TIMES.map((at) => kstYear(new Date(at))),
      sentences,
    }),
  );
  // 자식 vitest 는 부모 시간 제한을 이어받지 않아 기본 5초라 부하 아래 import 가 넘긴다
}, 120_000);
