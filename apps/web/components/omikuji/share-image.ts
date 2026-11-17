/**
 * 결과 공유 이미지 만들기와 저장이다 (ADR-0035 2.7·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 이미지 명세에는 토큰·뽑기 ID·날짜·회차·남은 횟수 칸이 없다.
 * 함수는 TASK-3 이 채운다. 지금은 타입이 허용하는 중립값을 돌려준다. 붓글씨 글꼴 이름도 TASK-3 이 정한다.
 */

import type { OmikujiResultView } from "../../server/omikuji/result-view";

import type { OmikujiResultCopy } from "./copy";

export const SHARE_IMAGE_SIZE = { width: 1080, height: 1350 } as const;

export const OMIKUJI_BRUSH_FONT_FAMILY: string = "serif";

export interface ShareImageSpec {
  gradeName: string;
  sijo: readonly [string, string, string];
  readingSummary: string;
  todoLine: string;
  artSrc: string;
  footer: string;
}

export function buildShareImageSpec(
  view: Pick<OmikujiResultView, "gradeName" | "verse" | "inkSrc">,
  copy?: OmikujiResultCopy,
): ShareImageSpec {
  void view;
  void copy;
  return { gradeName: "", sijo: ["", "", ""], readingSummary: "", todoLine: "", artSrc: "", footer: "" };
}

/** PNG. 글꼴·그림을 기다린 뒤 그린다. 실패하면 던진다. */
export async function renderShareImage(spec: ShareImageSpec, doc?: Document): Promise<Blob> {
  void spec;
  void doc;
  return new Blob([], { type: "image/png" });
}

export type SaveOutcome = "saved" | "cancelled";

export function isIosLike(nav: Navigator): boolean {
  void nav;
  return false;
}

/** 2.7 규칙. 취소 밖의 실패는 던진다. */
export async function saveShareImage(blob: Blob, env?: { nav?: Navigator; doc?: Document }): Promise<SaveOutcome> {
  void blob;
  void env;
  return "cancelled";
}
