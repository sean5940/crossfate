import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import type { GuardedRoute } from "@/server/open-step/guarded-routes";

import { FORTUNE_CALENDAR_GUARDED_ROUTES } from "./guarded-routes";

/** `apps/web/server/fortune-calendar/` 에서 저장소 뿌리까지 네 칸이다. */
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

/** ADR-0006 2절 응답 경로 목록의 종류별 개수다. */
const COUNT_BY_KIND: Record<GuardedRoute["kind"], number> = {
  page: 4,
  opengraph: 3,
  server_action: 2,
  payment_return: 1,
  route_handler: 5,
};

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

describe("운세 달력 보호 경로 목록", () => {
  // 목록이 비면 아래 두 시험은 아무것도 보지 않고 통과한다. 그래서 개수 시험을 맨 앞에 둔다.
  it("보호 경로 목록은 종류마다 정해진 개수와 같다", () => {
    const counts = Object.fromEntries(
      Object.keys(COUNT_BY_KIND).map((kind) => [kind, FORTUNE_CALENDAR_GUARDED_ROUTES.filter((route) => route.kind === kind).length]),
    );
    const names = FORTUNE_CALENDAR_GUARDED_ROUTES.map((route) => route.name);
    const actionPathMismatches = FORTUNE_CALENDAR_GUARDED_ROUTES.filter(
      (route) => route.kind === "server_action" && route.path !== route.module,
    ).map(label);

    expect({ counts, total: FORTUNE_CALENDAR_GUARDED_ROUTES.length, duplicateNames: names.length - new Set(names).size, actionPathMismatches }).toEqual({
      counts: COUNT_BY_KIND,
      total: 15,
      duplicateNames: 0,
      actionPathMismatches: [],
    });
  });

  // 렌더 시험이 목록의 module 을 불러온다. 파일 이름이 바뀌어 없는 경로가 남으면 그 경로는 검사 없이 빠진다.
  it("보호 경로 목록의 모든 module 파일이 저장소에 있다", () => {
    const missing = FORTUNE_CALENDAR_GUARDED_ROUTES.filter((route) => !existsSync(path.join(REPO_ROOT, route.module))).map(label);

    expect(missing).toEqual([]);
  });

  // 렌더 시험은 module 에서 exportName 을 꺼내 부른다. 이름이 틀리면 undefined 를 불러 본문 누출을 보지 못한다.
  it("보호 경로 목록의 모든 module 원문에 exportName 의 export 선언이 있다", () => {
    const undeclared = FORTUNE_CALENDAR_GUARDED_ROUTES.filter((route) => !declaresExport(route)).map(
      (route) => `${label(route)} 의 ${route.exportName}`,
    );

    expect(undeclared).toEqual([]);
  });
});
