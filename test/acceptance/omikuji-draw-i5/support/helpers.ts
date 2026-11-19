/**
 * omikuji-draw-i5 인수 시험(node·jsdom 두 환경)이 함께 쓰는 순수 도우미다. 앞 증분 도우미를 다시 내보낸다.
 * `endWordOf` 는 테스트 계획 1절 「흉 끝맺음 판정」 과 같은 규칙이고 구현의 `lastWordOf` 와 따로 짰다(앞 증분 도우미 그대로).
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
  settle,
  shareIdOf,
  squash,
  textOf,
  type Outcome,
  type Settled,
} from "../../omikuji-draw-i4/support/helpers";
