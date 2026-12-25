// 글 출처. next.config 가 읽는 모듈이라 상대 import 만 쓴다.
import { GUIDE_ARTICLES_EN } from "../../content/guides/articles.en";
import { GUIDE_ARTICLES_KO } from "../../content/guides/articles.ko";
import { translatedGuideArticles } from "../../content/guides/translations";
import type { GuideArticle } from "./guide-types";

const ARTICLES: readonly GuideArticle[] = [...GUIDE_ARTICLES_KO, ...GUIDE_ARTICLES_EN, ...translatedGuideArticles()];

export function getGuideArticles(): readonly GuideArticle[] {
  return ARTICLES;
}
