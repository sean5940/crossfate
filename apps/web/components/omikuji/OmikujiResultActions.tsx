"use client";

/**
 * 결과 화면의 이미지 저장 버튼과 링크 상자를 묶는다 (ADR-0042 2.4·6절, UX-omikuji-draw-i3-02).
 *
 * 서버는 이미지 명세·공유 주소·단계와 화면 언어의 글(`omikujiActionTexts`)만 넘긴다. 넘기는 값에 함수가 있으면 운영 렌더가 실패한다.
 * 두 자식이 아무것도 그리지 않으면 묶음이 비어 `empty:hidden` 으로 여백도 남지 않는다.
 * 쪽지 판은 저장 버튼을 테두리 꼴로 받는다(`saveVariant`). 주 행동이 본편 길 하나이기 때문이다.
 */

import type { JSX } from "react";

import type { OmikujiAnyGrade } from "@/server/omikuji/grades";

import type { OmikujiActionTexts } from "./client-texts";
import { OmikujiSaveButton, type OmikujiSaveVariant } from "./OmikujiSaveButton";
import { OmikujiShareBox } from "./OmikujiShareBox";
import type { ShareImageSpec } from "./share-image";
import { OmikujiShareImageProvider } from "./share-image-context";

export function OmikujiResultActions(props: {
  spec: ShareImageSpec;
  url: string;
  grade: OmikujiAnyGrade;
  texts: OmikujiActionTexts;
  saveVariant?: OmikujiSaveVariant;
}): JSX.Element {
  const { spec, url, grade, saveVariant } = props;
  const { copy, shareText, fileName, isMarked } = props.texts;
  return (
    <OmikujiShareImageProvider spec={spec} fileName={fileName}>
      <div className="mt-8 flex flex-col gap-6 empty:hidden">
        <OmikujiSaveButton grade={grade} copy={copy} variant={saveVariant} />
        <OmikujiShareBox url={url} grade={grade} copy={copy} surface="omikuji" isMarked={isMarked} shareText={shareText} />
      </div>
    </OmikujiShareImageProvider>
  );
}
