/** 문구 틀의 `{이름}` 자리를 채운다. 조사 표시가 없는 언어의 틀에만 쓴다. 값이 없는 자리는 던져서 화면에 `{이름}` 이 남지 않게 한다. */
export function fillTemplate(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`문구 틀에 넣을 값이 없다: ${name}`);
    return String(value);
  });
}
