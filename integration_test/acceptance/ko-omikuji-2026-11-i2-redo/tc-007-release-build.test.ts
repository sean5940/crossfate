// @vitest-environment node
/**
 * TC-ko-omikuji-2026-11-i2-redo-007: 운영 빌드는 두 소유 확인 값 가운데 하나라도 비면 값 없이 실패하고 둘 다 있으면 통과한다.
 *
 * `assertReleaseSiteVerification` 에 인자 env 만 넘긴다. 셸 환경 값은 읽지 않는다.
 * 던진 오류는 값으로 받아 단언한다. 스텁이 던지지 않으면 `ReleaseBuildEnvError` 인스턴스 단언에서 red 다.
 */

import { describe, expect, it } from "vitest";

import { ReleaseBuildEnvError } from "@/scripts/release/measurement-id-check";
import { REQUIRED_BUILD_ENV } from "@/scripts/release/run";
import { assertReleaseSiteVerification } from "@/scripts/release/site-verification-check";

import { GOOGLE_TOKEN, NAVER_TOKEN } from "./support/constants";

const GOOGLE = "GOOGLE_SITE_VERIFICATION";
const NAVER = "NAVER_SITE_VERIFICATION";

function thrownBy(env: Readonly<Record<string, string | undefined>>): unknown {
  try {
    assertReleaseSiteVerification(env);
    return null;
  } catch (error) {
    return error;
  }
}

/** 빠진 값 오류의 꼴을 본다. `variables` 는 `variable` 로 허용하는 이름이다. */
function expectMissing(error: unknown, variables: readonly string[], label: string): void {
  expect(error, `${label}: ReleaseBuildEnvError 를 던짐`).toBeInstanceOf(ReleaseBuildEnvError);
  const fields = error as { reason?: unknown; variable?: unknown; message?: unknown };
  expect(fields.reason, `${label}: reason`).toBe("missing");
  expect(variables, `${label}: variable ${String(fields.variable)}`).toContain(fields.variable);
  const message = String(fields.message ?? "");
  expect(message.includes(GOOGLE_TOKEN), `${label}: 메시지에 구글 값`).toBe(false);
  expect(message.includes(NAVER_TOKEN), `${label}: 메시지에 네이버 값`).toBe(false);
}

describe("운영 빌드의 소유 확인 값 검사", () => {
  it("TC-ko-omikuji-2026-11-i2-redo-007 두 값이 다 있으면 던지지 않고 필수 빌드 환경 목록에 두 이름이 있다", () => {
    expect(thrownBy({ [GOOGLE]: GOOGLE_TOKEN, [NAVER]: NAVER_TOKEN }), "둘 다 있을 때 던진 것").toBeNull();
    expect(REQUIRED_BUILD_ENV, "REQUIRED_BUILD_ENV").toEqual(expect.arrayContaining([GOOGLE, NAVER]));
  });

  it("TC-ko-omikuji-2026-11-i2-redo-007 구글 값이 없으면 GOOGLE_SITE_VERIFICATION missing 으로 실패한다", () => {
    expectMissing(thrownBy({ [NAVER]: NAVER_TOKEN }), [GOOGLE], "구글 값 없음");
  });

  it("TC-ko-omikuji-2026-11-i2-redo-007 네이버 값이 공백뿐이면 NAVER_SITE_VERIFICATION missing 으로 실패한다", () => {
    expectMissing(thrownBy({ [GOOGLE]: GOOGLE_TOKEN, [NAVER]: "   " }), [NAVER], "네이버 값 공백");
  });

  it("TC-ko-omikuji-2026-11-i2-redo-007 두 값이 다 없으면 둘 가운데 하나의 missing 으로 실패한다", () => {
    expectMissing(thrownBy({}), [GOOGLE, NAVER], "둘 다 없음");
  });
});
