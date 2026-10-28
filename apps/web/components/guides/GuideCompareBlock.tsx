/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-4 가 채운다. props 는 원문이 없어 추정했다.
import type { GuideCompareRow, GuideLang } from "@/server/guides/guide-types";

export function GuideCompareBlock(props: { lang: GuideLang; rows: readonly GuideCompareRow[] }) {
  return <div />;
}
