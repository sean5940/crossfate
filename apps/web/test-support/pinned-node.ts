// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 저장소 뿌리 `.nvmrc` 의 고정 Node 판을 읽는다. 덤프 스크립트의 가드와 `PINNED_NODE_VERSION` 이 같은 값을 읽도록 한 곳에 둔다.
// 평 Node 가 직접 읽으므로 무거운 모듈을 가져오지 않는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** `.nvmrc` 를 읽어 앞 `v` 와 줄바꿈을 지운 판(예: `22.23.4`)을 낸다. */
export function readPinnedNodeVersion(repoRoot: string): string {
  return readFileSync(resolve(repoRoot, ".nvmrc"), "utf8").trim().replace(/^v/, "");
}
