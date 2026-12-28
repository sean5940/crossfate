/** 전각 숫자와 전각 구분자(차례로 `-` `.` `/` `0`~`9` `:`), 태국 숫자다. */
const WIDE = /[\uff0d-\uff1a\u0e50-\u0e59]/g;

/**
 * 일본어나 중국어 자판으로 친 전각 숫자와 태국 숫자를 보통 숫자로 바꾼다. 다른 글자는 그대로 둔다.
 * 보기에는 같은 숫자라 받지 않으면 손님이 무엇이 틀렸는지 알 수 없다.
 */
export function plainDigits(text: string): string {
  return text.replace(WIDE, (char) => {
    const code = char.charCodeAt(0);
    return code >= 0xff00 ? String.fromCharCode(code - 0xfee0) : String(code - 0x0e50);
  });
}
