/** 카카오 공유·초대 중복 에픽(epic-20261104-i2-redo)이 새로 단 Key 다. keys.md 의 새 Key 두 개만 받는다. */
interface EpicI2RedoUxKeyTable {
  "02": "share_kakao";
  "03": "submit_error";
}

/** `data-ux-key` 값이다. 예: `epicI2RedoUxKey("02", "share_kakao")` 는 `ux.epic_20261104_i2_redo.02.share_kakao`. */
export function epicI2RedoUxKey<S extends keyof EpicI2RedoUxKeyTable>(screen: S, element: EpicI2RedoUxKeyTable[S]): string {
  return `ux.epic_20261104_i2_redo.${screen}.${element}`;
}
