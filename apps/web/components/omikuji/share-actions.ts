/**
 * 결과 링크 복사와 기기 공유다 (ADR-0042 6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 함수는 TASK-3 이 채운다. 지금은 던지지 않고 타입이 허용하는 중립값을 돌려준다.
 */

export type CopyOutcome = "copied" | "denied";

/** clipboard.writeText 로 복사한다. 클립보드가 없거나 거절되면 'denied' 이고 던지지 않는다. */
export async function copyShareUrl(url: string, nav?: Navigator): Promise<CopyOutcome> {
  void url;
  void nav;
  return "denied";
}

/** 기기 공유 시트를 열 수 있는지 본다. */
export function canNativeShare(nav?: Navigator): boolean {
  void nav;
  return false;
}

export type NativeShareOutcome = "shared" | "cancelled" | "failed";

/** 파일을 함께 보낼 수 있으면 파일과 주소를, 아니면 주소만 한 번 보낸다. 사용자가 닫으면 'cancelled' 다. */
export async function nativeShare(input: { url: string; file: File | null }, nav?: Navigator): Promise<NativeShareOutcome> {
  void input;
  void nav;
  return "failed";
}
