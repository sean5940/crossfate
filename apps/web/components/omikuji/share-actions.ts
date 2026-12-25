/**
 * 결과 링크 복사와 기기 공유다 (ADR-0042 2.5·6절). 클라이언트 컴포넌트에서만 쓴다.
 * 어느 함수도 던지지 않는다. 실패는 반환값으로 알린다.
 */

import { SHARE_IMAGE_FILE_NAME } from "./share-image";

export type CopyOutcome = "copied" | "denied";

function currentNavigator(nav?: Navigator): Navigator | undefined {
  return nav ?? (typeof navigator === "undefined" ? undefined : navigator);
}

/** clipboard.writeText 로 복사한다. 클립보드가 없거나 거절되면 'denied' 이고 던지지 않는다. */
export async function copyShareUrl(url: string, nav?: Navigator): Promise<CopyOutcome> {
  const target = currentNavigator(nav);
  try {
    if (target?.clipboard === undefined || typeof target.clipboard.writeText !== "function") return "denied";
    await target.clipboard.writeText(url);
    return "copied";
  } catch {
    return "denied";
  }
}

/** 기기 공유 시트를 열 수 있는지 본다. */
export function canNativeShare(nav?: Navigator): boolean {
  return typeof currentNavigator(nav)?.share === "function";
}

export type NativeShareOutcome = "shared" | "cancelled" | "failed";

/** 파일을 함께 보낼 수 있으면 파일과 주소를, 아니면 주소만 한 번 보낸다. `text` 를 주면 주소 앞에 함께 보낸다. 사용자가 닫으면 'cancelled' 다. */
export async function nativeShare(input: { url: string; file: File | null; text?: string }, nav?: Navigator): Promise<NativeShareOutcome> {
  const target = currentNavigator(nav);
  if (target === undefined || typeof target.share !== "function") return "failed";
  const file = input.file;
  const withFile = file !== null && typeof target.canShare === "function" && target.canShare({ files: [file] });
  const link = input.text === undefined ? { url: input.url } : { text: input.text, url: input.url };
  try {
    await target.share(withFile && file !== null ? { files: [file], ...link } : link);
    return "shared";
  } catch (error) {
    // InvalidStateError 는 이미 창이 열려 있다는 뜻이다. 단추를 두 번 누른 때다.
    if (error instanceof DOMException && ["AbortError", "InvalidStateError"].includes(error.name)) return "cancelled";
    return "failed";
  }
}

/** 이미지 Blob 을 공유용 파일로 만든다. */
export function shareImageFile(blob: Blob, fileName: string = SHARE_IMAGE_FILE_NAME): File {
  return new File([blob], fileName, { type: "image/png" });
}
