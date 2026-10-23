/**
 * 그룹이 없다는 안내의 스텁이다 (ADR-0007 6절 `NoGroupNotice`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 Key 는 `no_group_notice` 다.
 */

export interface NoGroupNoticeProps {
  screen: "06" | "07";
  text: string;
}

export function NoGroupNotice(_props: NoGroupNoticeProps) {
  return <div />;
}
