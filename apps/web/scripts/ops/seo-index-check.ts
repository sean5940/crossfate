/**
 * 운영 색인 조건 확인 CLI다 (ADR-0064 6절). 운영 주소의 robots.txt·사이트맵·사이트맵 주소·첫 화면 링크·소유 확인을
 * `server/seo/indexability.ts` 의 판정 함수로 돈다.
 *
 * 운영자가 `node apps/web/scripts/ops/seo-index-check.ts` 로 직접 돌린다(tsx 없음).
 * 상대 import 에 `.ts` 를 붙이고 `@/` 별칭을 쓰지 않는다.
 *
 * 지금은 `runIndexCheck` 스텁만 있다. fetcher 를 부르지 않고 빈 결과를 낸다. 몸체와 명령줄 입구는 TASK-1 이 둔다.
 */
import type { ResponseView, UrlIndexProblem } from "../../server/seo/indexability.ts";

/** 시험은 가짜 fetcher 를 넘긴다. 스텁. */
export async function runIndexCheck(
  _origin: string,
  _fetcher: (url: string, userAgent?: string) => Promise<ResponseView>,
  _checkedOn: string,
): Promise<{ rows: readonly string[]; problems: readonly UrlIndexProblem[] }> {
  return { rows: [], problems: [] };
}
