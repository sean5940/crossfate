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

/**
 * 유형 페이지 화면 요소 이름 21개다(ADR-0049). 앞 19개는 `TYPE_INTRO_UX_KEYS` 의 요소 순서와 같다.
 */
export const TYPE_PAGE_UX_ELEMENTS = [
  "page_title",
  "cta_top",
  "systems_section",
  "systems_heading",
  "system_item",
  "system_name",
  "system_value",
  "system_body",
  "cta_systems",
  "example_section",
  "example_heading",
  "example_item",
  "faq_section",
  "faq_heading",
  "faq_item",
  "faq_question",
  "faq_answer",
  "cta_bottom",
  "hub_link",
  "personality_section",
  "wealth_section",
] as const;

export type TypePageUxElement = (typeof TYPE_PAGE_UX_ELEMENTS)[number];

/**
 * 유형 페이지 요소의 화면 Key 다(ADR-0049 2.4). 성격·재물운 묶음은 앞 증분(epic-20261116-i2)의 Key 를,
 * 나머지 요소는 유형 소개 페이지(type-intro-pages-32)의 Key 를 쓴다. 유형 페이지가 Key 문자열을 적는 곳은 여기뿐이다.
 */
export function typePageUxKey(element: TypePageUxElement): string {
  if (element === "personality_section" || element === "wealth_section") return `ux.epic_20261116_i2.02.${element}`;
  return `ux.type_intro_pages_32.01.${element}`;
}

export type TypeCtaPosition = "top" | "systems" | "bottom";

export const TYPE_CTA_UX_KEY: Readonly<Record<TypeCtaPosition, string>> = {
  top: typePageUxKey("cta_top"),
  systems: typePageUxKey("cta_systems"),
  bottom: typePageUxKey("cta_bottom"),
};
