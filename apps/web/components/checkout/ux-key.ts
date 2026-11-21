/** 이 에픽 화면 요소의 `data-ux-key` 값이다. 예: `epicUxKey("03", "guide_card")` 는 `ux.epic_20261104.03.guide_card`. */
export function epicUxKey(screen: "03" | "04" | "05" | "07", element: string): string {
  return `ux.epic_20261104.${screen}.${element}`;
}
