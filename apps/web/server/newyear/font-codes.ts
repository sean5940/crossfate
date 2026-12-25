/** 글꼴에 든 글자를 읽는다. TTF 의 cmap 표에서 두 바이트 번호를 담는 꼴 4 만 본다. 그 밖의 글자(이모지, 드문 한자)는 없다고 본다. */
export function fontCodes(data: ArrayBuffer): Set<number> {
  const view = new DataView(data);
  const u16 = (at: number): number => view.getUint16(at);
  const tables = Array.from({ length: u16(4) }, (_, i) => 12 + i * 16);
  const entry = tables.find((at) => view.getUint32(at) === 0x636d6170); // "cmap"
  if (entry === undefined) throw new Error("cmap 표가 없다");
  const cmap = view.getUint32(entry + 8);
  const subtables = Array.from({ length: u16(cmap + 2) }, (_, i) => cmap + view.getUint32(cmap + 8 + i * 8));
  const at = subtables.find((offset) => u16(offset) === 4);
  if (at === undefined) throw new Error("cmap 꼴 4 표가 없다");
  const segments = u16(at + 6) / 2;
  const codes = new Set<number>();
  for (let i = 0; i < segments; i += 1) {
    const end = u16(at + 14 + i * 2);
    for (let code = u16(at + 16 + (segments + i) * 2); code <= end; code += 1) codes.add(code);
  }
  codes.delete(0xffff); // 표의 끝 표시다.
  return codes;
}
