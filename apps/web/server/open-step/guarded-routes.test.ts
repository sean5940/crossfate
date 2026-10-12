import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OPEN_STEP_GUARDED_ROUTES, type GuardedRoute } from "./guarded-routes";

/** `apps/web/server/open-step/` 에서 저장소 뿌리까지 네 칸이다. */
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

/** 종류마다 목록에 있어야 하는 최소 개수다. 결과·궁합 두 화면이 페이지와 공유 이미지를 하나씩 갖고 리포트 서버 액션이 둘이라 이 숫자가 된다. */
const MIN_COUNT_BY_KIND: Record<GuardedRoute["kind"], number> = {
  page: 2,
  opengraph: 2,
  server_action: 2,
  payment_return: 1,
  route_handler: 1,
};

const REQUIRED_NAMES = ["unlock-report", "confirm-payment", "payment-return"];

/** 실패 메시지에 항목의 `name` 과 `module` 을 함께 적는다. */
function label(route: GuardedRoute): string {
  return `${route.name} (${route.module})`;
}

/** module 원문에 exportName 의 export 선언이 있는지 본다. 파일이 없으면 선언이 없는 것으로 센다. */
function declaresExport(route: GuardedRoute): boolean {
  const file = path.join(REPO_ROOT, route.module);
  if (!existsSync(file)) return false;
  const source = readFileSync(file, "utf8");
  const pattern =
    route.exportName === "default"
      ? /^export\s+default\b/m
      : new RegExp(`^export\\s+(async\\s+)?(function|const|class)\\s+${route.exportName}\\b`, "m");
  return pattern.test(source);
}

describe("열어보기 보호 경로 목록", () => {
  // 목록이 비면 아래 두 시험은 아무것도 보지 않고 통과한다. 그래서 개수 시험을 맨 앞에 둔다.
  it("보호 경로 목록은 종류마다 필요한 개수를 채운다", () => {
    const shortfalls = Object.entries(MIN_COUNT_BY_KIND)
      .map(([kind, min]) => ({
        kind,
        min,
        count: OPEN_STEP_GUARDED_ROUTES.filter((route) => route.kind === kind).length,
      }))
      .filter(({ count, min }) => count < min)
      .map(({ kind, min, count }) => `${kind}: ${count}개 (최소 ${min}개)`);
    const names = OPEN_STEP_GUARDED_ROUTES.map((route) => route.name);
    const missingNames = REQUIRED_NAMES.filter((name) => !names.includes(name));
    const actionPathMismatches = OPEN_STEP_GUARDED_ROUTES.filter(
      (route) => route.kind === "server_action" && route.path !== route.module,
    ).map(label);

    expect({ shortfalls, missingNames, actionPathMismatches }).toEqual({
      shortfalls: [],
      missingNames: [],
      actionPathMismatches: [],
    });
  });

  // 렌더 테스트가 목록의 module 을 불러온다. 파일 이름이 바뀌어 없는 경로가 남으면 그 경로는 검사 없이 빠진다.
  it("보호 경로 목록의 모든 module 파일이 저장소에 있다", () => {
    const missing = OPEN_STEP_GUARDED_ROUTES.filter((route) => !existsSync(path.join(REPO_ROOT, route.module))).map(label);

    expect(missing).toEqual([]);
  });

  // 렌더 테스트는 module 에서 exportName 을 꺼내 부른다. 이름이 틀리면 undefined 를 불러 본문 누출을 보지 못한다.
  it("보호 경로 목록의 모든 module 원문에 exportName 의 export 선언이 있다", () => {
    const undeclared = OPEN_STEP_GUARDED_ROUTES.filter((route) => !declaresExport(route)).map(
      (route) => `${label(route)} 의 ${route.exportName}`,
    );

    expect(undeclared).toEqual([]);
  });
});
