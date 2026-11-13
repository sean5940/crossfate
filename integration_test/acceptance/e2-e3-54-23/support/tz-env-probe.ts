// @vitest-environment node
/**
 * 시간대 실행기 확인용 probe 다. 이름에 `.test.` 가 없어 부모 실행은 수집하지 않고 `runInTimezone` 이 띄운 자식만 돈다.
 * 자식이 받은 시간대에서 `new Date(0).getTimezoneOffset()` 을 읽어 `TZ_PROBE_OUT` 경로에 JSON 으로 쓴다.
 */

import { writeFileSync } from "node:fs";

import { it } from "vitest";

it("tz probe", () => {
  const out = process.env.TZ_PROBE_OUT;
  if (out === undefined) throw new Error("TZ_PROBE_OUT 이 없다. runInTimezone 으로 띄워야 한다");

  writeFileSync(out, JSON.stringify({ offset: new Date(0).getTimezoneOffset(), tz: process.env.TZ ?? null }));
});
