import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * 잠금 판단은 환불한 구매를 닫는 함수로만 한다.
 *
 * `findPurchase` 는 환불한 구매의 행도 그대로 돌려준다. 화면이 그 결과가 null 이
 * 아닌지만 보고 열면 환불한 리포트가 열린 채 남는다. 그래서 `apps/web/app` 에서는
 * 행이 필요한 화면이 `findUnlockedPurchase` 를, 참거짓만 필요한 곳이 `isUnlocked` 를
 * 쓴다. `findPurchase` 는 `lib/` 안에서만 쓴다.
 */
const APP_DIR = fileURLToPath(new URL("../../app", import.meta.url));

/** apps/web/app 아래 .ts·.tsx 소스 가운데 이름이 단어로 들어간 파일의 상대 경로 */
function filesUsing(name: string): string[] {
  const pattern = new RegExp(`\\b${name}\\b`);
  return readdirSync(APP_DIR, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .filter((file) => pattern.test(readFileSync(path.join(APP_DIR, file), "utf8")))
    .sort();
}

describe("apps/web/app 의 잠금 판단", () => {
  it("apps/web/app 아래 소스에는 findPurchase 가 한 곳도 없다", () => {
    expect(filesUsing("findPurchase")).toEqual([]);
  });

  // 위 케이스는 스캔이 파일을 하나도 읽지 못해도 통과한다. 그래서 쓰고 있다고
  // 아는 심볼을 같은 스캔으로 찾아 대조한다.
  it("같은 스캔으로 actions.ts 의 isUnlocked 사용은 찾을 수 있다", () => {
    expect(filesUsing("isUnlocked")).toContain("actions.ts");
  });
});
