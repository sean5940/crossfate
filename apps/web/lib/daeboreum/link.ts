/**
 * 「달 뜨는 시각 보내기」 로 보낸 링크다. 지역은 `#` 뒤의 번호로만 싣는다. `#` 뒤는 서버로 가지 않는다.
 * 번호는 `content/daeboreum/2027.json` 의 첫 칸이고 이미 보낸 링크가 있어 바꾸지 않는다.
 */
const SENT_HASH = "^#c(?:[1-9]\\d?|1[0-5]\\d|16[0-7])$";

/** 지역 번호 꼴이 아니면 null 이고 서울을 보인다. */
export function readRegion(hash: string): number | null {
  return new RegExp(SENT_HASH).test(hash) ? Number(hash.slice(2)) : null;
}

/** `pageUrl` 은 이 쪽의 절대 주소다. 표지는 착지 기록이 이미 받는 두 가지만 붙인다. */
export function regionUrl(pageUrl: string, id: number): string {
  return `${pageUrl}?utm_source=moon_share&utm_medium=share#c${id}`;
}

/** 받은 주소라는 표시다. 화면 코드가 붙기 전까지만 달려 있다. */
export const SENT_ATTR = "data-moon-sent";

/**
 * 받은 사람에게 서울 시각이 먼저 비치지 않게 그리기 전에 도는 짧은 스크립트다. 바로 위 요소에 표시를 단다.
 * 화면 코드를 받지 못해도 답이 가려진 채 남지 않게 3초 뒤에는 스스로 뗀다.
 */
export const SENT_SCRIPT = `if(/${SENT_HASH}/.test(location.hash)){let e=document.currentScript.parentElement;e.setAttribute("${SENT_ATTR}","");setTimeout(()=>e.removeAttribute("${SENT_ATTR}"),3000)}`;
