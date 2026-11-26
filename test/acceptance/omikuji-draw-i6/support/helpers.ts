/**
 * omikuji-draw-i6 인수 시험(node·jsdom 두 환경)이 함께 쓰는 순수 도우미다. 앞 증분 도우미를 다시 내보낸다.
 * `runSteps` 는 한 TC 의 관측 항목을 한 `it` 안에서 차례로 돌려 앞 항목이 실패해도 뒤 항목이 돈다(plan-qa-07).
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 불러올 때 시험 파일이 `server-only` 를 빈 모듈로 바꿔 두어야 한다.
 */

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
  runSteps,
  settle,
  shareIdOf,
  squash,
  textOf,
  type Outcome,
  type Settled,
} from "../../omikuji-draw-i5/support/helpers";
