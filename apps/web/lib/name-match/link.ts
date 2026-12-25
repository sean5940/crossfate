/**
 * 빈 칸 링크다. 주소에서 이름을 뜻하는 것은 `#` 뒤의 획수뿐이고 `#` 뒤는 서버로 가지 않는다.
 * 이름은 어떤 꼴로도 주소에 싣지 않는다.
 */
const STROKES = "(?:[2-9]|1[0-9]|2[0-2])";
const SENT_HASH = `^#${STROKES}(?:\\.${STROKES}){0,5}$`;

/** 획수 꼴이 아니면 null 이고 보통 첫 화면을 연다. */
export function readStrokes(hash: string): readonly number[] | null {
  return new RegExp(SENT_HASH).test(hash) ? hash.slice(1).split(".").map(Number) : null;
}

/** 보내는 사람의 획수만 놓인 주소다. `pageUrl` 은 이 쪽의 절대 주소다. */
export function blankUrl(pageUrl: string, strokes: readonly number[]): string {
  return `${pageUrl}?utm_source=name_share&utm_medium=share#${strokes.join(".")}`;
}

/** 받은 주소라는 표시다. 화면 코드가 붙기 전까지만 달려 있다. */
export const SENT_ATTR = "data-name-sent";

/** 받은 사람에게 보통 첫 화면이 먼저 비치지 않게 그리기 전에 도는 짧은 스크립트다. 바로 위 요소에 표시를 단다. */
export const SENT_SCRIPT = `if(/${SENT_HASH}/.test(location.hash))document.currentScript.parentElement.setAttribute("${SENT_ATTR}","")`;
