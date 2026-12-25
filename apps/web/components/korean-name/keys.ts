/** 한국 이름 화면의 요소 Key 다. 01 은 도구, 02 는 짓는 법 쪽이다. */
export function nameKey(name: string, screen: "01" | "02" = "01"): string {
  return `ux.korean_name.${screen}.${name}`;
}
