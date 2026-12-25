/** 문구 틀의 `{이름}` 자리를 채운다. 종 화면의 틀에는 조사 표시가 없어 풀이 문장용 `fmt` 를 브라우저에 싣지 않는다. */
export function fillBell(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}
