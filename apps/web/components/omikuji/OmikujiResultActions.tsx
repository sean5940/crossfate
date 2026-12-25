"use client";

/**
 * 결과 화면의 이미지 저장 버튼과 링크 상자를 묶는다 (ADR-0042 2.4·6절, UX-omikuji-draw-i3-02).
 *
 * 두 컴포넌트가 받는 문구 묶음에는 함수 칸(`ordinal`·`redraw`)이 있어 서버 컴포넌트가 그대로 넘기면 운영 렌더가 실패한다.
 * 그래서 서버는 이미지 명세·공유 주소·단계만 넘기고 문구는 여기서 언어에 맞춰 붙인다.
 * 두 자식이 아무것도 그리지 않으면 묶음이 비어 `empty:hidden` 으로 여백도 남지 않는다.
 * 쪽지 판은 저장 버튼을 테두리 꼴로 받는다(`saveVariant`). 주 행동이 본편 길 하나이기 때문이다.
 * 쪽지 판(`isSlip`)은 저장·공유 안내 문구도 쪽지 판 것을 쓴다(UX-epic-20261220-i2-02).
 */

import type { JSX } from "react";

import type { OmikujiAnyGrade } from "@/server/omikuji/grades";
import type { OmikujiLocale } from "@/server/omikuji/paths";

import { omikujiCopy, omikujiForeignCopy } from "./copy-by-locale";
import { OmikujiSaveButton, type OmikujiSaveVariant } from "./OmikujiSaveButton";
import { OmikujiShareBox } from "./OmikujiShareBox";
import { SHARE_IMAGE_FILE_NAME_FOREIGN, type ShareImageSpec } from "./share-image";
import { OmikujiShareImageProvider } from "./share-image-context";

export function OmikujiResultActions(props: {
  spec: ShareImageSpec;
  url: string;
  grade: OmikujiAnyGrade;
  saveVariant?: OmikujiSaveVariant;
  isSlip?: boolean;
  locale?: OmikujiLocale;
}): JSX.Element {
  const { spec, url, grade, saveVariant, isSlip = false, locale = "ko" } = props;
  const { slipFrame, result } = omikujiCopy(locale);
  const copy = isSlip ? slipFrame : result;
  // 다른 언어로 받는 사람은 산통을 모르므로 주소 앞에 무엇인지 한 줄을 붙인다. 한국어는 주소와 그림만 보낸다.
  const shareText = locale === "ko" ? undefined : omikujiForeignCopy(locale).shareText(spec.gradeName);
  return (
    <OmikujiShareImageProvider spec={spec} fileName={locale === "ko" ? undefined : SHARE_IMAGE_FILE_NAME_FOREIGN}>
      <div className="mt-8 flex flex-col gap-6 empty:hidden">
        <OmikujiSaveButton grade={grade} copy={copy} variant={saveVariant} />
        <OmikujiShareBox url={url} grade={grade} copy={copy} surface="omikuji" isMarked={locale !== "ko"} shareText={shareText} />
      </div>
    </OmikujiShareImageProvider>
  );
}
