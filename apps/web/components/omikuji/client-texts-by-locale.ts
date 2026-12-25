/** 산통의 클라이언트 컴포넌트에 넘길 글을 화면 언어 하나로 만든다. 서버 컴포넌트만 부른다. */
import type { OmikujiLocale } from "@/server/omikuji/paths";

import { STICK_NUMBER_SLOT, type OmikujiActionTexts, type OmikujiDrawTexts } from "./client-texts";
import { omikujiCopy, omikujiForeignCopy } from "./copy-by-locale";
import { SHARE_IMAGE_FILE_NAME_FOREIGN } from "./share-image";

export function omikujiDrawTexts(locale: OmikujiLocale): OmikujiDrawTexts {
  const copy = omikujiCopy(locale);
  const { remaining, ...draw } = copy.draw;
  return {
    draw,
    remaining: [remaining(0), remaining(1), remaining(2), remaining(3)],
    boxLoading: copy.boxLoading,
    stickNumber: copy.stickNumber(STICK_NUMBER_SLOT),
  };
}

/** 쪽지 판(`isSlip`)은 저장·공유 안내 문구도 쪽지 판 것을 쓴다(UX-epic-20261220-i2-02). */
export function omikujiActionTexts(locale: OmikujiLocale, gradeName: string, isSlip: boolean): OmikujiActionTexts {
  const copySet = omikujiCopy(locale);
  const frame = isSlip ? copySet.slipFrame : copySet.result;
  const copy = {
    saveButton: frame.saveButton,
    saveBusy: frame.saveBusy,
    saveNote: frame.saveNote,
    saveDone: frame.saveDone,
    saveFailed: frame.saveFailed,
    shareBoxLabel: frame.shareBoxLabel,
    shareButton: frame.shareButton,
    copyButton: frame.copyButton,
    copyDone: frame.copyDone,
    copyManualNote: frame.copyManualNote,
    copyManualFieldLabel: frame.copyManualFieldLabel,
  };
  if (locale === "ko") return { copy, isMarked: false };
  // 다른 언어로 받는 사람은 산통을 모르므로 주소 앞에 무엇인지 한 줄을 붙인다. 한국어는 주소만 보내고 미리보기 카드가 등급을 보인다.
  return { copy, isMarked: true, shareText: omikujiForeignCopy(locale).shareText(gradeName), fileName: SHARE_IMAGE_FILE_NAME_FOREIGN };
}
