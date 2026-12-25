/**
 * 두 사람의 궁합을 셈하는 묶음을 받는다. 첫 입력칸에 초점이 갈 때 미리 부르므로 첫 화면 묶음에 들어가지 않는다.
 * 실패한 약속을 기억해 두지 않아 다시 부르면 다시 받는다.
 */
export function loadPairReader(): Promise<typeof import("./read")> {
  return import("./read");
}
