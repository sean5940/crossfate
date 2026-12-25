/** 친구 궁합판의 글이다. 서버 컴포넌트만 읽고 브라우저 부품에는 쓰는 글만 넘긴다. */
import { copyLocaleOf } from "./config";
import dictionary from "./friend-board.json";

export type FriendBoardCopy = (typeof dictionary)["ko"];

/** 언어를 더하고 글을 빠뜨리면 여기서 타입 오류가 난다. */
const COPY: Readonly<Record<"ko" | "en" | "ja", FriendBoardCopy>> = dictionary;

export function isFriendBoardLocale(locale: string): boolean {
  return Object.hasOwn(COPY, locale);
}

/** 글이 없는 언어는 영어로 보인다. 그런 언어는 아직 열지 않았다. */
export function friendBoardCopy(locale: string): FriendBoardCopy {
  return COPY[locale === "ja" ? "ja" : copyLocaleOf(locale)];
}

/** 그 언어로 쓴 글이 있는가. `friendBoardCopy` 는 없는 언어에 영어를 주므로 그 값으로는 알 수 없다. */
export function hasFriendBoardCopy(locale: string): boolean {
  return Object.hasOwn(COPY, locale);
}

export type SendCopy = Pick<FriendBoardCopy, "send" | "copyAria" | "linkCopied" | "textCopied" | "copyFailed">;

/** 보내기 단추가 쓰는 글만 고른다. 통째로 넘기면 다른 화면의 글까지 브라우저로 간다. */
export function sendCopyOf({ send, copyAria, linkCopied, textCopied, copyFailed }: FriendBoardCopy): SendCopy {
  return { send, copyAria, linkCopied, textCopied, copyFailed };
}
