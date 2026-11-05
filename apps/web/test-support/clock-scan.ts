// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// packages/ 아래 시험 밖 코드에서 시각을 읽는 곳을 찾는다(ADR-0026 6절). 구현 전 스텁이다.

export interface ClockRead {
  file: string;
  line: number;
  kind: "fixed_reference" | "new_date_no_arg" | "date_now";
}

export async function findClockReads(rootDir: string): Promise<ClockRead[]> {
  void rootDir;
  return [];
}
