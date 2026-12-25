/** 달력 파일(ICS, RFC 5545)의 글 다루기다. 자료를 가져오지 않아 2027년 달력을 만드는 서버와 `/lunar` 의 브라우저가 함께 쓴다. */

export const compactDate = (date: string): string => date.replaceAll("-", "");

/** 하루 종일 일정은 다음 날에 끝난다고 적는다. */
export function nextDay(date: string): string {
  return new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10);
}

export const escapeText = (text: string): string => text.replace(/[\\;,]/g, (mark) => `\\${mark}`).replaceAll("\n", "\\n");

/** 한 줄은 75바이트를 넘지 않는다. 넘으면 다음 줄을 빈칸 하나로 시작한다. 글자 가운데를 자르지 않는다. */
export function fold(line: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  let size = 0;
  for (const letter of line) {
    const bytes = encoder.encode(letter).length;
    if (size + bytes > 75) {
      lines.push(current);
      current = " ";
      size = 1;
    }
    current += letter;
    size += bytes;
  }
  return [...lines, current].join("\r\n");
}

/** 줄을 접고 CRLF 로 잇는다. */
export const icsText = (lines: readonly string[]): string => `${lines.map(fold).join("\r\n")}\r\n`;
