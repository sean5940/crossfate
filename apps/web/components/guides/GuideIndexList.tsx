/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-5 가 채운다. props 는 원문이 없어 추정했다.
import type { GuideArticle, GuideLang } from "@/server/guides/guide-types";

export function GuideIndexList(props: { lang: GuideLang; articles: readonly GuideArticle[] }) {
  return <div />;
}
