// @vitest-environment node

/**
 * auto-deploy-s6-i2-redo 인수 테스트(node 환경)가 기대는 시험 환경이 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. 실행기 동작에 기대는 단언도 두지 않아 구현이 채워진 뒤에도 같은 시험이 통과한다.
 */

import { describe, expect, it } from "vitest";

import { createReleaseTestWorld } from "@/test-support/release";

import { ACCOUNT, M_ADD, M_DROP, MEASUREMENT_ID, MP_SECRET, TOKEN } from "./support/run-world";

describe("env: 배포 실행기 시험 환경", () => {
  it("env: vitest 가 test/acceptance/auto-deploy-s6-i2-redo 디렉터리의 시험을 줍는다", () => {
    expect(new URL(import.meta.url).pathname).toContain("/test/acceptance/auto-deploy-s6-i2-redo/");
  });

  it("env: createReleaseTestWorld 를 import 해 만들 수 있고 측정 수집기가 있다", async () => {
    const world = createReleaseTestWorld({ pending: [M_DROP, M_ADD] });

    expect(typeof world.target.calls).toBe("function");
    expect(typeof world.target.previewDeploys).toBe("function");
    expect(typeof world.target.rewinds).toBe("function");
    expect(typeof world.collector.events).toBe("function");
    expect(typeof world.collector.snapshot).toBe("function");
    expect(typeof world.input).toBe("function");
    expect(await world.target.listPendingMigrations("production")).toEqual([M_DROP, M_ADD]);
  });

  it("env: 시험이 정한 자격 값은 시험 파일 안 고정 값이다", () => {
    expect(TOKEN).toBe("token-test-0123456789");
    expect(ACCOUNT).toBe("acct-test");
    expect(MEASUREMENT_ID).toBe("G-TEST000001");
    expect(MP_SECRET).toBe("mp-secret-test-0123456789");
  });
});
