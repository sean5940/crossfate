// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// ScreenId 는 loadCopyReview83 의 반환형도 써서 fixtures.ts 에 둔다.
import type { AppLocale } from "@/i18n/config";

import type { ScreenId } from "./fixtures";

/** 스텁이라 빈 문자열을 낸다. 화면 렌더 글을 모으는 일은 구현 task 가 채운다. */
export async function screenTextForTest(
  screen: ScreenId,
  fixture: { locale: AppLocale; subjectId?: string; route?: string },
): Promise<string> {
  void screen;
  void fixture;
  return "";
}

/** 스텁이라 빈 HTML 과 0 을 낸다. */
export async function streamRouteForTest(input: {
  route: "result" | "checkout" | "invite" | "match";
  locale: AppLocale;
  subjectId: string;
  storeDelayMs: number;
}): Promise<{ firstChunkHtml: string; firstChunkAtMs: number; fullHtml: string }> {
  void input;
  return { firstChunkHtml: "", firstChunkAtMs: 0, fullHtml: "" };
}

/** PNG 머리(IHDR)의 너비·높이다. PNG 가 아니면 0 이다. */
function pngSize(bytes: Uint8Array): { width: number; height: number } {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24 || signature.some((byte, i) => bytes[i] !== byte)) return { width: 0, height: 0 };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

/**
 * 결과·궁합 공유 이미지 라우트(`opengraph-image.tsx`)의 기본 함수를 한국어 경로로 불러 응답 모양을 낸다.
 * 너비·높이는 응답 PNG 의 IHDR 에서 읽는다. 유형 그림 self-fetch 가 실패하면 라우트가 문양으로 물러서고 크기는 같다.
 */
export async function fetchOgImageForTest(
  kind: "result" | "match",
  id: string,
): Promise<{ status: number; contentType: string; width: number; height: number }> {
  const route =
    kind === "result"
      ? await import("@/app/[locale]/result/[id]/opengraph-image")
      : await import("@/app/[locale]/match/[id]/opengraph-image");
  const response = await route.default({ params: Promise.resolve({ locale: "ko", id }) });
  const bytes = new Uint8Array(await response.arrayBuffer());
  return {
    status: response.status,
    contentType: response.headers.get("content-type") ?? "",
    ...pngSize(bytes),
  };
}
