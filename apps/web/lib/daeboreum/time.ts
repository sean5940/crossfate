/** 자료의 네 자리 시각(`1845`)을 화면 글로 바꾼다. 저녁인지 새벽인지는 곁의 글이 말한다. */
const parts = (clock: string): [number, string] => [Number(clock.slice(0, 2)) % 12 || 12, clock.slice(2)];

/** 「6시 45분」. 정각이면 「7시」 다. */
export function spokenTime(clock: string): string {
  const [hour, minute] = parts(clock);
  return minute === "00" ? `${hour}시` : `${hour}시 ${Number(minute)}분`;
}

/** 표에 쓰는 「6:45」 */
export function shortTime(clock: string): string {
  return parts(clock).join(":");
}
