// 해설 글 화면의 UX Key 11개다(ADR-0010 6절). 머리는 `ux.seo_geo_aeo.` 이고 형제 모듈 open-step/ux-key.ts 와 같은 꼴이다.
// 원문 모양을 받지 못해 문자열 배열로 추정했다.
export const SEO_GEO_AEO_UX_KEYS: readonly string[] = [
  "ux.seo_geo_aeo.01.page_title",
  "ux.seo_geo_aeo.01.short_answer",
  "ux.seo_geo_aeo.01.body",
  "ux.seo_geo_aeo.01.compare_block",
  "ux.seo_geo_aeo.01.compare_heading",
  "ux.seo_geo_aeo.01.start_lead",
  "ux.seo_geo_aeo.01.start_link",
  "ux.seo_geo_aeo.02.page_title",
  "ux.seo_geo_aeo.02.article_list",
  "ux.seo_geo_aeo.02.article_link",
  "ux.seo_geo_aeo.03.guide_index_link",
];

/** 뒤에 더한 요소의 Key 다. 위 목록은 인수 시험이 열한 개로 고정하고 있어 따로 둔다. */
export const GUIDES_DEPTH_UX_KEYS = {
  table: "ux.guides_depth.01.table",
  pageLink: "ux.guides_depth.01.page_link",
  sources: "ux.guides_depth.01.sources",
  sourceLink: "ux.guides_depth.01.source_link",
  byline: "ux.guides_depth.01.byline",
  methodLink: "ux.guides_depth.01.method_link",
  topicGroup: "ux.guides_depth.02.topic_group",
  topicLink: "ux.guides_depth.02.topic_link",
} as const;
