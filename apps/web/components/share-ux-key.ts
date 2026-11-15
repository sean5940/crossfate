/** 공유 유입 에픽(epic-20261115-2) 화면별로 Key 를 다는 요소 이름이다. keys.md 2절의 여덟 개만 받는다. */
interface ShareUxKeyTable {
  "01": "share_box" | "share_button" | "copy_button";
  "02": "share_url" | "invite_url";
  "03": "invite_box" | "share_button" | "copy_button";
}

/** 공유 부품의 `data-ux-key` 값이다. 예: `shareUxKey("01", "share_box")` 는 `ux.epic_20261115_2.01.share_box`. */
export function shareUxKey<S extends keyof ShareUxKeyTable>(screen: S, element: ShareUxKeyTable[S]): string {
  return `ux.epic_20261115_2.${screen}.${element}`;
}
