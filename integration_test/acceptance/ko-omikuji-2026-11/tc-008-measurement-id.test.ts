// @vitest-environment node
/**
 * 운영 빌드 측정 ID 검사 인수 시험이다. TC-ko-omikuji-2026-11-008 을 본다(oracle: integration).
 *
 * `process.env.GA4_MEASUREMENT_ID` 를 읽지 않고 인자로만 넘긴다. 산출물 검사는 `os.tmpdir()` 아래 임시 디렉터리 둘로 본다.
 * 스텁 판의 `assertReleaseMeasurementId` 는 던지지 않으므로 `toThrow` 단언이 assertion 으로 실패한다.
 * 던진 오류의 칸은 `catchError` 로 받아 견준다. 던지지 않으면 undefined 가 나와 칸 단언도 assertion 으로 실패한다.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ReleaseBuildEnvError, assertReleaseMeasurementId, bundleHasMeasurementId } from "@/scripts/release/measurement-id-check";
import { REQUIRED_BUILD_ENV } from "@/scripts/release/run";

const GOOD = "G-TEST0000";
const BAD = "UA-12345-1";

let root = "";
let withId = "";
let withoutId = "";

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "ko-omikuji-tc008-"));
  withId = join(root, "withId");
  withoutId = join(root, "withoutId");
  for (const [dir, body] of [
    [withId, `self.__GA__ = "${GOOD}";\n`],
    [withoutId, "console.log(1)\n"],
  ] as const) {
    mkdirSync(join(dir, "static", "chunks"), { recursive: true });
    writeFileSync(join(dir, "static", "chunks", "app.js"), body);
  }
});

afterAll(() => {
  if (root !== "") rmSync(root, { recursive: true, force: true });
});

function catchError(run: () => unknown): unknown {
  try {
    run();
    return undefined;
  } catch (error) {
    return error;
  }
}

describe("TC-ko-omikuji-2026-11-008 운영 빌드 측정 ID 검사", () => {
  it("TC-ko-omikuji-2026-11-008 운영 빌드의 측정 ID 검사는 없거나 꼴이 틀린 값을 값 없이 거부하고 맞는 값을 돌려주며 산출물에 그 ID 가 있는지 가린다", async () => {
    // (가) 없음 둘
    for (const env of [{}, { GA4_MEASUREMENT_ID: "" }] as const) {
      const label = JSON.stringify(env);
      expect(() => assertReleaseMeasurementId(env), `${label} 는 ReleaseBuildEnvError`).toThrow(ReleaseBuildEnvError);
      const error = catchError(() => assertReleaseMeasurementId(env)) as ReleaseBuildEnvError | undefined;
      expect(error?.variable, `${label} variable`).toBe("GA4_MEASUREMENT_ID");
      expect(error?.reason, `${label} reason`).toBe("missing");
    }
    // 꼴 틀림
    expect(() => assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: BAD }), "BAD 는 ReleaseBuildEnvError").toThrow(ReleaseBuildEnvError);
    const malformed = catchError(() => assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: BAD })) as ReleaseBuildEnvError | undefined;
    expect(malformed?.variable, "BAD variable").toBe("GA4_MEASUREMENT_ID");
    expect(malformed?.reason, "BAD reason").toBe("malformed");
    expect(malformed?.message ?? "", "message 에 BAD 값이 없다").not.toContain(BAD);
    // 맞는 값
    expect(catchError(() => assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: GOOD })), "GOOD 은 던지지 않는다").toBeUndefined();
    expect(assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: GOOD }), "GOOD 을 돌려준다").toBe(GOOD);
    expect(REQUIRED_BUILD_ENV, "REQUIRED_BUILD_ENV 에 GA4_MEASUREMENT_ID").toContain("GA4_MEASUREMENT_ID");

    // (나) 산출물 검사
    expect(await bundleHasMeasurementId(withId, GOOD), "withId 는 참").toBe(true);
    expect(await bundleHasMeasurementId(withoutId, GOOD), "withoutId 는 거짓").toBe(false);
  });
});
