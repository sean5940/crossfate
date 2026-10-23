/**
 * 지난 기간 목록의 스텁이다 (ADR-0006 6절 `PastPeriodList`). TASK-4 이후 채운다.
 * 스텁은 항상 null 을 돌려준다. 채울 때는 `items` 가 비면 null 을 돌려주고 고른 항목에 `aria-current="true"` 를 단다.
 */

export interface PastPeriodListProps {
  screen: "01" | "03" | "07";
  heading: string;
  items: ReadonlyArray<{ periodKey: string; label: string; href: string }>;
  selected?: string;
}

export function PastPeriodList(_props: PastPeriodListProps) {
  return null;
}
