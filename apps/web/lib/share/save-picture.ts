/** 브라우저에서 만든 그림을 기기에 저장한다. 브라우저에서만 쓴다. */
import { downloadBlob } from "@/lib/bell/picture";

/** 아이폰은 내려받은 그림이 파일 앱에 들어가 찾기 어렵다. 공유 창을 열면 바로 사진에 저장한다. */
function savesThroughSheet(file: File): boolean {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return apple && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
}

/** 공유 창으로 넘겼거나 사용자가 창을 닫았으면 `sheet`, 내려받기를 걸었으면 `download` 다. */
export async function savePicture(blob: Blob, name: string): Promise<"sheet" | "download"> {
  const file = new File([blob], name, { type: blob.type });
  if (savesThroughSheet(file)) {
    try {
      await navigator.share({ files: [file] });
      return "sheet";
    } catch (error) {
      if ((error as { name?: unknown } | null)?.name === "AbortError") return "sheet";
    }
  }
  downloadBlob(blob, name);
  return "download";
}
