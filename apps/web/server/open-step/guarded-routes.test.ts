import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OPEN_STEP_GUARDED_ROUTES, type GuardedRoute } from "./guarded-routes";

/**
 * 보호 경로 목록은 구조만 확인한다.
 *
 * 렌더 테스트(인수 테스트)가 이 목록을 돌며 모듈을 불러 응답을 만든다. 목록이 빠지거나
 * 파일이 옮겨져 이름이 어긋나면 그 테스트가 엉뚱한 곳에서 터지거나 아무것도 확인하지
 * 않고 통과한다. 그래서 목록의 개수와 이름과 가리키는 파일과 export 이름을 여기서 먼저
 * 확인한다.
 */
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

function countOf(kind: GuardedRoute["kind"]): number {
  return OPEN_STEP_GUARDED_ROUTES.filter((route) => route.kind === kind).length;
}

function namesOf(kind: GuardedRoute["kind"]): string[] {
  return OPEN_STEP_GUARDED_ROUTES.filter((route) => route.kind === kind).map((route) => route.name);
}

/** 기본 내보내기는 `export default`, 이름 내보내기는 선언 또는 `export { }` 목록이다. */
function declaresExport(source: string, exportName: string): boolean {
  if (exportName === "default") return /^export\s+default\b/m.test(source);
  const declaration = new RegExp(`^export\\s+(async\\s+)?(function|const|class)\\s+${exportName}\\b`, "m");
  const list = new RegExp(`^export\\s*\\{[^}]*\\b${exportName}\\b[^}]*\\}`, "m");
  return declaration.test(source) || list.test(source);
}

describe("본문을 내보내지 않아야 하는 응답 경로 목록", () => {
  // 종류별 개수가 줄면 그 종류의 경로가 렌더 테스트 밖으로 빠진 것이다.
  it("목록에 페이지 2개 공유 이미지 2개 결제 복귀 1개가 있고 서버 액션은 2개 이상 route handler 는 1개 이상이다", () => {
    expect(countOf("page")).toBe(2);
    expect(countOf("opengraph")).toBe(2);
    expect(countOf("payment_return")).toBe(1);
    expect(countOf("server_action")).toBeGreaterThanOrEqual(2);
    expect(countOf("route_handler")).toBeGreaterThanOrEqual(1);
  });

  // 개수만 맞고 이름이 바뀌어도 렌더 테스트가 부르는 대상이 달라진다.
  it("목록에 리포트 서버 액션 unlock-report 와 confirm-payment 가 있고 결제 복귀 경로 이름은 payment-return 이다", () => {
    expect(namesOf("server_action")).toEqual(expect.arrayContaining(["unlock-report", "confirm-payment"]));
    expect(namesOf("payment_return")).toEqual(["payment-return"]);
  });

  // 파일이 옮겨졌는데 목록이 그대로면 렌더 테스트가 없는 파일을 부른다.
  it("목록의 모든 항목이 저장소에 있는 파일을 가리킨다", () => {
    const missing = OPEN_STEP_GUARDED_ROUTES.filter(
      (route) => !existsSync(path.join(REPO_ROOT, route.module)),
    ).map((route) => route.name);

    expect(missing).toEqual([]);
  });

  // 파일은 그대로인데 함수 이름이 바뀌면 렌더 테스트가 undefined 를 부른다. 없는 파일은 위 케이스가 잡으므로 건너뛴다.
  it("목록의 모든 항목이 가리키는 파일에 적힌 이름의 export 선언이 있다", () => {
    const undeclared = OPEN_STEP_GUARDED_ROUTES.filter((route) => {
      const file = path.join(REPO_ROOT, route.module);
      return existsSync(file) && !declaresExport(readFileSync(file, "utf8"), route.exportName);
    }).map((route) => route.name);

    expect(undeclared).toEqual([]);
  });
});
