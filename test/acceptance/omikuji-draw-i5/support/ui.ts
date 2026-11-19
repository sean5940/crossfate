/**
 * jsdom 시험이 화면을 그리고 누르고 기다릴 때 쓰는 도우미다(앞 증분 계획 1절 「결과 화면 렌더」·「누르고 있기」). 앞 증분 도우미를 다시 내보낸다.
 * 화면 도구를 불러오므로 node 시험에서는 부르지 않는다.
 */

export {
  advanceMs,
  flush,
  pause,
  placeResultDoubles,
  press,
  renderPanel,
  renderResult,
  resultTargetOf,
  until,
  type PanelOptions,
  type ResultDoubleOptions,
  type ResultDoubles,
  type ResultTarget,
} from "../../omikuji-draw-i4/support/ui";
