/** B worktree 덤프 전용 사본이다. 덤프에 쓰는 이름만 둔다(task 브랜치 support/constants.ts 와 같은 값). */
export const CARD_LIST = "ux.epic_20261102.01.card_list";
export const READING_COUNT = "ux.epic_20261102.01.reading_count";

export function fold(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}
