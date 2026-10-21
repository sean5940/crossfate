/**
 * 결제 버튼 아래에 보일 진행 표시 문구를 고른다.
 *
 * 결제 버튼 글이 `결제하기` 로 고정되어, 예전에 버튼 글로 보이던 진행 표시를 버튼 아래 한 줄로 옮겼다.
 * 서버 액션이 도는 중(`pending`)이 먼저이고 그다음이 결제창이 열려 있는 동안(`windowOpen`)이다. 둘 다 아니면 null 이다.
 */
export function checkoutBusyMessage(
  state: { pending: boolean; windowOpen: boolean },
  t: { pending: string; paying: string },
): string | null {
  if (state.pending) return t.pending;
  if (state.windowOpen) return t.paying;
  return null;
}
