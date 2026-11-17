"use client";

/**
 * 결과 화면의 저장 버튼과 링크 상자를 묶는 클라이언트 섬이다 (ADR-0035 2.7).
 *
 * 서버 컴포넌트는 문자열과 숫자만 넘긴다. 문구 객체에는 함수 칸이 있어 여기서 직접 읽는다.
 * 저장 이미지 한 장을 약속 칸 하나에 담아 저장 버튼과 링크 상자가 나눠 쓴다.
 */

import { useState, type JSX } from "react";

import type { OmikujiGrade } from "@/server/omikuji/grades";

import { OMIKUJI_BRUSH_FONT } from "./brush-font";
import { OMIKUJI_RESULT_COPY_KO } from "./copy";
import { OmikujiSaveButton } from "./OmikujiSaveButton";
import { OmikujiShareBox } from "./OmikujiShareBox";
import { createShareImageSlot, renderShareImage, type ShareImageSpec } from "./share-image";

export function OmikujiResultActions(props: { spec: ShareImageSpec; grade: OmikujiGrade; shareUrl: string }): JSX.Element {
  const { spec, grade, shareUrl } = props;
  const [slot] = useState(() => createShareImageSlot(() => renderShareImage(spec, undefined, OMIKUJI_BRUSH_FONT.style.fontFamily)));

  return (
    <div className="flex flex-col gap-6">
      <OmikujiSaveButton spec={spec} grade={grade} copy={OMIKUJI_RESULT_COPY_KO} slot={slot} />
      <OmikujiShareBox url={shareUrl} grade={grade} copy={OMIKUJI_RESULT_COPY_KO} imageReady={() => slot.peek()} />
    </div>
  );
}
