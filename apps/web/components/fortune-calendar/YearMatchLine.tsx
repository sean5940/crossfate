/**
 * 궁합 페이지 올해 두 사람 한 줄의 스텁이다 (ADR-0006 6절 `YearMatchLine`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 6축 점수 바로 앞 형제로 놓인다.
 */

export interface YearMatchLineProps {
  year: number;
  line: string;
}

export function YearMatchLine(_props: YearMatchLineProps) {
  return <div />;
}
