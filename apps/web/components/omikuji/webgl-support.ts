/**
 * WebGL2 를 쓸 수 있는지 판별한다 (ADR-0057 2.1·6절). three 를 부르지 않는다.
 * three `WebGL.isWebGL2Available` 과 같은 판별을 옮긴다. 판별 때 three 를 받으면 WebGL 없는 기기에서도 요청이 나가기 때문이다.
 *
 * 지금은 스텁이라 늘 false 다. TASK-1 이 채운다.
 */

export function canUseWebGL2(doc?: Document, win?: Window): boolean {
  void doc;
  void win;
  return false;
}
