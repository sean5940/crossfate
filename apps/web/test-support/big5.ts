/** Big5 의 상용·차상용 자리에 있는 글자다. 여기 없는 한자는 대개 간체나 일본식 글자라 번체 글 시험이 이 모음으로 가른다. */
export function big5Chars(): ReadonlySet<string> {
  const decoder = new TextDecoder("big5");
  const chars = new Set<string>();
  for (let lead = 0xa4; lead <= 0xf9; lead += 1) {
    if (lead > 0xc6 && lead < 0xc9) continue;
    for (let trail = 0x40; trail <= 0xfe; trail += 1) chars.add(decoder.decode(Uint8Array.of(lead, trail)));
  }
  return chars;
}
