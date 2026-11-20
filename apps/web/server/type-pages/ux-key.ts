export const TYPE_INTRO_UX_KEYS = {
  pageTitle: "ux.type_intro_pages_32.01.page_title",
  ctaTop: "ux.type_intro_pages_32.01.cta_top",
  systemsSection: "ux.type_intro_pages_32.01.systems_section",
  systemsHeading: "ux.type_intro_pages_32.01.systems_heading",
  systemItem: "ux.type_intro_pages_32.01.system_item",
  systemName: "ux.type_intro_pages_32.01.system_name",
  systemValue: "ux.type_intro_pages_32.01.system_value",
  systemBody: "ux.type_intro_pages_32.01.system_body",
  ctaSystems: "ux.type_intro_pages_32.01.cta_systems",
  exampleSection: "ux.type_intro_pages_32.01.example_section",
  exampleHeading: "ux.type_intro_pages_32.01.example_heading",
  exampleItem: "ux.type_intro_pages_32.01.example_item",
  faqSection: "ux.type_intro_pages_32.01.faq_section",
  faqHeading: "ux.type_intro_pages_32.01.faq_heading",
  faqItem: "ux.type_intro_pages_32.01.faq_item",
  faqQuestion: "ux.type_intro_pages_32.01.faq_question",
  faqAnswer: "ux.type_intro_pages_32.01.faq_answer",
  ctaBottom: "ux.type_intro_pages_32.01.cta_bottom",
  typeHubLink: "ux.type_intro_pages_32.01.hub_link",
  hubTitle: "ux.type_intro_pages_32.02.page_title",
  hubList: "ux.type_intro_pages_32.02.type_list",
  hubTypeLink: "ux.type_intro_pages_32.02.type_link",
  hubTypeName: "ux.type_intro_pages_32.02.type_name",
  homeHubLink: "ux.type_intro_pages_32.03.hub_link",
} as const;

/** 유형 페이지 성격·재물운 절의 문장 묶음(절 제목은 묶음 밖)이다. 화면 명세 UX-epic-20261116-i2-02 의 Key 둘이다. */
export type TypePageSectionGroup = "personality_section" | "wealth_section";

export function typePageUxKey(element: TypePageSectionGroup): string {
  return `ux.epic_20261116_i2.02.${element}`;
}

export type TypeCtaPosition = "top" | "systems" | "bottom";

export const TYPE_CTA_UX_KEY: Readonly<Record<TypeCtaPosition, string>> = {
  top: TYPE_INTRO_UX_KEYS.ctaTop,
  systems: TYPE_INTRO_UX_KEYS.ctaSystems,
  bottom: TYPE_INTRO_UX_KEYS.ctaBottom,
};
