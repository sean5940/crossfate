/**
 * omikuji-draw-i5 인수 시험(node·jsdom 두 환경)이 함께 쓰는 순수 도우미다. 앞 증분 도우미를 다시 내보낸다.
 * `endWordOf` 는 테스트 계획 1절 「흉 끝맺음 판정」 과 같은 규칙이고 구현의 `lastWordOf` 와 따로 짰다(앞 증분 도우미 그대로).
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 불러올 때 시험 파일이 `server-only` 를 빈 모듈로 바꿔 두어야 한다.
 */

import { expect } from "vitest";

/**
 * 한 TC 의 관측 항목을 한 `it` 안에서 차례로 돌린다. 앞 항목이 실패해도 뒤 항목은 돈다.
 * 하나라도 실패하면 모든 실패 사유를 모아 `AssertionError` 하나로 던진다.
 * red-first 판정은 TC 안의 모든 테스트가 assertion 실패여야 통과라서 부분 통과 `it` 을 따로 두지 않고 이 도우미로 묶는다.
 * `between` 은 항목 사이에 부른다(렌더 정리 등). 실패가 단언이 아닌 예외면 그대로 다시 던져 red 사유가 흐려지지 않게 한다.
 */
export async function runSteps(
  steps: ReadonlyArray<readonly [string, () => void | Promise<void>]>,
  between?: () => void,
): Promise<void> {
  const failures: string[] = [];
  for (const [label, step] of steps) {
    try {
      await step();
    } catch (error) {
      if (!(error instanceof Error) || error.name !== "AssertionError") throw error;
      failures.push(error.message.includes(label) ? error.message : `${label} ${error.message}`);
    }
    between?.();
  }
  // vitest 의 expect.fail 은 `AssertionError: ...` 로 보고돼 하네스가 assertion 실패로 센다.
  if (failures.length > 0) expect.fail(failures.join("\n"));
}

export {
  allByKey,
  cookieOf,
  describeError,
  drawReq,
  endWordOf,
  expectOk,
  firstSentence,
  inkExt,
  inkPathOf,
  leaks,
  norm,
  outcomeOf,
  pathOf,
  pd,
  settle,
  shareIdOf,
  squash,
  textOf,
  type Outcome,
  type Settled,
} from "../../omikuji-draw-i4/support/helpers";
