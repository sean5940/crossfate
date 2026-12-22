/**
 * 실제 화면을 받는 시험 파일이 앱 서버를 차례로 쓰게 한다.
 *
 * `localeRouteResponseForTest` 가 띄우는 `next dev` 는 같은 폴더에서 둘을 함께 못 띄운다.
 * vitest 는 파일마다 다른 프로세스를 쓰므로 잠금 없이는 둘째 파일의 서버가 종료 1 로 끝난다.
 */

import { afterAll, beforeAll, vi } from "vitest";

import { stopResultAppServer } from "@/test-support/result-app-server";

import { acquireServerLock, releaseServerLock } from "../../../../integration_test/acceptance/result-expectation-gap-2/support/server-lock";

/** 시험 파일 맨 바깥에서 한 번 부른다. 앞 파일이 서버를 끌 때까지 기다린다. */
export function shareAppServer(): void {
  vi.setConfig({ testTimeout: 600_000, hookTimeout: 1_900_000 });
  beforeAll(acquireServerLock);
  afterAll(async () => {
    try {
      await stopResultAppServer();
    } finally {
      releaseServerLock();
    }
  });
}
