/**
 * 서버가 산통의 클라이언트 컴포넌트에 넘기는 글의 꼴이다. 값은 서버 쪽 `client-texts-by-locale.ts` 가 화면 언어로 만든다.
 *
 * 문구 표(`copy-by-locale.ts`)는 모든 언어의 글을 끌어오므로 클라이언트 컴포넌트가 부르지 않는다. 부르면 여섯 언어 글이 브라우저로 간다.
 * 함수는 서버에서 넘길 수 없어 글자만 넘긴다. `client-text-boundary.test.ts` 가 이 두 가지를 지킨다.
 */
import type { OmikujiDrawCopy, OmikujiResultCopy } from "./copy";

/** 뽑기 판의 글이다. 남은 횟수 줄은 0번부터 3번까지 미리 쓴 네 줄이고 `stickNumber` 는 `{n}` 자리를 둔 틀 글이다. */
export interface OmikujiDrawTexts {
  draw: Omit<OmikujiDrawCopy, "remaining">;
  remaining: readonly [string, string, string, string];
  boxLoading: string;
  stickNumber: string;
}

export const STICK_NUMBER_SLOT = "{n}";

export function drawCopyFrom({ draw, remaining }: OmikujiDrawTexts): OmikujiDrawCopy {
  return { ...draw, remaining: (n) => remaining[n] };
}

/** 저장 버튼과 링크 상자가 쓰는 글이다. */
export type OmikujiActionCopy = Pick<
  OmikujiResultCopy,
  | "saveButton"
  | "saveBusy"
  | "saveNote"
  | "saveDone"
  | "saveFailed"
  | "shareBoxLabel"
  | "shareButton"
  | "copyButton"
  | "copyDone"
  | "copyManualNote"
  | "copyManualFieldLabel"
>;

export interface OmikujiActionTexts {
  copy: OmikujiActionCopy;
  /** 기기 공유 시트에 주소와 함께 넣는 글이다. 한국어는 주소와 그림만 보내 비어 있다. */
  shareText?: string;
  /** 저장하고 보내는 그림 파일의 이름이다. 없으면 기본 이름이다. */
  fileName?: string;
  /** 주소에 화면 표지가 이미 있는지다. */
  isMarked: boolean;
}
