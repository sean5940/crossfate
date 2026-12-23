/**
 * 계산 묶음을 받는다. 결과를 그리려 할 때 처음 부르므로 첫 화면 묶음에 들어가지 않는다(ADR-0081 2.2).
 * 실패한 약속을 기억해 두지 않아 다시 부르면 다시 받는다.
 */
export function loadDateTools(): Promise<typeof import("@crossfate/engines/date-tools")> {
  return import("@crossfate/engines/date-tools");
}
